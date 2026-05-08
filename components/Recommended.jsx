import MovieCard from './MovieCard';

export default function Recommended({ movies, genres = [], language = "" }) {
  // Advanced filtering logic for recommendations
  const recommended = movies
    .filter(movie => {
      const genreMatch = 
        genres.length === 0 || 
        genres.some(g => movie.genre_ids?.includes(g));

      const langMatch = 
        !language || movie.original_language === language;

      return genreMatch && langMatch;
    })
    .sort((a, b) => b.vote_average - a.vote_average)
    .slice(0, 12);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
      {recommended.map(movie => (
        <div key={movie.id} className="hover:scale-105 transition duration-300">
          <MovieCard movie={movie} />
        </div>
      ))}
    </div>
  );
}