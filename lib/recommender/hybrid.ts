// File: /lib/recommender/hybrid.ts

import type {
  TMDBMovie,
  MoodTag,
  UserProfile,
  RecommendationResult,
  RecommendationContext,
  ScoreBreakdown,
  RecommendationCategory,
} from '../types';

// Genre mappings for mood-based recommendations
export const MOOD_TO_GENRES: Record<MoodTag, number[]> = {
  'feel-good': [35, 10751, 16], // Comedy, Family, Animation
  dark: [27, 80, 53], // Horror, Crime, Thriller
  'mind-bending': [878, 9648, 18], // Sci-Fi, Mystery, Drama
  romantic: [10749, 35, 18], // Romance, Comedy, Drama
  'action-packed': [28, 12, 53], // Action, Adventure, Thriller
  'thought-provoking': [18, 36, 99], // Drama, History, Documentary
  'light-hearted': [35, 10751, 10402], // Comedy, Family, Music
  intense: [28, 53, 80], // Action, Thriller, Crime
  comedic: [35, 10751, 16], // Comedy, Family, Animation
};

// Decade mappings
export const DECADE_TO_YEAR_RANGE: Record<string, { start: number; end: number }> = {
  '1920s': { start: 1920, end: 1929 },
  '1930s': { start: 1930, end: 1939 },
  '1940s': { start: 1940, end: 1949 },
  '1950s': { start: 1950, end: 1959 },
  '1960s': { start: 1960, end: 1969 },
  '1970s': { start: 1970, end: 1979 },
  '1980s': { start: 1980, end: 1989 },
  '1990s': { start: 1990, end: 1999 },
  '2000s': { start: 2000, end: 2009 },
  '2010s': { start: 2010, end: 2019 },
  '2020s': { start: 2020, end: 2029 },
};

/**
 * Layer 1: Content-Based Filtering
 * Scores movies based on genre match, keyword similarity, and user preferences
 */
export function getContentBasedScore(
  userPrefs: UserProfile['preferences'],
  movie: TMDBMovie,
  context?: RecommendationContext
): number {
  let score = 0;
  let totalWeight = 0;

  // 1. Genre match (weight: 0.4)
  const genreWeight = 0.4;
  const userGenres = new Set([...userPrefs.favoriteGenres, ...userPrefs.moodPreferences.flatMap(mood => MOOD_TO_GENRES[mood] || [])]);
  const movieGenres = new Set(movie.genre_ids);
  const genreOverlap = intersectionSize(userGenres, movieGenres);
  const genreScore = genreOverlap / Math.max(userGenres.size, 1);
  score += genreScore * genreWeight;

  // 2. Keyword/Overview similarity (weight: 0.3)
  // Note: In a real implementation, this would use cosine similarity on embeddings
  const keywordWeight = 0.3;
  const keywordScore = movie.overview.length > 50 ? 0.7 : 0.3; // Mock logic for similarity
  score += keywordScore * keywordWeight;

  // 3. Release era preference (weight: 0.1)
  const eraWeight = 0.1;
  if (userPrefs.preferredDecades.length > 0 && movie.release_date) {
    const movieYear = new Date(movie.release_date).getFullYear();
    const decadeMatch = userPrefs.preferredDecades.some(decade => {
      const range = DECADE_TO_YEAR_RANGE[decade];
      return range && movieYear >= range.start && movieYear <= range.end;
    });
    score += (decadeMatch ? 1 : 0) * eraWeight;
  }

  // 4. Quality/Rating (weight: 0.2)
  const ratingWeight = 0.2;
  const meetsRatingThreshold = movie.vote_average >= userPrefs.minRating;
  score += (meetsRatingThreshold ? 1 : 0) * ratingWeight;

  // Context-based adjustments
  if (context?.mood) {
    const moodGenres = MOOD_TO_GENRES[context.mood] || [];
    const moodOverlap = intersectionSize(new Set(moodGenres), movieGenres);
    score += (moodOverlap > 0 ? 0.1 : 0) * (moodOverlap / moodGenres.length);
  }

  return score;
}

/**
 * Layer 2: Collaborative Filtering (Mock Implementation)
 * In a real app, this would use user-item interaction matrix
 */
