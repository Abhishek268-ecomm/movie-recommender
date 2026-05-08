'use client';
import { useWatchlist } from '@/lib/useWatchlist';
import MovieCard from '@/components/MovieCard';
import Link from 'next/link';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';

export default function WatchlistPage() {
  const { watchlist, isLoading, clearWatchlist } = useWatchlist();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredWatchlist = useMemo(() => {
    return watchlist.filter(movie => 
      movie.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [watchlist, searchQuery]);

  const avgRating = useMemo(() => {
    if (watchlist.length === 0) return 0;
    const total = watchlist.reduce((acc, m) => acc + m.vote_average, 0);
    return (total / watchlist.length).toFixed(1);
  }, [watchlist]);

  const handleSurpriseMe = () => {
    if (watchlist.length === 0) return;
    const randomMovie = watchlist[Math.floor(Math.random() * watchlist.length)];
    window.location.href = `/movie/${randomMovie.id}`;
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <Navbar onSearch={() => {}} />
      
      <div className="max-w-7xl mx-auto px-4 py-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tighter">My Watchlist</h1>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span className="bg-white/5 px-3 py-1 rounded-full">{watchlist.length} Movies</span>
              <span className="flex items-center gap-1">
                <span className="text-yellow-500">⭐</span> {avgRating} Avg. Rating
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {watchlist.length > 0 && (
              <>
                <button
                  onClick={handleSurpriseMe}
                  className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-sm font-semibold transition-all backdrop-blur-md"
                >
                  🎲 Surprise Me
                </button>
                <button
                  onClick={() => {
                    if (confirm('Clear your entire watchlist?')) clearWatchlist();
                  }}
                  className="px-6 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-500 rounded-full text-sm font-semibold transition-all border border-red-500/10"
                >
                  🗑️ Clear All
                </button>
              </>
            )}
          </div>
        </header>

        {watchlist.length > 0 && (
          <div className="mb-10">
            <input
              type="text"
              placeholder="Search within your saved movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full max-w-md px-5 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-red-600 transition-all placeholder:text-gray-500"
            />
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white/5 rounded-[2rem] border border-white/10 border-dashed">
            <p className="text-7xl mb-6">🎬</p>
            <p className="text-xl text-gray-300 mb-6 font-medium">Your watchlist is empty</p>
            <Link href="/" className="px-8 py-3 bg-red-600 hover:bg-red-700 rounded-full text-sm font-bold transition shadow-lg shadow-red-600/30 uppercase tracking-widest">
              Find Movies
            </Link>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 md:gap-8">
            <AnimatePresence mode="popLayout">
              {filteredWatchlist.map((movie) => (
                <motion.div
                  key={`watchlist-${movie.id}`}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <MovieCard movie={movie} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}