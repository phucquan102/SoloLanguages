import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { t } from '../i18n/t.ts';
import { checkStroke, loadPhrase, partialStroke, strokeLength } from './strokes.ts';
import type { Point, Stroke, StrokeResult, WritingCell } from './strokes.ts';

const SIZE = 256;
interface Target { readonly cell: number; readonly stroke: number }
interface Entry { readonly cell: number; readonly path: Stroke }
interface StrokeError extends Target { readonly path: Stroke; readonly reason: Exclude<StrokeResult, 'correct'> }
type Demo = 'phrase' | Target;
const ERROR_MESSAGES = {
  direction: 'writing.directionError',
  order: 'writing.orderError',
  position: 'writing.positionError',
  shape: 'writing.shapeError',
} as const;

function draw(ctx: CanvasRenderingContext2D, path: Stroke, color: string, width: number) {
  const start = path[0];
  if (!start) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(start.x * SIZE, start.y * SIZE);
  for (const point of path.slice(1)) ctx.lineTo(point.x * SIZE, point.y * SIZE);
  ctx.stroke();
}

function number(ctx: CanvasRenderingContext2D, point: Point, index: number) {
  const x = point.x * SIZE, y = point.y * SIZE;
  ctx.fillStyle = '#5542a0';
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(index + 1), x, y);
}

function pointerPoint(event: ReactPointerEvent<HTMLCanvasElement>): Point {
  const canvas = event.currentTarget;
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left - canvas.clientLeft) / (canvas.clientWidth || rect.width || SIZE),
    y: (event.clientY - rect.top - canvas.clientTop) / (canvas.clientHeight || rect.height || SIZE),
  };
}

