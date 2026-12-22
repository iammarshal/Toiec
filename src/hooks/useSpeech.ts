import { useCallback, useEffect, useRef, useState } from 'react';
import { SpeakerRole, TranscriptLine } from '../types';

export type PlaybackRate = 0.8 | 1.0 | 1.25;

interface UseSpeechReturn {
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  setSelectedVoiceURI: (uri: string) => void;
  rate: PlaybackRate;
  setRate: (rate: PlaybackRate) => void;
  isPlaying: boolean;
  activeLineId: string | null;
  activeLessonId: string | null;
  isSupported: boolean;
  speakText: (text: string, customRate?: number, role?: SpeakerRole) => void;
  speakLine: (line: TranscriptLine, lessonId: string, customRate?: number) => void;
  playLesson: (lines: TranscriptLine[], lessonId: string, customRate?: number) => void;
  stop: () => void;
}

const VOICE_STORAGE_KEY = 'tlr_selected_voice_uri';

function isFemaleVoiceName(name: string): boolean {
  return /(female|zira|samantha|victoria|karen|moira|tessa|fiona|aria|jenny|sonia|libby|susan|hazel|catherine|google us english|google uk english female)/i.test(
    name,
  );
}

function isMaleVoiceName(name: string): boolean {
  return /(male|david|mark|daniel|alex|fred|george|ryan|guy|christopher|arthur|oliver|google uk english male)/i.test(
    name,
  );
}

