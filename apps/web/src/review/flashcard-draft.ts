import type { RecallRating } from '@solo/core';
import type { Vocab } from '@solo/content-schema';
import { useState } from 'react';
import { useCourse, useServices } from '../state.tsx';

export const FLASHCARD_BATCH_SIZE = 10;
export const RATINGS = ['again', 'hard', 'good', 'easy'] as const;
export const DIRECTIONS = ['target-first', 'meaning-first', 'mixed'] as const;
export type Direction = typeof DIRECTIONS[number];
type Scope = 'library' | 'practice' | 'review' | 'grade-one' | 'grade-one-quiz-review';
export interface FlashcardDraft {
  readonly ids: readonly string[];
  readonly batch: readonly string[];
  readonly offset: number;
  readonly results: readonly RecallRating[];
  readonly direction: Direction;
  readonly reading: boolean;
  readonly elapsed: number;
  readonly retry: boolean;
  readonly updateReview?: boolean;
}

function load(key: string): FlashcardDraft | undefined {
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw.length > 1_000_000) return;
    const draft = JSON.parse(raw) as FlashcardDraft;
    const idsValid = (value: unknown, max: number) => Array.isArray(value) && value.length > 0 && value.length <= max
      && value.every((id) => typeof id === 'string' && id.length <= 200) && new Set(value).size === value.length;
    if (!draft || !idsValid(draft.ids, 20000) || !idsValid(draft.batch, FLASHCARD_BATCH_SIZE)
      || !Number.isInteger(draft.offset) || draft.offset < 0 || draft.offset >= draft.ids.length
      || !Array.isArray(draft.results) || draft.results.length > draft.batch.length || !draft.results.every((rating) => RATINGS.includes(rating))
      || !DIRECTIONS.includes(draft.direction) || typeof draft.reading !== 'boolean' || typeof draft.retry !== 'boolean'
      || (draft.updateReview !== undefined && typeof draft.updateReview !== 'boolean')
      || !Number.isFinite(draft.elapsed) || draft.elapsed < 0 || !draft.batch.every((id) => draft.ids.slice(draft.offset, draft.offset + FLASHCARD_BATCH_SIZE).includes(id))) return;
    return draft;
  } catch { return undefined; }
}

export function useFlashcardDeck(source: Scope, words: ReadonlyMap<string, Vocab>) {
  const { entry } = useCourse();
  const { remote } = useServices();
  const key = `solo:flashcards:v1:${JSON.stringify([remote?.initial.user.id ?? null, entry.language, entry.course, source])}`;
  const [draft, setDraft] = useState(() => load(key));
  const [open, setOpen] = useState(false);
  const resumable = Boolean(draft && draft.batch.every((id) => words.has(id)));
  const save = (updated: FlashcardDraft) => {
    setDraft(updated);
    try { localStorage.setItem(key, JSON.stringify(updated)); } catch { /* The current session remains usable. */ }
  };
  return {
    draft: open && resumable ? draft : undefined,
    resumable,
    resume: () => setOpen(true),
    save,
    close: () => setOpen(false),
    finish: () => {
      setOpen(false); setDraft(undefined);
      try { localStorage.removeItem(key); } catch { /* Closing is still possible. */ }
    },
    start: (words: readonly Vocab[]) => {
      const ids = [...new Set(words.map(({ id }) => id))].slice(0, 20000);
      if (!ids.length) return;
      save({ ids, batch: ids.slice(0, FLASHCARD_BATCH_SIZE), offset: 0, results: [], direction: 'target-first', reading: false, elapsed: 0,
        retry: false, updateReview: source === 'review' });
      setOpen(true);
    },
  };
}
