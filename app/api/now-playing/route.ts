import { NextResponse } from 'next/server';
import { getNowPlayingMovies } from '@/lib/tmdb';

export async function GET() {
  try {
    const movies = await getNowPlayingMovies();
    return NextResponse.json(movies);
  } catch (error) {
    console.error('Error fetching now playing movies:', error);
    return NextResponse.json({ error: 'Failed to fetch now playing movies' }, { status: 500 });
  }
}