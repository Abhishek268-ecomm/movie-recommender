export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  genre_ids: number[];
  vote_average: number;
  vote_count: number;
  popularity: number;
  original_language: string;
}

export interface TMDBMovieDetails extends TMDBMovie {
  tagline: string | null;
  runtime: number | null;
  budget: number;
  revenue: number;
  status: string;
  genres: { id: number; name: string }[];
  production_companies: { id: number; name: string; logo_path: string | null }[];
}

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

export interface UserProfile {
  id: string;
  preferences: {
    favoriteGenres: number[];
    dislikedGenres: number[];
    preferredDecades: string[];
    preferredLanguages: string[];
    minRating: number;
    moodPreferences: MoodTag[];
  };
  watchHistory: number[];
  ratings: Record<number, number>;
  implicitSignals: {
    hoverTime: Record<number, number>;
    lastActive: string;
    clickThroughRate: number;
  };
}

export interface RecommendationContext {
  mood?: MoodTag;
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
  includeWatched?: boolean;
}

export interface ScoreBreakdown {
  content: number;
  collaborative: number;
  trending: number;
  personalization: number;
}

export type RecommendationCategory = 
  | 'personalized' 
  | 'trending' 
  | 'collaborative' 
  | 'content-based' 
  | 'hidden-gem' 
  | 'new-release' 
  | 'critically-acclaimed';

export interface RecommendationResult {
  movie: TMDBMovie;
  score: number;
  breakdown: ScoreBreakdown;
  reason: string;
  confidence: number;
  category: RecommendationCategory;
}