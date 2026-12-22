import { PrimarySentence, levels } from './PrimarySentence.tsx';
import { PrimaryPicture } from './PrimaryPicture.tsx';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { resolveText, shuffleOrder } from '@solo/core';
import type { Vocab } from '@solo/content-schema';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SpeakButton } from '../components/SpeakButton.tsx';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { SessionProgress } from '../review/SessionProgress.tsx';
import { useSpeech } from '../speech/SpeechProvider.tsx';
import { stopCurrentSound } from '../speech/sound-bus.ts';

type Card = { readonly vocab: Vocab; readonly picture: string };
type Mode = 'listen' | 'read' | 'picture';
const modeLabels = { listen: 'gradeOne.gameListen', read: 'gradeOne.gameRead', picture: 'gradeOne.gamePicture' } as const;
const meaning = (card: Card) => resolveText(card.vocab.glosses, UI_LOCALE);

export default function GradeOneQuiz({ grade, title, cards, onAdvance, onClose, onReview }: {
  readonly grade: number;
  readonly onAdvance: () => void;
  readonly title: string;
  readonly cards: readonly Card[];
  readonly onClose: () => void;
  readonly onReview: (words: readonly Vocab[]) => void;
}) {
  const [mode, setMode] = useState<Mode>('listen');
  const [missed, setMissed] = useState<readonly Vocab[]>([]);
  const [index, setIndex] = useState(0);
  const [seed, setSeed] = useState(() => String(Math.random()));
  const heading = useRef<HTMLHeadingElement>(null);
  const questionIndices = shuffleOrder(cards.length, seed);
  const card = cards[questionIndices[index] ?? -1];
  useEffect(() => () => stopCurrentSound(), []);
  useEffect(() => { heading.current?.focus(); }, [index]);
  const newRound = (nextMode: Mode) => {
    stopCurrentSound();
    setMode(nextMode);
    setIndex(0);
    setMissed([]);
    setSeed(String(Math.random()));
  };

  function advance(needsReview: boolean) {
    if (!card) return;
    stopCurrentSound();
    if (needsReview) setMissed([...missed, card.vocab]);
    setIndex(index + 1);
  }

  return <Dialog open onClose={onClose} className="flashcards">
    <DialogBackdrop className="flashcards-backdrop" />
    <div className="flashcards-viewport">
      <DialogPanel className="flashcards-panel grade-one-quiz">
        <header className="flashcards-header">
          <DialogTitle>{grade > 1 ? levels[grade - 1]![0] + " · " + title : t('gradeOne.gameTitle', { topic: title })}</DialogTitle>
          <button type="button" className="btn btn-ghost" onClick={onClose}>{t('gradeOne.gameClose')}</button>
        </header>
        {grade === 1 && (index === 0 || !card) ? <div className="grade-one-game-modes" role="group" aria-label={t('gradeOne.gameModes')}>
          {(Object.keys(modeLabels) as Mode[]).map(option =>
            <button key={option} type="button" className={option === mode ? 'btn btn-primary' : 'btn btn-ghost'}
              aria-pressed={option === mode} onClick={() => { if (!card || option !== mode) newRound(option); }}>{t(modeLabels[option])}</button>)}
        </div> : null}
        <SessionProgress done={index} total={cards.length} label={t('gradeOne.gameProgress')} />
        {card ? <>
          <h3 ref={heading} tabIndex={-1}>{t('gradeOne.gameQuestion', { n: index + 1, total: cards.length })}</h3>
          {grade > 1 ? <PrimarySentence key={card.vocab.id} grade={grade} word={card.vocab}
            words={cards.map(item => item.vocab)} seed={seed} onNext={advance} />
            : <PictureQuestion key={`${mode}:${seed}:${card.vocab.id}`} mode={mode} card={card} cards={cards} seed={seed}
            onSwitch={() => newRound('read')} onNext={advance} />}
        </> : <>
          <h3 ref={heading} tabIndex={-1}>{t('gradeOne.gameDone')}</h3>
          <p>{t('gradeOne.gameScore', { correct: cards.length - missed.length, total: cards.length })}</p>
          {missed.length > 0 ? <>
            <p>{t('gradeOne.gameReviewList', { words: missed.map(word => word.headword).join(', ') })}</p>
            <button type="button" className="btn btn-primary" onClick={() => onReview(missed)}>
              {t('gradeOne.gameReview', { n: missed.length })}
            </button>
          </> : <>
            <p>{t('gradeOne.gameAllRight')}</p>
            {levels[grade] ? <button className="btn btn-primary" type="button" onClick={onAdvance}>
              Thử lớp {grade + 1} · {levels[grade][0]}
            </button> : null}
          </>}
          {grade > 1 ? <button type="button" className="btn btn-ghost" onClick={() => newRound(mode)}>Luyện lại 6 câu</button> : null}
        </>}
      </DialogPanel>
    </div>
  </Dialog>;
}

