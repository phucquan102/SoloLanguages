import { useDeferredValue, useMemo, useState } from 'react';
import { isAiDraft, own, resolveText } from '@solo/core';
import type { QuizWord } from '@solo/core';
import type { Vocab } from '@solo/content-schema';
import { ReadingAid } from '../components/ReadingAid.tsx';
import type { ReadingAidResolver } from '../components/ReadingAid.tsx';
import { NavIcon } from '../components/NavIcon.tsx';
import { Select, SearchableSelect } from '../components/Select.tsx';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { UI_LOCALE } from '../config.ts';
import { PageHeading } from '../components/PageHeading.tsx';
import { SpeakButton, SpeechNotice } from '../components/SpeakButton.tsx';
import { t } from '../i18n/t.ts';
import { FLASHCARD_BATCH_SIZE, FlashcardSession } from '../review/FlashcardSession.tsx';
import { indexVocabulary, matchesIndexedVocabulary } from '../review/vocabulary-search.ts';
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
  const { vocab, byId, bank, bankStatus, retryBank } = useCourseWords();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [level, setLevel] = useState('');
  const [topic, setTopic] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [writing, setWriting] = useState<readonly QuizWord[]>();
  const [flashcards, setFlashcards] = useState<readonly Vocab[]>();
  const stateOf = (id: string) => own(progress.vocab, id)?.state;
  const learnedCount = Object.keys(progress.vocab).filter((id) => byId.has(id)).length;
  const searchText = query.trim().normalize('NFC').toLowerCase();
  const needle = useDeferredValue(searchText);
  const stageOptions = useMemo(() => new Map(entry.index.stages.map((stage) => [stage.levelCode, stage.id])), [entry]);
  const levelOf = (word: Vocab) => word.stageId ?? (word.levelCode && (stageOptions.get(word.levelCode) ?? word.levelCode));
  const categories = useMemo(() => vocab.map((word) => ({ word, levelId: word.stageId
    ?? (word.levelCode && (stageOptions.get(word.levelCode) ?? word.levelCode)), topic: topicOf(word) })), [vocab, stageOptions]);
  const levels = useMemo(() => {
    const populated = new Set(categories.map(({ levelId }) => levelId));
    return new Map([...entry.index.stages.map((stage) => [stage.id, resolveText(stage.labels, UI_LOCALE)] as const),
      ...Object.entries(bank?.levels ?? {})].filter(([id]) => populated.has(id)));
  }, [entry, categories, bank]);
  const levelWords = useMemo(() => level ? categories.filter(({ levelId }) => levelId === level) : categories, [categories, level]);
  const topics = useMemo(() => [...new Set(levelWords.map(({ topic: label }) => label).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, UI_LOCALE)), [levelWords]);
  const searching = needle !== '';
  const searchIndex = useMemo(() => searching ? new Map(vocab.map((word) => [word.id, indexVocabulary(word,
    byId.get(word.id)?.meaning ?? '', word.stageId ? entry.readingAid?.(word.headword, UI_LOCALE)?.text : undefined)])) : undefined,
  [searching, vocab, byId, entry]);
  const busy = Boolean(sync?.busy || sync?.error);
  const found = useMemo(() => levelWords.filter(({ word, topic: label }) => {
    if (topic && label !== topic) return false;
    const state = own(progress.vocab, word.id)?.state;
    if (filter === 'saved' && state === undefined) return false;
    if (filter === 'active' && state !== 'reviewing') return false;
    if (filter === 'paused' && state !== 'paused') return false;
    return !searchIndex || matchesIndexedVocabulary(searchIndex.get(word.id)!, needle);
  }).map(({ word }) => word), [levelWords, filter, topic, searchIndex, needle, progress.vocab]);
  const visible = found.slice(0, limit);

  return (
    <div>
      <PageHeading title={t('vocab.title')} subtitle={t('vocab.subtitle')} />
      {bankStatus === 'loading' ? <p className="muted" role="status">{t('vocab.loadingBank')}</p> : null}
      {bankStatus === 'error' ? <p className="muted" role="status">{t('vocab.bankUnavailable')} <button className="btn btn-link" type="button" onClick={retryBank}>{t('vocab.retryBank')}</button></p> : null}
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
            {levels.size > 0 ? (
              <Select label={t('vocab.level')} value={level}
                items={[
                  { value: '', label: t('vocab.allLevels') },
                  ...[
                    { label: t('vocab.curriculumLevels'), options: entry.index.stages.flatMap((stage) => {
                      const label = levels.get(stage.id);
                      return label ? [{ value: stage.id, label }] : [];
                    }) },
                    { label: t('vocab.dictionaryLevels'), options: Object.keys(bank?.levels ?? {}).flatMap((id) => {
                      const label = levels.get(id);
                      return label ? [{ value: id, label }] : [];
                    }) },
                  ].filter((group) => group.options.length > 0),
                ]}
                onChange={(next) => {
                  setLevel(next);
                  if (next && topic && !categories.some(({ levelId, topic: label }) => levelId === next && label === topic)) setTopic('');
                  setLimit(PAGE);
                }} />
            ) : null}
            {topics.length > 0 ? (
              <SearchableSelect label={t('vocab.topic')} value={topic}
                items={[{ value: '', label: t('vocab.allTopics') }, ...topics.map((label) => ({ value: label, label }))]}
                onChange={(value) => { setTopic(value); setLimit(PAGE); }} />
            ) : null}
          </div>
          {found.length > 0 ? <section className="flashcards-start" aria-labelledby="flashcards-start-title">
            <span className="flashcards-start-icon"><NavIcon name="vocabulary" /></span>
            <div>
              <h2 id="flashcards-start-title">{t('flashcards.title')}</h2>
              <p>{t('flashcards.intro', { n: Math.min(FLASHCARD_BATCH_SIZE, found.length) })}</p>
            </div>
            <button type="button" className="btn btn-primary" disabled={needle !== searchText} onClick={() => setFlashcards(found)}>
              {t('flashcards.start')}<NavIcon name="arrow" />
            </button>
          </section> : null}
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
                levelLabel={levels.get(levelOf(word) ?? '')}
                dictionaryLink={bank?.source.entriesUrl && word.provenance.source.file === bank.source.url
                  ? bank.source.entriesUrl + encodeURIComponent(String(word.provenance.source.item)) : undefined}
                busy={busy}
                onAdd={() => dispatch({ type: 'vocab-added', vocabId: word.id, at: today })}
                onToggle={(next) => dispatch({ type: 'vocab-state', vocabId: word.id, state: next })} />)}
            </ul>
          )}
          {writing ? <WritingPractice words={writing} onClose={() => setWriting(undefined)} /> : null}
          {flashcards ? <FlashcardSession words={flashcards} onClose={() => setFlashcards(undefined)} /> : null}
          {found.length > limit ? <button type="button" className="btn btn-ghost" onClick={() => setLimit(limit + PAGE)}>{t('vocab.more')}</button> : null}
        </>
      )}
      {bank ? <p className="muted">{t('vocab.bankSource')} <a href={bank.source.url}>{bank.source.title}</a> · <a href={bank.source.licenseUrl}>{bank.source.license}</a></p> : null}
    </div>
  );
}

function WordCard({ word, lang, readingAid, state, quizWord, levelLabel, dictionaryLink, onAdd, onToggle, busy }: {
  readonly word: Vocab; readonly lang: string; readonly state: 'reviewing' | 'paused' | undefined;
  readonly quizWord: QuizWord; readonly levelLabel?: string | undefined;
  readonly dictionaryLink?: string | undefined;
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
      {dictionaryLink ? <div><a className="btn btn-link" href={dictionaryLink} target="_blank" rel="noreferrer">{t('vocab.openDictionary')}</a></div> : null}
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
