import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { findQuestAccess, getLocalStorage, own, resolveQuestLessons, resolveText } from '@solo/core';
import { PersistedLessonPlayer } from '../components/LessonPlayer.tsx';
import type { LessonSummary } from '../components/LessonPlayer.tsx';
import { Notice } from '../components/Notice.tsx';
import { questTitle } from '../components/helpers.ts';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import { nextAction } from '../components/SystemBox.tsx';
import { Link, paths } from '../router.tsx';
import { useCourse, useServices, useStreak } from '../state.tsx';
import {createLessonDraftStore,lessonDraftKey} from '../lesson/draft.ts';
import { buildLessonOverview } from '../lesson/overview.ts';

const FocusWords = lazy(() => import('../components/FocusWords.tsx'));

/** Runs the lessons of one quest in order. Quest XP is paid by the reducer when the last lesson completes. */
export function QuestPage({ questId }: { readonly questId: string }) {
  const { entry, course, progress, dispatch, server, sync } = useCourse();
  const {remote}=useServices();
  const streak = useStreak();
  const quest = entry.index.quests.get(questId);
  const access = findQuestAccess(course, questId);
  const wasDone = useRef(own(progress.quests, questId) !== undefined);
  const [saved, setSaved] = useState(!server);
  const [saveError, setSaveError] = useState('');
  const [retry, setRetry] = useState<LessonSummary>();
  const [position, setPosition] = useState(() => {
    if (!quest) return 0;
    const lessons = resolveQuestLessons(entry.index, quest).lessons;
    const first = lessons.findIndex((lesson) => own(progress.lessonsDone, lesson.id) === undefined);
    const unfinished=lessons.findIndex((lesson)=>(first===-1||own(progress.lessonsDone,lesson.id)===undefined)
      &&createLessonDraftStore(getLocalStorage(),lessonDraftKey({accountId:remote?.initial.user.id??null,language:entry.language,course:entry.course,questId:quest.id,lessonId:lesson.id}),lesson,entry.grader).load().status==='ok');
    if(unfinished!==-1)return unfinished;
    return first === -1 ? 0 : first; // resume at the first unfinished lesson; a finished quest replays from the start
  });

  const complete = useCallback((summary: LessonSummary) => {
    if (!quest) return;
    if (server) {
      setSaved(false); setSaveError(''); setRetry(undefined);
      void server.lesson(quest.id, summary.lessonId, [...summary.answers]).then((result) => {
        if (result.completed) setSaved(true);
        else if (result.retry) setRetry(summary);
        else setSaveError(t('sync.contentChanged'));
      }).catch(() => setRetry(summary));
      return;
    }
    dispatch({
      type: 'lesson-completed', lessonId: summary.lessonId,
      quest: { id: quest.id, xp: quest.xp, lessonIds: quest.lessonIds }, at: streak.today,
      vocabIds: entry.index.lessons.get(summary.lessonId)?.vocabIds ?? [], wrongQuestionIds: summary.wrongQuestionIds,
    });
    streak.record();
  }, [dispatch, quest, streak, entry.index, server]);

  const back = <Link className="btn btn-ghost" to={paths.course(entry.language, entry.course)}>{t('lesson.backToToday')}</Link>;
  if (!quest || !access) return <><Notice tone="warn">{t('lesson.notFound')}</Notice>{back}</>;
  if (access.status === 'locked') return <><Notice tone="warn">{t('lesson.locked')}</Notice>{back}</>;

  const { lessons, missing } = resolveQuestLessons(entry.index, quest);
  if (missing.length > 0 || lessons.length === 0) return <><Notice tone="error">{t('lesson.missing', { ids: missing.join(', ') })}</Notice>{back}</>;
  const lesson = lessons[Math.min(position, lessons.length - 1)]!;
  const overview = entry.language === 'ko' ? buildLessonOverview(lesson, entry.pack.vocab, UI_LOCALE) : undefined;
  const last = position >= lessons.length - 1;
  const earned = own(progress.quests, quest.id)?.xp ?? 0;
  const title = resolveText(lesson.titles, UI_LOCALE) || questTitle(quest);
  const day = course.days.find((item) => item.day.id === access.dayId);
  const supplement = day && entry.language === 'ko' && /^ko:unit:topik[23]-/.test(day.day.unitId)
    ? <Suspense fallback={null}><FocusWords unitId={day.day.unitId} day={day.day.day} /></Suspense> : null;
  const next = day && !wasDone.current && own(progress.quests, quest.id) ? nextAction(entry, day).cta : undefined;

  const confirmed = last ? (
    <div className="quest-done">
      <h3>{t('lesson.questDone')}</h3>
      <Notice>{wasDone.current ? t('lesson.xpRepeat') : t('lesson.xpGained', { n: earned })}</Notice>
      <div className="actions">
        {next ? <Link className="btn btn-primary" to={next.to} prefetch>{day?.next.kind === 'quest' ? t('lesson.nextQuest') : next.label}</Link> : null}
        <Link className={`btn ${next ? 'btn-ghost' : 'btn-primary'}`} to={paths.day(entry.language, entry.course, access.dayId)}>{t('lesson.backToToday')}</Link>
      </div>
    </div>
  ) : (
    <div className="actions">
      <button type="button" className="btn btn-primary" onClick={() => { setSaved(!server); setPosition(position + 1); window.scrollTo(0, 0); }}>{t('lesson.nextLesson')}</button>
    </div>
  );
  const done = saved ? confirmed : sync?.error ? null : retry ? (
    <Notice tone="warn">
      {t('sync.lessonRetry')}{' '}
      <button type="button" className="btn btn-primary" disabled={sync?.busy} onClick={() => complete(retry)}>
        {t('sync.retrySave')}
      </button>
    </Notice>
  ) : saveError ? (
    <Notice tone="warn">{saveError} <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>{t('sync.reload')}</button></Notice>
  ) : <Notice>{t('sync.saving')}</Notice>;

  return (
    <SpeechProvider speech={entry.speech}>
      <div className="lesson-wrap">
      <p className="lesson-top">
        <Link className="back-link" to={paths.day(entry.language, entry.course, access.dayId)}><span aria-hidden="true">← </span>{t('lesson.exit')}</Link>
        {lessons.length > 1 ? <span className="muted">{t('lesson.lessonOf', { n: position + 1, total: lessons.length })}</span> : null}
      </p>
      <PersistedLessonPlayer key={lesson.id} draftKey={lessonDraftKey({accountId:remote?.initial.user.id??null,language:entry.language,course:entry.course,questId:quest.id,lessonId:lesson.id})} lesson={lesson} lang={entry.bcp47} readingAid={entry.readingAid} grader={entry.grader} title={title} onComplete={complete} done={done} confirmed={saved} previouslyCompleted={own(progress.lessonsDone, lesson.id) !== undefined} overview={overview} supplement={supplement} />
      </div>
    </SpeechProvider>
  );
}
