import React, { useState, useRef } from 'react';
import {
  Upload,
  X,
  Sparkles,
  FileVideo,
  Link2,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { CATEGORIES } from '../data/mockData';
import { uploadVideoToBackend } from '../services/api';

export const UploadModal: React.FC = () => {
  const { uploadModalOpen, setUploadModalOpen, addCustomVideo } = useYouTube();

  const [uploadMode, setUploadMode] = useState<'file' | 'link'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string>('');
  const [title, setTitle] = useState('');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [category, setCategory] = useState('React');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [channelName, setChannelName] = useState('My Creator Studio');
  const [duration, setDuration] = useState('4:15');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!uploadModalOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      // Auto-populate title from filename if title is empty
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      const preview = URL.createObjectURL(file);
      setFilePreviewUrl(preview);
    }
  };

  const extractVideoId = (input: string): string => {
    const trimmed = input.trim();
    if (!trimmed) return 'bMknfKXIFA8';
    const match = trimmed.match(
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
    );
    if (match && match[1]) return match[1];
    if (/^[\w-]{11}$/.test(trimmed)) return trimmed;
    return trimmed;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title for your video.');
      return;
    }

    if (uploadMode === 'file' && !selectedFile) {
      setError('Please select a video file (.mp4, .mov, .webm) from your computer.');
      return;
    }

    setError('');
    setUploading(true);
    setUploadProgress(10);

    const videoId = extractVideoId(youtubeInput);
    const finalThumbnail =
      thumbnailUrl.trim() ||
      (videoId && videoId.length === 11
        ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
        : 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80');

    // Attempt upload to Node.js / Cloudinary backend
    const backendResult = await uploadVideoToBackend(
      {
        title: title.trim(),
        description: description.trim(),
        category,
        duration: duration.trim() || '3:30',
        channelName: channelName.trim() || 'My Studio',
        youtubeId: uploadMode === 'link' ? videoId : '',
        thumbnailUrl: finalThumbnail,
        videoFile: uploadMode === 'file' ? selectedFile : null,
      },
      progress => setUploadProgress(progress)
    );

    // If backend returned uploaded video data, use it; otherwise fallback to local client state
    const cloudinaryVideoUrl = backendResult?.data?.videoUrl || '';
    const cloudinaryThumbnail = backendResult?.data?.thumbnailUrl || finalThumbnail;

    // For YouTube link mode, use the parsed video ID; for file mode, leave youtubeId empty (play via HTML5)
    const resolvedYoutubeId =
      uploadMode === 'link'
        ? videoId
        : backendResult?.data?.youtubeId || '';

    addCustomVideo({
      id: 'custom_' + Date.now(),
      youtubeId: resolvedYoutubeId,
      videoUrl: cloudinaryVideoUrl || (uploadMode === 'file' ? filePreviewUrl : ''),
      title: title.trim(),
      description: description.trim() || 'Uploaded video file.',
      thumbnailUrl: cloudinaryThumbnail,
      category,
      channel: {
        id: 'user_channel',
        name: channelName.trim() || 'My Studio',
        avatar: '/avatar.jpg',
        subscribers: '1.2K',
        verified: true,
      },
      duration: duration.trim() || '4:15',
      tags: [category, 'Upload'],
    });

    setUploading(false);
    setSelectedFile(null);
    setFilePreviewUrl('');
    setTitle('');
    setYoutubeInput('');
    setThumbnailUrl('');
    setDescription('');
    setUploadModalOpen(false);
  };

  const handleQuickPreset = (presetId: string, presetTitle: string, presetCat: string) => {
    setUploadMode('link');
    setYoutubeInput(presetId);
    setTitle(presetTitle);
    setCategory(presetCat);
    setThumbnailUrl(`https://img.youtube.com/vi/${presetId}/hqdefault.jpg`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-[#212121] light:bg-white text-zinc-100 light:text-zinc-900 rounded-3xl shadow-2xl border border-zinc-700 light:border-zinc-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 light:border-zinc-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Upload video</h2>
              <p className="text-[11px] text-zinc-400">
                Cloudinary Storage & Node.js Backend integration ready
              </p>
            </div>
          </div>
          <button
            onClick={() => setUploadModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Mode Selector (Tabs) */}
        <div className="flex border-b border-zinc-800 light:border-zinc-200 bg-zinc-900/50 light:bg-zinc-50">
          <button
            type="button"
            onClick={() => setUploadMode('file')}
            className={`flex-1 py-3 px-4 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${
              uploadMode === 'file'
                ? 'border-red-500 text-red-500'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <FileVideo className="w-4 h-4" />
            <span>Upload File (.mp4, .mov)</span>
          </button>
          <button
            type="button"
            onClick={() => setUploadMode('link')}
            className={`flex-1 py-3 px-4 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${
              uploadMode === 'link'
                ? 'border-red-500 text-red-500'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Link2 className="w-4 h-4" />
            <span>Paste YouTube URL</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Uploading progress bar */}
          {uploading && (
            <div className="p-4 bg-zinc-800/80 rounded-2xl border border-blue-500/30">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="flex items-center gap-2 text-blue-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading video to Cloud storage...
                </span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-zinc-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-500 h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Mode 1: File Upload Box */}
          {uploadMode === 'file' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-300 light:text-zinc-700 mb-1.5">
                Select Video File from Computer
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-zinc-700 hover:border-zinc-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-zinc-900/40 light:bg-zinc-50"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {selectedFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                    <p className="text-sm font-semibold text-white light:text-zinc-900 truncate max-w-sm">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload to Cloudinary
                    </p>
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="text-xs text-blue-400 hover:underline mt-1"
                    >
                      Change file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300">
                      <FileVideo className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-zinc-200 light:text-zinc-800">
                      Drag and drop video file, or <span className="text-blue-500">browse</span>
                    </p>
                    <p className="text-xs text-zinc-500">
                      Supports MP4, WebM, MOV (Up to 100MB on free tier)
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mode 2: YouTube URL Input */}
          {uploadMode === 'link' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-300 light:text-zinc-700 mb-1.5">
                YouTube Video URL or ID
              </label>
              <input
                type="text"
                value={youtubeInput}
                onChange={e => setYoutubeInput(e.target.value)}
                placeholder="e.g. dQw4w9WgXcQ or https://www.youtube.com/watch?v=..."
                className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-blue-500"
              />
              {/* Quick Presets */}
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" /> Quick samples:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickPreset('dQw4w9WgXcQ', 'Never Gonna Give You Up', 'Music')
                  }
                  className="px-2 py-0.5 text-[11px] bg-zinc-800 hover:bg-zinc-700 rounded-md text-zinc-300"
                >
                  Rick Astley
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickPreset('bMknfKXIFA8', 'React in 100 Seconds', 'React')
                  }
                  className="px-2 py-0.5 text-[11px] bg-zinc-800 hover:bg-zinc-700 rounded-md text-zinc-300"
                >
                  React 100s
                </button>
              </div>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 light:text-zinc-700 mb-1.5">
              Title (required)
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Add a title that describes your video"
              className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Category & Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 light:text-zinc-700 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-blue-500"
              >
                {CATEGORIES.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 light:text-zinc-700 mb-1.5">
                Duration (e.g. 05:20)
              </label>
              <input
                type="text"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                placeholder="05:20"
                className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Channel Name */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 light:text-zinc-700 mb-1.5">
              Creator / Channel Name
            </label>
            <input
              type="text"
              value={channelName}
              onChange={e => setChannelName(e.target.value)}
              placeholder="My Channel"
              className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 light:text-zinc-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Tell viewers about your video..."
              className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Submit Buttons */}
          <div className="pt-3 flex justify-end gap-3 border-t border-zinc-800 light:border-zinc-200">
            <button
              type="button"
              disabled={uploading}
              onClick={() => setUploadModalOpen(false)}
              className="px-4 py-2 text-sm font-semibold text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-full transition-colors flex items-center gap-2 shadow-lg disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Publish</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
