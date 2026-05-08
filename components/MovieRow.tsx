'use client';
import { TMDBMovie } from '@/lib/types';
import MovieCard from './MovieCard';

interface MovieRowProps {
  title: string;
  movies: TMDBMovie[];
  loading?: boolean;
}

export default function MovieRow({ title, movies, loading }: MovieRowProps) {
  if (loading) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">{title}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-full">
              <div className="bg-gray-800 rounded-xl aspect-[2/3] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Filter out duplicate movies based on id
  const uniqueMovies = Array.from(
    new Map(movies.map((m) => [m.id, m])).values()
  );

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {uniqueMovies.map((movie) => (
          <MovieCard key={`movie-${movie.id}`} movie={movie} />
        ))}
      </div>
    </div>
  );
}