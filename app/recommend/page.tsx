'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PageLayout from '@/components/PageLayout';
import RecommenderForm from '@/components/RecommenderForm';
import RecommendationResults from '@/components/RecommendationResults';
import MovieCard from '@/components/MovieCard';
import {
  discoverMovies,
  getNowPlayingMovies,
  getPopularMovies,
  getTrendingMovies,
  searchMovies,
  GENRE_MAP,
  DiscoverParams,
} from '@/lib/tmdb';
import { TMDBMovie } from '@/lib/types';
import { getRecommendationsFromSelection, scoreMovie, getReason, Preferences } from '@/lib/recommender';

const STORAGE_KEY = 'cinematch_last_search';

export default function RecommendPage() {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<'quick' | 'build'>('quick');
  const [results, setResults] = useState<TMDBMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedMovies, setSelectedMovies] = useState<TMDBMovie[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TMDBMovie[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [quickParams, setQuickParams] = useState<DiscoverParams>({
    minRating: 7,
    minVotes: 100,
    sortBy: 'popularity.desc',
    language: 'en-US',
  });
  const [visibleCount, setVisibleCount] = useState(8);
  const [preferences, setPreferences] = useState<Preferences | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const lastSearch = JSON.parse(saved);
        setResults(lastSearch.results || []);
        setQuickParams(lastSearch.params || quickParams);
        setHasSearched(true);
      } catch (err) {
        console.error('Failed to load last search:', err);
      }
    }
  }, []);

  useEffect(() => {
    if (!searchParams) return;
    const lang = searchParams.get('lang');
    const genre = searchParams.get('genre');
    const routeMode = searchParams.get('mode');

    if (routeMode === 'build') {
      setMode('build');
      return;
    }

    if (lang || genre) {
      const params: DiscoverParams = {
        ...quickParams,
        language: lang || quickParams.language,
      };

      if (genre && GENRE_MAP[genre]) {
        params.genres = [GENRE_MAP[genre]];
      }

      handleSubmit(params);
    }
  }, [searchParams]);

  const handleSubmit = async (params: DiscoverParams) => {
    try {
      setLoading(true);
      setError(undefined);
      setResults([]);
      setMode('quick');
      setQuickParams(params);

      const movies = await discoverMovies(params);
      const preferencesObj: Preferences = {
        genres: params.genres || [],
        language: params.language || 'en-US',
        mood: params.mood,
        era: params.era,
      };
      setPreferences(preferencesObj);
      const ranked = movies
        .map(movie => ({ movie, score: scoreMovie(movie, preferencesObj) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 20) // Returns 20 movies
        .map(r => r.movie);
      setResults(ranked);
      setVisibleCount(8);
      setHasSearched(true);

      localStorage.setItem(STORAGE_KEY, JSON.stringify({ params, results: ranked, timestamp: Date.now() }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to find movies';
      setError(msg.includes('<html>') 
        ? 'Connection lost with movie database (502). Please try generating again.' 
        : msg
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearchMovies = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setSearchLoading(true);
      const data = await searchMovies(query, 1);
      setSearchResults(data.results || []);
    } catch (err) {
      console.error('Build taste search failed:', err);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectMovie = (movie: TMDBMovie) => {
    if (selectedMovies.some((item) => item.id === movie.id) || selectedMovies.length >= 3) return;
    setSelectedMovies((prev) => [...prev, movie]);
  };

  const handleRemoveMovie = (id: number) => {
    setSelectedMovies((prev) => prev.filter((movie) => movie.id !== id));
  };

  const handleBuildTaste = async () => {
    if (selectedMovies.length === 0) {
      setError('Add at least one movie to generate recommendations.');
      return;
    }

    try {
      setLoading(true);
      setError(undefined);
      setMode('build');

      const [trending, popular, nowPlaying] = await Promise.all([
        getTrendingMovies(),
        getPopularMovies(),
        getNowPlayingMovies(),
      ]);
      // Deduplicate the pool immediately to improve processing speed
      const pool = Array.from(new Map([...trending, ...popular, ...nowPlaying].map(m => [m.id, m])).values());
      const recommendations = getRecommendationsFromSelection(selectedMovies, pool);

      const preferencesObj: Preferences = {
        genres: Array.from(new Set(selectedMovies.flatMap(m => m.genre_ids || []))),
        language: selectedMovies[0]?.original_language || 'en-US',
        mood: undefined,
        era: undefined,
        selectedMovies: selectedMovies,
      };
      setPreferences(preferencesObj);

      setResults(recommendations);
      setVisibleCount(8);
      setHasSearched(true);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ params: { mode: 'build' }, results: recommendations, timestamp: Date.now() }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const handleShuffle = () => {
    setResults((prev) => {
      const shuffled = [...prev];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 8);
  };

  const buildModeCount = selectedMovies.length;
  const buildHint = buildModeCount < 3 ? `${3 - buildModeCount} more movie${3 - buildModeCount === 1 ? '' : 's'} to go` : 'Ready to generate your taste profile';

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <Navbar onSearch={() => {}} />
      <PageLayout className="max-w-screen-2xl">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr] items-start">
          <div className="space-y-3">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-red-500">Next Watch</p>
                  <h1 className="mt-3 text-5xl font-black tracking-tight">Smart movie discovery for every mood.</h1>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setMode('quick')}
                    className={`px-5 py-3 rounded-full text-sm font-semibold transition ${mode === 'quick' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-300 hover:bg-white/10'}`}
                  >
                    Quick Picks
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('build')}
                    className={`px-5 py-3 rounded-full text-sm font-semibold transition ${mode === 'build' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-300 hover:bg-white/10'}`}
                  >
                    Build Your Taste
                  </button>
                </div>
              </div>

              <p className="mt-6 text-gray-400 leading-relaxed">
                {mode === 'quick'
                  ? 'Select genres, mood, and language to get a curated batch of recommendations instantly.'
                  : 'Search for movies you love, add up to 3 selections, and let the engine create your personalized watchlist.'}
              </p>
            </div>

            {mode === 'quick' ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl">
                <RecommenderForm onSubmit={handleSubmit} loading={loading} />
              </div>
            ) : (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl space-y-8">
                <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
                  <div>
                    <label className="text-sm uppercase tracking-[0.35em] text-gray-500">Search 3 movies</label>
                    <input
                      value={searchQuery}
                      onChange={(event) => handleSearchMovies(event.target.value)}
                      placeholder="Search for a movie you love..."
                      className="mt-3 w-full rounded-3xl border border-gray-800 bg-[#0f1218] px-4 py-3 text-white outline-none focus:border-red-500"
                    />
                  </div>
                  <div className="rounded-3xl border border-gray-800 bg-[#090b0f] p-4">
                    <p className="text-xs uppercase tracking-[0.35em] text-gray-500">Selection</p>
                    <p className="mt-3 text-white leading-relaxed">{buildHint}</p>
                  </div>
                </div>

                {searchLoading && (
                  <div className="grid grid-cols-2 gap-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <div key={index} className="h-40 rounded-3xl bg-gray-800 animate-pulse" />
                    ))}
                  </div>
                )}

                {!searchLoading && searchResults.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {searchResults.slice(0, 6).map((movie) => (
                      <button
                        key={`search-${movie.id}`}
                        type="button"
                        onClick={() => handleSelectMovie(movie)}
                        className="rounded-3xl border border-white/10 bg-[#111827] p-4 text-left transition hover:border-red-500"
                      >
                        <p className="font-semibold text-white truncate">{movie.title}</p>
                        <p className="mt-2 text-sm text-gray-400">{movie.release_date?.slice(0, 4) || 'Unknown year'}</p>
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    {selectedMovies.map((movie) => (
                      <button
                        key={`selected-${movie.id}`}
                        type="button"
                        onClick={() => handleRemoveMovie(movie.id)}
                        className="rounded-full border border-red-600/40 bg-red-600/10 px-4 py-2 text-sm text-white transition hover:bg-red-600/20"
                      >
                        {movie.title} ×
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleBuildTaste}
                    disabled={loading || selectedMovies.length === 0}
                    className="w-full rounded-3xl bg-red-600 px-6 py-4 text-sm font-bold uppercase tracking-[0.2em] text-white transition hover:bg-red-700 disabled:opacity-50"
                  >
                    {loading ? 'Creating recommendations...' : 'Generate recommendations'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {hasSearched && results.length > 0 && (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Your Recommendations</h2>
                  <p className="text-gray-400">Showing {Math.min(visibleCount, results.length)} of {results.length} movies</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleShuffle}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full text-sm font-semibold transition"
                  >
                    Shuffle
                  </button>
                  {visibleCount < results.length && (
                    <button
                      onClick={handleLoadMore}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-full text-sm font-semibold transition"
                    >
                      Load More
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {results.slice(0, visibleCount).map((movie) => (
                  <div key={`result-${movie.id}`}>
                    <MovieCard movie={movie} />
                    {preferences && <p className="text-xs text-gray-400 mt-1">{getReason(movie, preferences)}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-8">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl">
              <h2 className="text-2xl font-bold mb-4">Why this works</h2>
              <ul className="space-y-3 text-gray-400">
                <li>• Genre and mood matching for curated discovery.</li>
                <li>• Language filter for international and regional favorites.</li>
                <li>• Personalized build-your-taste flow with the top 3 movies you love.</li>
              </ul>
            </div>

            {hasSearched && (
              <div className="rounded-3xl border border-white/10 bg-[#090b0f] p-8 shadow-2xl">
                <h3 className="text-xl font-bold mb-4">Your latest picks</h3>
                <div className="grid grid-cols-2 gap-4">
                  {results.slice(0, 4).map((movie) => (
                    <MovieCard key={`latest-${movie.id}`} movie={movie} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 text-center">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            ← Back to Home
          </Link>
        </div>
      </PageLayout>
    </div>
  );
}
