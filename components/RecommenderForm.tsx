'use client';

import { useState } from 'react';
import { GENRE_MAP, MOOD_TO_GENRES, DiscoverParams } from '@/lib/tmdb';
import { motion } from 'framer-motion';
import { MoodTag } from '@/lib/types';

interface RecommenderFormProps {
  onSubmit: (params: DiscoverParams) => void;
  loading: boolean;
}

const MOOD_ICONS: Record<MoodTag | 'Any', string> = {
  Any: '🎬',
  'feel-good': '😊',
  dark: '🌑',
  'mind-bending': '🤯',
  romantic: '❤️',
  'action-packed': '💥',
  'thought-provoking': '🤔',
  'light-hearted': '🍿',
  intense: '🔥',
  comedic: '😂',
};

const ERA_OPTIONS = ['Any', '2020s', '2010s', '2000s', '1990s', 'Classic'];

const ERA_TO_YEAR: Record<string, string> = {
  '2020s': '2023',
  '2010s': '2015',
  '2000s': '2005',
  '1990s': '1995',
};

const LANGUAGE_OPTIONS = [
  { value: 'en-US', label: 'English' },
  { value: 'es-ES', label: 'Spanish' },
  { value: 'ko-KR', label: 'Korean' },
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'fr-FR', label: 'French' },
];

export default function RecommenderForm({ onSubmit, loading }: RecommenderFormProps) {
  const [genres, setGenres] = useState<string[]>([]);
  const [mood, setMood] = useState<MoodTag | 'Any'>('Any');
  const [era, setEra] = useState('Any');
  const [language, setLanguage] = useState('en-US');

  const handleGenreToggle = (genre: string) => {
    setGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((g) => g !== genre)
        : [...prev, genre]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedGenreIds = genres.map((g) => GENRE_MAP[g]).filter(Boolean);
    let finalGenres = selectedGenreIds;

    if (mood !== 'Any' && MOOD_TO_GENRES[mood]) {
      const moodGenres = MOOD_TO_GENRES[mood];
      finalGenres = [...new Set([...finalGenres, ...moodGenres])];
    }

    const params: DiscoverParams = {
      genres: finalGenres.length > 0 ? finalGenres : undefined,
      year: era !== 'Any' ? ERA_TO_YEAR[era] : undefined,
      language,
      minRating: 7.0,
      minVotes: 100,
      sortBy: 'popularity.desc',
      mood: mood !== 'Any' ? mood : undefined,
      era: era !== 'Any' ? era : undefined,
    };

    onSubmit(params);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-10 bg-[var(--bg-secondary)]/50 p-8 rounded-2xl border border-[var(--glass-border)] backdrop-blur-xl"
    >
      <div>
        <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Select Genres</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.keys(GENRE_MAP).map((genre) => (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              key={genre}
              type="button"
              onClick={() => handleGenreToggle(genre)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                genres.includes(genre)
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                  : 'bg-transparent border-gray-700 text-gray-400'
              }`}
            >
              {genre}
            </motion.button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Set Your Mood</h3>
        <div className="flex flex-wrap gap-4">
          {Object.entries(MOOD_ICONS).map(([key, icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMood(key as MoodTag)}
              className={`flex flex-col items-center gap-2 p-3 min-w-[80px] rounded-xl transition-all border ${
                mood === key ? 'bg-white/10 border-[var(--accent-primary)]' : 'bg-transparent border-transparent grayscale'
              }`}
            >
              <span className="text-2xl">{icon}</span>
              <span className="text-[10px] font-bold uppercase">{key}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Preferred Era</h3>
          <div className="grid grid-cols-3 gap-2">
            {ERA_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setEra(option)}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border ${
                  era === option ? 'bg-white/10 border-white' : 'bg-transparent border-gray-800 text-gray-500'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Language Filter</h3>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="w-full rounded-2xl bg-[#111111] border border-gray-800 px-4 py-3 text-sm text-white outline-none focus:border-red-500 transition-all"
          >
            {LANGUAGE_OPTIONS.map((lang) => (
              <option key={lang.value} value={lang.value} className="bg-[#111111] text-white">
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-[var(--accent-primary)] hover:shadow-[var(--shadow-glow)] disabled:opacity-50 text-white rounded-xl font-bold uppercase tracking-widest transition-all"
      >
        {loading ? 'Finding Movies...' : '🎬 Generate Picks'}
      </button>
    </form>
  );
}
