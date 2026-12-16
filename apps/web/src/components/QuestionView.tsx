import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { Question } from '@solo/content-schema';
import { originalIndex, questionSeed, resolveText, shuffleOrder } from '@solo/core';
import type { AnswerInput } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { useSpeech } from '../speech/SpeechProvider.tsx';
import { Notice } from './Notice.tsx';
import { useReadingAid } from './ReadingSupport.tsx';
import { Inline, plainInline } from './Inline.tsx';
import { SpeakButton, SpeechNotice } from './SpeakButton.tsx';

export interface QuestionViewProps {
  readonly question: Question;
  readonly lang: string;
  /** The answer is locked while feedback is showing. */
  readonly locked: boolean;
  readonly submitLabel: string;
  /** Legacy heuristic: read `passage` aloud. Ignored when the question has a `stimulus`. */
  readonly listening: boolean;
  readonly requireAudio?: boolean;
  readonly allowAudioFallback?: boolean;
  /** Session/attempt id; with the question id it seeds the option order. */
  readonly seed: string;
  readonly onSubmit: (input: AnswerInput) => void;
  readonly initialInput?: AnswerInput | undefined;
  readonly onInput?: (input: AnswerInput) => void;
  /** Feedback and next-step buttons, rendered under the form. */
  readonly children?: ReactNode;
}

/** Listening prompt: plays the passage, or shows it as text when no voice exists. Never claims audio played. */
function ListeningPrompt({ passage, lang }: { readonly passage: string | undefined; readonly lang: string }) {
  const speech = useSpeech();
  const [revealed, setRevealed] = useState(false);
  const canPlay = Boolean(passage && speech.canSpeak(passage));
  if (!passage) return null;
  return (
    <div className="listening">
      <p className="label">{t('speech.listenQuestion')}</p>
      <SpeakButton text={passage} />
      {canPlay ? (
        <button type="button" className="btn btn-link" onClick={() => setRevealed((v) => !v)}>
          {revealed ? t('speech.hideText') : t('speech.showText')}
        </button>
      ) : null}
      {!canPlay || revealed ? <p className="passage" lang={lang}>{passage}</p> : null}
    </div>
  );
}

/** Listening stimulus: the audio is never shown as text. Without a matching voice the fallback prompt replaces it. */
function StimulusPrompt({ stimulus, lang, strict, onPlaybackFailure }: { readonly stimulus: NonNullable<Question['stimulus']>; readonly lang: string; readonly strict?: boolean | undefined; readonly onPlaybackFailure?: (() => void) | undefined }) {
  const speech = useSpeech();
  const [played, setPlayed] = useState(false);
  const target = stimulus.lang;
  if (speech.availability === 'loading') return <p className="muted" role="status">{t('speech.loading')}</p>;
  if (!speech.canSpeak(stimulus.text, target)) {
    if (speech.availability !== 'ready') return <SpeechNotice />;
    return <Notice tone="warn">{t('speech.noVoice', { tags: target ?? speech.tags.join(', ') })}</Notice>;
  }
  return (
    <div className="stimulus" lang={target ?? lang}>
      <span onClick={() => setPlayed(true)}><SpeakButton text={stimulus.text} lang={target} label={played ? t('speech.replay') : t('speech.listen')} slow={!strict} audioOnly onPlaybackFailure={onPlaybackFailure} /></span>
    </div>
  );
}

