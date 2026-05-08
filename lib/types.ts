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

export interface TMDBCastMember {
  id: number;
  name: string;
  character: string;
  credit_id: string;
  order: number;
  profile_path: string | null;
  gender: number | null;
  known_for_department: string;
}

export interface TMDBCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  credit_id: string;
  profile_path: string | null;
  gender: number | null;
}

export interface TMDBCredits {
  id: number;
  cast: TMDBCastMember[];
  crew: TMDBCrewMember[];
}

export interface TMDBImageResult {
  file_path: string | null;
  width: number;
  height: number;
  iso_639_1: string | null;
  aspect_ratio: number;
}

export interface TMDBImages {
  id: number;
  backdrops: TMDBImageResult[];
  posters: TMDBImageResult[];
}

export interface TMDBVideoResult {
  id: string;
  iso_639_1: string;
  iso_3166_1: string;
  key: string;
  name: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
}

export interface TMDBVideos {
  id: number;
  results: TMDBVideoResult[];
}

export interface TMDBWatchProviders {
  id: number;
  results: Record<
    string,
    {
      link: string;
      flatrate?: Array<{
        provider_id: number;
        logo_path: string | null;
        provider_name: string;
      }>;
      rent?: Array<{
        provider_id: number;
        logo_path: string | null;
        provider_name: string;
      }>;
      buy?: Array<{
        provider_id: number;
        logo_path: string | null;
        provider_name: string;
      }>;
    }
  >;
}

export interface TMDBProviderItem {
  provider_id: number;
  logo_path: string | null;
  provider_name: string;
}

export interface TMDBProviderResult {
  link: string;
  flatrate?: TMDBProviderItem[];
  rent?: TMDBProviderItem[];
  buy?: TMDBProviderItem[];
}

export interface TMDBResponse<T> {
  results: T[];
  page: number;
  total_pages: number;
  total_results: number;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBConfig {
  apiKey: string;
  baseUrl: string;
  imageBaseUrl: string;
  mockMode: boolean;
  cacheEnabled: boolean;
  retryAttempts: number;
  timeout: number;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export interface APIError {
  message: string;
  status: number;
  endpoint: string;
  retryable: boolean;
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
  watchHistory: number[];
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
  progress: number;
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

export interface RecommendationContext {
  userId: string;
  sessionId: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  mood?: MoodTag;
  occasion?: 'alone' | 'with-partner' | 'with-friends' | 'family' | 'date';
}

export type RecommendationCategory =
  | 'content-based'
  | 'collaborative'
  | 'trending'
  | 'personalized'
  | 'hidden-gem'
  | 'new-release'
  | 'critically-acclaimed';
