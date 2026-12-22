import { lazy, Suspense, useDeferredValue, useMemo, useState } from 'react';
import { own, resolveText } from '@solo/core';
import type { QuizWord } from '@solo/core';
import type { Vocab } from '@solo/content-schema';
import { ReadingAid } from '../components/ReadingAid.tsx';
import type { ReadingAidResolver } from '../components/ReadingAid.tsx';
import { NavIcon } from '../components/NavIcon.tsx';
import { Select, SearchableSelect } from '../components/Select.tsx';
import { UI_LOCALE } from '../config.ts';
import { PageHeading } from '../components/PageHeading.tsx';
import { SpeakButton, SpeechNotice } from '../components/SpeakButton.tsx';
import { t } from '../i18n/t.ts';
import { FlashcardSession } from '../review/FlashcardSession.tsx';
import { FLASHCARD_BATCH_SIZE, useFlashcardDeck } from '../review/flashcard-draft.ts';
import { indexVocabulary, matchesIndexedVocabulary } from '../review/vocabulary-search.ts';
import { useCourseWords } from '../review/words.ts';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import { useCourse } from '../state.tsx';
import { WritingButton, WritingPractice } from '../components/WritingPractice.tsx';

const GradeOneDecks = lazy(() => import('./GradeOneDecks.tsx'));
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
  return <SpeechProvider speech={entry.speech} recordedOnly={entry.language === 'ko'}><VocabularyContent /></SpeechProvider>;
}

function VocabularyContent() {
  const { entry, progress, dispatch, sync, today } = useCourse();
  const { vocab, vocabById, byId, bank, bankStatus, retryBank } = useCourseWords();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [level, setLevel] = useState('');
  const [topic, setTopic] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [writing, setWriting] = useState<readonly QuizWord[]>();
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const deck = useFlashcardDeck('library', vocabById);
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
  const selection = selected.size ? found.filter(({ id }) => selected.has(id)) : [];
  const practiceWords = selection.length ? selection : found;

  return (
    <div className="learning-library">
      <PageHeading title={t('vocab.title')} subtitle={t('vocab.subtitle')} />
      {entry.language === 'en' && entry.course === 'general' ? <Suspense fallback={null}><GradeOneDecks /></Suspense> : null}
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
          <details className="learning-accordion" open>
            <summary>{t('learning.filters')}</summary>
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
          </details>
          {found.length > 0 || deck.resumable ? <section className="flashcards-start" aria-labelledby="flashcards-start-title">
            <span className="flashcards-start-icon"><NavIcon name="vocabulary" /></span>
            <div>
              <h2 id="flashcards-start-title">{t('flashcards.title')}</h2>
              {practiceWords.length ? <p>{t('flashcards.intro', { n: Math.min(FLASHCARD_BATCH_SIZE, practiceWords.length) })}</p> : null}
            </div>
            {deck.resumable ? <button type="button" className="btn btn-ghost" onClick={deck.resume}>{t('flashcards.resume')}</button> : null}
            <button type="button" className="btn btn-primary" disabled={!practiceWords.length || needle !== searchText} onClick={() => deck.start(practiceWords)}>
              {t('flashcards.start')}<NavIcon name="arrow" />
            </button>
          </section> : null}
          <div className="vocab-results">
            <p className="muted" role="status">{t('vocab.count', { shown: visible.length, total: found.length })} · {t('vocab.savedCount', { n: learnedCount })}</p>
            {selection.length > 0 ? <button type="button" className="btn btn-link" onClick={() => setSelected(new Set())}>
              {t('learning.clearSelection', { n: selection.length })}
            </button> : null}
            {visible.length > 0 ? (
              <button type="button" className="btn btn-ghost" onClick={() => setWriting((selection.length ? selection : visible).map(({ id }) => byId.get(id)!))}>
                {selection.length ? t('learning.writeSelected', { n: selection.length }) : t('vocab.writeVisible', { n: visible.length })}
              </button>
            ) : null}
          </div>
          {found.length === 0 ? <p className="muted">{t('vocab.none')}</p> : (
            <ul className="vocab-grid">
              {visible.map((word) => <WordCard key={word.id} word={word} lang={entry.bcp47} readingAid={entry.readingAid} state={stateOf(word.id)} quizWord={byId.get(word.id)!}
                selected={selected.has(word.id)} onSelect={() => setSelected((previous) => {
                  const next = new Set(previous);
                  if (next.has(word.id)) next.delete(word.id); else next.add(word.id);
                  return next;
                })}
                levelLabel={levels.get(levelOf(word) ?? '')}
                dictionaryLink={bank?.source.entriesUrl && word.provenance.source.file === bank.source.url
                  ? bank.source.entriesUrl + encodeURIComponent(String(word.provenance.source.item)) : undefined}
                busy={busy}
                onAdd={() => dispatch({ type: 'vocab-added', vocabId: word.id, at: today })}
                onToggle={(next) => dispatch({ type: 'vocab-state', vocabId: word.id, state: next })} />)}
            </ul>
          )}
          {writing ? <WritingPractice words={writing} onClose={() => setWriting(undefined)} /> : null}
          {deck.draft ? <FlashcardSession words={vocabById} draft={deck.draft} onSave={deck.save} onClose={deck.close} onFinish={deck.finish} /> : null}
          {found.length > limit ? <button type="button" className="btn btn-ghost" onClick={() => setLimit(limit + PAGE)}>{t('vocab.more')}</button> : null}
        </>
      )}
      {bank ? <p className="muted">{t('vocab.bankSource')} <a href={bank.source.url}>{bank.source.title}</a> · <a href={bank.source.licenseUrl}>{bank.source.license}</a></p> : null}
    </div>
  );
}

