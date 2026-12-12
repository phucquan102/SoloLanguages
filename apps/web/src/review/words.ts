import { useCallback, useEffect, useMemo, useState } from 'react';
import { newVocabularyWords } from '@solo/course-catalog';
import type { VocabularyBank } from '@solo/course-catalog';
import type { Vocab } from '@solo/content-schema';
import { dueWords, learnedWords, pausedWords, reviewingWords, toQuizWord } from '@solo/core';
import type { PoolEntry, QuizWord } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { useCourse } from '../state.tsx';

export interface CourseWords {
  readonly vocab: readonly Vocab[];
  readonly bank: VocabularyBank | undefined;
  readonly bankStatus: 'loading' | 'ready' | 'error';
  readonly retryBank: () => void;
  readonly vocabById: ReadonlyMap<string, Vocab>;
  /** Every word of the course, as the quiz sees it (for display, even after a word is paused mid-session). */
  readonly words: readonly QuizWord[];
  readonly byId: ReadonlyMap<string, QuizWord>;
}

type BankLoader = NonNullable<ReturnType<typeof useCourse>['entry']['loadVocabularyBank']>;
type LoadedBank = { loader: BankLoader; bank?: VocabularyBank; error?: true };
const cachedBanks = new WeakMap<BankLoader, Promise<LoadedBank>>();
const loadedBanks = new WeakMap<BankLoader, LoadedBank>();

/** Course words are immediately available. The larger dictionary loads on vocabulary screens. */
export function useCourseWords(includeBank = true): CourseWords {
  const { entry } = useCourse();
  const load = includeBank ? entry.loadVocabularyBank : undefined;
  const [bankState, setBankState] = useState<LoadedBank>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!load) return;
    let pending = cachedBanks.get(load);
    if (!pending) {
      pending = load().then(
        (bank) => {
          const loaded = { loader: load, ...(bank ? { bank } : {}) };
          loadedBanks.set(load, loaded);
          return loaded;
        },
        () => { cachedBanks.delete(load); return { loader: load, error: true }; },
      );
      cachedBanks.set(load, pending);
    }
    let active = true;
    void pending.then((loaded) => { if (active) setBankState(loaded); });
    return () => { active = false; };
  }, [load, attempt]);
  const resolved = load ? loadedBanks.get(load) ?? (bankState?.loader === load ? bankState : undefined) : undefined;
  const bank = resolved?.bank;
  const bankStatus = resolved?.error ? 'error' : load && !resolved ? 'loading' : 'ready';
  const vocabulary = useMemo(() => {
    const stageIds = new Set(entry.index.stages.map((stage) => stage.id));
    const base = entry.pack.vocab.filter((word) => word.stageId === undefined || stageIds.has(word.stageId));
    const vocab = bank ? [...base, ...newVocabularyWords(base, bank)] : base;
    const words = vocab.map((word) => toQuizWord(word, UI_LOCALE));
    return { vocab, vocabById: new Map(vocab.map((word) => [word.id, word])), words, byId: new Map(words.map((word) => [word.id, word])) };
  }, [entry, bank]);
  const retryBank = useCallback(() => { setBankState(undefined); setAttempt((previous) => previous + 1); }, []);
  return useMemo(() => ({ ...vocabulary, bank, bankStatus, retryBank }), [vocabulary, bank, bankStatus, retryBank]);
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
