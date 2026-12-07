import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t13Slugs,t13Rows,t13Forms,t13GrammarManifest} from '../../src/content/manifest/topik1-t13.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule,assessments} from '../../src/content/topik1/u13.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t13Slugs.map(s=>`t13-${s}`);
const earlier=topik1VocabManifest.filter(row=>Number(row.unitId.split(':t')[1])<13);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
registerTopikSuite({name:'T13',unitId:'ko:unit:t13',slugs,schedule,days:[49,50,51,52],wordCount:48,vocabRows:t13Rows,earlierRows:earlier,grammarRows:t13GrammarManifest,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:f.at})),...t13Forms.map(f=>({lemma:f.lemma,forms:[f.lemma.slice(0,-1)+'지만'],at:Math.max(4,f.at)}))],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t13GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['춥어요','덥어요','불습니다','눈가','맑어요','바쁘어요','예빠요','크어요','카요','예쁘어요','추워지만','추워요지만','바빠요지만','두러요'],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i===7?'reading':[1,3,4].includes(i)?'grammar':'vocabulary'])),
 checkpoint:{day:52,counts:[4,4,12],reviews:[['Ôn ngày 49',3],['Ôn ngày 50',3],['Ôn ngày 51',3],['Ôn T12',3]]},dailyDays:[49,50,51],unitFile:'languages/ko/src/content/topik1/u13.ts',
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||/^(?:일|이|삼|사|오|유|칠|팔|구|시|십일|십이)월(?:에|이에요)?$/u.test(token)||[...earlier,...t13Rows.filter(row=>slugs.indexOf(row.lessonSlug)<=at)].some(row=>['verb','adjective'].includes(row.pos)&&['고','지',...(at>=4?['지만']:[])].some(tail=>token===row.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t13-${slug}`)!;
describe('T13 irregulars and contrast',()=>{
 it('preserves tense in ㅂ forms and accepts a matching formal past statement',()=>{
  expect(gradeAnswer('어제는 추웠어요',q('hot-cold-type-2')).correct).toBe(true);
  expect(gradeAnswer('어제는 추웠습니다',q('hot-cold-type-2')).correct).toBe(true);
  expect(gradeAnswer('어제는 추워요',q('hot-cold-type-2')).correct).toBe(false);
  expect(gradeAnswer('오늘은 덥어요',q('hot-cold-type-1')).correct).toBe(false);
 });
 it('distinguishes ㅡ deletion and 르 forms rather than accepting invented spellings',()=>{
  expect(gradeAnswer('사진은 예쁩니다',q('eu-adjectives-type-4')).correct).toBe(true);
  expect(gradeAnswer('사진은 예빠요',q('eu-adjectives-type-4')).correct).toBe(false);
  expect(gradeAnswer('저는 어제 목도리를 둘렀어요',q('weather-clothes-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 어제 목도리를 두렀어요',q('weather-clothes-type-3')).correct).toBe(false);
 });
 it('keeps the uncontracted stem before 지만 and the meaning of both clauses',()=>{
  expect(gradeAnswer('습하지만 추워요',q('contrast-type-2')).correct).toBe(true);
  expect(gradeAnswer('습하지만 춥습니다',q('contrast-type-2')).correct).toBe(true);
  expect(gradeAnswer('습해요지만 추워요',q('contrast-type-2')).correct).toBe(false);
  expect(gradeAnswer('저는 바빠지만 기뻐요',q('contrast-type-3')).correct).toBe(false);
  expect(gradeAnswer('저는 바쁘지만 슬퍼요',q('contrast-type-3')).correct).toBe(false);
 });
 it('allows standard contractions in writing while dictation keeps the heard form',()=>{
  expect(gradeAnswer('봄에 벚꽃이 펴요',q('season-scenes-type-1')).correct).toBe(false);
  expect(gradeAnswer('어제 꽃이 폈어요',q('season-scenes-type-4')).correct).toBe(true);
  expect(gradeAnswer('어제 꽃이 피었어요',q('season-scenes-type-4')).correct).toBe(true);
  expect(gradeAnswer('어제 꽃이 피어요',q('season-scenes-type-4')).correct).toBe(false);
 });
});
describe('T13 forecast reading',()=>{
 it('requires sign and maximum/minimum to match the prompt',()=>{
  const question=q('forecast-type-2');
  expect(gradeAnswer('내일 최저 기온은 영하 삼 도예요',question).correct).toBe(true);
  expect(gradeAnswer('내일 최저 기온은 영상 삼 도예요',question).correct).toBe(false);
  expect(gradeAnswer('내일 최고 기온은 영하 삼 도예요',question).correct).toBe(false);
  expect(gradeAnswer('내일 최저 기온은 영하 사 도예요',question).correct).toBe(false);
 });
 it('includes the actual source passage for both checkpoint reading choices',()=>{
  const choices=assessments.filter(q=>q.kind==='choice'&&q.passage!==undefined);
  expect(choices).toHaveLength(2);
  for(const question of choices){expect(question.passage).toContain('내일: 전국에 눈');expect(question.passage).toContain('토요일: 태풍');}
 });
 it('does not treat a change of region as an acceptable answer',()=>{
  expect(gradeAnswer('부산의 최저 기온은 영상 십 도예요',q('forecast-type-3')).correct).toBe(true);
  expect(gradeAnswer('서울의 최저 기온은 영상 십 도예요',q('forecast-type-3')).correct).toBe(false);
 });
});
