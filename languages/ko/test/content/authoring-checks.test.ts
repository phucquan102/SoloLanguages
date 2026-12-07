import { describe, expect, it } from 'vitest';
import type { ContentPack, Lesson, Question } from '@solo/content-schema';
import { checkCurriculum } from '@solo/content-schema/testing';
import pack from '../../src/content/index.ts';
import {
  estimateNarrationSeconds, koCurriculumOptions, narrationChecks, nearMissChecks, noAnswerInPrompt, noJamoCopy, optionVocabIds, vocabIdsInText,
} from '../../src/content/authoring-checks.ts';
import { authored } from '../../src/content/provenance.ts';

const { provenance } = authored('languages/ko/test/content/authoring-checks.test.ts', 'typed', 'probe');
const typed = (prompt: string, answers: string[], mode?: string, extra: Record<string, unknown> = {}): Question => ({
  id: 'ko:question:probe', kind: 'typed', prompt: { vi: prompt }, acceptedAnswers: answers, provenance,
  ...(mode === undefined && Object.keys(extra).length === 0 ? {} : { extensions: { ...(mode === undefined ? {} : { 'ko:answer-mode': mode }), ...extra } }),
}) as Question;
const withAssessments = (...questions: Question[]): ContentPack => ({ ...pack, lessons: [], assessments: questions, placement: [] });
const options = koCurriculumOptions(pack);

describe('noJamoCopy (plan rule D3)', () => {
  it('passes the whole H1 pack: no typed prompt shows the letters of its answer', () => {
    expect(noJamoCopy(pack)).toEqual([]);
    expect(noAnswerInPrompt(pack)).toEqual([]);
  });

  it('fails a typed prompt that lists the letters of the block to build, in order, spaced or reordered', () => {
    for (const prompt of ['Gõ ㅇ + ㅏ.', 'Ghép ㅇㅏ thành khối.', 'Gõ ㅏ và ㅇ.', 'Gõ: ㅇ ㅏ']) {
      const issues = noJamoCopy(withAssessments(typed(prompt, ['아'], 'hangul')));
      expect(issues, prompt).toHaveLength(1);
      expect(issues[0]!.path).toEqual(['assessments', 0, 'prompt']);
    }
  });

  it('fails when the letters of a longer answer are all shown, and when any accepted alternative is fully shown', () => {
    expect(noJamoCopy(withAssessments(typed('Gõ ㅇ ㅏ ㅣ', ['아이'])))).toHaveLength(1);
    expect(noJamoCopy(withAssessments(typed('Gõ ㅇ ㅗ', ['아', '오'])))).toHaveLength(1);
    expect(noJamoCopy(withAssessments(typed('Gõ ㄴ ㅏ ㅁ ㅜ', ['나무'], 'hangul-strict-spacing')))).toHaveLength(1);
  });

  it('folds conjoining and halfwidth letters before comparing, so they cannot hide the copy', () => {
    expect(noJamoCopy(withAssessments(typed('Gõ ᄋ ᅡ', ['아'])))).toHaveLength(1);
    expect(noJamoCopy(withAssessments(typed('Gõ \uffb7 \uffc2', ['아'])))).toHaveLength(1);
  });

  it('applies to jamo answers: showing the letter itself is a copy, showing the block to split is not', () => {
    expect(noJamoCopy(withAssessments(typed('Gõ chữ ㅗ.', ['ㅗ'], 'jamo')))).toHaveLength(1);
    expect(noJamoCopy(withAssessments(typed('Nguyên âm của khối 오 là chữ nào?', ['ㅗ'], 'jamo')))).toEqual([]);
  });

  it('also checks the no-audio listening fallback, which is shown to the learner', () => {
    const stim = (vi: string) => ({ stimulus: { kind: 'audio', text: '아', fallback: { prompt: { vi } } } });
    const withStimulus = (vi: string): Question => ({ ...typed('Bấm nghe, rồi gõ.', ['아'], 'hangul'), ...stim(vi) }) as Question;
    expect(noJamoCopy(withAssessments(withStimulus('Gõ ㅇ ㅏ.')))).toHaveLength(1);
    expect(noJamoCopy(withAssessments(withStimulus('Gõ khối đọc là `a`.')))).toEqual([]);
  });

  it('allows prompts that carry no copyable letters: romanization, a gloss, a syllable to split, a partial set', () => {
    expect(noJamoCopy(withAssessments(typed('Gõ khối Hangul đọc là `a`.', ['아'], 'hangul')))).toEqual([]);
    expect(noJamoCopy(withAssessments(typed('Gõ RR của 아.', ['a'], 'romanization')))).toEqual([]);
    expect(noJamoCopy(withAssessments(typed('Gõ từ “đứa trẻ”.', ['아이'])))).toEqual([]);
    // Showing only the vowel is within the rule (not every letter is shown); the H1 content avoids it anyway.
    expect(noJamoCopy(withAssessments(typed('Gõ khối của ㅏ.', ['아'])))).toEqual([]);
  });

  it('does not inspect choice questions, where jamo are the stimulus on purpose', () => {
    const choice: Question = {
      id: 'ko:question:c', kind: 'choice', prompt: { vi: 'ㅇ + ㅏ tạo thành khối nào?' }, options: ['아', '어'], correctIndex: 0, provenance,
    };
    expect(noJamoCopy(withAssessments(choice))).toEqual([]);
  });

  it('scans lesson questions and placement as well as assessments, with a path to the offending question', () => {
    const bad = typed('Gõ ㅇ ㅏ.', ['아']);
    const lesson = { ...pack.lessons[0]!, questions: [pack.lessons[0]!.questions[0]!, bad] };
    expect(noJamoCopy({ ...pack, lessons: [lesson], assessments: [], placement: [] })[0]!.path).toEqual(['lessons', 0, 'questions', 1, 'prompt']);
    expect(noJamoCopy({ ...pack, lessons: [], assessments: [], placement: [bad] })[0]!.path).toEqual(['placement', 0, 'prompt']);
  });

  it('fails the pack when a typed question of the real content is edited to show its letters', () => {
    const edited = structuredClone(pack) as unknown as { lessons: { questions: { id: string; prompt: Record<string, string> }[] }[] };
    const question = edited.lessons[0]!.questions.find(({ id }) => id === 'ko:question:h1-vowels-basic-type-u')!;
    question.prompt['vi'] = 'Gõ khối ghép từ ㅇ và ㅜ.';
    expect(noJamoCopy(edited as unknown as ContentPack)).toHaveLength(1);
  });

  it('never throws on malformed input and reports it instead', () => {
    for (const value of [null, undefined, 3, 'pack', {}, { lessons: null }, { lessons: [], placement: [], assessments: [null] }]) {
      expect(() => noJamoCopy(value as never)).not.toThrow();
      expect(() => noAnswerInPrompt(value as never)).not.toThrow();
    }
    expect(noJamoCopy({} as never).length).toBeGreaterThan(0);
  });
});