export function HangulBoard({ text, disabled, onReady, onChange, onUnavailable }: {
  readonly text: string;
  readonly disabled: boolean;
  readonly onReady: (done: boolean) => void;
  readonly onChange: () => void;
  readonly onUnavailable: () => void;
}) {
  const [groups, setGroups] = useState<WritingCell[][]>();
  const [demo, setDemo] = useState<Demo | null>(null);
  const [hintCount, setHintCount] = useState(0);
  const [trace, setTrace] = useState(false);
  const [ink, setInk] = useState<readonly Entry[]>([]);
  const [selectedCell, setSelectedCell] = useState<number>();
  const [error, setError] = useState<StrokeError>();
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const active = useRef<{ pointer: number; cell: number; points: Point[] } | undefined>(undefined);
  const reducedMotion = useRef(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const cells = useMemo(() => groups?.flat() ?? [], [groups]);
  const paths = useMemo(() => cells.map((_, cell) => ink.filter((entry) => entry.cell === cell).map((entry) => entry.path)), [cells, ink]);
  const sequence = useMemo(() => cells.flatMap(({ strokes }, cell) => strokes.map((_, stroke): Target => ({ cell, stroke }))), [cells]);
  const remaining = sequence.find(({ cell, stroke }) => paths[cell]!.length <= stroke);
  const selected = selectedCell ?? remaining?.cell;
  const nextHint = sequence.find(({ cell, stroke }) => cell === selected && paths[cell]!.length <= stroke) ?? remaining;
  const complete = sequence.length > 0 && remaining === undefined;

  useEffect(() => {
    let current = true;
    void loadPhrase(text).then((value) => {
      if (!current) return;
      setGroups(value);
      setDemo('phrase');
    }).catch(() => { if (current) onUnavailable(); });
    return () => { current = false; };
  }, [text, onUnavailable]);

  useEffect(() => { onReady(complete); }, [complete, onReady]);

  useEffect(() => {
    let frame = 0;
    let startedAt: number | undefined;
    const animated = demo === 'phrase' ? sequence : demo ? [demo] : [];
    const step = demo === 'phrase' ? Math.min(190, 7500 / Math.max(1, animated.length)) : 500;
    const duration = animated.length * step;
    const paint = (now: number) => {
      startedAt ??= now;
      const elapsed = now - startedAt;
      const visible = reducedMotion.current && demo === 'phrase' ? duration : elapsed;
      const total = visible / step;
      for (const [cell, { strokes }] of cells.entries()) {
        const ctx = canvases.current[cell]?.getContext('2d');
        if (!ctx) continue;
        ctx.clearRect(0, 0, SIZE, SIZE);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (trace) for (const stroke of strokes) draw(ctx, stroke, '#d2c9e4', 15);
        for (const path of paths[cell]!) draw(ctx, path, '#392570', 10);
        if (paths[cell]!.length === strokes.length) {
          draw(ctx, [{ x: .82, y: .12 }, { x: .86, y: .16 }, { x: .94, y: .075 }], '#23705b', 9);
        }
        if (error?.cell === cell) {
          draw(ctx, error.path, '#b9334e', 9);
          const target = strokes[error.stroke];
          if (target) {
            draw(ctx, target, '#8e77cb', 7);
            number(ctx, target[0]!, error.stroke);
          }
        }
        for (const [i, target] of animated.entries()) {
          if (target.cell !== cell || total < i) continue;
          const path = strokes[target.stroke]!;
          draw(ctx, partialStroke(path, total - i), '#9f8acb', 13);
          if (total < i + 1 || reducedMotion.current) number(ctx, path[0]!, target.stroke);
        }
      }
      if (demo && elapsed < (reducedMotion.current ? 1200 : duration + 350)) {
        frame = requestAnimationFrame(() => paint(performance.now()));
      }
      else if (demo) setDemo(null);
    };
    paint(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [cells, demo, error, paths, sequence, trace]);

  const start = (event: ReactPointerEvent<HTMLCanvasElement>, cell: number) => {
    if (disabled || demo === 'phrase' || active.current || event.isPrimary === false ||
        (event.pointerType === 'mouse' && event.button !== 0)) return;
    setSelectedCell(cell);
    if (error && error.cell !== cell) setError(undefined);
    if (demo) setDemo(null);
    if (paths[cell]!.length === cells[cell]!.strokes.length) return;
    const ctx = event.currentTarget.getContext('2d');
    if (!ctx) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    active.current = { pointer: event.pointerId, cell, points: [pointerPoint(event)] };
  };
  const move = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = active.current;
    if (!stroke || stroke.pointer !== event.pointerId || stroke.points.length >= 512) return;
    const point = pointerPoint(event);
    const previous = stroke.points.at(-1)!;
    if (Math.hypot(point.x - previous.x, point.y - previous.y) < .003) return;
    stroke.points.push(point);
    const ctx = event.currentTarget.getContext('2d');
    if (ctx) draw(ctx, [previous, point], '#392570', 10);
  };
  const end = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = active.current;
    if (!stroke || stroke.pointer !== event.pointerId) return;
    active.current = undefined;
    const { cell, points } = stroke;
    points.push(pointerPoint(event));
    if (strokeLength(points) < .02) {
      setInk((previous) => [...previous]); // A tap selects the cell. It does not submit a stroke.
      return;
    }
    const index = paths[cell]!.length;
    const reason = checkStroke(points, cells[cell]!.strokes, index, paths[cell]);
    if (reason === 'correct') {
      setInk((previous) => [...previous, { cell, path: points }]);
      setError(undefined);
      onChange();
    } else {
      setError({ cell, stroke: index, path: points, reason });
      setDemo({ cell, stroke: index });
    }
  };
  const cancel = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (active.current?.pointer !== event.pointerId) return;
    active.current = undefined;
    setInk((previous) => [...previous]); // Redraw the accepted paths and discard the incomplete gesture.
  };
  const hint = () => {
    if (!nextHint || active.current) return;
    const next = hintCount + 1;
    setHintCount(next);
    if (next > 3) setTrace(true);
    else setDemo(nextHint);
  };
  const clear = (cell?: number) => {
    if (active.current) return;
    setInk((previous) => cell === undefined ? [] : previous.filter((entry) => entry.cell !== cell));
    setSelectedCell(cell);
    setError(undefined);
    setDemo(null);
    onChange();
  };

  if (!groups) return <p role="status">{t('writing.loadingModel')}</p>;
  let cellIndex = 0;
  return (
    <section className="hangul-practice" aria-label={t('writing.board')}>
      <div className="hangul-board">
        {groups.map((group, groupIndex) => (
          <div className="hangul-word" key={groupIndex}>
            {group.map(() => {
              const index = cellIndex++;
              const solved = paths[index]!.length === cells[index]!.strokes.length;
              return <canvas key={index} ref={(node) => { canvases.current[index] = node; }} width={SIZE} height={SIZE}
                className="hangul-cell" data-active={selected === index || undefined}
                data-result={error?.cell === index ? 'retry' : solved ? 'done' : undefined}
                role="img" aria-label={t('writing.cellNumber', { n: index + 1 })}
                aria-description={solved ? t('writing.cellComplete') : undefined}
                onPointerDown={(event) => start(event, index)} onPointerMove={move} onPointerUp={end}
                onPointerCancel={cancel} onLostPointerCapture={cancel} />;
            })}
          </div>
        ))}
      </div>
      <p className="hangul-feedback" role="status">
        {error ? t(ERROR_MESSAGES[error.reason], { letter: cells[error.cell]!.letter, cell: error.cell + 1, n: error.stroke + 1 })
          : complete ? t('writing.phraseCorrect')
          : demo === 'phrase' ? t('writing.watching')
          : t('writing.strokeProgress', { done: ink.length, total: sequence.length })}
      </p>
      <div className="writing-controls">
        {demo === 'phrase' ? <button type="button" className="btn btn-primary" onClick={() => setDemo(null)}>{t('writing.tryNow')}</button>
          : <button type="button" className="btn btn-ghost" disabled={disabled || Boolean(demo)} onClick={() => { if (!active.current) setDemo('phrase'); }}>{t('writing.replay')}</button>}
        <button type="button" className="btn btn-ghost" disabled={disabled || Boolean(demo) || complete} aria-pressed={trace}
          onClick={() => trace ? setTrace(false) : hint()}>{t(trace ? 'writing.hide' : hintCount >= 3 ? 'writing.trace' : 'writing.hint')}</button>
        <button type="button" className="btn btn-ghost" disabled={disabled || ink.length === 0}
          onClick={() => { if (active.current) return; setInk(ink.slice(0, -1)); setError(undefined); setDemo(null); onChange(); }}>{t('writing.undo')}</button>
        {cells.length > 1 && selected !== undefined ? (
          <button type="button" className="btn btn-ghost" disabled={disabled || (paths[selected]!.length === 0 && error?.cell !== selected)} onClick={() => clear(selected)}>
            {t('writing.clearCell', { n: selected + 1 })}
          </button>
        ) : null}
        <button type="button" className="btn btn-ghost" disabled={disabled || (!ink.length && !error)} onClick={() => clear()}>{t('writing.clearPhrase')}</button>
      </div>
    </section>
  );
}
