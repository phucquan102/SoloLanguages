import { useEffect, useMemo, useRef, useState } from 'react';
import type { ConversationBank, ConversationSentence } from '@solo/course-catalog';
import { LoadingSkeleton } from '../components/LoadingSkeleton.tsx';
import { Notice } from '../components/Notice.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { SearchableSelect, Select } from '../components/Select.tsx';
import { SpeakButton } from '../components/SpeakButton.tsx';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import { useCourse, useServices } from '../state.tsx';
import { useConversationProgress } from './conversation-progress.ts';
import './conversation.css';

const PAGE_SIZE = 12;
const SESSION_SIZE = 10;
const countText = new Intl.NumberFormat(UI_LOCALE);
const searchable = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gu, 'd');
const statusFilters = [
  { value: 'all', label: 'conversation.all' },
  { value: 'saved', label: 'conversation.saved' },
  { value: 'new', label: 'conversation.new' },
  { value: 'again', label: 'conversation.toReview' },
  { value: 'known', label: 'conversation.known' },
] as const;

interface StudySession {
  readonly phrases: readonly ConversationSentence[];
  readonly index: number;
  readonly recalled: number;
  readonly revealed: boolean;
}

export default function ConversationPage() {
  const { entry } = useCourse();
  const { remote } = useServices();
  const loader = entry.loadConversationBank;
  const [attempt, setAttempt] = useState(0);
  const [bank, setBank] = useState<ConversationBank>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!loader) return;
    let active = true;
    void loader().then(
      (result) => { if (active) { setBank(result); setFailed(!result); } },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [loader, attempt]);

  if (!loader) return <Notice tone="warn">{t('conversation.unavailable')}</Notice>;
  if (failed) return <>
    <Notice tone="warn">{t('conversation.loadFailed')}</Notice>
    <button type="button" className="btn btn-primary" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>{t('conversation.retry')}</button>
  </>;
  if (!bank) return <LoadingSkeleton />;
  const accountId = remote?.initial.user.id ?? null;
  return <SpeechProvider speech={entry.speech} recordedOnly={entry.language === 'ko'}>
    <ConversationLibrary key={JSON.stringify([accountId, entry.language, entry.course])}
      bank={bank} lang={entry.bcp47} accountId={accountId} />
  </SpeechProvider>;
}

