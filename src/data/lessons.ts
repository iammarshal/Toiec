import { DayNumber, ListeningLesson } from '../types';
import { DAY1_LESSONS } from './day1';
import { DAY2_LESSONS } from './day2';
import { DAY3_LESSONS } from './day3';
import { DAY4_LESSONS } from './day4';
import { DAY5_LESSONS } from './day5';
import { DAY6_LESSONS } from './day6';

export const ALL_LESSONS: ListeningLesson[] = [
  ...DAY1_LESSONS,
  ...DAY2_LESSONS,
  ...DAY3_LESSONS,
  ...DAY4_LESSONS,
  ...DAY5_LESSONS,
  ...DAY6_LESSONS,
];

export const LESSONS_BY_DAY: Record<DayNumber, ListeningLesson[]> = {
  1: DAY1_LESSONS,
  2: DAY2_LESSONS,
  3: DAY3_LESSONS,
  4: DAY4_LESSONS,
  5: DAY5_LESSONS,
  6: DAY6_LESSONS,
};
