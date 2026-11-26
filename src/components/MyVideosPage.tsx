import React, { useState } from 'react';
import {
  Upload,
  Trash2,
  Play,
  Eye,
  ThumbsUp,
  Clock,
  Film,
  Plus,
  Search,
  MoreVertical,
  Edit3,
  Share2,
  TrendingUp,
  Star,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { formatViews } from '../utils/formatters';

export const MyVideosPage: React.FC = () => {
  const { userVideos, setUploadModalOpen, playVideo, deleteUserVideo } = useYouTube();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'views' | 'likes'>('newest');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filtered = userVideos
    .filter(v => v.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'views') return b.views - a.views;
      if (sortBy === 'likes') return b.likes - a.likes;
      if (sortBy === 'oldest') return a.id.localeCompare(b.id);
      return b.id.localeCompare(a.id); // newest
    });

  const totalViews = userVideos.reduce((sum, v) => sum + v.views, 0);
  const totalLikes = userVideos.reduce((sum, v) => sum + v.likes, 0);

  return (
    <div className="w-full min-h-screen">
      {/* ── Hero Banner ── */}
      <div className="relative w-full h-48 sm:h-64 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1536240478700-b869070f9279?w=1600&auto=format&fit=crop&q=80)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-[#0f0f0f]" />

        {/* Profile info over banner */}
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-8 pb-4 flex items-end gap-5">
          <div className="relative">
            <img
              src="/avatar.jpg"
              alt="Chetan Bhatt"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-red-500 shadow-2xl"
            />
            <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-[#0f0f0f]" />
          </div>
          <div className="pb-1">
            <h1 className="text-2xl sm:text-3xl font-black text-white drop-shadow-lg">
              Chetan Bhatt
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300">
              chetan_bhatt_01@gmail.com &nbsp;·&nbsp; @chetanbhatt
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-6 space-y-8">

        {/* ── Stats Cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: 'Total Videos',
              value: userVideos.length,
              icon: Film,
              color: 'from-red-600 to-rose-700',
              textColor: 'text-red-400',
            },
            {
              label: 'Total Views',
              value: formatViews(totalViews),
              icon: Eye,
              color: 'from-blue-600 to-indigo-700',
              textColor: 'text-blue-400',
            },
            {
              label: 'Total Likes',
              value: totalLikes.toLocaleString(),
              icon: ThumbsUp,
              color: 'from-green-600 to-emerald-700',
              textColor: 'text-green-400',
            },
            {
              label: 'Watch Time',
              value: `${userVideos.length * 4}m`,
              icon: Clock,
              color: 'from-purple-600 to-violet-700',
              textColor: 'text-purple-400',
            },
          ].map(stat => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-zinc-900 light:bg-white border border-zinc-800 light:border-zinc-200 rounded-2xl p-4 flex flex-col gap-2 shadow-lg"
              >
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <p className="text-xs text-zinc-500 light:text-zinc-500 font-medium">{stat.label}</p>
                <p className={`text-xl font-black ${stat.textColor}`}>{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* ── Search + Sort + Upload ── */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search your videos..."
              className="w-full pl-9 pr-4 py-2.5 bg-zinc-900 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl text-sm text-white light:text-zinc-900 focus:outline-none focus:border-red-500 transition-colors"
            />
          </div>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2.5 bg-zinc-900 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl text-sm text-white light:text-zinc-900 focus:outline-none focus:border-red-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="views">Most Views</option>
            <option value="likes">Most Liked</option>
          </select>

          <button
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-red-600/20 flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            Upload Video
          </button>
        </div>

        {/* ── Video Grid or Empty State ── */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 rounded-3xl bg-zinc-900 light:bg-zinc-100 flex items-center justify-center mb-6 shadow-inner">
              <Film className="w-10 h-10 text-zinc-600" />
            </div>
            <h3 className="text-xl font-bold text-white light:text-zinc-900 mb-2">
              {searchQuery ? 'No videos found' : 'No videos yet'}
            </h3>
            <p className="text-sm text-zinc-500 max-w-xs mb-6">
              {searchQuery
                ? `No videos match "${searchQuery}". Try a different search.`
                : 'Upload your first video and it will appear here for everyone to see!'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setUploadModalOpen(true)}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-full font-semibold transition-colors shadow-lg"
              >
                <Upload className="w-4 h-4" />
                Upload Your First Video
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(video => (
              <div
                key={video.id}
                className="group bg-zinc-900 light:bg-white border border-zinc-800/60 light:border-zinc-200 rounded-2xl overflow-hidden hover:border-zinc-600 light:hover:border-zinc-400 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                {/* Thumbnail */}
                <div
                  className="relative aspect-video bg-zinc-800 cursor-pointer overflow-hidden"
                  onClick={() => playVideo(video)}
                >
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={e => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800&auto=format&fit=crop&q=80';
                    }}
                  />
                  {/* Play overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-2xl">
                      <Play className="w-6 h-6 text-zinc-900 ml-1" fill="currentColor" />
                    </div>
                  </div>
                  {/* Duration badge */}
                  <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-bold px-1.5 py-0.5 rounded-md">
                    {video.duration}
                  </span>
                  {/* New badge */}
                  {video.timestamp === 'Just now' && (
                    <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                      New
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="text-sm font-semibold text-white light:text-zinc-900 line-clamp-2 flex-1 cursor-pointer hover:text-red-400 transition-colors"
                      onClick={() => playVideo(video)}
                    >
                      {video.title}
                    </h3>
                    {/* 3-dot menu */}
                    <div className="relative flex-shrink-0">
                      <button
                        onClick={() => setOpenMenuId(openMenuId === video.id ? null : video.id)}
                        className="p-1 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-400 hover:text-white transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenuId === video.id && (
                        <div className="absolute right-0 top-7 z-20 w-40 bg-zinc-800 light:bg-white border border-zinc-700 light:border-zinc-200 rounded-xl shadow-2xl py-1 overflow-hidden">
                          <button
                            onClick={() => { playVideo(video); setOpenMenuId(null); }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-200 light:text-zinc-800 hover:bg-zinc-700 light:hover:bg-zinc-100"
                          >
                            <Play className="w-3.5 h-3.5" /> Play
                          </button>
                          <button
                            onClick={() => setOpenMenuId(null)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-200 light:text-zinc-800 hover:bg-zinc-700 light:hover:bg-zinc-100"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => setOpenMenuId(null)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-zinc-200 light:text-zinc-800 hover:bg-zinc-700 light:hover:bg-zinc-100"
                          >
                            <Share2 className="w-3.5 h-3.5" /> Share
                          </button>
                          <div className="border-t border-zinc-700 light:border-zinc-200 my-1" />
                          <button
                            onClick={() => {
                              deleteUserVideo(video.id);
                              setOpenMenuId(null);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {formatViews(video.views)} views
                    </span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-3 h-3" /> {video.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {video.timestamp}
                    </span>
                  </div>

                  {/* Category tag */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 text-[10px] font-semibold bg-red-600/15 text-red-400 rounded-full border border-red-600/20">
                      {video.category}
                    </span>
                    {video.videoUrl && (
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-green-600/15 text-green-400 rounded-full border border-green-600/20 flex items-center gap-1">
                        <Star className="w-2.5 h-2.5" /> Cloudinary
                      </span>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => playVideo(video)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      <Play className="w-3 h-3" fill="currentColor" /> Play
                    </button>
                    <button
                      onClick={() => deleteUserVideo(video.id)}
                      className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-red-900/40 text-zinc-400 hover:text-red-400 text-xs font-semibold rounded-lg transition-colors border border-zinc-700 hover:border-red-800"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Upload CTA at bottom (when videos exist) ── */}
        {filtered.length > 0 && (
          <div className="flex justify-center pt-4">
            <button
              onClick={() => setUploadModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 border-2 border-dashed border-zinc-700 hover:border-red-500 text-zinc-400 hover:text-red-400 rounded-2xl text-sm font-semibold transition-all"
            >
              <Plus className="w-4 h-4" /> Upload Another Video
            </button>
          </div>
        )}
      </div>

      {/* Click outside to close menu */}
      {openMenuId && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setOpenMenuId(null)}
        />
      )}
    </div>
  );
};
