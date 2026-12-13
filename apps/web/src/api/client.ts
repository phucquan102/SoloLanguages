import type { AuthResponse, LearningSnapshot, LessonResponse, ProfileUpdate, ReviewResponse, Submission, TestResponse } from '@solo/api-contract';
import type { Profile, ProgressScope } from '@solo/core';

export class RequestError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) { super(code); this.status = status; this.code = code; }
}
export type Answers = Submission['answers'];
export type ProfileSnapshot = { data: Profile; revision: number };
const segment = encodeURIComponent;
const coursePath = (scope: ProgressScope) => `/v1/courses/${segment(scope.language)}/${segment(scope.course)}`;
const snapshotPath = (scope: ProgressScope, action: string) => `${coursePath(scope)}/${action}?view=compact`;

export class ApiClient {
  readonly base: string;
  readonly fetcher: typeof fetch;
  constructor(base = '/api', fetcher: typeof fetch = globalThis.fetch.bind(globalThis)) {
    this.base = base.replace(/\/$/u, ''); this.fetcher = fetcher;
  }
  async request<T>(path: string, method = 'GET', data?: unknown, signal?: AbortSignal): Promise<T> {
    let response: Response;
    try {
      response = await this.fetcher(`${this.base}${path}`, { method, credentials: 'include', cache: 'no-store',
        ...(data === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
        ...(signal ? { signal } : {}),
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new RequestError(0, 'network_error');
    }
    if (!response.ok) {
      const parsed: unknown = await response.json().catch(() => undefined);
      const code = parsed && typeof parsed === 'object' && 'error' in parsed
        && typeof parsed.error === 'object' && parsed.error && 'code' in parsed.error && typeof parsed.error.code === 'string'
        ? parsed.error.code : 'request_failed';
      throw new RequestError(response.status, code);
    }
    if (response.status === 204) return undefined as T;
    try { return await response.json() as T; } catch { throw new RequestError(0, 'invalid_response'); }
  }
  providers(signal?: AbortSignal) { return this.request<{ google: boolean }>('/v1/auth/providers', 'GET', undefined, signal); }
  googleUrl(intent: 'login' | 'link', returnTo: string) {
    return `${this.base}/v1/auth/google?${new URLSearchParams({ intent, returnTo })}`;
  }
  me(signal?: AbortSignal) { return this.request<AuthResponse>('/v1/me', 'GET', undefined, signal); }
  login(email: string, password: string) { return this.request<AuthResponse>('/v1/auth/login', 'POST', { email, password }); }
  register(email: string, password: string, displayName: string) { return this.request<AuthResponse>('/v1/auth/register', 'POST', { email, password, displayName }); }
  logout() { return this.request<void>('/v1/auth/logout', 'POST'); }
  profile(input: ProfileUpdate) { return this.request<ProfileSnapshot>('/v1/me/profile', 'PATCH', input); }
  progress(scope: ProgressScope, signal?: AbortSignal) { return this.request<LearningSnapshot>(snapshotPath(scope, 'progress'), 'GET', undefined, signal); }
  placement(scope:ProgressScope,revision:number,testId:string,answers:Answers,usedTranscript:boolean){return this.request<LearningSnapshot>(snapshotPath(scope, 'placement'),'POST',{revision,testId,answers,usedTranscript});}
  startingPoint(scope:ProgressScope,revision:number,dayId:string,source:'manual'|'assessment'){return this.request<LearningSnapshot>(snapshotPath(scope, 'starting-point'),'PATCH',{revision,dayId,source});}
  lesson(scope: ProgressScope, questId: string, lessonId: string, revision: number, answers: Answers) {
    return this.request<LessonResponse<LearningSnapshot>>(snapshotPath(scope, `quests/${segment(questId)}/lessons/${segment(lessonId)}/submit`), 'POST', { revision, answers });
  }
  test(scope: ProgressScope, testId: string, revision: number, answers: Answers) {
    return this.request<TestResponse<LearningSnapshot>>(snapshotPath(scope, `tests/${segment(testId)}/submit`), 'POST', { revision, answers });
  }
  review(scope: ProgressScope, revision: number, vocabId: string, input: string) {
    return this.request<ReviewResponse<LearningSnapshot>>(snapshotPath(scope, 'reviews'), 'POST', { revision, vocabId, input });
  }
  vocabulary(scope: ProgressScope, revision: number, vocabId: string, state: 'reviewing' | 'paused') {
    return this.request<LearningSnapshot>(snapshotPath(scope, 'vocabulary'), 'PATCH', { revision, vocabId, state });
  }
  addVocabulary(scope: ProgressScope, revision: number, vocabId: string) {
    return this.request<LearningSnapshot>(snapshotPath(scope, 'vocabulary'), 'POST', { revision, vocabId });
  }
  dismiss(scope: ProgressScope, revision: number, key: string) { return this.request<LearningSnapshot>(snapshotPath(scope, 'errors'), 'PATCH', { revision, key }); }
  reset(scope: ProgressScope, revision: number) { return this.request<LearningSnapshot>(snapshotPath(scope, 'reset'), 'POST', { revision }); }
  writing(scope: ProgressScope, revision: number, vocabId: string) { return this.request<LearningSnapshot>(snapshotPath(scope, 'writing'), 'POST', { revision, vocabId }); }
}
