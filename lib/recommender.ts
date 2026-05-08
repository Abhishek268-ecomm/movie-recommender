import { TMDBMovie, RecommendationResult } from './types';

const WATCHED_KEY = 'watched';

export interface Preferences {
  genres: number[];
  language: string;
  mood?: string;
  era?: string;
  selectedMovies?: TMDBMovie[];
}

export function scoreMovie(movie: TMDBMovie, preferences: Preferences): number {
  let score = 0;
  const movieGenres = movie.genre_ids || [];

  // 1. Genre match (+5)
  if (preferences.genres.some(g => movieGenres.includes(g))) {
    score += 5;
  }

  // 2. Language match (+3)
  if (movie.original_language === preferences.language) {
    score += 3;
  }

  // 3. Mood match (+4) 
  // Logic: Map mood to common genre IDs
  const moodMap: Record<string, number[]> = { 'feel-good': [35, 10751], 'dark': [27, 53], 'intense': [28, 12] };
  if (preferences.mood && moodMap[preferences.mood]?.some(g => movieGenres.includes(g))) {
    score += 4;
  }

  // 4. Era match (+2)
  if (preferences.era && movie.release_date) {
    if (movie.release_date.startsWith(preferences.era.substring(0, 3))) score += 2;
  }

  // 5. Rating > 7 (+2)
  if (movie.vote_average > 7) {
    score += 2;
  }

  // 6. Popularity (+1)
  if (movie.popularity > 100) {
    score += 1;
  }

  return score;
}

export function getReason(movie: TMDBMovie, preferences: Preferences): string {
  if (preferences.selectedMovies) {
    // Find selected movie with most genre overlap
    let maxOverlap = 0;
    let bestMatch: TMDBMovie | null = null;
    for (const selected of preferences.selectedMovies.filter(Boolean)) {
      const overlap = selected.genre_ids?.filter(g => movie.genre_ids?.includes(g)).length || 0;
      if (overlap > maxOverlap) {
        maxOverlap = overlap;
        bestMatch = selected;
      }
    }
    if (bestMatch && maxOverlap > 0) {
      return `Similar to "${bestMatch.title}"`;
    }
  }

  if (preferences.genres.some(g => movie.genre_ids?.includes(g))) {
    return "Matches your favorite genre";
  }
  if (movie.original_language === preferences.language) {
    return "Matches your preferred language";
  }
  if (preferences.mood && movie.vote_average > 7) {
    return "Feel-good and highly rated";
  }
  if (preferences.era && movie.release_date?.startsWith(preferences.era.slice(0, 3))) {
    return `From the ${preferences.era}`;
  }
  if (movie.vote_average > 7) {
    return "Highly rated";
  }
  if (movie.popularity > 100) {
    return "Popular choice";
  }
  return "Recommended for you";
}

