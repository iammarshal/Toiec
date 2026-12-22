import React from 'react';
import { CheckCircle2, ClipboardList, Target, UserCheck, Volume2, X } from 'lucide-react';
import { DayMeta, DayNumber, ListeningLesson, OccupationItem, ParaphraseItem } from '../types';
import { IMPLIED_MEANING_SCENARIOS } from '../data/impliedMeanings';

interface CoverageModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayMeta: DayMeta;
  dayParaphrases: ParaphraseItem[];
  dayOccupations: OccupationItem[];
  dayLessons: ListeningLesson[];
  onJumpToLesson: (lessonId: string) => void;
  onJumpToDrills: () => void;
  onSpeak: (text: string) => void;
}

export const CoverageModal: React.FC<CoverageModalProps> = ({
  isOpen,
  onClose,
  dayMeta,
  dayParaphrases,
  dayOccupations,
  dayLessons,
  onJumpToLesson,
  onJumpToDrills,
  onSpeak,
}) => {
  if (!isOpen) return null;

  const dayImplied = IMPLIED_MEANING_SCENARIOS.filter((s) => s.day === (dayMeta.day as DayNumber));

  const findLessonsForParaphrase = (pid: string) =>
    dayLessons.filter((l) => l.coveredParaphraseIds.includes(pid));

  const findLessonsForOccupation = (oid: string) =>
    dayLessons.filter((l) => l.coveredOccupationIds.includes(oid));

  const coveredParaphraseCount = dayParaphrases.filter(
    (p) => findLessonsForParaphrase(p.id).length > 0,
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-blue-950 text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-blue-300" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">
                Bản Đồ Phủ 100% Từ & Nghề — Ngày {dayMeta.day} ({dayMeta.dateLabel})
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Phủ {coveredParaphraseCount}/{dayParaphrases.length} cụm Paraphrase •{' '}
                {dayOccupations.length}/{dayOccupations.length} Nghề nghiệp • 2 Kịch bản Ngụ ý
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Đóng bản đồ phủ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* 1. Implied Meaning Scenarios */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-orange-600" />
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                2 Kịch Bản Ngụ Ý Ngày {dayMeta.day} (Phủ 100%)
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {dayImplied.map((sc) => {
                const matchedLesson = dayLessons.find((l) => l.impliedScenarioId === sc.id);
                return (
                  <div
                    key={sc.id}
                    className="rounded-xl border border-orange-200 bg-orange-50/60 p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-orange-800">
                          Ngụ ý #{sc.id}: {sc.title.replace(/^\d+\.\s*/, '')}
                        </span>
                        {matchedLesson && (
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToLesson(matchedLesson.id);
                              onClose();
                            }}
                            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition shrink-0"
                          >
                            Bài {matchedLesson.orderInDay} →
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 mt-1.5">
                        <strong>Phản xạ:</strong> {sc.reflexVi} ({sc.keyVerbs.join(', ')})
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 italic">
                        VD: {sc.examples.join(' • ')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. Paraphrases Table */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                  Toàn Bộ {dayParaphrases.length} Cụm Paraphrase & Chủ Đề Ngày {dayMeta.day}
                </h3>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {coveredParaphraseCount}/{dayParaphrases.length} phủ trong bài nghe
              </span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2.5 px-3 w-10">#</th>
                    <th className="py-2.5 px-3">Đáp án ABCD / Cụm ETS</th>
                    <th className="py-2.5 px-3">Nghĩa bật nhanh</th>
                    <th className="py-2.5 px-3">Audio hay nói</th>
                    <th className="py-2.5 px-3 text-right">Xuất hiện tại</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {dayParaphrases.map((item, idx) => {
                    const matched = findLessonsForParaphrase(item.id);
                    return (
                      <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="py-2 px-3 text-slate-400 font-semibold">{idx + 1}</td>
                        <td className="py-2 px-3 font-bold text-slate-900">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSpeak(item.abcd)}
                              className="text-blue-500 hover:text-blue-700 shrink-0"
                              title="Nghe phát âm"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <span>{item.abcd}</span>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-slate-700">{item.meaningVi}</td>
                        <td className="py-2 px-3 text-slate-500 italic">{item.audioPhrases}</td>
                        <td className="py-2 px-3 text-right">
                          <div className="flex flex-wrap justify-end gap-1">
                            {matched.map((lesson) => (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => {
                                  onJumpToLesson(lesson.id);
                                  onClose();
                                }}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[11px] hover:bg-blue-600 hover:text-white transition"
                              >
                                Bài {lesson.orderInDay} ({lesson.part.replace('PART ', 'P')})
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. Occupations Table */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                  {dayOccupations.length} Nghề Nghiệp Ngày {dayMeta.day} (Trong bộ 58 Nghề ETS)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  onJumpToDrills();
                  onClose();
                }}
                className="text-xs font-bold text-blue-700 hover:underline"
              >
                Mở Chế độ [2] Luyện 100% Nghề →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {dayOccupations.map((occ) => {
                const matched = findLessonsForOccupation(occ.id);
                return (
                  <div
                    key={occ.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => onSpeak(occ.occupationEn)}
                          className="text-blue-600 hover:text-blue-800 shrink-0"
                          title="Nghe tên nghề"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold text-xs text-slate-900">{occ.occupationEn}</span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                          {occ.source === 'PhuLucA4' ? 'Phụ lục A4' : 'Phần V'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{occ.meaningVi}</p>
                      <p className="text-[11px] text-slate-500 italic mt-0.5 truncate">
                        Tín hiệu: {occ.signals}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {matched.length > 0 ? (
                        matched.map((lesson) => (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => {
                              onJumpToLesson(lesson.id);
                              onClose();
                            }}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px] hover:bg-emerald-600 hover:text-white transition"
                          >
                            Bài {lesson.orderInDay}
                          </button>
                        ))
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onJumpToDrills();
                            onClose();
                          }}
                          className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-[11px] hover:bg-indigo-600 hover:text-white transition"
                        >
                          Chế độ [2]
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
