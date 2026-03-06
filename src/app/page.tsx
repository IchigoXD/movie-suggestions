import ClientApp from './ClientApp';
import { getMovies } from './actions';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const result = await getMovies();
  const movies = (result.movies || []) as any;

  return (
    <main className="bg-gray-50 min-h-screen">
      <ClientApp initialMovies={movies} />
    </main>
  );
}
