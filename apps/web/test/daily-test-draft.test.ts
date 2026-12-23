import {describe,expect,it} from 'vitest';
import {createGrader,createMemoryStorage} from '@solo/core';
import {continueDailyTest,createDailyTestDraftStore,dailyTestDraftKey,dailyTestWithInput,newDailyTestRun,submitDailyTestInput} from '../src/daily-test/draft.ts';
import {choice,typed} from './fixtures.tsx';

const questions=[choice('first',['right','wrong'],0),typed('second',['hello'])];
const grader=createGrader({textTools:{compareAnswer:(input,accepted)=>({correct:accepted.includes(input)})}});
const scope={accountId:null,language:'xx',course:'c1',testId:'daily'};
describe('Daily Test draft',()=>{
  it('separates local accounts, signed-in accounts, courses, languages and tests',()=>{
    const key=dailyTestDraftKey(scope);
    for(const change of [{accountId:'local'},{accountId:'A'},{language:'yy'},{course:'c2'},{testId:'other'}])expect(dailyTestDraftKey({...scope,...change})).not.toBe(key);
    expect(dailyTestDraftKey({...scope,accountId:'A'})).not.toBe(dailyTestDraftKey({...scope,accountId:'B'}));
  });
  it('recovers question two from submitted input, keeping unfinished text and shuffle seed',()=>{
    const storage=createMemoryStorage(),store=createDailyTestDraftStore(storage,'draft',0.85,questions,grader);
    const run=dailyTestWithInput(submitDailyTestInput(newDailyTestRun(questions,'stable'),1,questions,grader)!,'hel',questions)!;
    expect(store.save(run)).toBe(true);
    expect(store.load().run).toMatchObject({seed:'stable',input:'hel',session:{index:1,finished:false,answers:[{questionId:'first',correct:false}]},answers:[{questionId:'first',input:1}]});
    const raw=JSON.parse(storage.getItem('draft')!);raw.index=0;raw.correct=true;storage.setItem('draft',JSON.stringify(raw));
    expect(store.load().run?.session.index).toBe(1);expect(store.load().run?.session.answers[0]?.correct).toBe(false);
  });
  it('keeps feedback pending without recording the same answer twice',()=>{
    const custom=createGrader({grade:()=>({correct:true,feedback:{kind:'nudge',message:{vi:'Gợi ý'}}}),textTools:{compareAnswer:()=>({correct:false})}});
    const store=createDailyTestDraftStore(createMemoryStorage(),'draft',0.85,questions,custom);
    store.save(submitDailyTestInput(newDailyTestRun(questions,'seed'),0,questions,custom)!);
    const restored=store.load().run!;
    expect(restored.session.index).toBe(0);expect(restored.pending?.feedback?.kind).toBe('nudge');
    expect(submitDailyTestInput(restored,0,questions,custom)).toBeUndefined();
    const next=continueDailyTest(restored,questions)!;expect(next.session.index).toBe(1);expect(next.answers).toHaveLength(1);
  });
  it('rejects mismatched content, broken answer order, bad inputs and corrupt data',()=>{
    const storage=createMemoryStorage(),store=createDailyTestDraftStore(storage,'draft',0.85,questions,grader);
    store.save(newDailyTestRun(questions,'seed'));const raw=JSON.parse(storage.getItem('draft')!);
    for(const change of [{answers:[{questionId:'second',input:'hello'}]},{answers:[{questionId:'first',input:20}]},{input:'wrong kind'},{held:true},{delivery:'pending'}]){
      storage.setItem('draft',JSON.stringify({...raw,...change}));expect(store.load().status).toBe('invalid');
    }
    storage.setItem('draft',JSON.stringify(raw));expect(createDailyTestDraftStore(storage,'draft',0.5,questions,grader).load().status).toBe('invalid');
    expect(createDailyTestDraftStore(storage,'draft',0.85,[typed('changed',['x'])],grader).load().status).toBe('invalid');
    for(const invalid of ['broken','x'.repeat(1_000_001)]){storage.setItem('draft',invalid);expect(store.load().status).toBe('invalid');}
  });
  it('preserves pending submission and protects a newer attempt from a late clear',()=>{
    const storage=createMemoryStorage(),store=createDailyTestDraftStore(storage,'draft',0.85,questions,grader);
    let run=submitDailyTestInput(newDailyTestRun(questions,'old'),0,questions,grader)!;
    run=submitDailyTestInput(run,'hello',questions,grader)!;store.save(run);
    expect(store.load().run).toMatchObject({delivery:'pending',session:{finished:true}});
    store.save(newDailyTestRun(questions,'new'));expect(store.clear('old')).toBe(false);expect(store.load().run?.seed).toBe('new');
    expect(store.clear('new')).toBe(true);expect(store.load().status).toBe('missing');
  });
  it('reports inaccessible storage and regrades answers with the current grader',()=>{
    const blocked=createDailyTestDraftStore(undefined,'draft',0.85,questions,grader);
    expect(blocked.load().status).toBe('unavailable');expect(blocked.save(newDailyTestRun(questions,'seed'))).toBe(false);
    const storage=createMemoryStorage(),store=createDailyTestDraftStore(storage,'draft',0.85,questions,grader);
    store.save(submitDailyTestInput(newDailyTestRun(questions,'seed'),0,questions,grader)!);
    const rejecting=createGrader({grade:()=>({correct:false}),textTools:{compareAnswer:()=>({correct:false})}});
    expect(createDailyTestDraftStore(storage,'draft',0.85,questions,rejecting).load().run?.session.answers[0]?.correct).toBe(false);
  });
});

it('resumes an unchanged Daily Test prefix when listening is appended', () => {
  const storage = createMemoryStorage();
  const old = createDailyTestDraftStore(storage, 'draft', 0.85, questions, grader);
  const run = submitDailyTestInput(newDailyTestRun(questions, 'seed'), 0, questions, grader)!;
  old.save(dailyTestWithInput(run, 'hel', questions)!);
  const extra = choice('ko:assessment:daily-listen-h1-day1', ['a', 'b'], 0);
  const updated = [...questions, extra];
  const restored = createDailyTestDraftStore(storage, 'draft', 0.85, updated, grader).load().run!;
  expect(restored).toMatchObject({ input: 'hel', session: { index: 1, finished: false } });
  expect(submitDailyTestInput(restored, 'hello', updated, grader)?.session).toMatchObject({ index: 2, finished: false });
  expect(createDailyTestDraftStore(storage, 'draft', 0.85, [questions[1]!, questions[0]!, extra], grader).load().status).toBe('invalid');
});
