import {describe,expect,it} from 'vitest';
import type {ContentPack} from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {dictationChecks} from '../../src/content/authoring-checks.ts';
const all=[...pack.lessons.flatMap(x=>x.questions),...pack.assessments];
const find=(slug:string)=>all.find(x=>x.id===`ko:question:${slug}`||x.id===`ko:assessment:${slug}`)!;
describe('beginner dictation follows the actual spoken words',()=>{
 it('rejects omissions previously accepted in five audio questions',()=>{
  const cases=[
   ['t2-exist-listen-question','질문이 있어요','질문 있어요'],
   ['t2-my-things-listen-calendar','저는 달력이 있어요','달력이 있어요'],
   ['t1-day4-a-listen-english','저는 영국 사람이에요','영국 사람이에요'],
   ['t2-day8-a-listen-appointment','저는 약속이 없어요','약속이 없어요'],
   ['t3-day10-a-listen-text','저는 문자가 있어요','문자가 있어요'],
  ];
  for(const [id,spoken,omitted] of cases){
   const q=find(id!);
   expect(gradeAnswer(spoken,q).correct,id).toBe(true);
   expect(gradeAnswer(omitted,q).correct,id).toBe(false);
   expect(JSON.stringify(q.stimulus?.fallback),id).toContain('chủ đề');
   expect(gradeAnswer(spoken!.normalize('NFD')+'?',q).correct,id).toBe(true);
  }
 });
 it('keeps particles in all TOPIK sentence dictations while translation keeps its accepted variants',()=>{
  const audio=all.filter(q=>q.kind==='typed'&&q.stimulus&&/^ko:(?:question|assessment):t\d+-/u.test(q.id));
  expect(audio.length).toBeGreaterThanOrEqual(64);
  let checked=0;
  for(const q of audio){
   const heard=q.stimulus!.text;
   for(const omitted of [heard.replace(/([가-힣])([은는])(?= )/gu,'$1'),heard.replace(/([가-힣]+)[이가](?= (?:있어요|없어요|아니에요))/gu,'$1')]){
    if(omitted===heard) continue;
    expect(gradeAnswer(omitted,q).correct,q.id).toBe(false);
    checked++;
   }
  }
  expect(checked).toBeGreaterThanOrEqual(30);
  expect(gradeAnswer('저 베트남 사람이에요',find('t1-which-country-translate-vn')).correct).toBe(true);
 });
 it('audits both explicit answer variants and accepted near misses',()=>{
  expect(dictationChecks(pack)).toEqual([]);
  const original=find('t2-exist-listen-question');
  if(original.kind!=='typed') throw new Error('Expected a typed fixture');
  const probe=(question:typeof original):ContentPack=>({...pack,assessments:[question],lessons:[]});
  expect(dictationChecks(probe({...original,acceptedAnswers:[...original.acceptedAnswers,'질문 있어요']}))).toEqual(expect.arrayContaining([expect.objectContaining({message:'Dictation accepts words different from the spoken text'})]));
  expect(dictationChecks(probe({...original,extensions:{},acceptedAnswers:[...original.acceptedAnswers,'질문 있어요']}))).toHaveLength(1);
  expect(dictationChecks(probe({...original,extensions:{...original.extensions,'ko:near-miss':[{answers:['질문 있어요'],accepted:true,message:{vi:'Biến thể giao tiếp'}}]}}))).toEqual(expect.arrayContaining([expect.objectContaining({message:'Dictation accepts an omitted or changed word through a near miss'})]));
 });
});