describe('noAnswerInPrompt', () => {
  it('fails a Hangul-mode prompt that already contains the answer, even across spaces', () => {
    expect(noAnswerInPrompt(withAssessments(typed('Gõ 아이.', ['아이'], 'hangul')))).toHaveLength(1);
    expect(noAnswerInPrompt(withAssessments(typed('Gõ 아 이.', ['아이'])))).toHaveLength(1);
  });
  it('allows jamo and romanization modes, where the stem shows a syllable or Latin on purpose', () => {
    expect(noAnswerInPrompt(withAssessments(typed('Nguyên âm của 오 là chữ nào?', ['ㅗ'], 'jamo')))).toEqual([]);
    expect(noAnswerInPrompt(withAssessments(typed('Gõ RR của 오.', ['o'], 'romanization')))).toEqual([]);
    expect(noAnswerInPrompt(withAssessments(typed('Gõ khối đọc là `o`.', ['오'], 'hangul')))).toEqual([]);
  });
});

describe('taughtVocabulary adapter', () => {
  it('names manifest words only as whole tokens, never single syllables or sound drills', () => {
    expect(vocabIdsInText('여우')).toEqual(['ko:vocab:yeou']);
    expect(vocabIdsInText('바다 / 모자')).toEqual(['ko:vocab:bada', 'ko:vocab:moja']);
    expect(vocabIdsInText('오 우 으')).toEqual([]);
    expect(vocabIdsInText('요우')).toEqual([]);
    expect(vocabIdsInText('ㅇ + ㅏ = 아')).toEqual([]);
    expect(vocabIdsInText('')).toEqual([]);
  });
  it('reads plain options only; Vietnamese (localized) options never name vocabulary', () => {
    const q = { id: 'ko:question:o', kind: 'choice', prompt: { vi: 'x' }, options: ['나무', { vi: 'Cây' }], correctIndex: 0, provenance } as never;
    expect(optionVocabIds(q, 0)).toEqual(['ko:vocab:namu']);
    expect(optionVocabIds(q, 1)).toEqual([]);
    expect(optionVocabIds(q, 5)).toEqual([]);
  });
  it('rejects an option that names a word before the day it is taught (the checks are really on)', () => {
    const early = structuredClone(pack) as unknown as { lessons: { questions: { options?: string[] }[] }[] };
    early.lessons[0]!.questions[0]!.options = ['ㅡ', '아이', 'ㅓ'];
    const issues = checkCurriculum(early as unknown as ContentPack, options);
    expect(issues.some(({ message }) => message.includes('"ko:vocab:ai" is not introduced on or before'))).toBe(true);
  });
});

