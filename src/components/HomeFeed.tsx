import React from 'react';
import { CategoryChips } from './CategoryChips';
import { VideoCard } from './VideoCard';
import { ShortsRow } from './ShortsRow';
import { useYouTube } from '../context/YouTubeContext';
import { Upload, Trash2 } from 'lucide-react';

export const HomeFeed: React.FC = () => {
  const { allVideos, userVideos, selectedCategory, isLiveYouTube, setUploadModalOpen } = useYouTube();

  // Filter and sort feed videos according to selectedCategory (Trending, Music, Gaming, News, Sports, etc.)
  const filteredVideos = React.useMemo(() => {
    if (!selectedCategory || selectedCategory === 'All') {
      return allVideos;
    }

    const cat = selectedCategory.toLowerCase();

    // 1. Trending: Sort by view count descending
    if (cat === 'trending') {
      return [...allVideos].sort((a, b) => b.views - a.views);
    }

    // 2. Category / Topic Match
    const matches = allVideos.filter(v => {
      // Direct category string match
      if (v.category.toLowerCase() === cat) return true;
      // Tag match
      if (v.tags?.some(t => t.toLowerCase().includes(cat))) return true;

      // Smart semantic keyword matches
      const t = v.title.toLowerCase();
      const d = v.description.toLowerCase();

      if (cat === 'music') {
        return (
          t.includes('song') ||
          t.includes('music') ||
          t.includes('audio') ||
          t.includes('track') ||
          t.includes('arijit') ||
          t.includes('dance') ||
          t.includes('king') ||
          v.category.toLowerCase().includes('music')
        );
      }
      if (cat === 'gaming') {
        return (
          t.includes('game') ||
          t.includes('gaming') ||
          t.includes('pmgc') ||
          t.includes('pubg') ||
          t.includes('bgmi') ||
          t.includes('snax') ||
          t.includes('clutch') ||
          v.category.toLowerCase().includes('gaming')
        );
      }
      if (cat === 'news') {
        return (
          t.includes('news') ||
          t.includes('today') ||
          t.includes('update') ||
          t.includes('report') ||
          v.category.toLowerCase().includes('news')
        );
      }
      if (cat === 'sports') {
        return (
          t.includes('sport') ||
          t.includes('match') ||
          t.includes('tournament') ||
          t.includes('championship') ||
          t.includes('cup') ||
          t.includes('cricket') ||
          t.includes('football') ||
          v.category.toLowerCase().includes('sport')
        );
      }

      return t.includes(cat) || d.includes(cat);
    });

    return matches.length > 0 ? matches : allVideos;
  }, [allVideos, selectedCategory]);

  // Separate user uploads from the main feed videos (avoid showing them twice)
  const userUploadIds = new Set(userVideos.map(v => v.id));
  const feedVideos = filteredVideos.filter(v => !userUploadIds.has(v.id));

  const firstBatch = feedVideos.slice(0, 4);
  const remainingBatch = feedVideos.slice(4);

  return (
    <div className="w-full">
      <CategoryChips />

      <div className="pt-4 sm:pt-6 pb-8 px-3 sm:px-5 md:px-6 max-w-[2200px] mx-auto">

        {/* ===== YOUR UPLOADS SHELF ===== */}
        {userVideos.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-7 h-7 rounded-full bg-red-600/20 flex items-center justify-center">
                <Upload className="w-3.5 h-3.5 text-red-500" />
              </div>
              <h2 className="text-base font-bold text-white light:text-zinc-900">Your Uploads</h2>
              <span className="text-xs text-zinc-500 bg-zinc-800 light:bg-zinc-100 px-2 py-0.5 rounded-full">
                {userVideos.length} video{userVideos.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8">
              {userVideos.map(video => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
            <div className="mt-3 border-b border-zinc-800 light:border-zinc-200" />
          </div>
        )}

        {/* ===== MAIN FEED ===== */}
        {feedVideos.length === 0 && userVideos.length === 0 ? (
          <div className="text-center py-24 text-zinc-400">
            <p className="text-base font-semibold">No videos found for "{selectedCategory}"</p>
            <p className="text-xs text-zinc-500 mt-1">Try selecting another topic above.</p>
          </div>
        ) : feedVideos.length === 0 ? null : (
          <>
            {/* First row of videos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8">
              {firstBatch.map(video => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>

            {/* Shorts Shelf in the middle of feed (like real YouTube) */}
            {selectedCategory === 'All' && <ShortsRow />}

            {/* Remaining videos */}
            {remainingBatch.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8 mt-6">
                {remainingBatch.map(video => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
