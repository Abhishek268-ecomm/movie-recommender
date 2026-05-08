'use client';
import Image from 'next/image';
import Link from 'next/link';
import { TMDBMovie } from '@/lib/types';
import { getMovieBackdrop } from '@/lib/tmdb';
import { useWatchlist } from '@/lib/useWatchlist';

interface HeroBannerProps {
  movie: TMDBMovie;
}

export default function HeroBanner({ movie }: HeroBannerProps) {
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const isSaved = isInWatchlist(movie.id);

  return (
    <div className="relative h-[80vh] w-full overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={getMovieBackdrop(movie.backdrop_path)}
          alt={movie.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex items-center h-full px-4 md:px-8 lg:px-16 pb-20">
        <div className="max-w-xl space-y-6">
          <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.1] tracking-tight drop-shadow-2xl">
            {movie.title}
          </h1>
          <p className="text-lg md:text-xl text-gray-300 line-clamp-3 leading-relaxed drop-shadow-md">
            {movie.overview}
          </p>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-yellow-400">⭐</span>
              <span className="text-white font-semibold">{movie.vote_average.toFixed(1)}</span>
            </div>
            <span className="text-gray-300">•</span>
            <span className="text-gray-300">{movie.release_date?.slice(0, 4)}</span>
          </div>
          <div className="flex space-x-4 pt-4">
            <Link 
              href={`/movie/${movie.id}`} 
              className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white px-8 py-3 rounded-full font-semibold transition-colors"
            >
              More Info
            </Link>
            <button
              onClick={() => isSaved ? removeFromWatchlist(movie.id) : addToWatchlist(movie)}
              className="px-8 py-3 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white rounded-full font-semibold transition-all border border-white/10"
            >
              {isSaved ? '❤️ In My List' : '+ My List'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}