import React from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Flame,
  Pin,
  Target,
  UserCheck,
} from 'lucide-react';
import { DayMeta, DayNumber, StudyMode } from '../types';
import { DAY_METAS } from '../data/paraphrases';
import { LESSONS_BY_DAY } from '../data/lessons';

interface RoadmapNavCardProps {
  selectedDay: DayNumber;
  onSelectDay: (day: DayNumber) => void;
  studyMode: StudyMode;
  onSelectMode: (mode: StudyMode) => void;
  completedLessons: string[];
  dayParaphraseCount: number;
  dayOccupationCount: number;
  dayLongETSCount: number;
  onOpenCoverageModal: () => void;
}

export const RoadmapNavCard: React.FC<RoadmapNavCardProps> = ({
  selectedDay,
  onSelectDay,
  studyMode,
  onSelectMode,
  completedLessons,
  dayParaphraseCount,
  dayOccupationCount,
  dayLongETSCount,
  onOpenCoverageModal,
}) => {
  const currentMeta: DayMeta = DAY_METAS.find((d) => d.day === selectedDay) || DAY_METAS[0];
  const currentDayLessons = LESSONS_BY_DAY[selectedDay];
  const dayDoneCount = currentDayLessons.filter((l) => completedLessons.includes(l.id)).length;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
      {/* Top Heading Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
          <h2 className="text-[13px] sm:text-sm font-extrabold text-slate-900 tracking-wide uppercase">
            LỘ TRÌNH 6 NGÀY CHUẨN ETS — PHỦ 100% 175 PARAPHRASE &amp; 58 NGHỀ NGHIỆP
          </h2>
        </div>
        <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-2.5 py-1 rounded-full">
          Ngày {selectedDay}: {dayDoneCount}/{currentDayLessons.length} bài hoàn thành
        </span>
      </div>

      {/* Day 1 -> Day 6 Switcher Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {DAY_METAS.map((meta) => {
          const isActive = meta.day === selectedDay;
          const lessonsOfDay = LESSONS_BY_DAY[meta.day];
          const doneOfDay = lessonsOfDay.filter((l) => completedLessons.includes(l.id)).length;
          const allDone = doneOfDay === lessonsOfDay.length && lessonsOfDay.length > 0;

          return (
            <button
              key={meta.day}
              type="button"
              onClick={() => onSelectDay(meta.day)}
              className={`text-left px-3 py-2.5 rounded-xl border transition-all ${
                isActive
                  ? 'bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                  : 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-100/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-xs font-extrabold ${
                    isActive ? 'text-blue-700' : 'text-slate-800'
                  }`}
                >
                  Ngày {meta.day}
                </span>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                    allDone
                      ? 'bg-emerald-100 text-emerald-700'
                      : isActive
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {doneOfDay}/{lessonsOfDay.length}
                </span>
              </div>
              <p
                className={`text-[11px] font-medium truncate mt-0.5 ${
                  isActive ? 'text-blue-800' : 'text-slate-500'
                }`}
              >
                {meta.shortTitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Stats Badges + Coverage Map Button */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Paraphrase: 100% ({dayParaphraseCount} cụm)
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
            <UserCheck className="w-3.5 h-3.5 text-blue-600" />
            Nghề nghiệp: 100% ({dayOccupationCount} nghề)
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200/80">
            <Target className="w-3.5 h-3.5 text-orange-600" />
            Ngụ ý: #{currentMeta.impliedIds[0]}–#{currentMeta.impliedIds[1]}
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
            <Flame className="w-3.5 h-3.5 text-rose-500" />
            {dayLongETSCount} Đề dài ETS
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenCoverageModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-50/70 hover:bg-blue-100 text-blue-700 border border-blue-200 transition shadow-2xs"
        >
          <ClipboardList className="w-3.5 h-3.5" />
          Xem bản đồ phủ 100% Từ &amp; Nghề ngày này
        </button>
      </div>

      {/* Mode Selection Label + 3-Column Mode Cards */}
      <div className="space-y-2.5 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
          <Pin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span>CHỌN PHẦN HỌC TRONG NGÀY (GỘP GỌN 1 NƠI — HỌC THEO THỨ TỰ 1 → 2 → 3):</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Mode [1] */}
          <button
            type="button"
            onClick={() => onSelectMode('lessons')}
            className={`text-left rounded-2xl p-4 border transition-all ${
              studyMode === 'lessons'
                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                : 'bg-slate-50/80 hover:bg-slate-100/90 text-slate-800 border-slate-200/90'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded text-[11px] font-extrabold ${
                  studyMode === 'lessons'
                    ? 'bg-white/20 text-white'
                    : 'bg-blue-600 text-white'
                }`}
              >
                1
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wide">
                BÀI NGHE 4 BƯỚC + ĐỀ DÀI ETS
              </span>
            </div>
            <p
              className={`text-[11px] mt-1.5 leading-relaxed ${
                studyMode === 'lessons' ? 'text-blue-100' : 'text-slate-500'
              }`}
            >
              7–8 bài/ngày • Phủ 100% Paraphrase + Đề dài 150–180 từ
            </p>
          </button>

          {/* Mode [2] */}
          <button
            type="button"
            onClick={() => onSelectMode('drills')}
            className={`text-left rounded-2xl p-4 border transition-all ${
              studyMode === 'drills'
                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                : 'bg-slate-50/80 hover:bg-slate-100/90 text-slate-800 border-slate-200/90'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded text-[11px] font-extrabold ${
                  studyMode === 'drills'
                    ? 'bg-white/20 text-white'
                    : 'bg-blue-600 text-white'
                }`}
              >
                2
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wide">
                LUYỆN DÀI CÂU 1-2-3 &amp; 100% NGHỀ
              </span>
            </div>
            <p
              className={`text-[11px] mt-1.5 leading-relaxed ${
                studyMode === 'drills' ? 'text-blue-100' : 'text-slate-500'
              }`}
            >
              9–10 nghề/ngày + Câu 2 (Động/Trạng từ) + Câu 3 (Next)
            </p>
          </button>

          {/* Mode [3] */}
          <button
            type="button"
            onClick={() => onSelectMode('speed-translate')}
            className={`text-left rounded-2xl p-4 border transition-all ${
              studyMode === 'speed-translate'
                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                : 'bg-slate-50/80 hover:bg-slate-100/90 text-slate-800 border-slate-200/90'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded text-[11px] font-extrabold ${
                  studyMode === 'speed-translate'
                    ? 'bg-white/20 text-white'
                    : 'bg-blue-600 text-white'
                }`}
              >
                3
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wide">
                DỊCH NHANH 3 CÂU × 5S (HÀNG DỌC)
              </span>
            </div>
            <p
              className={`text-[11px] mt-1.5 leading-relaxed ${
                studyMode === 'speed-translate' ? 'text-blue-100' : 'text-slate-500'
              }`}
            >
              Gạch Key note + Chạm từng chữ dịch nhanh chuẩn đề
            </p>
          </button>
        </div>
      </div>
    </section>
  );
};
