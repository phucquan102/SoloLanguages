export interface Streak {
  readonly version: 1;
  /** Local date key (YYYY-MM-DD) of the latest study day; '' when none. */
  readonly lastDate: string;
  readonly current: number;
  readonly best: number;
}

export const emptyStreak = (): Streak => ({ version: 1, lastDate: '', current: 0, best: 0 });

const KEY = /^(\d{4})-(\d{2})-(\d{2})$/u;

/** Local calendar date as YYYY-MM-DD. */
export function toDateKey(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Whole calendar days from `from` to `to`; undefined for a malformed key. */
export function daysBetween(from: string, to: string): number | undefined {
  const a = KEY.exec(from);
  const b = KEY.exec(to);
  if (!a || !b) return undefined;
  const utc = (m: RegExpExecArray): number => Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Math.round((utc(b) - utc(a)) / 86_400_000);
}

/** Counts study on `today`: same day is a no-op, the next day extends the run, a gap restarts it at 1. */
export function recordStudy(streak: Streak, today: string): Streak {
  if (streak.lastDate === today) return streak;
  const gap = streak.lastDate === '' ? undefined : daysBetween(streak.lastDate, today);
  const current = gap === 1 ? streak.current + 1 : 1;
  return { version: 1, lastDate: today, current, best: Math.max(streak.best, current) };
}

/** The run shown to the learner: alive when the last study day is today or yesterday, else 0. */
export function currentStreak(streak: Streak, today: string): number {
  if (streak.lastDate === '') return 0;
  const gap = daysBetween(streak.lastDate, today);
  return gap === 0 || gap === 1 ? streak.current : 0;
}

export function sanitizeStreak(value: unknown): Streak | undefined {
  if (value === null || typeof value !== 'object') return undefined;
  const { version, lastDate, current, best } = value as Record<string, unknown>;
  const int = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0;
  if (version !== 1 || typeof lastDate !== 'string' || !int(current) || !int(best)) return undefined;
  if (lastDate !== '' && !KEY.test(lastDate)) return undefined;
  return { version: 1, lastDate, current, best: Math.max(best, current) };
}
