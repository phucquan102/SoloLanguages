import { describe, expect, it } from 'vitest';
import { createGrader, gradeOutcome } from '../src/index.ts';
import { choice, typed } from './fixtures.ts';

const textTools = { compareAnswer: (input: string, accepted: readonly string[]) => ({ correct: accepted.includes(input.trim().toLowerCase()) }) };

describe('createGrader', () => {
  it('falls back to textTools.compareAnswer for typed questions and the index for choices', () => {
    const grade = createGrader({ textTools });
    expect(grade(typed('t', ['hello']), ' Hello ')).toBe(true);
    expect(grade(typed('t', ['hello']), 'bye')).toBe(false);
    expect(grade(choice('c', 1), 1)).toBe(true);
    expect(grade(choice('c', 1), 0)).toBe(false);
  });
  it('prefers the module grader and passes the raw input and question', () => {
    const calls: unknown[][] = [];
    const grade = createGrader({
      textTools: { compareAnswer: () => ({ correct: false }) },
      grade: (input, question) => { calls.push([input, question.id]); return { correct: true }; },
    });
    expect(grade(typed('t', ['x']), 'anything')).toBe(true);
    expect(grade(choice('c'), 2)).toBe(true);
    expect(calls).toEqual([['anything', 't'], [2, 'c']]);
  });
  it('fails closed: blank, wrong type, and throwing graders are incorrect', () => {
    const grade = createGrader({ textTools });
    expect(grade(typed('t', ['']), '   ')).toBe(false);
    expect(grade(choice('c'), 'b' as never)).toBe(false);
    expect(grade(typed('t', ['a']), 3 as never)).toBe(false);
    const boom = createGrader({ textTools, grade: () => { throw new Error('bad'); } });
    expect(boom(typed('t', ['a']), 'a')).toBe(false);
    expect(boom(choice('c'), 1)).toBe(false);
  });
});

describe('near-miss feedback', () => {
  const note = { kind: 'note', message: { vi: 'Chính tả chuẩn là 예요.' } } as const;
  it('passes a well-formed feedback of the module through, and keeps the boolean grader unchanged', () => {
    const grade = createGrader({ textTools, grade: () => ({ correct: false, feedback: note }) });
    expect(grade(typed('t', ['x']), 'y')).toBe(false);
    expect(gradeOutcome(grade, typed('t', ['x']), 'y')).toEqual({ correct: false, feedback: note });
    const nudge = { kind: 'nudge', message: { vi: 'Đúng!' } } as const;
    expect(gradeOutcome(createGrader({ textTools, grade: () => ({ correct: true, feedback: nudge }) }), typed('t', ['x']), 'y')).toEqual({ correct: true, feedback: nudge });
    expect(gradeOutcome(createGrader({ textTools, grade: () => ({ correct: true, feedback: nudge }) }), choice('c', 1), 1).feedback).toEqual(nudge);
  });
  it('drops a malformed feedback, and has none for modules without one or for blank input', () => {
    for (const feedback of [{ kind: 'shout', message: { vi: 'x' } }, { kind: 'note', message: {} }, { kind: 'note', message: { vi: 3 } }, 'text', null]) {
      expect(gradeOutcome(createGrader({ textTools, grade: () => ({ correct: true, feedback: feedback as never }) }), typed('t', ['x']), 'y')).toEqual({ correct: true });
    }
    expect(gradeOutcome(createGrader({ textTools }), typed('t', ['hello']), 'hello')).toEqual({ correct: true });
    expect(gradeOutcome(createGrader({ textTools, grade: () => ({ correct: false, feedback: note }) }), typed('t', ['x']), '  ')).toEqual({ correct: false });
  });
  it('gradeOutcome works with a plain boolean grader and never throws', () => {
    expect(gradeOutcome((() => true) as never, typed('t', ['x']), 'x')).toEqual({ correct: true });
    expect(gradeOutcome((() => { throw new Error('x'); }) as never, typed('t', ['x']), 'x')).toEqual({ correct: false });
  });
});
