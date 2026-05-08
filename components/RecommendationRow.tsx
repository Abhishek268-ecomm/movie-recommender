'use client';
import { TMDBMovie } from '@/lib/types';
import MovieCard from '@/components/MovieCard';
import Link from 'next/link';

export default function RecommendationRow({ title, movies }: { title: string; movies: TMDBMovie[] }) {
  if (!movies.length) return null;

  return (
    <section className="mt-10 px-4 md:px-8">
      <h2 className="text-xl font-bold mb-4 text-gray-100 border-l-4 border-red-600 pl-3">
        {title}
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from(new Map(movies.map(m => [m.id, m])).values()).map((movie) => (
          <MovieCard key={`rec-row-${movie.id}`} movie={movie} />
        ))}
      </div>
    </section>
  );
}