import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { computeCourseState, evaluatePlacement, resolveText } from '@solo/core';
import type { AnswerInput, PlacementResult } from '@solo/core';
import type { Answers } from '../api/client.ts';
import type { CatalogEntry } from '../catalog.tsx';
import { Notice } from '../components/Notice.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { QuestionView } from '../components/QuestionView.tsx';
import { questTitle, stageLabel } from '../components/helpers.ts';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { navigate, paths } from '../router.tsx';
import { Select, SearchableSelect } from '../components/Select.tsx';
import { ReadingSupport } from '../components/ReadingSupport.tsx';
import { SpeechProvider, useSpeech } from '../speech/SpeechProvider.tsx';
import { useCourse, useServices } from '../state.tsx';
import './placement-page.css';

const skippedAnswer = 1000;

interface Draft {
  answers: Answers;
  usedTranscript: boolean;
  seed: string;
  pending?: { questionId: string; input: number };
  readingQuestionId?: string;
}

const fresh = (): Draft => ({ answers: [], usedTranscript: false, seed: globalThis.crypto?.randomUUID?.() ?? String(Date.now()) });
const validChoice = (input: unknown): input is number => typeof input === 'number' && Number.isInteger(input) && input >= 0 && input <= skippedAnswer;

function loadDraft(key: string, signature: string, entry: CatalogEntry): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    const plan = entry.placement;
    if (plan && saved?.signature === signature && Array.isArray(saved.answers) && saved.answers.length <= 16
      && typeof saved.seed === 'string' && saved.answers.every((answer: { questionId?: unknown; input?: unknown }) =>
        typeof answer?.questionId === 'string' && validChoice(answer.input))) {
      const { nextQuestionId } = evaluatePlacement(entry.index, plan, saved.answers, entry.grader);
      const pending = saved.pending;
      return {
        answers: saved.answers, seed: saved.seed, usedTranscript: saved.usedTranscript === true,
        ...(nextQuestionId && pending?.questionId === nextQuestionId && validChoice(pending.input) ? { pending } : {}),
        ...(nextQuestionId && saved.readingQuestionId === nextQuestionId ? { readingQuestionId: nextQuestionId } : {}),
      };
    }
  } catch { /* A stale or unavailable draft does not prevent taking the assessment. */ }
  return fresh();
}

function describeDay(entry: CatalogEntry, id: string) {
  const day = entry.index.days.find((item) => item.id === id);
  if (!day) return undefined;
  const stage = entry.index.stages.find((item) => item.id === day.stageId);
  const firstQuestId = day.mainQuestIds[0];
  const quest = firstQuestId ? entry.index.quests.get(firstQuestId) : undefined;
  const context = stage ? `${stageLabel(stage)} · ${t('today.day', { n: day.day })}` : t('today.day', { n: day.day });
  return { context, title: quest ? questTitle(quest) : '' };
}

export function PlacementPage() {
  const { entry } = useCourse();
  return <ReadingSupport.Provider value={undefined}><SpeechProvider speech={entry.speech}><PlacementContent /></SpeechProvider></ReadingSupport.Provider>;
}

