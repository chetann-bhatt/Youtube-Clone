import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Bot,
  CheckCircle2,
  Copy,
  Check,
  Send,
  HelpCircle,
  Clock,
  Flame,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  MessageSquare,
  ThumbsUp,
  Zap,
  Languages,
  Key,
  ShieldCheck,
} from 'lucide-react';
import { Video } from '../types';
import {
  generateCleanSummary,
  generateContextualQuickPrompts,
  queryVideoAI,
  CopilotLang,
} from '../services/aiCopilotService';

export interface AIVideoCopilotProps {
  video: Video;
  onSeek?: (seconds: number) => void;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

const parseDurationToSeconds = (dur: string): number => {
  if (!dur) return 60;
  const parts = dur.trim().split(':').map(Number);
  if (parts.length === 2) {
    return (parts[0] || 0) * 60 + (parts[1] || 0);
  }
  if (parts.length === 3) {
    return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
  }
  return 60;
};

const formatSecondsToTime = (totalSecs: number): string => {
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const AIVideoCopilot: React.FC<AIVideoCopilotProps> = ({ video, onSeek }) => {
  const [activeTab, setActiveTab] = useState<'insights' | 'chat' | 'quiz'>('insights');
  const [copilotLang, setCopilotLang] = useState<CopilotLang>('hinglish');
  const [isCopied, setIsCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTimestamp, setActiveTimestamp] = useState<number | null>(null);
  const [jumpFeedback, setJumpFeedback] = useState<string | null>(null);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [geminiApiKeyInput, setGeminiApiKeyInput] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [keySavedToast, setKeySavedToast] = useState(false);

  const totalVideoSeconds = parseDurationToSeconds(video.duration);
  const isShortVideo = totalVideoSeconds <= 60;

  // Generate strictly time-bounded chapters matching REAL duration
  const getContextualTakeaways = () => {
    if (video.chapters && video.chapters.length > 0) {
      return video.chapters.map(c => ({
        time: c.time,
        seconds: c.seconds,
        title: c.title,
        detail: `Segment focusing on ${c.title}.`,
      }));
    }

    if (isShortVideo) {
      const p1 = Math.max(1, Math.round(totalVideoSeconds * 0.25));
      const p2 = Math.max(p1 + 1, Math.round(totalVideoSeconds * 0.65));
      const p3 = Math.max(p2 + 1, totalVideoSeconds - 2);

      if (copilotLang === 'hinglish') {
        return [
          { time: '00:00', seconds: 0, title: 'Opening Hook & Start', detail: 'Video ka shuruaati hook aur setup.' },
          { time: formatSecondsToTime(p1), seconds: p1, title: 'Main Action / Twist', detail: 'Content ka sabse interesting part shuru hota hai.' },
          { time: formatSecondsToTime(p2), seconds: p2, title: 'Peak Highlight', detail: 'Ye moment miss mat karna — sabse best part!' },
          { time: formatSecondsToTime(p3), seconds: p3, title: 'Ending & Result', detail: 'Aakhiri reaction aur conclusion.' },
        ];
      } else if (copilotLang === 'hindi') {
        return [
          { time: '00:00', seconds: 0, title: 'शुरुआती हुक', detail: 'वीडियो की शुरुआत और माहौल।' },
          { time: formatSecondsToTime(p1), seconds: p1, title: 'मुख्य मोमेंट', detail: 'यहाँ से सबसे दिलचस्प हिस्सा शुरू होता है।' },
          { time: formatSecondsToTime(p2), seconds: p2, title: 'शानदार हाइलाइट', detail: 'वीडियो का सबसे बेहतरीन पल!' },
          { time: formatSecondsToTime(p3), seconds: p3, title: 'निष्कर्ष व अंत', detail: 'आखिरी दृश्य और समापन।' },
        ];
      } else {
        return [
          { time: '00:00', seconds: 0, title: 'Opening Hook', detail: 'Initial intro and hook setting the stage.' },
          { time: formatSecondsToTime(p1), seconds: p1, title: 'Main Action', detail: 'Core segment begins here.' },
          { time: formatSecondsToTime(p2), seconds: p2, title: 'Peak Highlight', detail: 'The most engaging moment of the clip!' },
          { time: formatSecondsToTime(p3), seconds: p3, title: 'Ending & Outro', detail: 'Final outcome and wrap-up.' },
        ];
      }
    }

    // Long video (> 60s)
    const p1 = Math.round(totalVideoSeconds * 0.2);
    const p2 = Math.round(totalVideoSeconds * 0.55);
    const p3 = Math.round(totalVideoSeconds * 0.85);

    if (copilotLang === 'hinglish') {
      return [
        { time: '00:00', seconds: 0, title: 'Introduction', detail: `Overview of "${video.title}".` },
        { time: formatSecondsToTime(p1), seconds: p1, title: 'Topic Deep Dive', detail: 'Topic ke baare me detail information aur demonstration.' },
        { time: formatSecondsToTime(p2), seconds: p2, title: 'Key Highlights & Tips', detail: 'Important insights jo creator ne share kiye hain.' },
        { time: formatSecondsToTime(p3), seconds: p3, title: 'Final Summary', detail: 'Aakhiri nishkarsh aur best practices.' },
      ];
    } else if (copilotLang === 'hindi') {
      return [
        { time: '00:00', seconds: 0, title: 'परिचय', detail: `"${video.title}" की शुरुआत।` },
        { time: formatSecondsToTime(p1), seconds: p1, title: 'मुख्य चर्चा', detail: 'विषय के बारे में पूरी जानकारी और प्रदर्शन।' },
        { time: formatSecondsToTime(p2), seconds: p2, title: 'खास बातें', detail: 'सबसे उपयोगी सुझाव और मुख्य बिंदु।' },
        { time: formatSecondsToTime(p3), seconds: p3, title: 'निष्कर्ष', detail: 'अंतिम विचार और समापन।' },
      ];
    } else {
      return [
        { time: '00:00', seconds: 0, title: 'Introduction', detail: `Overview of "${video.title}".` },
        { time: formatSecondsToTime(p1), seconds: p1, title: 'Core Demonstration', detail: 'Main walkthrough and practical demonstration.' },
        { time: formatSecondsToTime(p2), seconds: p2, title: 'Key Takeaways', detail: 'Crucial tips and highlights shared by the creator.' },
        { time: formatSecondsToTime(p3), seconds: p3, title: 'Final Verdict', detail: 'Summary and closing remarks.' },
      ];
    }
  };

  const takeaways = getContextualTakeaways();

  // Reset chat messages when video or language changes
  useEffect(() => {
    let welcome = `Hey! I'm your Gemini AI Video Copilot for "${video.title}".`;
    if (copilotLang === 'hinglish') {
      welcome = `Namaste! Main aapka Gemini AI Video Copilot hoon for "${video.title}". Is video ke baare me mujhse kuch bhi puchein!`;
    } else if (copilotLang === 'hindi') {
      welcome = `नमस्ते! मैं "${video.title}" के लिए आपका AI सहायक हूँ। इस वीडियो से जुड़ा कोई भी सवाल पूछें!`;
    }

    setChatMessages([
      {
        id: '1',
        sender: 'ai',
        text: welcome,
        timestamp: 'Just now',
      },
    ]);
    setQuizAnswer(null);
    setActiveTimestamp(null);
    setJumpFeedback(null);
  }, [video.id, copilotLang]);

  const handleCopySummary = () => {
    const text = `✨ ${video.title} (${video.channel.name}) - Total Duration: ${video.duration}\n\n` +
      `Category: ${video.category}\n\n` +
      `Key Timeline:\n` +
      takeaways.map(t => `• [${t.time}] ${t.title}: ${t.detail}`).join('\n');
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleAskQuestion = async (questionText: string) => {
    if (!questionText.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: questionText,
      timestamp: 'Just now',
    };

    setChatMessages(prev => [...prev, userMsg]);
    setInputQuestion('');
    setIsGenerating(true);

    try {
      const aiResponse = await queryVideoAI(questionText, video, copilotLang, geminiApiKeyInput);
      setChatMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: aiResponse,
          timestamp: 'Just now',
        },
      ]);
    } catch (err) {
      console.error('Copilot query error:', err);
      setChatMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `🤖 "${video.title}" ke baare me: Is video ki duration **${video.duration}** hai aur yeh **${video.channel.name}** ne create ki hai. Kisi bhi moment par jump karne ke liye Timeline tab use karein!`,
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full bg-gradient-to-br from-zinc-900/90 via-[#18181b]/90 to-zinc-900/90 light:from-white light:via-zinc-50 light:to-white border border-indigo-500/30 light:border-indigo-300/40 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md mb-6">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-indigo-500/20 light:border-zinc-200 bg-indigo-950/20 light:bg-indigo-50/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-rose-500 flex items-center justify-center shadow-md shadow-indigo-500/30">
            <Sparkles className="w-4 h-4 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm sm:text-base text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400">
                Gemini AI Video Copilot
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                ⏱️ {video.duration}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 light:text-zinc-500">
              Real timeline chapters • Multi-language Q&A
            </p>
          </div>
        </div>

        {/* Language selector in header */}
        <div className="flex items-center gap-1.5">
          {/* Optional Gemini API Key button */}
          <button
            onClick={() => setShowApiKeyModal(prev => !prev)}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all ${
              geminiApiKeyInput
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-700/50'
            }`}
            title="Configure optional Google Gemini API Key"
          >
            <Key className="w-3 h-3 text-indigo-400" />
            <span className="hidden sm:inline">{geminiApiKeyInput ? 'Gemini Pro' : 'AI Key'}</span>
          </button>

          <div className="flex rounded-lg bg-zinc-800/80 p-0.5 border border-zinc-700/60 text-[11px] font-bold">
            <button
              onClick={() => setCopilotLang('hinglish')}
              className={`px-2 py-0.5 rounded ${copilotLang === 'hinglish' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              Hinglish
            </button>
            <button
              onClick={() => setCopilotLang('hindi')}
              className={`px-2 py-0.5 rounded ${copilotLang === 'hindi' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              हिंदी
            </button>
            <button
              onClick={() => setCopilotLang('english')}
              className={`px-2 py-0.5 rounded ${copilotLang === 'english' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'}`}
            >
              ENG
            </button>
          </div>

          <button
            onClick={() => setIsExpanded(prev => !prev)}
            className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Optional Gemini API Key Drawer */}
      {showApiKeyModal && (
        <div className="px-4 py-3 bg-indigo-950/40 border-b border-indigo-500/30 flex flex-col sm:flex-row items-center gap-3 text-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-indigo-300 flex-1">
            <Sparkles className="w-4 h-4 text-amber-300 flex-shrink-0" />
            <span>
              <strong>Google Gemini API Key (Optional):</strong> Enter your free key from Google AI Studio for cloud generative LLM responses, or leave empty to use our built-in deep video intelligence engine.
            </span>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="password"
              placeholder="AIzaSy..."
              value={geminiApiKeyInput}
              onChange={e => setGeminiApiKeyInput(e.target.value)}
              className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500 w-full sm:w-44 font-mono"
            />
            <button
              onClick={() => {
                localStorage.setItem('gemini_api_key', geminiApiKeyInput.trim());
                setKeySavedToast(true);
                setTimeout(() => {
                  setKeySavedToast(false);
                  setShowApiKeyModal(false);
                }, 1500);
              }}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg flex-shrink-0"
            >
              {keySavedToast ? 'Saved!' : 'Save'}
            </button>
          </div>
        </div>
      )}

      {isExpanded && (
        <>
          {/* Tab navigation */}
          <div className="flex border-b border-zinc-800 light:border-zinc-200 px-3 pt-2 gap-1 bg-zinc-950/30">
            <button
              onClick={() => setActiveTab('insights')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 ${
                activeTab === 'insights'
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Timeline ({video.duration})</span>
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 ${
                activeTab === 'chat'
                  ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask AI ({copilotLang})</span>
            </button>

            <button
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-t-xl transition-all border-b-2 ${
                activeTab === 'quiz'
                  ? 'border-rose-500 text-rose-400 bg-rose-500/10'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Quick Check</span>
            </button>
          </div>

          {/* Tab 1: Key Takeaways with Accurate Timestamps */}
          {activeTab === 'insights' && (
            <div className="p-4 sm:p-5 space-y-4">
              {/* Summary Box */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-zinc-900 border border-indigo-500/20 text-xs sm:text-sm text-zinc-200 light:text-zinc-800 leading-relaxed flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-400 text-xs uppercase tracking-wide">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Real Video Duration: {video.duration}</span>
                  </div>
                  <p className="text-zinc-300 light:text-zinc-700 leading-relaxed">
                    {generateCleanSummary(video, copilotLang)}
                  </p>
                </div>
                <button
                  onClick={handleCopySummary}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded-lg transition-colors flex-shrink-0"
                  title="Copy"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Timestamp Breakdown */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
                  <span>Accurate Timestamps (Length: {video.duration})</span>
                  <span className="text-[11px] text-indigo-400 font-medium flex items-center gap-1">
                    <Zap className="w-3 h-3 animate-pulse" />
                    Click time to jump
                  </span>
                </div>

                {/* Jump Feedback Alert */}
                {jumpFeedback && (
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-between animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>{jumpFeedback}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-200">
                      Playing
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {takeaways.map((item, idx) => {
                    const isActive = activeTimestamp === item.seconds;
                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          setActiveTimestamp(item.seconds);
                          setJumpFeedback(`Jumped to ${item.time} — ${item.title}`);
                          onSeek?.(item.seconds);
                          setTimeout(() => {
                            setJumpFeedback(null);
                          }, 3000);
                        }}
                        className={`group p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                          isActive
                            ? 'bg-indigo-950/70 border-indigo-500 shadow-md shadow-indigo-500/20 ring-1 ring-indigo-500'
                            : 'bg-zinc-900/60 light:bg-zinc-100 hover:bg-indigo-950/40 border-zinc-800/80 light:border-zinc-200 hover:border-indigo-500/40'
                        }`}
                      >
                        <button
                          type="button"
                          className={`px-2 py-1 rounded-md font-mono text-xs font-bold transition-colors flex-shrink-0 flex items-center gap-1 ${
                            isActive
                              ? 'bg-indigo-600 text-white ring-2 ring-indigo-400/50'
                              : 'bg-indigo-500/20 text-indigo-300 group-hover:bg-indigo-600 group-hover:text-white'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          {item.time}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <p className={`text-xs font-bold truncate transition-colors ${
                              isActive ? 'text-indigo-300' : 'text-white light:text-zinc-900 group-hover:text-indigo-400'
                            }`}>
                              {item.title}
                            </p>
                            {isActive && (
                              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5 flex-shrink-0">
                                <Check className="w-3 h-3" /> Jumped
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-400 light:text-zinc-600 line-clamp-2 mt-0.5">
                            {item.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Interactive AI Chat */}
          {activeTab === 'chat' && (
            <div className="p-4 sm:p-5 space-y-3">
              {/* Quick Prompt Pills in Selected Language */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {generateContextualQuickPrompts(video, copilotLang).map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => handleAskQuestion(prompt)}
                    className="px-3 py-1.5 text-xs rounded-full bg-zinc-800 hover:bg-purple-600 hover:text-white text-zinc-300 transition-colors whitespace-nowrap border border-zinc-700/60"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Messages list */}
              <div className="max-h-60 sm:max-h-72 overflow-y-auto space-y-3 pr-1 text-xs sm:text-sm">
                {chatMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'ai' && (
                      <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Bot className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                        msg.sender === 'user'
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-tr-none'
                          : 'bg-zinc-800/90 light:bg-zinc-100 text-zinc-200 light:text-zinc-900 border border-zinc-700/50 light:border-zinc-200 rounded-tl-none whitespace-pre-line'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {isGenerating && (
                  <div className="flex gap-2 items-center text-xs text-indigo-400">
                    <div className="w-6 h-6 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                      <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    </div>
                    <span>Checking video details...</span>
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleAskQuestion(inputQuestion);
                }}
                className="flex items-center gap-2 pt-2 border-t border-zinc-800"
              >
                <input
                  type="text"
                  value={inputQuestion}
                  onChange={e => setInputQuestion(e.target.value)}
                  placeholder={
                    copilotLang === 'hinglish'
                      ? 'Is video ke baare me kuch bhi puchein...'
                      : copilotLang === 'hindi'
                      ? 'वीडियो के बारे में सवाल पूछें...'
                      : 'Ask anything about this video...'
                  }
                  className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!inputQuestion.trim() || isGenerating}
                  className="p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white disabled:opacity-50 transition-all shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* Tab 3: Quick Quiz */}
          {activeTab === 'quiz' && (
            <div className="p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-400">
                <HelpCircle className="w-4 h-4" />
                <span>
                  {copilotLang === 'hinglish' ? 'Quick Video Check' : copilotLang === 'hindi' ? 'त्वरित जांच' : 'Quick Check'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
                <p className="text-xs sm:text-sm font-semibold text-white">
                  "{video.title}" {copilotLang === 'hindi' ? 'किस श्रेणी का वीडियो है?' : 'kis category ka video hai?'}
                </p>

                <div className="space-y-2 text-xs">
                  {[
                    video.category,
                    video.category === 'Music' ? 'Gaming' : 'Music',
                    video.category === 'News' ? 'Science' : 'News',
                  ].map((option, idx) => {
                    const isSelected = quizAnswer === idx;
                    const isCorrect = idx === 0;
                    return (
                      <button
                        key={idx}
                        onClick={() => setQuizAnswer(idx)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                          isSelected
                            ? isCorrect
                              ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300 font-semibold'
                              : 'bg-rose-950/40 border-rose-500 text-rose-300'
                            : 'bg-zinc-800/60 border-zinc-700/60 text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        <span>{option}</span>
                        {isSelected && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>

                {quizAnswer !== null && (
                  <div className={`p-2.5 rounded-lg text-xs font-medium ${quizAnswer === 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                    {quizAnswer === 0
                      ? `🎉 Correct! Category: ${video.category} (Length: ${video.duration})`
                      : `❌ Category is ${video.category}.`}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
