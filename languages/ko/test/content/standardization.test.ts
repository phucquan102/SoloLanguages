import {describe,it,expect}from'vitest';
import pack from '../../src/content/index.ts';
import {assessmentPolicy,checkKoreanStandardization}from '../../src/content/exam-standard.ts';
import {analyzePilot}from '../../src/content/pilot-analysis.ts';
import {gradeAnswer}from '../../src/grading.ts';
import {vietnameseReading}from '../../src/vietnamese-reading.ts';
import {t22Rows}from '../../src/content/manifest/topik1-t22.ts';
const q=(id:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:${id}`)!;
describe('source-based elementary standardization',()=>{
 it('covers the newly reviewed concepts and checks the mixed-format practice blueprint',()=>expect(checkKoreanStandardization(pack)).toEqual([]));
 it('does not label editorial cognitive demand as measured difficulty',()=>{
  expect(assessmentPolicy.calibration).toBe('unmeasured');expect(assessmentPolicy.officialPrediction).toBe(false);
  const report=analyzePilot([],{},[]);expect(report).toMatchObject({status:'unmeasured',participants:0,officialScorePrediction:false});
 });
 it('detects removal of a taught concept, picture choices or an inference passage',()=>{
  const missing={...pack,lessons:pack.lessons.filter(l=>l.id!=='ko:lesson:t21-recipients')};expect(checkKoreanStandardization(missing).some(i=>i.message.includes('recipient'))).toBe(true);
  const damaged={...pack,assessments:pack.assessments.map(q=>q.id==='ko:assessment:t20-day77-pbt-l01'?{...q,optionImages:undefined}:q.id==='ko:assessment:t20-day77-pbt-r35'?{...q,passage:undefined}:q)};
  expect(checkKoreanStandardization(damaged as typeof pack).some(i=>i.message.includes('illustrations'))).toBe(true);expect(checkKoreanStandardization(damaged as typeof pack).some(i=>i.message.includes('Inference'))).toBe(true);
 });
 it('keeps recipient roles and distinguishes intentions from completed actions',()=>{
  expect(gradeAnswer('저는 수진 씨에게 책을 보내요',q('t21-recipients-type-1')).correct).toBe(true);
  expect(gradeAnswer('수진 씨는 저에게 책을 보내요',q('t21-recipients-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 내일 친구에게 편지를 보내려고 해요',q('t21-intentions-type-1')).correct).toBe(true);
  expect(gradeAnswer('저는 내일 친구에게 편지를 보냈어요',q('t21-intentions-type-1')).correct).toBe(false);
 });
 it('does not accept statements for a joint suggestion or non-action for inability',()=>{
  expect(gradeAnswer('같이 도서관에 갑시다',q('t21-suggestions-type-1')).correct).toBe(true);
  expect(gradeAnswer('같이 도서관에 갑니다',q('t21-suggestions-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 오늘 편지를 안 보내요',q('t21-cannot-type-1')).correct).toBe(false);
 });
 it('keeps choice, willingness and nominalization distinct, including strict spacing',()=>{
  expect(gradeAnswer('저는 메시지를 읽을래요',q('t22-choices-type-1')).correct).toBe(true);expect(gradeAnswer('저는 메시지를 읽었어요',q('t22-choices-type-1')).correct).toBe(false);
  expect(gradeAnswer('제가 다시 전화하겠습니다',q('t22-commitments-type-2')).correct).toBe(true);expect(gradeAnswer('제가 다시 전화했어요',q('t22-commitments-type-2')).correct).toBe(false);
  expect(gradeAnswer('저는 선물을 만드는 것을 좋아해요',q('t22-activities-type-2')).correct).toBe(true);expect(gradeAnswer('저는 선물을 만드는것을 좋아해요',q('t22-activities-type-2')).correct).toBe(false);
 });
 it('provides a Vietnamese reading aid and two later review days for each new phone word',()=>{
  for(const row of t22Rows){expect(vietnameseReading(row.hangul),row.id).toBeTruthy();for(const day of [84,85]){
   const lessons=pack.lessons.filter(l=>l.id.startsWith('ko:lesson:t22-')).slice((day-82)*2,(day-82)*2+2);
   expect(lessons.flatMap(l=>l.questions).some(q=>q.vocabIds?.includes(row.id)),`${row.id} day${day}`).toBe(true);
  }}
 });
});
describe('pilot statistics, not simulated calibration',()=>{
 const questions=pack.assessments.slice(0,2).map((q,i)=>({...q,id:`p${i}`,kind:'choice' as const,options:['yes','no'],correctIndex:0}));
 it('computes observed facility and corrected discrimination without disclosing participant keys',()=>{
  const people=[0,0,1,1].map((n,i)=>({key:`learner-${i}`,answers:[{questionId:'p0',input:n},{questionId:'p1',input:1-n}]}));
  const report=analyzePilot(questions,{p0:2,p1:3},people);
  expect(report.status).toBe('pilot-only');expect(report.items[0]).toMatchObject({n:4,correct:2,facility:0.5,itemRestCorrelation:-1,optionCounts:[2,2]});expect(report.items[0]!.flags).toContain('review-negative-discrimination');
  expect(JSON.stringify(report)).not.toContain('learner-');
 });
 it('counts omissions and leaves unidentifiable discrimination null',()=>{
  const report=analyzePilot(questions,{p0:2,p1:3},[{key:'a',answers:[{questionId:'p0',input:0}]},{key:'b',answers:[{questionId:'p0',input:0}]}]);
  expect(report.items[1]).toMatchObject({omitted:2,facility:0,itemRestCorrelation:null});expect(report.items[0]!.flags).toContain('small-sample');
 });
 it('rejects duplicate learners, repeated answers and foreign question ids',()=>{
  expect(()=>analyzePilot(questions,{p0:2,p1:3},[{key:'x',answers:[]},{key:'x',answers:[]}])).toThrow();
  expect(()=>analyzePilot(questions,{p0:2,p1:3},[{key:'x',answers:[{questionId:'p0',input:0},{questionId:'p0',input:1}]}])).toThrow();
  expect(()=>analyzePilot(questions,{p0:2,p1:3},[{key:'x',answers:[{questionId:'foreign',input:0}]}])).toThrow();
 });
});
