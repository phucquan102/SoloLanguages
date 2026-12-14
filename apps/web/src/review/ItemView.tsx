import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CLOZE_GAP, gradeQuizItem, isMatch, matchingResult } from '@solo/core';
import type { AnswerFeedback } from '@solo/language-sdk';
import type { QuizAnswerRecord, QuizGrade, QuizItem, QuizWord } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { ReadingAid } from '../components/ReadingAid.tsx';
import { useReadingAid } from '../components/ReadingSupport.tsx';
import { NearMissNote } from '../components/NearMissNote.tsx';
import { SpeakButton } from '../components/SpeakButton.tsx';
import { t } from '../i18n/t.ts';
import { useCourse } from '../state.tsx';
import type { ReviewData } from './words.ts';
import { WritingButton } from '../components/WritingPractice.tsx';

interface ItemViewProps {
  readonly item: QuizItem;
  readonly data: Pick<ReviewData, 'byId'>;
  readonly lang: string;
  readonly locked: boolean;
  /** The recorded answer while feedback shows. */
  readonly answer: QuizAnswerRecord | undefined;
  readonly last: boolean;
  readonly onAnswer: (grade: QuizGrade, input?: number | string) => void;
  readonly onNext: () => void;
}

const QUESTION_KEY = {
  meaning: 'rv.q.meaning', word: 'rv.q.word', typed: 'rv.q.typed', cloze: 'rv.q.cloze', truefalse: 'rv.q.truefalse',
  matching: 'rv.q.matching', listen: 'rv.q.listen', dictation: 'rv.q.dictation',
} as const;

/** One question with its input, and the feedback (meaning, reading, example, Nghe / Nghe chậm) once answered. */
export function ItemView({ item, data, lang, locked, answer, last, onAnswer, onNext }: ItemViewProps) {
  const { entry } = useCourse();
  const word = data.byId.get(item.wordId);
  if (!word) return null;
  const grade = (input: number | string): void => onAnswer(gradeQuizItem(item, input, data.byId, entry.grader), input);
  const textOf = (id: string): string => data.byId.get(id)?.text ?? id;
  const meaningOf = (id: string): string => data.byId.get(id)?.meaning ?? id;
  return (
    <div className="quiz-item" data-type={item.type}>
      <div className="quiz-prompt">
        <p className="label">{t(QUESTION_KEY[item.type])}</p>
        {item.type === 'meaning' ? <p className="quiz-word" lang={lang}>{word.text}</p> : null}
        {item.type === 'word' || item.type === 'typed' ? <p className="quiz-meaning">{word.meaning}</p> : null}
        {item.type === 'cloze' ? (
          <>
            <p className="quiz-sentence" lang={lang}>{item.sentence ?? CLOZE_GAP}</p>
            {item.sentenceMeaning ? <p className="muted">{item.sentenceMeaning}</p> : null}
          </>
        ) : null}
        {item.type === 'truefalse' ? (
          <p className="quiz-statement">{t('rv.q.tfStatement', { word: textOf(item.wordId), meaning: meaningOf(item.shownId ?? item.wordId) })}</p>
        ) : null}
        {item.type === 'listen' || item.type === 'dictation' ? <SpeakButton text={word.text} audioOnly /> : null}
      </div>

      {item.type === 'matching' ? (
        <MatchingInput item={item} data={data} lang={lang} locked={locked} onDone={(mistakes) => onAnswer(matchingResult(item, mistakes))} />
      ) : item.type === 'typed' || item.type === 'dictation' ? (
        <TypedInput item={item} lang={lang} locked={locked} onSubmit={grade} />
      ) : item.type === 'truefalse' ? (
        <ChoiceInput item={item} labels={[t('rv.true'), t('rv.false')]} lang={undefined} locked={locked} onSubmit={grade} />
      ) : (
        <ChoiceInput
          item={item} locked={locked} onSubmit={grade}
          labels={(item.options ?? []).map((id) => (item.type === 'meaning' ? meaningOf(id) : textOf(id)))}
          lang={item.type === 'meaning' ? undefined : lang}
        />
      )}

      {locked && answer ? <Feedback item={item} word={word} data={data} lang={lang} correct={answer.correct} nearMiss={answer.feedback} last={last} onNext={onNext} /> : null}
    </div>
  );
}

