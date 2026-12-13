import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Portal } from '@headlessui/react';
import { Select, SearchableSelect } from './Select.tsx';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { QuizWord } from '@solo/core';
import { own } from '@solo/core';
import { ReadingAid } from './ReadingAid.tsx';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { useCourse } from '../state.tsx';
import { Notice } from './Notice.tsx';
import { SpeakButton } from './SpeakButton.tsx';
import { HangulBoard } from '../writing/HangulBoard.tsx';
import { supportsHangul } from '../writing/strokes.ts';

interface Point { x: number; y: number }
type Stroke = readonly Point[];
type Ink = Readonly<Record<number, readonly Stroke[]>>;
const SIZE = 480;

/** A syllable block stays together; repeated blocks have independent practice cells. */
export function writingCells(text: string): readonly string[] {
  return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text.normalize('NFC'))]
    .map((part) => part.segment).filter((part) => /[\p{L}\p{N}]/u.test(part));
}

function paint(canvas: HTMLCanvasElement | null, letter: string, model: boolean, strokes: readonly Stroke[]) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.strokeStyle = '#ded6ec'; ctx.lineWidth = 1.5; ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.moveTo(SIZE / 2, 0); ctx.lineTo(SIZE / 2, SIZE); ctx.moveTo(0, SIZE / 2); ctx.lineTo(SIZE, SIZE / 2); ctx.stroke();
  ctx.setLineDash([]);
  if (model) {
    ctx.fillStyle = '#ded7eb'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '320px "Noto Sans CJK KR", "Malgun Gothic", sans-serif'; ctx.fillText(letter, SIZE / 2, SIZE / 2 + 12, SIZE * .9);
  }
  ctx.strokeStyle = '#49308e'; ctx.fillStyle = '#49308e'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const stroke of strokes) {
    if (!stroke.length) continue;
    if (stroke.length === 1) { ctx.beginPath(); ctx.arc(stroke[0]!.x * SIZE, stroke[0]!.y * SIZE, 3, 0, Math.PI * 2); ctx.fill(); continue; }
    ctx.beginPath(); ctx.moveTo(stroke[0]!.x * SIZE, stroke[0]!.y * SIZE);
    for (const point of stroke.slice(1)) ctx.lineTo(point.x * SIZE, point.y * SIZE);
    ctx.stroke();
  }
}

