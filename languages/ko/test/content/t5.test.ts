import { describe,expect,it } from 'vitest';
import pack from '../../src/content/index.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {schedule} from '../../src/content/topik1/u5.ts';
import {t5Rows,t5GrammarManifest} from '../../src/content/manifest/topik1-t5.ts';
import {topik1VocabManifest} from '../../src/content/manifest/topik1.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=['hours','minutes','dayparts','weekdays-a','weekdays-b','relative-days','time-particle','schedule'].map(x=>`t5-${x}`);
const forms=['이에요','예요','은','는','이','가','제가','누가','의','한','두','세','네','스무'];
registerTopikSuite({name:'T5',unitId:'ko:unit:t5',slugs,schedule,days:[17,18,19,20],wordCount:39,vocabRows:t5Rows,
 earlierRows:topik1VocabManifest.filter(({unitId})=>['ko:unit:t1','ko:unit:t2','ko:unit:t3','ko:unit:t4'].includes(unitId)),grammarRows:t5GrammarManifest,
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,i>=6?[...forms,'에']:forms])),
 wrongForms:['이예요','에요','아니예요','모래'],names:['민수','지은','수진','김','안','마이','린'],
 skills:Object.fromEntries(slugs.map((s,i)=>[s,i===7?'writing':[2,3,4,5].includes(i)?'vocabulary':'grammar'])),
 checkpoint:{day:20,counts:[4,4,12],reviews:[['Ôn ngày 17',3],['Ôn ngày 18',3],['Ôn ngày 19',3],['Ôn T4',3]]},
 dailyDays:[17,18,19],unitFile:'languages/ko/src/content/topik1/u5.ts',
 acceptToken:token=>{
 const stem=token.replace(/(?:이에요|예요)$/u,'');
 return /^[영공일이삼사오육칠팔구십백천만]+$/u.test(stem)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|한|두|세|네)?$/u.test(stem);
 },
});
const question=(slug:string)=>pack.lessons.flatMap(x=>x.questions).find(x=>x.id===`ko:question:${slug}`)!;
describe('T5 time and schedule regressions',()=>{
 it('uses native hours, Sino-Korean minutes and an equivalent non-audio prompt',()=>{
  const q=question('t5-minutes-type-1');
  expect(gradeAnswer('다섯 시 이십오 분이에요',q).correct).toBe(true);
  for(const bad of ['오 시 스물다섯 분이에요','다섯 시 스물다섯 분이에요','다섯 시 이십오 초예요']) expect(gradeAnswer(bad,q).correct).toBe(false);
  expect(JSON.stringify(q.stimulus?.fallback)).toContain('năm giờ hai mươi lăm phút');
  expect(JSON.stringify(q.stimulus?.fallback)).not.toMatch(/[가-힣]/u);
 });
 it('accepts equivalent half-past expressions in translation',()=>{
  expect(gradeAnswer('여덟 시 삼십 분이에요',question('t5-minutes-type-2')).correct).toBe(true);
  expect(gradeAnswer('열 시 반이에요',question('t5-minutes-type-4')).correct).toBe(true);
  expect(gradeAnswer('여덟 시 십오 분이에요',question('t5-minutes-type-2')).correct).toBe(false);
 });
 it('requires 에 in its target exercise and leaves it off the taught 매일 pattern',()=>{
  const q=question('t5-time-particle-type-2');
  expect(gradeAnswer('다음 달에 수업이 있어요',q).correct).toBe(true);
  expect(gradeAnswer('다음 달 수업이 있어요',q).correct).toBe(false);
  expect(gradeAnswer('매일에 약속이 있어요',question('t5-schedule-type-1')).correct).toBe(false);
 });
 it('keeps time questions interrogative in formal style',()=>{
  const q=question('t5-relative-days-type-4');
  expect(gradeAnswer('약속이 언제입니까',q).correct).toBe(true);
  expect(gradeAnswer('약속이 언제입니다',q).correct).toBe(false);
 });
});