function PlacementContent() {
  const { entry, progress, course, dispatch, today, server, sync } = useCourse();
  const services = useServices();
  const speech = useSpeech();
  const plan = entry.placement;
  const signature = useMemo(() => JSON.stringify({ plan, questions: plan?.checkpoints.flatMap((band) =>
    band.questionIds.map((id) => entry.index.questions.get(id))) }), [entry.index, plan]);
  const key = `solo:placement:${services.remote?.initial.user.id ?? 'local'}:${entry.language}:${entry.course}`;
  const [draft, setDraft] = useState<Draft>(() => loadDraft(key, signature, entry));
  const [view, setView] = useState<'choose' | 'quiz' | 'manual'>(() => draft.answers.length > 0 || draft.pending || draft.readingQuestionId ? 'quiz' : 'choose');
  const [manualReturn, setManualReturn] = useState<'choose' | 'quiz'>('choose');
  const [picked, setPicked] = useState(progress.startingPoint?.dayId ?? course.current?.day.id ?? entry.index.days[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const previousPanel = useRef<string | undefined>(undefined);

  const evaluation = useMemo(() => plan ? evaluatePlacement(entry.index, plan, draft.answers, entry.grader) : undefined, [draft.answers, entry, plan]);
  const question = evaluation?.nextQuestionId ? entry.index.questions.get(evaluation.nextQuestionId) : undefined;
  const audio = question?.stimulus?.kind === 'audio' ? question.stimulus : undefined;
  const audioLoading = Boolean(audio && speech.availability === 'loading' && draft.readingQuestionId !== question?.id);
  const textMode = Boolean(audio && (draft.readingQuestionId === question?.id || (!audioLoading && !speech.canSpeak(audio.text, audio.lang))));
  const displayed = (() => {
    if (!question || !audio || !textMode) return question;
    const { stimulus: _stimulus, ...reading } = question;
    return { ...reading, passage: audio.text };
  })();
  const total = plan?.checkpoints.reduce((sum, band) => sum + band.questionIds.length, 0) ?? 0;
  const recommended = evaluation?.complete ? describeDay(entry, evaluation.recommendedDayId) : undefined;
  const saved = progress.startingPoint ? describeDay(entry, progress.startingPoint.dayId) : undefined;
  const groups = useMemo(() => entry.index.stages.map((stage) => ({
    stage, days: entry.index.days.filter((day) => day.stageId === stage.id),
  })).filter((group) => group.days.length > 0), [entry.index]);
  const manualGroup = groups.find((group) => group.days.some((day) => day.id === picked));

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify({ ...draft, signature })); } catch { /* The assessment also works without local storage. */ }
  }, [draft, key, signature]);

  const panel = view === 'quiz' ? question?.id ?? 'result' : view;
  useLayoutEffect(() => {
    if (previousPanel.current === panel) return;
    const firstMenu = previousPanel.current === undefined && panel === 'choose';
    previousPanel.current = panel;
    if (!firstMenu) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView?.({ block: 'start' });
    }
  }, [panel]);

  const answer = (input: AnswerInput) => {
    if (!question || busy || !validChoice(input)) return;
    setDraft((previous) => previous.answers.length !== draft.answers.length ? previous : {
      answers: [...previous.answers, { questionId: question.id, input }],
      seed: previous.seed, usedTranscript: previous.usedTranscript || textMode,
    });
  };

  const openManual = (from: 'choose' | 'quiz') => {
    if (from === 'quiz' && evaluation?.complete) setPicked(evaluation.recommendedDayId);
    setManualReturn(from);
    setView('manual');
  };

  const saveStart = (dayId: string, source: 'manual' | 'assessment') => {
    if (!entry.index.days.some((day) => day.id === dayId)) return;
    const start = paths.day(entry.language, entry.course, dayId);
    const action = { type: 'starting-point-set', dayId, source, at: today } as const;
    const next = source === 'assessment' ? computeCourseState(entry.index, {
      ...progress, startingPoint: { dayId, source, at: today },
    }).current?.next : undefined;
    const destination = next?.kind === 'quest' ? paths.quest(entry.language, entry.course, next.questId) : start;
    dispatch(action, () => {
      if (source === 'assessment') {
        try { localStorage.removeItem(key); } catch { /* The starting point has already been saved. */ }
      }
      navigate(destination);
    });
  };

  const applyRecommendation = async () => {
    if (!evaluation?.complete || !plan || busy || sync?.busy) return;
    setBusy(true);
    setError('');
    try {
      let result: PlacementResult = evaluation;
      if (server) {
        const response = await server.placement(plan.testId, draft.answers, draft.usedTranscript);
        if (!response.progress.placement) { setError(t('placement.saveError')); return; }
        result = response.progress.placement;
      } else {
        dispatch({ type: 'placement-evaluated', result: { testId: evaluation.testId, recommendedDayId: evaluation.recommendedDayId,
          bands: evaluation.bands, usedTranscript: draft.usedTranscript }, at: today });
      }
      saveStart(result.recommendedDayId, 'assessment');
    } catch { setError(t('placement.saveError')); }
    finally { setBusy(false); }
  };

  return <div className="placement-page">
    <PageHeading title={t('placement.title')} />
    {error ? <Notice tone="error">{error}</Notice> : null}

    {view === 'choose' ? <div className="placement-choices">
      {saved ? <p className="placement-saved">{t('placement.current')} · {saved.context}</p> : null}
      {plan ? <section className="card placement-card" aria-labelledby="placement-quick">
        <p className="placement-kicker">{t('placement.duration', { total })}</p>
        <h2 id="placement-quick" tabIndex={-1} ref={heading}>{t('placement.quickTitle')}</h2>
        <p>{t('placement.quickBody')}</p>
        <button className="btn btn-primary" type="button" onClick={() => setView('quiz')}>
          {draft.answers.length || draft.pending || draft.readingQuestionId ? t('placement.resume') : t('placement.take')}
        </button>
      </section> : null}
      <section className="card placement-card" aria-labelledby="placement-manual-choice">
        <h2 id="placement-manual-choice" tabIndex={-1} ref={!plan ? heading : undefined}>{t('placement.manualTitle')}</h2>
        <p>{t('placement.manualBody')}</p>
        <button type="button" className="btn btn-ghost" onClick={() => openManual('choose')}>{t('placement.manualOpen')}</button>
      </section>
    </div> : null}

    {view === 'quiz' && plan && displayed && question ? <section className="card placement-card" aria-labelledby="placement-question">
      <h2 id="placement-question" className="placement-question" tabIndex={-1} ref={heading}>{t('placement.question', { n: draft.answers.length + 1, total })}</h2>
      <p className="placement-kicker">{resolveText(plan.checkpoints.find((band) => band.questionIds.includes(question.id))?.labels, UI_LOCALE)}</p>
      {textMode ? <Notice>{t('placement.textMode')}</Notice> : null}
      {audio && !textMode ? <button type="button" className="btn btn-link placement-transcript" onClick={() => {
        setDraft((previous) => ({ ...previous, readingQuestionId: question.id, usedTranscript: true }));
      }}>{t('placement.showTranscript')}</button> : null}
      {audioLoading ? <p role="status">{t('speech.loading')}</p> : <QuestionView key={question.id} question={displayed} lang={entry.bcp47}
        locked={busy} listening={false} seed={draft.seed} submitLabel={t('placement.next')} onSubmit={answer}
        initialInput={draft.pending?.questionId === question.id ? draft.pending.input : undefined}
        onInput={(input) => {
          if (typeof input === 'number') setDraft((previous) => previous.answers.length !== draft.answers.length ? previous
            : { ...previous, pending: { questionId: question.id, input } });
        }} />}
      <div className="placement-actions">
        <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => answer(skippedAnswer)}>{t('placement.unknown')}</button>
        <button className="btn btn-link" type="button" onClick={() => setView('choose')}>{t('placement.pause')}</button>
      </div>
    </section> : null}

    {view === 'quiz' && recommended && evaluation ? <section className="card placement-card placement-result" aria-labelledby="placement-result">
      <h2 id="placement-result" tabIndex={-1} ref={heading}>{t('placement.result')}</h2>
      <div className="placement-recommendation"><strong>{recommended.title || recommended.context}</strong>
        {recommended.title ? <span>{recommended.context}</span> : null}</div>
      <p>{t('placement.adjustNote')}</p>
      <button className="btn btn-primary" type="button" disabled={busy || sync?.busy} onClick={() => void applyRecommendation()}>
        {t(busy || sync?.busy ? 'sync.saving' : 'placement.apply')}
      </button>
      <div className="placement-actions">
        <button className="btn btn-ghost" type="button" disabled={busy || sync?.busy} onClick={() => openManual('quiz')}>{t('placement.manualOpen')}</button>
        <button className="btn btn-link" type="button" disabled={busy || sync?.busy} onClick={() => setDraft(fresh())}>{t('placement.retake')}</button>
      </div>
      <details className="placement-breakdown">
        <summary>{t('placement.breakdown')}</summary>
        <ul>{evaluation.bands.map((band) => <li key={band.id}>{resolveText(plan?.checkpoints.find((item) => item.id === band.id)?.labels, UI_LOCALE)} · {band.correct}/{band.total}</li>)}</ul>
        <p>{t(draft.usedTranscript ? 'placement.transcriptNote' : 'placement.scope')}</p>
        <p>{t('placement.honest')}</p>
      </details>
    </section> : null}

    {view === 'manual' ? <section className="card placement-card" aria-labelledby="placement-manual">
      <h2 id="placement-manual" tabIndex={-1} ref={heading}>{t('placement.manualTitle')}</h2>
      {groups.length > 1 ? (
        <Select label={t('placement.stage')} value={manualGroup?.stage.id ?? ''} items={groups.map(({ stage }) => ({ value: stage.id, label: stageLabel(stage) }))}
          onChange={(value) => {
            const group = groups.find(({ stage }) => stage.id === value);
            if (group?.days[0]) setPicked(group.days[0].id);
          }} />
      ) : null}
      <SearchableSelect label={t('placement.choose')} value={picked} onChange={setPicked}
        items={manualGroup?.days.map((day) => {
          const title = describeDay(entry, day.id)?.title;
          return { value: day.id, label: `${t('today.day', { n: day.day })}${title ? ` · ${title}` : ''}` };
        }) ?? []} />
      <p>{t('placement.noReward')}</p>
      <div className="placement-actions">
        <button className="btn btn-primary" type="button" disabled={busy || sync?.busy || !picked} onClick={() => saveStart(picked, 'manual')}>{t('placement.manualApply')}</button>
        <button className="btn btn-link" type="button" onClick={() => setView(manualReturn)}>{t('common.back')}</button>
      </div>
    </section> : null}
  </div>;
}
