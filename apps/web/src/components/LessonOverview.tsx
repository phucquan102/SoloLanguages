import { useId, useState } from 'react';
import type { LessonBlock, LessonGuide, Vocab } from '@solo/content-schema';
import { resolveText, toQuizWord } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { koreanWordPicture } from '../lesson/korean-word-pictures.ts';
import { formulaPieces, patternTerms } from '../lesson/overview.ts';
import type { LessonOverview as Overview } from '../lesson/overview.ts';
import { BlockView } from './BlockView.tsx';
import { ExampleSounds, exampleAudioItems } from './ExampleSounds.tsx';
import { Inline } from './Inline.tsx';
import { LessonWritingTask } from './LessonWritingTask.tsx';
import type { ReadingAidResolver } from './ReadingAid.tsx';
import { SpeakButton } from './SpeakButton.tsx';
import { stopCurrentSound } from '../speech/sound-bus.ts';
import './lesson-overview.css';

type Example = Extract<LessonBlock, { kind: 'example' }>;
const text = (value: Parameters<typeof resolveText>[0]) => resolveText(value, UI_LOCALE);

function Formula({ pieces, lang }: { readonly pieces: readonly string[]; readonly lang: string }) {
  return <div className="lesson-overview-formula">
    {pieces.map((piece, index) => /^[+/=→]$/u.test(piece)
      ? <span className="lesson-overview-operator" key={index}>{piece}</span>
      : <span className="lesson-overview-piece" key={index} lang={/^\p{Script=Hangul}+(?:\s+\p{Script=Hangul}+)*$/u.test(piece) ? lang : undefined}>
        <Inline text={piece} />
      </span>)}
  </div>;
}

function GrammarRule({ pieces, lang }: { readonly pieces: readonly string[]; readonly lang: string }) {
  const rule = pieces.join(' ');
  const legend = [
    /(^|[^a-zA-Z])V(?=[^a-zA-Z]|$)/u.test(rule) ? t('overview.legendVerb') : '',
    /(^|[^a-z])A(?=[^a-z]|$)/u.test(rule) ? t('overview.legendAdjective') : '',
    /(^|[^a-z])N(?=[^a-z]|$)/u.test(rule) ? t('overview.legendNoun') : '',
  ].filter(Boolean);
  return <div className="lesson-overview-rule">
    <Formula pieces={pieces} lang={lang} />
    {legend.length ? <p className="muted">{legend.join(' · ')}</p> : null}
  </div>;
}

function WorkedExample({ worked, spoken, lang }: {
  readonly worked: NonNullable<LessonGuide['worked']>;
  readonly spoken: string | undefined;
  readonly lang: string;
}) {
  const focus = worked.after.focus;
  const start = focus ? worked.after.text.indexOf(focus) : -1;
  return <div className="lesson-worked">
    <h3>{t('overview.worked')}</h3>
    <div className="lesson-worked-lines">
      <div>
        <span>{text(worked.before.label)}</span>
        <strong lang={lang}>{worked.before.text}</strong>
        <p>{text(worked.before.meaning)}</p>
      </div>
      <span className="lesson-worked-arrow" aria-hidden="true">→</span>
      <div>
        <span>{text(worked.after.label)}</span>
        <strong lang={lang}>{focus && start >= 0 ? <>{worked.after.text.slice(0, start)}<mark>{focus}</mark>{worked.after.text.slice(start + focus.length)}</> : worked.after.text}</strong>
        <p>{text(worked.after.meaning)}</p>
        {spoken ? <SpeakButton text={spoken} /> : null}
      </div>
    </div>
    <p className="lesson-worked-note"><Inline text={text(worked.note)} /></p>
  </div>;
}

const dialogueLines = (value: string) => value.startsWith('A: ')
  ? value.split(/\s*\/\s*(?=[AB]:\s)/u).map((line) => ({ speaker: line.slice(0, 1), line: line.slice(3) }))
  : [];

