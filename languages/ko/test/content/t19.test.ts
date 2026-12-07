import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t15OwnForms,t15RequestForms,t15GrammarManifest} from '../../src/content/manifest/topik1-t15.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {t13Forms} from '../../src/content/manifest/topik1-t13.ts';
import {t14OwnForms,t14PurposeForms,t14ProposalForms} from '../../src/content/manifest/topik1-t14.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u19.ts';
import {t19Slugs,t19Rows,t19GrammarManifest,t19OwnForms,t19ReasonForms,t19FutureForms,t19Directions} from '../../src/content/manifest/topik1-t19.ts';
import {t18Slugs,t18Rows,t18GrammarManifest,t18OwnForms,t18ReasonForms,t18FutureForms} from '../../src/content/manifest/topik1-t18.ts';
import {t17Slugs,t17Rows,t17GrammarManifest,t17OwnForms,t17AbilityForms,t17HelpForms} from '../../src/content/manifest/topik1-t17.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {sentenceVocabulary} from '../../src/content/topik1/lesson-template.ts';
import {vocabIdsInText} from '../../src/content/authoring-checks.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t19Slugs.map(s=>`t19-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<19);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest,t15GrammarManifest,t17GrammarManifest,t18GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
const comprehensionListening={
 'ko:question:t19-notice-reading-pick-1':{heard:'금요일 한국어 수업 취소예요',answer:'한국어 수업'},
 'ko:question:t19-form-reading-pick-1':{heard:'내일 신분증을 가져갈 거예요',answer:'신분증'},
 'ko:question:t19-description-reading-pick-1':{heard:'이 가방은 가벼워요',answer:'가벼워요'},
 'ko:question:t19-final-review-pick-1':{heard:'시험 준비가 필요해요',answer:'시험 준비'},
 'ko:assessment:t19-day75-assessment-21':{heard:'목요일 수업 취소예요',answer:'취소'},
 'ko:assessment:t19-day76-assessment-38':{heard:'문제와 보기를 읽으세요',answer:'문제와 보기를 읽어요'},
};
registerTopikSuite({name:'T19',unitId:'ko:unit:t19',slugs,schedule,days:[73,74,75,76],wordCount:36,vocabRows:t19Rows,earlierRows:earlier,grammarRows:t19GrammarManifest,reviewOnlyLessons:slugs.slice(4),comprehensionListening,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...t14OwnForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion],at:-1})),...[...t14PurposeForms,...t14ProposalForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t15OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t15RequestForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.alternative,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t17OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t17AbilityForms.map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t17HelpForms.map(f=>({lemma:f.lemma,forms:[f.form,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t18OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...[...t18ReasonForms,...t18FutureForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t19OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:f.at})),...[...t19ReasonForms,...t19FutureForms].map(f=>({lemma:f.lemma,forms:[f.form],at:f.at})),...t19Directions,{lemma:'있어요',forms:['있지만'],at:7}],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t19GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['무겁어요'],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i<4?'vocabulary':'reading'])),
 checkpoint:{day:76,counts:[4,4,12],reviews:[['Ôn ngày 73',4],['Ôn ngày 74',4],['Ôn T11–T18',4]]},dailyDays:[73,74,75],unitFile:'languages/ko/src/content/topik1/u19.ts',
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+(?:이에요|예요)?$/u.test(token)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|한|두|세|네|다섯|여섯|일곱|여덟|아홉)?$/u.test(token)||[...earlier,...t19Rows.filter(r=>slugs.indexOf(r.lessonSlug)<=at)].some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t19-${slug}`)!;
describe('T19 practical literacy and meaning',()=>{
 it('keeps the previously taught verb 준비하고 distinct from the new noun 준비',()=>{
  expect(vocabIdsInText('준비하고 학교에 가요')).toContain('ko:vocab:junbihada');
  expect(vocabIdsInText('준비하고 학교에 가요')).not.toContain('ko:vocab:junbi');
  expect(sentenceVocabulary('준비하고 학교에 가요',19)).not.toContain('ko:vocab:junbi');
 });
 it('handles a NOT-true reading instruction and a contextual blank',()=>{
  const negative=q('description-reading-pick-4'),blank=q('final-review-pick-3');
  expect(gradeAnswer(0,negative).correct).toBe(true);
  expect(gradeAnswer(1,negative).correct).toBe(false);
  expect(gradeAnswer(2,blank).correct).toBe(true);
  expect(gradeAnswer(0,blank).correct).toBe(false);
 });
 it('does not treat cancellation of one class as closure of the whole place',()=>{
  const question=q('notice-reading-type-2');
  expect(gradeAnswer('금요일 한국어 수업은 취소예요',question).correct).toBe(true);
  expect(gradeAnswer('금요일은 도서관이 휴무예요',question).correct).toBe(false);
 });
 it('keeps postcode, contact information and belongings with their labels/person',()=>{
  expect(gradeAnswer('우편번호는 일이삼사오예요',q('form-reading-type-2')).correct).toBe(true);
  expect(gradeAnswer('연락처는 일이삼사오예요',q('form-reading-type-2')).correct).toBe(false);
  expect(gradeAnswer('지은 씨는 은행에 통장을 가져갈 거예요',q('form-reading-type-3')).correct).toBe(true);
  expect(gradeAnswer('민수 씨는 은행에 통장을 가져갈 거예요',q('form-reading-type-3')).correct).toBe(false);
 });
 it('keeps size, weight and quantity distinct',()=>{
  expect(gradeAnswer('이 가방은 가벼워요',q('descriptions-type-1')).correct).toBe(true);
  expect(gradeAnswer('이 가방은 작아요',q('descriptions-type-1')).correct).toBe(false);
  expect(gradeAnswer('민수 씨의 가방은 무거워요',q('description-reading-type-2')).correct).toBe(true);
  expect(gradeAnswer('민수 씨의 방은 무거워요',q('description-reading-type-2')).correct).toBe(false);
 });
 it('requires the subject of necessity rather than accepting an object particle',()=>{
  expect(gradeAnswer('시험 준비가 필요해요',q('study-words-type-3')).correct).toBe(true);
  expect(gradeAnswer('시험 준비를 필요해요',q('study-words-type-3')).correct).toBe(false);
 });
 it('uses the current notice and changed time instead of its old time',()=>{
  const question=q('notice-reading-type-4');
  expect(gradeAnswer('시험 시간은 오후 세 시예요',question).correct).toBe(true);
  expect(gradeAnswer('시험 시간은 오후 두 시예요',question).correct).toBe(false);
 });
 it('retrieves all36 new words on two days after introduction',()=>{
  const lessons=pack.lessons.filter(l=>l.unitId==='ko:unit:t19');
  for(const word of t19Rows) for(const day of [75,76]) {
   const questions=[...lessons.slice((day-73)*2,(day-73)*2+2).flatMap(l=>l.questions),...pack.assessments.filter(q=>q.id.startsWith(`ko:assessment:t19-day${day}-`))];
   expect(questions.some(q=>q.vocabIds?.includes(word.id)),`${word.id} day${day}`).toBe(true);
  }
 });
});
