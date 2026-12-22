import React from 'react';
import { Headphones, Volume2, Zap } from 'lucide-react';
import { MainTab } from '../types';

interface HeaderProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  completedCount: number;
  totalLessons: number;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  onVoiceChange: (uri: string) => void;
  starredCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  completedCount,
  totalLessons,
  voices,
  selectedVoiceURI,
  onVoiceChange,
  starredCount,
}) => {
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand Logo + Title + Mini Progress */}
        <div className="flex items-center gap-3 min-w-[215px]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-extrabold text-sm tracking-tight flex items-center justify-center shadow-sm shadow-blue-600/25 select-none">
            TR
          </div>
          <div>
            <h1 className="text-[15px] font-extrabold text-slate-900 leading-tight tracking-tight">
              TOEIC Listening Reflex
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                {completedCount}/{totalLessons} bài
              </span>
            </div>
          </div>
        </div>

        {/* Center: 2 Main Pill Tabs */}
        <nav
          aria-label="Chuyển đổi mục chính"
          className="flex items-center bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80"
        >
          <button
            type="button"
            onClick={() => onTabChange('roadmap')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-bold transition-all ${
              activeTab === 'roadmap'
                ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200/70'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Headphones className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Lộ Trình 6 Ngày Chuẩn ETS</span>
            <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full tracking-wide">
              100% PHỦ
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('vault')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-bold transition-all ${
              activeTab === 'vault'
                ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200/70'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Kho Phản Xạ 2 Giây</span>
            {starredCount > 0 && (
              <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                ★ {starredCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right: Web Speech Voice Dropdown */}
        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/90 rounded-xl px-2.5 py-1.5 max-w-[250px]">
          <Volume2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="text-xs font-semibold text-slate-500 shrink-0">Giọng:</span>
          <select
            aria-label="Chọn giọng tiếng Anh Web Speech API"
            value={selectedVoiceURI}
            onChange={(e) => onVoiceChange(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none truncate max-w-[160px] cursor-pointer"
          >
            {voices.length === 0 ? (
              <option value="">Đang tải giọng Anh...</option>
            ) : (
              voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name.replace(/Microsoft |Google /g, '')} ({v.lang})
                </option>
              ))
            )}
          </select>
        </div>
      </div>
    </header>
  );
};
