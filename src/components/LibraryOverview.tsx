import React from 'react';
import { Clock, History, ThumbsUp, ChevronRight, Film, Upload, Mail, User, TrendingUp } from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { VideoCard } from './VideoCard';
import type { Video } from '../types';
import { formatViews } from '../utils/formatters';

export const LibraryOverview: React.FC = () => {
  const {
    historyIds,
    watchLaterIds,
    likedVideoIds,
    allVideos,
    userVideos,
    goToView,
    setUploadModalOpen,
    userProfile,
  } = useYouTube();

  const historyVideos = historyIds
    .map(id => allVideos.find(v => v.id === id))
    .filter(Boolean) as Video[];

  const watchLaterVideos = watchLaterIds
    .map(id => allVideos.find(v => v.id === id))
    .filter(Boolean) as Video[];

  const likedVideos = likedVideoIds
    .map(id => allVideos.find(v => v.id === id))
    .filter(Boolean) as Video[];

  const totalViews = userVideos.reduce((s, v) => s + v.views, 0);

  return (
    <div className="w-full min-h-screen">
      {/* ── Profile Banner ── */}
      <div className="relative w-full h-40 sm:h-52 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${userProfile.banner})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/50 to-[#0f0f0f]" />
      </div>

      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 -mt-12 pb-10 space-y-8">
        {/* ── Profile Card ── */}
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
          <img
            src={userProfile.avatar}
            alt={userProfile.name}
            className="w-24 h-24 rounded-full object-cover ring-4 ring-red-500 shadow-2xl flex-shrink-0"
          />
          <div className="flex-1 text-center sm:text-left pb-1">
            <h1 className="text-2xl sm:text-3xl font-black text-white light:text-zinc-900">
              {userProfile.name}
            </h1>
            <p className="text-sm text-zinc-400 flex items-center justify-center sm:justify-start gap-2 mt-1">
              <Mail className="w-3.5 h-3.5" /> {userProfile.email}
            </p>
            <p className="text-xs text-zinc-500 mt-0.5">
              {userProfile.handle} · {userProfile.subscribers} subscribers · Joined {userProfile.joinedDate}
            </p>
          </div>
          <button
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-full text-sm font-semibold transition-colors shadow-lg flex-shrink-0"
          >
            <Upload className="w-4 h-4" /> Upload Video
          </button>
        </div>

        {/* ── Quick Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'My Videos', value: userVideos.length, icon: Film, color: 'text-red-400', bg: 'bg-red-600/10 border-red-600/20', action: () => goToView('my-videos') },
            { label: 'Total Views', value: formatViews(totalViews), icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-600/10 border-blue-600/20', action: null },
            { label: 'Watch Later', value: watchLaterIds.length, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-600/10 border-amber-600/20', action: () => goToView('watch-later') },
            { label: 'Liked Videos', value: likedVideoIds.length, icon: ThumbsUp, color: 'text-green-400', bg: 'bg-green-600/10 border-green-600/20', action: () => goToView('liked') },
          ].map(stat => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                onClick={() => stat.action?.()}
                className={`${stat.bg} border rounded-2xl p-4 flex flex-col gap-2 ${stat.action ? 'cursor-pointer hover:scale-105 transition-transform' : ''}`}
              >
                <Icon className={`w-5 h-5 ${stat.color}`} />
                <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-zinc-500 font-medium">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* ── My Uploads shortcut ── */}
        <div
          onClick={() => goToView('my-videos')}
          className="flex items-center justify-between p-4 bg-gradient-to-r from-red-900/30 to-zinc-900 border border-red-800/30 rounded-2xl cursor-pointer hover:border-red-600/50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 flex items-center justify-center">
              <Film className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="font-semibold text-white light:text-zinc-900 text-sm">My Uploaded Videos</p>
              <p className="text-xs text-zinc-500">
                {userVideos.length === 0
                  ? 'No videos yet — upload your first!'
                  : `${userVideos.length} video${userVideos.length !== 1 ? 's' : ''} uploaded`}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:translate-x-1 transition-transform" />
        </div>

        {/* ── History ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div
              onClick={() => goToView('history')}
              className="flex items-center gap-2 font-bold text-lg text-white light:text-zinc-900 cursor-pointer group"
            >
              <History className="w-5 h-5 text-red-500" />
              <span>History</span>
              <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <button onClick={() => goToView('history')} className="text-xs font-semibold text-blue-400 hover:text-blue-300">
              See all
            </button>
          </div>
          {historyVideos.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4">No watch history yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {historyVideos.slice(0, 4).map(video => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )}
        </div>

        {/* ── Watch Later ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div
              onClick={() => goToView('watch-later')}
              className="flex items-center gap-2 font-bold text-lg text-white light:text-zinc-900 cursor-pointer group"
            >
              <Clock className="w-5 h-5 text-blue-500" />
              <span>Watch Later</span>
              <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <button onClick={() => goToView('watch-later')} className="text-xs font-semibold text-blue-400 hover:text-blue-300">
              See all
            </button>
          </div>
          {watchLaterVideos.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4">No videos saved for later.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {watchLaterVideos.slice(0, 4).map(video => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )}
        </div>

        {/* ── Liked Videos ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div
              onClick={() => goToView('liked')}
              className="flex items-center gap-2 font-bold text-lg text-white light:text-zinc-900 cursor-pointer group"
            >
              <ThumbsUp className="w-5 h-5 text-green-500" />
              <span>Liked Videos</span>
              <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <button onClick={() => goToView('liked')} className="text-xs font-semibold text-blue-400 hover:text-blue-300">
              See all
            </button>
          </div>
          {likedVideos.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4">No liked videos yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {likedVideos.slice(0, 4).map(video => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
