import { useState } from 'react';
import { isAiDraft, own, resolveText } from '@solo/core';
import type { QuizWord } from '@solo/core';
import type { Vocab } from '@solo/content-schema';
import { ReadingAid } from '../components/ReadingAid.tsx';
import type { ReadingAidResolver } from '../components/ReadingAid.tsx';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { UI_LOCALE } from '../config.ts';
import { PageHeading } from '../components/PageHeading.tsx';
import { SpeakButton, SpeechNotice } from '../components/SpeakButton.tsx';
import { t } from '../i18n/t.ts';
import { matchesVocabulary } from '../review/vocabulary-search.ts';
import { useCourseWords } from '../review/words.ts';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import { useCourse } from '../state.tsx';
import { WritingButton, WritingPractice } from '../components/WritingPractice.tsx';

const PAGE = 40;
const topicOf = (word: Vocab) => resolveText(word.topic, UI_LOCALE);
const FILTERS = [
  { id: 'all', label: 'vocab.filterAll' },
  { id: 'saved', label: 'vocab.filterSaved' },
  { id: 'active', label: 'vocab.filterActive' },
  { id: 'paused', label: 'vocab.filterPaused' },
] as const;
type Filter = typeof FILTERS[number]['id'];

export function VocabularyPage() {
  const { entry } = useCourse();
  return <SpeechProvider speech={entry.speech}><VocabularyContent /></SpeechProvider>;
}

