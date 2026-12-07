#!/usr/bin/env node
import {readFile}from'node:fs/promises';
import {z}from'zod';
import {audioKey}from'@solo/core';
import pack from '../src/content/index.ts';
import {assessmentPolicy,elementaryAnchors,checkKoreanStandardization}from'../src/content/exam-standard.ts';
import {analyzePilot}from'../src/content/pilot-analysis.ts';
const test=pack.tests.find(t=>t.id==='ko:test:t20-day77');
const questions=test.questionIds.map(id=>pack.assessments.find(q=>q.id===id));
const fingerprint=audioKey('practice-a',JSON.stringify({exam:test.exam,questions}));
const args=process.argv.slice(2),path=args.find(a=>a.startsWith('--pilot='))?.slice(8);
if(args.some(a=>!a.startsWith('--pilot=')))throw new Error('Usage: --pilot=/path/to/pilot.json (optional)');
let participants=[];
if(path){
 const input=z.strictObject({fingerprint:z.literal(fingerprint),participants:z.array(z.strictObject({key:z.string().min(1).max(200),answers:z.array(z.strictObject({questionId:z.string().min(1),input:z.union([z.string().max(4000),z.number().int().min(0).max(1000)])})).max(70)})).max(10000)}).parse(JSON.parse(await readFile(path,'utf8')));
 participants=input.participants;
}
const issues=checkKoreanStandardization(pack);
console.log(JSON.stringify({policy:assessmentPolicy,fingerprint,coverage:elementaryAnchors.map(({key,lesson,scope})=>({key,lessonId:`ko:lesson:${lesson}`,scope})),itemTypes:questions.reduce((counts,q)=>{const kind=q.extensions['ko:exam-item'].kind;counts[kind]=(counts[kind]??0)+1;return counts;},{}),issues,pilot:analyzePilot(questions,test.exam.weights,participants)},null,2));
if(issues.length)process.exitCode=1;