export function getWatchedMovies(): TMDBMovie[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(WATCHED_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * FAKE AI Parsing Logic for Chat
 */
export function parseChatQuery(query: string) {
  const q = query.toLowerCase();
  const result = { genre: 0, lang: 'en', mood: '' };
  
  // Language map
  if (q.includes('hindi')) result.lang = 'hi';
  if (q.includes('spanish')) result.lang = 'es';
  if (q.includes('korean')) result.lang = 'ko';
  if (q.includes('japanese')) result.lang = 'ja';
  if (q.includes('french')) result.lang = 'fr';
  if (q.includes('tamil')) result.lang = 'ta';
  if (q.includes('telugu')) result.lang = 'te';

  // Genre map
  if (q.includes('action')) result.genre = 28;
  if (q.includes('comedy')) result.genre = 35;
  if (q.includes('horror') || q.includes('scary')) result.genre = 27;
  if (q.includes('sci-fi') || q.includes('science fiction')) result.genre = 878;
  if (q.includes('drama')) result.genre = 18;
  if (q.includes('romance') || q.includes('romantic')) result.genre = 10749;
  if (q.includes('thriller')) result.genre = 53;
  if (q.includes('mystery')) result.genre = 9648;
  if (q.includes('animation')) result.genre = 16;

  // Mood intent
  if (q.includes('mind bending') || q.includes('brain')) result.mood = 'mind-bending';
  if (q.includes('dark')) result.mood = 'dark';
  if (q.includes('feel good') || q.includes('happy')) result.mood = 'feel-good';
  if (q.includes('intense')) result.mood = 'intense';

  return result;
}

export function getAIResponseText(query: string, count: number): string {
  const q = query.toLowerCase();
  if (count === 0) return "I couldn't find exact matches for that, but here are some popular picks you might enjoy! 🍿";
  
  const intros = [
    "Great choice! I've found some amazing titles for you: 🎬",
    "Based on your vibe, you should definitely check these out: 👇",
    "Looking for that? Here are my top recommendations: 🌟",
    "I've scanned the database and these fit perfectly: ✨"
  ];

  let response = intros[Math.floor(Math.random() * intros.length)];

  if (q.includes('hindi')) response = "Namaste! Here are some top-tier Hindi movies for you: 🇮🇳";
  if (q.includes('horror') || q.includes('scary')) response = "Preparing to be scared? Check these out... if you dare! 😱";
  if (q.includes('comedy') || q.includes('funny')) response = "Ready for some laughs? These are hilarious: 😂";
  if (q.includes('action')) response = "Buckle up! These action-packed hits are perfect: 🔥";
  
  return response;
}

export function getRecentlyViewed(): TMDBMovie[] {
  if (typeof window === 'undefined') return [];
  const history = localStorage.getItem('movie_history');
  return history ? JSON.parse(history).slice(0, 6) : [];
}

/**
 * Normalizes movie data to ensure genre_ids exists (converts from 'genres' if needed)
 */
function normalizeMovie(movie: TMDBMovie | { genre_ids?: number[]; genres?: Array<{ id: number }> }): TMDBMovie {
  if (!movie) return {} as TMDBMovie;
  const genreArray = 'genre_ids' in movie && movie.genre_ids ? movie.genre_ids : [];
  const genresFromObj = 'genres' in movie && movie.genres ? movie.genres.map((g: { id: number }) => g.id) : [];
  
  return {
    ...movie,
    genre_ids: genreArray.length > 0 ? genreArray : genresFromObj,
  } as TMDBMovie;
}

/**
 * Extracts keywords from movie overview (basic word matching)
 * Returns common words from the overview
 */
function extractKeywords(overview: string): Set<string> {
  if (!overview) return new Set();
  
  // Remove common stop words
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from',
    'is', 'are', 'was', 'were', 'be', 'have', 'has', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those', 'as', 'if', 'when'
  ]);

  return new Set(
    overview
      .toLowerCase()
      .split(/\W+/)
      .filter((word) => word.length > 4 && !stopWords.has(word))
  );
}

/**
 * Calculates keyword similarity between two overviews (0-1)
 */
function keywordSimilarity(overview1: string, overview2: string): number {
  const keywords1 = extractKeywords(overview1);
  const keywords2 = extractKeywords(overview2);
  
  if (keywords1.size === 0 || keywords2.size === 0) return 0;
  
  const intersection = new Set([...keywords1].filter(k => keywords2.has(k)));
  const union = new Set([...keywords1, ...keywords2]);
  
  return intersection.size / union.size;
}

function calculateGenreSimilarity(genres1: number[] | undefined, genres2: number[] | undefined): number {
  if (!genres1 || !genres2 || genres1.length === 0 || genres2.length === 0) return 0;
  const set1 = new Set(genres1);
  const set2 = new Set(genres2);
  const intersection = new Set([...set1].filter(id => set2.has(id)));
  const union = new Set([...set1, ...set2]);
  return intersection.size / union.size;
}

/**
 * Advanced Hybrid scoring for watched history with Diversity Penalty:
 * score = (genre * 0.5) + (rating * 0.2) + (pop * 0.1) - (diversity * 0.2)
 */
export function getRecommendationsFromWatched(
  watchedMovies: TMDBMovie[],
  allMovies: TMDBMovie[]
): TMDBMovie[] {
  if (!Array.isArray(watchedMovies) || watchedMovies.length === 0) return [];

  // Filter invalid movies from watched and create profile
  const validWatched = watchedMovies.filter(m => m.id && m.title);
  const watchedIds = new Set(validWatched.map(m => m.id));

  const watchedGenresSet = new Set<number>();
  const watchedLanguageSet = new Set<string>();
  validWatched.forEach(m => {
    const normalized = normalizeMovie(m);
    normalized.genre_ids?.forEach(id => watchedGenresSet.add(id));
    if (normalized.original_language) watchedLanguageSet.add(normalized.original_language);
  });

  const avgWatchedRating = validWatched.reduce((acc, m) => acc + m.vote_average, 0) / validWatched.length;
  const maxPop = Math.max(...allMovies.map(m => m.popularity), 1);
  const preferences: Preferences = {
    genres: Array.from(watchedGenresSet),
    language: Array.from(watchedLanguageSet)[0] || 'en-US',
    mood: undefined,
    era: undefined,
  };

  const pool = Array.from(new Map(allMovies.map(m => [m.id, m])).values())
    .filter(m => m.id && m.title && m.poster_path && !watchedIds.has(m.id))
    .map(m => normalizeMovie(m));

  const results: TMDBMovie[] = [];
  const poolWithBaseScores = pool.map(movie => ({
    movie,
    baseScore: scoreMovie(movie, preferences),
  }));

  // Greedy selection with diversity penalty
  while (results.length < 20 && poolWithBaseScores.length > 0) {
    poolWithBaseScores.forEach(item => {
      let diversityPenalty = 0;
      let contentSimilarityBoost = 0;

      if (results.length > 0) {
        const maxSim = Math.max(...results.map(r => calculateGenreSimilarity(r.genre_ids, item.movie.genre_ids)));
        diversityPenalty = maxSim * 5;
      }

      // Boost based on specific similarity to actual content of watched movies
      validWatched.slice(0, 5).forEach(w => {
        const gSim = calculateGenreSimilarity(w.genre_ids, item.movie.genre_ids);
        const kSim = keywordSimilarity(w.overview, item.movie.overview);
        contentSimilarityBoost = Math.max(contentSimilarityBoost, (gSim * 6) + (kSim * 4));
      });

      (item as any).currentScore = item.baseScore + contentSimilarityBoost - diversityPenalty;
    });

    poolWithBaseScores.sort((a, b) => (b as any).currentScore - (a as any).currentScore);
    const best = poolWithBaseScores.shift();
    if (best) results.push(best.movie);
  }

  return results;
}

