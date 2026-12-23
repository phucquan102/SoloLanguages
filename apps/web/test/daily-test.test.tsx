import { act, fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createProgressStore, progressReducer } from '@solo/core';
import type { Progress } from '@solo/core';
import { click, COURSE, LANG, renderApp, makePack, makeCatalog, typed } from './fixtures.tsx';
import {dailyTestDraftKey} from '../src/daily-test/draft.ts';

const base = `/learn/${LANG}/${COURSE}`;
const scope = { language: LANG, course: COURSE };

/** Storage with both main quests done, so the Daily Test is open. */
function readyStorage() {
  const storage = createMemoryStorage();
  const store = createProgressStore(storage);
  let progress: Progress = store.loadProgress(scope).value;
  for (const [id, xp] of [['m1', 10], ['m2', 15]] as const) {
    const lessonId = id === 'm1' ? 'l1' : 'l2';
    progress = progressReducer(progress, { type: 'lesson-completed', lessonId, quest: { id, xp, lessonIds: [lessonId] }, at: '2026-01-05' });
  }
  store.saveProgress(scope, progress);
  return { storage, store };
}

const xp = () => Number(document.querySelector('[data-stat="xp"] .stat-number')?.textContent);

/** t1 has 4 questions: a1 -> p, a2 -> q, a3 -> p (choices) and a4 -> typed "ok". Answers the first `correct` of them correctly. */
function takeTest(correct: number) {
  const plan: [string, string][] = [['p', 'q'], ['q', 'p'], ['p', 'q']]; // [right, wrong]
  plan.forEach(([right, wrong], i) => {
    act(() => { fireEvent.click(screen.getByLabelText(i < correct ? right : wrong)); });
    click('Câu tiếp theo');
  });
  act(() => { fireEvent.change(screen.getByRole('textbox'), { target: { value: correct >= 4 ? 'ok' : 'no' } }); });
  click('Nộp bài');
}

