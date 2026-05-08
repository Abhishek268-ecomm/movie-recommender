'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { TMDBMovie } from '@/lib/types';
import { parseChatQuery, getAIResponseText, scoreMovie } from '@/lib/recommender';
import { getTrendingMovies } from '@/lib/tmdb';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  movies?: TMDBMovie[];
}

export default function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hey! I'm your CineMatch Assistant. What kind of movie are you in the mood for today? 🍿", sender: 'ai' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [moviePool, setMoviePool] = useState<TMDBMovie[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getTrendingMovies().then(setMoviePool);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), text, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI "Thinking"
    setTimeout(() => {
      const { genre, lang, mood } = parseChatQuery(text);
      const prefs = { genres: genre ? [genre] : [], language: lang, mood };
      
      const ranked = moviePool
        .map(m => ({ ...m, score: scoreMovie(m, prefs) }))
        .sort((a, b) => b.score - a.score)
        .filter(m => m.score > 0 || !genre) // Basic fallback logic
        .slice(0, 4);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: getAIResponseText(text, ranked.length),
        sender: 'ai',
        movies: ranked
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1200);
  };

  const quickSuggestions = [
    "🎬 Action movies",
    "😂 Something funny",
    "❤️ Romantic Hindi movies",
    "🧠 Mind-bending Sci-Fi"
  ];

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[100] w-16 h-16 bg-red-600 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform group"
      >
        <span className="text-2xl group-hover:rotate-12 transition-transform">🤖</span>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 border-2 border-[#0f0f0f] rounded-full animate-pulse" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-[100] w-[90vw] md:w-[400px] h-[600px] bg-[#1a1a1a] border border-white/10 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden backdrop-blur-xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 bg-gradient-to-r from-red-600/20 to-transparent flex justify-between items-center">
              <div>
                <h3 className="font-black text-xl italic">CineMatch AI</h3>
                <p className="text-xs text-green-500 font-bold uppercase tracking-widest">Always Online</p>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>

            {/* Chat Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.sender === 'user' ? 'bg-red-600 text-white' : 'bg-white/10 text-gray-200'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    
                    {msg.movies && msg.movies.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        {msg.movies.map(movie => (
                          <Link key={movie.id} href={`/movie/${movie.id}`} className="group relative rounded-xl overflow-hidden bg-black/40 border border-white/5 hover:border-red-500 transition-colors">
                            <div className="aspect-[2/3] relative">
                              <Image 
                                src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`} 
                                alt={movie.title} fill className="object-cover"
                              />
                            </div>
                            <div className="p-1.5">
                              <p className="text-[10px] font-bold truncate">{movie.title}</p>
                              <p className="text-[8px] text-yellow-500">⭐ {movie.vote_average.toFixed(1)}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/10 rounded-2xl px-4 py-3 flex gap-1">
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Suggestions & Input */}
            <div className="p-4 bg-white/5 border-t border-white/10">
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3">
                {quickSuggestions.map(s => (
                  <button
                    key={s}
                    onClick={() => handleSend(s.substring(3))}
                    className="whitespace-nowrap px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-gray-400 hover:text-white hover:border-red-600 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
              
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
                className="relative"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask for a recommendation..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-600 transition-all"
                />
                <button className="absolute right-2 top-2 text-red-600 p-1 hover:scale-110 transition-transform">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}