describe('the other curriculum checks are really on', () => {
  it('rejects a Daily Test answer that repeats a practice answer', () => {
    const copy = structuredClone(pack) as unknown as { assessments: { id: string; acceptedAnswers?: string[] }[] };
    copy.assessments.find(({ id }) => id === 'ko:assessment:h1-day1-b-type-eu')!.acceptedAnswers = ['우'];
    const issues = checkCurriculum(copy as unknown as ContentPack, options);
    expect(issues.some(({ message }) => message.startsWith('Test novelty'))).toBe(true);
  });
  it('rejects editorial markers in learner text', () => {
    const copy = structuredClone(pack) as unknown as { lessons: { blocks: { kind: string; text?: Record<string, string> }[] }[] };
    copy.lessons[0]!.blocks.find(({ kind }) => kind === 'tip')!.text!['vi'] = 'Cần giáo viên xác nhận phần này.';
    expect(checkCurriculum(copy as unknown as ContentPack, options).some(({ message }) => message.includes('forbidden phrase'))).toBe(true);
  });
  it('rejects a correct option more than twice as long as each distractor', () => {
    const copy = structuredClone(pack) as unknown as { lessons: { questions: { id: string; options?: string[] }[] }[] };
    const question = copy.lessons[0]!.questions.find(({ id }) => id === 'ko:question:h1-vowels-basic-rr-i') as unknown as { options: string[]; correctIndex: number };
    question.options = ['eu', 'u', 'i'].map((x, i) => (i === question.correctIndex ? 'iiiiiiiiii' : x));
    expect(checkCurriculum(copy as unknown as ContentPack, options).some(({ message }) => message.startsWith('Option parity'))).toBe(true);
  });
});

