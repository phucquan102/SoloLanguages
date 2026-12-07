import { useMemo, useState } from 'react';
import { isAiDraft, own, resolveText } from '@solo/core';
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
import { WritingButton } from '../components/WritingPractice.tsx';

const PAGE = 40;
type Filter = 'all' | 'active' | 'paused';
const FILTERS: readonly { readonly id: Filter; readonly label: 'vocab.filterAll' | 'vocab.filterActive' | 'vocab.filterPaused' }[] = [
  { id: 'all', label: 'vocab.filterAll' }, { id: 'active', label: 'vocab.filterActive' }, { id: 'paused', label: 'vocab.filterPaused' },
];

/** Sổ từ vựng: learned words by default; the rest of the course can be shown greyed as "chưa học". */
export function VocabularyPage() {
  const { entry } = useCourse();
  return <SpeechProvider speech={entry.speech}><VocabularyContent /></SpeechProvider>;
}

function VocabularyContent() {
  const { entry, progress, dispatch, sync } = useCourse();
  const { vocab, byId } = useCourseWords();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [showAll, setShowAll] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const stateOf = (id: string) => own(progress.vocab, id)?.state;
  const learnedCount = vocab.filter((word) => stateOf(word.id) !== undefined).length;
  const needle = query.trim().toLowerCase();

  const found = useMemo(() => vocab.filter((word) => {
    const state = Object.hasOwn(progress.vocab, word.id) ? progress.vocab[word.id]!.state : undefined;
    if (filter === 'active' && state !== 'reviewing') return false;
    if (filter === 'paused' && state !== 'paused') return false;
    if (filter === 'all' && state === undefined && !showAll) return false;
    if (needle === '') return true;
    const quiz = byId.get(word.id);
    return matchesVocabulary(word, quiz?.meaning ?? '', needle, entry.readingAid?.(word.headword, UI_LOCALE)?.text);
  }), [vocab, progress.vocab, filter, showAll, needle, byId, entry.readingAid]);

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
            <label className="check-inline">
              <input type="checkbox" checked={showAll} disabled={filter !== 'all'} onChange={(event) => setShowAll(event.target.checked)} /> {t('vocab.showUnlearned')}
            </label>
            <span className="pill" role="status">{t('vocab.learnedCount', { learned: learnedCount, total: vocab.length })}</span>
          </div>
          {found.length === 0 ? (
            learnedCount === 0 && needle === '' && filter === 'all'
              ? <section className="card empty"><h3>{t('vocab.emptyLearned')}</h3><p>{t('vocab.emptyLearnedBody')}</p></section>
              : <p className="muted">{t('vocab.none')}</p>
          ) : (
            <ul className="vocab-grid">
              {found.slice(0, limit).map((word) => <WordCard key={word.id} word={word} lang={entry.bcp47} readingAid={entry.readingAid} state={stateOf(word.id)} meaning={byId.get(word.id)?.meaning ?? ''}
                busy={Boolean(sync?.busy || sync?.error)}
                onToggle={(next) => dispatch({ type: 'vocab-state', vocabId: word.id, state: next })} />)}
            </ul>
          )}
          {found.length > limit ? <button type="button" className="btn btn-ghost" onClick={() => setLimit(limit + PAGE)}>{t('vocab.more')}</button> : null}
        </>
      )}
    </div>
  );
}

function WordCard({ word, lang, readingAid, state, meaning, onToggle, busy }: {
  readonly word: Vocab; readonly lang: string; readonly state: 'reviewing' | 'paused' | undefined; readonly meaning: string;
  readonly onToggle: (next: 'reviewing' | 'paused') => void;
  readonly busy: boolean;
  readonly readingAid?: ReadingAidResolver | undefined;
}) {
  const { byId } = useCourseWords();
  const aid = readingAid?.(word.headword, UI_LOCALE);
  const fields = Object.entries(word.fields).filter(([key, value]) => value !== '' && !(aid && key === 'romanization')).map(([, value]) => value);
  const learned = state !== undefined;
  return (
    <li className={`card vocab-card${learned ? '' : ' unlearned'}`} data-state={state ?? 'new'}>
      <div className="vocab-word" lang={lang}>{word.headword}{isAiDraft(word) ? <DraftBadge /> : null}</div>
      {aid ? <ReadingAid aid={aid} reference={word.fields['romanization']} /> : null}
      {fields.length > 0 ? <div className="vocab-fields">{fields.join(' · ')}</div> : null}
      <div className="vocab-gloss">{meaning}</div>
      <div className="vocab-state">
        <span className={`badge ${state === 'reviewing' ? 'badge-available' : state === 'paused' ? 'badge-failed' : 'badge-locked'}`}>
          {state === 'reviewing' ? t('vocab.stateActive') : state === 'paused' ? t('vocab.statePaused') : t('vocab.notLearned')}
        </span>
        {learned ? (
          <button type="button" className="btn btn-ghost" disabled={busy} aria-label={`${state === 'paused' ? t('rv.resume') : t('rv.pause')}: ${word.headword}`}
            onClick={() => onToggle(state === 'paused' ? 'reviewing' : 'paused')}>{state === 'paused' ? t('rv.resume') : t('rv.pause')}</button>
        ) : null}
      </div>
      <SpeakButton text={word.headword} />
      {byId.get(word.id) ? <WritingButton word={byId.get(word.id)!} /> : null}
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
