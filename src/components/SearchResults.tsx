import React, { useState } from 'react';
import { CheckCircle, SlidersHorizontal, Bell } from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { formatViews } from '../utils/formatters';

export const SearchResults: React.FC = () => {
  const {
    searchQuery,
    allVideos,
    channels,
    playVideo,
    goToChannel,
    subscribedChannelIds,
    toggleSubscribe,
    liveSearchResults,
    isLiveYouTube,
  } = useYouTube();

  const [filterType, setFilterType] = useState<'all' | 'video' | 'channel'>('all');

  const query = searchQuery.toLowerCase().trim();

  // Find matching channels
  const matchingChannels = Object.values(channels).filter(ch =>
    ch.name.toLowerCase().includes(query) || ch.handle.toLowerCase().includes(query)
  );

  // If live search results exist from YouTube API, use them!
  const localMatchingVideos = allVideos.filter(video => {
    return (
      video.title.toLowerCase().includes(query) ||
      video.description.toLowerCase().includes(query) ||
      video.channel.name.toLowerCase().includes(query) ||
      video.category.toLowerCase().includes(query) ||
      video.tags.some(t => t.toLowerCase().includes(query))
    );
  });

  const matchingVideos =
    isLiveYouTube && liveSearchResults.length > 0 ? liveSearchResults : localMatchingVideos;

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 py-6">
      {/* Search Header & Filter Toggle */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800 light:border-zinc-200 mb-6">
        <p className="text-sm text-zinc-400">
          Search results for: <span className="font-bold text-white light:text-zinc-900">"{searchQuery}"</span>
        </p>
        <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-800 light:bg-zinc-100 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 light:text-zinc-800 transition-colors">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
        </button>
      </div>

      {/* If matching channel found, show Channel Banner Card */}
      {matchingChannels.length > 0 && (
        <div className="mb-8 p-4 rounded-2xl bg-zinc-800/40 light:bg-zinc-100 border border-zinc-800 light:border-zinc-200">
          {matchingChannels.map(ch => {
            const isSubscribed = subscribedChannelIds.includes(ch.id);
            return (
              <div
                key={ch.id}
                className="flex flex-col sm:flex-row items-center gap-6 justify-between"
              >
                <div
                  onClick={() => goToChannel(ch.id)}
                  className="flex items-center gap-5 cursor-pointer"
                >
                  <img
                    src={ch.avatar}
                    alt={ch.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-2 ring-zinc-700"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-lg text-white light:text-zinc-900">
                      <span>{ch.name}</span>
                      {ch.verified && <CheckCircle className="w-4 h-4 text-zinc-400" />}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      {ch.handle} • {ch.subscribers} subscribers
                    </p>
                    <p className="text-xs text-zinc-400 mt-2 line-clamp-2 max-w-lg">
                      {ch.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => toggleSubscribe(ch.id)}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${
                    isSubscribed
                      ? 'bg-zinc-700 text-white'
                      : 'bg-white text-black hover:bg-zinc-200'
                  }`}
                >
                  {isSubscribed ? (
                    <>
                      <Bell className="w-4 h-4 fill-current" />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <span>Subscribe</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Videos List */}
      {matchingVideos.length === 0 ? (
        <div className="text-center py-20 text-zinc-400">
          <p className="text-lg font-semibold">No results found</p>
          <p className="text-sm mt-1">Try different keywords or check your spelling</p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {matchingVideos.map(video => (
            <div
              key={video.id}
              onClick={() => playVideo(video)}
              className="flex flex-col sm:flex-row gap-4 cursor-pointer group rounded-2xl p-2 hover:bg-zinc-800/40 light:hover:bg-zinc-100 transition-colors"
            >
              {/* Thumbnail */}
              <div className="relative w-full sm:w-80 sm:min-w-[320px] aspect-video rounded-xl overflow-hidden bg-zinc-800 flex-shrink-0">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-xs font-semibold text-white ${
                    video.duration === 'LIVE' ? 'bg-red-600' : 'bg-black/80'
                  }`}
                >
                  {video.duration}
                </span>
              </div>

              {/* Video Info */}
              <div className="flex-1 min-w-0 flex flex-col justify-start">
                <h3 className="text-base sm:text-lg font-medium text-white light:text-zinc-900 line-clamp-2 leading-snug group-hover:text-blue-400">
                  {video.title}
                </h3>

                <div className="flex items-center gap-2 text-xs text-zinc-400 light:text-zinc-500 mt-1">
                  <span>{formatViews(video.views)}</span>
                  <span>•</span>
                  <span>{video.timestamp}</span>
                </div>

                <div
                  onClick={e => {
                    e.stopPropagation();
                    goToChannel(video.channel.id);
                  }}
                  className="flex items-center gap-2 my-2 cursor-pointer hover:text-white"
                >
                  <img
                    src={video.channel.avatar}
                    alt={video.channel.name}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="text-xs text-zinc-300 light:text-zinc-700 font-medium">
                    {video.channel.name}
                  </span>
                  {video.channel.verified && (
                    <CheckCircle className="w-3.5 h-3.5 text-zinc-400" />
                  )}
                </div>

                <p className="text-xs text-zinc-400 light:text-zinc-500 line-clamp-2 mt-1">
                  {video.description}
                </p>

                {/* Badge tags */}
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-zinc-800 light:bg-zinc-200 text-zinc-300 light:text-zinc-700 uppercase tracking-wide">
                    4K
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-zinc-800 light:bg-zinc-200 text-zinc-300 light:text-zinc-700 uppercase tracking-wide">
                    CC
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
