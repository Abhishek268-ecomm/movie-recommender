'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { getMovieDetailsExtended, getMovieCredits, getTrendingMovies, getPopularMovies, getCollection, getMovieWatchProviders, TMDBMovieDetails, TMDBCredits } from '@/lib/tmdb';
import { getRecommendationsFromSelection, addToWatched, getWatchedMovies } from '@/lib/recommender';
import { TMDBMovie, TMDBProviderResult } from '@/lib/types';
import MovieCard from '@/components/MovieCard';

export default function MovieDetails() {
  const { id } = useParams() as { id: string };
  const [movie, setMovie] = useState<TMDBMovieDetails | null>(null);
  const [credits, setCredits] = useState<TMDBCredits | null>(null);
  const [recommendations, setRecommendations] = useState<TMDBMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [isWatched, setIsWatched] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const language = 'en-US';
  const [collectionParts, setCollectionParts] = useState<TMDBMovie[]>([]);
  const [providers, setProviders] = useState<TMDBProviderResult | null>(null);

  const containerRef = useRef(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 200]);

  const scoreMovie = (movie: TMDBMovie, targetGenres: number[], lang: string) => {
    let score = 0;
    const langCode = lang.split('-')[0];

    if (targetGenres.some(gId => movie.genre_ids?.includes(gId))) {
      score += 5;
    }
    if (movie.original_language === langCode) {
      score += 3;
    }
    if (movie.vote_average > 7) {
      score += 2;
    }
    if (movie.popularity > 100) {
      score += 1;
    }
    return score;
  };

  const director = credits?.crew.find(person => person.job === 'Director');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(undefined);

        const [movieData, creditsData, providerData] = await Promise.all([
          getMovieDetailsExtended(id, language),
          getMovieCredits(id, language),
          getMovieWatchProviders(id, language, 'IN'),
        ]);

        setMovie(movieData);
        setCredits(creditsData);
        setProviders(providerData);

        if (movieData.belongs_to_collection) {
          try {
            const coll = await getCollection(movieData.belongs_to_collection.id, language);
            const sequels = coll.parts.filter((p: TMDBMovie) => p.id !== movieData.id);
            setCollectionParts(sequels);
          } catch (e) {
            console.error('Collection fetch failed', e);
          }
        }

        // History tracking
        const history = JSON.parse(localStorage.getItem('movie_history') || '[]');
        if (!history.find((m: any) => m.id === movieData.id)) {
          const updatedHistory = [movieData, ...history].slice(0, 12);
          localStorage.setItem('movie_history', JSON.stringify(updatedHistory));
        }

        const watched = getWatchedMovies();
        setIsWatched(watched.some(m => m.id === movieData.id));

        const [trending, popular] = await Promise.all([getTrendingMovies(language), getPopularMovies(language)]);
        const pool = [...trending, ...popular];
        const directorName = creditsData.crew.find(p => p.job === 'Director')?.name;
        const movieWithDirector = { ...movieData, director: directorName };

        const recs = getRecommendationsFromSelection([movieWithDirector as TMDBMovieDetails & { director?: string }], pool);
        const genresIds = movieData.genres?.map(g => g.id) || [];
        const ranked = recs
          .map(m => ({ ...m, score: scoreMovie(m, genresIds, language) }))
          .sort((a, b) => (b.score - a.score))
          .slice(0, 15);

        setRecommendations(ranked);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load movie details';
        // Sanitize error: if message contains HTML (like a 502 page), replace it with a clean message
        setError(msg.includes('<html>') 
          ? 'The movie service is currently experiencing high traffic (502 Bad Gateway). Please try again in a moment.' 
          : msg
        );
        console.error('Failed to load movie', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadData();
    }
  }, [id, language]);

  const providerItems = providers
    ? Array.from(new Map([...(providers.flatrate || []), ...(providers.rent || []), ...(providers.buy || [])].map((provider) => [provider.provider_id, provider])).values())
    : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <Navbar onSearch={() => {}} />
        <div className="flex flex-col items-center justify-center h-[80vh]">
          <p className="text-red-500 text-xl mb-4">{error || 'Movie not found'}</p>
          <Link href="/" className="px-6 py-2 bg-[var(--bg-tertiary)] rounded-full hover:bg-white/10 transition">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]" ref={containerRef}>
      <Navbar onSearch={() => {}} />
      <div className="relative h-[85vh] w-full overflow-hidden">
        <motion.div style={{ y }} className="absolute inset-0 z-0">
          <Image
            src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
            alt={movie.title}
            fill
            priority
            className="object-cover scale-110"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0)_0%,rgba(10,10,10,0.92)_70%,rgba(10,10,10,1)_100%)]" />
        </motion.div>

        <div className="absolute inset-0 z-10 flex flex-col justify-end p-8 md:px-16 pb-16">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
            {movie.tagline && (
              <span className="text-red-500 font-bold tracking-[0.3em] uppercase text-sm mb-4 block">
                {movie.tagline}
              </span>
            )}
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight drop-shadow-2xl text-white">{movie.title}</h1>
            <div className="flex flex-wrap items-center gap-5 text-sm md:text-base text-gray-300 mb-8">
              <span className="flex items-center gap-1 text-[var(--accent-warning)]">
                ★ <span className="text-white font-bold">{movie.vote_average.toFixed(1)}</span>
              </span>
              {director && (
                <span className="flex items-center gap-2">
                  <span className="text-gray-500 uppercase text-xs font-bold">Dir.</span>
                  <span className="text-white font-medium">{director.name}</span>
                </span>
              )}
              <span>{movie.release_date.split('-')[0]}</span>
              <span>{movie.runtime} mins</span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-xs uppercase tracking-[0.2em]">
                {movie.original_language.toUpperCase()}
              </span>
            </div>
            <p className="text-lg text-gray-200 leading-relaxed max-w-2xl line-clamp-3 drop-shadow-md">
              {movie.overview}
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <button
                onClick={() => {
                  addToWatched(movie);
                  setIsWatched(true);
                }}
                disabled={isWatched}
                className={`px-8 py-3 rounded-full font-bold text-sm uppercase tracking-wider transition-all ${
                  isWatched ? 'bg-green-600 text-white cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white shadow-lg'
                }`}
              >
                {isWatched ? '✓ Watched' : 'Mark as Watched'}
              </button>
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`px-8 py-3 rounded-full font-bold text-sm uppercase tracking-wider border-2 transition-all ${
                  isLiked ? 'bg-white text-black border-white' : 'bg-transparent text-white border-white/20 hover:border-white hover:bg-white/5'
                }`}
              >
                {isLiked ? '❤️ Liked' : 'Like this Movie'}
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="relative z-20 px-8 md:px-16 py-12 bg-[var(--bg-primary)]">
        <div className="grid gap-10 lg:grid-cols-[360px_minmax(0,1fr)] mb-20">
          <div className="rounded-[2rem] overflow-hidden bg-white/5 border border-white/10 shadow-2xl">
            <Image
              src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://placehold.co/500x750/222/555?text=No+Poster'}
              alt={movie.title}
              width={500}
              height={750}
              className="h-full w-full object-cover"
              unoptimized={!movie.poster_path}
            />
          </div>

          <div className="space-y-8">
            <section className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                {movie.genres?.map((genre) => (
                  <span key={genre.id} className="rounded-full bg-red-600/15 px-4 py-2 text-sm text-red-200">
                    {genre.name}
                  </span>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Release date</p>
                  <p className="text-white font-semibold">{movie.release_date}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Runtime</p>
                  <p className="text-white font-semibold">{movie.runtime} min</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Status</p>
                  <p className="text-white font-semibold">{movie.status || 'Unknown'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Language</p>
                  <p className="text-white font-semibold uppercase">{movie.original_language}</p>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl">
              <h2 className="text-2xl font-bold mb-4">Available On</h2>
              {providerItems.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {providerItems.map((provider) => (
                    <div key={provider.provider_id} className="flex flex-col items-center gap-2 rounded-3xl border border-white/10 bg-[#090b0f] p-4">
                      <Image
                        src={provider.logo_path ? `https://image.tmdb.org/t/p/w92${provider.logo_path}` : 'https://placehold.co/92x92/222/555?text=No+Logo'}
                        alt={provider.provider_name}
                        width={92}
                        height={92}
                        className="h-20 w-20 object-contain"
                        unoptimized={!provider.logo_path}
                      />
                      <span className="text-sm text-gray-200 text-center">{provider.provider_name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-gray-700 bg-[#090b0f] p-10 text-center text-gray-400">
                  Not available on OTT platforms
                </div>
              )}
              {providers?.link && (
                <a
                  href={providers.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-red-500 hover:text-red-400 mt-4"
                >
                  View streaming providers
                </a>
              )}
            </section>
          </div>
        </div>

        <section className="mb-20">
          <h2 className="text-2xl font-bold mb-8 border-l-4 border-red-600 pl-4">Cast</h2>
          <div className="flex gap-6 overflow-x-auto no-scrollbar pb-6">
            {credits?.cast.slice(0, 8).map(person => (
              <div key={person.id} className="shrink-0 w-32 md:w-40">
                <div className="relative aspect-square rounded-full overflow-hidden mb-3 border-4 border-gray-800 hover:border-red-600/50 transition-colors">
                  <Image
                    src={person.profile_path ? `https://image.tmdb.org/t/p/w185${person.profile_path}` : 'https://placehold.co/200x200/222/555?text=No+Photo'}
                    alt={person.name}
                    fill
                    className="object-cover"
                    unoptimized={!person.profile_path}
                  />
                </div>
                <p className="text-sm font-bold text-center truncate">{person.name}</p>
                <p className="text-xs text-[var(--text-secondary)] text-center truncate">{person.character}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-20">
          <h2 className="text-2xl font-bold mb-8 border-l-4 border-red-600 pl-4">
            {collectionParts.length > 0 ? 'Next in the Collection' : 'Recommended for You'}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {collectionParts.map((part) => (
              <div key={`part-${part.id}`} className="relative group">
                <div className="hover:scale-105 transition duration-300">
                  <MovieCard movie={part} />
                </div>
                <div className="absolute top-2 left-2 bg-red-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Next Part</div>
              </div>
            ))}

            {Array.from(new Map(recommendations.map(m => [m.id, m])).values())
              .filter(rec => !collectionParts.some(cp => cp.id === rec.id))
              .slice(0, 6 - collectionParts.length)
              .map((movieItem) => (
                <MovieCard key={`rec-${movieItem.id}`} movie={movieItem} />
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
