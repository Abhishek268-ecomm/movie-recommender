import { TMDBMovie, TMDBMovieDetails } from '../types';

const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

// Simple in-memory cache
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function fetchTMDB<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const queryString = new URLSearchParams({ ...params, api_key: API_KEY || '' }).toString();
  const url = `${BASE_URL}${endpoint}?${queryString}`;

  if (cache.has(url)) {
    const cached = cache.get(url)!;
    if (Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.data;
    }
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`TMDB API Error: ${response.statusText}`);
    const data = await response.json();
    cache.set(url, { data, timestamp: Date.now() });
    return data;
  } catch (error) {
    console.error('TMDB Fetch Error:', error);
    throw error;
  }
}

export const tmdb = {
  getTrending: (window: 'day' | 'week' = 'week') => 
    fetchTMDB<{ results: TMDBMovie[] }>(`/trending/movie/${window}`),
    
  getMovieDetails: (id: number) => 
    fetchTMDB<TMDBMovieDetails>(`/movie/${id}`, { append_to_response: 'credits,videos,images,recommendations' }),
    
  searchMovies: (query: string) => 
    fetchTMDB<{ results: TMDBMovie[] }>('/search/movie', { query }),
    
  discoverMovies: (params: Record<string, string>) => 
    fetchTMDB<{ results: TMDBMovie[] }>('/discover/movie', params),
};

// Mock data for development
export const mockMovies: TMDBMovie[] = [
  {
    id: 1,
    title: "Interstellar",
    overview: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    poster_path: "/gEU2QniE6E77NI6lCU6MxlSaba7.jpg",
    backdrop_path: "/xJHbt7uPbBc77K9v6XzCgSsoLcE.jpg",
    release_date: "2014-11-05",
    genre_ids: [12, 18, 878],
    vote_average: 8.4,
    vote_count: 32000,
    popularity: 150.5,
    original_language: "en"
  }
  // Add more as needed for local testing
];