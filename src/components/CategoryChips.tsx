import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Shuffle, Zap } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { useYouTube } from '../context/YouTubeContext';

const AI_MODES = [
  { label: '✨ AI 5m Learn', value: 'React' },
  { label: '🧠 AI Deep Dives', value: 'Artificial Intelligence' },
  { label: '🌿 Relax & Flow', value: 'Music' },
  { label: '🚀 Future Tech', value: 'Gadgets' },
];

export const CategoryChips: React.FC = () => {
  const { selectedCategory, setSelectedCategory, allVideos, playVideo } = useYouTube();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const offset = direction === 'left' ? -250 : 250;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(checkScroll, 300);
    }
  };

  const handleSurpriseMe = () => {
    if (allVideos.length > 0) {
      const randomIndex = Math.floor(Math.random() * allVideos.length);
      playVideo(allVideos[randomIndex]);
    }
  };

  return (
    <div className="sticky top-14 z-30 bg-[#0f0f0f]/95 light:bg-white/95 backdrop-blur-md border-b border-zinc-800/40 light:border-zinc-200 shadow-sm">
      <div className="relative flex items-center px-2 sm:px-4 py-2.5 max-w-[2200px] mx-auto">
        {/* Left Scroll Arrow */}
        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 hidden sm:flex items-center bg-gradient-to-r from-[#0f0f0f] via-[#0f0f0f]/90 to-transparent light:from-white light:via-white/90 pl-2 pr-6 z-10">
            <button
              onClick={() => handleScroll('left')}
              className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-colors text-white light:text-zinc-800"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Chips Container */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth w-full"
        >
          {/* AI Surprise Me Pill */}
          <button
            onClick={handleSurpriseMe}
            className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white shadow-md shadow-purple-600/20 active:scale-95 flex-shrink-0"
            title="Let AI pick an amazing video for you"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>AI Surprise Pick</span>
          </button>

          {/* AI Modes */}
          {AI_MODES.map(mode => {
            const isSelected = selectedCategory === mode.value;
            return (
              <button
                key={mode.label}
                onClick={() => setSelectedCategory(mode.value)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex-shrink-0 cursor-pointer border ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-purple-300 border-purple-500/50 shadow-sm'
                    : 'bg-zinc-900/80 hover:bg-zinc-800 border-zinc-800 text-zinc-300 light:bg-zinc-100 light:text-zinc-800 light:border-zinc-300'
                }`}
              >
                {mode.label}
              </button>
            );
          })}

          <div className="w-[1px] h-6 bg-zinc-800 light:bg-zinc-300 flex-shrink-0 mx-1" />

          {/* Standard Categories */}
          {CATEGORIES.map(category => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-white text-zinc-900 light:bg-zinc-900 light:text-white font-semibold shadow-sm'
                    : 'bg-zinc-800/80 hover:bg-zinc-700/80 light:bg-zinc-100 light:hover:bg-zinc-200 text-zinc-200 light:text-zinc-800'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Right Scroll Arrow */}
        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 hidden sm:flex items-center bg-gradient-to-l from-[#0f0f0f] via-[#0f0f0f]/90 to-transparent light:from-white light:via-white/90 pr-2 pl-6 z-10">
            <button
              onClick={() => handleScroll('right')}
              className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-colors text-white light:text-zinc-800"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
