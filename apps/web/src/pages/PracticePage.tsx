import { useMemo, useState } from 'react';
import { DEFAULT_SIZE, MIN_POOL, resolveText } from '@solo/core';
import type { QuizMode, QuizWord } from '@solo/core';
import { NavIcon } from '../components/NavIcon.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { SearchableSelect, Select } from '../components/Select.tsx';
import { WritingPractice } from '../components/WritingPractice.tsx';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { FlashcardSession } from '../review/FlashcardSession.tsx';
import { useFlashcardDeck } from '../review/flashcard-draft.ts';
import { ReviewRunner } from '../review/ReviewRunner.tsx';
import { useCourseWords } from '../review/words.ts';
import { SpeechProvider, useSpeech } from '../speech/SpeechProvider.tsx';
import { useCourse } from '../state.tsx';

const MODES = ['flashcards', 'translation', 'word', 'listen', 'writing', 'typed', 'cloze', 'matching', 'mixed'] as const;
type Mode = typeof MODES[number];

export function PracticePage({ listening = false }: { readonly listening?: boolean }) {
  const { entry } = useCourse();
  return <SpeechProvider speech={entry.speech} recordedOnly={entry.language === 'ko'}><PracticeContent listening={listening} /></SpeechProvider>;
}

function PracticeContent({ listening }: { readonly listening: boolean }) {
  const { entry } = useCourse();
  const { vocab, vocabById, byId, bank, bankStatus } = useCourseWords();
  const speech = useSpeech();
  const deck = useFlashcardDeck('practice', vocabById);
  const [mode, setMode] = useState<Mode>(listening ? 'listen' : 'flashcards');
  const [level, setLevel] = useState('');
  const [topic, setTopic] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [session, setSession] = useState<{ readonly mode: QuizMode | 'writing'; readonly pool: readonly QuizWord[]; readonly ids: readonly string[] }>();
  const categories = useMemo(() => {
    const stages = new Map(entry.index.stages.map(({ id, levelCode }) => [levelCode, id]));
    return vocab.map((word) => ({ word, level: word.stageId ?? (word.levelCode && (stages.get(word.levelCode) ?? word.levelCode)), topic: resolveText(word.topic, UI_LOCALE) }));
  }, [entry, vocab]);
  const levels = useMemo(() => {
    const used = new Set(categories.map((item) => item.level));
    return [...entry.index.stages.map(({ id, labels }) => [id, resolveText(labels, UI_LOCALE)] as const), ...Object.entries(bank?.levels ?? {})]
      .filter(([id]) => used.has(id));
  }, [categories, bank, entry]);
  const ofLevel = useMemo(() => categories.filter((item) => !level || item.level === level), [categories, level]);
  const topics = useMemo(() => [...new Set(ofLevel.map((item) => item.topic).filter(Boolean))].sort((a, b) => a.localeCompare(b, UI_LOCALE)), [ofLevel]);
  const lessonOptions = useMemo(() => [...entry.index.lessons.values()].filter((lesson) => lesson.vocabIds?.length)
    .map((lesson) => ({ value: lesson.id, label: resolveText(lesson.titles, UI_LOCALE) || lesson.id })), [entry]);
  const selected = useMemo(() => {
    const lessonWords = lessonId ? new Set(entry.index.lessons.get(lessonId)?.vocabIds ?? []) : undefined;
    return ofLevel.filter((item) => (!topic || item.topic === topic) && (!lessonWords || lessonWords.has(item.word.id))).map(({ word }) => word);
  }, [entry, lessonId, ofLevel, topic]);
  const usable = mode === 'listen' ? selected.filter(({ headword }) => speech.canSpeak(headword)) : selected;
  const minimum = mode === 'flashcards' || mode === 'writing' || mode === 'typed' ? 1 : MIN_POOL;
  const start = () => {
    if (mode === 'flashcards') { deck.start(usable); return; }
    const pool = usable.flatMap(({ id }) => byId.get(id) ?? []);
    setSession({ mode, pool, ids: pool.slice(0, DEFAULT_SIZE).map(({ id }) => id) });
  };

  return <div className="learning-page">
    <PageHeading title={t(listening ? 'nav.listening' : 'nav.practice')} subtitle={t('learning.practiceHint')} />
    {session ? <section className="card learning-session">
      {session.mode === 'writing'
        ? <WritingPractice words={session.pool.slice(0, DEFAULT_SIZE)} onClose={() => setSession(undefined)} />
        : <ReviewRunner mode={session.mode} targetIds={session.ids} data={{ byId, pool: session.pool }} practice onExit={() => setSession(undefined)} exitLabel={t('learning.backPractice')} />}
    </section> : <>
      <section className="card learning-practice">
        <div className="vocab-filters">
          {levels.length ? <Select label={t('vocab.level')} value={level}
            items={[{ value: '', label: t('vocab.allLevels') }, ...levels.map(([value, label]) => ({ value, label }))]}
            onChange={(value) => { setLevel(value); setTopic(''); }} /> : null}
          {topics.length ? <SearchableSelect label={t('vocab.topic')} value={topic}
            items={[{ value: '', label: t('vocab.allTopics') }, ...topics.map((label) => ({ value: label, label }))]} onChange={setTopic} /> : null}
          {lessonOptions.length ? <SearchableSelect label={t('learning.lessonFilter')} value={lessonId}
            items={[{ value: '', label: t('learning.allLessons') }, ...lessonOptions]} onChange={(value) => { setLessonId(value); setLevel(''); setTopic(''); }} /> : null}
        </div>
        <h2>{t('learning.chooseMode')}</h2>
        <div className="learning-mode-grid" role="group" aria-label={t('learning.chooseMode')}>
          {MODES.map((item) => <button className="btn btn-ghost" key={item} type="button" aria-pressed={mode === item} onClick={() => setMode(item)}>
            <NavIcon name={item === 'listen' ? 'practice' : item === 'flashcards' ? 'vocabulary' : item === 'mixed' ? 'review' : 'exams'} />
            {t(`learning.mode.${item}`)}
          </button>)}
        </div>
        <p className="muted" role="status">{t('learning.practiceCount', { n: usable.length })}</p>
        {mode === 'listen' && usable.length < minimum ? <p>{t(speech.availability === 'loading' ? 'rv.listenLoading' : 'learning.audioPool')}</p> : null}
        <div className="actions">
          <button className="btn btn-primary" type="button" disabled={usable.length < minimum} onClick={start}>{t('learning.beginPractice')}</button>
          {deck.resumable ? <button className="btn btn-ghost" type="button" onClick={deck.resume}>{t('flashcards.resume')}</button> : null}
        </div>
      </section>
      {bankStatus === 'loading' ? <p className="muted" role="status">{t('vocab.loadingBank')}</p> : null}
    </>}
    {deck.draft ? <FlashcardSession words={vocabById} draft={deck.draft} onSave={deck.save} onClose={deck.close} onFinish={deck.finish} /> : null}
  </div>;
}
