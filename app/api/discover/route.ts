import { NextResponse } from 'next/server';
import { discoverMovies, DiscoverParams } from '@/lib/tmdb';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const params: DiscoverParams = {
      minRating: searchParams.get('minRating') ? parseFloat(searchParams.get('minRating')!) : undefined,
      minVotes: searchParams.get('minVotes') ? parseInt(searchParams.get('minVotes')!) : undefined,
      sortBy: searchParams.get('sortBy') || undefined,
    };
    const movies = await discoverMovies(params);
    return NextResponse.json(movies);
  } catch (error) {
    console.error('Error discovering movies:', error);
    return NextResponse.json({ error: 'Failed to discover movies' }, { status: 500 });
  }
}