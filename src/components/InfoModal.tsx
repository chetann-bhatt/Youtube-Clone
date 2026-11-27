import React from 'react';
import { X, Info } from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';

export const InfoModal: React.FC = () => {
  const { infoModalData, setInfoModalData } = useYouTube();

  if (!infoModalData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-[#212121] light:bg-white text-zinc-100 light:text-zinc-900 rounded-3xl shadow-2xl border border-zinc-700/60 light:border-zinc-200 overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 light:border-zinc-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-600/20 flex items-center justify-center text-red-500">
              <Info className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold">{infoModalData.title}</h2>
          </div>
          <button
            onClick={() => setInfoModalData(null)}
            className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-400 hover:text-white light:hover:text-black transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-xs sm:text-sm text-zinc-300 light:text-zinc-700 whitespace-pre-line leading-relaxed">
          {infoModalData.content}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-800 light:border-zinc-200 flex justify-end bg-zinc-900/40 light:bg-zinc-50">
          <button
            onClick={() => setInfoModalData(null)}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
