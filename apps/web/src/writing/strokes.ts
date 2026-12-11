import type { CharacterJson } from 'hangul-writer';

export interface Point { readonly x: number; readonly y: number }
export type Stroke = readonly Point[];
export type StrokeResult = 'correct' | 'direction' | 'order' | 'shape';
export interface WritingCell { readonly letter: string; readonly strokes: readonly Stroke[] }
export function supportsHangul(text: string): boolean {
  const word = text.normalize('NFC').trim();
  return word.length > 0 && /^[가-힣ㄱ-ㅣ\s]+$/u.test(word);
}

const cache = new Map<string, Promise<WritingCell>>();
function loadCell(letter: string): Promise<WritingCell> {
  const cached = cache.get(letter);
  if (cached) return cached;
  const pending = import('hangul-writer').then(({ default: writer }) => {
    // The package exposes a CommonJS runtime with an ESM declaration file.
    const loader = writer as unknown as { loadCharacterData(char: string): Promise<void | CharacterJson> };
    return loader.loadCharacterData(letter);
  }).then((data) => {
    if (!data?.medians.length) throw new Error('Missing Hangul stroke data');
    return {
      letter,
      // Hangul Writer's coordinate system is 1024 units with y increasing upward.
      strokes: data.medians.map((median) => median.map(([x, y]) => ({ x: x! / 1024, y: (900 - y!) / 1024 }))),
    };
  }).catch((error: unknown) => { cache.delete(letter); throw error; });
  cache.set(letter, pending);
  return pending;
}

export function loadPhrase(text: string): Promise<WritingCell[][]> {
  return Promise.all(text.normalize('NFC').trim().split(/\s+/u).map((word) => Promise.all([...word].map(loadCell))));
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const interpolate = (a: Point, b: Point, fraction: number): Point => ({
  x: a.x + (b.x - a.x) * fraction,
  y: a.y + (b.y - a.y) * fraction,
});

export function strokeLength(path: Stroke): number {
  let length = 0;
  for (let i = 1; i < path.length; i++) length += distance(path[i - 1]!, path[i]!);
  return length;
}

/** Follow distance along the line so pen speed does not change the match. */
function evenlySpaced(path: Stroke, length: number, count = 24): Point[] {
  let cursor = 1;
  let travelled = 0;
  let span = distance(path[0]!, path[1]!);
  return Array.from({ length: count }, (_, index) => {
    const target = index * length / (count - 1);
    while (cursor < path.length - 1 && travelled + span <= target) {
      travelled += span;
      cursor++;
      span = distance(path[cursor - 1]!, path[cursor]!);
    }
    return interpolate(path[cursor - 1]!, path[cursor]!, span ? Math.min(1, (target - travelled) / span) : 0);
  });
}

export function partialStroke(path: Stroke, fraction: number): Stroke {
  if (fraction >= 1) return path;
  const remaining = strokeLength(path) * Math.max(0, fraction);
  const visible = path.slice(0, 1);
  let travelled = 0;
  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1]!, to = path[i]!;
    const length = distance(from, to);
    if (length && travelled + length >= remaining) {
      visible.push(interpolate(from, to, (remaining - travelled) / length));
      break;
    }
    visible.push(to);
    travelled += length;
  }
  return visible;
}

function matches(ink: Stroke, expected: Stroke): boolean {
  if (ink.length < 2 || expected.length < 2) return false;
  const length = strokeLength(ink), reference = strokeLength(expected);
  if (reference < .015 || length < reference * .52 || length > reference * 1.75) return false;
  const start = expected[0]!, end = expected.at(-1)!;
  const startInk = ink[0]!, endInk = ink.at(-1)!;
  const tolerance = Math.min(.12, .045 + reference * .19);
  if (distance(startInk, start) > tolerance + .035 || distance(endInk, end) > tolerance + .035) return false;
  const direction = (end.x - start.x) * (endInk.x - startInk.x) + (end.y - start.y) * (endInk.y - startInk.y);
  const displacement = distance(start, end) * distance(startInk, endInk);
  if (distance(start, end) > .05 && direction < displacement * .62) return false;
  const a = evenlySpaced(ink, length), b = evenlySpaced(expected, reference);
  const error = Math.sqrt(a.reduce((sum, pt, i) => sum + distance(pt, b[i]!) ** 2, 0) / a.length);
  return error <= tolerance;
}

export function checkStroke(ink: Stroke, strokes: readonly Stroke[], index: number): StrokeResult {
  const expected = strokes[index];
  if (!expected) return 'order';
  if (matches(ink, expected)) return 'correct';
  if (matches(ink, [...expected].reverse())) return 'direction';
  return strokes.some((stroke, other) => other !== index && matches(ink, stroke)) ? 'order' : 'shape';
}
