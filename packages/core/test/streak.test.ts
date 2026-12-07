import { describe, expect, it } from 'vitest';
import { currentStreak, daysBetween, emptyStreak, recordStudy, sanitizeStreak, toDateKey } from '../src/index.ts';

describe('streak', () => {
  it('formats local date keys', () => expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05'));
  it('counts days across month and year ends and leap days', () => {
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
    expect(daysBetween('nope', '2027-01-01')).toBeUndefined();
  });
  it('starts at 1, ignores the same day, extends on consecutive days', () => {
    let s = recordStudy(emptyStreak(), '2026-03-01');
    expect(s.current).toBe(1);
    expect(recordStudy(s, '2026-03-01')).toBe(s);
    s = recordStudy(s, '2026-03-02');
    s = recordStudy(s, '2026-03-03');
    expect(s).toMatchObject({ current: 3, best: 3, lastDate: '2026-03-03' });
  });
  it('restarts after a gap but remembers the best run', () => {
    let s = recordStudy(recordStudy(emptyStreak(), '2026-03-01'), '2026-03-02');
    s = recordStudy(s, '2026-03-05');
    expect(s).toMatchObject({ current: 1, best: 2 });
  });
  it('shows 0 once a day has been missed', () => {
    const s = recordStudy(recordStudy(emptyStreak(), '2026-03-01'), '2026-03-02');
    expect(currentStreak(s, '2026-03-02')).toBe(2);
    expect(currentStreak(s, '2026-03-03')).toBe(2);
    expect(currentStreak(s, '2026-03-04')).toBe(0);
    expect(currentStreak(emptyStreak(), '2026-03-04')).toBe(0);
  });
  it('sanitizes stored values', () => {
    expect(sanitizeStreak({ version: 1, lastDate: '2026-03-01', current: 2, best: 1 })).toMatchObject({ best: 2 });
    for (const bad of [null, {}, { version: 1, lastDate: 'x', current: 1, best: 1 }, { version: 1, lastDate: '', current: -1, best: 0 }]) {
      expect(sanitizeStreak(bad)).toBeUndefined();
    }
  });
});