function highlightExample(value: string, terms: readonly string[]) {
  const fragments = terms.filter((term) => term !== value.trim());
  if (fragments.length === 0) return value;
  // patternTerms only returns Hangul and spaces. The pattern can match an ending attached to a stem.
  const regex = new RegExp(`(${fragments.join('|')})(?=$|[^가-힣])`, 'gu');
  return value.split(regex).map((part, index) => index % 2 === 1 ? <mark key={index}>{part}</mark> : part);
}

function ExampleText({ example, lang, terms = [], showMeaning = true, showTarget = true }: {
  readonly example: Example; readonly lang: string; readonly terms?: readonly string[];
  readonly showMeaning?: boolean; readonly showTarget?: boolean;
}) {
  const dialogue = dialogueLines(example.text);
  const translation = text(example.translations);
  const translatedDialogue = dialogueLines(translation);
  if (dialogue.length > 1) return <>
    <ul className="lesson-overview-dialogue">
      {dialogue.map(({ speaker, line }, index) => <li key={index} data-speaker={speaker}>
        <span className="lesson-overview-speaker">{speaker}</span>
        <div>
          {showTarget ? <strong lang={lang}>{highlightExample(line, terms)}</strong> : null}
          {showMeaning && translatedDialogue[index]?.speaker === speaker ? <p><Inline text={translatedDialogue[index].line} /></p> : null}
        </div>
      </li>)}
    </ul>
    {showMeaning && translatedDialogue.length === 0 && translation ? <p><Inline text={translation} /></p> : null}
  </>;
  return <>
    {showTarget ? <p className="lesson-overview-korean" lang={lang}>{highlightExample(example.text, terms)}</p> : null}
    {showMeaning && translation ? <p className="muted"><Inline text={translation} /></p> : null}
  </>;
}

function SoundExample({ example, lang, readingAid }: {
  readonly example: Example; readonly lang: string; readonly readingAid?: ReadingAidResolver | undefined;
}) {
  const speech = example.speak ?? example.text;
  const written = exampleAudioItems(example.text, speech) ?? [example.text];
  const pronunciation = /^\[([가-힣 ]+)\]/u.exec(example.transcription ?? '')?.[1]?.trim().split(/\s+/u);
  const meaning = text(example.translations);
  const changed = pronunciation?.length === written.length && written.every((word) => /^[가-힣]+$/u.test(word))
    && pronunciation.some((sound, index) => sound !== written[index]);

  if (changed && pronunciation) return <>
    <div className="lesson-overview-sound-pairs">
      {written.map((word, index) => <div className="lesson-overview-sound-pair" key={index}>
        <div><span>{t('overview.spelling')}</span><strong lang={lang}>{word}</strong></div>
        <div><span>{t('overview.pronunciation')}</span><strong lang={lang}>{pronunciation[index]}</strong></div>
        <SpeakButton text={word} itemLabel={word} />
      </div>)}
    </div>
    {meaning ? <p><Inline text={meaning} /></p> : null}
  </>;
  if (written.length > 1) {
    const cues = readingAid?.(example.transcription ?? example.text, UI_LOCALE)?.text.trim().split(/\s+/u);
    return <>
      <ExampleSounds items={written} lang={lang} readings={cues?.length === written.length ? cues : undefined} />
      {meaning ? <p><Inline text={meaning} /></p> : null}
    </>;
  }
  if (/[→=]/u.test(example.text)) {
    const pieces = formulaPieces(example.text);
    const result = pieces.at(-1);
    const sample = result && speech.split('|').some((item) => item.trim() === result) ? result : speech;
    return <><Formula pieces={pieces} lang={lang} />{meaning ? <p><Inline text={meaning} /></p> : null}<SpeakButton text={sample} /></>;
  }
  return <>
    {/^[가-힣]{2,6}$/u.test(example.text)
      ? <div className="lesson-overview-syllables" lang={lang} aria-label={example.text} role="img">
        {[...example.text].map((letter, index) => <span aria-hidden="true" key={index}>{letter}</span>)}
      </div>
      : <p className="lesson-overview-korean" lang={lang}>{example.text}</p>}
    {meaning ? <p><Inline text={meaning} /></p> : null}
    <SpeakButton text={speech} />
  </>;
}

