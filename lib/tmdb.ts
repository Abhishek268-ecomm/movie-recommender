import { TMDBMovie, TMDBResponse, TMDBWatchProviders, TMDBProviderResult } from './types';

const BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

const tmdbFetch = async <T>(endpoint: string, params: Record<string, string> = {}, language: string = 'en-US'): Promise<T> => {
  if (!API_KEY) {
    throw new Error('NEXT_PUBLIC_TMDB_API_KEY is not configured. Add it to .env.local.');
  }

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('language', language);
  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });

  const res = await fetch(url.toString());
  if (!res.ok) {
    const message = await res.text();
    throw new Error(`TMDB request failed (${res.status}): ${res.statusText} - ${message}`);
  }

  return res.json() as Promise<T>;
};

export const getTrendingMovies = async (language: string = 'en-US'): Promise<TMDBMovie[]> => {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>('/trending/movie/week', {}, language);
  return data.results;
};

export const getPopularMovies = async (language: string = 'en-US'): Promise<TMDBMovie[]> => {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>('/movie/popular', {}, language);
  return data.results;
};

export const getNowPlayingMovies = async (): Promise<TMDBMovie[]> => {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>('/movie/now_playing');
  return data.results;
};

export const searchMovies = async (query: string, page: number = 1): Promise<TMDBResponse<TMDBMovie>> => {
  const search = query.trim();
  if (!search) return { page: 1, results: [], total_pages: 0, total_results: 0 };

  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>('/search/movie', {
    query: search,
    page: page.toString(),
  });
  return data;
};

export const getMovieDetails = async (id: string): Promise<TMDBMovie> => {
  return tmdbFetch<TMDBMovie>(`/movie/${id}`);
};

export const getMoviePoster = (path: string | null): string =>
  path ? `${IMG_BASE}${path}` : 'https://placehold.co/500x750/1f2937/ffffff?text=No+Poster';

export const getMovieBackdrop = (path: string | null): string =>
  path ? `https://image.tmdb.org/t/p/original${path}` : 'https://placehold.co/1920x1080/1f2937/ffffff?text=No+Backdrop';

// 🌟 FUTURE: To add Spotify music recs or TV series recs,
// create reusable helpers like getArtistRecommendations() or getSeriesDetails().
// The same genre/category filtering logic can be reused across TMDB and Spotify models.

export const GENRE_MAP: Record<string, number> = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Drama: 18,
  Family: 10751,
  Fantasy: 14,
  Horror: 27,
  Mystery: 9648,
  Romance: 10749,
  'Sci-Fi': 878,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

export interface DiscoverParams {
  genres?: number[];
  year?: string;
  language?: string;
  minRating?: number;
  minVotes?: number;
  sortBy?: string;
  mood?: string;
  era?: string;
}

export const discoverMovies = async (params: DiscoverParams): Promise<TMDBMovie[]> => {
  const language = params.language || 'en-US';
  const queryParams: Record<string, string> = {
    sort_by: params.sortBy || 'vote_average.desc',
    'vote_count.gte': (params.minVotes || 200).toString(),
    page: '1',
  };

  if (params.genres && params.genres.length > 0) {
    queryParams.with_genres = params.genres.join(',');
  }

  if (params.year) {
    queryParams.primary_release_year = params.year;
  }

  if (params.minRating) {
    queryParams['vote_average.gte'] = params.minRating.toString();
  }

  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>('/discover/movie', queryParams, language);
  return data.results;
};

export const MOOD_TO_GENRES: Record<string, number[]> = {
  Relaxed: [35, 10751], // Comedy, Family
  Intense: [28, 53], // Action, Thriller
  'Thought-Provoking': [18, 9648], // Drama, Mystery
  'Feel-Good': [35, 10749], // Comedy, Romance
  Dark: [27, 80], // Horror, Crime
};

export interface TMDBMovieDetails extends TMDBMovie {
  budget: number;
  revenue: number;
  runtime?: number;
  status?: string;
  tagline?: string;
  imdb_id?: string;
  spoken_languages?: { english_name: string; iso_639_1: string; name: string }[];
  production_companies?: { id: number; name: string; logo_path: string | null }[];
  production_countries?: { iso_3166_1: string; name: string }[];
  belongs_to_collection?: any | null;
}

export const getMovieDetailsExtended = async (id: string, language: string = 'en-US'): Promise<TMDBMovieDetails> => {
  return tmdbFetch<TMDBMovieDetails>(`/movie/${id}`, {}, language);
};

export interface TMDBCredits {
  cast: {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
  }[];
  crew: {
    id: number;
    name: string;
    job: string;
    profile_path: string | null;
  }[];
}

export const getMovieCredits = async (id: string, language: string = 'en-US'): Promise<TMDBCredits> => {
  return tmdbFetch<TMDBCredits>(`/movie/${id}/credits`, {}, language);
};

export interface TMDBCollection {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: TMDBMovie[];
}

export const getCollection = async (id: number, language: string = 'en-US'): Promise<TMDBCollection> => {
  return tmdbFetch<TMDBCollection>(`/collection/${id}`, {}, language);
};

export const getMovieWatchProviders = async (
  id: string,
  language: string = 'en-US',
  region: string = 'US'
): Promise<TMDBProviderResult | null> => {
  const data = await tmdbFetch<TMDBWatchProviders>(`/movie/${id}/watch/providers`, { region }, language);
  return data.results?.[region] || null;
};
