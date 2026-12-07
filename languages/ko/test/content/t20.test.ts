import {describe,it,expect} from 'vitest';
import type {Question} from '@solo/content-schema';
import type {GrammarRow} from '../../src/content/manifest/topik1.ts';
import * as manifest from '../../src/content/manifest/topik1.ts';
import {hangulVocabManifest} from '../../src/content/manifest/hangul.ts';
import {t11PastForms} from '../../src/content/manifest/topik1-t11.ts';
import {t14ProposalForms} from '../../src/content/manifest/topik1-t14.ts';
import {t17AbilityForms,t17HelpForms} from '../../src/content/manifest/topik1-t17.ts';
import {t18ReasonForms,t18FutureForms} from '../../src/content/manifest/topik1-t18.ts';
import {t19ReasonForms,t19FutureForms} from '../../src/content/manifest/topik1-t19.ts';
import {t20FutureForms,sentenceVocabulary} from '../../src/content/topik1/lesson-template.ts';
import unit from '../../src/content/topik1/u20.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {scoreTest} from '@solo/core';
import {vietnameseReading} from '../../src/vietnamese-reading.ts';
import {t18Rows} from '../../src/content/manifest/topik1-t18.ts';
import {t19Rows} from '../../src/content/manifest/topik1-t19.ts';
import {resolveText} from '@solo/core';
const test=unit.tests[0]!,exam=test.exam!,questions=unit.assessments;
const reading=(n:number)=>questions[29+n]!;
const correctText=(q:typeof questions[number])=>q.kind==='choice'?resolveText(q.options[q.correctIndex]!,'vi'):'';
describe('T20 original practice exam',()=>{
 it('provides Vietnamese reading aids for every new T18/T19 word',()=>{
  for(const row of [...t18Rows,...t19Rows])expect(vietnameseReading(row.hangul),row.id).toBeTruthy();
 });
 it('offers 30 listening and40 reading, four options and100 points per section',()=>{
  expect(unit.days).toHaveLength(1);expect(unit.lessons).toHaveLength(2);
  expect(unit.lessons.flatMap(l=>l.vocabIds??[])).toEqual([]);
  expect(questions).toHaveLength(70);expect(new Set(questions.map(q=>q.id)).size).toBe(70);
  expect(exam.sections.map(s=>[s.questionIds.length,s.durationSeconds])).toEqual([[30,2400],[40,3600]]);
  for(const section of exam.sections)expect(section.questionIds.reduce((n,id)=>n+exam.weights[id]!,0)).toBe(100);
  for(const [i,q]of questions.entries()){
   expect(q.kind).toBe('choice');if(q.kind!=='choice')continue;
   expect(new Set(q.options.map(v=>resolveText(v,'vi'))).size,q.id).toBe(4);
   expect(Boolean(q.stimulus),q.id).toBe(i<30);
   for(let option=0;option<4;option++)expect(gradeAnswer(option,q).correct,q.id).toBe(option===q.correctIndex);
  }
  expect(unit.quests.find(q=>q.id.endsWith('-test'))!.minutes).toBe(100);
 });
 it('distinguishes meanings and inference, not just answer positions',()=>{
  expect(correctText(reading(6))).toBe('거예요');
  expect(correctText(reading(19))).toBe('지은 씨는 한국어를 읽을 수 있어요');
  expect(correctText(reading(22))).toBe('민수 씨의 가방은 가벼워요');
  expect(correctText(reading(35))).toBe('오전 아홉 시 이십 분');
  expect(correctText(reading(36))).toBe('십 분');
  expect(correctText(reading(40))).toBe('화요일 한국어 수업은 오후 두 시예요');
 });
 it('passes at80 points and fails at79, independent of question count',()=>{
  const flags=(ids:Set<string>)=>questions.map(q=>({questionId:q.id,correct:ids.has(q.id)}));
  // First15 weights =40, next10 x4 =40; replacing a4-point item with a3-point item yields79.
  const ids=new Set(questions.slice(0,25).map(q=>q.id));
  expect(scoreTest(flags(ids),test.passRatio,exam)).toMatchObject({points:80,passed:true});
  ids.delete(questions[24]!.id);ids.add(questions[50]!.id);
  expect(scoreTest(flags(ids),test.passRatio,exam)).toMatchObject({points:79,passed:false});
 });
 it('only uses taught lexical roots in passages, audio and answer options',()=>{
  const rows=[...hangulVocabManifest,...manifest.topik1VocabManifest];
  const known=new Set(rows.flatMap(row=>[row.hangul,...('surfaceForms'in row?row.surfaceForms??[]:[])]));
  const grammar=Object.entries(manifest).filter(([name])=>name.endsWith('GrammarManifest')).flatMap(([,value])=>(value as readonly GrammarRow[]).flatMap(row=>row.forms));
  for(const f of [...t11PastForms]){known.add(f.past);if(f.full)known.add(f.full);}
  for(const f of [...t18ReasonForms,...t19ReasonForms,...t18FutureForms,...t19FutureForms,...t20FutureForms,...t17AbilityForms,...t14ProposalForms])known.add(f.form);
  for(const f of t17HelpForms)known.add(f.form);
  for(const row of rows)if(['verb','adjective'].includes(row.pos))for(const tail of ['고','지','지만'])known.add(row.hangul.slice(0,-1)+tail);
  const endings=[...grammar,'에는','에서는','은','는','이','가','의','에','에서','을','를','와','과','도','로','으로','부터','까지','하고','예요','이에요','고','지','세요'].filter(Boolean).sort((a,b)=>b.length-a.length);
  const grammarSet=new Set(grammar),names=new Set(['민수','지은','수진','서울','부산']);
  const phrases=[...known].filter(w=>w.includes(' ')).sort((a,b)=>b.length-a.length);
  const accepts=(token:string)=>known.has(token)||grammarSet.has(token)||names.has(token)||/^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)||endings.some(end=>token.length>end.length&&token.endsWith(end)&&(known.has(token.slice(0,-end.length))||names.has(token.slice(0,-end.length))));
  const textOf=(q:Question)=>[q.passage??'',q.stimulus?.text??'',...(q.kind==='choice'?q.options.map(v=>resolveText(v,'vi')):q.acceptedAnswers)].join(' ');
  const texts=[...questions.map(q=>[q.id,textOf(q)] as const),...unit.lessons.flatMap(l=>l.questions.map(q=>[q.id,textOf(q)] as const))];
  const bad:string[]=[];
  for(const [id,text]of texts){let rest=text;for(const phrase of phrases)rest=rest.split(phrase).join(' ');
   for(const token of rest.match(/[가-힣]+/gu)??[])if(!accepts(token)&&!['열을','열어','거에요','거입니다'].includes(token))bad.push(`${id}: ${token}`);
  }
  expect([...new Set(bad)]).toEqual([]);
 });
 it('tags newly rehearsed productive future forms with their already learned lemmas',()=>{
  expect(sentenceVocabulary('밥을 먹을 거예요',20)).toContain('ko:vocab:meokda');
  expect(sentenceVocabulary('내용을 설명할 거예요',20)).toContain('ko:vocab:seolmyeonghada');
 });
});
