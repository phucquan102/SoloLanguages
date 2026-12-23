import { skipSample, writePhrase } from './write-gesture.ts';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildCourseIndex, createGrader, createMemoryStorage, createProgressStore } from '@solo/core';
import type { Services } from '../src/state.tsx';
import { App } from '../src/App.tsx';
import { ApiClient, RequestError } from '../src/api/client.ts';
import { AccountGate } from '../src/account/AccountGate.tsx';
import { createApp } from '../../api/src/app.ts';
import { parseEnv } from '../../api/src/env.ts';
import { hashPassword } from '../../api/src/password.ts';
import { memoryRepository } from '../../api/test/fixtures/repository.ts';
import { answerChoice, answerTyped, click, clickLink, COURSE, LANG, makeCatalog, makeModule, makePack } from './fixtures.tsx';

const base = `/learn/${LANG}/${COURSE}`;
const apiBase = `/v1/courses/${LANG}/${COURSE}`;
const password = 'test-password-123456';
beforeEach(() => sessionStorage.removeItem('solo:data-mode'));

async function setup({ asAdmin = false } = {}) {
  const initialPack = makePack();
  const pack = { ...initialPack, lessons: initialPack.lessons.map((lesson) => ({ ...lesson, vocabIds: ['v1'] })), vocab: [{ id: 'v1', headword: '가', glosses: { vi: 'từ thử' }, fields: {}, examples: [], provenance: initialPack.stages[0]!.provenance }] };
  const module = makeModule();
  const repository = memoryRepository();
  const user = await repository.createAccount('learner@example.com', await hashPassword(password), 'Minh');
  await repository.updateProfile(user!.id, 1, { version: 1, displayName: 'Minh', onboarded: true, course: { language: LANG, course: COURSE } });
  const now = new Date('2026-11-27T01:00:00Z');
  const backend = createApp({ env: parseEnv({ DATABASE_URL: 'postgres://test@localhost/test', NODE_ENV: 'test', ADMIN_ACCOUNT_IDS: asAdmin ? user!.id : undefined }), repository, now: () => now, ping: async () => {}, courses: [{ language: LANG, course: COURSE, module, pack, index: buildCourseIndex(pack, COURSE), grader: createGrader({ textTools: module.textTools }) }] });
  let cookie = '';
  let hold = false;
  let release: (() => void) | undefined;
  let loseResponse = false;
  const bodies: { path: string; data: unknown }[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    const url = new URL(String(input).replace(/^\/api/u, ''), 'http://api.test');
    const path = url.pathname;
    const headers = new Headers(init?.headers);
    headers.set('Origin', 'http://127.0.0.1:5173');
    if (cookie) headers.set('Cookie', cookie);
    if (path.endsWith('/submit') && hold) await new Promise<void>((resolve) => { release = resolve; });
    if (init?.body) bodies.push({ path, data: JSON.parse(String(init.body)) });
    const response = await backend.request(url, { ...init, headers });
    if (response.headers.get('set-cookie')) cookie = response.headers.get('set-cookie')!.split(';')[0]!;
    if (path.endsWith('/submit') && loseResponse) { loseResponse = false; throw new TypeError('lost response after server commit'); }
    return response;
  };
  const authClient = new ApiClient('/api', fetcher);
  const initial = await authClient.login('learner@example.com', password);
  const client = authClient.forAccount(initial.user.id);
  const store = createProgressStore(createMemoryStorage());
  const saveProgress = vi.spyOn(store, 'saveProgress');
  const loadProgress = vi.spyOn(store, 'loadProgress');
  const expired = vi.fn();
  const services: Services = { store, now: () => now, remote: { client, initial, expired } };
  const catalog = makeCatalog(pack);
  const mount = (path = base) => { window.history.pushState(null, '', path); return render(<App load={async () => catalog} services={services} />); };
  return { repository, user: user!, authClient, client, initial, services, catalog, bodies, mount, saveProgress, loadProgress, expired,
    pause: () => { hold = true; }, release: () => { hold = false; release?.(); }, lose: () => { loseResponse = true; }, clearCookie: () => { cookie = ''; },
  };
}
const change = (label: string, value: string) => act(() => fireEvent.change(screen.getByLabelText(label), { target: { value } }));

