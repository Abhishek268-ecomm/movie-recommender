// File: /lib/types/index.ts

export type MoodTag =
  | 'feel-good'
  | 'dark'
  | 'mind-bending'
  | 'romantic'
  | 'action-packed'
  | 'thought-provoking'
  | 'light-hearted'
  | 'intense'
  | 'comedic';

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date: string;
  genre_ids: number[];
  genres?: Array<{
    id: number;
    name: string;
  }>;
  runtime?: number;
  status?: string;
  tagline?: string;
  imdb_id?: string;
  original_language: string;
  popularity: number;
}

export interface TMDBMovieDetails extends TMDBMovie {
  budget: number;
  revenue: number;
  genres: Array<{ id: number; name: string }>;
  spoken_languages: Array<{ english_name: string; iso_639_1: string; name: string }>;
  production_companies: Array<{ id: number; name: string; logo_path: string | null }>;
  production_countries: Array<{ iso_3166_1: string; name: string }>;
  belongs_to_collection: any | null;
}

export interface UserProfile {
  id: string;
  preferences: {
    favoriteGenres: number[];
    dislikedGenres: number[];
    preferredDecades: string[];
    minRating: number;
    moodPreferences: MoodTag[];
    preferredLanguages: string[];
  };
  watchHistory: number[]; // Storing IDs for simpler lookups
  ratings: Record<number, number>;
  implicitSignals: {
    hoverTime: Record<number, number>;
    lastActive: string;
  };
}

export interface WatchedMovie {
  movieId: number;
  watchedAt: string;
  rating?: number;
  progress: number; // 0-100
}

export interface RecommendationResult {
  movie: TMDBMovie;
  score: number;
  breakdown: ScoreBreakdown;
  reason: string;
  confidence: number;
  category: string;
}

export interface ScoreBreakdown {
  content: number;
  collaborative: number;
  trending: number;
  personalization: number;
}

export type RecommendationCategory =
  | 'content-based'
  | 'collaborative'
  | 'trending'
  | 'personalized'
  | 'hidden-gem'
  | 'new-release'
  | 'critically-acclaimed';