function ChoiceInput({ item, labels, lang, locked, onSubmit }: {
  readonly item: QuizItem; readonly labels: readonly string[]; readonly lang: string | undefined; readonly locked: boolean; readonly onSubmit: (index: number) => void;
}) {
  const [selected, setSelected] = useState<number | undefined>(undefined);
  const submit = (event: FormEvent) => { event.preventDefault(); if (!locked && selected !== undefined) onSubmit(selected); };
  return (
    <form className="question" onSubmit={submit}>
      <fieldset className="options" role="radiogroup" disabled={locked}>
        <legend className="sr-only">{t(QUESTION_KEY[item.type])}</legend>
        {labels.map((label, index) => {
          const id = `rv-${item.id}-${index}`;
          return (
            <div key={index} className={`option${selected === index ? ' selected' : ''}`}>
              <input id={id} type="radio" name={`rv-${item.id}`} aria-label={label} checked={selected === index} onChange={() => setSelected(index)} />
              <label htmlFor={id}>
                <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + (index % 26))}</span>
                <span className="option-text" lang={lang}>{label}</span>
              </label>
            </div>
          );
        })}
      </fieldset>
      {!locked ? <button type="submit" className="btn btn-primary btn-lg" disabled={selected === undefined}>{t('rv.check')}</button> : null}
    </form>
  );
}

