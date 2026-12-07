import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t14Slugs,t14Rows,t14OwnForms,t14PurposeForms,t14ProposalForms,t14GrammarManifest} from '../../src/content/manifest/topik1-t14.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {t13Forms} from '../../src/content/manifest/topik1-t13.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule,assessments} from '../../src/content/topik1/u14.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t14Slugs.map(s=>`t14-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<14);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
registerTopikSuite({name:'T14',unitId:'ko:unit:t14',slugs,schedule,days:[53,54,55,56],wordCount:40,vocabRows:t14Rows,earlierRows:earlier,grammarRows:t14GrammarManifest,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...t14OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:f.at})),...[...t14PurposeForms,...t14ProposalForms].map(f=>({lemma:f.lemma,forms:[f.form],at:f.at}))],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t14GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['좋아','듣어요','수영해요러','봐요러','보으러','만들으러','듣으러','놀으러','놀아요러','가을까요','놀을까요','찍까요','듣을까요','걷으러'],names:['민수','지은','수진'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i===7?'reading':i===1?'vocabulary':'grammar'])),
 checkpoint:{day:56,counts:[4,4,12],reviews:[['Ôn ngày 53',3],['Ôn ngày 54',3],['Ôn ngày 55',3],['Ôn T13',3]]},dailyDays:[53,54,55],unitFile:'languages/ko/src/content/topik1/u14.ts',
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||[...earlier,...t14Rows.filter(r=>slugs.indexOf(r.lessonSlug)<=at)].some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t14-${slug}`)!;
describe('T14 preferences and purpose of motion',()=>{
 it('keeps the requested like/dislike verb and object pattern',()=>{
  expect(gradeAnswer('저는 춤을 좋아해요',q('preferences-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 춤을 좋아합니다',q('preferences-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 춤이 좋아요',q('preferences-type-3')).correct).toBe(false);
  expect(gradeAnswer('저는 춤을 싫어해요',q('preferences-type-3')).correct).toBe(false);
 });
 it('accepts both curated word orders in writing, including matching formal statements',()=>{
  const question=q('purpose-vowel-type-2');
  expect(gradeAnswer('저는 피아노를 치러 연습실에 가요',question).correct).toBe(true);
  expect(gradeAnswer('저는 연습실에 피아노를 치러 가요',question).correct).toBe(true);
  expect(gradeAnswer('저는 연습실에 피아노를 치러 갑니다',question).correct).toBe(true);
  expect(gradeAnswer('저는 연습실에 피아노를 치러 공부해요',question).correct).toBe(false);
 });
 it('does not transfer writing alternatives or new tense into dictation',()=>{
  expect(gradeAnswer('저는 수영하러 수영장에 가요',q('purpose-vowel-type-1')).correct).toBe(true);
  expect(gradeAnswer('저는 수영장에 수영하러 가요',q('purpose-vowel-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 수영하러 수영장에 갔어요',q('purpose-vowel-type-1')).correct).toBe(false);
 });
 it('requires the correct irregular and ㄹ purpose forms',()=>{
  expect(gradeAnswer('저는 공원에 걸으러 가요',q('purpose-consonant-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 걸으러 공원에 가요',q('purpose-consonant-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 공원에 걷으러 가요',q('purpose-consonant-type-3')).correct).toBe(false);
  expect(gradeAnswer('저는 친구의 집에 김밥을 만들으러 가요',q('purpose-consonant-type-2')).correct).toBe(false);
 });
 it('tracks the original verb through purpose and proposal forms without retroactive teaching',()=>{
  expect(q('purpose-vowel-type-2').vocabIds).toContain('ko:vocab:chida');
  expect(q('purpose-consonant-type-3').vocabIds).toContain('ko:vocab:geotda');
  expect(q('suggest-consonant-type-4').vocabIds).toContain('ko:vocab:deutda');
  expect(earlier.some(r=>r.surfaceForms?.includes('읽으러'))).toBe(false);
 });
});
describe('T14 suggestions and reading',()=>{
 it('distinguishes a proposal from a formal information question or a completed action',()=>{
  const question=q('suggest-consonant-type-4');
  expect(gradeAnswer('같이 음악을 들을까요',question).correct).toBe(true);
  expect(gradeAnswer('함께 음악을 들을까요',question).correct).toBe(true);
  expect(gradeAnswer('같이 음악을 듣습니까',question).correct).toBe(false);
  expect(gradeAnswer('같이 음악을 들었어요',question).correct).toBe(false);
  expect(gradeAnswer('같이 음악을 듣을까요',question).correct).toBe(false);
 });
 it('keeps the word actually heard even when a synonym works in a writing task',()=>{
  expect(gradeAnswer('같이 만화를 읽을까요',q('suggest-consonant-type-1')).correct).toBe(true);
  expect(gradeAnswer('함께 만화를 읽을까요',q('suggest-consonant-type-1')).correct).toBe(false);
 });
 it('preserves time of day and the named activity in appointment reading',()=>{
  const question=q('arrangements-type-4');
  expect(gradeAnswer('독서 모임은 토요일 오전 열 시예요',question).correct).toBe(true);
  expect(gradeAnswer('독서 모임은 토요일 오후 열 시예요',question).correct).toBe(false);
  expect(gradeAnswer('독서 모임은 일요일 오후 세 시예요',question).correct).toBe(false);
 });
 it('keeps fee and the type of document in the club reading answers',()=>{
  const fee=assessments.find(q=>q.kind==='typed'&&q.acceptedAnswers.includes('동호회의 회비는 이만 원이에요'))!;
  expect(gradeAnswer('동호회의 회비는 이만 원이에요',fee).correct).toBe(true);
  expect(gradeAnswer('동호회의 회비는 만 원이에요',fee).correct).toBe(false);
  expect(gradeAnswer('지은 씨는 금요일에 신청서를 써요',q('club-notices-type-4')).correct).toBe(false);
 });
});
