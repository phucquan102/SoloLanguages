import { describe, expect, it } from 'vitest';
import { scoreTest } from '@solo/core';
import pack from '../../src/content/index.ts';
import { fullTopik2Exam } from '../../src/content/topik-exams/full-topik2.ts';

const exam = fullTopik2Exam.exam!;
const questions = new Map(pack.assessments.map(q => [q.id, q]));

describe('full TOPIK II paper-format mock', () => {
 it('has 104 unique assessment ids in listening, writing and reading order and totals 300 points', () => {
  expect(exam.sections.map(s => s.questionIds.length)).toEqual([50, 4, 50]);
  expect(exam.sections.map(s => s.durationSeconds / 60)).toEqual([60, 50, 70]);
  expect(exam.selfScoredWriting).toEqual(exam.sections[1]?.questionIds);
  expect(new Set(fullTopik2Exam.questionIds).size).toBe(104);
  expect(exam.sections.map(s => s.questionIds.reduce((sum, id) => sum + exam.weights[id]!, 0))).toEqual([100, 100, 100]);
  expect(exam.selfScoredWriting?.map(id => exam.weights[id])).toEqual([10, 10, 30, 50]);
  expect(pack.days?.some(day => day.testId === fullTopik2Exam.id)).toBe(false);
 });

 it('provides four distinct choices and explanations for every objective question and writing models within their limits', () => {
  for (const [index, section] of exam.sections.entries()) {
   for (const id of section.questionIds) {
    const q = questions.get(id)!;
    expect(q.explanations, id).toBeDefined();
    if (index === 1) { expect(q.kind).toBe('typed'); continue; }
    expect(q.kind).toBe('choice');
    if (q.kind !== 'choice') continue;
    expect(new Set(q.options).size, id).toBe(4);
    if (index === 0) expect(q.stimulus?.text, id).toBeTruthy();
    else expect(q.passage, id).toBeTruthy();
   }
  }
  for (const [number, min, max] of [[53, 200, 300], [54, 600, 700]] as const) {
   const q = questions.get('ko:assessment:topik2-pbt-w' + number);
   if (q?.kind !== 'typed') throw new Error('Missing essay');
   const chars = [...q.acceptedAnswers[0]!.replaceAll('\n', '')].length;
   expect(chars, String(number)).toBeGreaterThanOrEqual(min);
   expect(chars, String(number)).toBeLessThanOrEqual(max);
  }
 });

 it('gives the correct automatic points per skill without assigning essay points', () => {
  const answers = fullTopik2Exam.questionIds.map(questionId => ({ questionId, correct: !exam.selfScoredWriting?.includes(questionId) }));
  const score = scoreTest(answers, undefined, exam);
  expect(score.points).toBe(200);
  expect(score.sectionScores?.map(s => s.points)).toEqual([100, 0, 100]);
 });
});

it('uses independent questions and source material for the full mock and Grade 3 final', () => {
  const final = pack.tests!.find(test => test.id === 'ko:test:s3u12-day48')!;
  const source = (id: string) => {
    const q = questions.get(id)!;
    return (q.stimulus?.text ?? q.passage ?? '').normalize('NFC').replace(/[\s\p{P}]/gu, '');
  };
  const seen = new Set(final.questionIds.map(source));
  for (const id of fullTopik2Exam.questionIds) {
    expect(final.questionIds).not.toContain(id);
    expect(source(id), id).not.toBe('');
    expect(seen.has(source(id)), id).toBe(false);
  }
});

it('has listening every study day and appends one item only where needed', () => {
  const additions = new Set<string>();
  for (const day of pack.days!) {
    const test = pack.tests!.find(test => test.id === day.testId)!;
    const audio = test.questionIds.map(id => questions.get(id)!).filter(q => q.stimulus?.kind === 'audio');
    expect(audio.length, test.id).toBeGreaterThan(0);
    for (const q of audio.filter(item => item.id.startsWith('ko:assessment:daily-listen-'))) {
      expect(q.id).toBe(test.id.replace('ko:test:', 'ko:assessment:daily-listen-'));
      expect(test.questionIds.at(-1)).toBe(q.id);
      expect(audio).toHaveLength(1);
      expect(q.explanations).toBeDefined();
      expect(q.kind).toBe('choice');
      if (q.kind === 'choice') {
        expect(new Set(q.options.map(option => JSON.stringify(option))).size).toBe(3);
        expect(q.options[q.correctIndex]).toBeDefined();
      }
      additions.add(q.id);
    }
  }
  expect(additions.size).toBe(96);
});
