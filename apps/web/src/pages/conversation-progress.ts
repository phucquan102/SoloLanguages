import { useEffect, useState } from 'react';
import { getLocalStorage } from '@solo/core';

type Rating = 'again' | 'known';

export const CONVERSATION_BATCH_SIZE = 10;

export interface ConversationDraft {
  readonly ids: readonly string[];
  readonly index: number;
  readonly recalled: number;
  readonly revealed: boolean;
}

function isDraft(draft: ConversationDraft | undefined): draft is ConversationDraft {
  return Boolean(draft && Array.isArray(draft.ids) && draft.ids.length > 0 && draft.ids.length <= CONVERSATION_BATCH_SIZE
    && draft.ids.every(id => typeof id === 'string' && id.length > 0 && id.length <= 200)
    && new Set(draft.ids).size === draft.ids.length
    && Number.isInteger(draft.index) && draft.index >= 0 && draft.index < draft.ids.length
    && Number.isInteger(draft.recalled) && draft.recalled >= 0 && draft.recalled <= draft.index
    && typeof draft.revealed === 'boolean');
}

interface ConversationProgress {
  readonly ratings: ReadonlyMap<string, Rating>;
  readonly saved: ReadonlySet<string>;
  readonly draft?: ConversationDraft;
}

const empty = (): ConversationProgress => ({ ratings: new Map(), saved: new Set() });
const limit = 20000;

function load(key: string): ConversationProgress | undefined {
  try {
    const raw = getLocalStorage()?.getItem(key);
    if (!raw || raw.length > 2_000_000) return undefined;
    const { ratings, saved, draft } = JSON.parse(raw);
    if (!Array.isArray(ratings) || !Array.isArray(saved) || ratings.length > limit || saved.length > limit) return undefined;
    return {
      ratings: new Map(ratings.filter((row): row is [string, Rating] =>
        Array.isArray(row) && row.length === 2 && typeof row[0] === 'string' && (row[1] === 'again' || row[1] === 'known'))),
      saved: new Set(saved.filter((id): id is string => typeof id === 'string')),
      ...(isDraft(draft) ? { draft } : {}),
    };
  } catch {
    return undefined;
  }
}

function sameCard(current: ConversationDraft | undefined, expected: ConversationDraft): boolean {
  return current?.index === expected.index && current.ids.length === expected.ids.length
    && current.ids.every((id, index) => id === expected.ids[index]);
}

export function useConversationProgress({ accountId, language, course }: {
  readonly accountId: string | null;
  readonly language: string;
  readonly course: string;
}) {
  const key = `solo:conversation:v1:${JSON.stringify([accountId, language, course])}`;
  const [value, setValue] = useState(() => load(key) ?? empty());
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if ((event.key === key || event.key === null) && !saveFailed) setValue(load(key) ?? empty());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key, saveFailed]);

  function update(change: (progress: ConversationProgress) => ConversationProgress) {
    const latest = saveFailed ? value : load(key) ?? value;
    const next = change(latest);
    if (next === latest) { setValue(latest); return; }
    setValue(next);
    try {
      const storage = getLocalStorage();
      if (!storage) throw new Error('Storage unavailable');
      storage.setItem(key, JSON.stringify({ ratings: [...next.ratings], saved: [...next.saved], draft: next.draft }));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  return {
    ...value,
    saveFailed,
    start(ids: readonly string[]) {
      update(progress => ({ ...progress, draft: { ids, index: 0, recalled: 0, revealed: false } }));
    },
    reveal(draft: ConversationDraft) {
      update(progress => {
        if (!sameCard(progress.draft, draft)) return progress;
        return { ...progress, draft: { ...draft, revealed: true } };
      });
    },
    answer(draft: ConversationDraft, rating: Rating) {
      let completed: number | undefined;
      update(progress => {
        if (!sameCard(progress.draft, draft) || !progress.draft?.revealed) return progress;
        const ratings = new Map(progress.ratings).set(draft.ids[draft.index]!, rating);
        const index = draft.index + 1;
        const recalled = draft.recalled + Number(rating === 'known');
        if (index < draft.ids.length) return { ...progress, ratings, draft: { ...draft, index, recalled, revealed: false } };
        completed = recalled;
        return { saved: progress.saved, ratings };
      });
      return completed;
    },
    toggleSaved(id: string) {
      update(progress => {
        const saved = new Set(progress.saved);
        if (!saved.delete(id)) saved.add(id);
        return { ...progress, saved };
      });
    },
  };
}
