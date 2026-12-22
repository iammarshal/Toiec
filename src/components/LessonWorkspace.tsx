import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Headphones,
  Layers,
  Play,
  Radar,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Timer,
  Volume2,
  Zap,
} from 'lucide-react';
import { DayNumber, LessonStep, ListeningLesson, StudyMode } from '../types';
import { PlaybackRate } from '../hooks/useSpeech';
import { AudioPlayerCard } from './AudioPlayerCard';
import { IMPLIED_MEANING_SCENARIOS } from '../data/impliedMeanings';
import { PART4_TEMPLATES } from '../data/part4Templates';

interface LessonWorkspaceProps {
  selectedDay: DayNumber;
  dayLessons: ListeningLesson[];
  currentLesson: ListeningLesson;
  onSelectLesson: (lessonId: string) => void;
  onNextLesson: () => void;
  hasNextLesson: boolean;
  onSwitchMode: (mode: StudyMode) => void;
  completedLessons: string[];
  onMarkCompleted: (lessonId: string) => void;
  onToggleCompleted: (lessonId: string) => void;
  isStarred: (id: string) => boolean;
  onToggleStar: (id: string) => void;
  speech: {
    rate: PlaybackRate;
    setRate: (r: PlaybackRate) => void;
    isPlaying: boolean;
    activeLineId: string | null;
    activeLessonId: string | null;
    isSupported: boolean;
    speakText: (text: string, customRate?: number) => void;
    speakLine: (line: ListeningLesson['transcript'][number], lessonId: string, customRate?: number) => void;
    playLesson: (lines: ListeningLesson['transcript'], lessonId: string, customRate?: number) => void;
    stop: () => void;
  };
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const TURN_SIGNAL_REGEX =
  /\b(Actually|However|Unfortunately|Why don't we|Why don't I|I'll|Please|Be sure to)\b/gi;

function highlightTurnSignals(text: string): React.ReactNode {
  const parts = text.split(TURN_SIGNAL_REGEX);
  return parts.map((part, idx) => {
    if (TURN_SIGNAL_REGEX.test(part)) {
      TURN_SIGNAL_REGEX.lastIndex = 0;
      return (
        <mark
          key={idx}
          className="bg-amber-200/90 text-amber-950 font-bold px-1.5 py-0.5 rounded-md mx-0.5"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  selectedDay,
  dayLessons,
  currentLesson,
  onSelectLesson,
  onNextLesson,
  hasNextLesson,
  onSwitchMode,
  completedLessons,
  onMarkCompleted,
  onToggleCompleted,
  isStarred,
  onToggleStar,
  speech,
}) => {
  const [activeStep, setActiveStep] = useState<LessonStep>(1);

  // Step 1 state: Quiz answers + Radar hint toggle
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showRadar, setShowRadar] = useState(true);

  // Step 2 state: Translation toggle
  const [showViTranslation, setShowViTranslation] = useState(false);

  // Step 4 state: Matching mini-game
  const [selectedAudioIdx, setSelectedAudioIdx] = useState<number | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<{ audioIdx: number; abcdIdx: number } | null>(null);
  const [matchStartTime, setMatchStartTime] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  // Reset per-lesson states when changing lessons
  useEffect(() => {
    setActiveStep(1);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setSelectedAudioIdx(null);
    setMatchedPairIds([]);
    setWrongFlash(null);
    setMatchStartTime(null);
    setElapsedMs(0);
  }, [currentLesson.id]);

  // Live timer during Step 4 matching
  useEffect(() => {
    if (
      activeStep !== 4 ||
      matchStartTime === null ||
      matchedPairIds.length === currentLesson.paraphrasePairs.length
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - matchStartTime);
    }, 100);
    return () => window.clearInterval(id);
  }, [activeStep, matchStartTime, matchedPairIds.length, currentLesson.paraphrasePairs.length]);

  // Deterministic shuffled ABCD order for Step 4
  const shuffledAbcdPairs = useMemo(() => {
    const arr = [...currentLesson.paraphrasePairs];
    // Deterministic permutation based on lesson id length + index
    arr.sort((a, b) => {
      const hashA = (a.paraphraseId.charCodeAt(a.paraphraseId.length - 1) * 31 + a.abcd.length) % 17;
      const hashB = (b.paraphraseId.charCodeAt(b.paraphraseId.length - 1) * 31 + b.abcd.length) % 17;
      return hashA - hashB || a.abcd.localeCompare(b.abcd);
    });
    return arr;
  }, [currentLesson.id, currentLesson.paraphrasePairs]);

  const impliedScenario = useMemo(
    () =>
      currentLesson.impliedScenarioId
        ? IMPLIED_MEANING_SCENARIOS.find((s) => s.id === currentLesson.impliedScenarioId)
        : undefined,
    [currentLesson.impliedScenarioId],
  );

  const part4Template = useMemo(
    () =>
      currentLesson.part4TemplateId
        ? PART4_TEMPLATES.find((t) => t.id === currentLesson.part4TemplateId)
        : undefined,
    [currentLesson.part4TemplateId],
  );

  const score = useMemo(() => {
    if (!isSubmitted) return 0;
    return currentLesson.questions.reduce(
      (acc, q) => acc + (selectedAnswers[q.number] === q.correctIndex ? 1 : 0),
      0,
    );
  }, [isSubmitted, currentLesson.questions, selectedAnswers]);

  const handleMatchAttempt = (abcdPairId: string, abcdIdx: number) => {
    if (selectedAudioIdx === null) return;
    if (matchStartTime === null) {
      setMatchStartTime(Date.now());
    }
    const audioPair = currentLesson.paraphrasePairs[selectedAudioIdx];
    if (!audioPair) return;

    if (audioPair.paraphraseId === abcdPairId) {
      const nextMatched = [...matchedPairIds, abcdPairId];
      setMatchedPairIds(nextMatched);
      setSelectedAudioIdx(null);
      setWrongFlash(null);
      speech.speakText(audioPair.abcd, 1.0);

      if (nextMatched.length === currentLesson.paraphrasePairs.length) {
        if (matchStartTime !== null) {
          setElapsedMs(Date.now() - matchStartTime);
        }
        onMarkCompleted(currentLesson.id);
      }
    } else {
      setWrongFlash({ audioIdx: selectedAudioIdx, abcdIdx });
      setTimeout(() => setWrongFlash(null), 500);
    }
  };

  const resetMatching = () => {
    setSelectedAudioIdx(null);
    setMatchedPairIds([]);
    setWrongFlash(null);
    setMatchStartTime(null);
    setElapsedMs(0);
  };

  const isCurrentDone = completedLessons.includes(currentLesson.id);

  const stepTabs: { step: LessonStep; title: string; desc: string }[] = [
    { step: 1, title: 'Bước 1: Nghe Sống & Radar', desc: 'Làm 3 câu ETS + gợi ý vùng nghe' },
    { step: 2, title: 'Bước 2: Soi Script & Paraphrase', desc: 'Bấm từng câu nghe + bảng đối chiếu' },
    { step: 3, title: 'Bước 3: x1.25, Ngụ Ý & Khuôn Mẫu', desc: 'Shadowing tốc độ cao + bẫy ETS' },
    { step: 4, title: 'Bước 4: Nối Cặp Phản Xạ 2s', desc: 'Ghép Audio ↔ ABCD chốt bài' },
  ];

  return (
    <div className="space-y-4">
      {/* CARD 2: Lesson List */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Headphones className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs sm:text-[13px] font-extrabold text-slate-900 uppercase tracking-wide">
              DANH SÁCH BÀI NGHE NGÀY {selectedDay} ({dayLessons.length} BÀI)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/90">
            <Flame className="w-3.5 h-3.5 text-rose-500" />
            Nhãn đỏ = Đề Dài ETS (150–180 từ)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {dayLessons.map((lesson) => {
            const isSelected = lesson.id === currentLesson.id;
            const isDone = completedLessons.includes(lesson.id);

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  speech.stop();
                  onSelectLesson(lesson.id);
                }}
                className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-blue-50/90 border-blue-600 ring-2 ring-blue-500/20 shadow-sm'
                    : lesson.isLongETS
                      ? 'bg-rose-50/35 border-rose-200/80 hover:border-rose-300 hover:bg-rose-50/70'
                      : 'bg-slate-50/70 border-slate-200/80 hover:border-slate-300 hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200/90 text-slate-700'
                      }`}
                    >
                      Bài {lesson.orderInDay}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500">{lesson.part}</span>
                    {lesson.isLongETS && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-rose-600 text-white">
                        <Flame className="w-2.5 h-2.5" />
                        Dài ETS
                      </span>
                    )}
                  </div>
                  {isDone && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                </div>
                <p
                  className={`text-xs font-semibold line-clamp-2 leading-snug ${
                    isSelected ? 'text-blue-950' : 'text-slate-700'
                  }`}
                >
                  {lesson.title}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* CARD 3: Dark Navy Audio Player */}
      <AudioPlayerCard
        lesson={currentLesson}
        isPlaying={speech.isPlaying}
        activeLineId={speech.activeLineId}
        activeLessonId={speech.activeLessonId}
        rate={speech.rate}
        onRateChange={speech.setRate}
        onPlay={() => speech.playLesson(currentLesson.transcript, currentLesson.id)}
        onStop={speech.stop}
        isSupported={speech.isSupported}
      />

      {/* CARD 4: 4-Step Learning Workspace */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-5">
        {/* 4-Column Horizontal Step Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {stepTabs.map((tab) => {
            const isActive = activeStep === tab.step;
            return (
              <button
                key={tab.step}
                type="button"
                onClick={() => setActiveStep(tab.step)}
                className={`text-left px-3.5 py-3 rounded-xl border transition-all ${
                  isActive
                    ? 'border-2 border-blue-600 bg-blue-50/40 shadow-sm'
                    : 'border-slate-200/90 bg-slate-50/50 hover:bg-slate-100/70'
                }`}
              >
                <div
                  className={`text-xs font-extrabold ${
                    isActive ? 'text-blue-900' : 'text-slate-800'
                  }`}
                >
                  {tab.title}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{tab.desc}</p>
              </button>
            );
          })}
        </div>

        {/* ===================== STEP 1: NGHE SỐNG & RADAR ===================== */}
        {activeStep === 1 && (
          <div className="space-y-4">
            {/* Radar Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Radar className="w-4 h-4 text-blue-600 shrink-0" />
                <p className="text-xs text-slate-700">
                  <strong>Chiến thuật 24 giây:</strong> Đọc 3 câu hỏi, bắt từ mỏ neo + cắt Đầu–Đuôi ABCD, bấm{' '}
                  <strong>Phát bài nghe</strong> và khoanh liền 3 câu không dừng băng!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRadar((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition shrink-0 ${
                  showRadar
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {showRadar ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {showRadar ? 'Đang bật Radar gợi ý' : 'Bật Radar gợi ý'}
              </button>
            </div>

            {/* 3 ETS Questions */}
            <div className="space-y-4">
              {currentLesson.questions.map((q) => {
                const picked = selectedAnswers[q.number];
                return (
                  <div
                    key={q.number}
                    className="rounded-2xl border border-slate-200/90 p-4 space-y-3 bg-white"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-blue-600 text-white text-xs font-extrabold shrink-0 mt-0.5">
                          {q.number}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                          {q.question}
                        </h4>
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                        Vùng nghe #{q.number}
                      </span>
                    </div>

                    {showRadar && (
                      <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl px-3 py-2 text-xs text-blue-900 flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-blue-700">🎯 Radar Mỏ neo:</span>
                        <span className="font-semibold">{q.radarAnchor}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = picked === optIdx;
                        const isCorrect = optIdx === q.correctIndex;

                        let styleClass =
                          'border-slate-200 bg-slate-50/50 hover:border-blue-300 hover:bg-blue-50/40 text-slate-800';
                        if (isSubmitted) {
                          if (isCorrect) {
                            styleClass =
                              'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500/30';
                          } else if (isPicked && !isCorrect) {
                            styleClass = 'border-rose-400 bg-rose-50 text-rose-900';
                          } else {
                            styleClass = 'border-slate-200 bg-white text-slate-500 opacity-75';
                          }
                        } else if (isPicked) {
                          styleClass =
                            'border-blue-600 bg-blue-50/80 text-blue-950 ring-2 ring-blue-500/20';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={isSubmitted}
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [q.number]: optIdx }))
                            }
                            className={`text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 ${styleClass}`}
                          >
                            <span
                              className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-extrabold shrink-0 ${
                                isSubmitted && isCorrect
                                  ? 'bg-emerald-600 text-white'
                                  : isSubmitted && isPicked && !isCorrect
                                    ? 'bg-rose-600 text-white'
                                    : isPicked
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-white border border-slate-300 text-slate-700'
                              }`}
                            >
                              {OPTION_LETTERS[optIdx]}
                            </span>
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold leading-snug">{opt}</div>
                              {showRadar && !isSubmitted && (
                                <div className="text-[11px] text-blue-600 font-medium mt-1">
                                  ✂️ Đầu–Đuôi: {q.headTailTips[optIdx]}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {isSubmitted && (
                      <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3.5 py-2.5 text-xs text-slate-800 space-y-1">
                        <p>
                          <strong className="text-emerald-800">
                            ✅ Giải thích chuẩn ETS (Đáp án {OPTION_LETTERS[q.correctIndex]}):
                          </strong>{' '}
                          {q.explanationVi}
                        </p>
                        {q.trapNote && (
                          <p className="text-rose-700 font-medium">⚠️ {q.trapNote}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submit / Result Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {!isSubmitted ? (
                <button
                  type="button"
                  onClick={() => setIsSubmitted(true)}
                  disabled={Object.keys(selectedAnswers).length < 3}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 text-white text-sm font-bold shadow-sm transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Chấm điểm ngay ({Object.keys(selectedAnswers).length}/3 câu)
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    className={`px-4 py-2 rounded-xl text-sm font-extrabold border ${
                      score === 3
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-900 border-amber-200'
                    }`}
                  >
                    Kết quả: {score}/3 câu đúng {score === 3 ? '🎉 Xuất sắc!' : '— Chuyển Bước 2 soi Script ngay!'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAnswers({});
                      setIsSubmitted(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Làm lại
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStep(2)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                  >
                    Sang Bước 2: Soi Script &amp; Paraphrase →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================== STEP 2: SOI SCRIPT 3 VÙNG & PARAPHRASE ===================== */}
        {activeStep === 2 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3">
              <div className="text-xs text-slate-700">
                <strong>Kẻ 3 vùng &amp; Bắt đèn báo rẽ:</strong> Bấm vào <strong>bất kỳ câu nào</strong> để nghe đọc lẻ câu đó. Từ tô vàng là{' '}
                <mark className="bg-amber-200 px-1 rounded font-bold">đèn báo rẽ ETS</mark> đứng ngay trước đáp án!
              </div>
              <button
                type="button"
                onClick={() => setShowViTranslation((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 shrink-0"
              >
                {showViTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showViTranslation ? 'Ẩn dịch tiếng Việt' : 'Hiện dịch tiếng Việt'}
              </button>
            </div>

            {/* 3-Zone Transcript */}
            <div className="space-y-3">
              {([1, 2, 3] as const).map((zoneNum) => {
                const linesInZone = currentLesson.transcript.filter((l) => l.zone === zoneNum);
                if (linesInZone.length === 0) return null;
                const zoneColors = {
                  1: 'border-l-blue-600 bg-blue-50/30',
                  2: 'border-l-amber-500 bg-amber-50/25',
                  3: 'border-l-emerald-600 bg-emerald-50/30',
                }[zoneNum];
                const badgeColors = {
                  1: 'bg-blue-100 text-blue-800',
                  2: 'bg-amber-100 text-amber-900',
                  3: 'bg-emerald-100 text-emerald-800',
                }[zoneNum];

                return (
                  <div
                    key={zoneNum}
                    className={`rounded-xl border border-slate-200 border-l-4 ${zoneColors} p-3.5 space-y-2`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${badgeColors}`}>
                        Vùng {zoneNum} — Đáp án Câu {zoneNum}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        Bấm vào câu để nghe lại
                      </span>
                    </div>

                    <div className="space-y-2">
                      {linesInZone.map((line) => {
                        const isSpeakingThis = speech.activeLineId === line.id;
                        return (
                          <button
                            key={line.id}
                            type="button"
                            onClick={() => speech.speakLine(line, currentLesson.id)}
                            className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                              isSpeakingThis
                                ? 'bg-blue-600/10 border-blue-500 ring-2 ring-blue-500/20'
                                : 'bg-white border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/30'
                            }`}
                          >
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-extrabold shrink-0 mt-0.5 ${
                                line.speaker === 'Man'
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : line.speaker === 'Woman'
                                    ? 'bg-pink-100 text-pink-800'
                                    : 'bg-slate-800 text-white'
                              }`}
                            >
                              <Volume2 className="w-3 h-3" />
                              {line.speaker}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-[13.5px] leading-relaxed text-slate-800">
                                {highlightTurnSignals(line.text)}
                              </p>
                              {showViTranslation && line.translationVi && (
                                <p className="text-xs text-slate-500 mt-1.5 pt-1.5 border-t border-slate-100 italic">
                                  🇻🇳 {line.translationVi}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Paraphrase Comparison Table */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  Bảng đối chiếu Paraphrase chuẩn ETS của bài này ({currentLesson.paraphrasePairs.length} cặp)
                </h4>
                <span className="text-[11px] text-slate-500">Bấm ★ để lưu vào Kho Phản Xạ</span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase">
                      <th className="py-2.5 px-3.5">Audio nói gì...</th>
                      <th className="py-2.5 px-3.5">Đáp án Paraphrase (ABCD)</th>
                      <th className="py-2.5 px-3.5">Nghĩa bật nhanh</th>
                      <th className="py-2.5 px-3 text-right">Nghe / Lưu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {currentLesson.paraphrasePairs.map((pair) => {
                      const starred = isStarred(pair.paraphraseId);
                      return (
                        <tr key={pair.paraphraseId} className="hover:bg-blue-50/30">
                          <td className="py-2.5 px-3.5 text-slate-600 italic">"{pair.audio}"</td>
                          <td className="py-2.5 px-3.5 font-extrabold text-blue-800">{pair.abcd}</td>
                          <td className="py-2.5 px-3.5 font-medium text-slate-700">{pair.meaningVi}</td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => speech.speakText(`${pair.audio}. ${pair.abcd}`, 1.0)}
                                className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                                title="Nghe cả cặp Paraphrase"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleStar(pair.paraphraseId)}
                                className={`p-1.5 rounded-lg border transition ${
                                  starred
                                    ? 'bg-amber-100 border-amber-300 text-amber-600'
                                    : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
                                }`}
                                title="Đánh dấu sao (*) từ hay khựng"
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
          </div>
        )}

        {/* ===================== STEP 3: x1.25 SHADOWING, NGỤ Ý & KHUÔN MẪU ===================== */}
        {activeStep === 3 && (
          <div className="space-y-4">
            {/* High-speed Shadowing Box */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                    <Zap className="w-3.5 h-3.5" />
                    Shadowing tốc độ cao x1.25 — Ép não bật nghĩa trực tiếp
                  </span>
                  <h4 className="text-sm font-bold text-white mt-1">
                    Nghe và nhẩm theo từng câu được highlight theo thời gian thực ở tốc độ x1.25
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      speech.setRate(1.25);
                      speech.playLesson(currentLesson.transcript, currentLesson.id, 1.25);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Chạy Shadowing x1.25
                  </button>
                  {speech.isPlaying && (
                    <button
                      type="button"
                      onClick={speech.stop}
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
                    >
                      Dừng
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {currentLesson.transcript.map((line) => {
                  const isActive = speech.activeLineId === line.id;
                  return (
                    <div
                      key={line.id}
                      onClick={() => speech.speakLine(line, currentLesson.id, 1.25)}
                      className={`cursor-pointer rounded-xl px-3.5 py-2.5 text-xs leading-relaxed transition-all border ${
                        isActive
                          ? 'bg-blue-500/25 border-blue-400 text-white font-semibold scale-[1.01]'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span className="font-extrabold text-blue-300 mr-2">[{line.speaker}]</span>
                      {line.text}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Implied Meaning OR Part 4 Template Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {impliedScenario ? (
                <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-orange-600" />
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-orange-900">
                      Kịch bản Ngụ ý #{impliedScenario.id}: {impliedScenario.title.replace(/^\d+\.\s*/, '')}
                    </h4>
                  </div>
                  {currentLesson.impliedQuote && (
                    <div className="bg-white border border-orange-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 italic">
                      Câu trong ngoặc kép: {currentLesson.impliedQuote}
                    </div>
                  )}
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {currentLesson.impliedAnalysisVi}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[11px] font-bold text-orange-800">Động từ bật nhanh:</span>
                    {impliedScenario.keyVerbs.map((v) => (
                      <span
                        key={v}
                        className="px-2 py-0.5 rounded-md bg-orange-600 text-white text-[11px] font-bold"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              ) : part4Template ? (
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-indigo-950">
                      Khuôn mẫu Part 4: {part4Template.nameVi} ({part4Template.nameEn})
                    </h4>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    <li>
                      <strong className="text-blue-700">Vùng 1 (2 câu đầu):</strong> {part4Template.zone1}
                    </li>
                    <li>
                      <strong className="text-amber-700">Vùng 2 (Phần giữa):</strong> {part4Template.zone2}
                    </li>
                    <li>
                      <strong className="text-emerald-700">Vùng 3 (2 câu cuối):</strong> {part4Template.zone3}
                    </li>
                  </ul>
                </div>
              ) : (
                <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-600" />
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-blue-950">
                      Cấu trúc hội thoại Part 3 chuẩn ETS
                    </h4>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Luôn chia đều tai nghe theo 3 vùng: <strong>Vùng 1</strong> bắt nghề nghiệp / địa điểm / mục đích;{' '}
                    <strong>Vùng 2</strong> bắt đèn báo rẽ (Actually, However, Unfortunately) để chốt vấn đề;{' '}
                    <strong>Vùng 3</strong> dán mắt vào <em>I&apos;ll / Why don&apos;t we / Please</em> cho câu hành động tiếp theo.
                  </p>
                </div>
              )}

              {/* ETS Trap Analysis Box */}
              <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <h4 className="text-xs font-extrabold uppercase tracking-wide text-rose-900">
                    Bắt bệnh &amp; Bẫy từ lặp ETS của bài này
                  </h4>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {currentLesson.trapAnalysisVi}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ===================== STEP 4: NỐI CẶP PHẢN XẠ 2S ===================== */}
        {activeStep === 4 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3">
              <div>
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
                  Mini-game Chốt Bài: Ghép Audio nói ↔ Đáp án Paraphrase ABCD
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Chọn 1 cụm bên trái (Audio), sau đó bấm nhanh đáp án Paraphrase tương ứng bên phải. Ghép hết để tự động chốt hoàn thành bài!
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-slate-800 tabular-nums">
                  <Timer className="w-3.5 h-3.5 text-blue-600" />
                  {(elapsedMs / 1000).toFixed(1)}s
                </div>
                <button
                  type="button"
                  onClick={resetMatching}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Chơi lại
                </button>
              </div>
            </div>

            {matchedPairIds.length === currentLesson.paraphrasePairs.length ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-600 text-white shadow-md">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-base font-extrabold text-emerald-950">
                  Tuyệt vời! Bạn đã chốt xong Bài {currentLesson.orderInDay} trong {(elapsedMs / 1000).toFixed(1)} giây!
                </h4>
                <p className="text-xs text-emerald-800">
                  Tốc độ trung bình:{' '}
                  <strong>
                    {(elapsedMs / 1000 / Math.max(1, currentLesson.paraphrasePairs.length)).toFixed(1)} giây/cặp
                  </strong>{' '}
                  • Bài học đã được tự động đánh dấu hoàn thành trên thanh tiến độ.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={resetMatching}
                    className="px-4 py-2 rounded-xl border border-emerald-300 bg-white text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition"
                  >
                    Luyện nối lại cho nhanh hơn
                  </button>
                  {hasNextLesson && (
                    <button
                      type="button"
                      onClick={onNextLesson}
                      className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
                    >
                      Chuyển sang bài tiếp theo →
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left Column: Audio */}
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 px-1">
                    🎧 Cột 1: Audio nói trong băng
                  </div>
                  {currentLesson.paraphrasePairs.map((pair, idx) => {
                    const isMatched = matchedPairIds.includes(pair.paraphraseId);
                    const isSelected = selectedAudioIdx === idx;
                    const isWrong = wrongFlash?.audioIdx === idx;

                    return (
                      <button
                        key={pair.paraphraseId}
                        type="button"
                        disabled={isMatched}
                        onClick={() => {
                          if (matchStartTime === null) setMatchStartTime(Date.now());
                          setSelectedAudioIdx(idx);
                          speech.speakText(pair.audio, 1.0);
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-between gap-2 ${
                          isMatched
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-65 line-through'
                            : isWrong
                              ? 'bg-rose-50 border-rose-500 text-rose-800'
                              : isSelected
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                                : 'bg-white border-slate-200 hover:border-blue-400 text-slate-800'
                        }`}
                      >
                        <span>&ldquo;{pair.audio}&rdquo;</span>
                        <Volume2 className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-white' : 'text-blue-500'}`} />
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: ABCD */}
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 px-1">
                    🎯 Cột 2: Đáp án Paraphrase (ABCD)
                  </div>
                  {shuffledAbcdPairs.map((pair, idx) => {
                    const isMatched = matchedPairIds.includes(pair.paraphraseId);
                    const isWrong = wrongFlash?.abcdIdx === idx;

                    return (
                      <button
                        key={pair.paraphraseId}
                        type="button"
                        disabled={isMatched || selectedAudioIdx === null}
                        onClick={() => handleMatchAttempt(pair.paraphraseId, idx)}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all ${
                          isMatched
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-65'
                            : isWrong
                              ? 'bg-rose-50 border-rose-500 text-rose-800'
                              : selectedAudioIdx !== null
                                ? 'bg-blue-50/40 border-blue-300 hover:bg-blue-100/70 text-slate-900 cursor-pointer'
                                : 'bg-slate-50 border-slate-200 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <div className="font-extrabold">{pair.abcd}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{pair.meaningVi}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* CARD 4 FOOTER (Matches screenshot exactly!) */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSwitchMode('drills')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition"
            >
              <span>🎯</span>
              <span>Luyện 58 Nghề &amp; Câu 1-2-3 ngày này</span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchMode('speed-translate')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-rose-700 text-xs font-bold transition"
            >
              <span>⚡</span>
              <span>Dịch nhanh 3 câu × 5s</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleCompleted(currentLesson.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                isCurrentDone
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isCurrentDone ? 'Đã hoàn thành' : 'Đánh dấu xong'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              speech.stop();
              onNextLesson();
            }}
            disabled={!hasNextLesson}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 transition"
          >
            <span>Chuyển sang bài tiếp theo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
