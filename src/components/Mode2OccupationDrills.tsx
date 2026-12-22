import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { DayNumber, OccupationItem, StudyMode } from '../types';
import { OCCUPATIONS } from '../data/occupations';
import { SENTENCE_PATTERN_DRILLS } from '../data/paraphrases';

interface Mode2OccupationDrillsProps {
  selectedDay: DayNumber;
  isStarred: (id: string) => boolean;
  onToggleStar: (id: string) => void;
  onSpeak: (text: string, rate?: number) => void;
  onSwitchMode: (mode: StudyMode) => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export const Mode2OccupationDrills: React.FC<Mode2OccupationDrillsProps> = ({
  selectedDay,
  isStarred,
  onToggleStar,
  onSpeak,
  onSwitchMode,
}) => {
  const dayOccupations = useMemo(
    () => OCCUPATIONS.filter((o) => o.day === selectedDay),
    [selectedDay],
  );
  const dayDrills = useMemo(
    () => SENTENCE_PATTERN_DRILLS.filter((d) => d.day === selectedDay),
    [selectedDay],
  );

  // Interactive 2-second occupation reflex quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(2000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [pickedOccId, setPickedOccId] = useState<string | null>(null);
  const [hideOccupationCol, setHideOccupationCol] = useState(false);

  // Sentence pattern drills state
  const [drillAnswers, setDrillAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setQuizIndex(0);
    setTimeLeftMs(2000);
    setTimerRunning(false);
    setPickedOccId(null);
    setDrillAnswers({});
  }, [selectedDay]);

