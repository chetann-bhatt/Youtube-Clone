import React from 'react';
import { Home, PlaySquare, Plus, ListVideo, User } from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { ViewMode } from '../types';

export const MobileBottomNav: React.FC = () => {
  const { currentView, goToView, goToShorts, setUploadModalOpen } = useYouTube();

  const isHome = currentView === 'home';
  const isShorts = currentView === 'shorts';
  const isSubscriptions = currentView === 'subscriptions';
  const isYou = currentView === 'library' || currentView === 'my-videos';

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0f0f0f]/95 light:bg-white/95 backdrop-blur-xl border-t border-zinc-800/80 light:border-zinc-200 px-2 py-1 flex items-center justify-around shadow-2xl safe-area-pb"
    >
      {/* Home */}
      <button
        onClick={() => goToView('home')}
        className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
          isHome ? 'text-red-500 font-semibold' : 'text-zinc-400 light:text-zinc-600 hover:text-white'
        }`}
      >
        <Home className={`w-5 h-5 ${isHome ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight">Home</span>
      </button>

      {/* Shorts */}
      <button
        onClick={() => goToShorts(0)}
        className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
          isShorts ? 'text-red-500 font-semibold' : 'text-zinc-400 light:text-zinc-600 hover:text-white'
        }`}
      >
        <PlaySquare className={`w-5 h-5 ${isShorts ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight">Shorts</span>
      </button>

      {/* AI Create / Upload (+) Button */}
      <button
        onClick={() => setUploadModalOpen(true)}
        className="flex flex-col items-center justify-center group relative -top-2"
        title="Create or AI Upload"
      >
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-red-600 via-rose-500 to-indigo-600 p-[2px] shadow-lg shadow-red-500/30 group-active:scale-95 transition-transform">
          <div className="w-full h-full bg-[#121212] light:bg-white rounded-full flex items-center justify-center">
            <Plus className="w-6 h-6 text-white light:text-zinc-900 group-hover:rotate-90 transition-transform duration-300" />
          </div>
        </div>
        <span className="text-[9px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-indigo-400 tracking-tight">
          Create
        </span>
      </button>

      {/* Subscriptions */}
      <button
        onClick={() => goToView('subscriptions')}
        className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
          isSubscriptions ? 'text-red-500 font-semibold' : 'text-zinc-400 light:text-zinc-600 hover:text-white'
        }`}
      >
        <ListVideo className={`w-5 h-5 ${isSubscriptions ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px] mt-0.5 tracking-tight">Subscriptions</span>
      </button>

      {/* You / Profile */}
      <button
        onClick={() => goToView('library')}
        className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
          isYou ? 'text-red-500 font-semibold' : 'text-zinc-400 light:text-zinc-600 hover:text-white'
        }`}
      >
        <div className={`w-5 h-5 rounded-full overflow-hidden ring-1 ${isYou ? 'ring-red-500 ring-2' : 'ring-zinc-600'}`}>
          <img
            src="/avatar.jpg"
            alt="You"
            className="w-full h-full object-cover"
            onError={e => {
              (e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80';
            }}
          />
        </div>
        <span className="text-[10px] mt-0.5 tracking-tight">You</span>
      </button>
    </nav>
  );
};
