import {act,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {createGrader,createMemoryStorage,createProgressStore,emptyProgress,progressReducer,scoreTest} from '@solo/core';
import {PracticeExamRunner} from '../src/components/PracticeExamRunner.tsx';
import {SpeechProvider} from '../src/speech/SpeechProvider.tsx';
import {createExamDraftStore,examDraftKey} from '../src/exam/draft.ts';
import {choice,typed,click,makePack,makeCatalog,renderApp,LANG,COURSE} from './fixtures.tsx';
const questions=[choice('a',['right-a','wrong-a'],0),choice('b',['right-b','wrong-b'],0),choice('c',['right-c','wrong-c'],0)];
const exam={instructions:{vi:'Practice'},sections:[{title:{vi:'Nghe'},durationSeconds:10,questionIds:['a','b']},{title:{vi:'Đọc'},durationSeconds:20,questionIds:['c']}],weights:{a:2,b:4,c:4},passPoints:6};
const grader=createGrader({textTools:{compareAnswer:()=>({correct:false})}});
const store=()=>createExamDraftStore(createMemoryStorage(),'draft',exam,questions);
function play(draftStore:ReturnType<typeof store>,onSubmitted:Parameters<typeof PracticeExamRunner>[0]['onSubmitted']=vi.fn(),online=false){
 return render(<SpeechProvider speech={undefined}><PracticeExamRunner exam={exam} questions={questions} grader={grader} lang="xx" online={online} draftStore={draftStore} onSubmitted={onSubmitted} onRetake={()=>{}}/></SpeechProvider>);
}
function boundary(name:string){click(name);click('Xác nhận kết thúc phần');}
afterEach(()=>vi.useRealTimers());
describe('exam recovery after reload',()=>{
 it('writes a selection immediately, preserving answer order and remaining time without requiring save-next',()=>{
  vi.useFakeTimers();vi.setSystemTime(1000);const drafts=store();const first=play(drafts);click('Bắt đầu đề luyện');
  fireEvent.click(screen.getByLabelText('right-a'));
  const labels=screen.getAllByRole('radio').map(r=>r.getAttribute('aria-label'));
  expect(drafts.load(1000).draft?.session.inputs.a).toBe(0);first.unmount();
  vi.setSystemTime(4000);play(drafts);
  expect((screen.getByLabelText('right-a')as HTMLInputElement).checked).toBe(true);
  expect(screen.getAllByRole('radio').map(r=>r.getAttribute('aria-label'))).toEqual(labels);
  expect(screen.getByRole('timer').textContent).toBe('0:07');
 });
 it('restores a typed draft before the learner submits the question',()=>{
  const custom=[typed('a',['안녕하세요']),questions[1]!,questions[2]!];
  const drafts=createExamDraftStore(createMemoryStorage(),'typed',exam,custom);
  const mount=()=>render(<SpeechProvider speech={undefined}><PracticeExamRunner exam={exam} questions={custom} grader={grader} lang="ko" online={false} draftStore={drafts} onSubmitted={()=>{}} onRetake={()=>{}}/></SpeechProvider>);
  const first=mount();click('Bắt đầu đề luyện');fireEvent.change(screen.getByRole('textbox'),{target:{value:'안녕하세요'}});first.unmount();mount();
  expect((screen.getByRole('textbox')as HTMLInputElement).value).toBe('안녕하세요');
 });
 it('keeps an early section boundary locked on reopening without resetting its clock',()=>{
  vi.useFakeTimers();vi.setSystemTime(1000);const drafts=store(),first=play(drafts);click('Bắt đầu đề luyện');
  vi.setSystemTime(3000);boundary('Chuyển sang phần tiếp theo');first.unmount();
  vi.setSystemTime(8000);play(drafts);
  expect(screen.getByRole('heading',{name:'Đọc'})).toBeTruthy();expect(screen.queryByLabelText('right-a')).toBeNull();
  expect(screen.getByRole('timer').textContent).toBe('0:15');
 });
 it('auto-finishes an expired active draft once and clears it after saving',()=>{
  vi.useFakeTimers();vi.setSystemTime(1000);const drafts=store(),saved=vi.fn(),first=play(drafts,saved);click('Bắt đầu đề luyện');
  fireEvent.click(screen.getByLabelText('right-a'));first.unmount();
  vi.setSystemTime(32000);const second=play(drafts,saved);
  expect(saved).toHaveBeenCalledTimes(1);expect(saved.mock.calls[0]![0]).toMatchObject({points:2,correct:1});
  expect(drafts.load(32000).status).toBe('missing');second.unmount();play(drafts,saved);
  expect(screen.getByRole('button',{name:'Bắt đầu đề luyện'})).toBeTruthy();expect(saved).toHaveBeenCalledTimes(1);
 });
 it('does not replay a pending online submission after reload and keeps answers available',()=>{
  const drafts=store(),saved=vi.fn(()=>new Promise<ReturnType<typeof scoreTest>>(()=>{}));const first=play(drafts,saved,true);
  click('Bắt đầu đề luyện');fireEvent.click(screen.getByLabelText('right-a'));boundary('Chuyển sang phần tiếp theo');boundary('Nộp bài');
  expect(drafts.load(Date.now()).draft?.delivery).toBe('pending');first.unmount();play(drafts,saved,true);
  expect(saved).toHaveBeenCalledTimes(1);expect(screen.queryByText('Chưa đạt')).toBeNull();
  expect(screen.getByText(/Chưa xác nhận được lần nộp trước/u)).toBeTruthy();fireEvent.click(screen.getByText('Đáp án và giải thích'));
  expect(screen.getByText('Bạn chọn: right-a')).toBeTruthy();
  click('Bỏ nháp và làm lượt mới');click('Giữ lại bản nháp');expect(drafts.load(Date.now()).status).toBe('ok');
  click('Bỏ nháp và làm lượt mới');click('Xác nhận bỏ nháp');expect(screen.getByRole('button',{name:'Bắt đầu đề luyện'})).toBeTruthy();
  expect(saved).toHaveBeenCalledTimes(1);
 });
 it('blocks submission if its pending marker cannot be saved, with an honest warning',()=>{
  const drafts={load:()=>({draft:undefined,status:'unavailable' as const}),save:()=>false,clear:()=>false},saved=vi.fn();
  play(drafts,saved,true);click('Bắt đầu đề luyện');boundary('Chuyển sang phần tiếp theo');boundary('Nộp bài');
  expect(saved).not.toHaveBeenCalled();expect(screen.getByText(/Chưa gửi bài vì không lưu được trạng thái nộp an toàn/u)).toBeTruthy();
 });
});

it('wires recovery into the real TestPage on a new app mount',async()=>{
 const initial=makePack(),baseTest=initial.tests![0]!,base=`/learn/${LANG}/${COURSE}`;
 const settings={...exam,sections:[{title:{vi:'Nghe'},durationSeconds:2400,questionIds:['a1','a2']},{title:{vi:'Đọc'},durationSeconds:3600,questionIds:['a3']}],weights:{a1:2,a2:4,a3:4}};
 const pack={...initial,tests:[{...baseTest,questionIds:['a1','a2','a3'],passRatio:0.6,exam:settings}]};
 const storage=createMemoryStorage(),progressStore=createProgressStore(storage);
 let progress=emptyProgress();for(const id of ['l1','l2'])progress=progressReducer(progress,{type:'lesson-completed',lessonId:id,quest:{id:id==='l1'?'m1':'m2',lessonIds:[id],xp:10},at:'2026-01-05'});
 progressStore.saveProgress({language:LANG,course:COURSE},progress);
 const key=examDraftKey({accountId:null,language:LANG,course:COURSE,testId:'t1'});sessionStorage.removeItem(key);
 try{
  const catalog=makeCatalog(pack),first=renderApp(`${base}/test/t1`,{storage,catalog});
  await screen.findByRole('button',{name:'Bắt đầu đề luyện'});click('Bắt đầu đề luyện');fireEvent.click(screen.getByLabelText('p'));first.unmount();
  renderApp(`${base}/test/t1`,{storage,catalog});
  expect(await screen.findByText(/Đã khôi phục bài đang làm/u)).toBeTruthy();expect((screen.getByLabelText('p')as HTMLInputElement).checked).toBe(true);
 }finally{sessionStorage.removeItem(key);}
});

it('opens a mock while the curriculum test is locked, keeps the local result, and awards no course progress', async () => {
 const initial = makePack(), test = initial.tests![0]!, base = `/learn/${LANG}/${COURSE}`;
 const settings = { ...exam, title: { vi: 'Đề luyện mẫu' }, sections: [
  { title: { vi: 'Nghe' }, durationSeconds: 60, questionIds: ['a1', 'a2'] },
  { title: { vi: 'Đọc' }, durationSeconds: 60, questionIds: ['a3'] },
 ], weights: { a1: 2, a2: 4, a3: 4 } };
 const catalog = makeCatalog({ ...initial, tests: [{ ...test, questionIds: ['a1', 'a2', 'a3'], exam: settings }] });
 const storage = createMemoryStorage(), scope = { accountId: null, language: LANG, course: COURSE };
 const key = examDraftKey({ ...scope, testId: 'mock/t1' });
 sessionStorage.removeItem(key);
 try {
  const view = renderApp(`${base}/tests`, { catalog, storage });
  fireEvent.click(await screen.findByRole('link', { name: 'Mở đề thi thử: Đề luyện mẫu' }));
  await screen.findByRole('button', { name: 'Bắt đầu đề luyện' });
  click('Bắt đầu đề luyện');
  expect(screen.queryByText('Đáp án và giải thích')).toBeNull();
  fireEvent.click(screen.getByLabelText('p'));
  boundary('Chuyển sang phần tiếp theo');
  boundary('Nộp bài');
  expect(screen.getByText(/Bỏ trống 2 câu/u)).toBeTruthy();
  expect(createProgressStore(storage).loadProgress(scope).value.tests).toEqual({});
  view.unmount();
  renderApp(`${base}/mock-exam/t1`, { catalog, storage });
  await screen.findByText('Chưa đạt mốc luyện của đề');
  fireEvent.click(screen.getByText('Đáp án và giải thích'));
  fireEvent.click(screen.getByLabelText('Chỉ xem câu sai và bỏ trống'));
  expect(screen.getAllByText(/Bạn chọn:/u)).toHaveLength(2);
 } finally { sessionStorage.removeItem(key); }
});

it('keeps writing solutions hidden until submission, then preserves rubric scores across reload', () => {
 const written = { ...typed('w', ['모범 답안입니다.']), passage: '자료를 읽으십시오.', explanations: { vi: 'Chấm theo nội dung và lập luận.' } };
 const items = [questions[0]!, written, questions[2]!];
 const settings = { ...exam, sections: [
  { title: { vi: 'Nghe' }, durationSeconds: 3600, questionIds: ['a'] },
  { title: { vi: 'Viết' }, durationSeconds: 3000, questionIds: ['w'] },
  { title: { vi: 'Đọc' }, durationSeconds: 4200, questionIds: ['c'] },
 ], weights: { a: 100, w: 100, c: 100 }, selfScoredWriting: ['w'] };
 const drafts = createExamDraftStore(createMemoryStorage(), 'writing-mock', settings, items);
 const submit = vi.fn();
 const mount = () => render(<SpeechProvider speech={undefined}><PracticeExamRunner exam={settings} questions={items}
  grader={grader} lang="ko" online={false} practiceOnly draftStore={drafts} onSubmitted={submit} onRetake={() => {}} /></SpeechProvider>);
 let view = mount();
 click('Bắt đầu đề luyện');
 fireEvent.click(screen.getByLabelText('right-a'));
 boundary('Chuyển sang phần tiếp theo');
 expect(screen.getByRole('timer').textContent).toBe('50:00');
 fireEvent.change(screen.getByRole('textbox'), { target: { value: '제가 쓴 글입니다.\n둘째 문장입니다.' } });
 view.unmount(); view = mount();
 expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('제가 쓴 글입니다.\n둘째 문장입니다.');
 expect(screen.queryByText('모범 답안입니다.')).toBeNull();
 boundary('Chuyển sang phần tiếp theo');
 boundary('Nộp bài');
 expect(submit).not.toHaveBeenCalled();
 expect(screen.getByText('Nghe và Đọc: 100/200 điểm')).toBeTruthy();
 expect(screen.getByText('모범 답안입니다.')).toBeTruthy();
 fireEvent.change(screen.getByLabelText('Tự chấm câu 51 (0–100 điểm)'), { target: { value: '60' } });
 expect(screen.getByText('Viết tự chấm: 60/100 · Tổng tham khảo: 160/300')).toBeTruthy();
 view.unmount(); mount();
 expect(screen.getByText('Viết tự chấm: 60/100 · Tổng tham khảo: 160/300')).toBeTruthy();
});

it('asks for a writing grade only on request, shows a correction and restores it with the score', async () => {
 const written = { ...typed('w', ['답안 예시']), explanations: { vi: 'Tiêu chí câu 51' } };
 const items = [questions[0]!, written, questions[2]!];
 const settings = { ...exam, sections: [
  { title: { vi: 'Nghe' }, durationSeconds: 3600, questionIds: ['a'] },
  { title: { vi: 'Viết' }, durationSeconds: 3000, questionIds: ['w'] },
  { title: { vi: 'Đọc' }, durationSeconds: 4200, questionIds: ['c'] },
 ], weights: { a: 100, w: 10, c: 100 }, selfScoredWriting: ['w'] };
 const drafts = createExamDraftStore(createMemoryStorage(), 'writing-review', settings, items);
 const answer = '연락하세요.';
 const gradeWriting = vi.fn().mockRejectedValueOnce(Object.assign(new Error(), { code: 'writing_disabled' })).mockResolvedValue({
  criteria: [{ points: 0, reason: 'Thiếu chỗ trống đầu.' }, { points: 3, reason: 'Văn phong cần trang trọng hơn.' }],
  corrections: [{ quote: answer, issue: 'Lời đề nghị còn trực tiếp.', suggestion: '연락해 주시기 바랍니다.' }],
  nextStep: 'Luyện lời đề nghị trang trọng.',
 });
 const mount = () => render(<SpeechProvider speech={undefined}><PracticeExamRunner exam={settings} questions={items}
  grader={grader} lang="ko" online={false} practiceOnly draftStore={drafts} gradeWriting={gradeWriting}
  onSubmitted={() => {}} onRetake={() => {}} /></SpeechProvider>);
 drafts.save({ seed: 'writing-feedback', delivery: 'idle', session: {
  phase: 'finished', section: 2, index: 0, deadline: 1, inputs: { a: 0, w: answer, c: 0 },
 } });
 const view = mount();
 expect(gradeWriting).not.toHaveBeenCalled();
 fireEvent.click(screen.getByText(/Tiêu chí câu|· 10 điểm/u, { selector: 'summary' }));
 click('Chấm câu này');
 expect(await screen.findByText(/Server chưa bật dịch vụ chấm/u)).toBeTruthy();
 click('Chấm câu này');
 expect(await screen.findByText('Điểm chấm tự động: 3/10')).toBeTruthy();
 expect(screen.getByText('Gợi ý sửa: 연락해 주시기 바랍니다.')).toBeTruthy();
 expect(gradeWriting.mock.calls[1]?.[0]).toEqual({ questionNumber: 51, answer });
 expect(screen.getByText('Viết tham khảo: 3/10 · Tổng tham khảo: 203/210')).toBeTruthy();
 view.unmount();
 mount();
 expect(screen.getByText('Viết tham khảo: 3/10 · Tổng tham khảo: 203/210')).toBeTruthy();
 expect(gradeWriting).toHaveBeenCalledTimes(2);
});
