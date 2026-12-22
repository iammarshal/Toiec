import React, { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Target,
  Timer,
  UserCheck,
  Volume2,
  Zap,
} from 'lucide-react';
import { DayNumber } from '../types';
import { PARAPHRASES } from '../data/paraphrases';
import { OCCUPATIONS } from '../data/occupations';
import { IMPLIED_MEANING_SCENARIOS } from '../data/impliedMeanings';
import { PART4_TEMPLATES } from '../data/part4Templates';

type VaultCategory = 'paraphrase' | 'occupations' | 'implied' | 'part4';

interface ReflexVaultTabProps {
  isStarred: (id: string) => boolean;
  onToggleStar: (id: string) => void;
  onSpeak: (text: string, rate?: number) => void;
}

interface FlashcardItem {
  id: string;
  dayLabel: string;
  frontTitle: string;
  frontSub: string;
  backMain: string;
  backSub: string;
  speakPrompt: string;
  speakAnswer: string;
}

export const ReflexVaultTab: React.FC<ReflexVaultTabProps> = ({
  isStarred,
  onToggleStar,
  onSpeak,
}) => {
  const [category, setCategory] = useState<VaultCategory>('paraphrase');
  const [dayFilter, setDayFilter] = useState<DayNumber | 'all'>('all');
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [search, setSearch] = useState('');

  // Column hiding toggles
  const [hideMeaning, setHideMeaning] = useState(false);
  const [hideAbcd, setHideAbcd] = useState(false);

  // Flashcard 2-second countdown mode
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [cardRevealed, setCardRevealed] = useState(false);
  const [countdownMs, setCountdownMs] = useState(2000);
  const [countdownActive, setCountdownActive] = useState(false);

  const q = search.trim().toLowerCase();

  const filteredParaphrases = useMemo(() => {
    return PARAPHRASES.filter((p) => {
      if (dayFilter !== 'all' && p.day !== dayFilter) return false;
      if (onlyStarred && !isStarred(p.id)) return false;
      if (q) {
        const hay = `${p.abcd} ${p.meaningVi} ${p.audioPhrases} ${p.category} ${p.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dayFilter, onlyStarred, isStarred, q]);

  const filteredOccupations = useMemo(() => {
    return OCCUPATIONS.filter((o) => {
      if (dayFilter !== 'all' && o.day !== dayFilter) return false;
      if (onlyStarred && !isStarred(o.id)) return false;
      if (q) {
        const hay = `${o.occupationEn} ${o.meaningVi} ${o.signals} ${o.field}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dayFilter, onlyStarred, isStarred, q]);

  const filteredImplied = useMemo(() => {
    return IMPLIED_MEANING_SCENARIOS.filter((s) => {
      if (dayFilter !== 'all' && s.day !== dayFilter) return false;
      const starKey = `implied-${s.id}`;
      if (onlyStarred && !isStarred(starKey)) return false;
      if (q) {
        const hay = `${s.title} ${s.examples.join(' ')} ${s.etsContext} ${s.reflexVi} ${s.keyVerbs.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dayFilter, onlyStarred, isStarred, q]);

  const filteredTemplates = useMemo(() => {
    return PART4_TEMPLATES.filter((t) => {
      const starKey = `tpl-${t.id}`;
      if (onlyStarred && !isStarred(starKey)) return false;
      if (q) {
        const hay = `${t.nameVi} ${t.nameEn} ${t.zone1} ${t.zone2} ${t.zone3}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [onlyStarred, isStarred, q]);

  // Build unified flashcard deck from active category + filters
  const flashcardDeck: FlashcardItem[] = useMemo(() => {
    if (category === 'paraphrase') {
      return filteredParaphrases.map((p) => ({
        id: p.id,
        dayLabel: `Ngày ${p.day} • ${p.category}`,
        frontTitle: p.audioPhrases,
        frontSub: '🎧 Audio hay nói kiểu này → Bật đáp án ABCD trong 2 giây!',
        backMain: p.abcd,
        backSub: p.meaningVi,
        speakPrompt: p.audioPhrases,
        speakAnswer: p.abcd,
      }));
    }
    if (category === 'occupations') {
      return filteredOccupations.map((o) => ({
        id: o.id,
        dayLabel: `Ngày ${o.day} • ${o.source === 'PhuLucA4' ? 'Phụ lục A4' : 'Phần V'}`,
        frontTitle: o.signals,
        frontSub: '👤 Từ tín hiệu Audio → Bật tên nghề tiếng Anh trong 2 giây!',
        backMain: o.occupationEn,
        backSub: o.meaningVi + (o.pronunciationTip ? ` (${o.pronunciationTip})` : ''),
        speakPrompt: o.signals,
        speakAnswer: o.occupationEn,
      }));
    }
    if (category === 'implied') {
      return filteredImplied.map((s) => ({
        id: `implied-${s.id}`,
        dayLabel: `Ngày ${s.day} • Kịch bản Ngụ ý #${s.id}`,
        frontTitle: s.examples.join('  /  '),
        frontSub: s.etsContext,
        backMain: `${s.reflexVi} (${s.keyVerbs.join(', ')})`,
        backSub: s.title,
        speakPrompt: s.examples[0] || s.title,
        speakAnswer: s.keyVerbs.join(', '),
      }));
    }
    return filteredTemplates.map((t) => ({
      id: `tpl-${t.id}`,
      dayLabel: `Khuôn mẫu Part 4 #${t.id}`,
      frontTitle: `${t.nameVi} (${t.nameEn})`,
      frontSub: 'Bật nhanh cấu trúc 3 Vùng đáp án (Câu 1 → Câu 2 → Câu 3)',
      backMain: `V1: ${t.zone1} | V2: ${t.zone2}`,
      backSub: `V3: ${t.zone3}`,
      speakPrompt: t.nameEn,
      speakAnswer: t.signalExamples.join('. '),
    }));
  }, [category, filteredParaphrases, filteredOccupations, filteredImplied, filteredTemplates]);

  useEffect(() => {
    setCardIdx(0);
    setCardRevealed(false);
    setCountdownMs(2000);
    setCountdownActive(false);
  }, [category, dayFilter, onlyStarred, search, flashcardMode]);

  useEffect(() => {
    if (!flashcardMode || !countdownActive || cardRevealed) return;
    if (countdownMs <= 0) {
      setCountdownActive(false);
      setCardRevealed(true);
      const card = flashcardDeck[cardIdx];
      if (card) onSpeak(card.speakAnswer, 0.95);
      return;
    }
    const id = window.setInterval(() => {
      setCountdownMs((prev) => Math.max(0, prev - 50));
    }, 50);
    return () => window.clearInterval(id);
  }, [flashcardMode, countdownActive, cardRevealed, countdownMs, flashcardDeck, cardIdx, onSpeak]);

  const currentCard = flashcardDeck[cardIdx];

  const advanceCard = (nextIndex: number) => {
    if (flashcardDeck.length === 0) return;
    const wrapped = (nextIndex + flashcardDeck.length) % flashcardDeck.length;
    setCardIdx(wrapped);
    setCardRevealed(false);
    setCountdownMs(2000);
    setCountdownActive(true);
    const nextCard = flashcardDeck[wrapped];
    if (nextCard) onSpeak(nextCard.speakPrompt, 1.0);
  };

  return (
    <div className="space-y-4">
      {/* Control Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-extrabold text-slate-900">
                Kho Phản Xạ 2 Giây — Toàn Bộ Dữ Liệu 2 File PDF Chuẩn ETS
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Tra cứu, che cột tự kiểm tra &amp; ép thẻ Flashcard 2 giây cho 175 Paraphrase, 58 Nghề nghiệp, 12 Kịch bản Ngụ ý &amp; 6 Khuôn mẫu Part 4.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFlashcardMode((v) => !v)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition shadow-sm ${
              flashcardMode
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Timer className="w-4 h-4" />
            {flashcardMode ? 'Quay về dạng Bảng tra cứu' : 'Bật Flashcard Đếm Ngược 2 Giây'}
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            { id: 'paraphrase' as const, label: '175 Paraphrase & Chủ đề', icon: Sparkles, count: PARAPHRASES.length },
            { id: 'occupations' as const, label: '58 Nghề Nghiệp ETS', icon: UserCheck, count: OCCUPATIONS.length },
            { id: 'implied' as const, label: '12 Kịch Bản Ngụ Ý', icon: Target, count: IMPLIED_MEANING_SCENARIOS.length },
            { id: 'part4' as const, label: '6 Khuôn Mẫu Part 4', icon: Layers, count: PART4_TEMPLATES.length },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-blue-600'}`} />
                  <span className="text-xs font-extrabold truncate">{tab.label}</span>
                </div>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filters Row: Day 1-6, Search, Starred, Column Hide */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {category !== 'part4' && (
              <>
                <button
                  type="button"
                  onClick={() => setDayFilter('all')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                    dayFilter === 'all'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Cả 6 ngày
                </button>
                {([1, 2, 3, 4, 5, 6] as DayNumber[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDayFilter(d)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                      dayFilter === d
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Ngày {d}
                  </button>
                ))}
              </>
            )}

            <button
              type="button"
              onClick={() => setOnlyStarred((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                onlyStarred
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-amber-50/70 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${onlyStarred ? 'fill-current' : ''}`} />
              Chỉ mục gắn sao (*)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!flashcardMode && (category === 'paraphrase' || category === 'occupations') && (
              <>
                <button
                  type="button"
                  onClick={() => setHideAbcd((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                    hideAbcd
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {hideAbcd ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  Che cột ABCD
                </button>
                <button
                  type="button"
                  onClick={() => setHideMeaning((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                    hideMeaning
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {hideMeaning ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  Che cột Nghĩa
                </button>
              </>
            )}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm từ, nghề, tín hiệu..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 w-48 sm:w-56"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FLASHCARD 2S MODE ===================== */}
      {flashcardMode ? (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          {flashcardDeck.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <p className="text-sm font-bold text-slate-700">
                Không có thẻ nào khớp bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOnlyStarred(false);
                  setSearch('');
                  setDayFilter('all');
                }}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            currentCard && (
              <div className="max-w-2xl mx-auto space-y-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
                    {currentCard.dayLabel}
                  </span>
                  <span className="font-extrabold text-slate-600 tabular-nums">
                    Thẻ {cardIdx + 1} / {flashcardDeck.length}
                  </span>
                </div>

                {/* 2s Countdown Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-600">Đồng hồ phản xạ 2 giây:</span>
                    <span
                      className={`tabular-nums ${
                        countdownMs === 0 ? 'text-rose-600' : 'text-blue-700'
                      }`}
                    >
                      {(countdownMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-75 ${
                        countdownMs < 700 ? 'bg-rose-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${(countdownMs / 2000) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Flashcard Surface */}
                <div className="rounded-2xl bg-[#0F172A] text-white p-7 text-center space-y-4 shadow-lg">
                  <div className="text-xs font-semibold text-blue-300">{currentCard.frontSub}</div>
                  <div className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
                    {currentCard.frontTitle}
                  </div>
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSpeak(currentCard.speakPrompt, 1.0)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Nghe gợi ý
                    </button>
                    {!countdownActive && !cardRevealed && (
                      <button
                        type="button"
                        onClick={() => {
                          setCountdownMs(2000);
                          setCountdownActive(true);
                          onSpeak(currentCard.speakPrompt, 1.0);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold transition"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Bắt đầu đếm 2s
                      </button>
                    )}
                  </div>

                  {/* Back Reveal Area */}
                  <div className="pt-4 border-t border-slate-800">
                    {cardRevealed ? (
                      <div className="space-y-2 animate-fadeIn">
                        <div className="text-lg sm:text-xl font-extrabold text-emerald-400">
                          {currentCard.backMain}
                        </div>
                        <div className="text-sm text-slate-300">{currentCard.backSub}</div>
                        <button
                          type="button"
                          onClick={() => onSpeak(currentCard.speakAnswer, 0.95)}
                          className="inline-flex items-center gap-1.5 mt-1 px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/30 text-xs font-bold"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Nghe đáp án
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setCardRevealed(true);
                          setCountdownActive(false);
                          onSpeak(currentCard.speakAnswer, 0.95);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition"
                      >
                        Lật đáp án ngay
                      </button>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => advanceCard(cardIdx - 1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700"
                  >
                    ← Thẻ trước
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!isStarred(currentCard.id)) onToggleStar(currentCard.id);
                        advanceCard(cardIdx + 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-extrabold transition"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      Khựng → Gắn sao (*) &amp; Tiếp
                    </button>

                    <button
                      type="button"
                      onClick={() => advanceCard(cardIdx + 1)}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm transition"
                    >
                      Bật mượt → Thẻ sau →
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </section>
      ) : (
        /* ===================== TABLE / GRID BROWSE MODE ===================== */
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          {category === 'paraphrase' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase">
                    <th className="py-3 px-3.5 w-16">Ngày</th>
                    <th className="py-3 px-3.5">Cụm đáp án (ABCD)</th>
                    <th className="py-3 px-3.5">Nghĩa bật nhanh</th>
                    <th className="py-3 px-3.5">Audio hay nói kiểu...</th>
                    <th className="py-3 px-3.5 text-right">Loa / Sao</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredParaphrases.map((item) => {
                    const starred = isStarred(item.id);
                    return (
                      <tr key={item.id} className="hover:bg-blue-50/30 group">
                        <td className="py-2.5 px-3.5">
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200/70 font-extrabold text-[11px]">
                            N{item.day}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 font-extrabold text-slate-900">
                          <span
                            className={
                              hideAbcd
                                ? 'blur-sm group-hover:blur-none transition cursor-pointer select-none'
                                : ''
                            }
                          >
                            {item.abcd}
                          </span>
                          <span className="block text-[10px] font-semibold text-slate-400">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 font-medium text-slate-700">
                          <span
                            className={
                              hideMeaning
                                ? 'blur-sm group-hover:blur-none transition cursor-pointer select-none'
                                : ''
                            }
                          >
                            {item.meaningVi}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 italic text-slate-600">
                          {item.audioPhrases}
                          {item.note && (
                            <span className="block not-italic text-[11px] text-indigo-600 font-medium mt-0.5">
                              💡 {item.note}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onSpeak(`${item.abcd}. ${item.audioPhrases}`, 1.0)}
                              className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                              title="Nghe phát âm"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleStar(item.id)}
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
                  {filteredParaphrases.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-500">
                        Không tìm thấy cụm Paraphrase phù hợp.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {category === 'occupations' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase">
                    <th className="py-3 px-3.5 w-20">Ngày / Nguồn</th>
                    <th className="py-3 px-3.5">Từ tín hiệu vang lên trong Audio</th>
                    <th className="py-3 px-3.5">Nghề nghiệp (Đáp án ABCD)</th>
                    <th className="py-3 px-3.5">Nghĩa bật nhanh</th>
                    <th className="py-3 px-3.5 text-right">Loa / Sao</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOccupations.map((occ) => {
                    const starred = isStarred(occ.id);
                    return (
                      <tr key={occ.id} className="hover:bg-blue-50/30 group">
                        <td className="py-2.5 px-3.5">
                          <div className="flex flex-col gap-1">
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-extrabold text-[11px] w-fit">
                              Ngày {occ.day}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400">
                              {occ.source === 'PhuLucA4' ? 'Phụ lục A4' : 'Phần V'}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3.5 italic text-slate-600">{occ.signals}</td>
                        <td className="py-2.5 px-3.5 font-extrabold text-slate-900">
                          <span
                            className={
                              hideAbcd
                                ? 'blur-sm group-hover:blur-none transition cursor-pointer select-none'
                                : ''
                            }
                          >
                            {occ.occupationEn}
                          </span>
                          {occ.pronunciationTip && (
                            <span className="block text-[10px] font-semibold text-amber-700 mt-0.5">
                              🗣️ {occ.pronunciationTip}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-700">
                          <span
                            className={
                              hideMeaning
                                ? 'blur-sm group-hover:blur-none transition cursor-pointer select-none'
                                : ''
                            }
                          >
                            {occ.meaningVi}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onSpeak(occ.occupationEn, 0.9)}
                              className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                              title="Nghe tên nghề"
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
                  {filteredOccupations.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-500">
                        Không tìm thấy nghề nghiệp phù hợp.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {category === 'implied' && (
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredImplied.map((sc) => {
                const starKey = `implied-${sc.id}`;
                const starred = isStarred(starKey);
                return (
                  <div
                    key={sc.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
                            Ngày {sc.day} • Kịch bản #{sc.id}
                          </span>
                          <h3 className="text-sm font-extrabold text-slate-900 mt-1">
                            {sc.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSpeak(sc.examples.join('. '), 0.95)}
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleStar(starKey)}
                            className={`p-1.5 rounded-lg border transition ${
                              starred
                                ? 'bg-amber-100 border-amber-300 text-amber-600'
                                : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${starred ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs italic text-blue-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                        {sc.examples.join('  •  ')}
                      </p>
                      <p className="text-xs text-slate-600">
                        <strong>Bối cảnh ETS:</strong> {sc.etsContext}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-emerald-700">
                        ⚡ {sc.reflexVi}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {sc.keyVerbs.map((v) => (
                          <span
                            key={v}
                            className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {category === 'part4' && (
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTemplates.map((tpl) => {
                const starKey = `tpl-${tpl.id}`;
                const starred = isStarred(starKey);
                return (
                  <div
                    key={tpl.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">{tpl.nameVi}</h3>
                        <span className="text-xs font-bold text-indigo-600">{tpl.nameEn}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onSpeak(tpl.signalExamples.join('. '), 0.95)}
                          className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                          title="Nghe câu tín hiệu mẫu"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleStar(starKey)}
                          className={`p-1.5 rounded-lg border transition ${
                            starred
                              ? 'bg-amber-100 border-amber-300 text-amber-600'
                              : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${starred ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-blue-50/80 border border-blue-200/70 text-slate-800">
                        <strong className="text-blue-800">Vùng 1 (2 câu đầu — Câu 1):</strong>{' '}
                        {tpl.zone1}
                      </div>
                      <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/70 text-slate-800">
                        <strong className="text-amber-900">Vùng 2 (Phần giữa — Câu 2):</strong>{' '}
                        {tpl.zone2}
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/70 text-slate-800">
                        <strong className="text-emerald-800">Vùng 3 (2 câu cuối — Câu 3):</strong>{' '}
                        {tpl.zone3}
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 italic">
                      Tín hiệu mở câu: {tpl.signalExamples.join('  •  ')}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