export function WritingPractice({ words, initialId, onClose }: { readonly words: readonly QuizWord[]; readonly initialId?: string | undefined; readonly onClose: () => void }) {
  const { entry, progress, dispatch, today, server, sync } = useCourse();
  const [wordId, setWordId] = useState(initialId ?? words[0]?.id);
  const word = words.find((item) => item.id === wordId) ?? words[0];
  const wordIndex = words.findIndex((item) => item.id === word?.id);
  const cells = writingCells(word?.text ?? '');
  const [cell, setCell] = useState(0);
  const [model, setModel] = useState(true);
  const [ink, setInk] = useState<Ink>({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [guidedDone, setGuidedDone] = useState(false);
  const [manual, setManual] = useState(false);
  const useManual = useCallback(() => setManual(true), []);
  const guided = !manual && supportsHangul(word?.text ?? '');
  const canvas = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef<{ pointer: number; points: Point[] } | undefined>(undefined);
  const inkRef = useRef(ink);
  inkRef.current = ink;
  const saveLock = useRef(false);
  const uid = useId();
  const letter = cells[cell] ?? '';
  const strokes = ink[cell] ?? [];
  const done = cells.filter((_, index) => (ink[index]?.length ?? 0) > 0).length;
  const canRecord = guided ? guidedDone : done === cells.length && cells.length > 0;
  const learned = word && own(progress.vocab, word.id) !== undefined;
  const busy = Boolean(sync?.busy || sync?.error);
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    if (typeof element?.showModal === 'function') element.showModal(); else element?.setAttribute('open', '');
    return () => { element?.close?.(); if (previous instanceof HTMLElement && previous.isConnected) previous.focus(); };
  }, []);
  useEffect(() => { paint(canvas.current, letter, model, strokes); }, [letter, model, strokes]);
  const resetWord = (id: string) => {
    active.current = undefined;
    setWordId(id); setCell(0); setInk({}); setModel(true);
    setManual(false); setGuidedDone(false); setSaved(false); setFailed(false);
  };
  const point = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / (bounds.width || SIZE))), y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / (bounds.height || SIZE))) };
  };
  const begin = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (saving || active.current || event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault(); event.currentTarget.setPointerCapture?.(event.pointerId);
    active.current = { pointer: event.pointerId, points: [point(event)] };
    paint(canvas.current, letter, model, [...strokes, active.current.points]);
  };
  const move = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!active.current || active.current.pointer !== event.pointerId || active.current.points.length >= 4000) return;
    active.current.points.push(point(event));
    paint(canvas.current, letter, model, [...(inkRef.current[cell] ?? []), active.current.points]);
  };
  const end = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!active.current || active.current.pointer !== event.pointerId) return;
    const next = [...(inkRef.current[cell] ?? []), active.current.points];
    active.current = undefined;
    setInk((previous) => ({ ...previous, [cell]: next })); setSaved(false); setFailed(false);
  };
  const cancelStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (active.current?.pointer !== event.pointerId) return;
    active.current = undefined;
    paint(canvas.current, letter, model, strokes);
  };
  const record = () => {
    if (!word || !learned || !canRecord || saveLock.current) return;
    saveLock.current = true; setSaving(true); setFailed(false);
    const confirmed = () => { setSaved(true); setSaving(false); saveLock.current = false; };
    if (server) void server.writing(word.id).then(confirmed).catch(() => { setFailed(true); setSaving(false); saveLock.current = false; });
    else dispatch({ type: 'writing-practised', vocabId: word.id, at: today }, confirmed);
  };
  if (!word || !cells.length) return null;
  const WordPicker = words.length > 8 ? SearchableSelect : Select;
  return (
    <dialog ref={dialog} className="writing-dialog" aria-labelledby={`writing-title${uid}`} aria-describedby={`writing-note${uid}`} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="writing-head"><div><p className="eyebrow">{t('writing.open')}</p><h2 id={`writing-title${uid}`}>{t('writing.title')}</h2></div><button type="button" className="btn btn-ghost" onClick={onClose} aria-label={t('writing.close')}>✕</button></div>
      {words.length > 1 ? <div className="writing-select"><Portal.Group target={dialog}>
        <WordPicker label={t('writing.select')} value={word.id} disabled={saving} onChange={resetWord}
          items={words.map((item, index) => ({
            value: item.id, label: supportsHangul(item.text) ? `${index + 1}. ${item.meaning}` : `${item.text} · ${item.meaning}`,
            searchText: item.text,
          }))} />
      </Portal.Group></div> : null}
      <div className="writing-word">{!guided || guidedDone ? <strong lang={entry.bcp47}>{word.text}</strong> : null}<span>{word.meaning}</span><SpeakButton text={word.text} /></div>
      {guided ? <>
        <p>{t('writing.guidedIntro')}</p>
        <HangulBoard key={word.id} text={word.text} disabled={saving} onReady={setGuidedDone}
          onChange={() => { setSaved(false); setFailed(false); }} onUnavailable={useManual} />
        <p className="muted">{t('writing.count', { n: progress.writing?.[word.id]?.attempts ?? 0 })}</p>
      </> : <>
      <ReadingAid aid={entry.readingAid?.(word.text, UI_LOCALE)} />
      {manual ? <Notice>{t('writing.modelUnavailable')}</Notice> : null}
      <p>{t('writing.guide')}</p>
      <div className="writing-cells" role="group" aria-label={t('writing.characters')}>
        {cells.map((char, index) => <button key={index} type="button" lang={entry.bcp47} disabled={saving} aria-pressed={index === cell} aria-label={`${char}, ${index + 1}/${cells.length}`} className={`writing-cell${cell === index ? ' selected' : ''}`} onClick={() => { active.current = undefined; setCell(index); }}><span>{char}</span>{(ink[index]?.length ?? 0) > 0 ? <span className="writing-cell-done" aria-label={t('writing.saved')}>✓</span> : null}</button>)}
      </div>
      <canvas ref={canvas} width={SIZE} height={SIZE} className="writing-canvas" role="img" aria-label={t('writing.canvas', { letter })} onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={cancelStroke} onLostPointerCapture={cancelStroke} />
      <div className="writing-controls">
        <button type="button" className="btn btn-ghost" disabled={saving} aria-pressed={model} onClick={() => setModel(!model)}>{t(model ? 'writing.hide' : 'writing.show')}</button>
        <button type="button" className="btn btn-ghost" disabled={saving || !strokes.length} onClick={() => { setInk((previous) => ({ ...previous, [cell]: strokes.slice(0, -1) })); setSaved(false); }}>{t('writing.undo')}</button>
        <button type="button" className="btn btn-ghost" disabled={saving || !strokes.length} onClick={() => { setInk((previous) => ({ ...previous, [cell]: [] })); setSaved(false); }}>{t('writing.clear')}</button>
      </div>
      <p className="muted" role="status">{t('writing.progress', { done, total: cells.length })} · {t('writing.count', { n: progress.writing?.[word.id]?.attempts ?? 0 })}</p>
      </>}
      <p className="muted" id={`writing-note${uid}`}>{t(guided ? 'writing.guidedNote' : 'writing.note')}</p>
      {!learned ? <Notice>{t('writing.unlearned')} <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => dispatch({ type: 'vocab-added', vocabId: word.id, at: today })}>{t('vocab.add')}</button></Notice>
        : <button type="button" className="btn btn-primary" disabled={saving || busy || !canRecord || saved} onClick={record}>{t(saving ? 'sync.saving' : 'writing.record')}</button>}
      {saved ? <p className="form-msg ok" role="status">{t('writing.saved')}</p> : null}
      {failed || sync?.error ? <Notice tone="warn">{sync?.error || t('sync.uncertain')}<button type="button" className="btn btn-ghost" onClick={() => { onClose(); sync?.reload(); }}>{t('sync.reload')}</button></Notice> : null}
      {words.length > 1 ? <nav className="writing-navigation" aria-label={t('writing.select')}>
        <button type="button" className="btn btn-ghost" disabled={saving || wordIndex === 0} onClick={() => resetWord(words[wordIndex - 1]!.id)}>{t('writing.previousWord')}</button>
        <span>{t('writing.wordPosition', { current: wordIndex + 1, total: words.length })}</span>
        <button type="button" className="btn btn-ghost" disabled={saving || wordIndex === words.length - 1} onClick={() => resetWord(words[wordIndex + 1]!.id)}>{t('writing.nextWord')}</button>
      </nav> : null}
    </dialog>
  );
}

export function WritingButton({ word }: { readonly word: QuizWord }) {
  const [open, setOpen] = useState(false);
  return <><button type="button" className="btn btn-ghost" onClick={() => setOpen(true)} aria-label={`${t('writing.open')}: ${word.text}`}>{t('writing.open')}</button>{open ? <WritingPractice words={[word]} onClose={() => setOpen(false)} /> : null}</>;
}