function WordCard({ word, lang, readingAid, state, quizWord, levelLabel, dictionaryLink, onAdd, onToggle, busy, selected, onSelect }: {
  readonly word: Vocab; readonly lang: string; readonly state: 'reviewing' | 'paused' | undefined;
  readonly quizWord: QuizWord; readonly levelLabel?: string | undefined;
  readonly dictionaryLink?: string | undefined;
  readonly onAdd: () => void;
  readonly onToggle: (next: 'reviewing' | 'paused') => void;
  readonly busy: boolean;
  readonly selected: boolean;
  readonly onSelect: () => void;
  readonly readingAid?: ReadingAidResolver | undefined;
}) {
  const aid = readingAid?.(word.headword, UI_LOCALE);
  const fields = Object.entries(word.fields).filter(([key, value]) => value !== '' && !(aid && key === 'romanization')).map(([, value]) => value);
  const wordClass = resolveText(word.partOfSpeech, UI_LOCALE);
  const learned = state !== undefined;
  const topic = topicOf(word);
  return (
    <li className="card vocab-card" data-state={state ?? 'new'} data-selected={selected || undefined}>
      <div className="vocab-card-title">
        <div className="vocab-word" lang={lang}>{word.headword}</div>
        <label><input type="checkbox" aria-label={t('learning.selectWord', { word: word.headword })} checked={selected} onChange={onSelect} /></label>
      </div>
      <div className="vocab-gloss">{quizWord.meaning}</div>
      {wordClass ? <p className="muted vocab-meta">{wordClass}</p> : null}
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
      {aid || fields.length || dictionaryLink || word.examples.length ? <details className="vocab-details">
        <summary>{t('learning.wordDetails')}</summary>
        {aid ? <ReadingAid aid={aid} reference={word.fields['romanization']} /> : null}
        {fields.length > 0 ? <div className="vocab-fields">{fields.join(' · ')}</div> : null}
      {dictionaryLink ? <div><a className="btn btn-link" href={dictionaryLink} target="_blank" rel="noreferrer">{t('vocab.openDictionary')}</a></div> : null}
      {word.examples.map((example, index) => (
        <div className="example" key={index}>
          <b lang={lang}>{example.text}</b><br />
          <span>{resolveText(example.translations, UI_LOCALE)}</span>
          <div><SpeakButton text={example.text} /></div>
        </div>
      ))}
      </details> : null}
    </li>
  );
}
