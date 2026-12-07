import {describe,expect,it} from 'vitest';
import {gradeAnswer} from '../../src/grading.ts';
import * as unit from '../../src/content/topik2/u12.ts';
import {levelTwoVocabulary} from '../../src/content/topik2/lesson-kit.ts';
import {topik2VocabManifest} from '../../src/content/manifest/topik2.ts';

const question=(slug:string)=>{
 const item=unit.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u12-${slug}`);
 if(!item)throw new Error(`Missing unit12 question ${slug}`);
 return item;
};

describe('level two: sequence, alternatives and recurrence',()=>{
 it('reuses each new word in the task source or correct response on both later days, beyond distractor-only appearances',()=>{
  for(const day of [47,48]){
   const slugs=unit.schedule.find(row=>row.day===day)!.mainLessons;
   const questions=unit.lessons.filter(l=>slugs.includes(l.id.replace('ko:lesson:',''))).flatMap(l=>l.questions);
   const seen=new Set(questions.flatMap(q=>levelTwoVocabulary(JSON.stringify(q.kind==='choice'
    ?{prompt:q.prompt,passage:q.passage,stimulus:q.stimulus,answer:q.options[q.correctIndex]}
    :{prompt:q.prompt,stimulus:q.stimulus,answers:q.acceptedAnswers}),12)));
   for(const row of topik2VocabManifest.filter(r=>r.unitId===unit.unit.id))expect(seen.has(row.id),`${row.hangul} day${day}`).toBe(true);
  }
 });
 it('grades the explicitly requested pattern while keeping the action order and consonant stems',()=>{
  for(const [id,right,wrong]of [
   ['after-completion-type-4','저는 한국어를 듣고 나서 써요',['저는 한국어를 들고 나서 써요','저는 한국어를 쓰고 나서 들어요']],
   ['action-alternatives-type-3','저는 한국어를 듣거나 써요',['저는 한국어를 들거나 써요','저는 한국어를 듣고 나서 써요']],
   ['action-alternatives-type-4','저는 선물을 만들거나 쉬어요',['저는 선물을 만드거나 쉬어요','저는 선물을 만들고 나서 쉬어요']],
   ['recurring-units-type-4','저는 십 분마다 시간을 확인해요',['저는 십 분 동안 시간을 확인해요','저는 십 분에 시간을 확인해요']],
  ]as const){const q=question(id);expect(gradeAnswer(right,q).correct,id).toBe(true);for(const value of wrong)expect(gradeAnswer(value,q).correct,`${id}: ${value}`).toBe(false);}
 });
 it('checks spacing only where the writing task explicitly requires it',()=>{
  for(const [id,right,wrong]of [
   ['after-completion-type-3','저는 보고서를 검토하고 나서 제출해요','저는 보고서를 검토하고나서 제출해요'],
   ['recurring-units-type-3','저는 회의마다 발표해요','저는 회의 마다 발표해요'],
  ]as const){const q=question(id);expect(gradeAnswer(right,q).correct).toBe(true);expect(gradeAnswer(wrong,q).correct).toBe(false);}
 });
 it('indexes the recurring noun at its new unit without retroactively teaching the particle',()=>{
  for(const [surface,id]of [['회의마다','hoeui'],['수업마다','sueop'],['월요일마다','woryoil']]as const){
   expect(levelTwoVocabulary(surface,11)).not.toContain(`ko:vocab:${id}`);
   expect(levelTwoVocabulary(surface,12)).toContain(`ko:vocab:${id}`);
  }
 });
});
