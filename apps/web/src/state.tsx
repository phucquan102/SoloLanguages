import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  computeCourseState, computeCourseStats, createProgressStore, currentStreak, getLocalStorage, profileReducer, progressReducer, recordStudy, toDateKey,
} from '@solo/core';
import type {
  CourseState, CourseStats, LoadStatus, Profile, ProfileAction, Progress, ProgressAction, ProgressScope, ProgressStore, RecallRating, Streak,
} from '@solo/core';
import type { CatalogEntry } from './catalog.tsx';
import type { AuthResponse, LearningSnapshot, ReviewResponse, TestResponse } from '@solo/api-contract';
import { profileUpdate } from '@solo/api-contract';
import { ApiClient, RequestError } from './api/client.ts';
import type { Answers } from './api/client.ts';
import { t } from './i18n/t.ts';

/** Everything the app needs from outside: where progress lives and what "now" is. Tests inject both. */
export interface Services {
  readonly store: ProgressStore;
  readonly now: () => Date;
  /** Seed of a review session (option order, question types). Tests inject a fixed one. */
  readonly seed?: () => string;
  readonly remote?: { readonly client: ApiClient; readonly initial: AuthResponse; readonly expired: () => void };
}

export const randomSeed = (): string => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export const defaultServices = (): Services => ({ store: createProgressStore(getLocalStorage()), now: () => new Date(), seed: randomSeed });

const ServicesContext = createContext<Services | undefined>(undefined);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('AppStateProvider is missing');
  return services;
}

interface StreakApi {
  readonly streak: Streak;
  readonly current: number;
  readonly today: string;
  /** Counts today as a study day (idempotent within a day). */
  readonly record: () => void;
  readonly status: LoadStatus;
  readonly replace?: (streak: Streak, today: string) => void;
}

const StreakContext = createContext<StreakApi | undefined>(undefined);

interface ProfileApi {
  readonly profile: Profile;
  readonly dispatch: (action: ProfileAction, onSaved?: () => void) => void;
  readonly status: LoadStatus;
  readonly saveFailed: boolean;
  readonly busy?: boolean;
  readonly error?: string;
}

const ProfileContext = createContext<ProfileApi | undefined>(undefined);

export function useProfile(): ProfileApi {
  const api = useContext(ProfileContext);
  if (!api) throw new Error('AppStateProvider is missing');
  return api;
}

function ProfileProvider({ children }: { readonly children: ReactNode }) {
  const { store } = useServices();
  const loaded = useMemo(() => store.loadProfile(), [store]);
  const [profile, reduce] = useReducer(profileReducer, loaded.value);
  const dispatch = useCallback((action: ProfileAction, onSaved?: () => void) => { reduce(action); onSaved?.(); }, []);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    if (profile === loaded.value) return; // unchanged since load: never overwrite stored data on mount
    setSaveFailed(!store.saveProfile(profile));
  }, [profile, loaded.value, store]);
  const api = useMemo<ProfileApi>(() => ({ profile, dispatch, status: loaded.status, saveFailed }), [profile, loaded.status, saveFailed]);
  return <ProfileContext.Provider value={api}>{children}</ProfileContext.Provider>;
}

function LocalAppStateProvider({ services, children }: { readonly services: Services; readonly children: ReactNode }) {
  const { store, now } = services;
  const initial = useMemo(() => store.loadStreak(), [store]);
  const [streak, setStreak] = useState<Streak>(initial.value);
  const streakRef = useRef(streak);
  const today = toDateKey(now());
  const record = useCallback(() => {
    const next = recordStudy(streakRef.current, toDateKey(now()));
    if (next === streakRef.current) return;
    streakRef.current = next;
    store.saveStreak(next);
    setStreak(next);
  }, [store, now]);
  const api = useMemo<StreakApi>(
    () => ({ streak, current: currentStreak(streak, today), today, record, status: initial.status }),
    [streak, today, record, initial.status],
  );
  return (
    <ServicesContext.Provider value={services}>
      <StreakContext.Provider value={api}><ProfileProvider>{children}</ProfileProvider></StreakContext.Provider>
    </ServicesContext.Provider>
  );
}

export function useStreak(): StreakApi {
  const api = useContext(StreakContext);
  if (!api) throw new Error('AppStateProvider is missing');
  return api;
}

export interface CourseApi {
  readonly entry: CatalogEntry;
  readonly progress: Progress;
  readonly dispatch: (action: ProgressAction, onSaved?: () => void) => void;
  readonly course: CourseState;
  readonly stats: CourseStats;
  readonly storage: { readonly loadStatus: LoadStatus; readonly saveFailed: boolean };
  readonly today: string;
  readonly sync?: { readonly busy: boolean; readonly error: string; readonly reload: () => void };
  readonly server?: {
    placement(testId:string,answers:Answers,usedTranscript:boolean):Promise<LearningSnapshot>;
    lesson(questId: string, lessonId: string, answers: Answers): Promise<{ completed: boolean; retry?: boolean }>;
    test(testId: string, answers: Answers): Promise<TestResponse<LearningSnapshot>>;
    review(vocabId: string, input: string, daily?: boolean): Promise<ReviewResponse<LearningSnapshot>>;
    reviewChoice(vocabId: string, selectedId: string): Promise<ReviewResponse<LearningSnapshot>>;
    recall(vocabId: string, rating: RecallRating): Promise<LearningSnapshot>;
    writing(vocabId: string): Promise<LearningSnapshot>;
  };
}

