import React from 'react';
import { X, ShieldCheck, ShieldAlert, CheckCircle2, ExternalLink } from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';

export const ReportHistoryModal: React.FC = () => {
  const { reportModalOpen, setReportModalOpen } = useYouTube();

  if (!reportModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg bg-[#212121] light:bg-white text-zinc-100 light:text-zinc-900 rounded-3xl shadow-2xl border border-zinc-700/60 light:border-zinc-200 overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 light:border-zinc-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Report History</h2>
              <p className="text-xs text-zinc-400 light:text-zinc-500">Track moderation and policy reports</p>
            </div>
          </div>
          <button
            onClick={() => setReportModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-zinc-800 light:hover:bg-zinc-100 text-zinc-400 hover:text-white light:hover:text-black transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-base font-bold text-white light:text-zinc-900">No Reports Submitted</h3>
            <p className="text-xs text-zinc-400 light:text-zinc-600 mt-1 max-w-sm mx-auto leading-relaxed">
              You haven't reported any videos or comments yet. Thank you for keeping YouTube safe and welcoming for everyone.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-800/40 light:bg-zinc-100 text-left space-y-2 border border-zinc-700/40 light:border-zinc-200 text-xs text-zinc-300 light:text-zinc-700">
            <div className="font-semibold text-white light:text-zinc-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Community Guidelines Highlights</span>
            </div>
            <p>• Respect other creators and viewers in comments.</p>
            <p>• Explicit content, hate speech, and scams are strictly moderated.</p>
            <p>• If you ever encounter harmful content, click the three dots on any video and select "Report".</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-zinc-800 light:border-zinc-200 flex justify-end bg-zinc-900/40 light:bg-zinc-50">
          <button
            onClick={() => setReportModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white light:text-zinc-900 light:bg-zinc-200 font-semibold text-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
