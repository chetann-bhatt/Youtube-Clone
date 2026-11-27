import React, { useState } from 'react';
import {
  X,
  HelpCircle,
  Sparkles,
  Upload,
  Keyboard,
  MessageSquare,
  Send,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';

export const HelpModal: React.FC = () => {
  const { helpModalOpen, setHelpModalOpen, userProfile } = useYouTube();
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!helpModalOpen) return null;

  const faqs = [
    {
      q: 'How does Gemini AI Video Copilot work?',
      a: 'On any video watch page, the Gemini AI Copilot analyzes the title, domain, channel, and timeline chapters. You can click on any timestamp (e.g. 00:21) to instantly jump the video to that moment, or ask any question in Hinglish, Hindi, or English.',
    },
    {
      q: 'How do I upload my own videos?',
      a: 'Click the "Create" button in the top bar to open the upload studio. You can either select a local MP4 file to upload via Cloudinary, or paste any 11-character YouTube video ID. Use the AI Magic Ideas button for instant viral title and description generation!',
    },
    {
      q: 'How do I switch between Dark and Light mode?',
      a: 'Click the Sun/Moon icon in the top header, or open Settings from the sidebar/avatar menu to switch themes instantly.',
    },
  ];

  const keyboardShortcuts = [
    { key: 'Space / K', desc: 'Play / Pause video' },
    { key: 'F', desc: 'Toggle Fullscreen' },
    { key: 'M', desc: 'Mute / Unmute audio' },
    { key: 'J / L', desc: 'Seek 10s backward / forward' },
  ];

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    setTimeout(() => {
      setFeedbackSent(false);
      setFeedbackText('');
      setHelpModalOpen(false);
    }, 2000);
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
            <div className="w-8 h-8 rounded-xl bg-purple-600/20 flex items-center justify-center text-purple-400">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Help & Feedback</h2>
              <p className="text-xs text-zinc-400 light:text-zinc-500">Guides, shortcuts & support</p>
            </div>
          </div>
          <button
            onClick={() => setHelpModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-400 hover:text-white light:hover:text-black transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm">
          {/* FAQ Accordion */}
          <div>
            <h3 className="text-xs font-bold text-zinc-400 light:text-zinc-500 uppercase tracking-wider mb-3">
              Frequently Asked Questions
            </h3>
            <div className="space-y-2">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-800 light:border-zinc-200 overflow-hidden bg-zinc-800/30 light:bg-zinc-50"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full px-4 py-3 text-left font-semibold flex items-center justify-between text-white light:text-zinc-900"
                  >
                    <span>{faq.q}</span>
                    {openFaq === idx ? (
                      <ChevronUp className="w-4 h-4 text-zinc-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400" />
                    )}
                  </button>
                  {openFaq === idx && (
                    <div className="px-4 pb-3 pt-1 text-xs text-zinc-300 light:text-zinc-600 leading-relaxed border-t border-zinc-800/40 light:border-zinc-200">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Keyboard Shortcuts */}
          <div className="pt-2 border-t border-zinc-800 light:border-zinc-200">
            <h3 className="text-xs font-bold text-zinc-400 light:text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" />
              <span>Keyboard Shortcuts</span>
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {keyboardShortcuts.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-zinc-800/40 light:bg-zinc-100 flex items-center justify-between border border-zinc-700/40 light:border-zinc-200"
                >
                  <span className="text-xs text-zinc-300 light:text-zinc-700">{item.desc}</span>
                  <kbd className="px-2 py-0.5 rounded bg-zinc-900 text-zinc-200 font-mono text-[11px] font-bold border border-zinc-700">
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          {/* Send Feedback Form */}
          <div className="pt-2 border-t border-zinc-800 light:border-zinc-200">
            <h3 className="text-xs font-bold text-zinc-400 light:text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Send Feedback to Developers</span>
            </h3>

            {feedbackSent ? (
              <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center gap-3 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <p className="text-xs">
                  Thank you <strong>{userProfile.name}</strong>! Your feedback has been sent directly to the engineering team.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendFeedback} className="space-y-3">
                <textarea
                  rows={3}
                  value={feedbackText}
                  onChange={e => setFeedbackText(e.target.value)}
                  placeholder="Describe your issue, bug, or feature request..."
                  className="w-full bg-zinc-900 light:bg-zinc-50 border border-zinc-700 light:border-zinc-300 rounded-2xl p-3 text-xs text-white light:text-zinc-900 focus:outline-none focus:border-red-500"
                />
                <button
                  type="submit"
                  disabled={!feedbackText.trim()}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs disabled:opacity-50 transition-all flex items-center gap-1.5 shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Feedback</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-zinc-800 light:border-zinc-200 flex justify-end bg-zinc-900/40 light:bg-zinc-50">
          <button
            onClick={() => setHelpModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white light:text-zinc-900 light:bg-zinc-200 font-semibold text-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
