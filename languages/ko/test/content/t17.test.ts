import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t15OwnForms,t15RequestForms,t15GrammarManifest} from '../../src/content/manifest/topik1-t15.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t12VerbForms} from '../../src/content/manifest/topik1-t12.ts';
import {t13Forms} from '../../src/content/manifest/topik1-t13.ts';
import {t14OwnForms,t14PurposeForms,t14ProposalForms} from '../../src/content/manifest/topik1-t14.ts';
import {topik1VocabManifest,t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u17.ts';
import {t17Slugs,t17Rows,t17GrammarManifest,t17OwnForms,t17AbilityForms,t17HelpForms} from '../../src/content/manifest/topik1-t17.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {sentenceVocabulary} from '../../src/content/topik1/lesson-template.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=t17Slugs.map(s=>`t17-${s}`);
const earlier=topik1VocabManifest.filter(r=>Number(r.unitId.split(':t')[1])<17);
const prior=[t1GrammarManifest,t2GrammarManifest,t3GrammarManifest,t4GrammarManifest,t5GrammarManifest,t6GrammarManifest,t7GrammarManifest,t8GrammarManifest,t9GrammarManifest,t10GrammarManifest,t11GrammarManifest,t12GrammarManifest,t13GrammarManifest,t14GrammarManifest,t15GrammarManifest].flatMap(rows=>rows.flatMap(r=>r.forms));
const comprehensionListening={
 'ko:question:t17-listen-actions-pick-1':{heard:'라디오를 꺼 주세요',answer:'라디오'},
 'ko:question:t17-read-hours-pick-1':{heard:'도서관은 오후 여섯 시에 문을 닫아요',answer:'오후'},
 'ko:question:t17-read-abilities-pick-1':{heard:'저는 요리할 수 없어요',answer:'요리할 수 없어요'},
 'ko:question:t17-consolidation-pick-1':{heard:'창문을 닫아 주세요',answer:'닫아요'},
 'ko:assessment:t17-day67-assessment-21':{heard:'라디오를 켜 주세요',answer:'라디오를 켜요'},
 'ko:assessment:t17-day68-assessment-38':{heard:'저는 문을 열 수 없어요',answer:'문을 열 수 없어요'},
};
registerTopikSuite({name:'T17',unitId:'ko:unit:t17',slugs,schedule,days:[65,66,67,68],wordCount:14,vocabRows:t17Rows,earlierRows:earlier,grammarRows:t17GrammarManifest,reviewOnlyLessons:slugs.slice(4),comprehensionListening,
 inflections:[...t11PastForms.map(f=>({lemma:f.vocabHeadword??f.lemma,forms:[f.past,...(f.full?[f.full]:[])],at:-1})),...t12VerbForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.formal,f.formalQuestion,...('alternative'in f?[f.alternative]:[])],at:-1})),{lemma:'결혼하다',forms:['결혼했어요','결혼하였어요'],at:-1},...t13Forms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion,f.lemma.slice(0,-1)+'지만'],at:-1})),...t14OwnForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.past,f.formal,f.formalQuestion],at:-1})),...[...t14PurposeForms,...t14ProposalForms].map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...t15OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:-1})),...t15RequestForms.map(f=>({lemma:f.lemma,forms:[f.polite,f.alternative,f.formal,f.formalQuestion,f.formalRequest],at:-1})),...t17OwnForms.map(f=>({lemma:f.lemma,forms:[f.formal,f.formalQuestion],at:f.at})),...t17AbilityForms.map(f=>({lemma:f.lemma,forms:[f.form],at:f.at})),...t17HelpForms.map(f=>({lemma:f.lemma,forms:[f.form,f.formal,f.formalQuestion,f.formalRequest],at:f.at}))],
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...prior,...t17GrammarManifest.slice(0,i+1).flatMap(r=>r.forms)]])),
 wrongForms:['달아요','쉽어요','열을','도와줘'],names:['민수','지은','수진','서울','부산'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i<2?'vocabulary':i<4?'grammar':i===4?'listening':'reading'])),
 checkpoint:{day:68,counts:[4,4,12],reviews:[['Ôn ngày 65',4],['Ôn ngày 66',4],['Ôn T11–T15',4]]},dailyDays:[65,66,67],unitFile:'languages/ko/src/content/topik1/u17.ts',strictSpacingIds:['ko:question:t17-ability-type-4'],
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|한|두|세|네|다섯|여섯|일곱|여덟|아홉)?$/u.test(token)||[...earlier,...t17Rows.filter(r=>slugs.indexOf(r.lessonSlug)<=at)].some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(tail=>token===r.hangul.slice(0,-1)+tail)),
});
const q=(slug:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:t17-${slug}`)!;
describe('T17 everyday actions and difficulty',()=>{
 it('keeps switching on distinct from opening a door and from switching off',()=>{
  const question=q('everyday-controls-type-1');
  expect(gradeAnswer('저는 컴퓨터를 켜요',question).correct).toBe(true);
  expect(gradeAnswer('저는 컴퓨터를 꺼요',question).correct).toBe(false);
  expect(gradeAnswer('저는 컴퓨터를 열어요',question).correct).toBe(false);
 });
 it('keeps the irregular adjective and the requested meaning',()=>{
  const question=q('difficulty-type-2');
  expect(gradeAnswer('한국어는 어려워요',question).correct).toBe(true);
  expect(gradeAnswer('한국어는 어렵어요',question).correct).toBe(false);
  expect(gradeAnswer('한국어는 쉬워요',question).correct).toBe(false);
 });
});
describe('T17 ability and requests',()=>{
 it('preserves negative ability instead of accepting a wish or positive ability',()=>{
  const question=q('ability-type-2');
  expect(gradeAnswer('저는 자전거를 고칠 수 없어요',question).correct).toBe(true);
  expect(gradeAnswer('저는 자전거를 고칠 수 없습니다',question).correct).toBe(true);
  for(const answer of ['저는 자전거를 고칠 수 있어요','저는 자전거를 고치고 싶어요','저는 자전거를 고쳐 주세요']) expect(gradeAnswer(answer,question).correct,answer).toBe(false);
 });
 it('checks bound-noun spacing in the explicit writing task and preserves ㄹ',()=>{
  const question=q('ability-type-4');
  expect(gradeAnswer('저는 문을 열 수 있어요',question).correct).toBe(true);
  expect(gradeAnswer('저는 문을 열수 있어요',question).correct).toBe(false);
  expect(gradeAnswer('저는 문을 열을 수 있어요',question).correct).toBe(false);
 });
 it('accepts a formal help request but rejects a descriptive honorific or opposite action',()=>{
  const question=q('help-requests-type-4');
  expect(gradeAnswer('컴퓨터를 켜 주십시오',question).correct).toBe(true);
  expect(gradeAnswer('컴퓨터를 켜주세요',question).correct).toBe(true);
  expect(gradeAnswer('컴퓨터를 켜 주십니다',question).correct).toBe(false);
  expect(gradeAnswer('컴퓨터를 꺼 주세요',question).correct).toBe(false);
 });
 it('does not replace heard speech with another register in dictation',()=>{
  const question=q('help-requests-type-1');
  expect(gradeAnswer('이 방법을 설명해 주세요',question).correct).toBe(true);
  expect(gradeAnswer('이 방법을 설명해 주십시오',question).correct).toBe(false);
 });
});
describe('T17 reading and vocabulary retention',()=>{
 it('does not confuse ten o’clock 열 with the ability form of opening 열 수',()=>{
  expect(sentenceVocabulary('오전 열 시에 만나요',17)).not.toContain('ko:vocab:yeolda');
  expect(sentenceVocabulary('문을 열 수 있어요',17)).toContain('ko:vocab:yeolda');
 });
 it('reads the named place and closing time, not another row or opening hour',()=>{
  const question=q('read-hours-type-2');
  expect(gradeAnswer('도서관은 오후 여섯 시에 문을 닫아요',question).correct).toBe(true);
  expect(gradeAnswer('도서관은 오후 여덟 시에 문을 닫아요',question).correct).toBe(false);
  expect(gradeAnswer('도서관은 오전 아홉 시에 문을 열어요',question).correct).toBe(false);
 });
 it('keeps the person and polarity of an ability profile',()=>{
  const question=q('read-abilities-type-2');
  expect(gradeAnswer('민수 씨는 컴퓨터를 사용할 수 없어요',question).correct).toBe(true);
  expect(gradeAnswer('지은 씨는 컴퓨터를 사용할 수 없어요',question).correct).toBe(false);
  expect(gradeAnswer('민수 씨는 컴퓨터를 사용할 수 있어요',question).correct).toBe(false);
 });
 it('retrieves every new word on two distinct days after introduction without adding words at the tail',()=>{
  const lessons=pack.lessons.filter(l=>l.unitId==='ko:unit:t17');
  for(const word of t17Rows) for(const day of [67,68]) {
   const questions=[...lessons.slice((day-65)*2,(day-65)*2+2).flatMap(l=>l.questions),...pack.assessments.filter(q=>q.id.startsWith(`ko:assessment:t17-day${day}-`))];
   expect(questions.some(q=>q.vocabIds?.includes(word.id)),`${word.id} day${day}`).toBe(true);
  }
  expect(lessons.slice(4).flatMap(l=>l.vocabIds??[])).toEqual([]);
 });
});
