'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { tmdb } from '@/lib/tmdb/client';
import { TMDBMovie } from '@/lib/types';
import MovieCard from '@/components/MovieCard';
import { SectionHeader } from '@/lib/types/SectionHeader';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  const [trending, setTrending] = useState<TMDBMovie[]>([]);
  const [hiddenGems, setHiddenGems] = useState<TMDBMovie[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);

  useEffect(() => {
    const loadData = async () => {
      const trendingResponse = await tmdb.getTrendingMovies('week');
      setTrending(trendingResponse.results);
      
      // Creative Improvement: Fetch high rated but low vote count movies
      const gems = await tmdb.discoverMovies({ minRating: 7.5, minVotes: 50, sortBy: 'vote_average.desc' });
      setHiddenGems(gems.results.filter(m => !trendingResponse.results.find(t => t.id === m.id)).slice(0, 12));
    };
    loadData();
  }, []);

  // Auto-rotate hero every 8 seconds
  useEffect(() => {
    if (trending.length === 0) return;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % 5);
    }, 8000);
    return () => clearInterval(interval);
  }, [trending]);

  if (trending.length === 0) return null;

  const featured = trending.slice(0, 5);
  const currentHero = featured[heroIndex];

  return (
    <div className="relative pb-20">
      {/* Hero Section */}
      <section className="relative h-[85vh] w-full overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentHero.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            style={{ y: heroY }}
            className="absolute inset-0 z-0"
          >
            <Image
              src={`https://image.tmdb.org/t/p/original${currentHero.backdrop_path}`}
              alt={currentHero.title}
              fill
              priority
              className="object-cover scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/40 to-transparent" />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 z-10 flex flex-col justify-end p-8 md:p-16">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl md:text-6xl font-black mb-4 drop-shadow-lg">
              {currentHero.title}
            </h1>
            <p className="text-lg text-[var(--text-secondary)] mb-8 line-clamp-3 drop-shadow-md">
              {currentHero.overview}
            </p>
            <div className="flex items-center gap-4">
              <Link href={`/movie/${currentHero.id}`}>
                <Button size="lg" className="rounded-full">Watch Now</Button>
              </Link>
              <Button variant="secondary" size="lg" className="rounded-full bg-white/10 backdrop-blur-md">
                + My List
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Creative Genre Chips */}
      <div className="relative z-30 flex gap-3 overflow-x-auto no-scrollbar px-8 md:px-16 -mt-8 mb-12">
        {['Action', 'Sci-Fi', 'Horror', 'Drama', 'Comedy', 'Mystery'].map(genre => (
          <button key={genre} className="px-6 py-2 bg-[var(--bg-secondary)] border border-[var(--glass-border)] rounded-full text-sm font-bold whitespace-nowrap hover:bg-[var(--accent-primary)] transition-all">
            {genre}
          </button>
        ))}
      </div>

      {/* Movie Rows */}
      <div className="relative z-20 space-y-20 px-8 md:px-16">
        {/* Row 1: Trending Now */}
        <section>
          <SectionHeader title="Trending This Week" />
          <div className="flex gap-4 overflow-x-auto px-4 md:px-12 no-scrollbar pb-4">
            {trending.slice(5).map((movie) => (
              <div key={`trending-${movie.id}`} className="min-w-[200px] md:min-w-[250px]">
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        </section>

        {/* Creative Row: Hidden Gems */}
        <section>
          <SectionHeader title="AI Curated: Hidden Gems" />
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
            {hiddenGems.map((movie) => (
              <div key={`gems-${movie.id}`} className="min-w-[180px] md:min-w-[220px]">
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        </section>

        {/* Personalized Call-to-Action */}
        <section className="py-16 bg-gradient-to-r from-[var(--accent-primary)]/20 to-transparent rounded-3xl border border-[var(--glass-border)] flex flex-col md:flex-row items-center justify-between px-12 gap-8">
          <div>
            <h3 className="text-3xl font-black mb-2">Not sure what to watch?</h3>
            <p className="text-[var(--text-secondary)]">Let our AI analyze your mood and pacing preferences.</p>
          </div>
          <Link href="/recommend">
            <Button variant="primary" size="lg" className="rounded-full shadow-[var(--shadow-glow)]">Take the Quiz</Button>
          </Link>
        </section>
      </div>
    </div>
  );
}