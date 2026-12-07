import { describe, expect, it } from 'vitest';
import {
  buildQuiz, CLOZE_GAP, createGrader, gradeQuizItem, isAudioType, matchingResult, quizReducer, quizSummary, startQuiz, toQuizWord,
} from '../src/index.ts';
import type { QuizItem, QuizWord } from '../src/index.ts';

const w = (id: string, text: string, meaning: string, examples: QuizWord['examples'] = []): QuizWord => ({ id, text, meaning, reading: id, examples });
const POOL: QuizWord[] = [
  w('a', 'aa', 'một', [{ text: 'aa bb cc', translation: 'câu một' }]),
  w('b', 'bb', 'hai'), w('c', 'cc', 'ba', [{ text: 'xx cc', translation: 'câu ba' }]), w('d', 'dd', 'bốn'), w('e', 'ee', 'năm'),
];
const base = { pool: POOL, targetIds: ['a', 'b', 'c', 'd', 'e'], seed: 's1', canSpeak: true } as const;
const itemsOf = (result: ReturnType<typeof buildQuiz>): readonly QuizItem[] => {
  if (result.status !== 'ok') throw new Error(result.status);
  return result.items;
};
const grader = createGrader({ textTools: { compareAnswer: (input, accepted) => ({ correct: accepted.includes(input.trim()) }) } });
const words = new Map(POOL.map((x) => [x.id, x]));

describe('quiz generator', () => {
  it('is deterministic for a seed and varies with another', () => {
    expect(buildQuiz({ ...base, mode: 'mixed' })).toEqual(buildQuiz({ ...base, mode: 'mixed' }));
    expect(buildQuiz({ ...base, mode: 'mixed' })).not.toEqual(buildQuiz({ ...base, mode: 'mixed', seed: 's2' }));
  });
  it('builds about ten items mixing types in mixed mode', () => {
    const items = itemsOf(buildQuiz({ ...base, mode: 'mixed', size: 10 }));
    expect(items.length).toBe(10);
    expect(new Set(items.map((i) => i.type)).size).toBeGreaterThanOrEqual(4);
  });
  it('keeps every option and pair inside the pool, with the answer present and no duplicates', () => {
    const ids = new Set(POOL.map((x) => x.id));
    for (const seed of ['1', '2', '3', '4', '5']) {
      for (const item of itemsOf(buildQuiz({ ...base, mode: 'mixed', seed }))) {
        for (const id of [...(item.options ?? []), ...(item.pairs ?? []), ...(item.right ?? []), ...(item.shownId ? [item.shownId] : [])]) expect(ids.has(id)).toBe(true);
        if (item.options) {
          expect(item.options[item.answer!]).toBe(item.wordId);
          expect(new Set(item.options).size).toBe(item.options.length);
          expect(item.options.length).toBeGreaterThanOrEqual(2);
          expect(item.options.length).toBeLessThanOrEqual(4);
        }
        if (item.pairs) { expect(item.pairs.length).toBeGreaterThanOrEqual(2); expect([...item.right!].sort()).toEqual([...item.pairs].sort()); }
      }
    }
  });
  it('only uses fill-the-gap for words whose example contains the word', () => {
    const items = ['1', '2', '3', '4'].flatMap((seed) => itemsOf(buildQuiz({ ...base, mode: 'meaning', size: 10, seed }))).filter((i) => i.type === 'cloze');
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(['a', 'c']).toContain(item.wordId);
      expect(item.sentence).toContain(CLOZE_GAP);
      expect(item.sentence).not.toContain(words.get(item.wordId)!.text);
    }
  });
  it('mode filters types', () => {
    expect(itemsOf(buildQuiz({ ...base, mode: 'typed' })).every((i) => i.type === 'typed')).toBe(true);
    expect(itemsOf(buildQuiz({ ...base, mode: 'listen' })).every((i) => isAudioType(i.type))).toBe(true);
    expect(itemsOf(buildQuiz({ ...base, mode: 'meaning' })).some((i) => isAudioType(i.type) || i.type === 'typed')).toBe(false);
  });
  it('shows an honest empty state with fewer than two learned words', () => {
    expect(buildQuiz({ ...base, pool: [POOL[0]!], mode: 'mixed' })).toEqual({ status: 'too-small', have: 1, need: 2 });
    expect(buildQuiz({ ...base, pool: [], mode: 'mixed' }).status).toBe('too-small');
  });
  it('small pool: two words still work, with two options and a matching pair', () => {
    const items = itemsOf(buildQuiz({ ...base, pool: POOL.slice(0, 2), targetIds: ['a', 'b'], mode: 'mixed', size: 10 }));
    expect(items.length).toBe(4); // each word at most twice
    for (const item of items) if (item.options) expect(item.options).toHaveLength(2);
  });
  it('same-meaning words are never offered as distractors of each other', () => {
    const pool = [w('a', 'aa', 'x'), w('b', 'bb', 'x'), w('c', 'cc', 'y')];
    for (const seed of ['1', '2', '3', '4', '5', '6']) {
      for (const item of itemsOf(buildQuiz({ pool, targetIds: ['a'], mode: 'meaning', seed, canSpeak: false }))) {
        if (item.type === 'meaning') expect(item.options).not.toContain('b');
      }
    }
  });
  it('without a voice: audio types are replaced by written ones, listening mode is refused', () => {
    const items = itemsOf(buildQuiz({ ...base, mode: 'mixed', canSpeak: false, size: 10 }));
    expect(items.some((i) => isAudioType(i.type))).toBe(false);
    expect(items.length).toBe(10);
    expect(buildQuiz({ ...base, mode: 'listen', canSpeak: false })).toEqual({ status: 'no-voice' });
  });
  it('ignores targets outside the pool', () => {
    const items = itemsOf(buildQuiz({ ...base, targetIds: ['zzz', 'a'], mode: 'typed' }));
    expect(items.every((i) => i.wordId === 'a')).toBe(true);
  });
});

