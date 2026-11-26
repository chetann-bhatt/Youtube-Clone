import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { useYouTube } from '../context/YouTubeContext';

export const CategoryChips: React.FC = () => {
  const { selectedCategory, setSelectedCategory } = useYouTube();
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

  return (
    <div className="relative sticky top-14 z-30 flex items-center bg-[#0f0f0f] light:bg-white px-4 py-3 border-b border-zinc-800/20 light:border-zinc-200">
      {/* Left Scroll Arrow */}
      {canScrollLeft && (
        <div className="absolute left-0 top-0 bottom-0 flex items-center bg-gradient-to-r from-[#0f0f0f] via-[#0f0f0f]/90 to-transparent light:from-white light:via-white/90 pl-2 pr-6 z-10">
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
        className="flex items-center gap-2.5 overflow-x-auto no-scrollbar scroll-smooth"
      >
        {CATEGORIES.map(category => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 cursor-pointer ${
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
        <div className="absolute right-0 top-0 bottom-0 flex items-center bg-gradient-to-l from-[#0f0f0f] via-[#0f0f0f]/90 to-transparent light:from-white light:via-white/90 pr-2 pl-6 z-10">
          <button
            onClick={() => handleScroll('right')}
            className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-200 transition-colors text-white light:text-zinc-800"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