function ConversationLibrary({ bank, lang, accountId }: {
  readonly bank: ConversationBank;
  readonly lang: string;
  readonly accountId: string | null;
}) {
  const { entry } = useCourse();
  const progress = useConversationProgress({ accountId, language: entry.language, course: entry.course });
  const [topic, setTopic] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [study, setStudy] = useState<StudySession>();
  const studyHeading = useRef<HTMLHeadingElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);

  const index = useMemo(() => bank.sentences.map(phrase => ({
    phrase, search: searchable(`${phrase.text} ${phrase.meaning}`),
  })), [bank.sentences]);
  const result = useMemo(() => {
    const terms = searchable(query).trim().split(/\s+/u).filter(Boolean);
    return index.filter(({ phrase, search }) => {
      if (topic && topic !== phrase.topic) return false;
      if (!terms.every(term => search.includes(term))) return false;
      if (filter === 'saved') return progress.saved.has(phrase.id);
      if (filter === 'new') return !progress.ratings.has(phrase.id);
      if (filter === 'again' || filter === 'known') return progress.ratings.get(phrase.id) === filter;
      return true;
    }).map(({ phrase }) => phrase);
  }, [filter, index, progress.ratings, progress.saved, query, topic]);
  const known = bank.sentences.filter(({ id }) => progress.ratings.get(id) === 'known').length;
  const pages = Math.ceil(result.length / PAGE_SIZE);
  const current = Math.min(page, Math.max(pages - 1, 0));
  const visible = result.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const needsReview = result.filter(({ id }) => progress.ratings.get(id) === 'again');
  const fresh = result.filter(({ id }) => !progress.ratings.has(id));
  const studyPool = needsReview.concat(fresh);
  const batch = (studyPool.length ? studyPool : result).slice(0, SESSION_SIZE);
  const active = study?.phrases[study.index];

  useEffect(() => {
    if (study) studyHeading.current?.focus();
  }, [study?.index, study?.phrases]);

  function endStudy() {
    setStudy(undefined);
    requestAnimationFrame(() => startButton.current?.focus());
  }

  function goToPage(index: number) {
    setPage(index);
    requestAnimationFrame(() => results.current?.focus());
  }

  function savedButton(phrase: ConversationSentence) {
    const saved = progress.saved.has(phrase.id);
    return <button type="button" className="btn btn-ghost" aria-pressed={saved} onClick={() => progress.toggleSaved(phrase.id)}>
      {t(saved ? 'conversation.saved' : 'conversation.save')}
    </button>;
  }

  return <div className="conversation-page">
    <PageHeading title={t('conversation.title', { n: countText.format(bank.sentences.length) })} />
    <p className="conversation-progress">
      <strong>{t('conversation.progress', { known: countText.format(known), total: countText.format(bank.sentences.length) })}</strong>
      <span className="muted">{t('conversation.device')}</span>
    </p>
    {progress.saveFailed ? <Notice tone="warn">{t('conversation.saveFailed')}</Notice> : null}
    {study ? (
      <section className="card conversation-study" aria-label={t('conversation.study')}>
        <h2 ref={studyHeading} tabIndex={-1}>{active
          ? t('conversation.card', { n: study.index + 1, total: study.phrases.length })
          : t('conversation.done')}</h2>
        {active ? <>
          <p className="muted">{bank.topics[active.topic]}</p>
          <p className="conversation-target" lang={lang}>{active.text}</p>
          <div className="conversation-actions">
            <SpeakButton text={active.speak ?? active.text} />
            {savedButton(active)}
          </div>
          {study.revealed ? <>
            <p className="conversation-meaning">{active.meaning}</p>
            <div className="conversation-actions">
              <button className="btn btn-ghost" type="button" onClick={() => {
                progress.rate(active.id, 'again');
                setStudy({ ...study, index: study.index + 1, revealed: false });
              }}>{t('conversation.toReview')}</button>
              <button className="btn btn-primary" type="button" onClick={() => {
                progress.rate(active.id, 'known');
                setStudy({ ...study, index: study.index + 1, revealed: false, recalled: study.recalled + 1 });
              }}>{t('conversation.markKnown')}</button>
            </div>
          </> : <button className="btn btn-primary" type="button" onClick={() => setStudy({ ...study, revealed: true })}>{t('conversation.reveal')}</button>}
        </> : <p>{t('conversation.sessionResult', { known: study.recalled, total: study.phrases.length })}</p>}
        <button type="button" className="btn btn-link" onClick={endStudy}>{t('conversation.back')}</button>
      </section>
    ) : <>
      <section className="card conversation-controls" aria-label={t('conversation.filters')}>
        <label className="conversation-search">
          <span>{t('conversation.search')}</span>
          <input type="search" value={query} onChange={event => { setQuery(event.currentTarget.value); setPage(0); }} />
        </label>
        <div className="conversation-filters">
          <SearchableSelect label={t('vocab.topic')} value={topic}
            items={[{ value: '', label: t('vocab.allTopics') }, ...Object.entries(bank.topics).map(([value, label]) => ({ value, label }))]}
            onChange={value => { setTopic(value); setPage(0); }} />
          <Select label={t('conversation.status')} value={filter}
            items={statusFilters.map(({ value, label }) => ({ value, label: t(label) }))}
            onChange={value => { setFilter(value); setPage(0); }} />
        </div>
        <div className="conversation-toolbar">
          <p className="muted" role="status">{t('conversation.matches', { n: countText.format(result.length) })}</p>
          <button ref={startButton} className="btn btn-primary" type="button" disabled={!batch.length}
            onClick={() => setStudy({ phrases: batch, index: 0, recalled: 0, revealed: false })}>
            {t('conversation.start', { n: batch.length || SESSION_SIZE })}
          </button>
        </div>
      </section>
      {!visible.length ? <Notice>{t('conversation.empty')}</Notice> : (
        <ul className="conversation-list" ref={results} tabIndex={-1}>
          {visible.map(phrase => (
            <li className="card conversation-line" key={phrase.id}>
              <div>
                <p className="muted conversation-topic">{bank.topics[phrase.topic]}</p>
                <h2 lang={lang}>{phrase.text}</h2>
                <p className="conversation-meaning">{phrase.meaning}</p>
              </div>
              <div className="conversation-actions">
                <SpeakButton text={phrase.speak ?? phrase.text} />
                {savedButton(phrase)}
              </div>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 ? <nav className="conversation-pagination" aria-label={t('conversation.pagination')}>
        <button type="button" className="btn btn-ghost" disabled={current === 0} onClick={() => goToPage(current - 1)}>{t('conversation.prev')}</button>
        <span>{t('conversation.pages', { page: current + 1, total: pages })}</span>
        <button type="button" className="btn btn-ghost" disabled={current + 1 === pages} onClick={() => goToPage(current + 1)}>{t('conversation.next')}</button>
      </nav> : null}
    </>}
  </div>;
}
