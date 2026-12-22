import { useCallback, useEffect, useState } from 'react';

const COMPLETED_KEY = 'tlr_completed_lessons_v1';
const STARRED_KEY = 'tlr_starred_items_v1';

function readStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function useProgress() {
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    readStringArray(COMPLETED_KEY),
  );
  const [starredIds, setStarredIds] = useState<string[]>(() => readStringArray(STARRED_KEY));

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_KEY, JSON.stringify(completedLessons));
    } catch {
      // ignore storage errors
    }
  }, [completedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(STARRED_KEY, JSON.stringify(starredIds));
    } catch {
      // ignore storage errors
    }
  }, [starredIds]);

  const markLessonCompleted = useCallback((lessonId: string) => {
    setCompletedLessons((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
  }, []);

  const toggleLessonCompleted = useCallback((lessonId: string) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId],
    );
  }, []);

  const toggleStar = useCallback((itemId: string) => {
    setStarredIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  }, []);

  const isLessonCompleted = useCallback(
    (lessonId: string) => completedLessons.includes(lessonId),
    [completedLessons],
  );

  const isStarred = useCallback((itemId: string) => starredIds.includes(itemId), [starredIds]);

  return {
    completedLessons,
    starredIds,
    markLessonCompleted,
    toggleLessonCompleted,
    toggleStar,
    isLessonCompleted,
    isStarred,
  };
}
