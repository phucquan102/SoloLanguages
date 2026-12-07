import {describe,it,expect} from 'vitest';
import type {ExamSettings} from '@solo/content-schema';
import {newExamSession,reduceExamSession,scoreTest} from '../src/index.ts';
const exam:ExamSettings={instructions:{vi:'Practice'},sections:[{title:{vi:'Listen'},durationSeconds:10,questionIds:['a','b']},{title:{vi:'Read'},durationSeconds:20,questionIds:['c']}],weights:{a:2,b:4,c:4},passPoints:6};
describe('weighted exam scoring',()=>{
 it('uses earned points rather than the number of correct answers',()=>{
  expect(scoreTest([{questionId:'a',correct:true},{questionId:'b',correct:true}],0.85,exam)).toMatchObject({correct:2,total:3,points:6,maxPoints:10,requiredPoints:6,passed:true,wrongQuestionIds:['c']});
  expect(scoreTest([{questionId:'b',correct:true}],undefined,exam)).toMatchObject({points:4,passed:false});
  expect(scoreTest([],undefined,exam)).toMatchObject({points:0,total:3,passed:false});
 });
 it('rejects duplicate, unknown ids and invalid weights',()=>{
  expect(()=>scoreTest([{questionId:'a',correct:true},{questionId:'a',correct:true}],undefined,exam)).toThrow();
  expect(()=>scoreTest([{questionId:'foreign',correct:true}],undefined,exam)).toThrow();
  expect(()=>scoreTest([],undefined,{...exam,weights:{a:-1}})).toThrow();
 });
});
describe('exam clock and section boundaries',()=>{
 const reduce=(state:ReturnType<typeof newExamSession>,event:Parameters<typeof reduceExamSession>[2])=>reduceExamSession(state,exam,event);
 const start=()=>reduce(newExamSession(),{type:'start',now:1000});
 it('stores drafts, navigates within a section and locks completed sections',()=>{
  let s=reduce(start(),{type:'record',questionId:'a',input:2,now:1001});
  s=reduce(s,{type:'go',questionId:'b',now:1002});
  s=reduce(s,{type:'go',questionId:'a',now:1003});
  expect(s.inputs.a).toBe(2);expect(s.index).toBe(0);
  s=reduce(s,{type:'next-section',section:0,now:2000});
  expect(s).toMatchObject({section:1,index:0,deadline:22000});
  expect(reduce(s,{type:'go',questionId:'a',now:2001})).toBe(s);
  expect(reduce(s,{type:'record',questionId:'a',input:1,now:2002})).toBe(s);
 });
 it('carries elapsed time after background suspension without granting extra time',()=>{
  expect(reduce(start(),{type:'tick',now:16000})).toMatchObject({section:1,deadline:31000,phase:'active'});
  expect(reduce(start(),{type:'tick',now:31000})).toMatchObject({phase:'finished'});
 });
 it('ignores stale answers and section buttons when the deadline just expired',()=>{
  const s=start();
  expect(reduce(s,{type:'answer',questionId:'a',input:0,now:11000})).toMatchObject({section:1,index:0,inputs:{}});
  expect(reduce(s,{type:'next-section',section:0,now:11000})).toMatchObject({section:1,phase:'active'});
 });
 it('cannot restart a finished session or change its answers',()=>{
  const done=reduce(start(),{type:'tick',now:32000});
  expect(reduce(done,{type:'start',now:33000})).toBe(done);
  expect(reduce(done,{type:'answer',questionId:'c',input:0,now:33000})).toBe(done);
 });
});

describe('weighted score history',()=>{
 it('keeps the best weighted score even when it has fewer correct answers, and survives loading',async()=>{
  const {emptyProgress,progressReducer,sanitizeProgress}=await import('../src/index.ts');
  const submit=(correct:number,points:number)=>({type:'test-submitted' as const,testId:'exam',correct,total:3,passed:points>=6,wrongQuestionIds:[],at:'2026-12-02',examScore:{points,maxPoints:10,requiredPoints:6}});
  let state=progressReducer(emptyProgress(),submit(2,4));
  state=progressReducer(state,submit(1,6));
  expect(state.tests.exam).toMatchObject({bestCorrect:1,bestExamScore:{points:6},lastExamScore:{points:6},passed:true});
  state=progressReducer(state,submit(2,5));
  expect(state.tests.exam).toMatchObject({bestCorrect:1,lastCorrect:2,bestExamScore:{points:6},lastExamScore:{points:5},passed:true,xpAwarded:20});
  expect(sanitizeProgress(JSON.parse(JSON.stringify(state)))).toEqual(state);
 });
 it('does not trust malformed weighted history and still loads legacy progress',async()=>{
  const {emptyProgress,progressReducer,sanitizeProgress}=await import('../src/index.ts');
  const state=progressReducer(emptyProgress(),{type:'test-submitted',testId:'old',correct:1,total:2,passed:false,wrongQuestionIds:[],at:'2026-12-02'});
  expect(sanitizeProgress(state)).toEqual(state);
  const changed=structuredClone(state);Object.assign(changed.tests.old!,{lastExamScore:{points:11,maxPoints:10,requiredPoints:6},bestExamScore:{points:-1,maxPoints:10,requiredPoints:6}});
  expect(sanitizeProgress(changed)).toEqual(state);
 });
});