/**
 * Simplified accurate logic for Next Watch Flow
 */
export function getRecommendationsFromSelection(
  selected: TMDBMovie[],
  pool: TMDBMovie[]
): TMDBMovie[] {
  if (!Array.isArray(selected) || selected.length === 0) return [];

  // Ensure pool has no duplicates
  const uniquePool = Array.from(new Map(pool.map(m => [m.id, m])).values());
  const selectedIds = new Set(selected.map(m => m.id));

  // 1. Calculate aggregate profile from selected movies
  const selectedGenresSet = new Set<number>();
  selected.forEach(m => {
    const normalized = normalizeMovie(m);
    normalized.genre_ids?.forEach(id => selectedGenresSet.add(id));
  });

  const avgRating = selected.reduce((acc, m) => acc + m.vote_average, 0) / selected.length;

  const selectedLanguageSet = new Set<string>(selected.map((m) => m.original_language));
  const preferences: Preferences = {
    genres: Array.from(selectedGenresSet),
    language: Array.from(selectedLanguageSet)[0] || 'en-US',
    mood: undefined,
    era: undefined,
    selectedMovies: selected,
  };
  const results: TMDBMovie[] = [];
  const scoredPool = uniquePool
    .filter((m) => !selectedIds.has(m.id))
    .map(m => {
      const normalized = normalizeMovie(m);
      return { movie: normalized, baseScore: scoreMovie(normalized, preferences) };
    });

  while (results.length < 20 && scoredPool.length > 0) {
    scoredPool.forEach(item => {
      let diversityPenalty = 0;
      let selectionSimilarityBoost = 0;

      if (results.length > 0) {
        const maxResSim = Math.max(...results.map(r => calculateGenreSimilarity(r.genre_ids, item.movie.genre_ids)));
        // Stronger penalty to prevent repetitive results in the recommendation list
        diversityPenalty = maxResSim * 5; 
      }

      // Boost based on direct similarity to the SPECIFIC movies the user picked
      selected.forEach(s => {
        const gSim = calculateGenreSimilarity(s.genre_ids, item.movie.genre_ids);
        const kSim = keywordSimilarity(s.overview, item.movie.overview);
        selectionSimilarityBoost = Math.max(selectionSimilarityBoost, (gSim * 12) + (kSim * 6));
      });

      (item as any).currentScore = item.baseScore + selectionSimilarityBoost - diversityPenalty;
    });

    scoredPool.sort((a, b) => (b as any).currentScore - (a as any).currentScore);
    const best = scoredPool.shift();
    if (best) results.push(best.movie);
  }

  return results;
}

export function getTasteProfile(movies: TMDBMovie[]) {
  if (movies.length === 0) return null;
  const genreCounts: Record<number, number> = {};
  movies.forEach(m => m.genre_ids?.forEach(id => genreCounts[id] = (genreCounts[id] || 0) + 1));
  const topGenreId = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0][0];
  const avgRating = movies.reduce((acc, m) => acc + m.vote_average, 0) / movies.length;
  
  return { topGenreId: parseInt(topGenreId), avgRating };
}

export function addToWatched(movie: TMDBMovie) {
  const watched = getWatchedMovies();
  if (!watched.find((m) => m.id === movie.id)) {
    const updated = [normalizeMovie(movie), ...watched];
    localStorage.setItem(WATCHED_KEY, JSON.stringify(updated));
  }
}