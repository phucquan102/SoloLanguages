import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t10Slugs,t10GrammarManifest,t10Rows} from '../../src/content/manifest/topik1-t10.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u10.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t10Slugs.map(s=>`t10-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<10);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
registerTopikSuite({name:'T10',unitId:'ko:unit:t10',slugs,schedule,days:[37,38,39,40],wordCount:51,vocabRows:t10Rows,earlierRows:earlier,grammarRows:t10GrammarManifest,
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t10GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['먹어요고','준비해요고','준비고','퇴근고','까지이에요','써요고'],names:['민수','지은','수진'],skills:Object.fromEntries(slugs.map((s,i)=>[s,[0,1,5].includes(i)?'vocabulary':i===7?'reading':'grammar'])),
 checkpoint:{day:40,counts:[4,4,12],reviews:[['Ôn ngày 37',3],['Ôn ngày 38',3],['Ôn ngày 39',3],['Ôn T9',3]]},dailyDays:[37,38,39],unitFile:'languages/ko/src/content/topik1/u10.ts',
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||[...earlier,...t10Rows.filter(r=>slugs.indexOf(r.lessonSlug)<=at)].some(r=>r.pos==='verb'&&['고','지'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t10-${slug}`)!;
describe('T10 daily routine regressions',()=>{
 it('connects verb stems and preserves dictated order and subjects',()=>{
  const spoken=q('sequence-type-1');
  expect(gradeAnswer('저는 아침밥을 먹고 출근해요',spoken).correct).toBe(true);
  expect(gradeAnswer('저는 아침밥을 먹어요고 출근해요',spoken).correct).toBe(false);
  expect(gradeAnswer('아침밥을 먹고 출근해요',spoken).correct).toBe(false);
  expect(gradeAnswer('저는 퇴근하고 샤워합니다',q('sequence-type-2')).correct).toBe(true);
  expect(gradeAnswer('저는 퇴근고 샤워해요',q('sequence-type-2')).correct).toBe(false);
 });
 it('keeps the endpoints and frequency words significant',()=>{
  expect(gradeAnswer('저는 한 시부터 두 시까지 쉬어요',q('time-range-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 한 시에서 두 시까지 쉬어요',q('time-range-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 아홉 시에서 네 시까지 회사에서 일해요',q('time-range-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 두 시부터 한 시까지 쉬어요',q('time-range-type-3')).correct).toBe(false);
  expect(gradeAnswer('저는 항상 일찍 일어나요',q('frequency-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 가끔 일찍 일어나요',q('frequency-type-3')).correct).toBe(false);
 });
 it('uses the conventional hair-washing verb and its explicit polite form',()=>{
  const wash=q('bathroom-type-3');
  expect(gradeAnswer('저는 아침에 머리를 감아요',wash).correct).toBe(true);
  expect(wash.vocabIds).toContain('ko:vocab:gamda');
  expect(gradeAnswer('저는 아침에 머리를 감습니다',wash).correct).toBe(true);
 });
 it('tracks connected verbs and reviews already taught words',()=>{
  expect(q('sequence-type-2').vocabIds).toContain('ko:vocab:toegeunhada');
  expect(q('my-day-type-1').vocabIds).toContain('ko:vocab:sseuda');
  expect(q('morning-review-1').vocabIds).toContain('ko:vocab:gochu');
 });
});
