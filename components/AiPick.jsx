import { useState, useEffect } from "react";
import MovieCard from "./MovieCard";

export default function AiPick() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const API_KEY = process.env.NEXT_PUBLIC_TMDB_KEY;
        const res = await fetch(
          `https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}`
        );
        const data = await res.json();

        if (data.results) {
          // Smart Logic: Filter high-rated movies and sort by popularity for the "AI feel"
          const picks = data.results
            .filter(m => m.vote_average > 7.5)
            .sort((a, b) => b.popularity - a.popularity)
            .slice(0, 10);
          setMovies(picks);
        }
      } catch (err) {
        console.error("AI Picks Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Analyzing movie trends...</div>;

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
      {movies.map(movie => (
        <div key={movie.id} className="hover:scale-105 transition duration-300">
          <MovieCard movie={movie} />
        </div>
      ))}
    </div>
  );
}