const CourseContext = createContext<CourseApi | undefined>(undefined);

/** Owns the progress of one language + course: loads it once, persists every change. Mount it with a `key` per course. */
function LocalCourseProvider({ entry, children }: { readonly entry: CatalogEntry; readonly children: ReactNode }) {
  const { store } = useServices();
  const { today } = useStreak();
  const scope = useMemo<ProgressScope>(() => ({ language: entry.language, course: entry.course }), [entry.language, entry.course]);
  const loaded = useMemo(() => store.loadProgress(scope), [store, scope]);
  const [progress, reduce] = useReducer(progressReducer, loaded.value);
  const dispatch = useCallback((action: ProgressAction, onSaved?: () => void) => { reduce(action); onSaved?.(); }, []);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    if (progress === loaded.value) return; // nothing changed yet: do not overwrite stored data on mount
    setSaveFailed(!store.saveProgress(scope, progress));
  }, [progress, loaded.value, store, scope]);
  const course = useMemo(() => computeCourseState(entry.index, progress), [entry.index, progress]);
  const stats = useMemo(() => computeCourseStats(entry.index, progress, course), [entry.index, progress, course]);
  const api = useMemo<CourseApi>(
    () => ({ entry, progress, dispatch, course, stats, storage: { loadStatus: loaded.status, saveFailed }, today }),
    [entry, progress, course, stats, loaded.status, saveFailed, today],
  );
  return <CourseContext.Provider value={api}>{children}</CourseContext.Provider>;
}

export function useCourse(): CourseApi {
  const api = useContext(CourseContext);
  if (!api) throw new Error('CourseProvider is missing');
  return api;
}

export function AppStateProvider(props: { readonly services: Services; readonly children: ReactNode }) {
  return props.services.remote ? <OnlineAppStateProvider {...props} /> : <LocalAppStateProvider {...props} />;
}
export function CourseProvider(props: { readonly entry: CatalogEntry; readonly children: ReactNode; readonly loading?: ReactNode }) {
  return useServices().remote ? <OnlineCourseProvider {...props} /> : <LocalCourseProvider {...props} />;
}

const syncError = (error: unknown) => error instanceof RequestError && error.code === 'revision_conflict' ? t('sync.conflict') : t('sync.uncertain');

/** The server owns saved state. These providers never read or write the device's local profile/progress. */
function OnlineAppStateProvider({ services, children }: { readonly services: Services; readonly children: ReactNode }) {
  const remote = services.remote!;
  const [snapshot, setSnapshot] = useState(remote.initial.profile);
  const latest = useRef(snapshot);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const blocked = useRef(false);
  const queue = useRef(Promise.resolve());
  const pending = useRef(0);
  const [study, setStudy] = useState({ streak: { version: 1, lastDate: '', current: 0, best: 0 } as Streak, today: toDateKey(services.now()) });
  const replace = useCallback((streak: Streak, today: string) => setStudy({ streak, today }), []);
  const dispatch = useCallback((action: ProfileAction, onSaved?: () => void) => {
    const same = profileReducer(latest.current.data, action) === latest.current.data;
    if (same && pending.current === 0) { onSaved?.(); return; }
    pending.current += 1;
    setBusy(true);
    queue.current = queue.current.then(async () => {
      if (blocked.current) return;
      const before = latest.current;
      const next = profileReducer(before.data, action);
      if (next === before.data) { onSaved?.(); return; }
      const input = action.type === 'set-goal' ? { goal: { ...action.course, ...action.goal } }
        : action.type === 'rename' ? { displayName: next.displayName }
          : action.type === 'select-course' ? { course: action.course }
            : action.type === 'restart-onboarding' ? { onboarded: false }
              : { displayName: next.displayName, course: action.course, onboarded: true };
      const saved = await remote.client.profile(profileUpdate.parse({ revision: before.revision, ...input }));
      latest.current = saved; setSnapshot(saved); setError(''); onSaved?.();
    }).catch((error: unknown) => {
      if (error instanceof RequestError && error.status === 401) remote.expired();
      blocked.current = true; setError(syncError(error));
    }).finally(() => { pending.current -= 1; setBusy(pending.current > 0); });
  }, [remote]);
  const profileApi: ProfileApi = { profile: snapshot.data, dispatch, status: 'ok', saveFailed: false, busy, error };
  const streakApi: StreakApi = { ...study, current: currentStreak(study.streak, study.today), record: () => {}, status: 'ok', replace };
  return <ServicesContext.Provider value={services}><StreakContext.Provider value={streakApi}><ProfileContext.Provider value={profileApi}>{children}</ProfileContext.Provider></StreakContext.Provider></ServicesContext.Provider>;
}

