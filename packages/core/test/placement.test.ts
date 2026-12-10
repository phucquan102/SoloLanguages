import {describe,expect,it} from 'vitest';
import {buildCourseIndex,computeCourseState,emptyProgress,evaluatePlacement,progressReducer,quickPlacement,sanitizeProgress} from '../src/index.ts';
import type {Grader} from '../src/index.ts';
import {choice,makePack} from './fixtures.ts';

const original=buildCourseIndex(makePack(),'c1');
const index={...original,days:[...original.days,{...original.days[1]!,id:'d3'},{...original.days[1]!,id:'d4'}],questions:new Map(Array.from({length:12},(_,i)=>{const q=choice(`p${i}`,0);return [q.id,q];}))};
const source={course:'c1',testId:'screen-v1',checkpoints:[0,1,2].map(i=>({id:`b${i}`,labels:{vi:`Nhóm ${i}`},questionIds:Array.from({length:4},(_,n)=>`p${i*4+n}`),targetDayId:`d${i+2}`,minimumCorrect:3}))};
const plan=quickPlacement(index,source)!;
const grader=((q,input)=>q.kind==='choice'&&input===q.correctIndex) as Grader;
const answers=(values:readonly number[])=>values.map((input,i)=>({questionId:`p${i}`,input}));
describe('quick course routing',()=>{
 it('stops after the first failed band instead of forcing all questions',()=>{
  expect(evaluatePlacement(index,plan,answers([0,1,1,1000]),grader)).toMatchObject({complete:true,recommendedDayId:'d1',bands:[{correct:1,total:4}]});
  expect(evaluatePlacement(index,plan,answers([0,0,0,0,1,1,1,1]),grader)).toMatchObject({complete:true,recommendedDayId:'d2',bands:[{correct:4},{correct:0}]});
 });
 it('advances only when each checkpoint passes, including the threshold boundary',()=>{
  const result=evaluatePlacement(index,plan,answers([0,0,0,1,0,0,0,1,0,0,0,1]),grader);
  expect(result).toMatchObject({complete:true,recommendedDayId:'d4'});
  expect(result.bands.map(b=>b.correct)).toEqual([3,3,3]);
  expect(evaluatePlacement(index,plan,answers([0,0]),grader)).toMatchObject({complete:false,nextQuestionId:'p2'});
 });
 it('rejects reordered, duplicated, extra and post-failure answers',()=>{
  for(const supplied of [[{questionId:'p1',input:0}],[{questionId:'p0',input:0},{questionId:'p0',input:0}],answers([1,1,1,1,0]),answers(Array(13).fill(0))])expect(()=>evaluatePlacement(index,plan,supplied,grader)).toThrow();
 });
 it('hides invalid plans instead of offering unavailable starts or unbounded screens',()=>{
  expect(plan).toBeDefined();
  expect(quickPlacement(index,{...source,course:'another'})).toBeUndefined();
  expect(quickPlacement(index,{...source,checkpoints:[{...source.checkpoints[0]!,targetDayId:'missing'}]})).toBeUndefined();
  expect(quickPlacement(index,{...source,checkpoints:[{...source.checkpoints[0]!,minimumCorrect:5}]})).toBeUndefined();
  expect(quickPlacement(index,{...source,checkpoints:[source.checkpoints[0]!,source.checkpoints[0]!]})).toBeUndefined();
 });
 it('changes only the chosen route, keeping real records and earlier days available',()=>{
  const before=emptyProgress();
  const chosen=progressReducer(before,{type:'starting-point-set',dayId:'d2',source:'manual',at:'2026-12-11'});
  const route=computeCourseState(original,chosen);
  expect(route.current?.day.id).toBe('d2');expect(route.days[0]).toMatchObject({bypassed:true,unlocked:true});
  expect(route.days[0]?.phase).not.toBe('complete');expect(route.completedDays).toBe(0);
  expect(chosen).toMatchObject({xp:0,lessonsDone:{},quests:{},tests:{},vocab:{},errors:{}});
  expect(chosen.lessonsDone).toBe(before.lessonsDone);
  const back=progressReducer(chosen,{type:'starting-point-set',dayId:'d1',source:'manual',at:'2026-12-11'});
  expect(computeCourseState(original,back).current?.day.id).toBe('d1');
  expect(computeCourseState(original,{...chosen,startingPoint:{...chosen.startingPoint!,dayId:'deleted'}}).current?.day.id).toBe('d1');
 });
 it('does not move a manually chosen start when a new result is saved, and round trips through storage',()=>{
  const initial=progressReducer(emptyProgress(),{type:'starting-point-set',dayId:'d2',source:'manual',at:'2026-12-11'});
  const result=evaluatePlacement(index,plan,answers([1,1,1,1]),grader);
  const saved=progressReducer(initial,{type:'placement-evaluated',result:{...result,usedTranscript:true},at:'2026-12-11'});
  expect(saved.startingPoint).toEqual(initial.startingPoint);
  expect(sanitizeProgress(JSON.parse(JSON.stringify(saved)))).toMatchObject({xp:0,startingPoint:{dayId:'d2'},placement:{testId:'screen-v1',recommendedDayId:'d1',usedTranscript:true}});
  expect(sanitizeProgress({...emptyProgress(),startingPoint:{dayId:'bad/path',source:'manual',at:'x'}})?.startingPoint).toBeUndefined();
  expect(sanitizeProgress(emptyProgress())).toEqual(emptyProgress());
 });
});
