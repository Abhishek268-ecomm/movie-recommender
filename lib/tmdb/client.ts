// File: /lib/tmdb/client.ts

import {
  TMDBMovie,
  TMDBMovieDetails,
  TMDBCredits,
  TMDBImages,
  TMDBVideos,
  TMDBWatchProviders,
  TMDBResponse,
  TMDBConfig,
  CacheEntry,
  APIError,
} from '@/lib/types';

class TMDBClient {
  private config: TMDBConfig;
  private cache = new Map<string, CacheEntry<any>>();
  private mockData: Record<string, any> = {};

  constructor(config: TMDBConfig) {
    this.config = config;
    this.loadMockData();
  }

  private loadMockData() {
    // Load mock data for development
    if (this.config.mockMode) {
      this.mockData = {
        trending: {
          page: 1,
          results: [
            {
              id: 550,
              title: 'Fight Club',
              overview: 'A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy.',
              poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
              backdrop_path: '/hZkgoQYus5vegHoetLkCJzb17zI.jpg',
              release_date: '1999-10-15',
              vote_average: 8.4,
              vote_count: 25000,
              genre_ids: [18],
              adult: false,
              original_language: 'en',
              original_title: 'Fight Club',
              popularity: 50.0,
              video: false,
            },
            // Add more mock movies...
          ],
          total_pages: 1,
          total_results: 20,
        },
        movie: {
          550: {
            id: 550,
            title: 'Fight Club',
            overview: 'A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy.',
            poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
            backdrop_path: '/hZkgoQYus5vegHoetLkCJzb17zI.jpg',
            release_date: '1999-10-15',
            vote_average: 8.4,
            vote_count: 25000,
            genre_ids: [18],
            genres: [{ id: 18, name: 'Drama' }],
            runtime: 139,
            status: 'Released',
            tagline: 'Mischief. Mayhem. Soap.',
            imdb_id: 'tt0137523',
            budget: 63000000,
            revenue: 100853753,
            spoken_languages: [{ english_name: 'English', iso_639_1: 'en', name: 'English' }],
            production_companies: [],
            production_countries: [],
            belongs_to_collection: null,
            adult: false,
            original_language: 'en',
            original_title: 'Fight Club',
            popularity: 50.0,
            video: false,
          },
        },
        credits: {
          550: {
            id: 550,
            cast: [
              {
                id: 819,
                name: 'Edward Norton',
                character: 'The Narrator',
                credit_id: '52fe4250c3a36847f80149fd',
                order: 0,
                profile_path: '/5XBzD5WuTyVQZeS4VI25z2moMei.jpg',
                gender: 2,
                known_for_department: 'Acting',
              },
              {
                id: 287,
                name: 'Brad Pitt',
                character: 'Tyler Durden',
                credit_id: '52fe4250c3a36847f80149ff',
                order: 1,
                profile_path: '/kU3B75TyRiCgE270EyZnHjfivoq.jpg',
                gender: 2,
                known_for_department: 'Acting',
              },
            ],
            crew: [
              {
                id: 7467,
                name: 'David Fincher',
                job: 'Director',
                department: 'Directing',
                credit_id: '52fe4250c3a36847f80149f9',
                profile_path: '/tpE9AGdnb8JY2FMXPiQE3qjx5.jpg',
                gender: 2,
              },
            ],
          },
        },
      };
    }
  }

  private getCacheKey(endpoint: string, params?: Record<string, any>): string {
    const paramStr = params ? `?${new URLSearchParams(params).toString()}` : '';
    return `${endpoint}${paramStr}`;
  }

