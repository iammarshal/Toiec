export type DayNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type StudyMode = 'lessons' | 'drills' | 'speed-translate';

export type LessonStep = 1 | 2 | 3 | 4;

export type MainTab = 'roadmap' | 'vault';

export type PartType = 'PART 3' | 'PART 4';

export type SpeakerRole = 'Man' | 'Woman' | 'Man 2' | 'Woman 2' | 'Speaker';

export interface ParaphraseItem {
  id: string;
  day: DayNumber;
  category: string;
  abcd: string;
  meaningVi: string;
  audioPhrases: string;
  note?: string;
}

export interface OccupationItem {
  id: string;
  day: DayNumber;
  source: 'PhanV' | 'PhuLucA4';
  field: string;
  signals: string;
  occupationEn: string;
  meaningVi: string;
  pronunciationTip?: string;
  isHardPronunciation?: boolean;
}

export interface ImpliedMeaningScenario {
  id: number;
  day: DayNumber;
  title: string;
  examples: string[];
  etsContext: string;
  reflexVi: string;
  keyVerbs: string[];
}

export interface Part4Template {
  id: number;
  nameVi: string;
  nameEn: string;
  zone1: string;
  zone2: string;
  zone3: string;
  signalExamples: string[];
}

export interface TranscriptLine {
  id: string;
  speaker: SpeakerRole;
  text: string;
  zone: 1 | 2 | 3;
  turnSignals?: string[];
  translationVi?: string;
}

export interface QuizQuestion {
  number: 1 | 2 | 3;
  question: string;
  questionType: 'Q1_WHO_WHERE_MAIN' | 'Q2_DETAIL_PROBLEM_IMPLIED' | 'Q3_NEXT_ACTION';
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationVi: string;
  radarAnchor: string;
  headTailTips: [string, string, string, string];
  keyNotes: string[];
  trapNote?: string;
}

export interface LessonParaphrasePair {
  paraphraseId: string;
  audio: string;
  abcd: string;
  meaningVi: string;
}

export interface ListeningLesson {
  id: string;
  day: DayNumber;
  orderInDay: number;
  globalOrder: number;
  part: PartType;
  title: string;
  isLongETS: boolean;
  wordCount: number;
  part4TemplateId?: number;
  impliedScenarioId?: number;
  impliedQuote?: string;
  impliedAnalysisVi?: string;
  trapAnalysisVi: string;
  coveredParaphraseIds: string[];
  coveredOccupationIds: string[];
  transcript: TranscriptLine[];
  questions: [QuizQuestion, QuizQuestion, QuizQuestion];
  paraphrasePairs: LessonParaphrasePair[];
  wordGloss?: Record<string, string>;
}

export interface DayMeta {
  day: DayNumber;
  dateLabel: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  studyTip: string;
  impliedIds: [number, number];
  sectorHighlights: {
    sector: string;
    occupations: string;
    signals: string;
  }[];
}

export interface SentencePatternDrill {
  id: string;
  day: DayNumber;
  questionType: 'Câu 1 (Who/Where/Main)' | 'Câu 2 (Động/Trạng từ & Problem)' | 'Câu 3 (Next Action)';
  audioSnippet: string;
  promptVi: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationVi: string;
}
