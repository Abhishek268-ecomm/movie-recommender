'use client';
import Image from 'next/image';
import Link from 'next/link';
import { getMoviePoster } from '@/lib/tmdb';
import { TMDBMovie } from '@/lib/types';
import { useWatchlist } from '@/lib/useWatchlist';

export default function MovieCard({ movie }: { movie: TMDBMovie }) {
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const isSaved = isInWatchlist(movie.id);

  return (
    <Link href={`/movie/${movie.id}`} className="group relative rounded-xl overflow-hidden bg-gray-900 shadow-lg block transition-all duration-500 hover:scale-[1.03] hover:shadow-red-600/10 hover:shadow-2xl">
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        <Image
          src={getMoviePoster(movie.poster_path)}
          alt={movie.title}
          fill
          className="object-cover group-hover:brightness-75 transition-all duration-300"
          unoptimized={!movie.poster_path}
        />
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
          {(movie as any).director && (
            <div className="mb-3">
              <p className="text-[10px] text-red-500 uppercase font-black tracking-widest mb-0.5">Directed by</p>
              <p className="text-sm text-white font-bold truncate">{(movie as any).director}</p>
            </div>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              isSaved ? removeFromWatchlist(movie.id) : addToWatchlist(movie);
            }}
            className="text-xs font-medium bg-white/20 backdrop-blur-md hover:bg-red-600 hover:text-white px-3 py-1.5 rounded-full transition-colors self-start"
          >
            {isSaved ? '❤️ Saved' : '➕ Add to Watchlist'}
          </button>
        </div>
        {/* Rating Badge */}
        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold text-yellow-400">
          ⭐ {movie.vote_average.toFixed(1)}
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-sm truncate">{movie.title}</h3>
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-400">
          <span>{movie.release_date?.slice(0, 4) || 'Unknown'}</span>
          <span className="rounded-full bg-white/10 px-2 py-1 uppercase tracking-[0.15em]">{movie.original_language}</span>
        </div>
      </div>
    </Link>
  );
}