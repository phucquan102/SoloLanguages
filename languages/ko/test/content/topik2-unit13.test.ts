import {describe,expect,it} from 'vitest';
import {gradeAnswer} from '../../src/grading.ts';
import * as unit from '../../src/content/topik2/u13.ts';
import {levelTwoVocabulary} from '../../src/content/topik2/lesson-kit.ts';
import {topik2VocabManifest} from '../../src/content/manifest/topik2.ts';
import {topik1VocabManifest} from '../../src/content/manifest/topik1.ts';

const question=(slug:string)=>{
 const item=unit.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u13-${slug}`);
 if(!item)throw new Error(`Missing unit13 question ${slug}`);
 return item;
};
describe('level two: changes of state and their evidence',()=>{
 it('reuses every new word in the source or correct response on both later days',()=>{
  for(const day of [51,52]){
   const slugs=unit.schedule.find(row=>row.day===day)!.mainLessons;
   const questions=unit.lessons.filter(l=>slugs.includes(l.id.replace('ko:lesson:',''))).flatMap(l=>l.questions);
   const seen=new Set(questions.flatMap(q=>levelTwoVocabulary(JSON.stringify(q.kind==='choice'
    ?{prompt:q.prompt,passage:q.passage,stimulus:q.stimulus,answer:q.options[q.correctIndex]}
    :{prompt:q.prompt,stimulus:q.stimulus,answers:q.acceptedAnswers}),13)));
   for(const row of topik2VocabManifest.filter(r=>r.unitId===unit.unit.id))expect(seen.has(row.id),`${row.hangul} day${day}`).toBe(true);
  }
 });
 it('keeps the requested change, tense and irregular stems in written answers',()=>{
  for(const [id,right,wrong]of [
   ['becoming-states-type-2','방이 커졌어요',['방이 크어졌어요','방이 커질 거예요','방이 커요']],
   ['becoming-states-type-4','날씨가 따뜻해질 거예요',['날씨가 따뜻해졌어요','날씨가 따뜻할 거예요']],
   ['change-and-reasons-type-2','방이 시끄러워서 도서관에 가요',['방이 시끄럽어서 도서관에 가요','방이 시끄러워져서 도서관에 가요']],
  ]as const){const q=question(id);expect(gradeAnswer(right,q).correct,id).toBe(true);for(const value of wrong)expect(gradeAnswer(value,q).correct,`${id}: ${value}`).toBe(false);}
 });
 it('checks the joined change construction where spacing is explicitly requested',()=>{
  for(const [id,right,wrong]of [
   ['becoming-states-type-3','방이 깨끗해졌어요','방이 깨끗해 졌어요'],
   ['change-and-reasons-type-3','방이 밝아져서 책을 읽어요','방이 밝아 져서 책을 읽어요'],
  ]as const){const q=question(id);expect(gradeAnswer(right,q).correct).toBe(true);expect(gradeAnswer(wrong,q).correct).toBe(false);}
 });
 it('introduces the new change forms without teaching them retroactively',()=>{
  for(const [surface,lemma]of [['커졌어요','크다'],['시끄러워졌어요','시끄럽다'],['깨끗해졌어요','깨끗하다']]as const){
   const row=[...topik1VocabManifest,...topik2VocabManifest].find(r=>r.hangul===lemma)!;
   expect(levelTwoVocabulary(surface,12)).not.toContain(row.id);
   expect(levelTwoVocabulary(surface,13)).toContain(row.id);
  }
 });
});
