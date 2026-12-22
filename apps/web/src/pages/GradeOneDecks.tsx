import { Link, paths } from '../router.tsx';
import { levels } from './PrimarySentence.tsx';
import { PrimaryPicture } from './PrimaryPicture.tsx';
import { useEffect, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { gradeOneDecks, primaryGrades } from '@solo/lang-en/grade-one';
import { resolveText } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { FlashcardSession } from '../review/FlashcardSession.tsx';
import { useFlashcardDeck } from '../review/flashcard-draft.ts';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import GradeOneQuiz from './GradeOneQuiz.tsx';
import './grade-one.css';

type Deck = (typeof gradeOneDecks)[number];
const allDecks = primaryGrades.flat();
const allCards = allDecks.flatMap(({ cards }) => cards);
const words = new Map(allCards.map(({ vocab }) => [vocab.id, vocab]));
const pictureFor = (id: string) => <PrimaryPicture id={id} context />;
const blocks = ['Gặp gỡ và làm theo lời nói', 'Chọn, đếm và gọi món', 'Kể về em và gia đình', 'Khám phá thế giới quanh em'];

function mixedReview(start: number): Deck {
  const group = gradeOneDecks.slice(start, start + 4);
  const offset = Math.floor(Math.random() * 6);
  const cards = Array.from({ length: 6 }, (_, i) => group[i % 4]!.cards[(offset + i) % 6]!);
  return { id: 'mix-' + start, title: 'Ôn bài ' + (start + 1) + '–' + (start + 4), cards, activity: '', icon: '' };
}
const speech = { tags: ['en-GB'] };

export default function GradeOneDecks() {
  const [grade, setGrade] = useState(1);
  const [foundation, setFoundation] = useState(false);
  const decks = foundation ? gradeOneDecks.filter(deck =>
    ['greetings', 'actions', 'classroom', 'colours', 'numbers', 'fruit', 'family', 'animals'].includes(deck.id)) : primaryGrades[grade - 1]!;
  const session = useFlashcardDeck('grade-one', words);
  const quizReview = useFlashcardDeck('grade-one-quiz-review', words);
  const [printed, setPrinted] = useState<Deck>();
  const [game, setGame] = useState<Deck>();
  const currentIds = session.draft?.ids;
  const activeDeck = currentIds && allDecks.find(deck => currentIds.every(id => deck.cards.some(card => card.vocab.id === id)));
  const firstGroup = activeDeck && currentIds?.length === 3 && activeDeck.cards[0]?.vocab.id === currentIds[0];
  const activeGrade = primaryGrades.findIndex(units => activeDeck && units.includes(activeDeck)) + 1;
  const startGame = (deck: Deck) => { session.finish(); setGame(deck); };
  useEffect(() => {
    const clear = () => setPrinted(undefined);
    window.addEventListener('afterprint', clear);
    return () => window.removeEventListener('afterprint', clear);
  }, []);

  return <SpeechProvider speech={speech} recordedOnly><section className="grade-one" aria-labelledby="grade-one-title">
    <header className="grade-one-intro">
      <h2 id="grade-one-title">Flashcard tiếng Anh lớp {grade}</h2>
      <div className="primary-levels" role="group" aria-label="Chọn lớp">
        {levels.map(([name], index) => <button key={name} type="button" aria-pressed={grade === index + 1}
          className={grade === index + 1 ? 'btn btn-primary' : 'btn btn-ghost'}
          onClick={() => { setGrade(index + 1); setFoundation(false); }}>Lớp {index + 1}</button>)}
      </div>
      <div className="primary-goal"><strong>{levels[grade - 1]![0]}</strong>
        <p>{levels[grade - 1]![1]}</p>
        <p>{decks.length} chủ đề · {decks.length * 6} thẻ · Mỗi thẻ có một câu mẫu</p>
        {grade === 1 ? <details className="primary-plan">
          <summary>Gợi ý dạy một buổi 20 phút</summary>
          <ol>
            <li>2 phút · Chào nhau và gọi tên hai thẻ cũ.</li>
            <li>5 phút · Nghe ba thẻ đầu, chỉ tranh rồi nói theo.</li>
            <li>5 phút · Học ba thẻ sau. Nếu bé còn nhầm, dành nhóm này cho buổi sau.</li>
            <li>5 phút · Đổi vai theo gợi ý trong bài, sau đó chơi nghe chọn hình.</li>
            <li>3 phút · Ôn thẻ sai. Cất tranh và để bé tự nói một câu.</li>
          </ol>
        </details> : <button type="button" className="btn btn-ghost" onClick={() => setFoundation(!foundation)}>
          {foundation ? 'Về bài lớp ' + grade : 'Ôn 8 bộ nền tảng'}
        </button>}
      </div>
      {grade === 1 ? <Link className="btn btn-link" to={paths.vietnamese()}>Luyện thêm tiếng Việt lớp 1</Link> : null}
      {session.resumable ? <button type="button" className="btn btn-ghost" onClick={session.resume}>{t('flashcards.resume')}</button> : null}
      {quizReview.resumable ? <button type="button" className="btn btn-ghost" onClick={quizReview.resume}>{t('gradeOne.resumeGameReview')}</button> : null}
    </header>
    {Array.from({ length: Math.ceil(decks.length / 4) }, (_, block) => <div key={block}>
      {grade === 1 ? <h3>Chặng {block + 1} · {blocks[block]}</h3> : null}
      <ul className="grade-one-decks">
      {decks.slice(block * 4, block * 4 + 4).map((deck, index) => <li key={deck.id} className="card grade-one-deck">
        {grade <= 2 || foundation ? <span className="grade-one-icon" aria-hidden="true"><PrimaryPicture id={deck.cards[0]!.vocab.id} /></span> : null}
        <h4>{block * 4 + index + 1}. {deck.title}</h4>
        <p>{deck.activity}</p>
        {grade === 1 ? <details className="primary-samples">
          <summary>Câu mẫu cho buổi học</summary>
          {deck.cards.map(({ vocab }) => <div key={vocab.id}>
            <strong lang="en-GB">{vocab.examples[0]!.text}</strong>
            <small>{vocab.examples[0]!.translations.vi}</small>
          </div>)}
        </details> : null}
        {grade === 1 ? <div className="primary-groups">
          {[0, 3].map(start => {
            const group = deck.cards.slice(start, start + 3).map(card => card.vocab);
            return <button key={start} type="button" onClick={() => session.start(group)}>
              <b>Học nhóm {start === 0 ? 1 : 2}</b>
              <span lang="en-GB">{group.map(word => word.headword).join(' · ')}</span>
            </button>;
          })}
        </div> : <small lang="en-GB">{deck.cards.map(({ vocab }) => vocab.headword).join(' · ')}</small>}
        <div className="grade-one-actions">
          {grade > 1 ? <button type="button" className="btn btn-primary" aria-label={`Luyện lớp ${grade} · ${deck.title}`}
            onClick={() => setGame(deck)}>Luyện 6 câu</button> : null}
          <button type="button" className={grade === 1 ? 'btn btn-primary' : 'btn btn-ghost'} aria-label={t('gradeOne.startNamed', { topic: deck.title })}
            onClick={() => session.start(deck.cards.map(({ vocab }) => vocab))}>{t('gradeOne.start')}</button>
          {grade === 1 ? <button type="button" className="btn btn-ghost" aria-label={t('gradeOne.gameNamed', { topic: deck.title })}
            onClick={() => setGame(deck)}>{t('gradeOne.gameEntry')}</button> : null}
          <button type="button" className="btn btn-ghost" aria-label={t('gradeOne.printNamed', { topic: deck.title })}
            onClick={() => { flushSync(() => setPrinted(deck)); window.print(); }}>{t('gradeOne.print')}</button>
        </div>
      </li>)}
      </ul>
      {grade === 1 ? <button type="button" className="btn btn-ghost" onClick={() => setGame(mixedReview(block * 4))}>
        Ôn trộn bài {block * 4 + 1}–{block * 4 + 4} · 6 câu
      </button> : null}
    </div>)}
    {session.draft ? <FlashcardSession words={words} pictureFor={pictureFor} draft={session.draft}
      onSave={session.save} onClose={session.close} onFinish={session.finish}
      key={currentIds?.[0]}
      {...(activeDeck && firstGroup ? {
        playLabel: 'Học tiếp nhóm 2',
        onPlayGame: () => session.start(activeDeck.cards.slice(3).map(card => card.vocab)),
      } : activeDeck ? {
        playLabel: activeGrade === 1 ? t('gradeOne.gameListen') : levels[activeGrade - 1]![0],
        onPlayGame: () => { setGrade(activeGrade); setFoundation(false); startGame(activeDeck); },
      } : {})} /> : null}
    {game ? <GradeOneQuiz key={grade} grade={grade} onAdvance={() => setGrade(grade + 1)} title={game.title} cards={game.cards} onClose={() => setGame(undefined)}
      onReview={review => { setGame(undefined); quizReview.start(review); }} /> : null}
    {quizReview.draft ? <FlashcardSession words={words} pictureFor={pictureFor} draft={quizReview.draft}
      onSave={quizReview.save} onClose={quizReview.close} onFinish={quizReview.finish} /> : null}
    {printed ? createPortal(<main className="grade-one-print" lang="vi">
      <h1>{printed.title}</h1>
      <p>{printed.activity}</p>
      <ul>{printed.cards.map(({ vocab }) => <li key={vocab.id}>
        {gradeOneDecks.includes(printed) || primaryGrades[1]?.includes(printed)
          ? <span aria-hidden="true"><PrimaryPicture id={vocab.id} /></span>
          : <span lang="en-GB">{vocab.examples[0]?.text}</span>}
        <strong lang="en-GB">{vocab.headword}</strong>
        <small>{resolveText(vocab.glosses, UI_LOCALE)}</small>
      </li>)}</ul>
    </main>, document.body) : null}
  </section></SpeechProvider>;
}
