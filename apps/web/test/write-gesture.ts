import { act, fireEvent, screen } from '@testing-library/react';
import { loadPhrase } from '../src/writing/strokes.ts';
import type { Point, Stroke } from '../src/writing/strokes.ts';
import { click } from './fixtures.tsx';

export const writingCell = (index: number) => screen.getByRole('img', { name: `Ô chữ ${index + 1}` });

export function drawStroke(canvas: HTMLElement, path: Stroke) {
  const pointer = ({ x, y }: Point) => ({ pointerId: 1, clientX: x * 256, clientY: y * 256 });
  act(() => {
    fireEvent.pointerDown(canvas, { ...pointer(path[0]!), isPrimary: true, pointerType: 'pen' });
    for (const point of path.slice(1, -1)) fireEvent.pointerMove(canvas, pointer(point));
    fireEvent.pointerUp(canvas, pointer(path.at(-1)!));
  });
}

export async function skipSample() {
  await screen.findByRole('button', { name: 'Tự viết ngay' });
  click('Tự viết ngay');
}

export async function writePhrase(text: string) {
  const cells = (await loadPhrase(text)).flat();
  cells.forEach((cell, index) => {
    for (const stroke of cell.strokes) drawStroke(writingCell(index), stroke);
  });
}