function TypedInput({ item, lang, locked, onSubmit }: {
  readonly item: QuizItem; readonly lang: string; readonly locked: boolean; readonly onSubmit: (text: string) => void;
}) {
  const [typed, setTyped] = useState('');
  const composing = useRef(false); // an input method is composing: Enter confirms the composition, not the answer
  const submit = (event: FormEvent) => { event.preventDefault(); if (!locked && typed.trim() !== '' && !composing.current) onSubmit(typed); };
  return (
    <form className="question" onSubmit={submit}>
      <div className="typed">
        <label className="sr-only" htmlFor={`rv-a-${item.id}`}>{t(QUESTION_KEY[item.type])}</label>
        <input
          id={`rv-a-${item.id}`} type="text" value={typed} readOnly={locked} lang={lang} placeholder={t('rv.typeHere')}
          autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
          onChange={(event) => setTyped(event.target.value)}
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={(event) => { composing.current = false; setTyped(event.currentTarget.value); }}
          onKeyDown={(event) => { if (event.key === 'Enter' && (composing.current || event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault(); }}
        />
      </div>
      {!locked ? <button type="submit" className="btn btn-primary btn-lg" disabled={typed.trim() === ''}>{t('rv.check')}</button> : null}
    </form>
  );
}

/** Pick a word, then a meaning. A right pair locks; a wrong pair is counted against the word and can be retried. */
function MatchingInput({ item, data, lang, locked, onDone }: {
  readonly item: QuizItem; readonly data: Pick<ReviewData, 'byId'>; readonly lang: string; readonly locked: boolean; readonly onDone: (mistakes: readonly string[]) => void;
}) {
  const pairs = item.pairs ?? [];
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const [matched, setMatched] = useState<readonly string[]>([]);
  const [mistakes, setMistakes] = useState<readonly string[]>([]);
  const [miss, setMiss] = useState(false);
  const choose = (meaningOf: string) => {
    if (locked || picked === undefined) return;
    if (isMatch(picked, meaningOf)) {
      const next = [...matched, picked];
      setMatched(next);
      setMiss(false);
      if (next.length === pairs.length) onDone(mistakes);
    } else {
      setMistakes([...mistakes, picked]);
      setMiss(true);
    }
    setPicked(undefined);
  };
  return (
    <div className="match-grid">
      <div role="group" aria-label={t('rv.q.matchWords')}>
        {pairs.map((id) => (
          <button
            key={id} type="button" lang={lang} className={`match-btn${picked === id ? ' picked' : ''}${matched.includes(id) ? ' matched' : ''}`}
            disabled={locked || matched.includes(id)} aria-pressed={picked === id} onClick={() => { setPicked(id); setMiss(false); }}
          >{data.byId.get(id)?.text}</button>
        ))}
      </div>
      <div role="group" aria-label={t('rv.q.matchMeanings')}>
        {(item.right ?? []).map((id) => (
          <button
            key={id} type="button" className={`match-btn${matched.includes(id) ? ' matched' : ''}`}
            disabled={locked || matched.includes(id) || picked === undefined} onClick={() => choose(id)}
          >{data.byId.get(id)?.meaning}</button>
        ))}
      </div>
      {miss ? <p className="speak-error" role="alert">{t('rv.q.matchWrong')}</p> : null}
    </div>
  );
}

function PauseButton({ wordId }: { readonly wordId: string }) {
  const { progress, dispatch, sync } = useCourse();
  const state = Object.hasOwn(progress.vocab, wordId) ? progress.vocab[wordId]!.state : undefined;
  if (state === undefined) return null;
  const paused = state === 'paused';
  return (
    <button type="button" className="btn btn-ghost" disabled={Boolean(sync?.busy || sync?.error)} onClick={() => dispatch({ type: 'vocab-state', vocabId: wordId, state: paused ? 'reviewing' : 'paused' })}>
      {paused ? t('rv.resume') : t('rv.pause')}
    </button>
  );
}

export function WordDetail({ word, lang }: { readonly word: QuizWord; readonly lang: string }) {
  const example = word.examples[0];
  const readingAid = useReadingAid();
  const aid = readingAid?.(word.text, UI_LOCALE);
  return (
    <div className="word-detail">
      <p><b className="quiz-word-sm" lang={lang}>{word.text}</b>{word.reading && !aid ? <span className="muted"> · {word.reading}</span> : null} — {word.meaning}</p>
      {aid ? <ReadingAid aid={aid} reference={word.reading} /> : null}
      <SpeakButton text={word.text} />
      <WritingButton word={word} />
      {example && example.text.trim() !== word.text.trim() ? (
        <div className="example">
          <span className="label">{t('rv.example')}</span> <b lang={lang}>{example.text}</b>
          {example.translation ? <><br /><span>{example.translation}</span></> : null}
          <div><SpeakButton text={example.text} /></div>
        </div>
      ) : null}
    </div>
  );
}

function Feedback({ item, word, data, lang, correct, nearMiss, last, onNext }: {
  readonly item: QuizItem; readonly word: QuizWord; readonly data: Pick<ReviewData, 'byId'>; readonly lang: string;
  readonly correct: boolean; readonly nearMiss?: AnswerFeedback | undefined; readonly last: boolean; readonly onNext: () => void;
}) {
  const involved = item.type === 'matching' ? (item.pairs ?? []).flatMap((id) => data.byId.get(id) ?? []) : [word];
  return (
    <div className={`feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`} role={correct ? 'status' : 'alert'}>
      <p><strong>{correct ? t('rv.correct') : t('rv.wrong')}</strong></p>
      <NearMissNote feedback={nearMiss} />
      {item.type === 'truefalse' && !correct ? <p><span className="label">{t('rv.answerWas')}</span> {t(item.truth ? 'rv.true' : 'rv.false')}</p> : null}
      {item.type === 'typed' || item.type === 'dictation' ? <p><span className="label">{t('rv.answerWas')}</span> <span lang={lang}>{word.text}</span></p> : null}
      {involved.map((entryWord) => (
        <div key={entryWord.id}>
          <WordDetail word={entryWord} lang={lang} />
          <PauseButton wordId={entryWord.id} />
        </div>
      ))}
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onNext}>{last ? t('rv.seeResult') : t('rv.next')}</button>
      </div>
    </div>
  );
}
