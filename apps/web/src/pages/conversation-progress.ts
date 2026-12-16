import { useEffect, useState } from 'react';
import { getLocalStorage } from '@solo/core';

type Rating = 'again' | 'known';

interface ConversationProgress {
  readonly ratings: ReadonlyMap<string, Rating>;
  readonly saved: ReadonlySet<string>;
}

const empty = (): ConversationProgress => ({ ratings: new Map(), saved: new Set() });
const limit = 20000;

function load(key: string): ConversationProgress | undefined {
  try {
    const raw = getLocalStorage()?.getItem(key);
    if (!raw || raw.length > 2_000_000) return undefined;
    const { ratings, saved } = JSON.parse(raw);
    if (!Array.isArray(ratings) || !Array.isArray(saved) || ratings.length > limit || saved.length > limit) return undefined;
    return {
      ratings: new Map(ratings.filter((row): row is [string, Rating] =>
        Array.isArray(row) && row.length === 2 && typeof row[0] === 'string' && (row[1] === 'again' || row[1] === 'known'))),
      saved: new Set(saved.filter((id): id is string => typeof id === 'string')),
    };
  } catch {
    return undefined;
  }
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
    const next = change(saveFailed ? value : load(key) ?? value);
    setValue(next);
    try {
      const storage = getLocalStorage();
      if (!storage) throw new Error('Storage unavailable');
      storage.setItem(key, JSON.stringify({ ratings: [...next.ratings], saved: [...next.saved] }));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  return {
    ...value,
    saveFailed,
    rate(id: string, rating: Rating) {
      update(progress => ({ ...progress, ratings: new Map(progress.ratings).set(id, rating) }));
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
