import React from 'react';
import {
  Clock,
  Compass,
  Film,
  Flame,
  Gamepad2,
  HelpCircle,
  History,
  Home,
  Lightbulb,
  ListVideo,
  Music2,
  Newspaper,
  PlaySquare,
  Settings,
  ShieldAlert,
  ThumbsUp,
  TrendingUp,
  Trophy,
  User,
  Video,
  Radio,
  ChevronRight,
  Upload,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { CHANNELS } from '../data/mockData';
import { ViewMode } from '../types';

export const Sidebar: React.FC = () => {
  const {
    sidebarOpen,
    setSidebarOpen,
    currentView,
    goToView,
    goToShorts,
    goToChannel,
    subscribedChannelIds,
    userVideos,
    selectedCategory,
    setSelectedCategory,
    setSettingsModalOpen,
    setReportModalOpen,
    setHelpModalOpen,
    setInfoModalData,
  } = useYouTube();

  // On watch page, sidebar is normally collapsed into mini rail or drawer
  const isWatchPage = currentView === 'watch';

  const mainNavItems = [
    { id: 'home', label: 'Home', icon: Home, view: 'home' as ViewMode },
    { id: 'shorts', label: 'Shorts', icon: PlaySquare, action: () => goToShorts(0) },
    {
      id: 'subscriptions',
      label: 'Subscriptions',
      icon: ListVideo,
      view: 'subscriptions' as ViewMode,
    },
  ];

  const libraryItems = [
    { id: 'my-videos', label: 'My Videos', icon: Film, view: 'my-videos' as ViewMode },
    { id: 'history', label: 'History', icon: History, view: 'history' as ViewMode },
    { id: 'watch-later', label: 'Watch Later', icon: Clock, view: 'watch-later' as ViewMode },
    { id: 'liked', label: 'Liked videos', icon: ThumbsUp, view: 'liked' as ViewMode },
  ];

  const exploreItems = [
    { id: 'trending', label: 'Trending', icon: Flame, view: 'trending' as ViewMode },
    { id: 'music', label: 'Music', icon: Music2, view: 'music' as ViewMode },
    { id: 'gaming', label: 'Gaming', icon: Gamepad2, view: 'gaming' as ViewMode },
    { id: 'news', label: 'News', icon: Newspaper, view: 'news' as ViewMode },
    { id: 'sports', label: 'Sports', icon: Trophy, view: 'sports' as ViewMode },
  ];

  const subscribedChannels = subscribedChannelIds
    .map(id => CHANNELS[id])
    .filter(Boolean);

  // If on watch page, or if collapsed on desktop, render mini rail
  if (!sidebarOpen && !isWatchPage) {
    return (
      <aside className="hidden md:flex flex-col items-center w-[72px] flex-shrink-0 bg-[#0f0f0f] light:bg-white text-zinc-300 light:text-zinc-700 py-3 gap-6 border-r border-zinc-800/40 light:border-zinc-200">
        <button
          onClick={() => goToView('home')}
          className={`flex flex-col items-center gap-1.5 w-16 py-3 rounded-xl hover:bg-zinc-800 light:hover:bg-zinc-100 transition-colors ${
            currentView === 'home' ? 'text-white light:text-black font-semibold' : 'text-zinc-400'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">Home</span>
        </button>

        <button
          onClick={() => goToShorts(0)}
          className={`flex flex-col items-center gap-1.5 w-16 py-3 rounded-xl hover:bg-zinc-800 light:hover:bg-zinc-100 transition-colors ${
            currentView === 'shorts' ? 'text-white light:text-black font-semibold' : 'text-zinc-400'
          }`}
        >
          <PlaySquare className="w-5 h-5" />
          <span className="text-[10px]">Shorts</span>
        </button>

        <button
          onClick={() => goToView('subscriptions')}
          className={`flex flex-col items-center gap-1.5 w-16 py-3 rounded-xl hover:bg-zinc-800 light:hover:bg-zinc-100 transition-colors ${
            currentView === 'subscriptions'
              ? 'text-white light:text-black font-semibold'
              : 'text-zinc-400'
          }`}
        >
          <ListVideo className="w-5 h-5" />
          <span className="text-[10px]">Subscriptions</span>
        </button>

        <button
          onClick={() => goToView('library')}
          className={`flex flex-col items-center gap-1.5 w-16 py-3 rounded-xl hover:bg-zinc-800 light:hover:bg-zinc-100 transition-colors ${
            currentView === 'library'
              ? 'text-white light:text-black font-semibold'
              : 'text-zinc-400'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px]">You</span>
        </button>

        <button
          onClick={() => goToView('my-videos')}
          className={`flex flex-col items-center gap-1.5 w-16 py-3 rounded-xl hover:bg-zinc-800 light:hover:bg-zinc-100 transition-colors ${
            currentView === 'my-videos'
              ? 'text-red-500 font-semibold'
              : 'text-zinc-400'
          }`}
        >
          <Film className="w-5 h-5" />
          <span className="text-[10px]">My Vids</span>
        </button>
      </aside>
    );
  }

  // Expanded Sidebar & Mobile Drawer
  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 md:hidden backdrop-blur-sm"
        />
      )}

      <aside
        className={`fixed md:sticky top-14 left-0 z-40 h-[calc(100vh-3.5rem)] w-60 bg-[#0f0f0f] light:bg-white text-zinc-300 light:text-zinc-700 flex-shrink-0 overflow-y-auto no-scrollbar border-r border-zinc-800/40 light:border-zinc-200 transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:hidden'
        }`}
      >
        <div className="py-2 px-3 space-y-1">
          {/* Main nav items */}
          {mainNavItems.map(item => {
            const Icon = item.icon;
            const isActive = item.view ? currentView === item.view : false;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.action) item.action();
                  else if (item.view) goToView(item.view);
                  if (window.innerWidth < 768) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-xl text-sm font-normal hover:bg-zinc-800/80 light:hover:bg-zinc-100 transition-colors ${
                  isActive
                    ? 'bg-zinc-800 light:bg-zinc-100 font-semibold text-white light:text-black'
                    : 'text-zinc-200 light:text-zinc-800'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-red-500' : ''}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <hr className="my-3 border-zinc-800 light:border-zinc-200" />

          {/* Section: You */}
          <div className="px-3 py-1 flex items-center justify-between text-white light:text-black font-semibold text-sm cursor-pointer hover:bg-zinc-800/40 rounded-lg"
               onClick={() => goToView('library')}>
            <span>You</span>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </div>

          {/* My Videos — special highlight */}
          <button
            onClick={() => {
              goToView('my-videos');
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              currentView === 'my-videos'
                ? 'bg-red-600/15 text-red-400 border border-red-600/30'
                : 'text-zinc-300 light:text-zinc-700 hover:bg-zinc-800/80 light:hover:bg-zinc-100'
            }`}
          >
            <Film className={`w-5 h-5 flex-shrink-0 ${currentView === 'my-videos' ? 'text-red-500' : 'text-zinc-400'}`} />
            <span className="truncate">My Videos</span>
          </button>

          {libraryItems.map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.view;
            return (
              <button
                key={item.id}
                onClick={() => {
                  goToView(item.view);
                  if (window.innerWidth < 768) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-5 px-3 py-2 rounded-xl text-sm hover:bg-zinc-800/80 light:hover:bg-zinc-100 transition-colors ${
                  isActive
                    ? 'bg-zinc-800 light:bg-zinc-100 font-semibold text-white light:text-black'
                    : 'text-zinc-300 light:text-zinc-700'
                }`}
              >
                <Icon className="w-5 h-5 text-zinc-400 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <hr className="my-3 border-zinc-800 light:border-zinc-200" />

          {/* Subscriptions */}
          <div className="px-3 py-1 text-xs font-semibold text-zinc-400 light:text-zinc-500 uppercase tracking-wider">
            Subscriptions
          </div>

          {subscribedChannels.length === 0 ? (
            <p className="px-3 py-2 text-xs text-zinc-500">No subscriptions yet.</p>
          ) : (
            subscribedChannels.map(ch => (
              <button
                key={ch.id}
                onClick={() => {
                  goToChannel(ch.id);
                  if (window.innerWidth < 768) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3.5 px-3 py-2 rounded-xl text-sm hover:bg-zinc-800/80 light:hover:bg-zinc-100 transition-colors text-zinc-300 light:text-zinc-700 group"
              >
                <img
                  src={ch.avatar}
                  alt={ch.name}
                  className="w-6 h-6 rounded-full object-cover flex-shrink-0"
                />
                <span className="truncate flex-1 text-left">{ch.name}</span>
                {ch.id === 'lofigirl' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                )}
              </button>
            ))
          )}

          <hr className="my-3 border-zinc-800 light:border-zinc-200" />

          {/* Explore */}
          <div className="px-3 py-1 text-xs font-semibold text-zinc-400 light:text-zinc-500 uppercase tracking-wider">
            Explore
          </div>

          {exploreItems.map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.view;
            return (
              <button
                key={item.id}
                onClick={() => {
                  goToView(item.view);
                  if (window.innerWidth < 768) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-5 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-zinc-800 light:bg-zinc-200 font-bold text-white light:text-black ring-1 ring-zinc-700/60 light:ring-zinc-300'
                    : 'text-zinc-300 light:text-zinc-700 hover:bg-zinc-800/80 light:hover:bg-zinc-100'
                }`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-red-500 animate-pulse' : 'text-zinc-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <hr className="my-3 border-zinc-800 light:border-zinc-200" />

          {/* Settings & Info */}
          <button
            onClick={() => {
              setSettingsModalOpen(true);
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            className="w-full flex items-center gap-5 px-3 py-2 rounded-xl text-sm text-zinc-300 light:text-zinc-700 hover:bg-zinc-800/80 light:hover:bg-zinc-100 transition-colors"
          >
            <Settings className="w-5 h-5 text-zinc-400 flex-shrink-0" />
            <span>Settings</span>
          </button>

          <button
            onClick={() => {
              setReportModalOpen(true);
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            className="w-full flex items-center gap-5 px-3 py-2 rounded-xl text-sm text-zinc-300 light:text-zinc-700 hover:bg-zinc-800/80 light:hover:bg-zinc-100 transition-colors"
          >
            <ShieldAlert className="w-5 h-5 text-zinc-400 flex-shrink-0" />
            <span>Report history</span>
          </button>

          <button
            onClick={() => {
              setHelpModalOpen(true);
              if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            className="w-full flex items-center gap-5 px-3 py-2 rounded-xl text-sm text-zinc-300 light:text-zinc-700 hover:bg-zinc-800/80 light:hover:bg-zinc-100 transition-colors"
          >
            <HelpCircle className="w-5 h-5 text-zinc-400 flex-shrink-0" />
            <span>Help</span>
          </button>

          {/* Footer disclaimer */}
          <div className="px-3 pt-4 pb-6 text-[11px] text-zinc-500 light:text-zinc-400 leading-tight space-y-2">
            <div className="flex flex-wrap gap-x-2 gap-y-1">
              <button
                onClick={() =>
                  setInfoModalData({
                    title: 'About YouTube Clone',
                    content:
                      'Welcome to this high-performance YouTube Clone platform powered by React 19, Vite, Tailwind CSS v4, and Google Gemini AI Copilot.\n\nCreated with modern video playback, Cloudinary uploads, AI-assisted video intelligence, multi-language studio generation, and responsive dark/light themes.',
                  })
                }
                className="hover:underline text-left"
              >
                About
              </button>
              <button
                onClick={() =>
                  setInfoModalData({
                    title: 'Press & Media',
                    content:
                      'YouTube Clone is an innovative video streaming architecture featuring deep AI Copilot integration for automatic video summarization, timestamps, and interactive Q&A.',
                  })
                }
                className="hover:underline text-left"
              >
                Press
              </button>
              <button
                onClick={() =>
                  setInfoModalData({
                    title: 'Copyright & DMCA',
                    content:
                      'All media and trademarks belong to their respective copyright holders. Videos streamed via YouTube Data API v3 and Cloudinary.',
                  })
                }
                className="hover:underline text-left"
              >
                Copyright
              </button>
              <button
                onClick={() =>
                  setInfoModalData({
                    title: 'Contact Us',
                    content:
                      'Contact the administrator:\nName: Chetan Bhatt\nEmail: chetan_bhatt_01@gmail.com\n\nFor support and technical inquiries, reach out through the in-app Help & Feedback dialog.',
                  })
                }
                className="hover:underline text-left"
              >
                Contact us
              </button>
              <button
                onClick={() =>
                  setInfoModalData({
                    title: 'Creators & Developers',
                    content:
                      'Features for creators:\n• AI Magic Title & Description Studio\n• Multi-language Hinglish, Hindi, and English options\n• Cloudinary direct upload & automatic duration detection\n• Google Gemini API Copilot interaction',
                  })
                }
                className="hover:underline text-left"
              >
                Creators
              </button>
              <button
                onClick={() =>
                  setInfoModalData({
                    title: 'Terms of Service',
                    content:
                      'By using YouTube Clone, you agree to respect community guidelines, avoid uploading harmful content, and enjoy seamless multimedia entertainment.',
                  })
                }
                className="hover:underline text-left"
              >
                Terms
              </button>
              <button
                onClick={() =>
                  setInfoModalData({
                    title: 'Privacy Policy',
                    content:
                      'Your privacy is strictly safeguarded. Video watch history, liked videos, and preferences are stored locally in your browser and your authenticated session.',
                  })
                }
                className="hover:underline text-left"
              >
                Privacy
              </button>
            </div>
            <p className="pt-2 text-zinc-600 light:text-zinc-500 font-medium">© 2026 YouTube Clone LLC • Chetan Bhatt</p>
          </div>
        </div>
      </aside>
    </>
  );
};
