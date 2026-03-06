'use server';

import db from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function addMovie(sNumber: string, title: string) {
    if (!sNumber || !title) {
        return { error: 'S Number and Movie Title are required.' };
    }
    if (!/^S\d{5}$/.test(sNumber)) {
        return { error: 'Invalid S Number format. Must be S followed by 5 numbers (e.g. S23574).' };
    }

    // Basic validation that title doesn't exist
    const existingMovie = db.prepare('SELECT id FROM movies WHERE LOWER(title) = ?').get(title.toLowerCase());
    if (existingMovie) {
        return { error: 'This movie has already been added.' };
    }

    try {
        const insert = db.prepare('INSERT INTO movies (title, s_number) VALUES (?, ?)');
        insert.run(title, sNumber);
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Failed to add movie:', error);
        return { error: 'Failed to add movie. Please try again.' };
    }
}

export async function getMovies() {
    try {
        const movies = db.prepare('SELECT * FROM movies ORDER BY votes DESC, created_at DESC').all();
        return { success: true, movies };
    } catch (error) {
        console.error('Failed to fetch movies:', error);
        return { success: false, movies: [] };
    }
}

export async function upvoteMovie(movieId: number, sNumber: string) {
    if (!sNumber) {
        return { error: 'S Number is required to upvote.' };
    }
    if (!/^S\d{5}$/.test(sNumber)) {
        return { error: 'Invalid S Number format. Must be S followed by 5 numbers (e.g. S12345).' };
    }

    try {
        // Check if the user already voted for this movie
        const existingVote = db.prepare('SELECT id FROM votes WHERE movie_id = ? AND s_number = ?').get(movieId, sNumber);
        if (existingVote) {
            return { error: 'You have already upvoted this movie.' };
        }

        // Wrap in a transaction
        const transaction = db.transaction(() => {
            // Insert vote
            db.prepare('INSERT INTO votes (movie_id, s_number) VALUES (?, ?)').run(movieId, sNumber);
            // Update movie vote count
            db.prepare('UPDATE movies SET votes = votes + 1 WHERE id = ?').run(movieId);
        });

        transaction();
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Failed to upvote movie:', error);
        return { error: 'Failed to upvote movie.' };
    }
}

export async function searchTMDB(query: string) {
    if (!query) return { results: [] };
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) {
        return { error: 'TMDB_API_KEY is not configured on the server. Please add it to your environment variables.' };
    }
    try {
        const res = await fetch(`https://api.tmdb.org/3/search/movie?query=${encodeURIComponent(query)}&api_key=${apiKey}&language=en-US&page=1`, { next: { revalidate: 3600 } });
        if (!res.ok) {
            return { error: 'Failed to fetch from TMDB.' };
        }
        const data = await res.json();
        return { results: data.results || [] };
    } catch (err) {
        console.error(err);
        return { error: 'Error connecting to TMDB.' };
    }
}
