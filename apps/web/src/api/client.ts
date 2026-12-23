import { accountContextChanged, accountContextHeader, accountContextRequired } from '@solo/api-contract/account-context';
import type { AuthResponse, LearningSnapshot, LessonResponse, ProfileUpdate, ReviewResponse, Submission, TestResponse } from '@solo/api-contract';
import type { Profile, ProgressScope, RecallRating } from '@solo/core';

export class RequestError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) { super(code); this.status = status; this.code = code; }
}
type AccountScope = {
  readonly id: string;
  readonly signal?: AbortSignal;
  readonly invalid?: (reason: 'changed' | 'expired') => void;
};

export type Answers = Submission['answers'];
export type ProfileSnapshot = { data: Profile; revision: number };
const segment = encodeURIComponent;
const coursePath = (scope: ProgressScope) => `/v1/courses/${segment(scope.language)}/${segment(scope.course)}`;
const snapshotPath = (scope: ProgressScope, action: string) => `${coursePath(scope)}/${action}?view=compact`;

export class ApiClient {
  readonly base: string;
  readonly fetcher: typeof fetch;
  private readonly account: AccountScope | undefined;
  constructor(base = '/api', fetcher: typeof fetch = globalThis.fetch.bind(globalThis), account?: AccountScope) {
    this.base = base.replace(/\/$/u, ''); this.fetcher = fetcher; this.account = account;
  }
  forAccount(id: string, signal?: AbortSignal, invalid?: AccountScope['invalid']): ApiClient {
    return new ApiClient(this.base, this.fetcher, { id, ...(signal ? { signal } : {}), ...(invalid ? { invalid } : {}) });
  }
  async request<T>(path: string, method = 'GET', data?: unknown, signal?: AbortSignal): Promise<T> {
    const lifetime = this.account?.signal;
    const requestSignal = lifetime && signal && typeof AbortSignal.any === 'function'
      ? AbortSignal.any([lifetime, signal]) : signal ?? lifetime;
    const checkActive = () => {
      lifetime?.throwIfAborted();
      requestSignal?.throwIfAborted();
    };
    const headers: Record<string, string> = {};
    if (this.account) headers[accountContextHeader] = this.account.id;
    if (data !== undefined) headers['Content-Type'] = 'application/json';
    checkActive();
    let response: Response;
    try {
      response = await this.fetcher(`${this.base}${path}`, { method, credentials: 'include', cache: 'no-store',
        ...(Object.keys(headers).length ? { headers } : {}),
        ...(data === undefined ? {} : { body: JSON.stringify(data) }),
        ...(requestSignal ? { signal: requestSignal } : {}),
      });
    } catch {
      checkActive();
      throw new RequestError(0, 'network_error');
    }
    checkActive();
    if (!response.ok) {
      const parsed: unknown = await response.json().catch(() => undefined);
      const code = parsed && typeof parsed === 'object' && 'error' in parsed
        && typeof parsed.error === 'object' && parsed.error && 'code' in parsed.error && typeof parsed.error.code === 'string'
        ? parsed.error.code : 'request_failed';
      checkActive();
      if (code === accountContextChanged || code === accountContextRequired) this.account?.invalid?.('changed');
      else if (response.status === 401) this.account?.invalid?.('expired');
      throw new RequestError(response.status, code);
    }
    if (response.status === 204) return undefined as T;
    let value: T;
    try { value = await response.json() as T; } catch {
      checkActive();
      throw new RequestError(0, 'invalid_response');
    }
    checkActive();
    return value;
  }
  providers(signal?: AbortSignal) { return this.request<{ google: boolean }>('/v1/auth/providers', 'GET', undefined, signal); }
  googleUrl(intent: 'login' | 'link', returnTo: string) {
    const params = new URLSearchParams({ intent, returnTo });
    if (intent === 'link' && this.account) params.set('account', this.account.id);
    return `${this.base}/v1/auth/google?${params}`;
  }
  private async withLessonDeadline<T>(duration: number, send: (signal: AbortSignal) => Promise<T>): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), duration);
    try {
      return await send(controller.signal);
    } catch (error) {
      this.account?.signal?.throwIfAborted();
      if (controller.signal.aborted) throw new RequestError(408, 'lesson_request_timeout');
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  me(signal?: AbortSignal) { return this.request<AuthResponse>('/v1/me', 'GET', undefined, signal); }
  login(email: string, password: string) { return this.request<AuthResponse>('/v1/auth/login', 'POST', { email, password }); }
  register(email: string, password: string, displayName: string) { return this.request<AuthResponse>('/v1/auth/register', 'POST', { email, password, displayName }); }
  logout() { return this.request<void>('/v1/auth/logout', 'POST'); }
  profile(input: ProfileUpdate) { return this.request<ProfileSnapshot>('/v1/me/profile', 'PATCH', input); }
  progress(scope: ProgressScope, signal?: AbortSignal) { return this.request<LearningSnapshot>(snapshotPath(scope, 'progress'), 'GET', undefined, signal); }
  confirmLessonProgress(scope: ProgressScope) {
    return this.withLessonDeadline(15_000, signal => this.progress(scope, signal));
  }
  placement(scope:ProgressScope,revision:number,testId:string,answers:Answers,usedTranscript:boolean){return this.request<LearningSnapshot>(snapshotPath(scope, 'placement'),'POST',{revision,testId,answers,usedTranscript});}
  startingPoint(scope:ProgressScope,revision:number,dayId:string,source:'manual'|'assessment'){return this.request<LearningSnapshot>(snapshotPath(scope, 'starting-point'),'PATCH',{revision,dayId,source});}
  lesson(scope: ProgressScope, questId: string, lessonId: string, revision: number, answers: Answers) {
    return this.withLessonDeadline(25_000, signal =>
      this.request<LessonResponse<LearningSnapshot>>(
        snapshotPath(scope, `quests/${segment(questId)}/lessons/${segment(lessonId)}/submit`), 'POST', { revision, answers }, signal,
      ),
    );
  }
  test(scope: ProgressScope, testId: string, revision: number, answers: Answers) {
    return this.request<TestResponse<LearningSnapshot>>(snapshotPath(scope, `tests/${segment(testId)}/submit`), 'POST', { revision, answers });
  }
  review(scope: ProgressScope, revision: number, vocabId: string, input: string, daily?: boolean) {
    return this.request<ReviewResponse<LearningSnapshot>>(snapshotPath(scope, 'reviews'), 'POST', { revision, vocabId, input, ...(daily ? { daily: true } : {}) });
  }
  reviewChoice(scope: ProgressScope, revision: number, vocabId: string, selectedId: string) {
    return this.request<ReviewResponse<LearningSnapshot>>(snapshotPath(scope, 'review-choices'), 'POST', { revision, vocabId, selectedId });
  }
  recall(scope: ProgressScope, revision: number, vocabId: string, rating: RecallRating) {
    return this.request<LearningSnapshot>(snapshotPath(scope, 'recall'), 'POST', { revision, vocabId, rating });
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