function OnlineCourseProvider({ entry, children, loading }: { readonly entry: CatalogEntry; readonly children: ReactNode; readonly loading?: ReactNode }) {
  const { remote } = useServices();
  const streak = useStreak();
  const [snapshot, setSnapshot] = useState<LearningSnapshot>();
  const latest = useRef<LearningSnapshot>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const locked = useRef(false);
  const needsReload = useRef(false);
  const alive = useRef(true);
  const scope = useMemo(() => ({ language: entry.language, course: entry.course }), [entry.language, entry.course]);
  const reload = useCallback(() => { setSnapshot(undefined); latest.current = undefined; needsReload.current = false; setError(''); setAttempt((n) => n + 1); }, []);
  useEffect(() => {
    alive.current = true;
    const controller = new AbortController();
    void remote!.client.progress(scope, controller.signal).then((state) => {
      if (controller.signal.aborted) return;
      latest.current = state; setSnapshot(state); streak.replace?.(state.streak, state.today);
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      if (error instanceof RequestError && error.status === 401) remote!.expired();
      setError(t('sync.loadFailed'));
    });
    return () => { alive.current = false; controller.abort(); };
  }, [remote, scope, attempt, streak.replace]);
  const perform = useCallback(async <T extends LearningSnapshot,>(send: (revision: number) => Promise<T>): Promise<T> => {
    if (locked.current || needsReload.current || !latest.current) throw new Error('Reload required or request in progress');
    locked.current = true; setBusy(true); setError('');
    try {
      const state = await send(latest.current.revision);
      if (alive.current) { latest.current = state; setSnapshot(state); streak.replace?.(state.streak, state.today); }
      return state;
    } catch (error) {
      if (alive.current) {
        if (error instanceof RequestError && error.status === 401) remote!.expired();
        needsReload.current = true; setError(syncError(error));
      }
      throw error;
    } finally { locked.current = false; if (alive.current) setBusy(false); }
  }, [remote, streak.replace]);
  const dispatch = useCallback((action: ProgressAction, onSaved?: () => void) => {
    const send = (revision: number) => {
      if (action.type === 'vocab-state') return remote!.client.vocabulary(scope, revision, action.vocabId, action.state);
      if (action.type === 'vocab-added') return remote!.client.addVocabulary(scope, revision, action.vocabId);
      if (action.type === 'error-dismiss') return remote!.client.dismiss(scope, revision, action.key);
      if (action.type === 'reset') return remote!.client.reset(scope, revision);
      if (action.type === 'writing-practised') return remote!.client.writing(scope, revision, action.vocabId);
      if(action.type==='starting-point-set')return remote!.client.startingPoint(scope,revision,action.dayId,action.source);
      throw new Error('Submit answers through the server learning API');
    };
    void perform(send).then(() => onSaved?.()).catch(() => {});
  }, [perform, remote, scope]);
  const progress = snapshot?.progress;
  const derived = useMemo(() => {
    if (!progress) return undefined;
    const course = computeCourseState(entry.index, progress);
    return { course, stats: computeCourseStats(entry.index, progress, course) };
  }, [entry.index, progress]);
  if (!snapshot || !derived) {
    if (error) return <main className="content"><p role="alert">{error}</p><button type="button" className="btn btn-primary" onClick={reload}>{t('sync.reload')}</button></main>;
    return loading;
  }
  const api: CourseApi = {
    entry, progress: snapshot.progress, dispatch, ...derived, today: snapshot.today,
    storage: { loadStatus: 'ok', saveFailed: false }, sync: { busy, error, reload },
    server: {
      placement:(testId,answers,usedTranscript)=>perform(revision=>remote!.client.placement(scope,revision,testId,answers,usedTranscript)),
      lesson: (questId, lessonId, answers) => perform(async (revision) => {
        const wasDone = latest.current!.progress.lessonsDone[lessonId] !== undefined;
        try {
          return await remote!.client.lesson(scope, questId, lessonId, revision, answers);
        } catch (error) {
          // A lost POST response is ambiguous. Read via the same account-bound client,
          // never replay a submission or infer success from a previous completion.
          if (!(error instanceof RequestError) || !alive.current ||
            (error.status !== 0 && error.status !== 408 && error.status < 500)) throw error;
          const current = await remote!.client.confirmLessonProgress(scope);
          if (current.revision === revision) return { ...current, completed: false, retry: true };
          if (current.revision > revision && !wasDone && current.progress.lessonsDone[lessonId] !== undefined) {
            return { ...current, completed: true };
          }
          throw new RequestError(409, 'revision_conflict');
        }
      }),
      test: (testId, answers) => perform((revision) => remote!.client.test(scope, testId, revision, answers)),
      review: (vocabId, input, daily) => perform((revision) => remote!.client.review(scope, revision, vocabId, input, daily)),
      reviewChoice: (vocabId, selectedId) => perform((revision) => remote!.client.reviewChoice(scope, revision, vocabId, selectedId)),
      recall: (vocabId, rating) => perform((revision) => remote!.client.recall(scope, revision, vocabId, rating)),
      writing: (vocabId) => perform((revision) => remote!.client.writing(scope, revision, vocabId)),
    },
  };
  return <CourseContext.Provider value={api}>{children}</CourseContext.Provider>;
}
