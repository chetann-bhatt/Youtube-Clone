import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Share2,
  X,
  Code,
  Mail,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';

export const ShareModal: React.FC = () => {
  const { shareModalOpen, setShareModalOpen, shareTargetVideo } = useYouTube();
  const [copied, setCopied] = useState(false);
  const [startAt, setStartAt] = useState(false);

  if (!shareModalOpen || !shareTargetVideo) return null;

  const videoUrl = `https://youtu.be/${shareTargetVideo.youtubeId}${startAt ? '?t=0' : ''}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(videoUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const socialLinks = [
    {
      name: 'WhatsApp',
      icon: '💬',
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareTargetVideo.title + ' ' + videoUrl)}`,
    },
    {
      name: 'X (Twitter)',
      icon: '𝕏',
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTargetVideo.title)}&url=${encodeURIComponent(videoUrl)}`,
    },
    {
      name: 'Facebook',
      icon: '📘',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(videoUrl)}`,
    },
    {
      name: 'Reddit',
      icon: '🤖',
      url: `https://reddit.com/submit?url=${encodeURIComponent(videoUrl)}&title=${encodeURIComponent(shareTargetVideo.title)}`,
    },
    {
      name: 'Email',
      icon: '✉️',
      url: `mailto:?subject=${encodeURIComponent(shareTargetVideo.title)}&body=${encodeURIComponent(videoUrl)}`,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg bg-[#212121] light:bg-white text-zinc-100 light:text-zinc-900 rounded-3xl shadow-2xl border border-zinc-700 light:border-zinc-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 light:border-zinc-200">
          <h2 className="text-base font-bold">Share</h2>
          <button
            onClick={() => setShareModalOpen(false)}
            className="p-1 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Social Share Icons Bar */}
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-2">
            {socialLinks.map(soc => (
              <a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center gap-2 group flex-shrink-0"
              >
                <div className="w-12 h-12 rounded-full bg-zinc-800 light:bg-zinc-100 group-hover:scale-110 flex items-center justify-center text-xl transition-transform border border-zinc-700 light:border-zinc-300">
                  {soc.icon}
                </div>
                <span className="text-[11px] text-zinc-400 light:text-zinc-600 font-medium">
                  {soc.name}
                </span>
              </a>
            ))}
          </div>

          {/* Copy Link Input */}
          <div>
            <div className="flex items-center bg-zinc-900 light:bg-zinc-100 border border-zinc-700 light:border-zinc-300 rounded-2xl overflow-hidden p-1.5 pl-4">
              <input
                type="text"
                readOnly
                value={videoUrl}
                className="w-full bg-transparent text-sm text-zinc-200 light:text-zinc-800 focus:outline-none"
              />
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0 ${
                  copied
                    ? 'bg-green-600 text-white'
                    : 'bg-blue-600 hover:bg-blue-500 text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Checkbox: Start at timestamp */}
            <div className="flex items-center gap-2 mt-4 text-xs text-zinc-300 light:text-zinc-700">
              <input
                type="checkbox"
                id="startAt"
                checked={startAt}
                onChange={e => setStartAt(e.target.checked)}
                className="rounded border-zinc-700 bg-zinc-800 text-blue-600 focus:ring-0"
              />
              <label htmlFor="startAt" className="cursor-pointer">
                Start at 0:00
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
