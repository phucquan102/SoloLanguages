import {act,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import type {ExamSettings} from '@solo/content-schema';
import {createGrader,scoreTest,createMemoryStorage,createProgressStore,emptyProgress,progressReducer} from '@solo/core';
import type {TestScore} from '@solo/core';
import {PracticeExamRunner} from '../src/components/PracticeExamRunner.tsx';
import {SpeechProvider} from '../src/speech/SpeechProvider.tsx';
import {choice,click,makePack,makeCatalog,renderApp,LANG,COURSE} from './fixtures.tsx';
const questions=[choice('a',['right-a','wrong-a'],0),choice('b',['right-b','wrong-b'],0),choice('c',['right-c','wrong-c'],0)];
const exam:ExamSettings={instructions:{vi:'Tự luyện'},sections:[{title:{vi:'Nghe'},durationSeconds:10,questionIds:['a','b']},{title:{vi:'Đọc'},durationSeconds:20,questionIds:['c']}],weights:{a:2,b:4,c:4},passPoints:6};
const grader=createGrader({textTools:{compareAnswer:()=>({correct:false})}});
function play(onSubmitted:Parameters<typeof PracticeExamRunner>[0]['onSubmitted'],online=false){
 return render(<SpeechProvider speech={undefined}><PracticeExamRunner exam={exam} questions={questions} grader={grader} lang="xx" online={online} onSubmitted={onSubmitted} onRetake={()=>{}}/></SpeechProvider>);
}
afterEach(()=>vi.useRealTimers());
function boundary(name:string){click(name);click('Xác nhận kết thúc phần');}
describe('timed practice exam',()=>{
 it('restores original choices through shuffled navigation, hides keys until submission and submits skipped answers',()=>{
  const saved=vi.fn();play(saved);click('Bắt đầu đề luyện');
  fireEvent.click(screen.getByLabelText('right-a'));click('Lưu và tiếp');
  expect(screen.queryByText('Giải thích a')).toBeNull();
  const nav=screen.getByRole('navigation',{name:'Nghe'});
  fireEvent.click(within(nav).getByRole('button',{name:'1'}));
  expect((screen.getByLabelText('right-a') as HTMLInputElement).checked).toBe(true);
  boundary('Chuyển sang phần tiếp theo');
  expect(screen.queryByLabelText('right-a')).toBeNull();
  fireEvent.click(screen.getByLabelText('right-c'));boundary('Nộp bài');
  expect(saved).toHaveBeenCalledTimes(1);
  expect(saved.mock.calls[0]![0]).toMatchObject({points:6,total:3,correct:2,passed:true});
  const scores = screen.getByRole('list', { name: 'Điểm từng kỹ năng' });
  expect(within(scores).getByText('Nghe · 2/6 điểm (1/2 câu đúng)')).toBeTruthy();
  expect(within(scores).getByText('Đọc · 4/4 điểm (1/1 câu đúng)')).toBeTruthy();
  expect(saved.mock.calls[0]![1]).toEqual([{questionId:'a',input:0},{questionId:'b',input:''},{questionId:'c',input:0}]);
  fireEvent.click(screen.getByText('Đáp án và giải thích'));expect(screen.getByText('Giải thích b')).toBeTruthy();
  expect(screen.getByText('Bạn chọn: Bỏ trống')).toBeTruthy();
 });
 it('keeps the listening fallback hidden when audio is unavailable', () => {
  const unavailable = [{
   ...questions[0]!,
   stimulus: { kind: 'audio' as const, text: '안녕하세요', fallback: { prompt: { vi: 'Bản Việt của câu nghe' } } },
  }, ...questions.slice(1)];
  render(<SpeechProvider speech={undefined}><PracticeExamRunner exam={exam} questions={unavailable} grader={grader} lang="ko" online={false} onSubmitted={vi.fn()} onRetake={vi.fn()} /></SpeechProvider>);
  expect((screen.getByRole('button', { name: 'Bắt đầu đề luyện' }) as HTMLButtonElement).disabled).toBe(true);
  expect(screen.queryByText('Bản Việt của câu nghe')).toBeNull();
 });
 it('advances on absolute time after background sleep and submits only once',()=>{
  vi.useFakeTimers();vi.setSystemTime(1000);const saved=vi.fn();play(saved);click('Bắt đầu đề luyện');
  act(()=>{vi.setSystemTime(16000);document.dispatchEvent(new Event('visibilitychange'));});
  expect(screen.getByRole('heading',{name:'Đọc'})).toBeTruthy();expect(screen.getByRole('timer').textContent).toBe('0:15');
  act(()=>{vi.setSystemTime(31000);document.dispatchEvent(new Event('visibilitychange'));});
  expect(saved).toHaveBeenCalledTimes(1);expect(saved.mock.calls[0]![0]).toMatchObject({passed:false,points:0});
  act(()=>vi.advanceTimersByTime(5000));expect(saved).toHaveBeenCalledTimes(1);
 });
 it('waits for backend confirmation before showing the result',async()=>{
  let resolve!:(score:TestScore)=>void;
  const saved=vi.fn(()=>new Promise<TestScore>(r=>{resolve=r;}));
  play(saved,true);click('Bắt đầu đề luyện');boundary('Chuyển sang phần tiếp theo');boundary('Nộp bài');
  expect(screen.queryByText('Chưa đạt')).toBeNull();
  await act(async()=>resolve(scoreTest([],undefined,exam)));
  expect(screen.getByText('Chưa đạt')).toBeTruthy();expect(saved).toHaveBeenCalledTimes(1);
 });
 it('does not claim success or replay a mutation after a save failure',async()=>{
  const saved=vi.fn().mockRejectedValue(new Error('offline'));
  play(saved,true);click('Bắt đầu đề luyện');boundary('Chuyển sang phần tiếp theo');boundary('Nộp bài');
  await act(async()=>{});expect(screen.queryByText('Chưa đạt')).toBeNull();
  expect(screen.queryByRole('button',{name:'Thử lưu lại kết quả'})).toBeNull();
  expect(saved).toHaveBeenCalledTimes(1);
 });
 it('requires explicit confirmation before locking a section',()=>{
  play(vi.fn());click('Bắt đầu đề luyện');click('Chuyển sang phần tiếp theo');
  click('Tiếp tục làm phần này');expect(screen.getByRole('heading',{name:'Nghe'})).toBeTruthy();
  expect(screen.getByLabelText('right-a')).toBeTruthy();
 });
 it('starts the next section at its full duration when it is opened between timer ticks', () => {
  vi.useFakeTimers();
  vi.setSystemTime(1000);
  play(vi.fn());
  click('Bắt đầu đề luyện');
  vi.setSystemTime(1500);
  boundary('Chuyển sang phần tiếp theo');
  expect(screen.getByRole('timer').textContent).toBe('0:20');
 });
});

it('shows persisted weighted scores in history and the day banner after reopening',async()=>{
 const initial=makePack(),baseTest=initial.tests![0]!;
 const settings={...exam,sections:[{title:{vi:'Nghe'},durationSeconds:10,questionIds:['a1','a2']},{title:{vi:'Đọc'},durationSeconds:20,questionIds:['a3']}],weights:{a1:2,a2:4,a3:4}};
 const pack={...initial,tests:[{...baseTest,passRatio:0.6,questionIds:['a1','a2','a3'],exam:settings}]};
 const storage=createMemoryStorage(),store=createProgressStore(storage),scope={language:LANG,course:COURSE};
 let progress=emptyProgress();
 for(const id of ['l1','l2'])progress=progressReducer(progress,{type:'lesson-completed',lessonId:id,quest:{id:id==='l1'?'m1':'m2',lessonIds:[id],xp:10},at:'2026-01-05'});
 progress=progressReducer(progress,{type:'test-submitted',testId:'t1',correct:2,total:3,passed:true,wrongQuestionIds:['a2'],at:'2026-01-05',examScore:{points:6,maxPoints:10,requiredPoints:6}});
 store.saveProgress(scope,progress);
 const catalog=makeCatalog(pack),base=`/learn/${LANG}/${COURSE}`;
 const first=renderApp(`${base}/tests`,{storage,catalog});
 expect(await screen.findByText('Tốt nhất: 6/10 điểm · 1 lần làm')).toBeTruthy();first.unmount();
 renderApp(base,{storage,catalog});
 expect(await screen.findByText('Lần gần nhất: 6/10 điểm · mốc ôn 6 điểm.')).toBeTruthy();
});

it('keeps self-review writing separate from timed points and restores the lesson draft after reopening', async () => {
  const initial = makePack();
  const task = {
    prompt: { vi: 'Viết báo cáo từ biểu đồ.' }, minLength: 5, maxLength: 20,
    model: '다섯 명이 왔다.', checklist: [{ vi: 'Ghi đúng số người.' }],
  };
  const test = initial.tests![0]!;
  const questionIds = ['a1', 'a2', 'a3'];
  const settings = {
    ...exam, sections: [
      { title: { vi: 'Nghe' }, durationSeconds: 600, questionIds: ['a1', 'a2'] },
      { title: { vi: 'Đọc' }, durationSeconds: 600, questionIds: ['a3'] },
    ], weights: { a1: 2, a2: 4, a3: 4 },
  };
  const pack = {
    ...initial, tests: [{ ...test, questionIds, passRatio: 0.6, exam: settings }],
    lessons: initial.lessons.map(item => item.id === 'l1' ? {
      ...item, titles: { vi: 'Viết báo cáo' }, guide: { purpose: { vi: 'Mô tả biểu đồ.' }, writing: task },
    } : item),
  };
  const scope = { language: LANG, course: COURSE };
  const storage = createMemoryStorage();
  const store = createProgressStore(storage);
  let progress = emptyProgress();
  for (const id of ['l1', 'l2']) {
    progress = progressReducer(progress, {
      type: 'lesson-completed', lessonId: id, quest: { id: id === 'l1' ? 'm1' : 'm2', lessonIds: [id], xp: 10 }, at: '2026-01-05',
    });
  }
  store.saveProgress(scope, progress);
  const catalog = makeCatalog(pack);
  const path = `/learn/${LANG}/${COURSE}/test/t1`;
  const first = renderApp(path, { storage, catalog });
  const review = () => within(screen.getByRole('region', { name: 'Phần Viết tự rà' }));
  await screen.findByRole('button', { name: 'Bắt đầu đề luyện' });
  fireEvent.click(review().getByText('Viết báo cáo', { selector: 'summary' }));
  fireEvent.change(review().getByRole('textbox'), { target: { value: '참가자가 다섯 명이다.' } });
  click('Bắt đầu đề luyện');
  expect(screen.queryByRole('region', { name: 'Phần Viết tự rà' })).toBeNull();
  fireEvent.click(screen.getByLabelText('p'));
  boundary('Chuyển sang phần tiếp theo');
  fireEvent.click(screen.getByLabelText('p'));
  boundary('Nộp bài');
  const scores = within(screen.getByRole('list', { name: 'Điểm từng kỹ năng' }));
  expect(scores.getByText('Nghe · 2/6 điểm (1/2 câu đúng)')).toBeTruthy();
  expect(scores.getByText('Đọc · 4/4 điểm (1/1 câu đúng)')).toBeTruthy();
  fireEvent.click(review().getByText('Viết báo cáo', { selector: 'summary' }));
  expect((review().getByRole('textbox') as HTMLTextAreaElement).value).toBe('참가자가 다섯 명이다.');
  fireEvent.click(review().getByText('Xem bài mẫu và tiêu chí tự rà'));
  expect(review().getByText(task.model)).toBeTruthy();
  first.unmount();
  renderApp(path, { storage, catalog });
  await screen.findByRole('button', { name: 'Bắt đầu đề luyện' });
  fireEvent.click(review().getByText('Viết báo cáo', { selector: 'summary' }));
  expect((review().getByRole('textbox') as HTMLTextAreaElement).value).toBe('참가자가 다섯 명이다.');
});