  useEffect(() => {
    if (!timerRunning || pickedOccId !== null) return;
    if (timeLeftMs <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeftMs((prev) => Math.max(0, prev - 50));
    }, 50);
    return () => window.clearInterval(id);
  }, [timerRunning, timeLeftMs, pickedOccId]);

  const currentOcc: OccupationItem | undefined = dayOccupations[quizIndex];

  // Build deterministic 4 options (1 correct + 3 distractors)
  const quizOptions = useMemo(() => {
    if (!currentOcc) return [];
    const pool = OCCUPATIONS.filter((o) => o.id !== currentOcc.id);
    const seed = currentOcc.id.charCodeAt(currentOcc.id.length - 1) + quizIndex * 7;
    const distractors: OccupationItem[] = [];
    for (let i = 0; i < pool.length && distractors.length < 3; i++) {
      const candidate = pool[(seed + i * 11) % pool.length];
      if (!distractors.some((d) => d.id === candidate.id)) {
        distractors.push(candidate);
      }
    }
    const combined = [currentOcc, ...distractors];
    combined.sort((a, b) => {
      const ha = (a.occupationEn.charCodeAt(0) * 13 + seed) % 23;
      const hb = (b.occupationEn.charCodeAt(0) * 13 + seed) % 23;
      return ha - hb || a.id.localeCompare(b.id);
    });
    return combined;
  }, [currentOcc, quizIndex]);

  const startNextOccCard = (nextIdx: number) => {
    const wrapped = nextIdx % dayOccupations.length;
    setQuizIndex(wrapped);
    setPickedOccId(null);
    setTimeLeftMs(2000);
    setTimerRunning(true);
    const nextItem = dayOccupations[wrapped];
    if (nextItem) {
      onSpeak(nextItem.signals, 1.0);
    }
  };

  return (
    <div className="space-y-4">
      {/* Section 1: Interactive 2s Occupation Reflex Quiz */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Phản Xạ 2 Giây — {dayOccupations.length} Nghề Nghiệp Ngày {selectedDay} (Trong 58 Nghề ETS)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Nhìn/nghe <strong>Từ tín hiệu Audio</strong> → bật tên nghề ABCD trong 2 giây → bấm ★ nếu bị khựng!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => startNextOccCard(quizIndex)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Chạy đếm ngược 2s + Đọc tín hiệu
            </button>
          </div>
        </div>

        {currentOcc && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
            {/* Top progress & countdown bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-extrabold">
                  Nghề {quizIndex + 1}/{dayOccupations.length}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-bold">
                  {currentOcc.field}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-700 text-[11px] font-bold">
                  {currentOcc.source === 'PhuLucA4' ? 'Phụ lục A4' : 'Phần V'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-extrabold border tabular-nums ${
                    timeLeftMs === 0
                      ? 'bg-rose-50 border-rose-300 text-rose-700'
                      : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5 text-blue-600" />
                  {(timeLeftMs / 1000).toFixed(1)}s
                </div>

                <button
                  type="button"
                  onClick={() => onToggleStar(currentOcc.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold border transition ${
                    isStarred(currentOcc.id)
                      ? 'bg-amber-100 border-amber-300 text-amber-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-amber-600'
                  }`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${isStarred(currentOcc.id) ? 'fill-current' : ''}`}
                  />
                  {isStarred(currentOcc.id) ? 'Đã gắn sao (*)' : 'Khựng → Gắn sao (*)'}
                </button>
              </div>
            </div>

            {/* Countdown visual bar */}
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-75 ${
                  timeLeftMs < 700 ? 'bg-rose-500' : 'bg-blue-600'
                }`}
                style={{ width: `${(timeLeftMs / 2000) * 100}%` }}
              />
            </div>

            {/* Audio Signal Box */}
            <div className="bg-[#0F172A] text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-300">
                  🔊 Từ tín hiệu vang lên trong Audio (Who most likely is the speaker?)
                </div>
                <div className="text-base sm:text-lg font-extrabold tracking-tight mt-1">
                  {currentOcc.signals}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSpeak(currentOcc.signals, 1.0)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold transition shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                Đọc tín hiệu
              </button>
            </div>

            {/* 4 ABCD Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {quizOptions.map((opt, idx) => {
                const isPicked = pickedOccId === opt.id;
                const isCorrect = opt.id === currentOcc.id;
                const revealed = pickedOccId !== null || timeLeftMs === 0;

                let cls =
                  'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800';
                if (revealed) {
                  if (isCorrect) {
                    cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500/30';
                  } else if (isPicked && !isCorrect) {
                    cls = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    cls = 'bg-white border-slate-200 text-slate-400 opacity-75';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={pickedOccId !== null}
                    onClick={() => {
                      setPickedOccId(opt.id);
                      setTimerRunning(false);
                      onSpeak(opt.occupationEn, 0.95);
                    }}
                    className={`text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${cls}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                          revealed && isCorrect
                            ? 'bg-emerald-600 text-white'
                            : revealed && isPicked && !isCorrect
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {OPTION_LABELS[idx]}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">{opt.occupationEn}</div>
                        {revealed && (
                          <div className="text-xs text-slate-600 mt-0.5">{opt.meaningVi}</div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Revealed pronunciation & next bar */}
            {(pickedOccId !== null || timeLeftMs === 0) && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => onSpeak(currentOcc.occupationEn, 0.85)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold hover:bg-indigo-100"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Nghe đọc chuẩn: &ldquo;{currentOcc.occupationEn}&rdquo;
                  </button>
                  {currentOcc.pronunciationTip && (
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
                      🗣️ {currentOcc.pronunciationTip}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startNextOccCard(quizIndex + 1)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                >
                  Nghề tiếp theo ({((quizIndex + 1) % dayOccupations.length) + 1}/{dayOccupations.length}) →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quick Table of all Day Occupations with Hide Column */}
        <div className="space-y-2 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
              Bảng quét nhanh {dayOccupations.length} nghề Ngày {selectedDay} (Che cột giữa tự bật trong 2s)
            </h4>
            <button
              type="button"
              onClick={() => setHideOccupationCol((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                hideOccupationCol
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {hideOccupationCol ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {hideOccupationCol ? 'Đang che cột Tên nghề (Di chuột/Chạm xem)' : 'Che cột Tên nghề'}
            </button>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase">
                  <th className="py-2.5 px-3">Từ tín hiệu Audio</th>
                  <th className="py-2.5 px-3">Nghề nghiệp (Đáp án ABCD)</th>
                  <th className="py-2.5 px-3">Nghĩa bật nhanh</th>
                  <th className="py-2.5 px-3 text-right">Loa / Sao</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dayOccupations.map((occ) => {
                  const starred = isStarred(occ.id);
                  return (
                    <tr key={occ.id} className="hover:bg-blue-50/30 group">
                      <td className="py-2.5 px-3 italic text-slate-600">{occ.signals}</td>
                      <td className="py-2.5 px-3 font-extrabold text-slate-900">
                        <span
                          className={
                            hideOccupationCol
                              ? 'blur-sm group-hover:blur-none transition cursor-pointer select-none'
                              : ''
                          }
                        >
                          {occ.occupationEn}
                        </span>
                        {occ.isHardPronunciation && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">
                            Dễ nghe hụt
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{occ.meaningVi}</td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onSpeak(occ.occupationEn, 0.9)}
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                            title="Nghe phát âm nghề"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleStar(occ.id)}
                            className={`p-1.5 rounded-lg border transition ${
                              starred
                                ? 'bg-amber-100 border-amber-300 text-amber-600'
                                : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${starred ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 2: Câu 1-2-3 Sentence Pattern Drills */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
              Luyện Nhanh Cấu Trúc Câu 1 (Who/Where) • Câu 2 (Động/Trạng từ) • Câu 3 (Next Action)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setDrillAnswers({})}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại 3 câu
          </button>
        </div>

        <div className="space-y-3">
          {dayDrills.map((drill) => {
            const picked = drillAnswers[drill.id];
            const isAnswered = picked !== undefined;
            return (
              <div
                key={drill.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-800">
                    {drill.questionType}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSpeak(drill.audioSnippet, 1.0)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Nghe đoạn Audio mẫu
                  </button>
                </div>

                <p className="text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2 italic">
                  &ldquo;{drill.audioSnippet}&rdquo;
                </p>
                <p className="text-xs font-bold text-blue-900">{drill.promptVi}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {drill.options.map((opt, idx) => {
                    const isCorrect = idx === drill.correctIndex;
                    const isPicked = picked === idx;
                    let cls = 'bg-white border-slate-200 hover:border-blue-400 text-slate-800';
                    if (isAnswered) {
                      if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                      else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      else cls = 'bg-white border-slate-200 text-slate-400 opacity-75';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setDrillAnswers((prev) => ({ ...prev, [drill.id]: idx }))}
                        className={`text-left px-3 py-2.5 rounded-xl border text-xs transition flex items-center gap-2 ${cls}`}
                      >
                        <span className="font-extrabold">{OPTION_LABELS[idx]}.</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="flex items-start gap-2 text-xs bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-emerald-950">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{drill.explanationVi}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer back/next buttons */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSwitchMode('lessons')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Quay lại Chế độ [1] Bài nghe 4 bước
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('speed-translate')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm"
          >
            Chuyển Chế độ [3]: Dịch nhanh 3 câu × 5s →
          </button>
        </div>
      </section>
    </div>
  );
};
