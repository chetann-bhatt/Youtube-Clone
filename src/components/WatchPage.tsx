import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  CheckCircle,
  Download,
  Heart,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Bookmark,
  MessageSquare,
  ListPlus,
  Send,
  Sparkles,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { VideoCard } from './VideoCard';
import { formatLikes, formatViews } from '../utils/formatters';
import { AIVideoCopilot } from './AIVideoCopilot';

export const WatchPage: React.FC = () => {
  const {
    activeVideo,
    allVideos,
    likedVideoIds,
    dislikedVideoIds,
    toggleLike,
    toggleDislike,
    subscribedChannelIds,
    toggleSubscribe,
    watchLaterIds,
    toggleWatchLater,
    commentsMap,
    addComment,
    likeComment,
    goToChannel,
    setShareModalOpen,
    setShareTargetVideo,
  } = useYouTube();

  const [theaterMode, setTheaterMode] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [commentSort, setCommentSort] = useState<'top' | 'newest'>('top');
  const [replyInputMap, setReplyInputMap] = useState<Record<string, string>>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [startSeconds, setStartSeconds] = useState<number | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Reset seek timestamp when active video changes
  useEffect(() => {
    setStartSeconds(null);
  }, [activeVideo?.id]);

  const handleSeek = (seconds: number) => {
    // 1. If HTML5 video (uploaded / Cloudinary)
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
      videoRef.current.play().catch(() => {});
    }

    // 2. If YouTube iframe video
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'seekTo',
            args: [seconds, true],
          }),
          '*'
        );
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'playVideo',
            args: [],
          }),
          '*'
        );
      } catch (err) {
        console.warn('Iframe postMessage failed:', err);
      }
    }

    // Force iframe reload at exact start second if cross-origin postMessage is restricted
    setStartSeconds(seconds);

    // Smooth scroll up to player so user can see the jumped video
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!activeVideo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-zinc-400">
        <p>No video selected.</p>
      </div>
    );
  }

  const isLiked = likedVideoIds.includes(activeVideo.id);
  const isDisliked = dislikedVideoIds.includes(activeVideo.id);
  const isSubscribed = subscribedChannelIds.includes(activeVideo.channel.id);
  const isWatchLater = watchLaterIds.includes(activeVideo.id);

  // Dynamic likes count
  const currentLikes = activeVideo.likes + (isLiked ? 1 : 0);

  // Comments for this video
  const videoComments = commentsMap[activeVideo.id] || [];

  const handleShare = () => {
    setShareTargetVideo(activeVideo);
    setShareModalOpen(true);
  };

  const handleDownload = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addComment(activeVideo.id, commentInput.trim());
    setCommentInput('');
  };

  const handleReplySubmit = (commentId: string) => {
    const text = replyInputMap[commentId];
    if (!text || !text.trim()) return;
    // Add reply
    addComment(activeVideo.id, `@replied: ${text.trim()}`);
    setReplyInputMap(prev => ({ ...prev, [commentId]: '' }));
    setActiveReplyId(null);
  };

  // Recommended videos (exclude current video)
  const recommendedVideos = allVideos.filter(v => v.id !== activeVideo.id);

  return (
    <div className={`w-full max-w-[1750px] mx-auto p-2 sm:p-4 md:p-6 text-zinc-100 pb-20 md:pb-6 ${theaterMode ? 'px-0' : ''}`}>
      {/* Download Alert Toast */}
      {downloadSuccess && (
        <div className="fixed bottom-6 right-6 z-50 bg-green-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <Download className="w-5 h-5" />
          <span className="text-sm font-medium">Download initiated in 1080p Full HD!</span>
        </div>
      )}

      {/* Main Grid: Left Column = Player + Info; Right Column = Recommendations */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Column */}
        <div className={`flex-1 min-w-0 ${theaterMode ? 'w-full' : ''}`}>
          {/* Video Player Container */}
          <div
            className={`relative w-full bg-black rounded-2xl overflow-hidden shadow-2xl transition-all ${
              theaterMode ? 'h-[70vh] rounded-none' : 'aspect-video'
            }`}
          >
            {/* If video has a direct URL (Cloudinary upload or local blob), use HTML5 player */}
            {activeVideo.videoUrl ? (
              <video
                ref={videoRef}
                src={activeVideo.videoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain"
                onError={e => {
                  // If Cloudinary URL fails, fall back to YouTube iframe if youtubeId exists
                  const target = e.currentTarget;
                  if (activeVideo.youtubeId && activeVideo.youtubeId.length === 11) {
                    const iframe = document.createElement('iframe');
                    iframe.src = `https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1${startSeconds !== null ? `&start=${startSeconds}` : ''}`;
                    iframe.className = 'w-full h-full border-0';
                    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
                    iframe.allowFullscreen = true;
                    target.parentNode?.replaceChild(iframe, target);
                  }
                }}
              />
            ) : (
              <iframe
                ref={iframeRef}
                key={`${activeVideo.youtubeId}_${startSeconds ?? 0}`}
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1${startSeconds !== null ? `&start=${startSeconds}` : ''}`}
                title={activeVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            )}

            {/* Theater Mode Toggle Button */}
            <button
              onClick={() => setTheaterMode(prev => !prev)}
              className="absolute top-3 right-3 p-2 rounded-lg bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition-colors"
              title={theaterMode ? 'Default view' : 'Theater mode'}
            >
              {theaterMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Video Title */}
          <div className="mt-4 px-1">
            <h1 className="text-lg sm:text-xl font-bold text-white light:text-zinc-900 leading-tight">
              {activeVideo.title}
            </h1>

            {/* Video Actions & Channel Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mt-3">
              {/* Channel Info & Subscribe */}
              <div className="flex items-center gap-4">
                <div
                  onClick={() => goToChannel(activeVideo.channel.id)}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <img
                    src={activeVideo.channel.avatar}
                    alt={activeVideo.channel.name}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-zinc-700"
                  />
                  <div>
                    <div className="flex items-center gap-1 font-semibold text-sm sm:text-base text-white light:text-zinc-900 group-hover:text-blue-400">
                      <span>{activeVideo.channel.name}</span>
                      {activeVideo.channel.verified && (
                        <CheckCircle className="w-3.5 h-3.5 text-zinc-400" />
                      )}
                    </div>
                    <span className="text-xs text-zinc-400 light:text-zinc-500">
                      {activeVideo.channel.subscribers} subscribers
                    </span>
                  </div>
                </div>

                {/* Subscribe Button */}
                <button
                  onClick={() => toggleSubscribe(activeVideo.channel.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    isSubscribed
                      ? 'bg-zinc-800 hover:bg-zinc-700 text-white light:bg-zinc-200 light:text-zinc-900'
                      : 'bg-white hover:bg-zinc-200 text-zinc-900 light:bg-zinc-900 light:hover:bg-zinc-800 light:text-white'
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

              {/* Action Buttons (Like/Dislike, Share, Download, Save) */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Like / Dislike Segmented Pill */}
                <div className="flex items-center rounded-full bg-zinc-800 light:bg-zinc-100 overflow-hidden divide-x divide-zinc-700 light:divide-zinc-200">
                  <button
                    onClick={() => toggleLike(activeVideo.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 hover:bg-zinc-700 light:hover:bg-zinc-200 text-sm font-medium transition-colors ${
                      isLiked ? 'text-blue-400 font-bold' : 'text-zinc-200 light:text-zinc-800'
                    }`}
                  >
                    <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    <span>{formatLikes(currentLikes)}</span>
                  </button>
                  <button
                    onClick={() => toggleDislike(activeVideo.id)}
                    className={`p-2 hover:bg-zinc-700 light:hover:bg-zinc-200 text-sm font-medium transition-colors ${
                      isDisliked ? 'text-blue-400' : 'text-zinc-200 light:text-zinc-800'
                    }`}
                    title="I dislike this"
                  >
                    <ThumbsDown className={`w-4 h-4 ${isDisliked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Share Button */}
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-800 light:bg-zinc-100 hover:bg-zinc-700 light:hover:bg-zinc-200 text-sm font-medium text-zinc-200 light:text-zinc-800 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Share</span>
                </button>

                {/* Download Button */}
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-800 light:bg-zinc-100 hover:bg-zinc-700 light:hover:bg-zinc-200 text-sm font-medium text-zinc-200 light:text-zinc-800 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download</span>
                </button>

                {/* Watch Later / Save Button */}
                <button
                  onClick={() => toggleWatchLater(activeVideo.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors text-sm font-medium ${
                    isWatchLater
                      ? 'bg-blue-600 text-white'
                      : 'bg-zinc-800 light:bg-zinc-100 hover:bg-zinc-700 light:hover:bg-zinc-200 text-zinc-200 light:text-zinc-800'
                  }`}
                  title="Save to Watch Later"
                >
                  <Bookmark className={`w-4 h-4 ${isWatchLater ? 'fill-current' : ''}`} />
                  <span className="hidden sm:inline">Save</span>
                </button>
                {/* AI Copilot Quick Button */}
                <button
                  onClick={() => {
                    const el = document.getElementById('ai-copilot-section');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white text-sm font-semibold transition-all shadow-md shadow-indigo-600/25"
                  title="Open Gemini AI Video Insights"
                >
                  <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                  <span>AI Copilot</span>
                </button>
              </div>
            </div>

            {/* AI Video Copilot Interactive Intelligence Section */}
            <div id="ai-copilot-section" className="mt-4">
              <AIVideoCopilot video={activeVideo} onSeek={handleSeek} />
            </div>

            {/* Expandable Description Box */}
            <div
              onClick={() => setDescriptionExpanded(prev => !prev)}
              className="mt-4 p-3.5 rounded-2xl bg-zinc-800/60 light:bg-zinc-100 hover:bg-zinc-800 light:hover:bg-zinc-200/80 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 font-semibold text-sm text-zinc-200 light:text-zinc-800">
                <span>{formatViews(activeVideo.views)}</span>
                <span>{activeVideo.timestamp}</span>
                {activeVideo.tags.slice(0, 3).map((tag, i) => (
                  <span key={i} className="text-blue-400 font-normal">
                    #{tag}
                  </span>
                ))}
              </div>

              <div
                className={`mt-2 text-sm text-zinc-300 light:text-zinc-700 whitespace-pre-line leading-relaxed ${
                  descriptionExpanded ? '' : 'line-clamp-2'
                }`}
              >
                {activeVideo.description}
              </div>

              <button className="mt-2 text-xs font-semibold text-white light:text-black">
                {descriptionExpanded ? 'Show less' : '...more'}
              </button>
            </div>

            {/* Comments Section */}
            <div className="mt-6 pt-2">
              <div className="flex items-center gap-6 mb-5">
                <h3 className="text-xl font-bold text-white light:text-zinc-900">
                  {videoComments.length + activeVideo.commentsCount} Comments
                </h3>
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                  <span>Sort by:</span>
                  <button
                    onClick={() => setCommentSort('top')}
                    className={`hover:text-white ${commentSort === 'top' ? 'text-white font-bold' : ''}`}
                  >
                    Top
                  </button>
                  <span>•</span>
                  <button
                    onClick={() => setCommentSort('newest')}
                    className={`hover:text-white ${commentSort === 'newest' ? 'text-white font-bold' : ''}`}
                  >
                    Newest
                  </button>
                </div>
              </div>

              {/* Add Comment Box */}
              <form onSubmit={handleCommentSubmit} className="flex gap-4 mb-6">
                <img
                  src="/avatar.jpg"
                  alt="Your avatar"
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={e => setCommentInput(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full bg-transparent border-b border-zinc-700 light:border-zinc-300 py-1.5 text-sm text-white light:text-zinc-900 placeholder-zinc-500 focus:outline-none focus:border-white light:focus:border-black transition-colors"
                  />
                  {commentInput && (
                    <div className="flex justify-end gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => setCommentInput('')}
                        className="px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-full transition-colors flex items-center gap-1.5"
                      >
                        <Send className="w-3 h-3" />
                        Comment
                      </button>
                    </div>
                  )}
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-5">
                {videoComments.map(comment => (
                  <div key={comment.id} className="flex gap-4 text-sm group">
                    <img
                      src={comment.avatar}
                      alt={comment.author}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-white light:text-zinc-900">
                          {comment.author}
                        </span>
                        <span className="text-[11px] text-zinc-400 light:text-zinc-500">
                          {comment.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-zinc-200 light:text-zinc-800 leading-normal">
                        {comment.text}
                      </p>

                      {/* Comment actions */}
                      <div className="flex items-center gap-4 mt-2">
                        <button
                          onClick={() => likeComment(activeVideo.id, comment.id)}
                          className={`flex items-center gap-1.5 text-xs hover:text-white light:hover:text-black ${
                            comment.isLiked
                              ? 'text-blue-400 font-bold'
                              : 'text-zinc-400 light:text-zinc-600'
                          }`}
                        >
                          <ThumbsUp className={`w-3.5 h-3.5 ${comment.isLiked ? 'fill-current' : ''}`} />
                          <span>{comment.likes > 0 ? comment.likes : ''}</span>
                        </button>
                        <button className="text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-black">
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>

                        {comment.isCreatorHearted && (
                          <div className="flex items-center gap-1 text-[11px] text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full">
                            <Heart className="w-3 h-3 fill-red-500" />
                            <span>Loved by creator</span>
                          </div>
                        )}

                        <button
                          onClick={() =>
                            setActiveReplyId(activeReplyId === comment.id ? null : comment.id)
                          }
                          className="text-xs font-semibold text-zinc-400 hover:text-white light:hover:text-black"
                        >
                          Reply
                        </button>
                      </div>

                      {/* Reply Input Box */}
                      {activeReplyId === comment.id && (
                        <div className="mt-3 flex gap-3">
                          <input
                            type="text"
                            value={replyInputMap[comment.id] || ''}
                            onChange={e =>
                              setReplyInputMap({ ...replyInputMap, [comment.id]: e.target.value })
                            }
                            placeholder="Add a reply..."
                            className="flex-1 bg-zinc-800 light:bg-zinc-100 rounded-lg px-3 py-1.5 text-xs text-white light:text-zinc-900 border border-zinc-700 light:border-zinc-300 focus:outline-none"
                          />
                          <button
                            onClick={() => handleReplySubmit(comment.id)}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium"
                          >
                            Reply
                          </button>
                        </div>
                      )}

                      {/* Nested Replies */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="mt-3 pl-4 border-l-2 border-zinc-700 space-y-3">
                          {comment.replies.map(rep => (
                            <div key={rep.id} className="flex gap-3 text-xs">
                              <img
                                src={rep.avatar}
                                alt={rep.author}
                                className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-white light:text-zinc-900">
                                    {rep.author}
                                  </span>
                                  <span className="text-zinc-400">{rep.timestamp}</span>
                                </div>
                                <p className="text-zinc-300 light:text-zinc-700 mt-0.5">
                                  {rep.text}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Up Next / Recommended List */}
        <div className="w-full lg:w-[400px] xl:w-[440px] flex-shrink-0">
          <div className="mb-3">
            <h3 className="font-bold text-sm text-zinc-300 light:text-zinc-700 px-1">
              Up next
            </h3>
          </div>

          <div className="flex flex-col gap-3">
            {recommendedVideos.map(video => (
              <VideoCard key={video.id} video={video} layout="horizontal" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