describe('Daily Test', () => {
  it('reloads at question two with its selection, then keeps typed input and earlier wrong answers',async()=>{
    const {storage,store}=readyStorage();const catalog=makeCatalog();
    let view=renderApp(`${base}/test/t1`,{storage,catalog});await screen.findByText('Câu 1/4');
    fireEvent.click(screen.getByLabelText('q'));click('Câu tiếp theo');
    fireEvent.click(screen.getByLabelText('q'));const order=screen.getAllByRole('radio').map(r=>r.getAttribute('aria-label'));view.unmount();
    view=renderApp(`${base}/test/t1`,{storage,catalog});await screen.findByText('Câu 2/4');
    expect(screen.getByText('Đã khôi phục Daily Test ở câu đang làm.')).toBeTruthy();
    expect((screen.getByLabelText('q')as HTMLInputElement).checked).toBe(true);
    expect(screen.getAllByRole('radio').map(r=>r.getAttribute('aria-label'))).toEqual(order);
    expect(store.loadProgress(scope).value.tests.t1).toBeUndefined();click('Câu tiếp theo');
    fireEvent.click(screen.getByLabelText('p'));click('Câu tiếp theo');fireEvent.change(screen.getByRole('textbox'),{target:{value:'o'}});view.unmount();
    view=renderApp(`${base}/test/t1`,{storage,catalog});await screen.findByText('Câu 4/4');expect((screen.getByRole('textbox')as HTMLInputElement).value).toBe('o');
    fireEvent.change(screen.getByRole('textbox'),{target:{value:'ok'}});click('Nộp bài');await screen.findByText('Kết quả: 3/4 câu đúng (75%)');
    const review = within(screen.getByRole('region', { name: 'Xem lại bài làm' }));
    const firstQuestion = review.getByText('Câu 1', { selector: 'summary span' }).closest('details')!;
    expect(firstQuestion.open).toBe(true);
    expect(firstQuestion.querySelector('dd')?.textContent).toBe('q');
    expect(store.loadProgress(scope).value.tests.t1?.attempts).toBe(1);expect(store.loadProgress(scope).value.xp).toBe(25);
    const snapshot = JSON.parse(localStorage.getItem(dailyTestDraftKey({accountId:null,...scope,testId:'t1'}))!);
    expect(snapshot.delivery).toBe('confirmed');
    view.unmount();
    renderApp(`${base}/test/t1`,{storage,catalog});
    await screen.findByText('Kết quả: 3/4 câu đúng (75%)');
    const restored = within(screen.getByRole('region', { name: 'Xem lại bài làm' }));
    const wrong = restored.getByText('Câu 1', { selector: 'summary span' }).closest('details')!;
    expect(wrong.querySelector('dd')?.textContent).toBe('q');
    expect(store.loadProgress(scope).value.tests.t1?.attempts).toBe(1);
  });
  it('rejects a stale draft when test questions change, with a visible explanation',async()=>{
    const {storage}=readyStorage(),first=renderApp(`${base}/test/t1`,{storage});await screen.findByText('Câu 1/4');fireEvent.click(screen.getByLabelText('p'));click('Câu tiếp theo');first.unmount();
    const pack=makePack();renderApp(`${base}/test/t1`,{storage,catalog:makeCatalog({...pack,assessments:pack.assessments.map(q=>q.id==='a1'?{...q,prompt:{vi:'Đề mới'}}:q)})});
    await screen.findByText('Câu 1/4');expect(screen.getByText(/Bản nháp Daily Test bị lỗi hoặc đề đã thay đổi/u)).toBeTruthy();
  });
  it('inserts Vietnamese ư at the cursor on question three and preserves it after reload',async()=>{
    const {storage}=readyStorage(),pack=makePack();
    const q={...typed('a3',['ư']),answerInput:{lang:'vi',hint:{vi:'Gõ tiếng Việt'}}};
    const catalog=makeCatalog({...pack,assessments:pack.assessments.map(old=>old.id==='a3'?q:old)});
    const first=renderApp(`${base}/test/t1`,{storage,catalog});await screen.findByText('Câu 1/4');
    for(const answer of ['p','q']){fireEvent.click(screen.getByLabelText(answer));click('Câu tiếp theo');}
    const input=screen.getByRole('textbox')as HTMLInputElement;expect(input.lang).toBe('vi');
    fireEvent.change(input,{target:{value:'ab'}});input.setSelectionRange(0,2);click('Chèn chữ ư');
    expect(input.value).toBe('ư');expect(input.selectionStart).toBe(1);expect(document.activeElement).toBe(input);
    first.unmount();renderApp(`${base}/test/t1`,{storage,catalog});await screen.findByText('Câu 3/4');
    expect((screen.getByRole('textbox')as HTMLInputElement).value).toBe('ư');click('Câu tiếp theo');
    expect(screen.getByText('Câu 4/4')).toBeTruthy();expect(screen.queryByRole('button',{name:'Chèn chữ ư'})).toBeNull();
    fireEvent.change(screen.getByRole('textbox'),{target:{value:'ok'}});click('Nộp bài');await screen.findByText('Kết quả: 4/4 câu đúng (100%)');
  });
  it('keeps a Vietnamese IME composition through parent saves and only submits after composition ends',async()=>{
    const {storage}=readyStorage(),pack=makePack();
    const catalog=makeCatalog({...pack,assessments:pack.assessments.map(q=>q.id==='a1'?{...typed('a1',['ư']),answerInput:{lang:'vi'}}:q)});
    renderApp(`${base}/test/t1`,{storage,catalog});await screen.findByText('Câu 1/4');const input=screen.getByRole('textbox');
    fireEvent.compositionStart(input);fireEvent.change(input,{target:{value:'u'}});fireEvent.change(input,{target:{value:'ư'}});
    fireEvent.submit(input.closest('form')!);expect(screen.getByText('Câu 1/4')).toBeTruthy();expect((input as HTMLInputElement).value).toBe('ư');
    fireEvent.compositionEnd(input,{data:'ư'});click('Câu tiếp theo');expect(screen.getByText('Câu 2/4')).toBeTruthy();
  });
  it('state 2: main quests done, test not taken yet -> offers the test', async () => {
    const { storage } = readyStorage();
    renderApp(base, { storage });
    expect(await screen.findByText('Đã xong nhiệm vụ chính')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Làm Daily Test' }).length).toBeGreaterThanOrEqual(1); // hero + Hệ thống box
  });

  it('state 3: below 85% -> day not complete, review list and retry, no XP', async () => {
    const { storage } = readyStorage();
    const first = renderApp(`${base}/test/t1`, { storage });
    await screen.findByText('Trả lời từng câu một', { exact: false });
    takeTest(2); // 2/4 = 50%
    expect(await screen.findByText('Chưa đạt')).toBeTruthy();
    expect(screen.getByText('Kết quả: 2/4 câu đúng (50%)')).toBeTruthy();
    expect(screen.getByText(/Ngưỡng đạt: 85%/u)).toBeTruthy();
    expect(screen.getByText('Làm lại không cộng thêm XP.')).toBeTruthy();
    const review = within(screen.getByRole('region', { name: 'Xem lại bài làm' }));
    const items = review.getAllByRole('listitem');
    expect(items).toHaveLength(4);
    const [correctChoice, , wrongChoice, wrongTyped] = items.map(item => item.querySelector('details')!);
    expect(correctChoice?.open).toBe(false);
    expect(wrongChoice?.open).toBe(true);
    expect(wrongChoice?.querySelector('summary')?.textContent).toContain('Sai');
    expect(Array.from(wrongChoice!.querySelectorAll('dd'), answer => answer.textContent)).toEqual(['q', 'p']);
    expect(wrongChoice?.textContent).toContain('Giải thích a3');
    expect(wrongTyped?.open).toBe(true);
    expect(Array.from(wrongTyped!.querySelectorAll('dd'), answer => answer.textContent)).toEqual(['no', 'ok']);
    expect(wrongTyped?.textContent).toContain('Giải thích a4');
    click('Làm lại test');
    expect(screen.getByText('Câu 1/4')).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Xem lại bài làm' })).toBeNull();
    first.unmount();
    renderApp(base, { storage });
    expect(await screen.findByText('Đã xong nhiệm vụ chính, còn bước củng cố')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Làm lại Daily Test' }).length).toBeGreaterThanOrEqual(1);
    expect(xp()).toBe(25);
  });

  it('state 4: at or above 85% -> day complete, XP once, retake pays nothing', async () => {
    const { storage } = readyStorage();
    const first = renderApp(`${base}/test/t1`, { storage });
    await screen.findByText('Trả lời từng câu một', { exact: false });
    takeTest(4);
    expect(await screen.findByText('Đạt')).toBeTruthy();
    const review = within(screen.getByRole('region', { name: 'Xem lại bài làm' }));
    expect(review.getAllByText('Đúng', { selector: 'summary span' })).toHaveLength(4);
    expect(screen.getByText('Bạn nhận +20 XP cho lần đạt đầu tiên.')).toBeTruthy();
    click('Làm lại test');
    takeTest(4);
    expect(await screen.findByText('Làm lại không cộng thêm XP.')).toBeTruthy();
    first.unmount();
    renderApp(base, { storage });
    expect(await screen.findByText('Ngày học đã hoàn thành')).toBeTruthy();
    expect(xp()).toBe(45); // 10 + 15 + 20, not 65
  });

  it('does not reveal answers or allow retries inside the test', async () => {
    const { storage } = readyStorage();
    renderApp(`${base}/test/t1`, { storage });
    await screen.findByText('Câu 1/4');
    act(() => { fireEvent.click(screen.getByLabelText('q')); }); // wrong on purpose
    click('Câu tiếp theo');
    expect(screen.getByText('Câu 2/4')).toBeTruthy();
    expect(document.querySelector('.feedback')).toBeNull();
    expect(screen.queryByRole('region', { name: 'Xem lại bài làm' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Thử lại' })).toBeNull();
  });
});
