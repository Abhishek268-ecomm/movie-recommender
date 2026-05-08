'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { TMDBMovie } from '@/lib/types';

interface MovieCardProps {
  movie: TMDBMovie;
  variant?: 'standard' | 'large' | 'compact';
}

export function MovieCard({ movie, variant = 'standard' }: MovieCardProps) {
  const posterUrl = movie.poster_path 
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` 
    : '/images/placeholder-poster.jpg';

  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -5 }}
      className="group relative cursor-pointer overflow-hidden rounded-xl bg-[var(--bg-secondary)] border border-[var(--glass-border)] shadow-[var(--shadow-sm)]"
    >
      <div className="aspect-[2/3] relative">
        <Image
          src={posterUrl}
          alt={movie.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
        />
        
        {/* Glassmorphism Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 p-4 w-full backdrop-blur-[4px]">
            <h3 className="text-sm font-bold text-white line-clamp-1">{movie.title}</h3>
            <div className="flex items-center justify-between mt-1 text-[10px] text-[var(--text-secondary)]">
              <span>{movie.release_date.split('-')[0]}</span>
              <span className="flex items-center gap-1">
                <span className="text-[var(--accent-warning)]">★</span>
                {movie.vote_average.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Status Badges */}
      {movie.vote_average >= 8 && (
        <div className="absolute top-2 right-2 bg-[var(--accent-primary)] text-[10px] font-bold px-2 py-0.5 rounded shadow-lg">
          TOP RATED
        </div>
      )}
    </motion.div>
  );
}