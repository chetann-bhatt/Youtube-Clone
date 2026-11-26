import React from 'react';
import {
  Clock,
  History,
  Play,
  Shuffle,
  ThumbsUp,
  Trash2,
  X,
  ListVideo,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { VideoCard } from './VideoCard';
import { Video } from '../types';

export const HistoryPage: React.FC = () => {
  const { historyIds, allVideos, playVideo, clearHistory, removeFromHistory } = useYouTube();

  const historyVideos = historyIds
    .map(id => allVideos.find(v => v.id === id))
    .filter(Boolean) as Video[];

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 py-6">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800 light:border-zinc-200 mb-6">
        <div className="flex items-center gap-3">
          <History className="w-6 h-6 text-red-500" />
          <h1 className="text-xl sm:text-2xl font-bold text-white light:text-zinc-900">
            Watch history
          </h1>
        </div>

        {historyVideos.length > 0 && (
          <button
            onClick={clearHistory}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-zinc-800 text-xs font-semibold text-zinc-400 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear all watch history</span>
          </button>
        )}
      </div>

      {historyVideos.length === 0 ? (
        <div className="text-center py-24 text-zinc-400">
          <History className="w-12 h-12 mx-auto text-zinc-600 mb-3" />
          <p className="text-base font-semibold">No watch history yet</p>
          <p className="text-xs mt-1 text-zinc-500">
            Videos you watch will show up here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {historyVideos.map(video => (
            <div key={video.id} className="relative group flex items-center justify-between">
              <div className="flex-1">
                <VideoCard video={video} layout="horizontal" />
              </div>
              <button
                onClick={e => {
                  e.stopPropagation();
                  removeFromHistory(video.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-2 text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800 transition-all ml-2"
                title="Remove from watch history"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const WatchLaterPage: React.FC = () => {
  const { watchLaterIds, allVideos, playVideo } = useYouTube();

  const watchLaterVideos = watchLaterIds
    .map(id => allVideos.find(v => v.id === id))
    .filter(Boolean) as Video[];

  const handlePlayAll = () => {
    if (watchLaterVideos.length > 0) {
      playVideo(watchLaterVideos[0]);
    }
  };

  return (
    <div className="w-full max-w-[1300px] mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left Side: Playlist Banner Info */}
        <div className="w-full md:w-80 flex-shrink-0 bg-gradient-to-b from-blue-900/40 via-zinc-900 to-zinc-900 p-6 rounded-2xl border border-zinc-800 h-fit">
          <div className="aspect-video rounded-xl overflow-hidden bg-zinc-800 mb-4 shadow-lg">
            {watchLaterVideos[0] ? (
              <img
                src={watchLaterVideos[0].thumbnailUrl}
                alt="Watch Later"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-600">
                <Clock className="w-12 h-12" />
              </div>
            )}
          </div>

          <h2 className="text-2xl font-bold text-white light:text-zinc-900">Watch Later</h2>
          <p className="text-xs text-zinc-400 mt-2 font-medium">
            {watchLaterVideos.length} videos • Updated today
          </p>

          <div className="mt-5 flex gap-3">
            <button
              onClick={handlePlayAll}
              disabled={watchLaterVideos.length === 0}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-full bg-white text-zinc-900 font-semibold text-xs hover:bg-zinc-200 transition-colors disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Play all
            </button>
            <button
              disabled={watchLaterVideos.length === 0}
              className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white transition-colors disabled:opacity-50"
            >
              <Shuffle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Side: Videos List */}
        <div className="flex-1 min-w-0">
          {watchLaterVideos.length === 0 ? (
            <div className="text-center py-20 text-zinc-400">
              <Clock className="w-12 h-12 mx-auto text-zinc-600 mb-3" />
              <p className="text-base font-semibold">No videos in Watch Later</p>
              <p className="text-xs mt-1 text-zinc-500">
                Hover over any video and click the clock icon to save for later.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {watchLaterVideos.map(video => (
                <VideoCard key={video.id} video={video} layout="horizontal" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const LikedVideosPage: React.FC = () => {
  const { likedVideoIds, allVideos, playVideo } = useYouTube();

  const likedVideos = likedVideoIds
    .map(id => allVideos.find(v => v.id === id))
    .filter(Boolean) as Video[];

  const handlePlayAll = () => {
    if (likedVideos.length > 0) {
      playVideo(likedVideos[0]);
    }
  };

  return (
    <div className="w-full max-w-[1300px] mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left Side: Playlist Banner Info */}
        <div className="w-full md:w-80 flex-shrink-0 bg-gradient-to-b from-red-900/40 via-zinc-900 to-zinc-900 p-6 rounded-2xl border border-zinc-800 h-fit">
          <div className="aspect-video rounded-xl overflow-hidden bg-zinc-800 mb-4 shadow-lg">
            {likedVideos[0] ? (
              <img
                src={likedVideos[0].thumbnailUrl}
                alt="Liked Videos"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-600">
                <ThumbsUp className="w-12 h-12" />
              </div>
            )}
          </div>

          <h2 className="text-2xl font-bold text-white light:text-zinc-900">Liked videos</h2>
          <p className="text-xs text-zinc-400 mt-2 font-medium">
            {likedVideos.length} videos • Updated today
          </p>

          <div className="mt-5 flex gap-3">
            <button
              onClick={handlePlayAll}
              disabled={likedVideos.length === 0}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-full bg-white text-zinc-900 font-semibold text-xs hover:bg-zinc-200 transition-colors disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Play all
            </button>
            <button
              disabled={likedVideos.length === 0}
              className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white transition-colors disabled:opacity-50"
            >
              <Shuffle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Side: Videos List */}
        <div className="flex-1 min-w-0">
          {likedVideos.length === 0 ? (
            <div className="text-center py-20 text-zinc-400">
              <ThumbsUp className="w-12 h-12 mx-auto text-zinc-600 mb-3" />
              <p className="text-base font-semibold">No liked videos yet</p>
              <p className="text-xs mt-1 text-zinc-500">
                Click thumbs up on any video to add it here.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {likedVideos.map(video => (
                <VideoCard key={video.id} video={video} layout="horizontal" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const SubscriptionsPage: React.FC = () => {
  const { subscribedChannelIds, channels, allVideos, goToChannel } = useYouTube();

  const subscribedList = subscribedChannelIds
    .map(id => channels[id])
    .filter(Boolean);

  const subVideos = allVideos.filter(v =>
    subscribedChannelIds.includes(v.channel.id)
  );

  return (
    <div className="w-full max-w-[1500px] mx-auto px-4 py-6">
      {/* Subscribed Channels Avatars Bar */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-zinc-400 mb-3">Your Subscriptions</h2>
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-2">
          {subscribedList.map(ch => (
            <button
              key={ch.id}
              onClick={() => goToChannel(ch.id)}
              className="flex flex-col items-center gap-1.5 flex-shrink-0 group focus:outline-none"
            >
              <img
                src={ch.avatar}
                alt={ch.name}
                className="w-14 h-14 rounded-full object-cover ring-2 ring-zinc-700 group-hover:ring-red-500 transition-all"
              />
              <span className="text-xs text-zinc-300 light:text-zinc-700 truncate max-w-[70px]">
                {ch.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pb-3 border-b border-zinc-800 light:border-zinc-200 mb-6">
        <h1 className="text-xl font-bold text-white light:text-zinc-900">Latest from subscriptions</h1>
      </div>

      {subVideos.length === 0 ? (
        <div className="text-center py-20 text-zinc-400">
          <ListVideo className="w-12 h-12 mx-auto text-zinc-600 mb-3" />
          <p className="text-base font-semibold">No videos from subscriptions</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {subVideos.map(video => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
};
