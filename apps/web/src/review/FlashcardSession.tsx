import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { resolveText, toQuizWord } from '@solo/core';
import type { Vocab } from '@solo/content-schema';
import { NavIcon } from '../components/NavIcon.tsx';
import { ReadingAid } from '../components/ReadingAid.tsx';
import { SpeakButton } from '../components/SpeakButton.tsx';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { useCourse } from '../state.tsx';
import './flashcards.css';

export const FLASHCARD_BATCH_SIZE = 10;

export function FlashcardSession({ words, onClose }: {
  readonly words: readonly Vocab[];
  readonly onClose: () => void;
}) {
  const { entry } = useCourse();
  const [offset, setOffset] = useState(0);
  const [round, setRound] = useState<readonly Vocab[]>(() => words.slice(0, FLASHCARD_BATCH_SIZE));
  const [position, setPosition] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [missed, setMissed] = useState<readonly Vocab[]>([]);
  const card = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const word = round[position];
  const nextOffset = offset + FLASHCARD_BATCH_SIZE;
  const nextCount = Math.min(FLASHCARD_BATCH_SIZE, words.length - nextOffset);
  const example = revealed ? word?.examples[0] : undefined;
  const aid = revealed && word ? entry.readingAid?.(word.headword, UI_LOCALE) : undefined;

  useEffect(() => {
    (card.current ?? summary.current)?.focus();
  }, [position, round]);

  function rate(remembered: boolean) {
    if (!word || !revealed) return;
    if (!remembered) setMissed((previous) => [...previous, word]);
    setPosition(position + 1);
    setRevealed(false);
  }

  function startRound(next: readonly Vocab[]) {
    setRound(next);
    setPosition(0);
    setMissed([]);
    setRevealed(false);
  }

  return <Dialog open onClose={onClose} className="flashcards">
    <DialogBackdrop className="flashcards-backdrop" />
    <div className="flashcards-viewport">
      <DialogPanel className="flashcards-panel">
        <header className="flashcards-header">
          <DialogTitle>{t('flashcards.title')}</DialogTitle>
          <button type="button" className="btn btn-ghost flashcards-close" aria-label={t('flashcards.close')} onClick={onClose}>
            <NavIcon name="close" />
          </button>
        </header>
        {word ? <>
          <div className="flashcards-progress">
            <span aria-live="polite">{t('flashcards.position', { current: position + 1, total: round.length })}</span>
            <progress max={round.length} value={position} aria-label={t('flashcards.progress')} />
          </div>
          <button ref={card} type="button" data-autofocus className="flashcard-face" data-revealed={revealed}
            aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>
            <strong className="flashcard-word" lang={entry.bcp47}>{word.headword}</strong>
            {revealed ? <span className="flashcard-meaning">{toQuizWord(word, UI_LOCALE).meaning}</span> : null}
            <span className="flashcard-flip"><NavIcon name="review" />{t(revealed ? 'flashcards.hideMeaning' : 'flashcards.reveal')}</span>
          </button>
          {revealed ? <>
            <div className="flashcards-details">
              <SpeakButton text={word.headword} />
              {aid ? <ReadingAid aid={aid} /> : null}
              {example ? <p className="flashcards-example">
                <strong lang={entry.bcp47}>{example.text}</strong>
                <span>{resolveText(example.translations, UI_LOCALE)}</span>
              </p> : null}
            </div>
            <div className="flashcards-actions">
              <button type="button" className="btn btn-ghost" onClick={() => rate(false)}>{t('flashcards.again')}</button>
              <button type="button" className="btn btn-primary" onClick={() => rate(true)}><NavIcon name="check" />{t('flashcards.remembered')}</button>
            </div>
          </> : null}
        </> : <section className="flashcards-summary">
          <h3 tabIndex={-1} ref={summary}>{t('flashcards.finished')}</h3>
          <p>{t('flashcards.result', { known: round.length - missed.length, total: round.length, missed: missed.length })}</p>
          <div className="flashcards-actions">
            {missed.length > 0 ? <button type="button" className="btn btn-primary" onClick={() => startRound(missed)}>
              {t('flashcards.retry', { n: missed.length })}
            </button> : null}
            {nextCount > 0 ? <button type="button" className={missed.length > 0 ? 'btn btn-ghost' : 'btn btn-primary'}
              onClick={() => { setOffset(nextOffset); startRound(words.slice(nextOffset, nextOffset + FLASHCARD_BATCH_SIZE)); }}>
              {t('flashcards.next', { n: nextCount })}<NavIcon name="arrow" />
            </button> : null}
            {missed.length === 0 && nextCount <= 0 ? <button type="button" className="btn btn-primary" onClick={onClose}>{t('flashcards.done')}</button> : null}
          </div>
        </section>}
      </DialogPanel>
    </div>
  </Dialog>;
}
