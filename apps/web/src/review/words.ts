import { useMemo } from 'react';
import type { Vocab } from '@solo/content-schema';
import { dueWords, learnedWords, pausedWords, reviewingWords, toQuizWord } from '@solo/core';
import type { PoolEntry, QuizWord } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { useCourse } from '../state.tsx';

export interface CourseWords {
  readonly vocab: readonly Vocab[];
  readonly vocabById: ReadonlyMap<string, Vocab>;
  /** Every word of the course, as the quiz sees it (for display, even after a word is paused mid-session). */
  readonly words: readonly QuizWord[];
  readonly byId: ReadonlyMap<string, QuizWord>;
}

/** The vocabulary of the current course (words of other courses are left out). */
export function useCourseWords(): CourseWords {
  const { entry } = useCourse();
  return useMemo(() => {
    const stageIds = new Set(entry.index.stages.map((stage) => stage.id));
    const vocab = entry.pack.vocab.filter((word) => word.stageId === undefined || stageIds.has(word.stageId));
    const words = vocab.map((word) => toQuizWord(word, UI_LOCALE));
    return { vocab, vocabById: new Map(vocab.map((word) => [word.id, word])), words, byId: new Map(words.map((word) => [word.id, word])) };
  }, [entry]);
}

export interface ReviewData extends CourseWords {
  readonly learned: readonly PoolEntry[];
  readonly reviewing: readonly PoolEntry[];
  readonly paused: readonly PoolEntry[];
  readonly due: readonly PoolEntry[];
  /** Words quizzes may use: learned and "Đang ôn". */
  readonly pool: readonly QuizWord[];
}

export function useReviewData(): ReviewData {
  const { progress, today } = useCourse();
  const course = useCourseWords();
  return useMemo(() => {
    const known = (id: string): boolean => course.byId.has(id);
    const reviewing = reviewingWords(progress, known);
    return {
      ...course,
      learned: learnedWords(progress, known),
      reviewing,
      paused: pausedWords(progress, known),
      due: dueWords(progress, today, known),
      pool: reviewing.map((entry) => course.byId.get(entry.id)!),
    };
  }, [progress, today, course]);
}