export function getCollaborativeScore(
  userId: string,
  movieId: number,
  userProfile?: UserProfile
): number {
  // Mock collaborative filtering based on user's watch history and ratings
  if (!userProfile) return 0.5; // Neutral score

  const userRating = userProfile.ratings[movieId];
  if (userRating !== undefined) {
    // If user has rated this movie, use their rating as confidence
    return userRating / 5; // Normalize to 0-1
  }

  // Simple mock: boost movies similar to highly-rated ones
  const highlyRatedMovies = Object.entries(userProfile.ratings)
    .filter(([, rating]) => rating >= 4)
    .map(([id]) => parseInt(id));

  // In a real implementation, this would use cosine similarity
  // between movie vectors in the user-item matrix
  return highlyRatedMovies.length > 0 ? 0.6 : 0.3;
}

/**
 * Layer 3: Trending & Freshness Boost
 * Boosts recent releases and movies with high velocity
 */
export function getTrendingBoost(
  movie: TMDBMovie,
  timeWindow: 'day' | 'week' | 'month' = 'week'
): number {
  const now = new Date();
  const releaseDate = new Date(movie.release_date);
  const daysSinceRelease = (now.getTime() - releaseDate.getTime()) / (1000 * 60 * 60 * 24);

  // Freshness boost: movies released in the last 90 days get extra points
  const freshnessBoost = daysSinceRelease <= 90 ? Math.max(0, (90 - daysSinceRelease) / 90) * 0.3 : 0;

  // Popularity boost: higher popularity scores get slight boost
  const popularityBoost = Math.min(movie.popularity / 100, 1) * 0.2;

  // Vote velocity: recent votes indicate trending
  const voteVelocity = movie.vote_count > 1000 ? 0.1 : 0;

  return Math.min(freshnessBoost + popularityBoost + voteVelocity, 1);
}

/**
 * Personalization layer based on implicit signals
 */
export function getPersonalizationScore(
  movie: TMDBMovie,
  userProfile: UserProfile,
  context?: RecommendationContext
): number {
  let score = 0;

  // Hover time indicates interest
  const hoverTime = userProfile.implicitSignals.hoverTime[movie.id] || 0;
  if (hoverTime > 10) { // More than 10 seconds of hover
    score += 0.2;
  }

  // Recent activity boost
  const lastActive = new Date(userProfile.implicitSignals.lastActive);
  const daysSinceActive = (Date.now() - lastActive.getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceActive < 7) {
    score += 0.1;
  }

  // Context-based adjustments
  if (context) {
    // Time of day preferences (mock)
    if (context.timeOfDay === 'evening' && movie.genre_ids.includes(27)) { // Horror in evening
      score += 0.1;
    }

    if (context.timeOfDay === 'morning' && movie.genre_ids.includes(35)) { // Comedy in morning
      score += 0.1;
    }
  }

  return Math.min(score, 0.5);
}

/**
 * Main hybrid scoring function
 */
export function calculateHybridScore(
  user: UserProfile,
  movie: TMDBMovie,
  context?: RecommendationContext
): RecommendationResult {
  const contentScore = getContentBasedScore(user.preferences, movie, context);
  const collaborativeScore = getCollaborativeScore(user.id, movie.id, user);
  const trendingScore = getTrendingBoost(movie);
  const personalizationScore = getPersonalizationScore(movie, user, context);

  const weights = {
    content: 0.5,
    collaborative: 0.3,
    trending: 0.2,
  };

  // Primary hybrid score
  let totalScore =
    contentScore * weights.content +
    collaborativeScore * weights.collaborative +
    trendingScore * weights.trending;

  // Apply personalization as a multiplier/boost
  totalScore = Math.min(totalScore + (personalizationScore * 0.2), 1);

  const breakdown: ScoreBreakdown = {
    content: contentScore,
    collaborative: collaborativeScore,
    trending: trendingScore,
    personalization: personalizationScore,
  };

  const category = determineCategory(breakdown, movie, user);
  const reason = generateExplanation(breakdown, category, movie, user);
  const confidence = calculateConfidence(breakdown);

  return {
    movie,
    score: totalScore,
    breakdown,
    reason,
    confidence,
    category,
  };
}

/**
 * Determine the primary recommendation category
 */
function determineCategory(
  breakdown: ScoreBreakdown,
  movie: TMDBMovie,
  user: UserProfile
): RecommendationCategory {
  const { content, collaborative, trending, personalization } = breakdown;

  // Check for new releases
  const releaseDate = new Date(movie.release_date);
  const daysSinceRelease = (Date.now() - releaseDate.getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceRelease <= 30) {
    return 'new-release';
  }

  // Check for critically acclaimed
  if (movie.vote_average >= 8.0 && movie.vote_count >= 1000) {
    return 'critically-acclaimed';
  }

  // Check for hidden gems
  if (movie.vote_average >= 7.0 && movie.vote_count < 500) {
    return 'hidden-gem';
  }

  // Determine based on score breakdown
  if (personalization > 0.3) {
    return 'personalized';
  }

  if (trending > collaborative && trending > content) {
    return 'trending';
  }

  if (collaborative > content) {
    return 'collaborative';
  }

  return 'content-based';
}

