'use client';

import { useState, useEffect } from 'react';
import { addMovie, upvoteMovie, searchTMDB } from './actions';

type Movie = {
    id: number;
    title: string;
    s_number: string;
    votes: number;
    created_at: string;
};

export default function ClientApp({ initialMovies }: { initialMovies: Movie[] }) {
    const [sNumber, setSNumber] = useState('');
    const [isSNumberSaved, setIsSNumberSaved] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        const savedSNumber = localStorage.getItem('s_number');
        if (savedSNumber) {
            setSNumber(savedSNumber);
            setIsSNumberSaved(true);
        }
    }, []);

    const saveSNumber = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = sNumber.trim();
        if (!/^S\d{5}$/.test(trimmed)) {
            setError('S Number must be a capital S and followed by exactly 5 numbers (e.g. S23574).');
            return;
        }
        if (trimmed.length > 0) {
            localStorage.setItem('s_number', trimmed);
            setIsSNumberSaved(true);
            setError(null);
        }
    };

    const changeSNumber = () => {
        localStorage.removeItem('s_number');
        setIsSNumberSaved(false);
        setSNumber('');
    };

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        setError(null);
        const res = await searchTMDB(searchQuery.trim());
        setIsSearching(false);
        if (res.error) {
            setError(res.error);
            setSearchResults([]);
        } else {
            setSearchResults(res.results.slice(0, 5));
        }
    };

    const handleSelectMovie = async (movie: any) => {
        setError(null);
        setSuccess(null);
        const titleToSave = movie.title + (movie.release_date ? ` (${movie.release_date.substring(0, 4)})` : '');
        const result = await addMovie(sNumber, titleToSave);
        if (result.error) {
            setError(result.error);
        } else {
            setSuccess('Movie added successfully!');
            setSearchQuery('');
            setSearchResults([]);
        }
    };

    const handleUpvote = async (movieId: number) => {
        setError(null);
        setSuccess(null);
        const result = await upvoteMovie(movieId, sNumber);
        if (result.error) {
            setError(result.error);
        } else {
            setSuccess('Upvote counted!');
        }
    };

    return (
        <div className="max-w-3xl mx-auto p-6 md:p-12 min-h-screen">
            <header className="mb-12 text-center">
                <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">University Movie Suggestions</h1>
                <p className="text-gray-500 text-lg">Suggest your favorite movie or vote on others' suggestions.</p>
            </header>

            {/* Messages */}
            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 shadow-sm border border-red-100 flex items-center">
                    <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
                    {error}
                </div>
            )}
            {success && (
                <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl mb-6 shadow-sm border border-emerald-100 flex items-center">
                    <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                    {success}
                </div>
            )}

            {/* Identity Section */}
            {!isSNumberSaved ? (
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8 transition-all hover:shadow-md">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Enter your S Number to participate</h2>
                    <form onSubmit={saveSNumber} className="flex gap-4">
                        <input
                            type="text"
                            placeholder="e.g. S23574"
                            value={sNumber}
                            onChange={(e) => setSNumber(e.target.value)}
                            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            required
                        />
                        <button
                            type="submit"
                            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            Continue
                        </button>
                    </form>
                </div>
            ) : (
                <div className="mb-8">
                    <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
                                {sNumber.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Participating as</p>
                                <p className="font-semibold text-gray-800">{sNumber}</p>
                            </div>
                        </div>
                        <button
                            onClick={changeSNumber}
                            className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                        >
                            Change ID
                        </button>
                    </div>

                    {/* Add Movie Form */}
                    <div className="mt-8 bg-white p-8 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md relative">
                        <h2 className="text-xl font-bold mb-4 text-gray-800">Suggest a Movie from TMDB</h2>
                        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
                            <input
                                type="text"
                                placeholder="Search for a movie..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                required
                            />
                            <button
                                type="submit"
                                disabled={isSearching}
                                className="px-8 py-3 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition-colors shadow-sm whitespace-nowrap disabled:opacity-70"
                            >
                                {isSearching ? 'Searching...' : 'Search'}
                            </button>
                        </form>

                        {/* Search Results Dropdown */}
                        {searchResults.length > 0 && (
                            <div className="mt-4 border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                {searchResults.map((m) => (
                                    <div key={m.id} className="p-4 bg-white hover:bg-gray-50 border-b last:border-b-0 border-gray-100 flex justify-between items-center transition-colors">
                                        <div>
                                            <p className="font-bold text-gray-800">{m.title}</p>
                                            <p className="text-sm text-gray-500">{m.release_date ? m.release_date.substring(0, 4) : 'Unknown Year'}</p>
                                        </div>
                                        <button
                                            onClick={() => handleSelectMovie(m)}
                                            className="px-4 py-2 bg-blue-50 text-blue-700 font-medium rounded-lg hover:bg-blue-100 transition-colors"
                                        >
                                            Add Suggestion
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Movie List */}
            <div className="mt-12">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center justify-between">
                    Top Suggestions
                    <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{initialMovies.length} movies</span>
                </h2>

                {initialMovies.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
                        <p className="text-gray-500 text-lg">No movies suggested yet. Be the first!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {initialMovies.map((movie, index) => (
                            <div
                                key={movie.id}
                                className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="flex flex-col items-center justify-center w-12 h-12 bg-gray-50 rounded-xl border border-gray-100 text-black">
                                        <span className="text-sm font-medium text-gray-400">#{index + 1}</span>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{movie.title}</h3>
                                        <p className="text-sm text-gray-500">Suggested by {movie.s_number}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="text-right hidden sm:block">
                                        <span className="block text-2xl font-black text-gray-900 leading-none">{movie.votes}</span>
                                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Votes</span>
                                    </div>
                                    <button
                                        onClick={() => handleUpvote(movie.id)}
                                        disabled={!isSNumberSaved}
                                        className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-medium transition-all ${!isSNumberSaved
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:shadow-sm active:scale-95'
                                            }`}
                                        title={!isSNumberSaved ? 'Enter your S Number to vote' : 'Upvote this movie'}
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7"></path></svg>
                                        <span className="sm:hidden font-bold">{movie.votes}</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
