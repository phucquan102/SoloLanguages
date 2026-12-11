import { describe, expect, it } from 'vitest';
import pack from '../../src/content/index.ts';

const assessmentById = new Map(pack.assessments.map(question => [question.id, question]));
const testById = new Map(pack.tests?.map(test => [test.id, test]));

describe('TOPIK I transfer practice', () => {
  it('adds listening and reading to eight existing grade 1 checkpoints', () => {
    const upgraded = pack.tests!.filter(test => test.questionIds.some(id => id.endsWith('-transfer-listen')));
    expect(upgraded).toHaveLength(8);
    for (const test of upgraded) {
      expect(test.kind).toBe('unit');
      expect(test.questionIds).toHaveLength(20);
      const [audio] = test.questionIds.filter(id => id.endsWith('-transfer-listen'));
      const [reading] = test.questionIds.filter(id => id.endsWith('-transfer-read'));
      expect(assessmentById.get(audio!)?.stimulus?.text).toMatch(/[가-힣]/u);
      expect(assessmentById.get(reading!)?.passage).toMatch(/[가-힣]/u);
    }
  });

  it('ends grade 2 with a separate exam using previously unseen stimuli', () => {
    const id = 'ko:test:s2u16-day64';
    const test = testById.get(id)!;
    expect(pack.days?.find(day => day.testId === id)).toMatchObject({ day: 64, stageId: 'ko:stage:topik2' });
    expect(test.exam?.passPoints).toBe(140);
    const sections = test.exam!.sections;
    expect(sections.map(section => section.questionIds.length)).toEqual([30, 40]);
    expect(sections.map(section => section.durationSeconds)).toEqual([2400, 3600]);
    expect(sections.map(section => section.questionIds.reduce((sum, id) => sum + test.exam!.weights[id]!, 0))).toEqual([100, 100]);
    const examIds = new Set(test.questionIds);
    const normalize = (text: string) => text.replace(/[^가-힣]/gu, '');
    const practice = new Set([
      ...pack.assessments.filter(question => !examIds.has(question.id)),
      ...pack.lessons.flatMap(lesson => lesson.questions),
    ].flatMap(question => [question.passage, question.stimulus?.text].filter((text): text is string => Boolean(text))).map(normalize));
    for (const [index, section] of sections.entries()) {
      const sources = section.questionIds.map(id => {
        const question = assessmentById.get(id)!;
        expect(question.kind).toBe('choice');
        if (question.kind === 'choice') expect(question.options).toHaveLength(4);
        const source = index === 0 ? question.stimulus?.text : question.passage;
        expect(source).toMatch(/[가-힣]/u);
        return normalize(source!);
      });
      expect(sources.every(source => !practice.has(source))).toBe(true);
      expect(new Set(sources).size).toBeGreaterThan(20);
    }
  });
});
