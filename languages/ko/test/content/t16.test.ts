import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t15OwnForms,t15RequestForms,t15GrammarManifest} from '../../src/content/manifest/topik1-t15.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {t13Forms} from '../../src/content/manifest/topik1-t13.ts';
import {t14OwnForms,t14PurposeForms,t14ProposalForms} from '../../src/content/manifest/topik1-t14.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u16.ts';
import {t16Slugs,t16Rows,t16GrammarManifest} from '../../src/content/manifest/topik1-t16.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t16Slugs.map(s=>`t16-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<16);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest,t15GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
const comprehensionListening={
 'ko:question:t16-listen-reply-pick-1':{heard:'어디에 가요',answer:'학교에 가요'},
 'ko:question:t16-listen-detail-pick-1':{heard:'사과 세 개하고 우유 두 병 주세요',answer:'사과 세 개'},
 'ko:question:t16-read-notice-pick-1':{heard:'월요일에 수업이 없어요',answer:'월요일'},
 'ko:question:t16-read-schedule-pick-1':{heard:'화요일 오후 세 시에 도서관에서 만나요',answer:'오후'},
 'ko:question:t16-read-route-pick-1':{heard:'학교 앞 정류장에서 갈아타요',answer:'학교'},
 'ko:question:t16-read-message-pick-1':{heard:'미안해요 토요일은 시간이 없어요',answer:'토요일'},
 'ko:question:t16-mixed-review-pick-1':{heard:'저는 어제 도서관에서 공부했어요',answer:'도서관'},
 'ko:question:t16-self-check-pick-1':{heard:'역에서 학교까지 이십오 분 걸려요',answer:'이십오 분'},
 'ko:assessment:t16-day61-assessment-1':{heard:'집에서 학교까지 얼마나 걸려요',answer:'십오 분 걸려요'},
 'ko:assessment:t16-day61-assessment-5':{heard:'사과 두 개하고 우유 네 병 주세요',answer:'우유 네 병'},
 'ko:assessment:t16-day64-assessment-36':{heard:'일요일 오전 아홉 시에 공원에서 만나요',answer:'공원'},
};
registerTopikSuite({name:'T16',unitId:'ko:unit:t16',slugs,schedule,days:[61,62,63,64],wordCount:0,vocabRows:t16Rows,earlierRows:earlier,grammarRows:t16GrammarManifest,reviewOnlyLessons:slugs,comprehensionListening,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...t14OwnForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion],at:-1})),...[...t14PurposeForms,...t14ProposalForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t15OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t15RequestForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.alternative,f.formal,f.formalQuestion,f.formalRequest],at:-1}))],
 formsAfter:Object.fromEntries(slugs.map(s=>[s,prior])),
 wrongForms:[],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i<2?'listening':i===6?'grammar':'reading'])),
 checkpoint:{day:64,counts:[4,4,12],reviews:[['Ôn T1–T5',4],['Ôn T6–T10',4],['Ôn T11–T15',4]]},dailyDays:[61,62,63],unitFile:'languages/ko/src/content/topik1/u16.ts',
 acceptToken:(token)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|한|두|세|네|다섯|여섯|일곱|여덟|아홉)?$/u.test(token)||earlier.some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t16-${slug}`)!;
describe('T16 comprehension and capstone integrity',()=>{
 it('asks for a suitable reply rather than a copy of the question',()=>{
  const question=q('listen-reply-pick-1');
  expect(question.stimulus?.text).toBe('어디에 가요');
  expect(gradeAnswer(0,question).correct).toBe(true);
  expect(gradeAnswer(1,question).correct).toBe(false);
  expect(gradeAnswer(2,question).correct).toBe(false);
 });
 it('extracts the quantity of the requested object instead of swapping the objects',()=>{
  const question=q('listen-detail-pick-1');
  expect(question.stimulus?.text).toContain('사과 세 개하고 우유 두 병');
  expect(gradeAnswer(0,question).correct).toBe(true);
  expect(gradeAnswer(1,question).correct).toBe(false);
 });
 it('requires the current notice and the named person, not a plausible mixture',()=>{
  const question=q('read-schedule-type-2');
  expect(gradeAnswer('수진 씨는 화요일 오후 세 시에 도서관에 가요',question).correct).toBe(true);
  expect(gradeAnswer('수진 씨는 화요일 오후 두 시에 도서관에 가요',question).correct).toBe(false);
  expect(gradeAnswer('민수 씨는 화요일 오후 세 시에 도서관에 가요',question).correct).toBe(false);
 });
 it('preserves route endpoints, side, measure and request intention',()=>{
  const question=q('read-route-type-3');
  expect(gradeAnswer('역에서 학교까지 오른쪽으로 이백 미터 가십시오',question).correct).toBe(true);
  for(const answer of ['역에서 학교까지 왼쪽으로 이백 미터 가세요','역에서 공원까지 오른쪽으로 이백 미터 가세요','역에서 학교까지 오른쪽으로 이백 분 가세요','역에서 학교까지 오른쪽으로 이백 미터 가십니다']) expect(gradeAnswer(answer,question).correct,answer).toBe(false);
 });
 it('keeps a refusal on its stated date and a proposal distinct from a statement',()=>{
  const refusal=q('read-message-type-2'),proposal=q('read-message-type-3');
  expect(gradeAnswer('민수 씨는 토요일에 시간이 없어요',refusal).correct).toBe(true);
  expect(gradeAnswer('민수 씨는 일요일에 시간이 없어요',refusal).correct).toBe(false);
  expect(gradeAnswer('일요일에 같이 테니스를 할까요',proposal).correct).toBe(true);
  expect(gradeAnswer('일요일에 같이 테니스를 합니까',proposal).correct).toBe(false);
 });
 it('retrieves the fourteen final T15 words on two later days with real question use',()=>{
  const last=topik1VocabManifest.filter(r=>r.unitId==='ko:unit:t15').slice(-14);
  const lessons=pack.lessons.filter(l=>l.unitId==='ko:unit:t16');
  for(const word of last) for(const day of [61,62]) {
   const questions=[...lessons.slice((day-61)*2,(day-61)*2+2).flatMap(l=>l.questions),...pack.assessments.filter(q=>q.id.startsWith(`ko:assessment:t16-day${day}-`))];
   expect(questions.some(q=>q.vocabIds?.includes(word.id)),`${word.id} day${day}`).toBe(true);
  }
 });
 it('labels practice as original short learning tasks without promising an exam score',()=>{
  const lesson=pack.lessons.find(l=>l.id==='ko:lesson:t16-listen-reply')!;
  expect(JSON.stringify(lesson.blocks)).toContain('không phải đề TOPIK đầy đủ');
  expect(JSON.stringify(lesson.blocks)).toContain('không quy đổi thành cấp TOPIK');
  expect(t16Rows).toHaveLength(0);
 });
});
