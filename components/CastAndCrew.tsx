'use client';

import { TMDBCredits } from '@/lib/tmdb';

interface CastAndCrewProps {
  credits: TMDBCredits;
}

export default function CastAndCrew({ credits }: CastAndCrewProps) {
  const cast = credits.cast.slice(0, 10); // Top 10 cast members
  const directors = credits.crew.filter(person => person.job === 'Director');
  const writers = credits.crew.filter(person => person.job === 'Writer' || person.job === 'Screenplay');

  return (
    <div className="space-y-8">
      {/* Cast */}
      {cast.length > 0 && (
        <div>
          <h3 className="text-2xl font-bold text-white mb-6">Cast</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {cast.map(person => (
              <div key={person.id} className="text-center">
                <div className="aspect-[2/3] bg-gray-800 rounded-lg mb-3 overflow-hidden">
                  {person.profile_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w300${person.profile_path}`}
                      alt={person.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500">
                      <span className="text-4xl">👤</span>
                    </div>
                  )}
                </div>
                <h4 className="text-white font-medium text-sm mb-1">{person.name}</h4>
                <p className="text-gray-400 text-xs">{person.character}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Crew */}
      {(directors.length > 0 || writers.length > 0) && (
        <div>
          <h3 className="text-2xl font-bold text-white mb-6">Crew</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {directors.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-gray-300 mb-3">Director{directors.length > 1 ? 's' : ''}</h4>
                <div className="space-y-2">
                  {directors.map(person => (
                    <div key={person.id} className="flex items-center gap-3">
                      {person.profile_path && (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${person.profile_path}`}
                          alt={person.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                      <span className="text-gray-300">{person.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {writers.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-gray-300 mb-3">Writer{writers.length > 1 ? 's' : ''}</h4>
                <div className="space-y-2">
                  {writers.map(person => (
                    <div key={person.id} className="flex items-center gap-3">
                      {person.profile_path && (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${person.profile_path}`}
                          alt={person.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                      <span className="text-gray-300">{person.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
