import {describe,expect,it} from 'vitest';
import {createGrader,createMemoryStorage} from '@solo/core';
import type {KeyValueStorage} from '@solo/core';
import {advanceLessonRun,createLessonDraftStore,lessonDraftKey,lessonRunWithInput,newLessonRun} from '../src/lesson/draft.ts';
import {choice,lesson,typed} from './fixtures.tsx';
import { lessons as hangulLessons } from '../../../languages/ko/src/content/hangul/h1.ts';

const grader=createGrader({textTools:{compareAnswer:(input,accepted)=>({correct:accepted.includes(input)})}});
const content=lesson('resume',[{kind:'text',text:'Learn'}],[choice('q1',['a','b','c'],1),typed('q2',['hello'])]);
const key='draft';
const scope={accountId:null,language:'xx',course:'c1',questId:'quest',lessonId:content.id};

describe('lesson draft recovery',()=>{
  it('isolates local mode, accounts, languages, courses, quests and lessons',()=>{
    const base=lessonDraftKey(scope);
    for(const change of [{accountId:'local'},{accountId:'A'},{language:'yy'},{course:'c2'},{questId:'other'},{lessonId:'other'}])expect(lessonDraftKey({...scope,...change})).not.toBe(base);
    expect(lessonDraftKey({...scope,accountId:'A'})).not.toBe(lessonDraftKey({...scope,accountId:'B'}));
  });
  it('reconstructs question, mistakes, wrong IDs, answers, unfinished input and shuffle seed',()=>{
    const storage=createMemoryStorage(),store=createLessonDraftStore(storage,key,content,grader);
    let run=newLessonRun(content,'stable-seed');
    for(const event of [{type:'start-practice'},{type:'submit',input:0},{type:'retry'},{type:'submit',input:1},{type:'next'}] as const)run=advanceLessonRun(run,event,content,grader)!;
    run=lessonRunWithInput(run,'hel',content)!;
    expect(store.save({...run,scrollY:123})).toBe(true);
    const loaded=createLessonDraftStore(storage,key,content,grader).load();
    expect(loaded.status).toBe('ok');
    expect(loaded.run?.session).toMatchObject({phase:'practice',index:1,status:'answering',mistakes:1,wrongIds:['q1'],seed:'stable-seed'});
    expect(loaded.run?.answers).toEqual({q1:1});
    expect(loaded.run?.input).toBe('hel');
    expect(loaded.run?.scrollY).toBe(123);
  });
  it('restores locked feedback by regrading instead of trusting saved status',()=>{
    const storage=createMemoryStorage(),store=createLessonDraftStore(storage,key,content,grader);
    let run=advanceLessonRun(newLessonRun(content,'seed'),{type:'start-practice'},content,grader)!;
    run=advanceLessonRun(run,{type:'submit',input:0},content,grader)!;store.save(run);
    const raw=JSON.parse(storage.getItem(key)!) as Record<string,unknown>;
    raw.session={phase:'done',index:99,status:'correct',mistakes:0};storage.setItem(key,JSON.stringify(raw));
    expect(store.load().run?.session).toMatchObject({phase:'practice',index:0,status:'wrong',mistakes:1});
  });
  it('preserves the Day 1 draft saved before illustrations were added', () => {
    const updated = hangulLessons[0]!;
    const previous = { ...updated, blocks: updated.blocks.filter((block) => block.kind !== 'visual') };
    const storage = createMemoryStorage();
    let run = advanceLessonRun(newLessonRun(previous, 'before-visuals'), { type: 'start-practice' }, previous, grader)!;
    run = advanceLessonRun(run, { type: 'submit', input: 1 }, previous, grader)!;
    run = advanceLessonRun(run, { type: 'next' }, previous, grader)!;
    createLessonDraftStore(storage, key, previous, grader).save(run);
    const resumed = createLessonDraftStore(storage, key, updated, grader).load();
    expect(resumed.status).toBe('ok');
    expect(resumed.run?.session).toMatchObject({ phase: 'practice', index: 1, seed: 'before-visuals' });
  });
  it('rejects invalid event order, malformed inputs and changed content',()=>{
    const storage=createMemoryStorage(),store=createLessonDraftStore(storage,key,content,grader);
    store.save(newLessonRun(content,'seed'));const raw=JSON.parse(storage.getItem(key)!) as Record<string,unknown>;
    for(const events of [[{type:'next'}],[{type:'start-practice'},{type:'submit',input:99}],[{type:'start-practice'},{type:'submit',input:'wrong-type'}],[{type:'skip'}]]){
      storage.setItem(key,JSON.stringify({...raw,events}));expect(store.load().status).toBe('invalid');
    }
    storage.setItem(key,JSON.stringify(raw));
    const revised={...content,questions:[typed('new',['answer'])]};
    expect(createLessonDraftStore(storage,key,revised,grader).load().status).toBe('invalid');
  });
  it('does not replay a formerly correct answer as correct if the grader has changed',()=>{
    const storage=createMemoryStorage(),store=createLessonDraftStore(storage,key,content,grader);
    let run=newLessonRun(content,'seed');for(const event of [{type:'start-practice'},{type:'submit',input:1},{type:'next'},{type:'submit',input:'hello'}] as const)run=advanceLessonRun(run,event,content,grader)!;
    store.save(run);
    const rejecting=createGrader({textTools:{compareAnswer:()=>({correct:false})}});
    expect(createLessonDraftStore(storage,key,content,rejecting).load().run?.session.status).toBe('wrong');
  });
  it('handles blocked storage and corrupt or oversized data without crashing',()=>{
    const blocked:KeyValueStorage={getItem(){throw new Error('blocked');},setItem(){throw new Error('full');},removeItem(){throw new Error('blocked');}};
    const unavailable=createLessonDraftStore(blocked,key,content,grader);
    expect(unavailable.load().status).toBe('unavailable');expect(unavailable.save(newLessonRun(content,'seed'))).toBe(false);
    const storage=createMemoryStorage(),store=createLessonDraftStore(storage,key,content,grader);
    for(const raw of ['not json','x'.repeat(1_000_001)]){storage.setItem(key,raw);expect(store.load().status).toBe('invalid');}
  });
  it('clears finished runs and does not clear a different run saved under the same key',()=>{
    const storage=createMemoryStorage(),store=createLessonDraftStore(storage,key,content,grader);
    store.save(newLessonRun(content,'new-run'));expect(store.clear('older-run')).toBe(false);expect(store.load().run?.session.seed).toBe('new-run');
    let run=newLessonRun(content,'new-run');
    for(const event of [{type:'start-practice'},{type:'submit',input:1},{type:'next'},{type:'submit',input:'hello'},{type:'next'}] as const)run=advanceLessonRun(run,event,content,grader)!;
    expect(store.save(run)).toBe(true);expect(store.load().status).toBe('missing');
  });
});
