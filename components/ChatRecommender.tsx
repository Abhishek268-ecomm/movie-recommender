'use client';
import { useState } from 'react';
import { TMDBMovie } from '@/lib/types';
import { parseChatQuery } from '@/lib/recommender';
import MovieCard from './MovieCard';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatRecommender({ pool }: { pool: TMDBMovie[] }) {
  const [query, setQuery] = useState('');
  const [chatResults, setChatResults] = useState<TMDBMovie[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const handleChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsTyping(true);
    const { genre, lang } = parseChatQuery(query);

    setTimeout(() => {
      const filtered = pool
        .filter(m => {
          const genreMatch = genre === 0 || m.genre_ids?.includes(genre);
          const langMatch = m.original_language === lang;
          return genreMatch && langMatch;
        })
        .slice(0, 5);
      
      setChatResults(filtered);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <section className="mb-14 p-8 rounded-[2.5rem] bg-gradient-to-br from-red-600/20 to-transparent border border-white/10">
      <div className="max-w-3xl">
        <h2 className="text-3xl font-black mb-2 italic">CineMatch AI Assistant</h2>
        <p className="text-gray-400 mb-6">Ask me anything: "Suggest me horror movies in Japanese"</p>
        
        <form onSubmit={handleChat} className="relative mb-8">
          <input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type your vibe..."
            className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-red-500 transition-all"
          />
          <button className="absolute right-3 top-3 bg-red-600 px-4 py-2 rounded-xl font-bold">Ask AI</button>
        </form>

        <AnimatePresence>
          {isTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2 mb-4">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce [animation-delay:0.4s]" />
            </motion.div>
          )}

          {chatResults.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 md:grid-cols-5 gap-4"
            >
              {chatResults.map(movie => (
                <div key={`chat-${movie.id}`} className="scale-90">
                  <MovieCard movie={movie} />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}