async function finishFirstLesson() {
  clickLink('Bắt đầu: Nhiệm vụ một');
  await screen.findByText('Nội dung một');
  click('Bắt đầu luyện'); answerChoice('b'); click('Xem kết quả');
}

describe('admin navigation for signed-in users', () => {
  it.each([true, false])('shows the Settings shortcut only for an authorized account (%s)', async (asAdmin) => {
    const app = await setup({ asAdmin });
    window.history.pushState(null, '', `${base}/settings`);
    render(<AccountGate client={app.authClient}>{(services) => <App services={services} load={async () => app.catalog} />}</AccountGate>);
    await screen.findByRole('heading', { name: 'Cài đặt' });
    const shortcut = screen.queryByRole('link', { name: 'Mở trang quản trị' });
    expect(shortcut?.getAttribute('href') ?? null).toBe(asAdmin ? '/admin' : null);
    expect(app.initial.user.isAdmin).toBe(asAdmin ? true : undefined);
  });
});

it('times out a stalled lesson submission and confirmation without cancelling the account', async () => {
  vi.useFakeTimers();
  try {
    const fetcher = vi.fn<typeof fetch>((_input, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal!.reason), { once: true });
    }));
    const account = new AbortController();
    const client = new ApiClient('/api', fetcher).forAccount('qa', account.signal);
    const scope = { language: LANG, course: COURSE };
    const submit = expect(client.lesson(scope, 'm1', 'l1', 0, [])).rejects.toMatchObject({ status: 408 });
    await vi.advanceTimersByTimeAsync(25_000);
    await submit;
    const confirm = expect(client.confirmLessonProgress(scope)).rejects.toMatchObject({ status: 408 });
    await vi.advanceTimersByTimeAsync(15_000);
    await confirm;
    expect(account.signal.aborted).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});

