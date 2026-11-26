import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  MessageCircle,
  MoreVertical,
  Music,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { formatLikes } from '../utils/formatters';

export const ShortsPage: React.FC = () => {
  const {
    shorts,
    activeShortIndex,
    setActiveShortIndex,
    likedVideoIds,
    toggleLike,
    dislikedVideoIds,
    toggleDislike,
    subscribedChannelIds,
    toggleSubscribe,
    goToChannel,
    setShareModalOpen,
    setShareTargetVideo,
  } = useYouTube();

  const [muted, setMuted] = useState(false);
  const [commentsDrawerOpen, setCommentsDrawerOpen] = useState(false);

  const currentShort = shorts[activeShortIndex] || shorts[0];
  const isLiked = likedVideoIds.includes(currentShort.id);
  const isDisliked = dislikedVideoIds.includes(currentShort.id);
  const isSubscribed = subscribedChannelIds.includes(currentShort.channel.id);

  const handleNext = () => {
    if (activeShortIndex < shorts.length - 1) {
      setActiveShortIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (activeShortIndex > 0) {
      setActiveShortIndex(prev => prev - 1);
    }
  };

  const handleShare = () => {
    setShareTargetVideo(currentShort);
    setShareModalOpen(true);
  };

  return (
    <div className="flex justify-center items-center h-[calc(100vh-3.5rem)] py-2 sm:py-4 relative overflow-hidden bg-black/90">
      {/* Up & Down Navigation Buttons */}
      <div className="absolute right-4 sm:right-10 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-20">
        <button
          onClick={handlePrev}
          disabled={activeShortIndex === 0}
          className="p-3 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-white disabled:opacity-30 disabled:cursor-not-allowed backdrop-blur-md shadow-lg transition-all"
          title="Previous Short (Up)"
        >
          <ChevronUp className="w-6 h-6" />
        </button>
        <button
          onClick={handleNext}
          disabled={activeShortIndex === shorts.length - 1}
          className="p-3 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-white disabled:opacity-30 disabled:cursor-not-allowed backdrop-blur-md shadow-lg transition-all"
          title="Next Short (Down)"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
      </div>

      {/* Main Shorts Container */}
      <div className="flex items-end gap-4 h-full max-h-[780px] w-full max-w-[440px] px-2">
        {/* The 9:16 Phone/Shorts Frame */}
        <div className="relative flex-1 h-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-zinc-800">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${currentShort.youtubeId}?autoplay=1&controls=0&loop=1&playlist=${currentShort.youtubeId}&modestbranding=1`}
            title={currentShort.title}
            className="w-full h-full border-0 object-cover"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />

          {/* Mute/Sound toggle overlay */}
          <button
            onClick={() => setMuted(!muted)}
            className="absolute top-4 left-4 p-2.5 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-md z-10 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Bottom Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/95 via-black/50 to-transparent text-white z-10">
            {/* Channel info & subscribe */}
            <div className="flex items-center gap-3 mb-2">
              <div
                onClick={() => goToChannel(currentShort.channel.id)}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <img
                  src={currentShort.channel.avatar}
                  alt={currentShort.channel.name}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-white/50"
                />
                <span className="font-semibold text-sm group-hover:underline">
                  {currentShort.channel.name}
                </span>
              </div>

              <button
                onClick={() => toggleSubscribe(currentShort.channel.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  isSubscribed
                    ? 'bg-zinc-800/80 text-white border border-zinc-600'
                    : 'bg-white text-black hover:bg-zinc-200'
                }`}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            {/* Title */}
            <p className="text-sm font-medium line-clamp-2 drop-shadow-md">
              {currentShort.title}
            </p>

            {/* Music pill with spinning icon */}
            <div className="flex items-center gap-2 mt-2 text-xs text-zinc-300">
              <div className="w-4 h-4 rounded-full border border-white flex items-center justify-center animate-spin">
                <Music className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="truncate">Original audio - {currentShort.channel.name}</span>
            </div>
          </div>
        </div>

        {/* Right Action Icons Column */}
        <div className="flex flex-col items-center gap-4 pb-4">
          {/* Like */}
          <div className="flex flex-col items-center">
            <button
              onClick={() => toggleLike(currentShort.id)}
              className={`p-3 rounded-full transition-transform active:scale-90 ${
                isLiked
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-800/90 text-white hover:bg-zinc-700'
              }`}
            >
              <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
            <span className="text-xs text-zinc-300 mt-1 font-semibold">
              {formatLikes(currentShort.likes + (isLiked ? 1 : 0))}
            </span>
          </div>

          {/* Dislike */}
          <div className="flex flex-col items-center">
            <button
              onClick={() => toggleDislike(currentShort.id)}
              className={`p-3 rounded-full transition-transform active:scale-90 ${
                isDisliked
                  ? 'bg-zinc-700 text-white'
                  : 'bg-zinc-800/90 text-white hover:bg-zinc-700'
              }`}
            >
              <ThumbsDown className={`w-5 h-5 ${isDisliked ? 'fill-current' : ''}`} />
            </button>
            <span className="text-xs text-zinc-300 mt-1 font-medium">Dislike</span>
          </div>

          {/* Comments */}
          <div className="flex flex-col items-center">
            <button
              onClick={() => setCommentsDrawerOpen(!commentsDrawerOpen)}
              className="p-3 rounded-full bg-zinc-800/90 text-white hover:bg-zinc-700 transition-transform active:scale-90"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
            <span className="text-xs text-zinc-300 mt-1 font-semibold">
              {currentShort.commentsCount}
            </span>
          </div>

          {/* Share */}
          <div className="flex flex-col items-center">
            <button
              onClick={handleShare}
              className="p-3 rounded-full bg-zinc-800/90 text-white hover:bg-zinc-700 transition-transform active:scale-90"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <span className="text-xs text-zinc-300 mt-1 font-medium">Share</span>
          </div>

          {/* More options */}
          <button className="p-3 rounded-full bg-zinc-800/90 text-white hover:bg-zinc-700">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
