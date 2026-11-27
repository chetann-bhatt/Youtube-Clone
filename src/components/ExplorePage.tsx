import React, { useState, useMemo } from 'react';
import {
  Flame,
  Music2,
  Gamepad2,
  Newspaper,
  Trophy,
  Sparkles,
  TrendingUp,
  Radio,
  Play,
  Film,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { VideoCard } from './VideoCard';
import { Video } from '../types';

export const ExplorePage: React.FC = () => {
  const { currentView, allVideos, playVideo } = useYouTube();
  const [subTab, setSubTab] = useState('All');

  // Page metadata based on currentView
  const pageMeta = useMemo(() => {
    switch (currentView) {
      case 'trending':
        return {
          title: 'Trending',
          icon: Flame,
          color: 'from-orange-500 to-red-600',
          accent: 'text-orange-500',
          desc: 'See what the world is watching right now — updated in real-time',
          subTabs: ['All', 'Music', 'Gaming', 'Movies'],
        };
      case 'music':
        return {
          title: 'Music',
          icon: Music2,
          color: 'from-pink-500 to-rose-600',
          accent: 'text-rose-500',
          desc: 'Bollywood blockbusters, chart-toppers & fresh releases',
          subTabs: ['All', 'Bollywood', 'Pop', 'Chill & Lofi'],
        };
      case 'gaming':
        return {
          title: 'Gaming',
          icon: Gamepad2,
          color: 'from-blue-500 to-indigo-600',
          accent: 'text-blue-500',
          desc: 'Live tournaments, PMGC esports, BGMI clutches & game trailers',
          subTabs: ['All', 'PMGC / BGMI', 'Clutches', 'Trailers'],
        };
      case 'news':
        return {
          title: 'News',
          icon: Newspaper,
          color: 'from-emerald-500 to-teal-600',
          accent: 'text-emerald-500',
          desc: 'Breaking developments, tech innovations & space discoveries',
          subTabs: ['All', 'Tech News', 'Space & Science', 'World'],
        };
      case 'sports':
        return {
          title: 'Sports',
          icon: Trophy,
          color: 'from-amber-500 to-yellow-600',
          accent: 'text-amber-500',
          desc: 'Global championships, clutch match highlights & high-intensity duels',
          subTabs: ['All', 'Tournaments', 'Highlights', 'Esports'],
        };
      default:
        return {
          title: 'Explore',
          icon: Sparkles,
          color: 'from-red-600 to-purple-600',
          accent: 'text-red-500',
          desc: 'Discover trending content across YouTube',
          subTabs: ['All'],
        };
    }
  }, [currentView]);

  const Icon = pageMeta.icon;

  // Filter videos according to currentView and subTab
  const filteredVideos = useMemo(() => {
    let result = [...allVideos];

    // 1. Primary Filter by View
    if (currentView === 'trending') {
      result.sort((a, b) => b.views - a.views);
    } else if (currentView === 'music') {
      result = result.filter(v => {
        const t = v.title.toLowerCase();
        const cat = v.category.toLowerCase();
        const d = v.description.toLowerCase();
        return (
          cat === 'music' ||
          t.includes('song') ||
          t.includes('music') ||
          t.includes('audio') ||
          t.includes('track') ||
          t.includes('arijit') ||
          t.includes('king') ||
          t.includes('dance') ||
          d.includes('singer')
        );
      });
    } else if (currentView === 'gaming') {
      result = result.filter(v => {
        const t = v.title.toLowerCase();
        const cat = v.category.toLowerCase();
        return (
          cat === 'gaming' ||
          t.includes('game') ||
          t.includes('gaming') ||
          t.includes('pmgc') ||
          t.includes('pubg') ||
          t.includes('bgmi') ||
          t.includes('snax') ||
          t.includes('clutch') ||
          t.includes('unreal')
        );
      });
    } else if (currentView === 'news') {
      result = result.filter(v => {
        const t = v.title.toLowerCase();
        const cat = v.category.toLowerCase();
        return (
          cat === 'news' ||
          cat === 'science' ||
          t.includes('news') ||
          t.includes('today') ||
          t.includes('update') ||
          t.includes('nasa') ||
          t.includes('telescope')
        );
      });
    } else if (currentView === 'sports') {
      result = result.filter(v => {
        const t = v.title.toLowerCase();
        const cat = v.category.toLowerCase();
        return (
          cat === 'sports' ||
          t.includes('sport') ||
          t.includes('match') ||
          t.includes('tournament') ||
          t.includes('pmgc') ||
          t.includes('championship') ||
          t.includes('cup')
        );
      });
    }

    // 2. Sub-tab filter if user selected a sub-tab
    if (subTab !== 'All') {
      const s = subTab.toLowerCase();
      const subMatches = result.filter(v => {
        const t = v.title.toLowerCase();
        const d = v.description.toLowerCase();
        return t.includes(s) || d.includes(s) || v.tags?.some(tag => tag.toLowerCase().includes(s));
      });
      if (subMatches.length > 0) {
        return subMatches;
      }
    }

    // Fallback if strict filter yields 0 videos: show top trending from allVideos
    return result.length > 0 ? result : allVideos.slice(0, 12);
  }, [allVideos, currentView, subTab]);

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] pb-16">
      {/* Banner Header */}
      <div className="px-4 sm:px-6 md:px-8 pt-6 pb-5 border-b border-zinc-800 light:border-zinc-200 bg-gradient-to-b from-zinc-900/60 to-transparent light:from-zinc-100/60">
        <div className="max-w-[2200px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${pageMeta.color} flex items-center justify-center shadow-lg shadow-red-600/10`}>
              <Icon className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white light:text-zinc-900">
                  {pageMeta.title}
                </h1>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/30">
                  Explore
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-400 light:text-zinc-600 mt-1">
                {pageMeta.desc}
              </p>
            </div>
          </div>

          {/* Sub-Tabs Pills */}
          {pageMeta.subTabs.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {pageMeta.subTabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setSubTab(tab)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    subTab === tab
                      ? 'bg-white light:bg-zinc-900 text-black light:text-white font-bold shadow-md'
                      : 'bg-zinc-800/80 light:bg-zinc-200 text-zinc-300 light:text-zinc-700 hover:bg-zinc-700 light:hover:bg-zinc-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Videos Section */}
      <div className="p-4 sm:p-6 md:p-8 max-w-[2200px] mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-zinc-400 light:text-zinc-500 uppercase tracking-wider">
            {currentView === 'trending' ? '🔥 Top Trending Videos' : `Popular in ${pageMeta.title}`}
          </h2>
          <span className="text-xs text-zinc-500">
            {filteredVideos.length} video{filteredVideos.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8">
          {filteredVideos.map((video, index) => (
            <div key={video.id} className="relative group">
              {/* Optional rank number badge for Trending */}
              {currentView === 'trending' && index < 10 && (
                <div className="absolute -top-2.5 -left-2.5 z-20 w-7 h-7 rounded-full bg-red-600 text-white text-xs font-extrabold flex items-center justify-center shadow-lg border-2 border-[#0f0f0f] light:border-white">
                  #{index + 1}
                </div>
              )}
              <VideoCard video={video} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
