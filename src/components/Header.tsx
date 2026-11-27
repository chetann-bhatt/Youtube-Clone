import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Menu,
  Mic,
  Moon,
  Plus,
  Search,
  Sun,
  User,
  Video as VideoIcon,
  X,
  Radio,
  Settings,
  HelpCircle,
  ExternalLink,
  CheckCircle,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { NOTIFICATIONS, SEARCH_SUGGESTIONS } from '../data/mockData';
import { useYouTube } from '../context/YouTubeContext';

export const Header: React.FC = () => {
  const {
    theme,
    toggleTheme,
    setSidebarOpen,
    goToSearch,
    goToView,
    setUploadModalOpen,
    setVoiceSearchOpen,
    setSettingsModalOpen,
    playVideo,
    allVideos,
  } = useYouTube();

  const [inputQuery, setInputQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState(NOTIFICATIONS);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  // Focus mobile input on open
  useEffect(() => {
    if (mobileSearchOpen && mobileInputRef.current) {
      mobileInputRef.current.focus();
    }
  }, [mobileSearchOpen]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (inputQuery.trim()) {
      setShowSuggestions(false);
      setMobileSearchOpen(false);
      goToSearch(inputQuery.trim());
    }
  };

  const handleSelectSuggestion = (sug: string) => {
    setInputQuery(sug);
    setShowSuggestions(false);
    setMobileSearchOpen(false);
    goToSearch(sug);
  };

  const filteredSuggestions = SEARCH_SUGGESTIONS.filter(item =>
    item.toLowerCase().includes(inputQuery.toLowerCase())
  );

  const unreadCount = notificationsList.filter(n => n.unread).length;

  const markAllRead = () => {
    setNotificationsList(prev => prev.map(n => ({ ...n, unread: false })));
  };

  // If in Mobile Search Mode: Full-width responsive header
  if (mobileSearchOpen) {
    return (
      <header className="sticky top-0 z-50 flex items-center px-2 sm:px-3 h-14 bg-[#0f0f0f] light:bg-white text-white light:text-zinc-900 border-b border-zinc-800/80 light:border-zinc-200">
        <button
          onClick={() => {
            setMobileSearchOpen(false);
            setShowSuggestions(false);
          }}
          className="p-2 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-300 light:text-zinc-700"
          title="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center mx-2 bg-[#121212] light:bg-zinc-100 rounded-full border border-zinc-700 light:border-zinc-300 overflow-hidden px-3 py-1.5 focus-within:border-blue-500">
          <input
            ref={mobileInputRef}
            type="text"
            value={inputQuery}
            onChange={e => {
              setInputQuery(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder="Search YouTube..."
            className="w-full bg-transparent text-sm text-white light:text-zinc-900 focus:outline-none"
          />
          {inputQuery && (
            <button
              type="button"
              onClick={() => setInputQuery('')}
              className="p-1 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button type="submit" className="ml-1 text-zinc-400 hover:text-white">
            <Search className="w-4 h-4" />
          </button>
        </form>

        <button
          onClick={() => setVoiceSearchOpen(true)}
          className="p-2 rounded-full bg-zinc-800 light:bg-zinc-100 hover:bg-zinc-700 text-zinc-200 light:text-zinc-700"
        >
          <Mic className="w-4 h-4" />
        </button>

        {/* Mobile Suggestions overlay */}
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="absolute top-14 left-0 right-0 bg-[#1e1e1e] light:bg-white border-b border-zinc-700 light:border-zinc-200 shadow-2xl py-2 z-50">
            {filteredSuggestions.slice(0, 8).map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectSuggestion(suggestion)}
                className="w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-zinc-800 light:hover:bg-zinc-100 text-sm text-zinc-200 light:text-zinc-800"
              >
                <Search className="w-4 h-4 text-zinc-400" />
                <span className="truncate">{suggestion}</span>
              </button>
            ))}
          </div>
        )}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-2 sm:px-4 md:px-5 h-14 bg-[#0f0f0f] light:bg-white text-white light:text-zinc-900 border-b border-zinc-800/80 light:border-zinc-200">
      {/* Left: Hamburger & Logo */}
      <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
        <button
          onClick={() => setSidebarOpen(prev => !prev)}
          className="p-2 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-colors focus:outline-none"
          title="Guide"
        >
          <Menu className="w-5 h-5 text-zinc-300 light:text-zinc-700" />
        </button>

        <button
          onClick={() => {
            setInputQuery('');
            goToView('home');
          }}
          className="flex items-center gap-1 group focus:outline-none"
        >
          <div className="relative flex items-center">
            {/* YouTube Red Icon */}
            <div className="w-7 h-5 bg-[#ff0000] rounded-lg flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px] border-l-white ml-0.5" />
            </div>
            <span className="ml-1.5 font-bold text-base sm:text-lg md:text-xl tracking-tighter text-white light:text-zinc-900">
              YouTube
            </span>
            <span className="text-[10px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-rose-300 to-amber-300 uppercase ml-1 relative -top-2 tracking-wider">
              BHATT
            </span>
          </div>
        </button>
      </div>

      {/* Middle: Desktop Search bar & Voice search */}
      <div className="hidden sm:flex flex-1 max-w-[640px] mx-2 md:mx-6 items-center justify-center">
        <div ref={searchContainerRef} className="relative w-full max-w-[540px] flex items-center">
          <form
            onSubmit={handleSearchSubmit}
            className={`flex w-full items-center rounded-full border border-zinc-700 light:border-zinc-300 bg-[#121212] light:bg-white focus-within:border-indigo-500 overflow-hidden shadow-inner ${
              showSuggestions && filteredSuggestions.length > 0 ? 'rounded-b-none' : ''
            }`}
          >
            <div className="pl-4 hidden md:flex items-center pointer-events-none text-zinc-400">
              <Search className="w-4 h-4 opacity-50" />
            </div>
            <input
              type="text"
              value={inputQuery}
              onChange={e => {
                setInputQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Search or ask anything..."
              className="w-full bg-transparent px-3 py-2 text-sm text-white light:text-zinc-900 placeholder-zinc-400 light:placeholder-zinc-500 focus:outline-none"
            />
            {inputQuery && (
              <button
                type="button"
                onClick={() => {
                  setInputQuery('');
                  setShowSuggestions(false);
                }}
                className="p-1.5 text-zinc-400 hover:text-white light:hover:text-zinc-900"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="bg-zinc-800 light:bg-zinc-100 hover:bg-zinc-700 light:hover:bg-zinc-200 px-4 md:px-5 py-2 border-l border-zinc-700 light:border-zinc-300 flex items-center justify-center text-zinc-300 light:text-zinc-600 transition-colors"
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Autocomplete Dropdown */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-[#212121] light:bg-white border border-zinc-700 light:border-zinc-300 rounded-b-2xl shadow-2xl py-2 z-50">
              {filteredSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSuggestion(suggestion)}
                  className="w-full px-4 py-2 flex items-center gap-3 text-left hover:bg-zinc-700/60 light:hover:bg-zinc-100 text-sm text-zinc-200 light:text-zinc-800"
                >
                  <Search className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                  <span className="truncate">{suggestion}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Voice Search Mic Button */}
        <button
          onClick={() => setVoiceSearchOpen(true)}
          className="ml-2 md:ml-3 p-2.5 rounded-full bg-zinc-800 light:bg-zinc-100 hover:bg-zinc-700 light:hover:bg-zinc-200 transition-colors text-zinc-200 light:text-zinc-700 flex-shrink-0"
          title="Search with your voice"
        >
          <Mic className="w-4 h-4" />
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Mobile Search Icon button (< sm) */}
        <button
          onClick={() => setMobileSearchOpen(true)}
          className="sm:hidden p-2 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-colors text-zinc-300 light:text-zinc-700"
          title="Search"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Mobile Voice Mic (< sm) */}
        <button
          onClick={() => setVoiceSearchOpen(true)}
          className="sm:hidden p-2 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-colors text-zinc-300 light:text-zinc-700"
          title="Voice Search"
        >
          <Mic className="w-5 h-5" />
        </button>

        {/* Create / Upload Video with AI styling */}
        <button
          onClick={() => setUploadModalOpen(true)}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-red-600/20 via-purple-600/20 to-indigo-600/20 hover:from-red-600/30 hover:to-indigo-600/30 border border-indigo-500/30 text-sm font-medium text-zinc-200 light:text-zinc-800 transition-all shadow-sm"
          title="Create or AI Upload"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span className="hidden md:inline font-semibold">Create</span>
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-colors text-zinc-300 light:text-zinc-700"
          title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-zinc-700" />}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setShowNotifications(prev => !prev)}
            className="relative p-2 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-colors text-zinc-300 light:text-zinc-700"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-[10px] font-bold text-white rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 md:w-96 bg-[#212121] light:bg-white border border-zinc-700 light:border-zinc-200 rounded-2xl shadow-2xl py-2 z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 light:border-zinc-100">
                <span className="font-semibold text-sm">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-zinc-800/50 light:divide-zinc-100">
                {notificationsList.map(item => (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (item.videoId) {
                        const v = allVideos.find(vid => vid.id === item.videoId);
                        if (v) playVideo(v);
                      }
                      setShowNotifications(false);
                    }}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-zinc-800/60 light:hover:bg-zinc-50 cursor-pointer transition-colors ${
                      item.unread ? 'bg-zinc-800/30 light:bg-blue-50/40' : ''
                    }`}
                  >
                    <img
                      src={item.avatar}
                      alt={item.channelName}
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-zinc-200 light:text-zinc-800 font-medium line-clamp-2">
                        <span className="font-bold text-white light:text-black">{item.channelName}</span>{' '}
                        {item.text}
                      </p>
                      <span className="text-[10px] text-zinc-500 mt-0.5 block">{item.time}</span>
                    </div>
                    {item.thumbnail && (
                      <img
                        src={item.thumbnail}
                        alt="thumb"
                        className="w-12 h-7 rounded object-cover flex-shrink-0"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar with dropdown */}
        <div ref={userMenuRef} className="relative ml-1">
          <button
            onClick={() => setShowUserMenu(prev => !prev)}
            className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-red-500/50 hover:ring-red-500 focus:outline-none transition-all flex items-center justify-center"
            title="Account"
          >
            <img
              src="/avatar.jpg"
              alt="Chetan Bhatt"
              className="w-full h-full object-cover"
              onError={e => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80';
              }}
            />
          </button>

          {/* User Menu Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-72 bg-[#212121] light:bg-white border border-zinc-700 light:border-zinc-200 rounded-2xl shadow-2xl py-2 z-50">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800 light:border-zinc-100">
                <img
                  src="/avatar.jpg"
                  alt="Profile"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-red-500"
                />
                <div className="truncate">
                  <p className="font-semibold text-sm">Chetan Bhatt</p>
                  <p className="text-xs text-zinc-400 light:text-zinc-500 truncate">@chetanbhatt</p>
                  <p className="text-xs text-zinc-400 light:text-zinc-500 mt-0.5">chetan_bhatt_01@gmail.com</p>
                </div>
              </div>

              <div className="py-1 border-b border-zinc-800 light:border-zinc-100 text-sm">
                <button
                  onClick={() => {
                    goToView('library');
                    setShowUserMenu(false);
                  }}
                  className="w-full px-4 py-2 flex items-center gap-3 hover:bg-zinc-800 light:hover:bg-zinc-100 text-left"
                >
                  <User className="w-4 h-4 text-zinc-400" />
                  <span>Your channel</span>
                </button>
                <button
                  onClick={() => {
                    goToView('my-videos');
                    setShowUserMenu(false);
                  }}
                  className="w-full px-4 py-2 flex items-center gap-3 hover:bg-zinc-800 light:hover:bg-zinc-100 text-left text-red-400 font-semibold"
                >
                  <VideoIcon className="w-4 h-4 text-red-500" />
                  <span>My Videos Studio</span>
                </button>
                <button
                  onClick={() => {
                    setUploadModalOpen(true);
                    setShowUserMenu(false);
                  }}
                  className="w-full px-4 py-2 flex items-center gap-3 hover:bg-zinc-800 light:hover:bg-zinc-100 text-left"
                >
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>AI Magic Upload</span>
                </button>
              </div>

              <div className="py-1 text-sm">
                <button
                  onClick={toggleTheme}
                  className="w-full px-4 py-2 flex items-center justify-between hover:bg-zinc-800 light:hover:bg-zinc-100"
                >
                  <span className="flex items-center gap-3">
                    {theme === 'dark' ? <Moon className="w-4 h-4 text-zinc-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                    <span>Appearance</span>
                  </span>
                  <span className="text-xs text-zinc-400 capitalize">{theme}</span>
                </button>
                <button
                  onClick={() => {
                    setSettingsModalOpen(true);
                    setShowUserMenu(false);
                  }}
                  className="w-full px-4 py-2 flex items-center gap-3 hover:bg-zinc-800 light:hover:bg-zinc-100 text-left"
                >
                  <Settings className="w-4 h-4 text-zinc-400" />
                  <span>Settings</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
