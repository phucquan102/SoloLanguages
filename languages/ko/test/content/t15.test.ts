import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t15Slugs,t15Rows,t15OwnForms,t15RequestForms,t15GrammarManifest} from '../../src/content/manifest/topik1-t15.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {t13Forms} from '../../src/content/manifest/topik1-t13.ts';
import {t14OwnForms,t14PurposeForms,t14ProposalForms} from '../../src/content/manifest/topik1-t14.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u15.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t15Slugs.map(s=>`t15-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<15);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
registerTopikSuite({name:'T15',unitId:'ko:unit:t15',slugs,schedule,days:[57,58,59,60],wordCount:43,vocabRows:t15Rows,earlierRows:earlier,grammarRows:t15GrammarManifest,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...t14OwnForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion],at:-1})),...[...t14PurposeForms,...t14ProposalForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t15OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:f.at})),...t15RequestForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.alternative,f.formal,f.formalQuestion,f.formalRequest],at:f.at}))],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t15GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['지하철으로','노선로','오른쪽로','길으로','앉세요','읽세요','걷으세요','자전거으로','길으로'],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i===7?'reading':[0,1,4].includes(i)?'grammar':'vocabulary'])),
 checkpoint:{day:60,counts:[4,4,12],reviews:[['Ôn ngày 57',3],['Ôn ngày 58',3],['Ôn ngày 59',3],['Ôn T14',3]]},dailyDays:[57,58,59],unitFile:'languages/ko/src/content/topik1/u15.ts',
 // Recombine the native cardinals and bound hour forms taught in T4, including 열한.
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|한|두|세|네|다섯|여섯|일곱|여덟|아홉)?$/u.test(token)||[...earlier,...t15Rows.filter(r=>slugs.indexOf(r.lessonSlug)<=at)].some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t15-${slug}`)!;
describe('T15 transport and time',()=>{
 it('keeps the ㄹ exception and the requested means of transport',()=>{
  expect(gradeAnswer('저는 지하철로 회사에 가요',q('transport-type-2')).correct).toBe(true);
  expect(gradeAnswer('저는 지하철으로 회사에 가요',q('transport-type-2')).correct).toBe(false);
  expect(gradeAnswer('저는 택시로 회사에 가요',q('transport-type-2')).correct).toBe(false);
 });
 it('preserves endpoints and duration instead of accepting a clock time',()=>{
  expect(gradeAnswer('집에서 회사까지 한 시간 걸려요',q('travel-time-type-2')).correct).toBe(true);
  expect(gradeAnswer('회사에서 집까지 한 시간 걸려요',q('travel-time-type-2')).correct).toBe(false);
  expect(gradeAnswer('오전 아홉 시 이십 분이에요',q('travel-time-type-4')).correct).toBe(false);
 });
});
describe('T15 speech acts',()=>{
 it('accepts a matching formal request and rejects formal statements/questions',()=>{
  const question=q('polite-requests-type-2');
  expect(question.extensions?.['ko:speech-act']).toBe('request');
  expect(gradeAnswer('여기에 앉으십시오',question).correct).toBe(true);
  expect(gradeAnswer('여기에 앉으십니다',question).correct).toBe(false);
  expect(gradeAnswer('여기에 앉으십니까',question).correct).toBe(false);
 });
 it('keeps a descriptive honorific statement separate from a request',()=>{
  const question=q('polite-requests-type-4');
  expect(gradeAnswer('선생님께서 버스를 타세요',question).correct).toBe(true);
  expect(gradeAnswer('선생님께서 버스를 타십니다',question).correct).toBe(true);
  expect(gradeAnswer('선생님께서 버스를 타십시오',question).correct).toBe(false);
 });
 it('keeps the exact heard request instead of another valid register or contraction',()=>{
  expect(gradeAnswer('버스를 타세요',q('polite-requests-type-1')).correct).toBe(true);
  expect(gradeAnswer('버스를 타셔요',q('polite-requests-type-1')).correct).toBe(false);
  expect(gradeAnswer('버스를 타십시오',q('polite-requests-type-1')).correct).toBe(false);
 });
 it('accepts the standard 셔요 alternative in writing but keeps the requested action',()=>{
  expect(gradeAnswer('여기에 앉으셔요',q('polite-requests-type-2')).correct).toBe(true);
  expect(gradeAnswer('여기에서 기다리십시오',q('polite-requests-type-3')).correct).toBe(true);
  expect(gradeAnswer('교차로에서 직진하십시오',q('crossings-type-2')).correct).toBe(true);
  expect(gradeAnswer('교차로에서 직진합니다',q('crossings-type-2')).correct).toBe(false);
 });
});
describe('T15 route and transfer reading',()=>{
 it('preserves destination, direction, distance and request meaning',()=>{
  const distance=q('route-reading-type-3'),request=q('route-reading-type-4');
  expect(gradeAnswer('역에서 도서관까지의 거리는 삼백 미터예요',distance).correct).toBe(true);
  expect(gradeAnswer('역에서 학교까지의 거리는 삼백 미터예요',distance).correct).toBe(false);
  expect(gradeAnswer('역에서 학교까지 왼쪽으로 이백 미터 가십시오',request).correct).toBe(true);
  expect(gradeAnswer('역에서 학교까지 왼쪽으로 이백 미터 가십니다',request).correct).toBe(false);
  expect(gradeAnswer('역에서 학교까지 오른쪽으로 이백 미터 가세요',request).correct).toBe(false);
 });
 it('uses the named traveler and transfer point in the notice',()=>{
  expect(gradeAnswer('지은 씨는 공항에서 버스를 갈아타요',q('transfers-type-4')).correct).toBe(true);
  expect(gradeAnswer('민수 씨는 공항에서 버스를 갈아타요',q('transfers-type-4')).correct).toBe(false);
  expect(gradeAnswer('지은 씨는 역에서 버스를 갈아타요',q('transfers-type-4')).correct).toBe(false);
 });
});