  private getCached<T>(key: string): T | null {
    if (!this.config.cacheEnabled) return null;

    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  private setCache<T>(key: string, data: T, ttl: number = 5 * 60 * 1000): void {
    if (!this.config.cacheEnabled) return;

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  private async request<T>(
    endpoint: string,
    params: Record<string, any> = {},
    retries: number = this.config.retryAttempts
  ): Promise<T> {
    const cacheKey = this.getCacheKey(endpoint, params);
    const cached = this.getCached<T>(cacheKey);
    if (cached) return cached;

    // Mock mode
    if (this.config.mockMode) {
      const mockResponse = this.getMockResponse(endpoint, params);
      if (mockResponse) {
        this.setCache(cacheKey, mockResponse);
        return mockResponse;
      }
    }

    const url = new URL(endpoint, this.config.baseUrl);
    url.searchParams.set('api_key', this.config.apiKey);

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(url.toString(), {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'CineMatch-AI/2.0',
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error: APIError = {
          message: `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
          endpoint,
          retryable: response.status >= 500 || response.status === 429,
        };

        if (error.retryable && retries > 0) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, this.config.retryAttempts - retries) * 1000));
          return this.request<T>(endpoint, params, retries - 1);
        }

        throw error;
      }

      const data = await response.json();
      this.setCache(cacheKey, data);
      return data;

    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Request timeout after ${this.config.timeout}ms`);
      }
      throw error;
    }
  }

  private getMockResponse(endpoint: string, params: Record<string, any>): any {
    // Simple mock response logic
    if (endpoint === '/trending/movie/week') {
      return this.mockData.trending;
    }

    if (endpoint.startsWith('/movie/') && !endpoint.includes('/')) {
      const movieId = endpoint.split('/')[2];
      return this.mockData.movie[movieId];
    }

    if (endpoint.includes('/credits')) {
      const movieId = endpoint.split('/')[2];
      return this.mockData.credits[movieId];
    }

    // Return empty results for other endpoints in mock mode
    return {
      page: 1,
      results: [],
      total_pages: 1,
      total_results: 0,
    };
  }

  // Public API methods
  async getTrendingMovies(timeWindow: 'day' | 'week' = 'week'): Promise<TMDBResponse<TMDBMovie>> {
    return this.request<TMDBResponse<TMDBMovie>>(`/trending/movie/${timeWindow}`);
  }

  async getMovieDetails(movieId: number): Promise<TMDBMovieDetails> {
    return this.request<TMDBMovieDetails>(`/movie/${movieId}`);
  }

  async getMovieCredits(movieId: number): Promise<TMDBCredits> {
    return this.request<TMDBCredits>(`/movie/${movieId}/credits`);
  }

  async getMovieImages(movieId: number): Promise<TMDBImages> {
    return this.request<TMDBImages>(`/movie/${movieId}/images`);
  }

  async getMovieVideos(movieId: number): Promise<TMDBVideos> {
    return this.request<TMDBVideos>(`/movie/${movieId}/videos`);
  }

  async getMovieWatchProviders(movieId: number): Promise<TMDBWatchProviders> {
    return this.request<TMDBWatchProviders>(`/movie/${movieId}/watch/providers`);
  }

  async discoverMovies(params: {
    genres?: number[];
    year?: number;
    minRating?: number;
    minVotes?: number;
    sortBy?: string;
    page?: number;
  } = {}): Promise<TMDBResponse<TMDBMovie>> {
    const queryParams: Record<string, any> = {
      sort_by: params.sortBy || 'vote_average.desc',
      page: params.page || 1,
    };

    if (params.genres?.length) {
      queryParams.with_genres = params.genres.join(',');
    }

    if (params.year) {
      queryParams.primary_release_year = params.year;
    }

    if (params.minRating) {
      queryParams['vote_average.gte'] = params.minRating;
    }

    if (params.minVotes) {
      queryParams['vote_count.gte'] = params.minVotes;
    }

    return this.request<TMDBResponse<TMDBMovie>>('/discover/movie', queryParams);
  }

  async searchMovies(query: string, page: number = 1): Promise<TMDBResponse<TMDBMovie>> {
    return this.request<TMDBResponse<TMDBMovie>>('/search/movie', {
      query: query.trim(),
      page,
    });
  }

  getImageUrl(path: string | null, size: 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w500'): string | null {
    if (!path) return null;
    return `${this.config.imageBaseUrl}/${size}${path}`;
  }

  clearCache(): void {
    this.cache.clear();
  }
}

// Singleton instance
let tmdbClient: TMDBClient | null = null;

export function getTMDBClient(): TMDBClient {
  if (!tmdbClient) {
    const config: TMDBConfig = {
      apiKey: process.env.NEXT_PUBLIC_TMDB_API_KEY || '',
      baseUrl: 'https://api.themoviedb.org/3',
      imageBaseUrl: 'https://image.tmdb.org/t/p',
      mockMode: process.env.NODE_ENV === 'development' && !process.env.NEXT_PUBLIC_TMDB_API_KEY,
      cacheEnabled: true,
      retryAttempts: 3,
      timeout: 10000,
    };

    tmdbClient = new TMDBClient(config);
  }

  return tmdbClient;
}

// Convenience exports
export const tmdb = getTMDBClient();
export default tmdb;