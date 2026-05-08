'use client';

import { useState } from 'react';
import LanguageFilter from '@/components/Filters';

export default function QuickPicksPage() {
  const [language, setLanguage] = useState("");

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-10 text-white">
      <h1 className="text-4xl font-black mb-4 uppercase tracking-tighter italic">Quick <span className="text-red-600">Picks</span></h1>
      <p className="text-gray-500 mb-8">Choose your mood to get instant recommendations.</p>
      <div className="mb-10">
        <LanguageFilter setLanguage={setLanguage} />
      </div>
      <div className="w-full max-w-4xl bg-zinc-900 h-96 rounded-3xl border border-white/10 flex items-center justify-center italic text-zinc-600">
        Mood Selector UI coming soon...
      </div>
    </div>
  );
}