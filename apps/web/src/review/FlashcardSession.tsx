import { useEffect, useId, useRef, useState } from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { isReviewPending, own, resolveText } from '@solo/core';
import type { RecallRating } from '@solo/core';
import type { Vocab } from '@solo/content-schema';
import { NavIcon } from '../components/NavIcon.tsx';
import { Notice } from '../components/Notice.tsx';
import { SpeakButton } from '../components/SpeakButton.tsx';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { koreanWordPicture } from '../lesson/korean-word-pictures.ts';
import { useCourse, useStreak } from '../state.tsx';
import { DIRECTIONS, FLASHCARD_BATCH_SIZE, RATINGS } from './flashcard-draft.ts';
import type { Direction, FlashcardDraft } from './flashcard-draft.ts';
import { SessionProgress } from './SessionProgress.tsx';
import './flashcards.css';

export function FlashcardSession({ words, draft, onSave, onClose, onFinish, scheduled = false, pictureFor, onPlayGame, playLabel }: {
  readonly words: ReadonlyMap<string, Vocab>;
  readonly draft: FlashcardDraft;
  readonly onSave: (value: FlashcardDraft) => void;
  readonly onClose: () => void;
  readonly onFinish: () => void;
  readonly scheduled?: boolean;
  readonly playLabel?: string;
  readonly onPlayGame?: (() => void) | undefined;
  readonly pictureFor?: (id: string) => React.ReactNode;
}) {
  const { entry, progress, today, dispatch, server, sync } = useCourse();
  const [revealed, setRevealed] = useState(false);
  const [hint, setHint] = useState(false);
  const [focused, setFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const ratingSync = !pictureFor && (draft.updateReview ?? scheduled);
  const streak = useStreak();
  const lock = useRef(false);
  const tick = useRef(Date.now());
  const card = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const directionLabel = useId();
  const swipe = useRef<{ x: number; y: number } | undefined>(undefined);
  const ignoreTapUntil = useRef(0);
  const position = draft.results.length;
  const word = words.get(draft.batch[position] ?? '');
  const meaning = resolveText(word?.glosses, UI_LOCALE);
  const localReading = word && entry.readingAid?.(word.headword, UI_LOCALE)?.text;
  const reading = word && (localReading || word.fields['romanization'] || word.fields['reading']);
  const example = word?.examples[0];
  const promptPicture = word && pictureFor?.(word.id);
  const picture = word && entry.language === 'ko' ? koreanWordPicture(word.headword, meaning) : undefined;
  const wordClass = resolveText(word?.partOfSpeech, UI_LOCALE) || word?.fields['pos'];
  const ratings: readonly RecallRating[] = pictureFor ? ['again', 'good'] : RATINGS;
  const reverse = draft.direction === 'meaning-first' || (draft.direction === 'mixed' && position % 2 === 1);
  const elapsed = draft.elapsed;
  const missed = draft.batch.filter((_, index) => draft.results[index] === 'again' || draft.results[index] === 'hard');
  const nextOffset = draft.offset + FLASHCARD_BATCH_SIZE;
  const nextBatch = draft.ids.slice(nextOffset, nextOffset + FLASHCARD_BATCH_SIZE).filter((id) => words.has(id));

  const save = (changes: Partial<FlashcardDraft>) => {
    const now = Date.now();
    onSave({ ...draft, elapsed: elapsed + (word ? Math.max(0, now - tick.current) : 0), ...changes });
    tick.current = now;
  };
  const close = () => { if (!lock.current) { save({}); onClose(); } };

  useEffect(() => { (card.current ?? summary.current)?.focus(); }, [position, draft.batch]);
  useEffect(() => {
    const flush = () => { if (!lock.current) save({}); };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  });

  async function rate(rating: RecallRating) {
    if (!revealed || !word || lock.current || (ratingSync && sync?.error)) return;
    const entryState = own(progress.vocab, word.id);
    const shouldSync = ratingSync && !draft.retry && isReviewPending(entryState, today);
    lock.current = true;
    setFailed(false);
    try {
      if (shouldSync) {
        if (server) { setSaving(true); await server.recall(word.id, rating); }
        else { dispatch({ type: 'recall-rated', vocabId: word.id, rating, at: today }); streak.record(); }
      }
      save({ results: [...draft.results, rating] });
      setRevealed(false); setHint(false);
    } catch { setFailed(true); }
    finally { lock.current = false; setSaving(false); }
  }

  function resetDeck(batch: readonly string[], offset = draft.offset, retry = false) {
    tick.current = Date.now();
    save({ batch, offset, retry, results: [], elapsed: 0 });
    setRevealed(false); setHint(false);
  }

  function flip() { if (!lock.current) setRevealed(!revealed); }

  return <Dialog open onClose={close} className="flashcards" data-focus={focused}>
    <DialogBackdrop className="flashcards-backdrop" />
    <div className="flashcards-viewport">
      <DialogPanel className="flashcards-panel" onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.nativeEvent.isComposing
          || (event.target instanceof HTMLElement && event.target.closest('select, input, textarea, [contenteditable]'))) return;
        if (event.code === 'Space' && (event.target === card.current || !(event.target instanceof HTMLElement && event.target.closest('button, summary, a')))) {
          event.preventDefault(); flip();
        } else if (revealed && /^[1-4]$/u.test(event.key) && ratings[Number(event.key) - 1]) {
          event.preventDefault(); void rate(ratings[Number(event.key) - 1]!);
        }
      }}>
        <header className="flashcards-header">
          <DialogTitle>{t('flashcards.title')}</DialogTitle>
          <div className="flashcards-tools">
            <button type="button" className="btn btn-ghost" aria-pressed={focused} onClick={() => setFocused(!focused)}>{t('flashcards.focus')}</button>
            <button type="button" className="btn btn-ghost flashcards-close" aria-label={t('flashcards.close')} onClick={close} disabled={saving}><NavIcon name="close" /></button>
          </div>
        </header>
        {word ? <>
          <SessionProgress done={position} total={draft.batch.length} label={t('flashcards.progress')} />
          {pictureFor ? null : <details className="flashcards-settings">
            <summary>{t('flashcards.settings')}</summary>
            <label htmlFor={directionLabel}>{t('flashcards.direction')}</label>
            <select id={directionLabel} value={draft.direction} disabled={saving} onChange={(event) => {
              save({ direction: event.target.value as Direction }); setRevealed(false); setHint(false);
            }}>
              {DIRECTIONS.map((direction) => <option value={direction} key={direction}>{t(`flashcards.direction.${direction}`, { language: entry.languageName })}</option>)}
            </select>
            <label><input type="checkbox" checked={draft.reading} onChange={(event) => save({ reading: event.target.checked })} /> {t('flashcards.showReading')}</label>
            <label><input type="checkbox" checked={ratingSync} disabled={saving} onChange={(event) => save({ updateReview: event.target.checked })} /> {t('flashcards.updateReview')}</label>
            <p>{t('flashcards.updateHint')}</p>
          </details>}
          <button ref={card} type="button" data-autofocus className="flashcard-face" aria-label={promptPicture && !revealed ? t('gradeOne.flipPicture', { meaning }) : undefined} data-revealed={revealed}
            aria-expanded={revealed} onClick={() => { if (Date.now() >= ignoreTapUntil.current) flip(); }} disabled={saving}
            onTouchStart={(event) => { const touch = event.touches[0]; swipe.current = touch && { x: touch.clientX, y: touch.clientY }; }}
            onTouchEnd={(event) => {
              const start = swipe.current;
              const end = event.changedTouches[0];
              swipe.current = undefined;
              if (!start || !end || revealed || lock.current) return;
              const horizontal = Math.abs(end.clientX - start.x);
              if (horizontal > 55 && horizontal > 1.5 * Math.abs(end.clientY - start.y)) {
                ignoreTapUntil.current = Date.now() + 380;
                setRevealed(true);
              }
            }}>
            <span className="flashcard-inner" key={String(revealed)}>
              <span className="flashcard-language">{reverse && !revealed ? t('flashcards.translationLanguage') : entry.languageName}</span>
              {promptPicture ? <span className="grade-one-card-picture" aria-hidden="true">{promptPicture}</span> : null}
              {!promptPicture || revealed ? <strong className="flashcard-word"  lang={reverse && !revealed ? UI_LOCALE : entry.bcp47}>
                {reverse && !revealed ? meaning : word.headword}
              </strong> : null}
              {revealed && meaning ? <span className="flashcard-meaning">{meaning}</span> : null}
              {reading && (revealed || hint || (draft.reading && !reverse))
                ? <span className="flashcard-reading">{t(localReading ? 'reading.short' : 'flashcards.referenceReading')} · {reading}</span> : null}
              <span className="flashcard-flip">{t(revealed ? 'flashcards.hideMeaning' : 'flashcards.reveal')}</span>
            </span>
          </button>
          <div className="flashcards-details">
            {(!reverse || revealed) ? <SpeakButton key={word.id} text={word.headword} slow={revealed} /> : null}
            {!revealed && (reading || meaning) ? <button type="button" className="btn btn-link" aria-expanded={hint}
              onClick={() => setHint(!hint)}>{t('flashcards.hint')}</button> : null}
            {hint && !revealed && !reading ? <p>{[...(pictureFor || reverse ? word.headword : meaning)][0]}…</p> : null}
            {revealed && picture ? <span className="flashcard-picture" aria-hidden="true">{picture}</span> : null}
            {revealed && wordClass ? <p className="muted">{wordClass}</p> : null}
            {revealed && example ? <div className="flashcards-example">
              <strong lang={entry.bcp47}>{example.text}</strong><span>{resolveText(example.translations, UI_LOCALE)}</span>
              {pictureFor ? <SpeakButton text={example.text} label={t('gradeOne.listenExample')} slow={false} /> : null}
            </div> : null}
          </div>
          {failed || (ratingSync && sync?.error) ? <Notice tone="warn">{t('flashcards.saveFailed')} {sync?.error
            ? <button type="button" className="btn btn-link" onClick={sync.reload}>{t('sync.reload')}</button> : null}</Notice> : null}
          {revealed ? <div className="flashcards-actions" role="group" aria-label={t('flashcards.rating')}>
            {ratings.map((rating, index) => <button type="button" className="btn" data-rating={rating} key={rating}
              disabled={saving || Boolean(ratingSync && sync?.error)} aria-keyshortcuts={String(index + 1)} onClick={() => void rate(rating)}>
              <kbd aria-hidden="true">{index + 1}</kbd>{pictureFor ? t(rating === 'again' ? 'gradeOne.tryAgain' : 'gradeOne.remembered') : t(`flashcards.rating.${rating}`)}
            </button>)}
          </div> : null}
        </> : <section className="flashcards-summary">
          <h3 tabIndex={-1} ref={summary}>{t('flashcards.finished')}</h3>
          <p>{t('flashcards.result', { known: draft.results.length - missed.length, total: draft.results.length, missed: missed.length })}</p>
          {pictureFor ? null : <p>{t('flashcards.duration', { minutes: Math.floor(elapsed / 60000), seconds: Math.floor(elapsed / 1000) % 60 })}</p>}
          <div className="flashcards-actions">
            {onPlayGame && !draft.retry ? <button type="button" className="btn btn-primary" onClick={onPlayGame}>{playLabel ?? t('gradeOne.gameListen')}</button> : null}
            {missed.length > 0 ? <button type="button" className="btn btn-primary" onClick={() => resetDeck(missed, draft.offset, true)}>{t('flashcards.retry', { n: missed.length })}</button> : null}
            {nextBatch.length > 0 ? <button type="button" className="btn btn-ghost" onClick={() => resetDeck(nextBatch, nextOffset)}>{t('flashcards.next', { n: nextBatch.length })}</button> : null}
            <button type="button" className="btn btn-ghost" onClick={onFinish}>{t('flashcards.done')}</button>
          </div>
        </section>}
      </DialogPanel>
    </div>
  </Dialog>;
}