/**
 * Generate human-readable explanation for the recommendation
 */
function generateExplanation(
  breakdown: ScoreBreakdown,
  category: RecommendationCategory,
  movie: TMDBMovie,
  user: UserProfile
): string {
  const explanations = {
    'content-based': `Because you like ${getTopGenreName(user.preferences.favoriteGenres)} movies`,
    'collaborative': 'Based on movies similar to your favorites',
    'trending': 'Currently trending and popular',
    'personalized': 'Tailored to your viewing habits',
    'hidden-gem': 'A hidden gem with great reviews',
    'new-release': 'Fresh release you might enjoy',
    'critically-acclaimed': 'Critically acclaimed and highly rated',
  };

  let explanation = explanations[category];

  // Add context-specific details
  if (breakdown.content > 0.7) {
    explanation += ' with similar themes';
  }

  if (breakdown.trending > 0.5) {
    explanation += ' and gaining popularity';
  }

  return explanation;
}

/**
 * Calculate confidence score (0-1) based on breakdown consistency
 */
function calculateConfidence(breakdown: ScoreBreakdown): number {
  const scores = Object.values(breakdown);
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length;
  const consistency = Math.max(0, 1 - variance); // Lower variance = higher consistency

  return Math.min(mean * 0.8 + consistency * 0.2, 1);
}

/**
 * Get recommendations for a user from a pool of movies
 */
export function getRecommendationsForUser(
  user: UserProfile,
  moviePool: TMDBMovie[],
  context?: RecommendationContext,
  limit: number = 20
): RecommendationResult[] {
  const scored = moviePool
    .map(movie => calculateHybridScore(user, movie, context))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored;
}

/** Alias for general recommendation requests */
export const getRecommendations = (user: any, pool: TMDBMovie[]) => 
  getRecommendationsForUser(user, pool);

/**
 * Get recommendations similar to a specific movie
 */
export function getSimilarRecommendations(
  movie: TMDBMovie,
  user: UserProfile,
  moviePool: TMDBMovie[],
  context?: RecommendationContext,
  limit: number = 10
): RecommendationResult[] {
  // Filter out the original movie
  const filteredPool = moviePool.filter(m => m.id !== movie.id);

  // Boost movies with similar genres and themes
  const boostedPool = filteredPool.map(m => ({
    ...m,
    boostedScore: calculateGenreSimilarity(movie.genre_ids, m.genre_ids),
  }));

  return boostedPool
    .map(m => calculateHybridScore(user, m, context))
    .sort((a, b) => {
      // Prioritize genre similarity for "similar to" recommendations
      const aSimilarity = calculateGenreSimilarity(movie.genre_ids, a.movie.genre_ids);
      const bSimilarity = calculateGenreSimilarity(movie.genre_ids, b.movie.genre_ids);
      return (b.score + bSimilarity) - (a.score + aSimilarity);
    })
    .slice(0, limit);
}

// Utility functions
function intersectionSize(setA: Set<number>, setB: Set<number>): number {
  return new Set([...setA].filter(x => setB.has(x))).size;
}

function calculateGenreSimilarity(genresA: number[], genresB: number[]): number {
  const setA = new Set(genresA);
  const setB = new Set(genresB);
  const intersection = intersectionSize(setA, setB);
  const union = setA.size + setB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

function getTopGenreName(genreIds: number[]): string {
  // Mock genre name mapping - in real app, fetch from TMDB
  const genreNames: Record<number, string> = {
    28: 'Action',
    12: 'Adventure',
    16: 'Animation',
    35: 'Comedy',
    80: 'Crime',
    99: 'Documentary',
    18: 'Drama',
    10751: 'Family',
    14: 'Fantasy',
    36: 'History',
    27: 'Horror',
    10402: 'Music',
    9648: 'Mystery',
    10749: 'Romance',
    878: 'Sci-Fi',
    10770: 'TV Movie',
    53: 'Thriller',
    10752: 'War',
    37: 'Western',
  };

  const names = genreIds.map(id => genreNames[id]).filter(Boolean);
  return names.length > 0 ? names[0] : 'various';
}