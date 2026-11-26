import React from 'react';
import { Mic, X, Sparkles } from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';

export const VoiceSearchModal: React.FC = () => {
  const { voiceSearchOpen, setVoiceSearchOpen, goToSearch } = useYouTube();

  if (!voiceSearchOpen) return null;

  const sampleQueries = [
    'React in 100 Seconds',
    'M4 Max MacBook Pro',
    'lofi hip hop radio',
    'Unreal Engine 5.5 Games',
    'James Webb Space Telescope',
    'Never Gonna Give You Up',
  ];

  const handleVoiceCommand = (query: string) => {
    setVoiceSearchOpen(false);
    goToSearch(query);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="relative w-full max-w-md bg-[#212121] light:bg-white text-zinc-100 light:text-zinc-900 rounded-3xl shadow-2xl border border-zinc-700 light:border-zinc-200 p-8 flex flex-col items-center text-center">
        {/* Close Button */}
        <button
          onClick={() => setVoiceSearchOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold mb-2">Search with your voice</h3>
        <p className="text-xs text-zinc-400 mb-8">
          Listening... Speak now or click a simulated prompt below
        </p>

        {/* Animated Mic Waveform */}
        <div className="relative mb-8">
          <div className="absolute inset-0 rounded-full bg-red-600/30 animate-ping" />
          <div className="relative w-24 h-24 rounded-full bg-red-600 flex items-center justify-center shadow-xl shadow-red-600/40">
            <Mic className="w-10 h-10 text-white animate-pulse" />
          </div>
        </div>

        {/* Audio Visualizer Bars */}
        <div className="flex items-center gap-1.5 h-8 mb-8">
          {[40, 70, 100, 60, 90, 45, 80, 50, 95, 30].map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className="w-1.5 bg-red-500 rounded-full animate-bounce"
            />
          ))}
        </div>

        {/* Quick Voice Prompts */}
        <div className="w-full">
          <p className="text-xs font-semibold text-zinc-400 mb-2 flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Try saying:</span>
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {sampleQueries.map(q => (
              <button
                key={q}
                onClick={() => handleVoiceCommand(q)}
                className="px-3 py-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 light:bg-zinc-100 light:hover:bg-zinc-200 light:text-zinc-800 transition-colors"
              >
                "{q}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
