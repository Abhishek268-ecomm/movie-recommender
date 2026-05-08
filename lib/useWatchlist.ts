import { useState, useEffect, useCallback } from 'react';
import { TMDBMovie } from './types';

const STORAGE_KEY = 'cinematch_watchlist';

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<TMDBMovie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setWatchlist(JSON.parse(stored));
    setIsLoading(false);
  }, []);

  const syncToStorage = useCallback((list: TMDBMovie[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    setWatchlist(list);
  }, []);

  const addToWatchlist = (movie: TMDBMovie) => {
    if (!watchlist.find(m => m.id === movie.id)) {
      syncToStorage([...watchlist, movie]);
    }
  };

  const removeFromWatchlist = (id: number) => {
    syncToStorage(watchlist.filter(m => m.id !== id));
  };

  const clearWatchlist = () => syncToStorage([]);

  return {
    watchlist,
    isLoading,
    addToWatchlist,
    removeFromWatchlist,
    clearWatchlist,
    isInWatchlist: (id: number) => watchlist.some(m => m.id === id),
  };
}