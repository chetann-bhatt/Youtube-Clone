import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CHANNELS, INITIAL_COMMENTS, INITIAL_VIDEOS, SHORTS_DATA, USER_PROFILE } from '../data/mockData';
import type { Channel, Comment, Video, ViewMode } from '../types';
import { fetchLiveTrendingVideos, searchLiveYouTubeVideos } from '../services/youtubeApi';

interface YouTubeContextType {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  currentView: ViewMode;
  activeVideo: Video | null;
  activeShortIndex: number;
  setActiveShortIndex: React.Dispatch<React.SetStateAction<number>>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  allVideos: Video[];
  userVideos: Video[];
  shorts: Video[];
  channels: Record<string, Channel>;
  currentChannel: Channel | null;
  likedVideoIds: string[];
  dislikedVideoIds: string[];
  watchLaterIds: string[];
  historyIds: string[];
  subscribedChannelIds: string[];
  commentsMap: Record<string, Comment[]>;
  uploadModalOpen: boolean;
  setUploadModalOpen: (open: boolean) => void;
  shareModalOpen: boolean;
  setShareModalOpen: (open: boolean) => void;
  shareTargetVideo: Video | null;
  setShareTargetVideo: (video: Video | null) => void;
  voiceSearchOpen: boolean;
  setVoiceSearchOpen: (open: boolean) => void;
  settingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
  reportModalOpen: boolean;
  setReportModalOpen: (open: boolean) => void;
  helpModalOpen: boolean;
  setHelpModalOpen: (open: boolean) => void;
  infoModalData: { title: string; content: string } | null;
  setInfoModalData: (data: { title: string; content: string } | null) => void;

  // YouTube API
  youtubeApiKey: string;
  setYoutubeApiKey: (key: string) => void;
  youtubeApiKeyModalOpen: boolean;
  setYoutubeApiKeyModalOpen: (open: boolean) => void;
  isLiveYouTube: boolean;
  liveSearchResults: Video[];
  refreshLiveVideos: () => Promise<void>;

  // User profile
  userProfile: typeof USER_PROFILE;

  // Actions
  playVideo: (video: Video) => void;
  goToChannel: (channelId: string) => void;
  goToShorts: (shortIndex?: number) => void;
  goToSearch: (query: string) => void;
  goToView: (view: ViewMode) => void;
  toggleLike: (videoId: string) => void;
  toggleDislike: (videoId: string) => void;
  toggleWatchLater: (videoId: string) => void;
  toggleSubscribe: (channelId: string) => void;
  clearHistory: () => void;
  removeFromHistory: (videoId: string) => void;
  addCustomVideo: (video: Partial<Video>) => void;
  deleteUserVideo: (videoId: string) => void;
  addComment: (videoId: string, text: string) => void;
  likeComment: (videoId: string, commentId: string) => void;
}

const YouTubeContext = createContext<YouTubeContextType | undefined>(undefined);

