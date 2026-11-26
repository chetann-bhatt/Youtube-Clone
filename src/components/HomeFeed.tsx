import React from 'react';
import { CategoryChips } from './CategoryChips';
import { VideoCard } from './VideoCard';
import { ShortsRow } from './ShortsRow';
import { useYouTube } from '../context/YouTubeContext';
import { Upload, Trash2 } from 'lucide-react';

export const HomeFeed: React.FC = () => {
  const { allVideos, userVideos, selectedCategory, isLiveYouTube, setUploadModalOpen } = useYouTube();

  // If live YouTube is enabled, liveVideos are already dynamically fetched for the selected category
  const filteredVideos =
    isLiveYouTube || selectedCategory === 'All'
      ? allVideos
      : allVideos.filter(
          v =>
            v.category.toLowerCase() === selectedCategory.toLowerCase() ||
            v.tags.some(t => t.toLowerCase() === selectedCategory.toLowerCase())
        );

  // Separate user uploads from the main feed videos (avoid showing them twice)
  const userUploadIds = new Set(userVideos.map(v => v.id));
  const feedVideos = filteredVideos.filter(v => !userUploadIds.has(v.id));

  const firstBatch = feedVideos.slice(0, 4);
  const remainingBatch = feedVideos.slice(4);

  return (
    <div className="w-full">
      <CategoryChips />

      <div className="p-4 sm:p-6 max-w-[2200px] mx-auto">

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
