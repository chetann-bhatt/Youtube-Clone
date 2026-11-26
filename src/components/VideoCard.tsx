import React, { useState } from 'react';
import {
  CheckCircle,
  Clock,
  MoreVertical,
  Share2,
  Bookmark,
  EyeOff,
  ListPlus,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { Video } from '../types';
import { formatViews } from '../utils/formatters';

interface VideoCardProps {
  video: Video;
  layout?: 'grid' | 'horizontal';
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, layout = 'grid' }) => {
  const {
    playVideo,
    goToChannel,
    watchLaterIds,
    toggleWatchLater,
    setShareModalOpen,
    setShareTargetVideo,
  } = useYouTube();

  const [menuOpen, setMenuOpen] = useState(false);
  const isWatchLater = watchLaterIds.includes(video.id);

  const handleCardClick = () => {
    playVideo(video);
  };

  const handleChannelClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    goToChannel(video.channel.id);
  };

  const handleWatchLaterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWatchLater(video.id);
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShareTargetVideo(video);
    setShareModalOpen(true);
    setMenuOpen(false);
  };

  if (layout === 'horizontal') {
    return (
      <div
        onClick={handleCardClick}
        className="group flex gap-3 cursor-pointer rounded-xl p-1.5 hover:bg-zinc-800/40 light:hover:bg-zinc-100 transition-colors"
      >
        {/* Thumbnail */}
        <div className="relative w-40 sm:w-44 aspect-video rounded-xl overflow-hidden bg-zinc-800 flex-shrink-0">
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <span
            className={`absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[11px] font-semibold text-white ${
              video.duration === 'LIVE' ? 'bg-red-600' : 'bg-black/80'
            }`}
          >
            {video.duration}
          </span>
        </div>

        {/* Video Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-start">
          <h4 className="text-sm font-medium text-white light:text-zinc-900 line-clamp-2 leading-snug group-hover:text-blue-400">
            {video.title}
          </h4>
          <p
            onClick={handleChannelClick}
            className="text-xs text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-black mt-1 flex items-center gap-1"
          >
            {video.channel.name}
            {video.channel.verified && (
              <CheckCircle className="w-3 h-3 text-zinc-400 fill-zinc-400 text-zinc-900 inline" />
            )}
          </p>
          <p className="text-xs text-zinc-400 light:text-zinc-500 mt-0.5">
            {formatViews(video.views)} • {video.timestamp}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleCardClick}
      className="group flex flex-col gap-3 cursor-pointer relative"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-zinc-900">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
          loading="lazy"
        />

        {/* Duration badge */}
        <span
          className={`absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md text-xs font-semibold text-white tracking-wide ${
            video.duration === 'LIVE' ? 'bg-red-600 animate-pulse' : 'bg-black/80'
          }`}
        >
          {video.duration}
        </span>

        {/* Hover Quick Action Buttons */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={handleWatchLaterClick}
            className={`p-1.5 rounded-lg backdrop-blur-md transition-colors ${
              isWatchLater
                ? 'bg-blue-600 text-white'
                : 'bg-black/70 hover:bg-black/90 text-white'
            }`}
            title={isWatchLater ? 'Remove from Watch Later' : 'Watch Later'}
          >
            <Clock className="w-4 h-4" />
          </button>
          <button
            onClick={handleShareClick}
            className="p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-white backdrop-blur-md transition-colors"
            title="Share"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Meta info row */}
      <div className="flex gap-3 px-0.5">
        {/* Channel Avatar */}
        <div
          onClick={handleChannelClick}
          className="flex-shrink-0 cursor-pointer mt-0.5"
        >
          <img
            src={video.channel.avatar}
            alt={video.channel.name}
            className="w-9 h-9 rounded-full object-cover hover:opacity-90 transition-opacity ring-1 ring-zinc-800"
          />
        </div>

        {/* Video Title & Channel info */}
        <div className="flex-1 min-w-0 pr-6">
          <h3 className="text-sm font-semibold text-white light:text-zinc-900 line-clamp-2 leading-snug group-hover:text-blue-400">
            {video.title}
          </h3>

          <div
            onClick={handleChannelClick}
            className="flex items-center gap-1 text-xs text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-black mt-1.5 cursor-pointer"
          >
            <span className="truncate">{video.channel.name}</span>
            {video.channel.verified && (
              <CheckCircle className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-zinc-400 light:text-zinc-500 mt-0.5">
            <span>{formatViews(video.views)}</span>
            <span>•</span>
            <span>{video.timestamp}</span>
          </div>
        </div>

        {/* Three dots dropdown */}
        <div className="relative">
          <button
            onClick={e => {
              e.stopPropagation();
              setMenuOpen(prev => !prev);
            }}
            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-opacity text-zinc-300 light:text-zinc-700"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div
              onClick={e => e.stopPropagation()}
              className="absolute right-0 top-8 w-52 bg-[#212121] light:bg-white border border-zinc-700 light:border-zinc-200 rounded-xl shadow-2xl py-1.5 z-20 text-xs text-zinc-200 light:text-zinc-800"
            >
              <button
                onClick={e => {
                  handleWatchLaterClick(e);
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 flex items-center gap-3 hover:bg-zinc-700/60 light:hover:bg-zinc-100 text-left"
              >
                <Clock className="w-4 h-4 text-zinc-400" />
                <span>{isWatchLater ? 'Remove from Watch Later' : 'Save to Watch Later'}</span>
              </button>
              <button
                onClick={handleShareClick}
                className="w-full px-3 py-2 flex items-center gap-3 hover:bg-zinc-700/60 light:hover:bg-zinc-100 text-left"
              >
                <Share2 className="w-4 h-4 text-zinc-400" />
                <span>Share</span>
              </button>
              <button
                onClick={() => setMenuOpen(false)}
                className="w-full px-3 py-2 flex items-center gap-3 hover:bg-zinc-700/60 light:hover:bg-zinc-100 text-left"
              >
                <ListPlus className="w-4 h-4 text-zinc-400" />
                <span>Save to playlist</span>
              </button>
              <button
                onClick={() => setMenuOpen(false)}
                className="w-full px-3 py-2 flex items-center gap-3 hover:bg-zinc-700/60 light:hover:bg-zinc-100 text-left"
              >
                <EyeOff className="w-4 h-4 text-zinc-400" />
                <span>Not interested</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
