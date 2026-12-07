import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t15OwnForms,t15RequestForms,t15GrammarManifest} from '../../src/content/manifest/topik1-t15.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {t13Forms} from '../../src/content/manifest/topik1-t13.ts';
import {t14OwnForms,t14PurposeForms,t14ProposalForms} from '../../src/content/manifest/topik1-t14.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u18.ts';
import {t18Slugs,t18Rows,t18GrammarManifest,t18OwnForms,t18ReasonForms,t18FutureForms} from '../../src/content/manifest/topik1-t18.ts';
import {t17Slugs,t17Rows,t17GrammarManifest,t17OwnForms,t17AbilityForms,t17HelpForms} from '../../src/content/manifest/topik1-t17.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {sentenceVocabulary} from '../../src/content/topik1/lesson-template.ts';
import {vocabIdsInText} from '../../src/content/authoring-checks.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t18Slugs.map(s=>`t18-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<18);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest,t15GrammarManifest,t17GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
const comprehensionListening={
 'ko:question:t18-listen-reasons-pick-1':{heard:'피곤해서 집에서 쉬어요',answer:'피곤해요'},
 'ko:question:t18-read-plans-pick-1':{heard:'저는 내년에 이사를 할 거예요',answer:'이사를 할 거예요'},
 'ko:question:t18-reason-practice-pick-1':{heard:'학교가 멀어서 지하철로 가요',answer:'지하철'},
 'ko:question:t18-plan-practice-pick-1':{heard:'내일 책을 돌려줄 거예요',answer:'책'},
 'ko:assessment:t18-day71-assessment-21':{heard:'학교가 가까워서 걸어요',answer:'학교가 가까워요'},
 'ko:assessment:t18-day72-assessment-38':{heard:'저는 오늘 편지를 보낼 거예요',answer:'오늘 편지를 보낼 거예요'},
};
registerTopikSuite({name:'T18',unitId:'ko:unit:t18',slugs,schedule,days:[69,70,71,72],wordCount:24,vocabRows:t18Rows,earlierRows:earlier,grammarRows:t18GrammarManifest,reviewOnlyLessons:slugs.slice(4),comprehensionListening,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...t14OwnForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion],at:-1})),...[...t14PurposeForms,...t14ProposalForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t15OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t15RequestForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.alternative,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t17OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t17AbilityForms.map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t17HelpForms.map(f=>({lemma:f.lemma,forms:[f.form,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t18OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:f.at})),...[...t18ReasonForms,...t18FutureForms].map(f=>({lemma:f.lemma,forms:[f.form],at:f.at}))],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t18GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['피곤해서요','열을','거에요','골랄'],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,[0,2].includes(i)?'grammar':i<4?'vocabulary':i===4?'listening':'reading'])),
 checkpoint:{day:72,counts:[4,4,12],reviews:[['Ôn ngày 69',4],['Ôn ngày 70',4],['Ôn T11–T17',4]]},dailyDays:[69,70,71],unitFile:'languages/ko/src/content/topik1/u18.ts',strictSpacingIds:['ko:question:t18-future-plans-type-4'],
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|한|두|세|네|다섯|여섯|일곱|여덟|아홉)?$/u.test(token)||[...earlier,...t18Rows.filter(r=>slugs.indexOf(r.lessonSlug)<=at)].some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t18-${slug}`)!;
describe('T18 reason, future and viewpoint',()=>{
 it('does not split the existing word 약도 into future medicine 약 plus 도',()=>{
  expect(vocabIdsInText('약도')).toEqual(['ko:vocab:yakdo']);
  expect(sentenceVocabulary('약도',18)).not.toContain('ko:vocab:yak');
  expect(vocabIdsInText('약을 사요')).toContain('ko:vocab:yak');
 });
 it('preserves the cause and result instead of reversing or replacing them',()=>{
  const question=q('reasons-type-3');
  expect(gradeAnswer('학교가 가까워서 걸어요',question).correct).toBe(true);
  expect(gradeAnswer('학교가 멀어서 걸어요',question).correct).toBe(false);
  expect(gradeAnswer('걸어서 학교가 가까워요',question).correct).toBe(false);
 });
 it('keeps therefore between the complete reason and result',()=>{
  const question=q('daily-reasons-type-2');
  expect(gradeAnswer('몸이 아파요 그래서 집에서 쉬어요',question).correct).toBe(true);
  expect(gradeAnswer('집에서 쉬어요 그래서 몸이 아파요',question).correct).toBe(false);
 });
 it('accepts the full future form and a matching formal ending, not an invented copula',()=>{
  const question=q('plan-actions-type-2');
  expect(gradeAnswer('저는 내일 책을 돌려줄 것이에요',question).correct).toBe(true);
  expect(gradeAnswer('저는 내일 책을 돌려줄 것입니다',question).correct).toBe(true);
  for(const text of ['저는 내일 책을 돌려줄 거입니다','저는 내일 책을 돌려줄 거에요','저는 내일 책을 돌려주고 싶어요','저는 내일 책을 돌려줄 수 있어요','저는 내일 책을 돌려줬어요']) expect(gradeAnswer(text,question).correct,text).toBe(false);
 });
 it('checks explicit future spacing and does not substitute a full form in dictation',()=>{
  expect(gradeAnswer('저는 내일 이사를 할거예요',q('future-plans-type-4')).correct).toBe(false);
  expect(gradeAnswer('내년에 한국에 갈 것이에요',q('future-plans-type-1')).correct).toBe(false);
 });
 it('keeps bring toward the speaker separate from take away',()=>{
  const question=q('plan-practice-type-1');
  expect(gradeAnswer('저는 내일 책을 가져올 거예요',question).correct).toBe(true);
  expect(gradeAnswer('저는 내일 책을 가져갈 거예요',question).correct).toBe(false);
 });
 it('does not label generic possession of a thing as a future plan',()=>{
  expect(sentenceVocabulary('내일이 있어요',18)).not.toContain('ko:vocab:gada');
  expect(sentenceVocabulary('학교에 갈 거예요',18)).toContain('ko:vocab:gada');
 });
 it('retrieves every introduced word on two later days',()=>{
  const lessons=pack.lessons.filter(l=>l.unitId==='ko:unit:t18');
  for(const word of t18Rows) for(const day of [71,72]) {
   const questions=[...lessons.slice((day-69)*2,(day-69)*2+2).flatMap(l=>l.questions),...pack.assessments.filter(q=>q.id.startsWith(`ko:assessment:t18-day${day}-`))];
   expect(questions.some(q=>q.vocabIds?.includes(word.id)),`${word.id} day${day}`).toBe(true);
  }
 });
});