export function QuestionView({ question, lang, locked, submitLabel, listening, requireAudio, allowAudioFallback, seed, onSubmit, initialInput, onInput, children }: QuestionViewProps) {
  const speech = useSpeech();
  const readingAid = useReadingAid();
  const stimulus = question.stimulus;
  const [failed, setFailed] = useState(false);
  const [readInstead, setReadInstead] = useState(false);
  const recordFailure = useCallback(() => setFailed(true), []);
  const audioOk = !stimulus || speech.canSpeak(stimulus.text, stimulus.lang);
  const audioBlocked = Boolean(requireAudio && stimulus && !speech.canSpeak(stimulus.text, stimulus.lang));
  const order = useMemo(
    () => (question.kind === 'choice' ? shuffleOrder(question.options.length, questionSeed(seed, question.id)) : []),
    [question, seed],
  );
  const [selected, setSelected] = useState<number | undefined>(()=>{const index=typeof initialInput==='number'?order.indexOf(initialInput):-1;return index<0?undefined:index;});
  const [typed, setTyped] = useState(()=>typeof initialInput==='string'?initialInput:'');
  const typedInput=useRef<HTMLInputElement>(null);
  const previousInput=useRef({locked,initialInput,questionId:question.id,order:order.join(',')});
  // True while an OS input method (IME) is composing; Enter then confirms the composition, not the answer.
  const composing = useRef(false);
  // With a stimulus, the audio prompt shows only when audio can play; otherwise the same-objective fallback does.
  const showFallback = stimulus && !requireAudio && (readInstead || (!audioOk && speech.availability !== 'loading'));
  const prompt = resolveText(showFallback ? stimulus.fallback.prompt : question.prompt, UI_LOCALE);
  // Retry (locked -> unlocked) starts from a clean answer.
  useEffect(() => {
    const previous=previousInput.current,next={locked,initialInput,questionId:question.id,order:order.join(',')};
    previousInput.current=next;
    if(previous.locked===next.locked&&previous.initialInput===next.initialInput&&previous.questionId===next.questionId&&previous.order===next.order)return;
    if (!locked) {
      const display=typeof initialInput==='number'?order.indexOf(initialInput):-1;setSelected(display<0?undefined:display);
      // The browser owns the editable value while its input method is composing (e.g. Telex u+w -> ư).
      // Rewriting it from a React render can replace the composed character with the earlier plain vowel.
      if(!composing.current){const value=typeof initialInput==='string'?initialInput:'';if(typedInput.current&&typedInput.current.value!==value)typedInput.current.value=value;setTyped(value);}
    }
  }, [locked, initialInput, order, question.id]);
  const inputConfig = question.kind === 'typed' ? question.answerInput : undefined;
  const inputHint = inputConfig?.hint ? resolveText(inputConfig.hint, UI_LOCALE) : '';
  const inputGuide = inputConfig?.guide ? resolveText(inputConfig.guide, UI_LOCALE) : '';
  const hintId = `hint-${question.id}`;
  const ready = question.kind === 'choice' ? selected !== undefined : typed.trim() !== '';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (locked || audioBlocked || !ready || composing.current) return;
    if (question.kind === 'choice') {
      const original = originalIndex(order, selected as number);
      if (original === undefined) return;
      onSubmit(original);
    } else onSubmit(typedInput.current?.value??typed);
  };

  return (
    <form className="question" onSubmit={submit}>
      {audioBlocked ? <Notice tone="warn">{t('exam.audioRequired')}</Notice> : stimulus ? <StimulusPrompt stimulus={stimulus} lang={lang} strict={requireAudio}
        onPlaybackFailure={allowAudioFallback && !requireAudio ? recordFailure : undefined} /> : listening ? <ListeningPrompt passage={question.passage} lang={lang} /> : question.passage ? <div><p className="passage" lang={lang}>{question.passage}</p>{requireAudio ? null : <SpeakButton text={question.passage} />}</div> : null}
      {failed && !showFallback && !locked ? <button type="button" className="btn btn-ghost" onClick={() => setReadInstead(true)}>{t('speech.readInstead')}</button> : null}
      {question.kind === 'choice' ? (
        <fieldset className={`options${question.optionImages?' options-visual':''}`} role="radiogroup" disabled={locked || audioBlocked}>
          <legend className="prompt"><Inline text={prompt} /></legend>
          {order.map((originalOption, index) => {
            const option = question.options[originalOption]!;
            const visual=question.optionImages?.[originalOption];
            const label = resolveText(option, UI_LOCALE) || t('lesson.optionN', { n: index + 1 });
            const id = `o-${question.id}-${index}`;
            return (
              <div key={index} className={`option${selected === index ? ' selected' : ''}`}>
                <input
                  id={id} type="radio" name={`q-${question.id}`} value={String(index)} aria-label={visual?resolveText(visual.alt,UI_LOCALE):plainInline(label, readingAid, true)}
                  checked={selected === index} onChange={() => {setSelected(index);onInput?.(originalOption);}}
                />
                <label htmlFor={id}>
                  <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + (index % 26))}</span>
                  <span className="option-text" lang={visual?UI_LOCALE:typeof option === 'string' ? lang : undefined}>{visual?<img className="option-image" src={visual.src} alt={resolveText(visual.alt,UI_LOCALE)}/>:<Inline text={label} readingReference />}</span>
                </label>
              </div>
            );
          })}
        </fieldset>
      ) : (
        <div className="typed">
          <label className="prompt" htmlFor={`a-${question.id}`}><Inline text={prompt} /></label>
          <input
            ref={typedInput} id={`a-${question.id}`} type="text" defaultValue={typeof initialInput==='string'?initialInput:''} readOnly={locked || audioBlocked} lang={inputConfig?.lang ?? lang} aria-describedby={inputHint ? hintId : undefined} placeholder={t('lesson.typeHere')}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
            onChange={(event) => {setTyped(event.target.value);onInput?.(event.target.value);}}
            onCompositionStart={() => { composing.current = true; }}
            onCompositionEnd={(event) => { composing.current = false; setTyped(event.currentTarget.value);onInput?.(event.currentTarget.value); }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (composing.current || event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
            }}
          />
          {inputConfig?.lang.split('-')[0]==='vi'?<fieldset className="input-characters" disabled={locked}>
            <legend>{t('lesson.vietnameseKeyboard')}</legend>
            <div className="actions">{Array.from('ăâêôơưđ').map(character=><button type="button" className="btn btn-ghost" key={character} aria-label={t('lesson.insertCharacter',{character})} onClick={()=>{
              const input=typedInput.current;if(!input||locked)return;
              input.setRangeText(character,input.selectionStart??input.value.length,input.selectionEnd??input.value.length,'end');
              setTyped(input.value);onInput?.(input.value);input.focus();
            }}>{character}</button>)}</div>
            <p className="muted">{t('lesson.vietnameseKeyboardHint')}</p>
          </fieldset>:null}
          {inputHint ? <p className="muted input-hint" id={hintId}>{inputHint}</p> : null}
          {inputGuide ? <details className="input-guide"><summary>{t('lesson.inputGuide')}</summary><p>{inputGuide}</p></details> : null}
        </div>
      )}
      {!locked ? <button type="submit" className="btn btn-primary btn-lg" disabled={!ready || audioBlocked}>{submitLabel}</button> : null}
      {children}
    </form>
  );
}
