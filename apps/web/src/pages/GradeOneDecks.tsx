import { useEffect, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { gradeOneDecks } from '@solo/lang-en/grade-one';
import { resolveText } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { FlashcardSession } from '../review/FlashcardSession.tsx';
import { useFlashcardDeck } from '../review/flashcard-draft.ts';
import './grade-one.css';

type Deck = (typeof gradeOneDecks)[number];
const allCards = gradeOneDecks.flatMap(({ cards }) => cards);
const words = new Map(allCards.map(({ vocab }) => [vocab.id, vocab]));
const pictures = new Map(allCards.map(({ vocab, picture }) => [vocab.id, picture]));
const pictureFor = (id: string) => pictures.get(id);

export default function GradeOneDecks() {
  const session = useFlashcardDeck('grade-one', words);
  const [printed, setPrinted] = useState<Deck>();
  useEffect(() => {
    const clear = () => setPrinted(undefined);
    window.addEventListener('afterprint', clear);
    return () => window.removeEventListener('afterprint', clear);
  }, []);

  return <section className="grade-one" aria-labelledby="grade-one-title">
    <header className="grade-one-intro">
      <h2 id="grade-one-title">{t('gradeOne.title')}</h2>
      <p>{t('gradeOne.intro')}</p>
      {session.resumable ? <button type="button" className="btn btn-ghost" onClick={session.resume}>{t('flashcards.resume')}</button> : null}
    </header>
    <ul className="grade-one-decks">
      {gradeOneDecks.map(deck => <li key={deck.id} className="card grade-one-deck">
        <span className="grade-one-icon" aria-hidden="true">{deck.icon}</span>
        <h3>{deck.title}</h3>
        <p>{deck.activity}</p>
        <div className="grade-one-actions">
          <button type="button" className="btn btn-primary" aria-label={t('gradeOne.startNamed', { topic: deck.title })}
            onClick={() => session.start(deck.cards.map(({ vocab }) => vocab))}>{t('gradeOne.start')}</button>
          <button type="button" className="btn btn-ghost" aria-label={t('gradeOne.printNamed', { topic: deck.title })}
            onClick={() => { flushSync(() => setPrinted(deck)); window.print(); }}>{t('gradeOne.print')}</button>
        </div>
      </li>)}
    </ul>
    {session.draft ? <FlashcardSession words={words} pictureFor={pictureFor} draft={session.draft}
      onSave={session.save} onClose={session.close} onFinish={session.finish} /> : null}
    {printed ? createPortal(<main className="grade-one-print" lang="vi">
      <h1>{printed.title}</h1>
      <p>{printed.activity}</p>
      <ul>{printed.cards.map(({ vocab, picture }) => <li key={vocab.id}>
        <span aria-hidden="true">{picture}</span>
        <strong lang="en-GB">{vocab.headword}</strong>
        <small>{resolveText(vocab.glosses, UI_LOCALE)}</small>
      </li>)}</ul>
    </main>, document.body) : null}
  </section>;
}
