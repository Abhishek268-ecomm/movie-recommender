'use client';

import { useState, useEffect } from 'react';
import { TMDBMovieDetails } from '@/lib/tmdb';
import { useWatchlist } from '@/lib/useWatchlist';
import { addToWatched, getWatchedMovies } from '@/lib/recommender';

interface MovieDetailsHeroProps {
  movie: TMDBMovieDetails;
}

export default function MovieDetailsHero({ movie }: MovieDetailsHeroProps) {
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const [isWatched, setIsWatched] = useState(false);

  const inWatchlist = isInWatchlist(movie.id);

  useEffect(() => {
    const watched = getWatchedMovies();
    setIsWatched(watched.some(m => m.id === movie.id));
  }, [movie.id]);

  const handleWatchlistToggle = () => {
    if (inWatchlist) {
      removeFromWatchlist(movie.id);
    } else {
      addToWatchlist(movie);
    }
  };

  const handleMarkAsWatched = () => {
    addToWatched(movie as any);
    setIsWatched(true);
  };

  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
    : null;

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : '/placeholder-movie.jpg';

  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : null;
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;

  return (
    <div className="relative">
      {/* Backdrop */}
      {backdropUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backdropUrl})` }}
        >
          <div className="absolute inset-0 bg-black/60" />
        </div>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Poster */}
          <div className="flex-shrink-0">
            <img
              src={posterUrl}
              alt={movie.title}
              className="w-64 rounded-lg shadow-2xl"
            />
          </div>

          {/* Details */}
          <div className="flex-1 text-white">
            <h1 className="text-4xl md:text-5xl font-bold mb-2">{movie.title}</h1>

            {movie.tagline && (
              <p className="text-xl text-gray-300 italic mb-4">"{movie.tagline}"</p>
            )}

            <div className="flex flex-wrap items-center gap-4 mb-6 text-sm">
              {releaseYear && <span className="bg-gray-800 px-3 py-1 rounded-full">{releaseYear}</span>}
              {runtime && <span className="bg-gray-800 px-3 py-1 rounded-full">{runtime}</span>}
              {movie.vote_average && (
                <span className="bg-yellow-600 px-3 py-1 rounded-full flex items-center gap-1">
                  ⭐ {movie.vote_average.toFixed(1)}
                </span>
              )}
              {movie.status && movie.status !== 'Released' && (
                <span className="bg-red-600 px-3 py-1 rounded-full">{movie.status}</span>
              )}
            </div>

            {movie.genres && movie.genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genres.map(genre => (
                  <span
                    key={genre.id}
                    className="bg-red-600/20 text-red-300 px-3 py-1 rounded-full text-sm border border-red-600/30"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            )}

            {movie.overview && (
              <p className="text-gray-300 text-lg leading-relaxed mb-8 max-w-3xl">
                {movie.overview}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handleWatchlistToggle}
                className={`px-6 py-3 rounded-full font-medium transition-colors ${
                  inWatchlist
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gray-800 hover:bg-gray-700 text-white'
                }`}
              >
                {inWatchlist ? '✓ In Watchlist' : '+ Add to Watchlist'}
              </button>

              <button
                onClick={handleMarkAsWatched}
                disabled={isWatched}
                className={`px-6 py-3 rounded-full font-medium transition-colors ${
                  isWatched ? 'bg-blue-600/50 text-gray-300 cursor-default' : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isWatched ? '✓ Watched' : 'Mark as Watched'}
              </button>

              {movie.imdb_id && (
                <a
                  href={`https://www.imdb.com/title/${movie.imdb_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-black rounded-full font-medium transition-colors"
                >
                  IMDb
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
