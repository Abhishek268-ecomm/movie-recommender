"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function NewWatch() {
  useEffect(() => {
    // This log confirms the component has successfully hydrated on the client
    console.log("NewWatch component mounted and interactive.");
  }, []);

  return (
    <div className="grid md:grid-cols-2 gap-6 mt-10 relative z-10">
      {/* Quick Picks */}
      <Link
        href="/quick-picks"
        onClick={() => console.log("Navigation triggered: Quick Picks")}
        className="block cursor-pointer p-8 rounded-3xl bg-zinc-900/50 hover:bg-zinc-800 transition transform hover:scale-[1.02] border border-white/5 hover:border-red-600/30 group shadow-2xl pointer-events-auto"
      >
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-3xl font-black text-white">Quick <span className="text-red-600">Picks</span></h2>
          <div className="bg-red-600 p-3 rounded-full group-hover:bg-red-500 transition shadow-lg">
            <span className="text-white text-xl">→</span>
          </div>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
          Choose a mood and genre. Simple, fast, accurate discovery for your next binge session.
        </p>
      </Link>

      {/* Build Your Taste */}
      <Link
        href="/build-taste"
        onClick={() => console.log("Navigation triggered: Build Your Taste")}
        className="block cursor-pointer p-8 rounded-3xl bg-zinc-900/50 hover:bg-zinc-800 transition transform hover:scale-[1.02] border border-white/5 hover:border-gray-500/30 group shadow-2xl pointer-events-auto"
      >
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-3xl font-black text-white">Build Your <span className="text-gray-500">Taste</span></h2>
          <div className="bg-zinc-800 p-3 rounded-full group-hover:bg-zinc-700 transition shadow-lg">
            <span className="text-white text-xl">🔍</span>
          </div>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
          Search for movies you love. Our engine analyzes your DNA to find advanced algorithmic matches.
        </p>
      </Link>
    </div>
  );
}