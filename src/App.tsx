import React, { useMemo, useState } from 'react';
import { DayNumber, MainTab, StudyMode } from './types';
import { ALL_LESSONS, LESSONS_BY_DAY } from './data/lessons';
import { DAY_METAS, PARAPHRASES } from './data/paraphrases';
import { OCCUPATIONS } from './data/occupations';
import { useSpeech } from './hooks/useSpeech';
import { useProgress } from './hooks/useProgress';
import { Header } from './components/Header';
import { RoadmapNavCard } from './components/RoadmapNavCard';
import { LessonWorkspace } from './components/LessonWorkspace';
import { Mode2OccupationDrills } from './components/Mode2OccupationDrills';
import { Mode3SpeedTranslate } from './components/Mode3SpeedTranslate';
import { ReflexVaultTab } from './components/ReflexVaultTab';
import { CoverageModal } from './components/CoverageModal';

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('roadmap');
  const [selectedDay, setSelectedDay] = useState<DayNumber>(1);
  const [studyMode, setStudyMode] = useState<StudyMode>('lessons');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(LESSONS_BY_DAY[1][0].id);
  const [isCoverageOpen, setIsCoverageOpen] = useState(false);

  const speech = useSpeech();
  const progress = useProgress();

  const dayLessons = LESSONS_BY_DAY[selectedDay];
  const dayMeta = DAY_METAS.find((d) => d.day === selectedDay) || DAY_METAS[0];

  const dayParaphrases = useMemo(
    () => PARAPHRASES.filter((p) => p.day === selectedDay),
    [selectedDay],
  );
  const dayOccupations = useMemo(
    () => OCCUPATIONS.filter((o) => o.day === selectedDay),
    [selectedDay],
  );
  const dayLongETSCount = useMemo(
    () => dayLessons.filter((l) => l.isLongETS).length,
    [dayLessons],
  );

  const currentLesson = useMemo(() => {
    return dayLessons.find((l) => l.id === selectedLessonId) || dayLessons[0];
  }, [dayLessons, selectedLessonId]);

  const currentGlobalIndex = useMemo(
    () => ALL_LESSONS.findIndex((l) => l.id === currentLesson.id),
    [currentLesson.id],
  );

  const hasNextLesson = currentGlobalIndex >= 0 && currentGlobalIndex < ALL_LESSONS.length - 1;

  const handleSelectDay = (day: DayNumber) => {
    speech.stop();
    setSelectedDay(day);
    setSelectedLessonId(LESSONS_BY_DAY[day][0].id);
  };

  const handleNextLesson = () => {
    if (!hasNextLesson) return;
    const next = ALL_LESSONS[currentGlobalIndex + 1];
    speech.stop();
    setSelectedDay(next.day);
    setSelectedLessonId(next.id);
    setStudyMode('lessons');
  };

  const handleJumpToLesson = (lessonId: string) => {
    const found = ALL_LESSONS.find((l) => l.id === lessonId);
    if (!found) return;
    speech.stop();
    setActiveTab('roadmap');
    setSelectedDay(found.day);
    setSelectedLessonId(found.id);
    setStudyMode('lessons');
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-800 flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          speech.stop();
          setActiveTab(tab);
        }}
        completedCount={progress.completedLessons.length}
        totalLessons={ALL_LESSONS.length}
        voices={speech.voices}
        selectedVoiceURI={speech.selectedVoiceURI}
        onVoiceChange={speech.setSelectedVoiceURI}
        starredCount={progress.starredIds.length}
      />

      <main className="max-w-6xl w-full mx-auto px-4 py-5 flex-1 space-y-4">
        {activeTab === 'roadmap' ? (
          <>
            <RoadmapNavCard
              selectedDay={selectedDay}
              onSelectDay={handleSelectDay}
              studyMode={studyMode}
              onSelectMode={(mode) => {
                speech.stop();
                setStudyMode(mode);
              }}
              completedLessons={progress.completedLessons}
              dayParaphraseCount={dayParaphrases.length}
              dayOccupationCount={dayOccupations.length}
              dayLongETSCount={dayLongETSCount}
              onOpenCoverageModal={() => setIsCoverageOpen(true)}
            />

            {studyMode === 'lessons' && (
              <LessonWorkspace
                selectedDay={selectedDay}
                dayLessons={dayLessons}
                currentLesson={currentLesson}
                onSelectLesson={setSelectedLessonId}
                onNextLesson={handleNextLesson}
                hasNextLesson={hasNextLesson}
                onSwitchMode={(mode) => {
                  speech.stop();
                  setStudyMode(mode);
                }}
                completedLessons={progress.completedLessons}
                onMarkCompleted={progress.markLessonCompleted}
                onToggleCompleted={progress.toggleLessonCompleted}
                isStarred={progress.isStarred}
                onToggleStar={progress.toggleStar}
                speech={speech}
              />
            )}

            {studyMode === 'drills' && (
              <Mode2OccupationDrills
                selectedDay={selectedDay}
                isStarred={progress.isStarred}
                onToggleStar={progress.toggleStar}
                onSpeak={speech.speakText}
                onSwitchMode={(mode) => {
                  speech.stop();
                  setStudyMode(mode);
                }}
              />
            )}

            {studyMode === 'speed-translate' && (
              <Mode3SpeedTranslate
                selectedDay={selectedDay}
                dayLessons={dayLessons}
                currentLesson={currentLesson}
                onSelectLesson={setSelectedLessonId}
                onSpeak={speech.speakText}
                onSwitchMode={(mode) => {
                  speech.stop();
                  setStudyMode(mode);
                }}
              />
            )}
          </>
        ) : (
          <ReflexVaultTab
            isStarred={progress.isStarred}
            onToggleStar={progress.toggleStar}
            onSpeak={speech.speakText}
          />
        )}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 py-4 text-center text-[11px] text-slate-400">
        TOEIC Listening Reflex • 100% Client-Side (Web Speech API + localStorage) • Phủ 100% 175 Paraphrase, 58 Nghề Nghiệp, 12 Ngụ Ý &amp; 6 Khuôn Mẫu Part 4
      </footer>

      <CoverageModal
        isOpen={isCoverageOpen}
        onClose={() => setIsCoverageOpen(false)}
        dayMeta={dayMeta}
        dayParaphrases={dayParaphrases}
        dayOccupations={dayOccupations}
        dayLessons={dayLessons}
        onJumpToLesson={handleJumpToLesson}
        onJumpToDrills={() => {
          setActiveTab('roadmap');
          setStudyMode('drills');
        }}
        onSpeak={speech.speakText}
      />
    </div>
  );
}

export default App;
