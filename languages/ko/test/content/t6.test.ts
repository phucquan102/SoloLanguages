import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {schedule} from '../../src/content/topik1/u6.ts';
import {t6Rows,t6GrammarManifest} from '../../src/content/manifest/topik1-t6.ts';
import {topik1VocabManifest} from '../../src/content/manifest/topik1.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=['places-a','places-b','where','go-come','above-below','front-back','beside-inside','location-reading'].map(s=>`t6-${s}`);
const forms=['이에요','예요','은','는','이','가','제가','누가','의','한','두','세','네','스무','에'];
registerTopikSuite({name:'T6',unitId:'ko:unit:t6',slugs,schedule,days:[21,22,23,24],wordCount:37,vocabRows:t6Rows,earlierRows:topik1VocabManifest.filter(({unitId})=>['ko:unit:t1','ko:unit:t2','ko:unit:t3','ko:unit:t4','ko:unit:t5'].includes(unitId)),grammarRows:t6GrammarManifest,
 formsAfter:Object.fromEntries(slugs.map((slug,i)=>[slug,i>=3?[...forms,'가요','와요']:forms])),wrongForms:['이예요','에요','아니예요'],names:['민수','지은','수진','김','안','마이','린'],
 skills:Object.fromEntries(slugs.map((slug,i)=>[slug,i<2?'vocabulary':i===7?'writing':'grammar'])),
 checkpoint:{day:24,counts:[4,4,12],reviews:[['Ôn ngày 21',3],['Ôn ngày 22',3],['Ôn ngày 23',3],['Ôn T5',3]]},dailyDays:[21,22,23],unitFile:'languages/ko/src/content/topik1/u6.ts',
 acceptToken:token=>{const stem=token.replace(/(?:이에요|예요)$/u,'');return /^[영공일이삼사오육칠팔구십백천만]+$/u.test(stem)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|한|두|세|네)?$/u.test(stem);},
});
const q=(slug:string)=>pack.lessons.flatMap(x=>x.questions).find(x=>x.id===`ko:question:${slug}`)!;
describe('T6 location grading',()=>{
 it('accepts below synonyms in translation and keeps dictation precise',()=>{
  const translation=q('t6-above-below-type-2');
  expect(gradeAnswer('가방이 의자 아래에 있어요',translation).correct).toBe(true);
  expect(gradeAnswer('가방이 의자 밑에 있어요',translation).correct).toBe(true);
  expect(gradeAnswer('가방이 의자 위에 있어요',translation).correct).toBe(false);
  expect(gradeAnswer('의자 아래에 가방이 있어요',translation).correct).toBe(true);
  expect(gradeAnswer('의자 밑에 가방이 있어요',translation).correct).toBe(true);
  const dictation=q('t6-above-below-type-1');
  expect(gradeAnswer('연필이 책상 아래에 있어요',dictation).correct).toBe(true);
  expect(gradeAnswer('연필이 책상 밑에 있어요',dictation).correct).toBe(false);
 });
 it('preserves destination, viewpoint and interrogative formal speech',()=>{
  expect(gradeAnswer('친구가 극장에 옵니다',q('t6-go-come-type-2')).correct).toBe(true);
  expect(gradeAnswer('친구가 극장에 가요',q('t6-go-come-type-2')).correct).toBe(false);
  expect(gradeAnswer('어디에 갑니까',q('t6-go-come-type-4')).correct).toBe(true);
  expect(gradeAnswer('어디에 갑니다',q('t6-go-come-type-4')).correct).toBe(false);
  expect(gradeAnswer('친구가 어디에 있습니까',q('t6-where-type-4')).correct).toBe(true);
 });
 it('requires the particles requested by the writing prompt',()=>{
  expect(gradeAnswer('의자가 책상 뒤에 있어요',q('t6-front-back-type-4')).correct).toBe(true);
  for(const wrong of ['의자가 책상 뒤 있어요','의자 책상 뒤에 있어요','의자가 책상 앞에 있어요']) expect(gradeAnswer(wrong,q('t6-front-back-type-4')).correct).toBe(false);
 });
});
