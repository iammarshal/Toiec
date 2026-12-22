import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Highlighter,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  Zap,
} from 'lucide-react';
import { DayNumber, ListeningLesson, StudyMode } from '../types';
import { lookupWordGloss } from '../data/dictionary';

interface Mode3SpeedTranslateProps {
  selectedDay: DayNumber;
  dayLessons: ListeningLesson[];
  currentLesson: ListeningLesson;
  onSelectLesson: (lessonId: string) => void;
  onSpeak: (text: string, rate?: number) => void;
  onSwitchMode: (mode: StudyMode) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface ActiveGloss {
  tokenKey: string;
  word: string;
  meaning: string;
}

export const Mode3SpeedTranslate: React.FC<Mode3SpeedTranslateProps> = ({
  selectedDay,
  dayLessons,
  currentLesson,
  onSelectLesson,
  onSpeak,
  onSwitchMode,
}) => {
  const [activeQIndex, setActiveQIndex] = useState<number>(0); // 0, 1, 2
  const [secondsLeft, setSecondsLeft] = useState<number>(5.0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [showKeyNotes, setShowKeyNotes] = useState<boolean>(true);
  const [activeGloss, setActiveGloss] = useState<ActiveGloss | null>(null);

  useEffect(() => {
    setActiveQIndex(0);
    setSecondsLeft(5.0);
    setIsRunning(false);
    setActiveGloss(null);
  }, [currentLesson.id]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 0.1) {
          if (activeQIndex < 2) {
            setActiveQIndex((q) => q + 1);
            return 5.0;
          } else {
            setIsRunning(false);
            return 0;
          }
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [isRunning, activeQIndex]);

  const handleReset = () => {
    setIsRunning(false);
    setActiveQIndex(0);
    setSecondsLeft(5.0);
  };

  const isKeyNoteWord = (word: string, keyNotes: string[]) => {
    if (!showKeyNotes) return false;
    const norm = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!norm) return false;
    return keyNotes.some((kn) =>
      kn
        .toLowerCase()
        .split(/\s+/)
        .some((kw) => kw.replace(/[^a-z0-9]/g, '') === norm),
    );
  };

  const renderClickableSentence = (
    text: string,
    keyPrefix: string,
    keyNotes: string[] = [],
  ) => {
    const tokens = text.split(/(\s+)/);
    return tokens.map((token, i) => {
      if (/^\s+$/.test(token)) {
        return <React.Fragment key={i}>{token}</React.Fragment>;
      }
      const tokenKey = `${keyPrefix}-${i}`;
      const isSelected = activeGloss?.tokenKey === tokenKey;
      const isKey = isKeyNoteWord(token, keyNotes);
      const cleanWord = token.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');

      return (
        <span key={i} className="relative inline-block">
          <button
            type="button"
            onClick={() => {
              if (!cleanWord) return;
              if (isSelected) {
                setActiveGloss(null);
              } else {
                const meaning = lookupWordGloss(cleanWord, currentLesson.wordGloss);
                setActiveGloss({ tokenKey, word: cleanWord, meaning });
              }
            }}
            className={`rounded px-0.5 transition cursor-pointer hover:bg-blue-100 hover:text-blue-900 ${
              isSelected
                ? 'bg-blue-600 text-white font-bold'
                : isKey
                  ? 'underline decoration-2 decoration-rose-500 underline-offset-4 bg-rose-50/90 text-rose-950 font-extrabold'
                  : ''
            }`}
          >
            {token}
          </button>

          {isSelected && activeGloss && (
            <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-30 w-max max-w-[230px] rounded-xl bg-slate-900 text-white px-3 py-2 shadow-xl border border-slate-700 text-left">
              <span className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-amber-300">
                  {activeGloss.word}
                </span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSpeak(activeGloss.word, 0.95);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onSpeak(activeGloss.word, 0.95);
                  }}
                  className="p-0.5 rounded bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  title="Nghe phát âm từ này"
                >
                  <Volume2 className="w-3 h-3" />
                </span>
              </span>
              <span className="block text-xs font-medium text-slate-100 mt-0.5 leading-snug">
                {activeGloss.meaning}
              </span>
            </span>
          )}
        </span>
      );
    });
  };

  return (
    <div className="space-y-4">
      {/* Top Lesson Picker + Timer Controls */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-rose-500" />
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Dịch Nhanh 3 Câu × 5 Giây (Hàng Dọc) — Ngày {selectedDay}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Mô phỏng 15–24 giây nghỉ trước khi băng chạy: Đọc lướt 3 câu hàng dọc, <strong>chạm vào bất kỳ chữ tiếng Anh nào</strong> để bật nghĩa tiếng Việt tức thì!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowKeyNotes((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              showKeyNotes
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
            {showKeyNotes ? 'Đang gạch chân Key note' : 'Bật gạch chân Key note'}
          </button>
        </div>

        {/* Lesson Pills */}
        <div className="flex flex-wrap gap-1.5">
          {dayLessons.map((lesson) => {
            const active = lesson.id === currentLesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Bài {lesson.orderInDay} ({lesson.part.replace('PART ', 'P')})
              </button>
            );
          })}
        </div>

        {/* 5s × 3 Timer Bar */}
        <div className="rounded-2xl bg-[#0F172A] text-white p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-extrabold border-2 tabular-nums ${
                secondsLeft <= 1.5 && isRunning
                  ? 'bg-rose-600/20 border-rose-500 text-rose-300'
                  : 'bg-blue-600/20 border-blue-400 text-blue-200'
              }`}
            >
              <span className="text-lg leading-none">{secondsLeft.toFixed(1)}s</span>
              <span className="text-[9px] uppercase text-slate-300 mt-0.5">Câu {activeQIndex + 1}/3</span>
            </div>
            <div>
              <div className="text-xs font-extrabold text-blue-300 uppercase tracking-wide flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5" />
                Đồng hồ ép mắt 5 giây / câu (Tổng 15 giây cho 3 câu)
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Đang tập trung: <strong>Bài {currentLesson.orderInDay} — {currentLesson.title}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isRunning ? (
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0 && activeQIndex === 2) {
                    setActiveQIndex(0);
                    setSecondsLeft(5.0);
                  }
                  setIsRunning(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Bắt đầu 3 × 5s
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsRunning(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition"
              >
                <Pause className="w-3.5 h-3.5 fill-current" />
                Tạm dừng
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Vertical 3 Questions Stack (HÀNG DỌC) */}
        <div className="space-y-4">
          {currentLesson.questions.map((q, qIdx) => {
            const isActiveQ = activeQIndex === qIdx;
            return (
              <div
                key={q.number}
                onClick={() => {
                  setActiveQIndex(qIdx);
                  if (!isRunning) setSecondsLeft(5.0);
                }}
                className={`rounded-2xl border-2 p-4 sm:p-5 transition-all space-y-3 ${
                  isActiveQ
                    ? 'border-blue-600 bg-blue-50/30 shadow-md shadow-blue-600/10'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                        isActiveQ ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      Câu {q.number} / 3
                    </span>
                    {isActiveQ && isRunning && (
                      <span className="text-xs font-extrabold text-rose-600 animate-pulse">
                        ⏱ Đang chạy {secondsLeft.toFixed(1)}s — Quét nhanh!
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSpeak(q.question, 1.0);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-800 text-[11px] font-bold transition"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Đọc câu hỏi
                  </button>
                </div>

                {/* Clickable Question Sentence */}
                <div className="text-base font-bold text-slate-900 leading-relaxed">
                  {renderClickableSentence(q.question, `q${q.number}`, q.keyNotes)}
                </div>

                {/* Vertical Options Stack (Hàng dọc chuẩn tờ đề thi ETS) */}
                <div className="space-y-2 pl-1">
                  {q.options.map((opt, optIdx) => (
                    <div
                      key={optIdx}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200/90 text-sm text-slate-800 leading-relaxed"
                    >
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 border border-slate-200 text-xs font-extrabold text-slate-700 shrink-0 mt-0.5">
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <div className="flex-1">
                        {renderClickableSentence(opt, `q${q.number}-o${optIdx}`, [])}
                      </div>
                      {showKeyNotes && (
                        <span className="hidden sm:inline-block text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200/70 px-2 py-0.5 rounded-md shrink-0">
                          ✂️ {q.headTailTips[optIdx]}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer navigation */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSwitchMode('lessons')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Vào nghe ngay Bài {currentLesson.orderInDay} (Chế độ [1])
          </button>
          <span className="text-xs text-slate-500">
            💡 Mẹo: Chạm bất kỳ chữ tiếng Anh nào để dịch nghĩa &amp; bấm loa nghe phát âm tại chỗ.
          </span>
        </div>
      </section>
    </div>
  );
};
