'use client';

import { useEffect } from 'react';

export default function BuildTastePage() {
  useEffect(() => {
    console.log("Build Your Taste Page mounted successfully.");
  }, []);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-10 text-white">
      <h1 className="text-4xl font-black mb-4 uppercase tracking-tighter">Build Your <span className="text-gray-500">Taste</span></h1>
      <p className="text-gray-500 mb-8">Search for 3 movies to train your personal recommendation engine.</p>
      <div className="w-full max-w-4xl bg-zinc-900 h-96 rounded-3xl border border-white/10 flex items-center justify-center italic text-zinc-600">
        Advanced AI DNA Search coming soon...
      </div>
    </div>
  );
}