describe('server-backed learner experience', () => {
  it('schedules recall once for a due word and preserves XP and paused vocabulary', async () => {
    const app = await setup();
    const scope = { language: LANG, course: COURSE };
    const start = await app.client.addVocabulary(scope, 0, 'v1');
    const rated = await app.client.recall(scope, start.revision, 'v1', 'again');
    expect(rated.progress.vocab.v1).toMatchObject({ box: 1, wrong: 1, right: 0 });
    expect(rated.progress.errors['w:v1']?.count).toBe(1);
    await expect(app.client.recall(scope, start.revision, 'v1', 'easy')).rejects.toMatchObject({ status: 409 });
    const replay = await app.client.recall(scope, rated.revision, 'v1', 'easy');
    expect(replay.progress).toEqual(rated.progress);
    const paused = await app.client.vocabulary(scope, replay.revision, 'v1', 'paused');
    const ignored = await app.client.recall(scope, paused.revision, 'v1', 'good');
    expect(ignored.progress).toEqual(paused.progress);
    expect(ignored.progress.xp).toBe(0);
  });

  it('grades a daily choice on the server and keeps retrying the same word from adding XP or reviews', async () => {
    const app = await setup();
    const scope = { language: LANG, course: COURSE };
    const start = await app.client.addVocabulary(scope, 0, 'v1');
    const graded = await app.client.reviewChoice(scope, start.revision, 'v1', 'v1');
    expect(graded.answer).toEqual({ correct: true });
    expect(graded.progress.vocab.v1).toMatchObject({ box: 2, right: 1 });
    const duplicate = await app.client.review(scope, graded.revision, 'v1', '가', true);
    expect(duplicate.progress).toEqual(graded.progress);
    expect(duplicate.progress.xp).toBe(0);
  });

  it('opens the selected course after registration using the name already entered', async () => {
    const app = await setup();
    app.clearCookie();
    window.history.pushState(null, '', `${base}?auth=register`);
    render(<AccountGate client={app.authClient}>{(services) => <App services={services} load={async () => app.catalog} />}</AccountGate>);
    await screen.findByRole('heading', { name: 'Tạo tài khoản' });
    change('Tên hiển thị', 'Quân');
    change('Email', 'first-course@example.test');
    change('Mật khẩu', password);
    click('Hiện mật khẩu');
    expect(screen.getByLabelText('Mật khẩu').getAttribute('type')).toBe('text');
    click('Ẩn mật khẩu');
    click('Tạo tài khoản');
    await screen.findByRole('heading', { name: 'Chào Quân, bắt đầu hành trình nhé!' });
    expect(window.location.pathname).toBe(base);
    expect(window.location.search).toBe('');
    expect(app.bodies.filter((item) => item.path === '/v1/me/profile')).toMatchObject([
      { data: { displayName: 'Quân', onboarded: true, course: { language: LANG, course: COURSE } } },
    ]);
    const state = await app.authClient.me();
    expect(state.profile.data).toMatchObject({ displayName: 'Quân', onboarded: true, course: { language: LANG, course: COURSE } });
    expect(screen.queryByText('Xác nhận danh tính')).toBeNull();
  });

  it('persists handwriting activity from the vocabulary dialog without changing XP or SRS', async () => {
    const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ clearRect() {}, fillRect() {}, setLineDash() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fillText() {}, arc() {}, fill() {} } as unknown as CanvasRenderingContext2D);
    try {
      const app = await setup();
      await app.client.lesson({ language: LANG, course: COURSE }, 'm1', 'l1', 0, [{ questionId: 'q1', input: 1 }]);
      app.mount(`${base}/vocabulary`); await screen.findByText('가'); click('Luyện viết: 가');
      await skipSample();
      await writePhrase('가');
      click('Mình đã viết thử');
      await screen.findByText('Đã ghi nhận lượt viết thử.');
      const state = await app.client.progress({ language: LANG, course: COURSE });
      expect(state.progress.writing?.v1?.attempts).toBe(1);
      expect(state.progress.xp).toBe(10);
      expect(state.progress.vocab.v1?.box).toBe(1);
      expect(app.saveProgress).not.toHaveBeenCalled();
    } finally { context.mockRestore(); }
  });
  it('requires explicit reload after a revision conflict instead of paying or retrying a stale submission', async () => {
    const app = await setup(); app.mount();
    await screen.findByText('Nhiệm vụ hôm nay');
    await app.client.lesson({ language: LANG, course: COURSE }, 'm1', 'l1', 0, [{ questionId: 'q1', input: 1 }]);
    await finishFirstLesson();
    await screen.findByText('Tiến độ đã thay đổi ở thiết bị khác. Tải lại trước khi học tiếp.');
    expect(screen.queryByText('Bạn nhận +10 XP.')).toBeNull();
    expect(app.bodies.filter((item) => item.path.endsWith('/submit'))).toHaveLength(2);
    click('Tải lại tiến độ'); await screen.findByText('Nội dung một');
    expect((await app.client.progress({ language: LANG, course: COURSE })).progress.xp).toBe(10);
  });
  it('waits for server confirmation, submits original choice indices and preserves local data', async () => {
    const app = await setup();
    app.pause(); app.mount();
    await screen.findByText('Nhiệm vụ hôm nay');
    await finishFirstLesson();
    expect(screen.queryByText('Bạn nhận +10 XP.')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Học bài tiếp theo' })).toBeNull();
    await act(async () => app.release());
    await screen.findByText('Bạn nhận +10 XP.');
    expect(screen.getByRole('link', { name: 'Học bài tiếp theo' }).getAttribute('href')).toBe(`${base}/quest/m2`);
    const body = app.bodies.find((item) => item.path.endsWith('/lessons/l1/submit'))!.data;
    expect(body).toEqual({ revision: 0, answers: [{ questionId: 'q1', input: 1 }] });
    expect(app.saveProgress).not.toHaveBeenCalled();
    expect(app.loadProgress).not.toHaveBeenCalled();
    const saved = await app.client.progress({ language: LANG, course: COURSE });
    expect(saved.progress.xp).toBe(10);
    expect(saved.progress.vocab.v1?.box).toBe(1);
  });
  it('recovers an uncertain write by reading server progress without automatically resubmitting', async () => {
    const app = await setup(); app.lose(); app.mount();
    await screen.findByText('Nhiệm vụ hôm nay'); await finishFirstLesson();
    await screen.findByText('Bạn nhận +10 XP.');
    expect(screen.queryByText(/Chưa xác nhận được dữ liệu đã lưu/u)).toBeNull();
    expect(screen.getByRole('link', { name: 'Học bài tiếp theo' })).toBeTruthy();
    const submissions = app.bodies.filter((item) => item.path.endsWith('/submit'));
    expect(submissions).toHaveLength(1);
    expect((await app.client.progress({ language: LANG, course: COURSE })).progress.xp).toBe(10);
  });
  it('offers a manual retry with the same answers only after checking a failed save', async () => {
    const app = await setup(); app.mount();
    await screen.findByText('Nhiệm vụ hôm nay');
    const send = vi.spyOn(app.client, 'lesson').mockRejectedValueOnce(new RequestError(503, 'unavailable'));
    await finishFirstLesson();
    await screen.findByText('Thử lưu lại');
    expect(send).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Bạn đã hoàn thành bài học')).toBeNull();
    click('Thử lưu lại');
    await screen.findByText('Bạn nhận +10 XP.');
    expect(send.mock.calls[1]).toEqual(send.mock.calls[0]);
    expect(app.bodies.filter(item => item.path.endsWith('/submit'))).toHaveLength(1);
  });

  it('keeps the last answer after a failed POST and failed verification without a duplicate warning', async () => {
    const app = await setup(); app.mount();
    await screen.findByText('Nhiệm vụ hôm nay');
    vi.spyOn(app.client, 'lesson').mockRejectedValueOnce(new RequestError(0, 'network_error'));
    vi.spyOn(app.client, 'progress').mockRejectedValueOnce(new RequestError(0, 'network_error'));
    await finishFirstLesson();
    await screen.findByText(/Chưa xác nhận được dữ liệu đã lưu/u);
    expect(screen.queryByText('Thử lưu lại')).toBeNull();
    expect(screen.queryByText('Bạn đã hoàn thành bài học')).toBeNull();
    click('Tải lại tiến độ');
    await screen.findByRole('button', { name: 'Xem kết quả' });
    expect(app.bodies.filter(item => item.path.endsWith('/submit'))).toHaveLength(0);
    click('Xem kết quả');
    await screen.findByText('Bạn nhận +10 XP.');
  });

  it('restores a confirmed Daily Test result and wrong answers without resubmitting', async () => {
    const app = await setup();
    const scope = { language: LANG, course: COURSE };
    await app.client.lesson(scope, 'm1', 'l1', 0, [{ questionId: 'q1', input: 1 }]);
    await app.client.lesson(scope, 'm2', 'l2', 1, [{ questionId: 'q2', input: 'hello' }]);
    const view = app.mount(`${base}/test/t1`);
    await screen.findByRole('heading', { name: 'Daily Test' });
    for (const answer of ['q', 'q', 'p']) {
      fireEvent.click(screen.getByLabelText(answer));
      click('Câu tiếp theo');
    }
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ok' } });
    click('Nộp bài');
    await screen.findByText('Kết quả: 3/4 câu đúng (75%)');
    const review = () => screen.getByRole('region', { name: 'Xem lại bài làm' });
    const wrong = review().querySelector('details[open]')!.textContent;
    expect(wrong).toContain('q');
    view.unmount();
    app.mount(`${base}/test/t1`);
    await screen.findByText('Kết quả: 3/4 câu đúng (75%)');
    expect(review().querySelector('details[open]')?.textContent).toBe(wrong);
    expect((await app.client.progress(scope)).progress.tests.t1?.attempts).toBe(1);
    expect(app.bodies.filter(item => item.path.endsWith('/tests/t1/submit'))).toHaveLength(1);
    click('Làm lại test');
    await screen.findByText('Câu 1/4');
  });

  it('shows server results for Daily Tests and persists learned-word reviews', async () => {
    const app = await setup();
    await app.client.lesson({ language: LANG, course: COURSE }, 'm1', 'l1', 0, [{ questionId: 'q1', input: 1 }]);
    await app.client.lesson({ language: LANG, course: COURSE }, 'm2', 'l2', 1, [{ questionId: 'q2', input: 'hello' }]);
    app.mount(`${base}/test/t1`);
    await screen.findByRole('heading', { name: 'Daily Test' });
    for (let i = 0; i < 3; i++) {
      act(() => fireEvent.click(screen.getByLabelText(i === 1 ? 'q' : 'p')));
      click('Câu tiếp theo');
    }
    act(() => fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ok' } }));
    app.pause();
    click('Nộp bài');
    await screen.findAllByText('Đang lưu lên server…');
    expect(screen.queryByRole('region', { name: 'Xem lại bài làm' })).toBeNull();
    await act(async () => app.release());
    await screen.findByRole('heading', { name: 'Đạt' });
    const review = within(screen.getByRole('region', { name: 'Xem lại bài làm' }));
    expect(review.getAllByText('Đúng', { selector: 'summary span' })).toHaveLength(4);
    expect((await app.client.progress({ language: LANG, course: COURSE })).progress.tests.t1?.passed).toBe(true);
    const menu = within(screen.getByRole('navigation', { name: 'Điều hướng chính' }));
    fireEvent.click(menu.getByRole('link', { name: /^Ôn tập/u }));
    await screen.findByText(/từ cần ôn hôm nay/u);
    screen.getByText('Tùy chỉnh phiên ôn tập').closest('details')!.open = true;
    click('Gõ từ');
    await screen.findByText('từ thử');
    act(() => fireEvent.change(screen.getByRole('textbox'), { target: { value: '가' } })); click('Kiểm tra');
    await screen.findByText('Kết quả đã được lưu và lịch ôn đã cập nhật.');
    expect((await app.client.progress({ language: LANG, course: COURSE })).progress.vocab.v1?.box).toBe(2);
  });
  it('resumes Daily Test question two online and never resends an uncertain final submission on reload',async()=>{
    const app=await setup();
    await app.client.lesson({language:LANG,course:COURSE},'m1','l1',0,[{questionId:'q1',input:1}]);
    await app.client.lesson({language:LANG,course:COURSE},'m2','l2',1,[{questionId:'q2',input:'hello'}]);
    const first=app.mount(`${base}/test/t1`);await screen.findByText('Câu 1/4');
    fireEvent.click(screen.getByLabelText('p'));click('Câu tiếp theo');fireEvent.click(screen.getByLabelText('q'));first.unmount();
    const second=app.mount(`${base}/test/t1`);await screen.findByText('Câu 2/4');expect((screen.getByLabelText('q')as HTMLInputElement).checked).toBe(true);
    click('Câu tiếp theo');fireEvent.click(screen.getByLabelText('p'));click('Câu tiếp theo');fireEvent.change(screen.getByRole('textbox'),{target:{value:'ok'}});
    app.lose();click('Nộp bài');await screen.findByText(/Chưa xác nhận được lần nộp này/u);second.unmount();
    app.mount(`${base}/test/t1`);await screen.findByText(/Chưa xác nhận được lần nộp này/u);
    expect(app.bodies.filter(item=>item.path.endsWith('/tests/t1/submit'))).toHaveLength(1);
    expect(screen.queryByText('Kết quả: 4/4 câu đúng (100%)')).toBeNull();
    expect((await app.client.progress({language:LANG,course:COURSE})).progress.tests.t1?.attempts).toBe(1);
    expect(app.saveProgress).not.toHaveBeenCalled();
    click('Bỏ nháp và làm lượt mới');click('Giữ lại bản nháp');expect(screen.getByText(/Chưa xác nhận được lần nộp này/u)).toBeTruthy();
    click('Bỏ nháp và làm lượt mới');click('Xác nhận bỏ nháp');await screen.findByText('Câu 1/4');
    expect(app.bodies.filter(item=>item.path.endsWith('/tests/t1/submit'))).toHaveLength(1);
  });
  it('reloads server progress after a new mount and reports session expiry', async () => {
    const app = await setup();
    await app.client.lesson({ language: LANG, course: COURSE }, 'm1', 'l1', 0, [{ questionId: 'q1', input: 1 }]);
    const view = app.mount(); await screen.findByText('Nhiệm vụ hôm nay');
    expect(document.querySelector('[data-stat="xp"] .stat-number')?.textContent).toBe('10');
    view.unmount(); app.clearCookie(); app.mount();
    await waitFor(() => expect(app.expired).toHaveBeenCalled());
    expect(app.saveProgress).not.toHaveBeenCalled();
  });
  it('saves profile changes before showing success and supports pause/error/reset on the server', async () => {
    const app = await setup();
    await app.client.lesson({ language: LANG, course: COURSE }, 'm1', 'l1', 0, [{ questionId: 'q1', input: 1 }]);
    app.mount(`${base}/settings`); await screen.findByLabelText('Tên hiển thị');
    change('Tên hiển thị', 'Lan Anh'); click('Lưu');
    await screen.findByText('Đã lưu tên.');
    expect((await app.client.me()).profile.data.displayName).toBe('Lan Anh');
    clickLink('Từ vựng'); await screen.findByText('가'); click('Tạm bỏ ôn: 가');
    await waitFor(async () => expect((await app.client.progress({ language: LANG, course: COURSE })).progress.vocab.v1?.state).toBe('paused'));
    clickLink(/Cài đặt/u); await screen.findByText('Đặt lại tiến độ…'); click('Đặt lại tiến độ…'); click('Xác nhận đặt lại');
    await screen.findByText('Đã đặt lại tiến độ của khóa này.');
    expect((await app.client.progress({ language: LANG, course: COURSE })).progress.xp).toBe(0);
  });
});

