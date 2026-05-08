'use client';

import { useState, useEffect } from 'react';
import LanguageFilter from '@/components/Filters';
import MovieCard from '@/components/MovieCard';
import NewWatch from '@/components/NewWatch';
import { getTrendingMovies } from '@/lib/tmdb';

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [language, setLanguage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTrending = async () => {
      try {
        const data = await getTrendingMovies();
        setMovies(data);
      } catch (err) {
        console.error("Failed to load home page movies", err);
      } finally {
        setLoading(false);
      }
    };
    loadTrending();
  }, []);

  // Apply scoring and language filtering
  const filteredMovies = movies
    .filter(movie => !language || movie.original_language === language)
    .map(m => ({
      ...m,
      score: (m.vote_average * 2) + (m.popularity / 500) // Simple dynamic scoring
    }))
    .sort((a, b) => b.score - a.score);

  return (
    <main className="min-h-screen bg-(--bg-primary) p-8 md:p-16">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <h1 className="text-4xl font-black text-white">CineMatch <span className="text-red-600">AI</span></h1>
        <LanguageFilter setLanguage={setLanguage} />
      </div>

      <section className="mb-16">
        <NewWatch />
      </section>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {filteredMovies.map((movie) => (
          <div key={movie.id} className="hover:scale-105 transition duration-300 relative group">
            <MovieCard movie={movie} />
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[10px] bg-red-600 px-2 py-1 rounded font-black uppercase text-white shadow-xl">
                {movie.original_language.toUpperCase()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}