function VocabularyContent() {
  const { entry, progress, dispatch, sync, today } = useCourse();
  const { vocab, byId } = useCourseWords();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [level, setLevel] = useState('');
  const [topic, setTopic] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [writing, setWriting] = useState<readonly QuizWord[]>();
  const stateOf = (id: string) => own(progress.vocab, id)?.state;
  const learnedCount = vocab.filter((word) => stateOf(word.id) !== undefined).length;
  const needle = query.trim().toLowerCase();
  const stages = entry.index.stages;
  const stageFor = (word: Vocab) => word.stageId ?? stages.find((stage) => stage.levelCode === word.levelCode)?.id;
  const populatedStages = stages.filter((stage) => vocab.some((word) => stageFor(word) === stage.id));
  const levels = new Map(populatedStages.map((stage) => [stage.id, resolveText(stage.labels, UI_LOCALE)]));
  const levelWords = level ? vocab.filter((word) => stageFor(word) === level) : vocab;
  const topics = [...new Set(levelWords.map(topicOf).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, UI_LOCALE));
  const busy = Boolean(sync?.busy || sync?.error);
  const found = levelWords.filter((word) => {
    if (topic && topicOf(word) !== topic) return false;
    const state = stateOf(word.id);
    if (filter === 'saved' && state === undefined) return false;
    if (filter === 'active' && state !== 'reviewing') return false;
    if (filter === 'paused' && state !== 'paused') return false;
    return !needle || matchesVocabulary(word, byId.get(word.id)?.meaning ?? '', needle, entry.readingAid?.(word.headword, UI_LOCALE)?.text);
  });
  const visible = found.slice(0, limit);

  return (
    <div>
      <PageHeading title={t('vocab.title')} subtitle={t('vocab.subtitle')} />
      {vocab.length === 0 ? (
        <section className="card empty"><h3>{t('vocab.empty')}</h3><p>{t('vocab.emptyBody')}</p></section>
      ) : (
        <>
          <SpeechNotice />
          <div className="toolbar">
            <label className="sr-only" htmlFor="vocab-search">{t('vocab.search')}</label>
            <input id="vocab-search" className="search" type="search" value={query} placeholder={t('vocab.search')} autoComplete="off"
              onChange={(event) => { setQuery(event.target.value); setLimit(PAGE); }} />
            <div className="mode-chips" role="group" aria-label={t('vocab.filterLabel')}>
              {FILTERS.map(({ id, label }) => (
                <button key={id} type="button" className={`mode-chip${filter === id ? ' on' : ''}`} aria-pressed={filter === id} onClick={() => { setFilter(id); setLimit(PAGE); }}>{t(label)}</button>
              ))}
            </div>
          </div>
          <div className="vocab-filters">
            {populatedStages.length > 0 ? (
              <label>{t('vocab.level')}
                <select className="text-input" value={level} onChange={(event) => {
                  const next = event.target.value;
                  setLevel(next);
                  if (next && topic && !vocab.some((word) => stageFor(word) === next && topicOf(word) === topic)) setTopic('');
                  setLimit(PAGE);
                }}>
                  <option value="">{t('vocab.allLevels')}</option>
                  {[...levels].map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
            ) : null}
            {topics.length > 0 ? (
              <label>{t('vocab.topic')}
                <select className="text-input" value={topic} onChange={(event) => { setTopic(event.target.value); setLimit(PAGE); }}>
                  <option value="">{t('vocab.allTopics')}</option>
                  {topics.map((label) => <option key={label} value={label}>{label}</option>)}
                </select>
              </label>
            ) : null}
          </div>
          <div className="vocab-results">
            <p className="muted" role="status">{t('vocab.count', { shown: visible.length, total: found.length })} · {t('vocab.savedCount', { n: learnedCount })}</p>
            {visible.length > 0 ? (
              <button type="button" className="btn btn-primary" onClick={() => setWriting(visible.map(({ id }) => byId.get(id)!))}>
                {t('vocab.writeVisible', { n: visible.length })}
              </button>
            ) : null}
          </div>
          {found.length === 0 ? <p className="muted">{t('vocab.none')}</p> : (
            <ul className="vocab-grid">
              {visible.map((word) => <WordCard key={word.id} word={word} lang={entry.bcp47} readingAid={entry.readingAid} state={stateOf(word.id)} quizWord={byId.get(word.id)!}
                levelLabel={levels.get(stageFor(word) ?? '')}
                busy={busy}
                onAdd={() => dispatch({ type: 'vocab-added', vocabId: word.id, at: today })}
                onToggle={(next) => dispatch({ type: 'vocab-state', vocabId: word.id, state: next })} />)}
            </ul>
          )}
          {writing ? <WritingPractice words={writing} onClose={() => setWriting(undefined)} /> : null}
          {found.length > limit ? <button type="button" className="btn btn-ghost" onClick={() => setLimit(limit + PAGE)}>{t('vocab.more')}</button> : null}
        </>
      )}
    </div>
  );
}

function WordCard({ word, lang, readingAid, state, quizWord, levelLabel, onAdd, onToggle, busy }: {
  readonly word: Vocab; readonly lang: string; readonly state: 'reviewing' | 'paused' | undefined;
  readonly quizWord: QuizWord; readonly levelLabel?: string | undefined;
  readonly onAdd: () => void;
  readonly onToggle: (next: 'reviewing' | 'paused') => void;
  readonly busy: boolean;
  readonly readingAid?: ReadingAidResolver | undefined;
}) {
  const aid = readingAid?.(word.headword, UI_LOCALE);
  const fields = Object.entries(word.fields).filter(([key, value]) => value !== '' && !(aid && key === 'romanization')).map(([, value]) => value);
  const learned = state !== undefined;
  const topic = topicOf(word);
  return (
    <li className="card vocab-card" data-state={state ?? 'new'}>
      <div className="vocab-word" lang={lang}>{word.headword}{isAiDraft(word) ? <DraftBadge /> : null}</div>
      {aid ? <ReadingAid aid={aid} reference={word.fields['romanization']} /> : null}
      {fields.length > 0 ? <div className="vocab-fields">{fields.join(' · ')}</div> : null}
      <div className="vocab-gloss">{quizWord.meaning}</div>
      {levelLabel || topic ? <p className="muted vocab-meta">{[levelLabel, topic].filter(Boolean).join(' · ')}</p> : null}
      <div className="vocab-state">
        <span className={`badge ${state === 'reviewing' ? 'badge-available' : state === 'paused' ? 'badge-failed' : 'badge-locked'}`}>
          {state === 'reviewing' ? t('vocab.stateActive') : state === 'paused' ? t('vocab.statePaused') : t('vocab.notLearned')}
        </span>
        {learned ? (
          <button type="button" className="btn btn-ghost" disabled={busy} aria-label={`${state === 'paused' ? t('rv.resume') : t('rv.pause')}: ${word.headword}`}
            onClick={() => onToggle(state === 'paused' ? 'reviewing' : 'paused')}>{state === 'paused' ? t('rv.resume') : t('rv.pause')}</button>
        ) : (
          <button type="button" className="btn btn-ghost" disabled={busy} aria-label={t('vocab.addWord', { word: word.headword })} onClick={onAdd}>{t('vocab.add')}</button>
        )}
      </div>
      <SpeakButton text={word.headword} />
      <WritingButton word={quizWord} />
      {word.examples.map((example, index) => (
        <div className="example" key={index}>
          <b lang={lang}>{example.text}</b><br />
          <span>{resolveText(example.translations, UI_LOCALE)}</span>
          <div><SpeakButton text={example.text} /></div>
        </div>
      ))}
    </li>
  );
}
