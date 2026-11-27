import React, { useState } from 'react';
import {
  X,
  Moon,
  Sun,
  Monitor,
  User,
  Trash2,
  Check,
  ShieldCheck,
  Sparkles,
  Key,
  Volume2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';

export const SettingsModal: React.FC = () => {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    theme,
    toggleTheme,
    userProfile,
    clearHistory,
    historyIds,
    youtubeApiKey,
    setYoutubeApiKeyModalOpen,
  } = useYouTube();

  const [historyClearedToast, setHistoryClearedToast] = useState(false);
  const [autoplayNext, setAutoplayNext] = useState(true);
  const [ambientMode, setAmbientMode] = useState(true);

  if (!settingsModalOpen) return null;

  const handleClearHistory = () => {
    clearHistory();
    setHistoryClearedToast(true);
    setTimeout(() => setHistoryClearedToast(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-xl bg-[#212121] light:bg-white text-zinc-100 light:text-zinc-900 rounded-3xl shadow-2xl border border-zinc-700/60 light:border-zinc-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 light:border-zinc-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-600/20 flex items-center justify-center text-red-500">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Settings</h2>
              <p className="text-xs text-zinc-400 light:text-zinc-500">Manage appearance, account & playback</p>
            </div>
          </div>
          <button
            onClick={() => setSettingsModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-400 hover:text-white light:hover:text-black transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Section 1: Appearance & Theme */}
          <div>
            <h3 className="text-xs font-bold text-zinc-400 light:text-zinc-500 uppercase tracking-wider mb-3">
              Appearance (Theme)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {/* Dark Mode Card */}
              <button
                type="button"
                onClick={() => {
                  if (theme !== 'dark') toggleTheme();
                }}
                className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between h-28 ${
                  theme === 'dark'
                    ? 'bg-[#181818] border-red-500 ring-2 ring-red-500/30'
                    : 'bg-zinc-800/40 light:bg-zinc-50 border-zinc-700/60 light:border-zinc-200 hover:border-zinc-500'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="w-8 h-8 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-200">
                    <Moon className="w-4 h-4" />
                  </div>
                  {theme === 'dark' && (
                    <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Check className="w-3 h-3" /> Active
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-bold text-sm text-white light:text-zinc-900">Dark theme</p>
                  <p className="text-[11px] text-zinc-400">Deep blacks & high contrast</p>
                </div>
              </button>

              {/* Light Mode Card */}
              <button
                type="button"
                onClick={() => {
                  if (theme !== 'light') toggleTheme();
                }}
                className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between h-28 ${
                  theme === 'light'
                    ? 'bg-zinc-100 border-red-500 ring-2 ring-red-500/30'
                    : 'bg-zinc-800/40 light:bg-zinc-50 border-zinc-700/60 light:border-zinc-200 hover:border-zinc-500'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500">
                    <Sun className="w-4 h-4" />
                  </div>
                  {theme === 'light' && (
                    <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Check className="w-3 h-3" /> Active
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-bold text-sm text-white light:text-zinc-900">Light theme</p>
                  <p className="text-[11px] text-zinc-400 light:text-zinc-600">Clean white & crisp text</p>
                </div>
              </button>
            </div>
          </div>

          {/* Section 2: Account Profile */}
          <div className="pt-2 border-t border-zinc-800 light:border-zinc-200">
            <h3 className="text-xs font-bold text-zinc-400 light:text-zinc-500 uppercase tracking-wider mb-3">
              Account
            </h3>
            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-zinc-800/40 light:bg-zinc-100 border border-zinc-700/40 light:border-zinc-200">
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-zinc-700 light:ring-zinc-300"
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate text-white light:text-zinc-900">{userProfile.name}</p>
                <p className="text-xs text-zinc-400 light:text-zinc-600 truncate">{userProfile.email}</p>
                <p className="text-[11px] text-indigo-400 font-medium mt-0.5">{userProfile.handle}</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Verified
              </span>
            </div>
          </div>

          {/* Section 3: Playback & Experience */}
          <div className="pt-2 border-t border-zinc-800 light:border-zinc-200 space-y-3">
            <h3 className="text-xs font-bold text-zinc-400 light:text-zinc-500 uppercase tracking-wider">
              Playback & Video Experience
            </h3>

            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 light:bg-zinc-50 border border-zinc-800 light:border-zinc-200">
              <div className="flex items-center gap-3">
                <Play className="w-4 h-4 text-zinc-400" />
                <div>
                  <p className="text-sm font-semibold">Autoplay next video</p>
                  <p className="text-xs text-zinc-400 light:text-zinc-500">Automatically play next recommended video</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAutoplayNext(prev => !prev)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  autoplayNext ? 'bg-red-600' : 'bg-zinc-700 light:bg-zinc-300'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                    autoplayNext ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 light:bg-zinc-50 border border-zinc-800 light:border-zinc-200">
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <div>
                  <p className="text-sm font-semibold">Ambient Glow Mode</p>
                  <p className="text-xs text-zinc-400 light:text-zinc-500">Subtle background lighting behind player</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAmbientMode(prev => !prev)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  ambientMode ? 'bg-indigo-600' : 'bg-zinc-700 light:bg-zinc-300'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                    ambientMode ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Section 4: Privacy & History */}
          <div className="pt-2 border-t border-zinc-800 light:border-zinc-200 space-y-3">
            <h3 className="text-xs font-bold text-zinc-400 light:text-zinc-500 uppercase tracking-wider">
              Privacy & History
            </h3>

            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 light:bg-zinc-50 border border-zinc-800 light:border-zinc-200">
              <div>
                <p className="text-sm font-semibold">Watch History</p>
                <p className="text-xs text-zinc-400 light:text-zinc-500">
                  {historyIds.length} video{historyIds.length !== 1 ? 's' : ''} in your history
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearHistory}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-red-600 hover:text-white text-zinc-300 light:text-zinc-700 light:hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5 border border-zinc-700/60 light:border-zinc-300"
              >
                {historyClearedToast ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Cleared!</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear history</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Section 5: YouTube API Key */}
          <div className="pt-2 border-t border-zinc-800 light:border-zinc-200">
            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 light:bg-zinc-50 border border-zinc-800 light:border-zinc-200">
              <div className="flex items-center gap-3">
                <Key className="w-4 h-4 text-amber-400" />
                <div>
                  <p className="text-sm font-semibold">YouTube Data API</p>
                  <p className="text-xs text-zinc-400 light:text-zinc-500">
                    {youtubeApiKey ? 'Active & Live Connected' : 'Mock Fallback Mode'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSettingsModalOpen(false);
                  setYoutubeApiKeyModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold transition-colors text-zinc-200 light:text-zinc-800 border border-zinc-700 light:border-zinc-300"
              >
                Configure
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-zinc-800 light:border-zinc-200 flex justify-end bg-zinc-900/40 light:bg-zinc-50">
          <button
            onClick={() => setSettingsModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition-colors shadow-md"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
