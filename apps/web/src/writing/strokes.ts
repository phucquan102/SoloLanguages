import type { CharacterJson } from 'hangul-writer';

export interface Point { readonly x: number; readonly y: number }
export type Stroke = readonly Point[];
export type StrokeResult = 'correct' | 'direction' | 'order' | 'position' | 'shape';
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

function bounds(path: Stroke) {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  for (const { x, y } of path) {
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  return { left, right, top, bottom, center: { x: (left + right) / 2, y: (top + bottom) / 2 } };
}

function winding(path: Stroke): number {
  return path.reduce((area, point, index) => {
    const next = path[(index + 1) % path.length]!;
    return area + point.x * next.y - next.x * point.y;
  }, 0);
}

function normalizedSamples(path: Stroke, length: number, closed: boolean): Point[] {
  const line = closed ? [...path, path[0]!] : path;
  const samples = closed ? evenlySpaced(line, strokeLength(line), 25).slice(0, -1) : evenlySpaced(line, length);
  const center = bounds(samples).center;
  return samples.map(({ x, y }) => ({ x: (x - center.x) / length, y: (y - center.y) / length }));
}

function shapeError(actual: Stroke, model: Stroke, closed: boolean): number {
  const offsets = closed ? model.length : 1;
  let best = Infinity;
  for (let offset = 0; offset < offsets; offset++) {
    const squareError = actual.reduce((sum, point, i) => sum + distance(point, model[(i + offset) % model.length]!) ** 2, 0);
    best = Math.min(best, squareError);
  }
  return Math.sqrt(best / actual.length);
}

// Compare the path after removing scale and translation. A shorter line can still
// have the right shape; crossing the wrong side of the syllable is a separate check.
function sameShape(ink: Stroke, expected: Stroke, length: number, reference: number): boolean {
  if (ink.length < 2 || reference < .015 || length < Math.max(.018, reference * .48) || length > reference * 1.8) return false;
  const start = expected[0]!, end = expected.at(-1)!;
  const startInk = ink[0]!, endInk = ink.at(-1)!;
  const span = distance(start, end), inkSpan = distance(startInk, endInk);
  const closed = span < reference * .12;
  if (closed) {
    const area = winding(ink);
    if (inkSpan > length * .26 || area * winding(expected) <= 0 || Math.abs(area) < length ** 2 * .085) return false;
    const { left, right, top, bottom } = bounds(ink);
    if (Math.abs(area) > 1.88 * (right - left) * (bottom - top)) return false; // A rectangular outline fills nearly its entire box.
  } else {
    const direction = (end.x - start.x) * (endInk.x - startInk.x) + (end.y - start.y) * (endInk.y - startInk.y);
    const minAlignment = span > reference * .96 ? .93 : .72;
    if (inkSpan < length * .12 || direction < span * inkSpan * minAlignment) return false;
  }
  const actual = normalizedSamples(ink, length, closed), model = normalizedSamples(expected, reference, closed);
  // A loop may start anywhere around its perimeter. Its winding and closure still matter.
  return shapeError(actual, model, closed) <= (closed ? .087 : .145);
}

function onSameSideOfPrevious(ink: Stroke, expected: Stroke, strokes: readonly Stroke[], accepted: readonly Stroke[]): boolean {
  const actual = bounds(ink).center, model = bounds(expected);
  return accepted.every((stroke, i) => {
    const previous = bounds(strokes[i]!);
    const drawn = bounds(stroke).center;
    const xGap = Math.max(model.left - previous.right, previous.left - model.right);
    const yGap = Math.max(model.top - previous.bottom, previous.top - model.bottom);
    if (Math.max(xGap, yGap) <= .03) return true;
    // Across components compare the axis that actually separates them. Small shifts
    // along the other axis (such as a slanted vowel beside an initial) are normal.
    const axis = xGap >= yGap ? 'x' : 'y';
    const direction = Math.sign(model.center[axis] - previous.center[axis]);
    return (actual[axis] - drawn[axis]) * direction >= .012;
  });
}

export function checkStroke(ink: Stroke, strokes: readonly Stroke[], index: number, accepted: readonly Stroke[] = []): StrokeResult {
  const expected = strokes[index];
  if (!expected) return 'order';
  const length = strokeLength(ink), reference = strokeLength(expected);
  const center = bounds(ink).center;
  const offset = distance(center, bounds(expected).center);
  const forward = sameShape(ink, expected, length, reference);
  const placed = offset <= Math.min(.16, .115 + reference * .07)
    && onSameSideOfPrevious(ink, expected, strokes, accepted);
  const matchesAnother = () => strokes.some((stroke, other) => {
    if (other === index) return false;
    const otherOffset = distance(center, bounds(stroke).center);
    return otherOffset <= .07 && offset - otherOffset >= .075
      && sameShape(ink, stroke, length, strokeLength(stroke));
  });
  if (forward && placed) return offset >= .09 && matchesAnother() ? 'order' : 'correct';
  if (placed && sameShape(ink, [...expected].reverse(), length, reference)) return 'direction';
  if (matchesAnother()) return 'order';
  return forward ? 'position' : 'shape';
}