export function useSpeech(): UseSpeechReturn {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURIState] = useState<string>(() => {
    try {
      return localStorage.getItem(VOICE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [rate, setRate] = useState<PlaybackRate>(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineId, setActiveLineId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  const playSessionRef = useRef(0);
  const rateRef = useRef<PlaybackRate>(rate);
  rateRef.current = rate;

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const englishVoices = all.filter((v) => v.lang.toLowerCase().startsWith('en'));
      const sorted = [...englishVoices].sort((a, b) => {
        const pref = (lang: string) => {
          const l = lang.toLowerCase();
          if (l.startsWith('en-us')) return 0;
          if (l.startsWith('en-gb')) return 1;
          if (l.startsWith('en-au')) return 2;
          if (l.startsWith('en-ca')) return 3;
          return 4;
        };
        return pref(a.lang) - pref(b.lang) || a.name.localeCompare(b.name);
      });

      setVoices(sorted);

      if (sorted.length > 0) {
        setSelectedVoiceURIState((prev) => {
          if (prev && sorted.some((v) => v.voiceURI === prev)) return prev;
          const preferred =
            sorted.find((v) => /natural|google us|zira|samantha|aria/i.test(v.name)) || sorted[0];
          return preferred.voiceURI;
        });
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const setSelectedVoiceURI = useCallback((uri: string) => {
    setSelectedVoiceURIState(uri);
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, uri);
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const pickVoiceAndPitch = useCallback(
    (role?: SpeakerRole): { voice: SpeechSynthesisVoice | null; pitch: number } => {
      if (voices.length === 0) return { voice: null, pitch: 1.0 };

      const primary = voices.find((v) => v.voiceURI === selectedVoiceURI) || voices[0];
      if (!role || role === 'Speaker') {
        return { voice: primary, pitch: 1.0 };
      }

      const isMan = role === 'Man' || role === 'Man 2';
      const isWoman = role === 'Woman' || role === 'Woman 2';

      if (isMan) {
        const maleVoice =
          voices.find((v) => v.lang === primary.lang && isMaleVoiceName(v.name)) ||
          voices.find((v) => isMaleVoiceName(v.name));
        if (maleVoice && maleVoice.voiceURI !== primary.voiceURI) {
          return { voice: maleVoice, pitch: role === 'Man 2' ? 0.88 : 0.94 };
        }
        return { voice: primary, pitch: role === 'Man 2' ? 0.8 : 0.86 };
      }

      if (isWoman) {
        const femaleVoice =
          voices.find((v) => v.lang === primary.lang && isFemaleVoiceName(v.name)) ||
          voices.find((v) => isFemaleVoiceName(v.name));
        if (femaleVoice && femaleVoice.voiceURI !== primary.voiceURI) {
          return { voice: femaleVoice, pitch: role === 'Woman 2' ? 1.12 : 1.05 };
        }
        return { voice: primary, pitch: role === 'Woman 2' ? 1.18 : 1.12 };
      }

      return { voice: primary, pitch: 1.0 };
    },
    [voices, selectedVoiceURI],
  );

  const stop = useCallback(() => {
    playSessionRef.current += 1;
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setActiveLineId(null);
    setActiveLessonId(null);
  }, [isSupported]);

  const speakText = useCallback(
    (text: string, customRate?: number, role?: SpeakerRole) => {
      if (!isSupported || !text.trim()) return;
      playSessionRef.current += 1;
      const sessionId = playSessionRef.current;
      window.speechSynthesis.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      const { voice, pitch } = pickVoiceAndPitch(role);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = 'en-US';
      }
      utter.rate = customRate ?? rateRef.current;
      utter.pitch = pitch;

      utter.onstart = () => {
        if (playSessionRef.current === sessionId) {
          setIsPlaying(true);
          setActiveLineId(null);
        }
      };
      utter.onend = () => {
        if (playSessionRef.current === sessionId) {
          setIsPlaying(false);
        }
      };
      utter.onerror = () => {
        if (playSessionRef.current === sessionId) {
          setIsPlaying(false);
        }
      };

      window.speechSynthesis.speak(utter);
    },
    [isSupported, pickVoiceAndPitch],
  );

  const speakLine = useCallback(
    (line: TranscriptLine, lessonId: string, customRate?: number) => {
      if (!isSupported) return;
      playSessionRef.current += 1;
      const sessionId = playSessionRef.current;
      window.speechSynthesis.cancel();

      const utter = new SpeechSynthesisUtterance(line.text);
      const { voice, pitch } = pickVoiceAndPitch(line.speaker);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = 'en-US';
      }
      utter.rate = customRate ?? rateRef.current;
      utter.pitch = pitch;

      utter.onstart = () => {
        if (playSessionRef.current === sessionId) {
          setIsPlaying(true);
          setActiveLineId(line.id);
          setActiveLessonId(lessonId);
        }
      };
      utter.onend = () => {
        if (playSessionRef.current === sessionId) {
          setIsPlaying(false);
          setActiveLineId(null);
          setActiveLessonId(null);
        }
      };
      utter.onerror = () => {
        if (playSessionRef.current === sessionId) {
          setIsPlaying(false);
          setActiveLineId(null);
          setActiveLessonId(null);
        }
      };

      window.speechSynthesis.speak(utter);
    },
    [isSupported, pickVoiceAndPitch],
  );

  const playLesson = useCallback(
    (lines: TranscriptLine[], lessonId: string, customRate?: number) => {
      if (!isSupported || lines.length === 0) return;
      playSessionRef.current += 1;
      const sessionId = playSessionRef.current;
      window.speechSynthesis.cancel();

      setIsPlaying(true);
      setActiveLessonId(lessonId);

      const speakIndex = (idx: number) => {
        if (playSessionRef.current !== sessionId) return;
        if (idx >= lines.length) {
          setIsPlaying(false);
          setActiveLineId(null);
          setActiveLessonId(null);
          return;
        }

        const line = lines[idx];
        const utter = new SpeechSynthesisUtterance(line.text);
        const { voice, pitch } = pickVoiceAndPitch(line.speaker);
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang;
        } else {
          utter.lang = 'en-US';
        }
        utter.rate = customRate ?? rateRef.current;
        utter.pitch = pitch;

        utter.onstart = () => {
          if (playSessionRef.current === sessionId) {
            setActiveLineId(line.id);
          }
        };
        utter.onend = () => {
          if (playSessionRef.current === sessionId) {
            setTimeout(() => speakIndex(idx + 1), 240);
          }
        };
        utter.onerror = () => {
          if (playSessionRef.current === sessionId) {
            setIsPlaying(false);
            setActiveLineId(null);
            setActiveLessonId(null);
          }
        };

        window.speechSynthesis.speak(utter);
      };

      speakIndex(0);
    },
    [isSupported, pickVoiceAndPitch],
  );

  return {
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    rate,
    setRate,
    isPlaying,
    activeLineId,
    activeLessonId,
    isSupported,
    speakText,
    speakLine,
    playLesson,
    stop,
  };
}
