import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t11Slugs,t11Rows,t11PastForms,t11GrammarManifest} from '../../src/content/manifest/topik1-t11.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u11.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t11Slugs.map(s=>`t11-${s}`);
const earlier=topik1VocabManifest.filter(row=>Number(row.unitId.split(':t')[1])<11);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
registerTopikSuite({name:'T11',unitId:'ko:unit:t11',slugs,schedule,days:[41,42,43,44],wordCount:50,vocabRows:t11Rows,earlierRows:earlier,grammarRows:t11GrammarManifest,
 inflections:t11PastForms.map(form=>({lemma:form.vocabHeadword??form.lemma,forms:[form.past,...(form.full?[form.full]:[])],at:form.at})),
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t11GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['가았어요','먹어요었어요','쉬웠어요','쇼핑하었어요','쓰었어요','배우었요','저는도','제가도','기념품을도','운전했지','쓰어요'],names:['민수','지은','수진'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i===7?'reading':'grammar'])),
 checkpoint:{day:44,counts:[4,4,12],reviews:[['Ôn ngày 41',3],['Ôn ngày 42',3],['Ôn ngày 43',3],['Ôn T10',3]]},dailyDays:[41,42,43],unitFile:'languages/ko/src/content/topik1/u11.ts',
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||[...earlier,...t11Rows.filter(row=>slugs.indexOf(row.lessonSlug)<=at)].some(row=>row.pos==='verb'&&['고','지'].some(tail=>token===row.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t11-${slug}`)!;
describe('T11 past tense and additive scope',()=>{
 it('preserves tense and accepts full forms only when the task allows them',()=>{
  expect(gradeAnswer('저는 작년에 한국어를 배웠어요',q('past-short-type-1')).correct).toBe(true);
  expect(gradeAnswer('저는 작년에 한국어를 배우었어요',q('past-short-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 도서관에서 책을 빌리었어요',q('past-short-type-2')).correct).toBe(true);
  expect(gradeAnswer('저는 일요일에 전시회를 보았어요',q('past-short-type-4')).correct).toBe(false);
  expect(gradeAnswer('저는 도서관에서 책을 빌려요',q('past-short-type-2')).correct).toBe(false);
 });
 it('distinguishes formal past statements from questions and rejects a changed tense',()=>{
  expect(gradeAnswer('저는 토요일에 등산했습니다',q('past-hada-type-4')).correct).toBe(true);
  expect(gradeAnswer('한국어를 연습했습니까',q('past-hada-type-3')).correct).toBe(true);
  expect(gradeAnswer('한국어를 연습했습니다',q('past-hada-type-3')).correct).toBe(false);
  expect(gradeAnswer('한국어를 연습하였어요',q('past-hada-type-3')).correct).toBe(true);
  expect(gradeAnswer('한국어를 연습하었어요',q('past-hada-type-3')).correct).toBe(false);
  expect(gradeAnswer('저는 어제 운전하지 않습니다',q('past-negative-type-1')).correct).toBe(false);
 });
 it('distinguishes adding a subject from adding an object',()=>{
  expect(gradeAnswer('저도 운동회에 갔어요',q('also-subject-type-1')).correct).toBe(true);
  expect(gradeAnswer('저는 운동회도 갔어요',q('also-subject-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 기념품도 샀어요',q('also-object-type-1')).correct).toBe(true);
  expect(gradeAnswer('저도 기념품을 샀어요',q('also-object-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 기념품을도 샀어요',q('also-object-type-1')).correct).toBe(false);
 });
 it('keeps dictionary references through past inflections without treating 안 as the location noun',()=>{
  expect(q('past-short-type-3').vocabIds).toContain('ko:vocab:boda');
  expect(q('past-negative-type-4').vocabIds).toContain('ko:vocab:gada');
  expect(q('past-negative-type-4').vocabIds).not.toContain('ko:vocab:an');
  expect(earlier.some(row=>row.surfaceForms?.includes('봤어요'))).toBe(false);
 });
});

describe('T11 diary reading',()=>{
 it('requires the named person, date and the additive scope requested by the reading prompt',()=>{
  const saturday=q('weekend-diary-type-3');
  expect(gradeAnswer('민수 씨는 지난주 토요일에 박물관에서 구경했어요',saturday).correct).toBe(true);
  expect(gradeAnswer('지난주 토요일에 박물관에서 구경했어요',saturday).correct).toBe(false);
  expect(gradeAnswer('민수 씨는 지난주 일요일에 박물관에서 구경했어요',saturday).correct).toBe(false);
  expect(gradeAnswer('지은 씨는 지난주 일요일에 댓글도 읽었어요',q('weekend-diary-type-4')).correct).toBe(true);
  expect(gradeAnswer('지은 씨는 지난주 일요일에 댓글을 읽었어요',q('weekend-diary-type-4')).correct).toBe(false);
 });
});
