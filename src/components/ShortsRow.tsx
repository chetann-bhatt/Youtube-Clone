import React from 'react';
import { PlaySquare, Flame } from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { formatViews } from '../utils/formatters';

export const ShortsRow: React.FC = () => {
  const { shorts, goToShorts } = useYouTube();

  return (
    <div className="my-8 py-4 border-y border-zinc-800/60 light:border-zinc-200">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4 px-1">
        <div className="w-7 h-7 rounded-lg bg-red-600/10 flex items-center justify-center text-red-600">
          <PlaySquare className="w-5 h-5 fill-red-600 text-transparent" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white light:text-zinc-900">
          Shorts
        </span>
      </div>

      {/* Grid of Shorts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
        {shorts.map((short, index) => (
          <div
            key={short.id}
            onClick={() => goToShorts(index)}
            className="group cursor-pointer flex flex-col gap-2 relative"
          >
            {/* 9:16 Vertical Thumbnail */}
            <div className="relative aspect-[9/16] w-full rounded-2xl overflow-hidden bg-zinc-900">
              <img
                src={short.thumbnailUrl}
                alt={short.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-sm font-semibold line-clamp-2 leading-snug drop-shadow-md">
                  {short.title}
                </p>
                <p className="text-xs text-zinc-300 mt-1 font-medium">
                  {formatViews(short.views)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
