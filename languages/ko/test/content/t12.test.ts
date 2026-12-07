import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t12Slugs,t12Rows,t12GrammarManifest} from '../../src/content/manifest/topik1-t12.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule,assessments} from '../../src/content/topik1/u12.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t12Slugs.map(s=>`t12-${s}`);
const earlier=topik1VocabManifest.filter(row=>Number(row.unitId.split(':t')[1])<12);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
registerTopikSuite({name:'T12',unitId:'ko:unit:t12',slugs,schedule,days:[45,46,47,48],wordCount:46,vocabRows:t12Rows,earlierRows:earlier,grammarRows:t12GrammarManifest,
 inflections:[...t11PastForms.map(form=>({lemma:form.vocabHeadword??form.lemma,forms:[form.past,...(form.full?[form.full]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:7}],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t12GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['아들가','삼촌는','이모은','고모은','이모이','누구가','아내이','책께서','주무시세요','살습니다'],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i===7?'reading':i<3?'vocabulary':'grammar'])),
 checkpoint:{day:48,counts:[4,4,12],reviews:[['Ôn ngày 45',3],['Ôn ngày 46',3],['Ôn ngày 47',3],['Ôn T11',3]]},dailyDays:[45,46,47],unitFile:'languages/ko/src/content/topik1/u12.ts',
 // T3 already taught the twelve month names, including 유월/시월; recombine only those forms.
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||/^(?:일|이|삼|사|오|유|칠|팔|구|시|십일|십이)월(?:에|이에요)?$/u.test(token)||[...earlier,...t12Rows.filter(row=>slugs.indexOf(row.lessonSlug)<=at)].some(row=>row.pos==='verb'&&['고','지'].some(tail=>token===row.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t12-${slug}`)!;
describe('T12 family relations and information focus',()=>{
 it('chooses older siblings by the speaker, preserving the requested relation',()=>{
  expect(gradeAnswer('저는 오빠가 있어요',q('siblings-type-1')).correct).toBe(true);
  expect(gradeAnswer('저는 형이 있어요',q('siblings-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 누나가 있어요',q('siblings-type-2')).correct).toBe(true);
  expect(gradeAnswer('저는 언니가 있어요',q('siblings-type-2')).correct).toBe(false);
  expect(gradeAnswer('저는 남동생이 있어요',q('generations-type-2')).correct).toBe(false);
 });
 it('requires the topic or subject pattern explicitly requested, without inventing grammatical equivalence',()=>{
  expect(gradeAnswer('삼촌은 경찰이에요',q('topic-contrast-type-2')).correct).toBe(true);
  expect(gradeAnswer('삼촌이 경찰이에요',q('topic-contrast-type-2')).correct).toBe(false);
  expect(gradeAnswer('아내가 책을 읽어요',q('subject-focus-type-2')).correct).toBe(true);
  expect(gradeAnswer('아내는 책을 읽어요',q('subject-focus-type-2')).correct).toBe(false);
 });
});
describe('T12 honorifics and formal style',()=>{
 it('keeps the honorific person and action, allowing a standard alternative outside dictation',()=>{
  expect(gradeAnswer('할머니께서 댁에 계세요',q('honorific-place-type-1')).correct).toBe(true);
  expect(gradeAnswer('할머니께서 댁에 계셔요',q('honorific-place-type-1')).correct).toBe(false);
  expect(gradeAnswer('책께서 댁에 계세요',q('honorific-place-type-1')).correct).toBe(false);
  expect(gradeAnswer('할아버지께서 주무셔요',q('honorific-actions-type-2')).correct).toBe(true);
  expect(gradeAnswer('할아버지께서 주무시세요',q('honorific-actions-type-2')).correct).toBe(false);
  expect(gradeAnswer('요즘 저는 집에서 드세요',q('honorific-actions-type-4')).correct).toBe(false);
 });
 it('accepts honorific formal statements with the same subject while keeping a changed action wrong',()=>{
  expect(gradeAnswer('할아버지께서 주무십니다',q('honorific-actions-type-2')).correct).toBe(true);
  expect(gradeAnswer('할아버지께서 드십니다',q('honorific-actions-type-2')).correct).toBe(false);
 });
 it('keeps named relationships and dates in the reading answers',()=>{
  expect(gradeAnswer('지은 씨의 언니는 올해 결혼해요',q('family-introduction-type-4')).correct).toBe(true);
  expect(gradeAnswer('언니는 올해 결혼해요',q('family-introduction-type-4')).correct).toBe(false);
  const past=assessments.find(q=>q.kind==='typed'&&q.acceptedAnswers.includes('수진 씨의 오빠는 작년에 결혼했어요'))!;
  expect(gradeAnswer('수진 씨의 오빠는 작년에 결혼하였어요',past).correct).toBe(true);
  expect(gradeAnswer('수진 씨의 오빠는 올해 결혼해요',past).correct).toBe(false);
 });
});
