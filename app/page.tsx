'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import HeroBanner from '@/components/HeroBanner';
import MovieRow from '@/components/MovieRow';
import MovieCard from '@/components/MovieCard';
import { getTrendingMovies, getPopularMovies, getNowPlayingMovies, searchMovies, discoverMovies } from '@/lib/tmdb';
import { TMDBMovie } from '@/lib/types';
import { getWatchedMovies, getRecommendationsFromWatched, getRecentlyViewed } from '@/lib/recommender';
import { motion, AnimatePresence } from 'framer-motion';

const LANGUAGE_OPTIONS = [
  { code: 'en-US', label: 'English' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'ko-KR', label: 'Korean' },
  { code: 'ja-JP', label: 'Japanese' },
  { code: 'fr-FR', label: 'French' },
];

const GENRE_CARDS = ['Action', 'Drama', 'Comedy', 'Thriller', 'Sci-Fi', 'Romance', 'Horror', 'Mystery'];

export default function HomePage() {
  const [trendingMovies, setTrendingMovies] = useState<TMDBMovie[]>([]);
  const [popularMovies, setPopularMovies] = useState<TMDBMovie[]>([]);
  const [newReleases, setNewReleases] = useState<TMDBMovie[]>([]);
  const [aiPicks, setAiPicks] = useState<TMDBMovie[]>([]);
  const [searchResults, setSearchResults] = useState<TMDBMovie[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchPage, setSearchPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [watchedMovies, setWatchedMovies] = useState<TMDBMovie[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [recentlyViewed, setRecentlyViewed] = useState<TMDBMovie[]>([]);

  const loadMovies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [trending, popular, nowPlaying, curated] = await Promise.all([
        getTrendingMovies(),
        getPopularMovies(),
        getNowPlayingMovies(),
        discoverMovies({ minRating: 8.0, minVotes: 250, sortBy: 'popularity.desc' }),
      ]);

      setTrendingMovies(trending);
      setPopularMovies(popular);
      setNewReleases(nowPlaying);
      setAiPicks(curated.filter((movie) => !trending.some((item) => item.id === movie.id)).slice(0, 10));
    } catch (err) {
      console.error('Failed to load movies:', err);
      setError('The movie service is temporarily unavailable (Error 502). Please check your connection or try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  useEffect(() => {
    if (trendingMovies.length === 0 || searchResults !== null) return;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % Math.min(trendingMovies.length, 5));
    }, 10000);
    return () => clearInterval(interval);
  }, [trendingMovies, searchResults]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setWatchedMovies(getWatchedMovies());
      setRecentlyViewed(getRecentlyViewed());
    }
  }, [loading]);

  const handleSearch = useCallback(async (query: string, page = 1) => {
    if (!query.trim()) {
      setSearchResults(null);
      setSearchQuery('');
      setHasMore(false);
      return;
    }

    setIsSearching(true);
    try {
      const result = await searchMovies(query, page);
      const newResults = result.results || [];
      const totalPages = result.total_pages || 1;

      setSearchResults((prev) => (page === 1 ? newResults : [...(prev || []), ...newResults]));
      setSearchQuery(query);
      setSearchPage(page);
      setHasMore(page < totalPages);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const historyRecs = useMemo(() => {
    if (loading || watchedMovies.length === 0 || trendingMovies.length === 0) return [];
    const pool = [...trendingMovies, ...popularMovies, ...newReleases];
    return getRecommendationsFromWatched(watchedMovies, pool).slice(0, 20);
  }, [loading, watchedMovies, trendingMovies, popularMovies, newReleases]);

  const heroMovie = trendingMovies[heroIndex] || trendingMovies[0];

  return (
    <>
      <Navbar onSearch={(query) => handleSearch(query, 1)} />

      {searchResults !== null ? (
        <div className="px-4 md:px-8 mt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Search Results</h1>
              <p className="text-sm text-gray-400">Showing {searchResults.length} titles for «{searchQuery}»</p>
            </div>
            {isSearching && <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />}
          </div>

          {searchResults.length === 0 ? (
            <div className="text-center py-20 text-gray-500">No movies found. Try another title.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
              {Array.from(new Map(searchResults.map((movie) => [movie.id, movie])).values()).map((movie) => (
                <MovieCard key={`search-${movie.id}`} movie={movie} />
              ))}
            </div>
          )}

          {hasMore && (
            <div className="flex justify-center mt-12 mb-20">
              <button
                onClick={() => handleSearch(searchQuery, searchPage + 1)}
                disabled={isSearching}
                className="px-8 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-full font-bold transition-all"
              >
                {isSearching ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="min-h-screen bg-[#0f0f0f] text-white">
          {error && !loading && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
              <div className="text-6xl mb-6">📡</div>
              <h2 className="text-2xl font-bold mb-3">Connection Issue</h2>
              <p className="text-gray-400 mb-8 max-w-md">
                {error}
              </p>
              <button
                onClick={() => loadMovies()}
                className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold transition-all shadow-lg shadow-red-600/20"
              >
                Try Again
              </button>
            </div>
          )}

          {heroMovie && (
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={heroMovie.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1 }}
                >
                  <HeroBanner movie={heroMovie} />
                </motion.div>
              </AnimatePresence>

              <div className="absolute bottom-24 left-4 md:left-8 lg:left-16 z-30 flex gap-2">
                {trendingMovies.slice(0, 5).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setHeroIndex(index)}
                    className={`h-1.5 rounded-full transition-all ${index === heroIndex ? 'w-8 bg-red-600' : 'w-2 bg-white/30 hover:bg-white/50'}`}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="px-4 md:px-8 lg:px-16 -mt-20 relative z-20 pb-20">
            <section className="grid gap-8 lg:grid-cols-[1.45fr_0.55fr] mb-14">
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl">
                <h2 className="text-3xl font-black mb-4">Welcome back to CineMatch AI</h2>
                <p className="text-gray-400 leading-relaxed">Discover smarter movie suggestions, trending collections, and the latest international hits in a premium streaming experience.</p>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl">
                <h3 className="text-xl font-bold mb-3">Fast discovery</h3>
                <p className="text-gray-400">Browse by language, genre, or your own taste profile and move faster than ever.</p>
              </div>
            </section>

            {recentlyViewed.length > 0 && (
              <section className="mb-14">
                <MovieRow title="Continue Watching" movies={recentlyViewed} />
              </section>
            )}

            {watchedMovies.length > 0 ? (
              <section className="mb-14">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Recommended For You</h2>
                    <p className="text-gray-400">A custom selection based on what you already love.</p>
                  </div>
                  <span className="rounded-full bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-gray-300">Personalized</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {historyRecs.length > 0
                    ? historyRecs.map((movie) => <MovieCard key={`history-${movie.id}`} movie={movie} />)
                    : Array.from({ length: 6 }).map((_, index) => (
                        <div key={index} className="h-[320px] rounded-3xl bg-gray-800 animate-pulse" />
                      ))}
                </div>
              </section>
            ) : (
              <section className="mb-14 rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl">
                <h2 className="text-2xl font-bold mb-3">Recommended For You</h2>
                <p className="text-gray-400 mb-6">Watch a few movies and let CineMatch AI build your profile.</p>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {trendingMovies.slice(0, 6).map((movie) => <MovieCard key={`fallback-${movie.id}`} movie={movie} />)}
                </div>
              </section>
            )}

            <MovieRow title="Trending Now" movies={trendingMovies} loading={loading} />
            
            <MovieRow title="AI Picks" movies={aiPicks} loading={loading} />
            <MovieRow title="New Releases" movies={newReleases} loading={loading} />
            <MovieRow title="Popular Movies" movies={popularMovies} loading={loading} />

            <section className="mb-14">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Browse by Language</h2>
                  <p className="text-gray-400">Find cinema from around the globe.</p>
                </div>
                <Link href="/recommend" className="text-sm text-red-500 hover:text-red-400">View all recommendations →</Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <Link key={lang.code} href={`/recommend?lang=${lang.code}`} className="group rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-red-500 hover:bg-red-500/10">
                    <h3 className="text-lg font-bold mb-2">{lang.label}</h3>
                    <p className="text-sm text-gray-400">Top picks in {lang.label}</p>
                  </Link>
                ))}
              </div>
            </section>

            <section className="mb-20">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Browse by Genre</h2>
                  <p className="text-gray-400">Deep dive into the styles you love.</p>
                </div>
                <Link href="/recommend" className="text-sm text-red-500 hover:text-red-400">Discover genres →</Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {GENRE_CARDS.map((genre) => (
                  <Link key={genre} href={`/recommend?genre=${encodeURIComponent(genre)}`} className="group rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-red-500 hover:bg-red-500/10">
                    <h3 className="text-lg font-bold mb-2">{genre}</h3>
                    <p className="text-sm text-gray-400">Curated {genre.toLowerCase()} movies</p>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
