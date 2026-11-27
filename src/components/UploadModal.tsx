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
  ChevronDown,
  ChevronUp,
  Clock,
  Languages,
  Flame,
  Check,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { CATEGORIES } from '../data/mockData';
import { uploadVideoToBackend } from '../services/api';

type LanguageOption = 'hinglish' | 'hindi' | 'english';
type VideoVibeOption = 'viral' | 'vlog' | 'gaming' | 'tips';

export const UploadModal: React.FC = () => {
  const { uploadModalOpen, setUploadModalOpen, addCustomVideo } = useYouTube();

  const [uploadMode, setUploadMode] = useState<'file' | 'link'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string>('');
  const [title, setTitle] = useState('');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [category, setCategory] = useState('React');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [channelName, setChannelName] = useState('Chetan Bhatt');
  const [duration, setDuration] = useState('0:30');
  const [durationInSeconds, setDurationInSeconds] = useState<number>(30);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Smart AI Studio State
  const [showAiStudio, setShowAiStudio] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption>('hinglish');
  const [selectedVibe, setSelectedVibe] = useState<VideoVibeOption>('viral');
  const [aiTopicHint, setAiTopicHint] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiTitleSuggestions, setAiTitleSuggestions] = useState<string[]>([]);
  const [aiFeedback, setAiFeedback] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!uploadModalOpen) return null;

  // Accurately extract real duration from any selected video file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);

      // Clean filename for a readable natural starting title
      const rawName = file.name.replace(/\.[^/.]+$/, '');
      const cleaned = rawName
        .replace(/[-_.]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (!title) {
        setTitle(cleaned.charAt(0).toUpperCase() + cleaned.slice(1));
      }

      const preview = URL.createObjectURL(file);
      setFilePreviewUrl(preview);

      // Extract accurate duration using HTML5 video metadata
      const videoEl = document.createElement('video');
      videoEl.preload = 'metadata';
      videoEl.src = preview;

      const onDurationReady = () => {
        if (videoEl.duration && !isNaN(videoEl.duration) && videoEl.duration > 0) {
          const totalSecs = Math.round(videoEl.duration);
          setDurationInSeconds(totalSecs);
          const mins = Math.floor(totalSecs / 60);
          const secs = totalSecs % 60;
          const formatted = `${mins}:${String(secs).padStart(2, '0')}`;
          setDuration(formatted);
          console.log(`⏱️ Detected accurate video length: ${formatted} (${totalSecs}s)`);
        }
      };

      videoEl.onloadedmetadata = onDurationReady;
      videoEl.ondurationchange = onDurationReady;
      videoEl.load();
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

  // High-Quality Multi-Language AI Title & Description Generator
  const handleGenerateSmartIdeas = () => {
    setAiGenerating(true);
    setAiFeedback('');

    setTimeout(() => {
      // Determine context from user's hint, current title, or cleaned filename
      const rawContext = aiTopicHint.trim() || title.trim() || (selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'Video');
      const cleanContext = rawContext.replace(/[-_.]+/g, ' ').trim() || 'My Video';

      const isShortVideo = durationInSeconds <= 60;
      let titles: string[] = [];
      let generatedDesc = '';

      if (selectedLanguage === 'hinglish') {
        if (isShortVideo) {
          titles = [
            `Wait For The End! 😱 ${cleanContext} #Shorts`,
            `Ye Trick Miss Mat Karna! 🔥 ${cleanContext} #Viral`,
            `Sach Me Aisa Hoga Socha Nahi Tha! 👀 ${cleanContext}`,
            `Ek Baar Dekho! ${cleanContext} Best Part ✨ #Trending`,
          ];
        } else if (selectedVibe === 'vlog') {
          titles = [
            `Mera Naya Experience! ❤️ ${cleanContext} (Full Story)`,
            `Ye Kaisa Hua? 😱 ${cleanContext} Vlog Highlights`,
            `Unseen Moments: ${cleanContext} Dekho Kya Hua! ✨`,
            `${cleanContext} | Behind The Scenes & Reality`,
          ];
        } else if (selectedVibe === 'gaming') {
          titles = [
            `Insane Clutch Moment! 🎮 ${cleanContext} #Gaming`,
            `Aisa Gameplay Kabhi Nahi Dekha Hoga! 🔥 ${cleanContext}`,
            `Unbelievable Victory! ${cleanContext} Best Moments`,
            `Pro Player Moves in ${cleanContext}! 😱`,
          ];
        } else {
          titles = [
            `Ye Zaroor Dekho! 💡 ${cleanContext} Ki Puri Sachai`,
            `Aisa Kuch Pehle Nahi Dekha! 🔥 ${cleanContext}`,
            `${cleanContext} - Sabse Asaan Tarika Seekhne Ka ✨`,
            `Wait For The Twist! 😱 ${cleanContext}`,
          ];
        }

        generatedDesc = `Video dekhne ke liye dil se shukriya! ❤️\n\nAgar aapko "${cleanContext}" pasand aaya toh Like aur Share zaroor karein.\n\n🔔 Subscribe karein channel ko aur bell icon dabayein taaki koi naya update miss na ho!\n\nApne thoughts aur feedback comments me zaroor batayein!\n\n#${category} #${cleanContext.replace(/\s+/g, '')} #Hinglish #YouTube #India`;
      } else if (selectedLanguage === 'hindi') {
        if (isShortVideo) {
          titles = [
            `आखिर तक जरूर देखें! 😱 ${cleanContext} #Shorts`,
            `यह वीडियो मिस मत करना! 🔥 ${cleanContext}`,
            `ऐसा पहले कभी नहीं देखा होगा! 👀 ${cleanContext}`,
            `सबसे मजेदार मोमेंट! ✨ ${cleanContext} #Viral`,
          ];
        } else if (selectedVibe === 'vlog') {
          titles = [
            `हमारा नया अनुभव! ❤️ ${cleanContext} (पूरी कहानी)`,
            `यह क्या हो गया? 😱 ${cleanContext} व्लॉग`,
            `अनदेखे पल: ${cleanContext} में क्या हुआ? ✨`,
            `${cleanContext} | बिहाइंड द सीन्स`,
          ];
        } else {
          titles = [
            `यह वीडियो जरूर देखें! 💡 ${cleanContext} की पूरी जानकारी`,
            `ऐसा कमाल पहले नहीं देखा! 🔥 ${cleanContext}`,
            `${cleanContext} - सबसे आसान तरीका ✨`,
            `हैरान कर देने वाला वीडियो! 😱 ${cleanContext}`,
          ];
        }

        generatedDesc = `वीडियो देखने के लिए बहुत-बहुत धन्यवाद! ❤️\n\nअगर आपको "${cleanContext}" पसंद आया हो तो Like और Share ज़रूर करें।\n\n🔔 नए वीडियो देखने के लिए चैनल को Subscribe ज़रूर करें!\n\nअपनी राय कमेंट में ज़रूर बताएं।\n\n#${category} #हिंदी #वायरल #ट्रेंडिंग`;
      } else {
        // English
        if (isShortVideo) {
          titles = [
            `Wait For The End! 😱 ${cleanContext} #Shorts`,
            `You Won't Believe What Happened! 🔥 ${cleanContext}`,
            `Don't Miss This Moment! 👀 ${cleanContext} #Viral`,
            `The Best Part Ever! ✨ ${cleanContext} #Trending`,
          ];
        } else if (selectedVibe === 'gaming') {
          titles = [
            `Insane Clutch Gameplay! 🎮 ${cleanContext}`,
            `Unbelievable Highlights in ${cleanContext}! 🔥`,
            `Peak Moments: ${cleanContext} Victory! ✨`,
            `${cleanContext} | Unstoppable Performance! 😱`,
          ];
        } else {
          titles = [
            `You Need To Watch This! 💡 ${cleanContext}`,
            `The Ultimate Breakdown of ${cleanContext}! 🔥`,
            `${cleanContext} - Everything You Must Know ✨`,
            `Wait For The Twist! 😱 ${cleanContext}`,
          ];
        }

        generatedDesc = `Thanks for watching! ❤️\n\nIf you enjoyed "${cleanContext}", please Like, Share, and Subscribe for more high-yield content!\n\n🔔 Turn on notifications so you never miss an upload.\n\nDrop your thoughts and questions in the comments below!\n\n#${category} #${cleanContext.replace(/\s+/g, '')} #Trending #YouTube #Viral`;
      }

      setAiTitleSuggestions(titles);
      setDescription(generatedDesc);
      setAiGenerating(false);
      setAiFeedback(`✨ ${selectedLanguage.toUpperCase()} suggestions generated! Click any title below to apply.`);
    }, 400);
  };

  const applySuggestedTitle = (chosenTitle: string) => {
    setTitle(chosenTitle);
    setAiFeedback(`✅ Applied: "${chosenTitle}"`);
    setTimeout(() => setAiFeedback(''), 3000);
  };

  const appendHashtag = (tag: string) => {
    setDescription(prev => (prev.includes(tag) ? prev : `${prev} ${tag}`));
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

    // Attempt upload to backend / Cloudinary
    const backendResult = await uploadVideoToBackend(
      {
        title: title.trim(),
        description: description.trim(),
        category,
        duration: duration.trim() || '0:30',
        channelName: channelName.trim() || 'Chetan Bhatt',
        youtubeId: uploadMode === 'link' ? videoId : '',
        thumbnailUrl: finalThumbnail,
        videoFile: uploadMode === 'file' ? selectedFile : null,
      },
      progress => setUploadProgress(progress)
    );

    const cloudinaryVideoUrl = backendResult?.data?.videoUrl || '';
    const cloudinaryThumbnail = backendResult?.data?.thumbnailUrl || finalThumbnail;
    // Prioritize actual detected duration from Cloudinary or browser metadata
    const verifiedDuration = backendResult?.data?.duration || duration || '0:30';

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
        name: channelName.trim() || 'Chetan Bhatt',
        avatar: '/avatar.jpg',
        subscribers: '1.2K',
        verified: true,
      },
      duration: verifiedDuration,
      tags: [category, 'Upload'],
    });

    setUploading(false);
    setSelectedFile(null);
    setFilePreviewUrl('');
    setTitle('');
    setYoutubeInput('');
    setThumbnailUrl('');
    setDescription('');
    setShowAiStudio(false);
    setAiTopicHint('');
    setAiTitleSuggestions([]);
    setUploadModalOpen(false);
  };

  const handleQuickPreset = (presetId: string, presetTitle: string, presetCat: string) => {
    setUploadMode('link');
    setYoutubeInput(presetId);
    setTitle(presetTitle);
    setCategory(presetCat);
    setDuration('03:30');
    setThumbnailUrl(`https://img.youtube.com/vi/${presetId}/hqdefault.jpg`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-[#1c1c1e] light:bg-white text-zinc-100 light:text-zinc-900 rounded-3xl shadow-2xl border border-zinc-700/80 light:border-zinc-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-zinc-800 light:border-zinc-200 bg-zinc-900/60 light:bg-zinc-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center text-white shadow-md shadow-red-500/20">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Upload Video Studio</h2>
              <p className="text-[11px] text-zinc-400">
                Accurate duration detection • Multi-Language AI Assistant
              </p>
            </div>
          </div>
          <button
            onClick={() => setUploadModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Mode Selector (Tabs) */}
        <div className="flex border-b border-zinc-800 light:border-zinc-200 bg-zinc-900/40 light:bg-zinc-100">
          <button
            type="button"
            onClick={() => setUploadMode('file')}
            className={`flex-1 py-3 px-4 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${
              uploadMode === 'file'
                ? 'border-red-500 text-red-500 bg-red-500/5'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <FileVideo className="w-4 h-4" />
            <span>Upload Video File (.mp4, .mov)</span>
          </button>
          <button
            type="button"
            onClick={() => setUploadMode('link')}
            className={`flex-1 py-3 px-4 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors ${
              uploadMode === 'link'
                ? 'border-red-500 text-red-500 bg-red-500/5'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Link2 className="w-4 h-4" />
            <span>Paste YouTube URL</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[72vh] overflow-y-auto no-scrollbar">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Uploading progress bar */}
          {uploading && (
            <div className="p-4 bg-zinc-800/90 rounded-2xl border border-indigo-500/40 shadow-xl">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="flex items-center gap-2 text-indigo-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading video to Cloud storage...
                </span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-zinc-700 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-red-500 to-indigo-500 h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Mode 1: File Upload Box */}
          {uploadMode === 'file' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-300 light:text-zinc-700">
                  Select Video File from Computer
                </label>
                {selectedFile && (
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Exact Length: {duration}
                  </span>
                )}
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
                  selectedFile
                    ? 'border-emerald-500/50 bg-emerald-950/10'
                    : 'border-zinc-700 hover:border-zinc-500 bg-zinc-900/40 light:bg-zinc-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/mkv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {selectedFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                    <p className="text-sm font-semibold text-white light:text-zinc-900 truncate max-w-sm">
                      {selectedFile.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-bold">Exact Duration: {duration}</span>
                      {durationInSeconds <= 60 && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                          ⚡ Short Video
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="text-xs text-indigo-400 hover:underline mt-1"
                    >
                      Change video file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300">
                      <FileVideo className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-zinc-200 light:text-zinc-800">
                      Click to choose video, or <span className="text-red-500">browse</span>
                    </p>
                    <p className="text-xs text-zinc-500">
                      Supports MP4, WebM, MOV (Duration is auto-detected accurately)
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mode 2: YouTube Link Input */}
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
                className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-red-500"
              />
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" /> Presets:
                </span>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('dQw4w9WgXcQ', 'Never Gonna Give You Up', 'Music')}
                  className="px-2 py-0.5 text-[11px] bg-zinc-800 hover:bg-zinc-700 rounded-md text-zinc-300"
                >
                  Rick Astley
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('bMknfKXIFA8', 'React in 100 Seconds', 'React')}
                  className="px-2 py-0.5 text-[11px] bg-zinc-800 hover:bg-zinc-700 rounded-md text-zinc-300"
                >
                  React 100s
                </button>
              </div>
            </div>
          )}

          {/* Title Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-zinc-300 light:text-zinc-700">
                Title (required)
              </label>
              <span className="text-[11px] text-zinc-400">{title.length}/100</span>
            </div>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Give your video a catchy title..."
              className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* ✨ High-Quality Multi-Language AI Assistant Box */}
          <div className="border border-indigo-500/30 rounded-2xl bg-gradient-to-br from-indigo-950/20 via-zinc-900/60 to-zinc-900/60 overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setShowAiStudio(prev => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-zinc-200 hover:bg-indigo-950/30 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">
                    AI Title & Description Studio
                  </span>
                  <p className="text-[10px] text-zinc-400 font-normal">
                    Choose Language (Hinglish, Hindi, English) & get viral title suggestions
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-indigo-400">
                <span className="text-[11px] font-medium">{showAiStudio ? 'Hide' : 'Open'}</span>
                {showAiStudio ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {showAiStudio && (
              <div className="p-4 pt-1 border-t border-indigo-500/20 space-y-3.5">
                {/* 1. Language Picker */}
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-300 mb-2">
                    <Languages className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Choose Suggestion Language:</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'hinglish', label: '🇮🇳 Hinglish', desc: 'Mix (Desi Viral)' },
                      { id: 'hindi', label: '🇮🇳 हिंदी', desc: 'शुद्ध हिंदी' },
                      { id: 'english', label: '🇬🇧 English', desc: 'Global Viral' },
                    ].map(lang => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setSelectedLanguage(lang.id as LanguageOption)}
                        className={`p-2 rounded-xl text-xs font-semibold border transition-all text-left ${
                          selectedLanguage === lang.id
                            ? 'bg-indigo-600/25 border-indigo-500 text-white shadow-sm'
                            : 'bg-zinc-800/60 border-zinc-700/60 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <p className="font-bold text-sm">{lang.label}</p>
                        <p className="text-[10px] opacity-75">{lang.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Video Style Picker */}
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-300 mb-2">
                    <Flame className="w-3.5 h-3.5 text-rose-400" />
                    <span>Video Style / Vibe:</span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar">
                    {[
                      { id: 'viral', label: '⚡ Shorts / Viral Reel' },
                      { id: 'vlog', label: '🎬 Vlog / Lifestyle' },
                      { id: 'gaming', label: '🎮 Gaming Highlights' },
                      { id: 'tips', label: '💡 Tech / Knowledge' },
                    ].map(vibe => (
                      <button
                        key={vibe.id}
                        type="button"
                        onClick={() => setSelectedVibe(vibe.id as VideoVibeOption)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                          selectedVibe === vibe.id
                            ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                            : 'bg-zinc-800/60 border-zinc-700/60 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {vibe.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Topic Hint & Generate Button */}
                <div className="space-y-1.5">
                  <label className="text-[11px] text-zinc-400 font-medium">
                    What is this video about? (Give 2-3 words hint, or leave empty to use filename):
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={aiTopicHint}
                      onChange={e => setAiTopicHint(e.target.value)}
                      placeholder="e.g. gym workout, friends meetup, pubg clutch, recipe..."
                      className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateSmartIdeas}
                      disabled={aiGenerating}
                      className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/30 flex-shrink-0 disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{aiGenerating ? 'Writing...' : 'Generate Titles'}</span>
                    </button>
                  </div>
                </div>

                {aiFeedback && (
                  <p className="text-xs text-emerald-400 font-medium animate-fadeIn">
                    {aiFeedback}
                  </p>
                )}

                {/* 4. Clickable Generated Title Suggestions */}
                {aiTitleSuggestions.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] font-bold text-zinc-300">
                      Click any title below to apply it to your video:
                    </p>
                    <div className="space-y-1.5">
                      {aiTitleSuggestions.map((sug, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => applySuggestedTitle(sug)}
                          className="w-full text-left p-2.5 rounded-xl bg-zinc-900/90 hover:bg-indigo-950/50 border border-zinc-700/60 hover:border-indigo-500/60 text-xs text-zinc-200 hover:text-white transition-all flex items-center justify-between group shadow-sm"
                        >
                          <span className="font-medium pr-2">{sug}</span>
                          <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md font-bold flex-shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            Use This
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Clickable Trending Hashtags */}
                <div className="pt-1">
                  <p className="text-[11px] font-bold text-zinc-300 mb-1.5">
                    Click to add trending hashtags to description:
                  </p>
                  <div className="flex gap-1.5 flex-wrap">
                    {['#Shorts', '#Viral', '#Trending', '#Reels', '#FYP', '#India', '#ContentCreator'].map(tag => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => appendHashtag(tag)}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-[11px] font-mono transition-colors"
                      >
                        + {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Category & Verified Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 light:text-zinc-700 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-red-500"
              >
                {CATEGORIES.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-300 light:text-zinc-700">
                  Video Duration
                </label>
                <span className="text-[10px] text-zinc-400 font-mono">mm:ss</span>
              </div>
              <input
                type="text"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                placeholder="0:25"
                className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white light:text-zinc-900 focus:outline-none focus:border-red-500"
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
              placeholder="Chetan Bhatt"
              className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-red-500"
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
              className="w-full bg-zinc-900/80 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-white light:text-zinc-900 focus:outline-none focus:border-red-500"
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
              className="px-6 py-2.5 text-sm font-bold bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-full transition-all flex items-center gap-2 shadow-lg shadow-red-600/30 disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading to Cloud...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Publish Video</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