function PictureQuestion({ mode, card, cards, seed, onSwitch, onNext }: {
  readonly mode: Mode; readonly card: Card; readonly cards: readonly Card[]; readonly seed: string;
  readonly onSwitch: () => void; readonly onNext: (needsReview: boolean) => void;
}) {
  const speech = useSpeech();
  const [heard, setHeard] = useState(false);
  const [wrongIds, setWrongIds] = useState<readonly string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [playbackFailed, setPlaybackFailed] = useState(false);
  const hear = useCallback(() => {
    setHeard(true);
    setPlaybackFailed(false);
  }, []);
  const handlePlaybackFailure = useCallback(() => setPlaybackFailed(true), []);
  const right = card.vocab.id;
  const distractors = cards.filter(other => other.vocab.id !== right &&
    (mode === 'picture' ? other.vocab.headword !== card.vocab.headword : other.picture !== card.picture));
  const options = [card, ...shuffleOrder(distractors.length, `${seed}:${right}:distractors`).slice(0, 2).map(i => distractors[i]!)];
  const ordered = shuffleOrder(options.length, `${seed}:${right}:options`).map(i => options[i]!);
  const listening = mode === 'listen';
  const hasAudio = speech.canSpeak(card.vocab.headword, 'en-GB');
  const offerReadMode = playbackFailed || (!hasAudio && speech.availability !== 'loading');

  function choose(id: string) {
    if (answered || (listening && !heard) || wrongIds.includes(id)) return;
    if (id === right) { setAnswered(true); return; }
    setWrongIds([...wrongIds, id]);
    if (wrongIds.length >= 1 || options.length === 2) setAnswered(true);
  }

  return <div className="grade-one-question">
    {listening ? <>
      <p>{t('gradeOne.gameListenPrompt')}</p>
      <SpeakButton text={card.vocab.headword} lang="en-GB" slow={false} audioOnly onPlaybackStart={hear}
        onPlaybackFailure={handlePlaybackFailure} label={t(heard ? 'gradeOne.gameReplay' : 'gradeOne.gameHear')} />
      {!hasAudio ? <p role="status">{t(speech.availability === 'loading' ? 'speech.loading' : 'gradeOne.gameNoAudio')}</p> : null}
      {offerReadMode ? <button type="button" className="btn btn-ghost" onClick={onSwitch}>{t('gradeOne.gameSwitchToReading')}</button> : null}
    </> : mode === 'read' ? <>
      <p>{t('gradeOne.gameReadPrompt')}</p>
      <p className="grade-one-game-word" lang="en-GB">{card.vocab.headword}</p>
    </> : <>
      <p>{t('gradeOne.gamePicturePrompt')}</p>
      <span className="grade-one-card-picture" role="img" aria-label={meaning(card)}><PrimaryPicture id={card.vocab.id} context /></span>
    </>}
    <div className="grade-one-choices" role="group" aria-label={t('gradeOne.gameChoices')}>
      {ordered.map(option => {
        const id = option.vocab.id;
        const wrong = wrongIds.includes(id);
        return <button key={id} type="button" className="btn btn-ghost" aria-label={mode === 'picture' ? undefined : meaning(option)}
          disabled={answered || wrong || listening && !heard} data-choice={answered && id === right ? 'right' : wrong ? 'wrong' : undefined}
          onClick={() => choose(id)}>
          {mode === 'picture' ? <span lang="en-GB">{option.vocab.headword}</span> : <PrimaryPicture id={id} />}
        </button>;
      })}
    </div>
    <p className="grade-one-game-feedback" role="status">{answered
      ? t(wrongIds.length ? 'gradeOne.gameShowAnswer' : 'gradeOne.gameCorrect', { word: card.vocab.headword, meaning: meaning(card) })
      : wrongIds.length ? t(listening ? 'gradeOne.gameRetryListen' : 'gradeOne.gameRetry') : ''}</p>
    {answered ? <button type="button" className="btn btn-primary" onClick={() => onNext(wrongIds.length > 0)}>{t('gradeOne.gameNext')}</button> : null}
  </div>;
}
