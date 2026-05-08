'use client';

import Link from 'next/link';
import { TMDBMovie } from '@/lib/types';
import MovieCard from '@/components/MovieCard';
import { motion } from 'framer-motion';

interface RecommendationResultsProps {
  movies: TMDBMovie[];
  loading: boolean;
  error?: string;
  onRetry?: () => void;
  onShuffle?: () => void;
}

export default function RecommendationResults({
  movies,
  loading,
  error,
  onRetry,
  onShuffle,
}: RecommendationResultsProps) {
  if (loading) {
    return (
      <div className="w-full">
        <h2 className="text-2xl font-bold mb-6 text-white">Finding your perfect match...</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[2/3] w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full text-center py-16">
        <p className="text-red-400 mb-4">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full font-medium transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="w-full text-center py-16">
        <p className="text-6xl mb-4">🎬</p>
        <p className="text-lg text-gray-300 mb-4">No movies found matching your preferences.</p>
        <p className="text-sm text-gray-500 mb-6">Try adjusting your filters for better results.</p>
        <Link
          href="/recommend"
          className="inline-block px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full font-medium transition-colors"
        >
          Adjust Filters
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-white">
          🎉 Found {movies.length} movies for you
        </h2>
        {movies.length > 0 && onShuffle && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ x: [-2, 2, -2, 2, 0] }}
            onClick={onShuffle}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-sm font-semibold text-white transition-colors"
          >
            🔀 Shake to Shuffle
          </motion.button>
        )}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
        {Array.from(new Map(movies.map(m => [m.id, m])).values()).map((movie) => (
          <MovieCard key={`rec-results-${movie.id}`} movie={movie} />
        ))}
      </div>
    </div>
  );
}
