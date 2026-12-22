import React from 'react';
import { Flame, Play, Square, Volume2 } from 'lucide-react';
import { ListeningLesson } from '../types';
import { PlaybackRate } from '../hooks/useSpeech';

interface AudioPlayerCardProps {
  lesson: ListeningLesson;
  isPlaying: boolean;
  activeLineId: string | null;
  activeLessonId: string | null;
  rate: PlaybackRate;
  onRateChange: (rate: PlaybackRate) => void;
  onPlay: () => void;
  onStop: () => void;
  isSupported: boolean;
}

const RATES: PlaybackRate[] = [0.8, 1.0, 1.25];

export const AudioPlayerCard: React.FC<AudioPlayerCardProps> = ({
  lesson,
  isPlaying,
  activeLineId,
  activeLessonId,
  rate,
  onRateChange,
  onPlay,
  onStop,
  isSupported,
}) => {
  const isPlayingThisLesson = isPlaying && activeLessonId === lesson.id;
  const activeIdx = activeLineId
    ? lesson.transcript.findIndex((l) => l.id === activeLineId)
    : -1;
  const progressPct =
    isPlayingThisLesson && activeIdx >= 0
      ? Math.round(((activeIdx + 1) / lesson.transcript.length) * 100)
      : 0;

  return (
    <section className="bg-[#0F172A] text-white rounded-2xl shadow-lg border border-slate-800 p-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Part badge, status, title */}
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold tracking-wider bg-slate-800 border border-slate-700 text-blue-300">
              {lesson.part}
            </span>
            {lesson.isLongETS && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-500/20 border border-rose-400/30 text-rose-300">
                <Flame className="w-3 h-3" />
                Đề dài ETS ({lesson.wordCount} từ)
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <span
                className={`w-2 h-2 rounded-full ${
                  isPlayingThisLesson ? 'bg-emerald-400 animate-ping' : 'bg-emerald-400'
                }`}
              />
              {!isSupported
                ? 'Trình duyệt không hỗ trợ Web Speech'
                : isPlayingThisLesson
                  ? `Đang phát dòng ${activeIdx >= 0 ? activeIdx + 1 : 1}/${lesson.transcript.length} (x${rate})...`
                  : 'Sẵn sàng phát'}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug truncate">
            Bài {lesson.orderInDay}: {lesson.title}
          </h3>
        </div>

        {/* Right: Play, Stop, Speed controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPlay}
            disabled={!isSupported}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.98] disabled:opacity-50 text-white text-sm font-bold shadow-md shadow-blue-600/30 transition"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isPlayingThisLesson ? 'Phát lại từ đầu' : 'Phát bài nghe'}</span>
          </button>

          <button
            type="button"
            onClick={onStop}
            disabled={!isPlaying}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-45 border border-slate-700 text-slate-200 text-sm font-bold transition"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>Dừng</span>
          </button>

          <div className="flex items-center bg-slate-800/90 border border-slate-700 rounded-xl p-1">
            {RATES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onRateChange(r)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition ${
                  rate === r
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                x{r === 1 ? '1.0' : r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Progress Bar when playing */}
      {isPlayingThisLesson && (
        <div className="mt-4 pt-3 border-t border-slate-800/90 flex items-center gap-3">
          <Volume2 className="w-4 h-4 text-blue-400 animate-pulse shrink-0" />
          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-slate-400 tabular-nums">
            {activeIdx >= 0 ? lesson.transcript[activeIdx]?.speaker : ''} • Vùng{' '}
            {activeIdx >= 0 ? lesson.transcript[activeIdx]?.zone : 1}
          </span>
        </div>
      )}
    </section>
  );
};
