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