describe('account entry', () => {
  it('saves Vietnamese as a first course without requiring a foreign-language pack', async () => {
    const app = await setup(); app.clearCookie();
    render(<AccountGate client={app.authClient}>{services => <App services={services} load={async () => app.catalog} />}</AccountGate>);
    await screen.findByRole('heading', { name: 'Đăng nhập' });
    click('Chưa có tài khoản? Tạo tài khoản');
    change('Tên hiển thị', 'Lan'); change('Email', 'lan@example.test'); change('Mật khẩu', password); click('Tạo tài khoản');
    await screen.findByRole('heading', { name: 'Chọn khóa học' });
    fireEvent.click(await screen.findByRole('button', { name: /Tiếng Việt/u }));
    await screen.findByRole('heading', { name: 'Tiếng Việt lớp 1' });
    expect((await app.authClient.me()).profile.data).toMatchObject({
      onboarded: true, displayName: 'Lan', course: { language: 'vi', course: 'primary' },
    });
  });

  it('registers and completes course onboarding on the server', async () => {
    const app = await setup(); app.clearCookie();
    render(<AccountGate client={app.authClient}>{(services) => <App services={services} load={async () => app.catalog} />}</AccountGate>);
    await screen.findByRole('heading', { name: 'Đăng nhập' }); click('Chưa có tài khoản? Tạo tài khoản');
    change('Tên hiển thị', 'Học viên mới'); change('Email', 'new@example.com'); change('Mật khẩu', password); click('Tạo tài khoản');
    await screen.findByRole('heading', { name: 'Chọn khóa học' });
    expect(screen.queryByLabelText('Tên hiển thị')).toBeNull();
    await screen.findByRole('button', { name: /Ngôn ngữ thử/u });
    click(/Ngôn ngữ thử/u);
    await screen.findByText('Nhiệm vụ hôm nay');
    const profile = (await app.authClient.me()).profile.data;
    expect(profile.onboarded).toBe(true);
    expect(profile.course).toEqual({ language: LANG, course: COURSE });
  });
  it('signs in through the form and logs out without falling back to the local profile', async () => {
    const app = await setup(); app.clearCookie();
    render(<AccountGate client={app.authClient}>{(services) => <App services={services} load={async () => app.catalog} />}</AccountGate>);
    await screen.findByRole('heading', { name: 'Đăng nhập' });
    change('Email', 'learner@example.com'); change('Mật khẩu', password); click('Đăng nhập');
    await screen.findByText('Nhiệm vụ hôm nay');
    clickLink(/Cài đặt/u); await screen.findByText('learner@example.com'); click('Đăng xuất');
    await screen.findByRole('heading', { name: 'Đăng nhập' });
    expect(screen.queryByText('Nhiệm vụ hôm nay')).toBeNull();
  });
  it('allows explicit device mode when the API is unavailable', async () => {
    const client = new ApiClient('/api', async () => { throw new TypeError('offline'); });
    render(<AccountGate client={client}>{() => <p>Device workspace</p>}</AccountGate>);
    await screen.findByText('Chưa kết nối được server. Kiểm tra kết nối rồi thử lại.');
    expect(screen.queryByText('Device workspace')).toBeNull();
    click('Học trên thiết bị này');
    expect(screen.getByText('Device workspace')).toBeTruthy();
  });
});