function WordTiles({ words, lang, showMeaning }: { readonly words: readonly Vocab[]; readonly lang: string; readonly showMeaning: boolean }) {
  return <ul className="lesson-overview-words" aria-label={t('overview.vocabulary')}>
    {words.map((word) => {
      const meaning = toQuizWord(word, UI_LOCALE).meaning;
      const picture = koreanWordPicture(word.headword, meaning);
      return <li key={word.id}>
        {picture && showMeaning ? <span className="lesson-overview-picture" aria-hidden="true">{picture}</span> : null}
        <div>
          <strong lang={lang}>{word.headword}</strong>
          {showMeaning ? <p>{meaning}</p> : null}
        </div>
        <SpeakButton text={word.headword} itemLabel={word.headword} slow={false} />
      </li>;
    })}
  </ul>;
}

export function LessonOverview({ overview, lang, readingAid, writingDraftKey }: {
  readonly overview: Overview; readonly lang: string; readonly readingAid?: ReadingAidResolver | undefined;
  readonly writingDraftKey?: string | undefined;
}) {
  const id = useId();
  const [selected, setSelected] = useState(0);
  const [hideMeanings, setHideMeanings] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const { skill, hint, guide, formula, ruleNote, table, mistake, words } = overview;
  const grammar = guide?.grammar;
  const worked = guide?.worked;
  const demo = worked && overview.examples.find(({ text: sample }) => sample === worked.after.text);
  const examples = demo ? overview.examples.filter((example) => example !== demo) : overview.examples;
  const sample = examples[selected];
  const terms = (skill === 'grammar' || skill === 'writing') && formula ? patternTerms(formula.join(' ')) : [];
  const goal = guide ? text(guide.purpose) : hint;
  const showRule = Boolean(formula && !worked && (skill === 'grammar' || skill === 'writing'));
  const action = skill !== 'grammar' && skill !== 'example' ? t(`overview.action.${skill}`) : '';
  return <section className="lesson-overview" aria-labelledby={id} data-skill={skill}>
    <h2 id={id}>{t(`overview.${skill}`)}</h2>
    {goal && goal.length > 180 ? <details className="lesson-overview-detail"><summary>{t('overview.goal')}</summary><p><Inline text={goal} /></p></details>
      : goal ? <p className="lesson-overview-hint"><Inline text={goal} /></p> : null}
    {worked ? <WorkedExample worked={worked} spoken={demo?.speak ?? demo?.text} lang={lang} /> : null}
    {guide?.cases ? <dl className="lesson-overview-cases">
      {guide.cases.map(({ when, form }) => <div key={form}><dt>{text(when)}</dt><dd lang={lang}>{form}</dd></div>)}
    </dl> : null}
    {action ? <p className="lesson-overview-action">{action}</p> : null}
    {words.length > 0 ? <div className="lesson-overview-word-study">
      <button type="button" className="btn btn-ghost" aria-pressed={hideMeanings}
        onClick={() => setHideMeanings(!hideMeanings)}>{t('overview.hideMeanings')}</button>
      <WordTiles words={words} lang={lang} showMeaning={!hideMeanings} />
    </div> : null}
    {examples.length > 1 || (worked && sample) ? <div className="lesson-overview-picker" role="group" aria-label={t('overview.examples')}>
      {examples.map((example, index) => <button className="btn" type="button" key={index} aria-controls={`${id}-sample`}
        aria-pressed={index === selected} onClick={() => {
          if (index !== selected) stopCurrentSound();
          setSelected(index);
          setShowAnswer(false);
        }}>
        {skill === 'sound' && /^[가-힣]{1,6}$/u.test(example.text) ? <span lang={lang}>{example.text}</span>
          : dialogueLines(example.text).length > 1 ? t('overview.dialogue') : t('overview.sample', { n: index + (worked ? 2 : 1) })}
      </button>)}
    </div> : null}
    {sample ? <div className="lesson-overview-sample" id={`${id}-sample`} key={selected}>
      {skill === 'sound' ? <SoundExample example={sample} lang={lang} readingAid={readingAid} />
        : skill === 'listening' ? <>
          <SpeakButton text={sample.speak ?? sample.text} />
          <details className="lesson-overview-transcript">
            <summary>{t('overview.transcript')}</summary>
            <ExampleText example={sample} lang={lang} />
          </details>
        </> : skill === 'reading' ? <>
          <ExampleText example={sample} lang={lang} showMeaning={showAnswer} />
          <div className="lesson-overview-reading-tools">
            {sample.translations ? <button type="button" aria-expanded={showAnswer} className="btn btn-ghost"
              onClick={() => setShowAnswer(!showAnswer)}>{t(showAnswer ? 'overview.hideTranslation' : 'overview.revealTranslation')}</button> : null}
            <SpeakButton text={sample.speak ?? sample.text} />
          </div>
        </> : <>
          <ExampleText example={sample} lang={lang} terms={terms} showTarget={skill !== 'writing' || !showAnswer}
            showMeaning={skill !== 'vocabulary' || !hideMeanings} />
          {skill !== 'writing' || !showAnswer ? <SpeakButton text={sample.speak ?? sample.text} /> : null}
          {skill === 'writing' && sample.translations ? <button type="button" className="btn btn-ghost" aria-pressed={showAnswer}
            onClick={() => setShowAnswer(!showAnswer)}>{t('overview.hideWritingModel')}</button> : null}
        </>}
    </div> : null}
    {showRule && formula ? <GrammarRule pieces={formula} lang={lang} /> : null}
    {table || ruleNote || (formula && !showRule && !guide?.cases) ? <details className="lesson-overview-detail">
      <summary>{t('overview.ruleDetails')}</summary>
      {formula && !showRule && !guide?.cases ? <GrammarRule pieces={formula} lang={lang} /> : null}
      {ruleNote ? <p><Inline text={ruleNote} /></p> : null}
      {table ? <BlockView block={table} lang={lang} /> : null}
    </details> : null}
    {guide?.writing ? <LessonWritingTask key={writingDraftKey} task={guide.writing} lang={lang} draftKey={writingDraftKey} /> : null}
    {guide?.recall ? <div className="lesson-overview-recall">
      <p><strong>{t('overview.recall')}</strong> <Inline text={text(guide.recall.prompt)} /></p>
      <details className="lesson-overview-detail"><summary>{t('overview.checkYourself')}</summary><p><Inline text={text(guide.recall.answer)} /></p></details>
    </div> : mistake ? <details className="lesson-overview-detail">
      <summary>{t('overview.commonMistake')}</summary>
      <BlockView block={mistake} lang={lang} />
    </details> : null}
    {grammar ? (['apply', 'review'] as const).map(kind => {
      const exercises = grammar[kind];
      if (exercises.length === 0) return null;
      return <details key={kind} className="lesson-overview-detail lesson-grammar-practice">
        <summary>{t(kind === 'apply' ? 'overview.grammarApply' : 'overview.grammarReview')}</summary>
        <ol>{exercises.map(exercise => <li key={exercise.form}>
          {kind === 'apply' ? <strong lang={lang}>{exercise.form}</strong> : null}
          {exercise.rule ? <p><Inline text={text(exercise.rule)} /></p> : null}
          {exercise.example ? <p><strong lang={lang}>{exercise.example.text}</strong><br />{text(exercise.example.meaning)}</p> : null}
          <p><Inline text={text(exercise.prompt)} /></p>
          <details className="lesson-overview-detail">
            <summary>{t('overview.grammarModelAnswer')}</summary>
            {kind === 'review' ? <p><strong lang={lang}>{exercise.form}</strong></p> : null}
            <p><Inline text={text(exercise.answer)} /></p>
          </details>
        </li>)}</ol>
      </details>;
    }) : null}
  </section>;
}