describe('grading and session', () => {
  it('grades choice, true/false, typed and matching', () => {
    const choice: QuizItem = { id: '1', type: 'meaning', wordId: 'a', options: ['b', 'a'], answer: 1 };
    expect(gradeQuizItem(choice, 1, words, grader)).toEqual({ correct: true, wrongWordIds: [] });
    expect(gradeQuizItem(choice, 0, words, grader)).toEqual({ correct: false, wrongWordIds: ['a'] });
    const tf: QuizItem = { id: '2', type: 'truefalse', wordId: 'a', shownId: 'b', truth: false };
    expect(gradeQuizItem(tf, 1, words, grader).correct).toBe(true);
    expect(gradeQuizItem(tf, 0, words, grader).correct).toBe(false);
    const typed: QuizItem = { id: '3', type: 'typed', wordId: 'a' };
    expect(gradeQuizItem(typed, ' aa ', words, grader).correct).toBe(true);
    expect(gradeQuizItem(typed, 'zz', words, grader).correct).toBe(false);
    expect(gradeQuizItem(typed, '', words, grader).correct).toBe(false);
    const match: QuizItem = { id: '4', type: 'matching', wordId: 'a', pairs: ['a', 'b'], right: ['b', 'a'] };
    expect(matchingResult(match, [])).toEqual({ correct: true, wrongWordIds: [] });
    expect(matchingResult(match, ['b', 'b', 'q'])).toEqual({ correct: false, wrongWordIds: ['b'] });
  });
  it('tracks score, streak, best streak and summary apart from XP', () => {
    const items: QuizItem[] = ['1', '2', '3'].map((id) => ({ id, type: 'typed', wordId: 'a' }));
    let s = startQuiz(items);
    const play = (correct: boolean) => { s = quizReducer(quizReducer(s, { type: 'answer', grade: { correct, wrongWordIds: correct ? [] : ['a'] } }), { type: 'next' }); };
    play(true); play(true); play(false);
    expect(s.finished).toBe(true);
    expect(s.score).toBe(10 + 12);
    expect(s.streak).toBe(0);
    expect(s.bestStreak).toBe(2);
    const summary = quizSummary(s);
    expect(summary).toMatchObject({ total: 3, correct: 2, percent: 67 });
    expect(summary.wrongItems.map((i) => i.id)).toEqual(['3']);
    expect(Object.keys(s)).not.toContain('xp');
  });
  it('ignores a second answer before moving on and answers after finishing', () => {
    let s = startQuiz([{ id: '1', type: 'typed', wordId: 'a' }]);
    s = quizReducer(s, { type: 'answer', grade: { correct: true, wrongWordIds: [] } });
    expect(quizReducer(s, { type: 'answer', grade: { correct: false, wrongWordIds: ['a'] } })).toBe(s);
    s = quizReducer(s, { type: 'next' });
    expect(s.finished).toBe(true);
    expect(quizReducer(s, { type: 'next' })).toBe(s);
  });
});

describe('toQuizWord', () => {
  it('takes the reading from the first non-example field and resolves locales', () => {
    const word = toQuizWord({
      id: 'v', headword: 'H', glosses: { vi: 'nghĩa' }, fields: { exampleRomanization: 'ex', romanization: 'rr' },
      examples: [{ text: 'H x', translations: { vi: 'dịch' } }],
    } as never, 'vi');
    expect(word).toEqual({ id: 'v', text: 'H', meaning: 'nghĩa', reading: 'rr', examples: [{ text: 'H x', translation: 'dịch' }] });
  });
});

describe('quiz feedback', () => {
  it('carries the grader feedback of a typed answer into the grade and the answer record', () => {
    const feedback = { kind: 'nudge', message: { vi: 'Đúng nghĩa!' } } as const;
    const grader = createGrader({ textTools: { compareAnswer: () => ({ correct: false }) }, grade: () => ({ correct: true, feedback }) });
    const item: QuizItem = { id: 'i1', type: 'typed', wordId: 'a' } as QuizItem;
    const words = new Map(POOL.map((word) => [word.id, word]));
    const grade = gradeQuizItem(item, 'aa', words, grader);
    expect(grade).toEqual({ correct: true, wrongWordIds: [], feedback });
    const session = quizReducer(startQuiz([item]), { type: 'answer', grade });
    expect(session.answers[0]?.feedback).toEqual(feedback);
    expect(gradeQuizItem(item, 'aa', words, createGrader({ textTools: { compareAnswer: () => ({ correct: true }) } }))).toEqual({ correct: true, wrongWordIds: [] });
  });
});