export const YouTubeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('yt_theme') as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('yt_theme', theme);
    const root = document.documentElement;
    const body = document.body;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
      body?.classList.add('light');
      body?.classList.remove('dark');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      body?.classList.remove('light');
      body?.classList.add('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [currentView, setCurrentView] = useState<ViewMode>('home');
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [activeShortIndex, setActiveShortIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [currentChannelId, setCurrentChannelId] = useState<string | null>(null);

  // Modals
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [shareTargetVideo, setShareTargetVideo] = useState<Video | null>(null);
  const [voiceSearchOpen, setVoiceSearchOpen] = useState<boolean>(false);
  const [youtubeApiKeyModalOpen, setYoutubeApiKeyModalOpen] = useState<boolean>(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState<boolean>(false);
  const [reportModalOpen, setReportModalOpen] = useState<boolean>(false);
  const [helpModalOpen, setHelpModalOpen] = useState<boolean>(false);
  const [infoModalData, setInfoModalData] = useState<{ title: string; content: string } | null>(null);

  // Permanent automatic YouTube Data API Key
  const [youtubeApiKey, setYoutubeApiKeyState] = useState<string>(() => {
    return (
      import.meta.env.VITE_YOUTUBE_API_KEY ||
      localStorage.getItem('yt_api_key') ||
      'AIzaSyBJhFpVlNKTMR7_n2l6oAtXKEknhLNKQR0'
    );
  });

  const [liveVideos, setLiveVideos] = useState<Video[]>([]);
  const [liveSearchResults, setLiveSearchResults] = useState<Video[]>([]);

  const setYoutubeApiKey = (key: string) => {
    setYoutubeApiKeyState(key);
    localStorage.setItem('yt_api_key', key);
  };

  const isLiveYouTube = Boolean(youtubeApiKey && youtubeApiKey.length > 10);

  // Function to load live trending videos from YouTube Data API
  const refreshLiveVideos = async () => {
    if (!youtubeApiKey) {
      setLiveVideos([]);
      return;
    }
    try {
      const items = await fetchLiveTrendingVideos(youtubeApiKey);
      if (items && items.length > 0) {
        setLiveVideos(items);
      }
    } catch (err) {
      console.warn('Failed to fetch live YouTube videos, keeping current videos:', err);
    }
  };

  // On mount, key change, or category change, fetch live videos from YouTube API
  useEffect(() => {
    if (!youtubeApiKey) return;
    if (selectedCategory === 'All') {
      refreshLiveVideos();
    } else {
      searchLiveYouTubeVideos(`${selectedCategory} trending`, youtubeApiKey)
        .then(results => {
          if (results && results.length > 0) {
            setLiveVideos(results);
          }
        })
        .catch(err => console.warn('Failed to fetch category videos from YouTube:', err));
    }
  }, [selectedCategory, youtubeApiKey]);

  // User created custom videos
  const [userVideos, setUserVideos] = useState<Video[]>(() => {
    const saved = localStorage.getItem('yt_user_videos');
    return saved ? JSON.parse(saved) : [];
  });

  // User engagement state (Local Storage)
  const [likedVideoIds, setLikedVideoIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('yt_liked_videos');
    return saved ? JSON.parse(saved) : ['v1'];
  });

  const [dislikedVideoIds, setDislikedVideoIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('yt_disliked_videos');
    return saved ? JSON.parse(saved) : [];
  });

  const [watchLaterIds, setWatchLaterIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('yt_watch_later');
    return saved ? JSON.parse(saved) : ['v4', 'v2'];
  });

  const [historyIds, setHistoryIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('yt_history');
    return saved ? JSON.parse(saved) : ['v1', 'v2', 'v3'];
  });

  const [subscribedChannelIds, setSubscribedChannelIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('yt_subscriptions');
    return saved ? JSON.parse(saved) : ['fireship', 'mkbhd', 'lofigirl'];
  });

  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>(() => {
    const saved = localStorage.getItem('yt_comments');
    return saved ? JSON.parse(saved) : INITIAL_COMMENTS;
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('yt_user_videos', JSON.stringify(userVideos));
  }, [userVideos]);

  useEffect(() => {
    localStorage.setItem('yt_liked_videos', JSON.stringify(likedVideoIds));
  }, [likedVideoIds]);

  useEffect(() => {
    localStorage.setItem('yt_disliked_videos', JSON.stringify(dislikedVideoIds));
  }, [dislikedVideoIds]);

  useEffect(() => {
    localStorage.setItem('yt_watch_later', JSON.stringify(watchLaterIds));
  }, [watchLaterIds]);

  useEffect(() => {
    localStorage.setItem('yt_history', JSON.stringify(historyIds));
  }, [historyIds]);

  useEffect(() => {
    localStorage.setItem('yt_subscriptions', JSON.stringify(subscribedChannelIds));
  }, [subscribedChannelIds]);

  useEffect(() => {
    localStorage.setItem('yt_comments', JSON.stringify(commentsMap));
  }, [commentsMap]);

  // Combined video lists (Live YouTube + User Uploads + Fallback Mock)
  const allVideos = useMemo(() => {
    if (liveVideos.length > 0) {
      return [...userVideos, ...liveVideos, ...INITIAL_VIDEOS];
    }
    return [...userVideos, ...INITIAL_VIDEOS];
  }, [userVideos, liveVideos]);

  const currentChannel = currentChannelId ? CHANNELS[currentChannelId] || null : null;

  // Actions
  const playVideo = (video: Video) => {
    setActiveVideo(video);
    setCurrentView('watch');
    setHistoryIds(prev => {
      const filtered = prev.filter(id => id !== video.id);
      return [video.id, ...filtered];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToChannel = (channelId: string) => {
    setCurrentChannelId(channelId);
    setCurrentView('channel');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToShorts = (shortIndex = 0) => {
    setActiveShortIndex(shortIndex);
    setCurrentView('shorts');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToSearch = async (query: string) => {
    setSearchQuery(query);
    setCurrentView('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // If YouTube API Key is active, search directly on YouTube
    if (youtubeApiKey) {
      try {
        const results = await searchLiveYouTubeVideos(query, youtubeApiKey);
        if (results && results.length > 0) {
          setLiveSearchResults(results);
        }
      } catch (err) {
        console.warn('Live YouTube search failed, falling back to local search:', err);
      }
    }
  };

  const goToView = (view: ViewMode) => {
    setCurrentView(view);
    if (view === 'home') {
      setSelectedCategory('All');
    } else if (view === 'trending') {
      setSelectedCategory('Trending');
    } else if (view === 'music') {
      setSelectedCategory('Music');
    } else if (view === 'gaming') {
      setSelectedCategory('Gaming');
    } else if (view === 'news') {
      setSelectedCategory('News');
    } else if (view === 'sports') {
      setSelectedCategory('Sports');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLike = (videoId: string) => {
    setLikedVideoIds(prev => {
      if (prev.includes(videoId)) {
        return prev.filter(id => id !== videoId);
      } else {
        setDislikedVideoIds(d => d.filter(id => id !== videoId));
        return [...prev, videoId];
      }
    });
  };

  const toggleDislike = (videoId: string) => {
    setDislikedVideoIds(prev => {
      if (prev.includes(videoId)) {
        return prev.filter(id => id !== videoId);
      } else {
        setLikedVideoIds(l => l.filter(id => id !== videoId));
        return [...prev, videoId];
      }
    });
  };

  const toggleWatchLater = (videoId: string) => {
    setWatchLaterIds(prev => {
      if (prev.includes(videoId)) {
        return prev.filter(id => id !== videoId);
      } else {
        return [videoId, ...prev];
      }
    });
  };

  const toggleSubscribe = (channelId: string) => {
    setSubscribedChannelIds(prev => {
      if (prev.includes(channelId)) {
        return prev.filter(id => id !== channelId);
      } else {
        return [...prev, channelId];
      }
    });
  };

  const clearHistory = () => {
    setHistoryIds([]);
  };

  const removeFromHistory = (videoId: string) => {
    setHistoryIds(prev => prev.filter(id => id !== videoId));
  };

  const addCustomVideo = (videoData: Partial<Video>) => {
    const newVideo: Video = {
      id: videoData.id || 'custom_' + Date.now(),
      youtubeId: videoData.youtubeId || '',
      videoUrl: videoData.videoUrl || '',
      title: videoData.title || 'Untitled Video',
      description: videoData.description || 'Uploaded by user.',
      thumbnailUrl:
        videoData.thumbnailUrl ||
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      channel: {
        id: 'user_channel',
        name: videoData.channel?.name || 'You',
        avatar: '/avatar.jpg',
        subscribers: '1 Subscriber',
        verified: false,
      },
      views: 1,
      timestamp: 'Just now',
      duration: videoData.duration || '0:30',
      category: videoData.category || 'General',
      tags: videoData.tags || ['Custom', 'Upload'],
      likes: 1,
      commentsCount: 0,
    };

    setUserVideos(prev => [newVideo, ...prev]);
    playVideo(newVideo);
  };

  const deleteUserVideo = (videoId: string) => {
    setUserVideos(prev => prev.filter(v => v.id !== videoId));
  };

  const addComment = (videoId: string, text: string) => {
    if (!text.trim()) return;
    const newComment: Comment = {
      id: 'c_' + Date.now(),
      author: 'You',
      avatar: '/avatar.jpg',
      timestamp: 'Just now',
      text: text.trim(),
      likes: 0,
      isLiked: false,
    };

    setCommentsMap(prev => ({
      ...prev,
      [videoId]: [newComment, ...(prev[videoId] || [])],
    }));
  };

  const likeComment = (videoId: string, commentId: string) => {
    setCommentsMap(prev => {
      const current = prev[videoId] || [];
      const updated = current.map(c => {
        if (c.id === commentId) {
          const isLiked = !c.isLiked;
          return {
            ...c,
            isLiked,
            likes: isLiked ? c.likes + 1 : Math.max(0, c.likes - 1),
          };
        }
        return c;
      });
      return { ...prev, [videoId]: updated };
    });
  };

  return (
    <YouTubeContext.Provider
      value={{
        theme,
        toggleTheme,
        sidebarOpen,
        setSidebarOpen,
        currentView,
        activeVideo,
        activeShortIndex,
        setActiveShortIndex,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        allVideos,
        userVideos,
        shorts: SHORTS_DATA,
        channels: CHANNELS,
        currentChannel,
        likedVideoIds,
        dislikedVideoIds,
        watchLaterIds,
        historyIds,
        subscribedChannelIds,
        commentsMap,
        uploadModalOpen,
        setUploadModalOpen,
        shareModalOpen,
        setShareModalOpen,
        shareTargetVideo,
        setShareTargetVideo,
        voiceSearchOpen,
        setVoiceSearchOpen,
        settingsModalOpen,
        setSettingsModalOpen,
        reportModalOpen,
        setReportModalOpen,
        helpModalOpen,
        setHelpModalOpen,
        infoModalData,
        setInfoModalData,
        youtubeApiKey,
        setYoutubeApiKey,
        youtubeApiKeyModalOpen,
        setYoutubeApiKeyModalOpen,
        isLiveYouTube,
        liveSearchResults,
        refreshLiveVideos,
        playVideo,
        goToChannel,
        goToShorts,
        goToSearch,
        goToView,
        toggleLike,
        toggleDislike,
        toggleWatchLater,
        toggleSubscribe,
        clearHistory,
        removeFromHistory,
        addCustomVideo,
        deleteUserVideo,
        addComment,
        likeComment,
        userProfile: USER_PROFILE,
      }}
    >
      {children}
    </YouTubeContext.Provider>
  );
};

export const useYouTube = () => {
  const context = useContext(YouTubeContext);
  if (!context) {
    throw new Error('useYouTube must be used within a YouTubeProvider');
  }
  return context;
};
