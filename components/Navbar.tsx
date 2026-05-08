'use client';
import Link from 'next/link';
import SearchBar from '@/components/SearchBar';

export default function Navbar({ onSearch }: { onSearch: (query: string) => void }) {
  return (
    <nav className="glass-nav px-6 py-3 flex flex-col md:flex-row items-center gap-4 md:gap-0 justify-between">
      <div className="flex items-center gap-4 w-full md:w-auto">
        <Link href="/" className="text-2xl font-black tracking-tighter text-red-500">
          CineMatch<span className="text-white">AI</span>
        </Link>
        <SearchBar onSearch={onSearch} />
      </div>
      <div className="flex items-center gap-3">
        <Link href="/recommend" className="px-5 py-2 bg-white/10 hover:bg-white/20 rounded-full transition text-sm font-semibold">
          Next Watch
        </Link>
        <Link href="/watchlist" className="px-5 py-2 bg-white/10 hover:bg-white/20 rounded-full transition text-sm font-semibold">
          My List
        </Link>
      </div>
    </nav>
  );
}