describe('narrationChecks (guide D24)', () => {
  const seg = (text: string, lang = 'vi-VN') => ({ text, lang, pauseAfterMs: 500 });
  const good = (): Lesson['blocks'][number] => ({
    kind: 'narration',
    segments: [
      ...Array.from({ length: 6 }, () => seg('Một hai ba bốn năm sáu bảy tám chín mười mười một mười hai mười ba mười bốn mười lăm mười sáu mười bảy mười tám mười chín hai mươi ba mươi')),
      seg('아, 아', 'ko-KR'), seg('어 오', 'ko-KR'),
    ],
  });
  const lessonWith = (blocks: Lesson['blocks'], unitId = 'ko:unit:h1'): ContentPack => ({ ...pack, lessons: [{ ...pack.lessons[0]!, unitId, blocks }] });
  const text: Lesson['blocks'][number] = { kind: 'text', text: { vi: 'x' } };

  it('passes the whole shipped pack (all 29 Hangul lessons H1-H5 start with a lecture of 60-150 s)', () => {
    expect(narrationChecks(pack)).toEqual([]);
    const hangulLessons = pack.lessons.filter((lesson) => /^ko:unit:h[1-5]$/u.test(lesson.unitId ?? ''));
    expect(hangulLessons).toHaveLength(29);
    for (const lesson of hangulLessons) {
      expect(lesson.blocks[0]!.kind).toBe('narration');
      const seconds = estimateNarrationSeconds(lesson.blocks[0] as never);
      expect(seconds, lesson.id).toBeGreaterThanOrEqual(60);
      expect(seconds, lesson.id).toBeLessThanOrEqual(150);
    }
  });

  it('accepts a well-formed narration and requires it only in opted-in units', () => {
    expect(narrationChecks(lessonWith([good(), text]))).toEqual([]);
    expect(narrationChecks(lessonWith([text])).map((i) => i.message)).toEqual([expect.stringContaining('must start with a narration')]);
    expect(narrationChecks(lessonWith([text], 'ko:unit:h6'))).toEqual([]);
    expect(narrationChecks(lessonWith([text], 'ko:unit:h5')).map((i) => i.message)).toEqual([expect.stringContaining('must start with a narration')]);
  });

  it('rejects a narration that is not first, or duplicated', () => {
    expect(narrationChecks(lessonWith([text, good()])).some((i) => i.message.includes('first block'))).toBe(true);
    expect(narrationChecks(lessonWith([good(), good()])).some((i) => i.message.includes('exactly one'))).toBe(true);
  });

  it('rejects ko-KR segments with anything but Hangul syllables, spaces and commas', () => {
    for (const bad of ['a', '아 a', 'ㅇ ㅏ', '아.', '아 (a)', '', '아…']) {
      const block = good() as unknown as { segments: unknown[] };
      block.segments[6] = seg(bad, 'ko-KR');
      expect(narrationChecks(lessonWith([block as never])).some((i) => i.message.includes('Hangul syllables')), bad).toBe(true);
    }
  });

  it('rejects Hangul inside Vietnamese segments, unknown languages, bad counts and bad durations', () => {
    const withSegments = (segments: unknown[]) => lessonWith([{ kind: 'narration', segments } as never]);
    expect(narrationChecks(withSegments([...(good() as never as { segments: unknown[] }).segments, seg('Chữ 아 đây')])).some((i) => i.message.includes('contains Hangul'))).toBe(true);
    expect(narrationChecks(withSegments([...(good() as never as { segments: unknown[] }).segments, seg('Hello', 'en-US')])).some((i) => i.message.includes('language'))).toBe(true);
    expect(narrationChecks(withSegments([seg('Chào bạn')])).some((i) => i.message.includes('segments;'))).toBe(true);
    expect(narrationChecks(withSegments(Array.from({ length: 8 }, () => seg('Ngắn quá')))).some((i) => i.message.includes('estimated'))).toBe(true);
    expect(narrationChecks(withSegments(Array.from({ length: 40 }, () => seg('x '.repeat(60))))).some((i) => i.message.includes('estimated'))).toBe(true);
    expect(narrationChecks(withSegments([...(good() as never as { segments: unknown[] }).segments, seg('x'.repeat(451))])).some((i) => i.message.includes('exceeds'))).toBe(true);
  });
});

describe('nearMissChecks (guide D30)', () => {
  const miss = (extra: object) => typed('Dịch', ['저는 학생이에요'], 'hangul', { 'ko:near-miss': [{ answers: ['저 학생이에요'], accepted: true, message: { vi: 'Đúng nghĩa! Đầy đủ: 저는 학생이에요.' }, ...extra }] });
  it('passes the whole shipped pack', () => {
    expect(nearMissChecks(pack)).toEqual([]);
    expect(pack.assessments.concat(pack.lessons.flatMap((lesson) => lesson.questions)).filter((q) => q.extensions?.['ko:near-miss'] !== undefined).length).toBeGreaterThan(40);
  });
  it('accepts a pattern that grades as declared', () => {
    expect(nearMissChecks(withAssessments(miss({})))).toEqual([]);
    expect(nearMissChecks(withAssessments(miss({ answers: ['저 학생예요'], accepted: false })))).toEqual([]);
  });
  it('rejects a pattern shadowed by an earlier entry (it would not grade as declared), an accepted answer, a long message and a choice question', () => {
    const shadowed = typed('Dịch', ['저는 학생이에요'], 'hangul', { 'ko:near-miss': [
      { answers: ['저 학생이에요'], accepted: true, message: { vi: 'a' } }, { answers: ['저학생이에요.'], accepted: false, message: { vi: 'b' } }] });
    expect(nearMissChecks(withAssessments(shadowed))).toHaveLength(1);
    expect(nearMissChecks(withAssessments(miss({ answers: ['저는 학생이에요'] })))).not.toEqual([]);
    expect(nearMissChecks(withAssessments(miss({ message: { vi: 'x'.repeat(201) } })))).toHaveLength(1);
    expect(nearMissChecks(withAssessments(typed('Dịch', ['저는 학생이에요'], 'romanization', { 'ko:near-miss': [{ answers: ['x'], accepted: true, message: { vi: 'x' } }] })))).toHaveLength(1);
  });
});
