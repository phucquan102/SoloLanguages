import { describe, expect, it } from 'vitest';
import { adaptVietnameseQuestion } from '../src/content/vietnamese-question.ts';
import { taughtJamoFor } from '../src/content/hangul/h1.ts';
import { noAnswerInPrompt, untaughtRomanization } from '../src/content/authoring-checks.ts';
import pack from '../src/content/index.ts';
import language from '../src/index.ts';
import { gradeAnswer } from '../src/grading.ts';
import { readingForRomanization, vietnameseReading } from '../src/vietnamese-reading.ts';

// Expected readings here exercise sound changes, rather than merely copying the letter table.
describe('Vietnamese reading aids', () => {
  it.each([
    ['어머니', 'ơ-mơ-ni'], ['커피', 'k(h)ơ-p(h)i'], ['학교', 'hak-kkiô'],
    ['한국어', 'han-ku-kơ'], ['없다', 'ơp-tta'], ['좋아요', 'chô-a-iô'],
    ['입장권', 'ip-chchang-kkuơn'], ['연락하다', 'iơl-la-k(h)a-ta'],
    ['댓글', 'tet-kkưl'], ['작년', 'chang-niơn'], ['감다', 'kam-tta'], ['일어나다', 'i-rơ-na-ta'], ['씻다', 'ssit-tta'],
    ['점심시간', 'chơm-sim-ssi-kan'], ['영업시간', 'iơng-ơp-ssi-kan'], ['칫솔', 'ch(h)it-ssôl'],
    ['금요일', 'kư-miô-il'], ['색연필', 'seng-niơn-p(h)il'], ['떡볶이', 'ttơk-ppô-kki'],
    ['[한구거] hangugeo', 'han-ku-kơ'], ['[아 어 오 우 으] a eo o u eu', 'a ơ ô u ư'],
  ])('uses the pronunciation of %s', (text, expected) => expect(vietnameseReading(text)).toBe(expected));

  it('covers every current vocabulary headword and authored example transcription', () => {
    for (const word of pack.vocab) expect(vietnameseReading(word.headword), word.id).toBeTruthy();
    for (const lesson of pack.lessons) for (const block of lesson.blocks) {
      if (block.kind === 'example' && block.transcription) expect(vietnameseReading(block.transcription), lesson.id).toBeTruthy();
    }
  });
  it('leaves unknown words and sentences unsupported instead of inventing a reading', () => {
    for (const input of ['unlisted', '새로운 문장입니다', '', '[not Hangul]']) expect(vietnameseReading(input)).toBeUndefined();
    expect(language.textTools.readingAid?.('어머니', 'en')).toBeUndefined();
    expect(language.textTools.readingAid?.('어머니', 'vi-VN')?.text).toBe('ơ-mơ-ni');
  });
  it('delivers all 33 former RR typed exercises with shared frontend/backend grading and a Korean read-aloud target', () => {
    const questions = [...pack.lessons.flatMap((l) => l.questions), ...pack.assessments];
    const readings = questions.filter((q) => q.extensions?.['ko:answer-mode'] === 'vi-reading');
    expect(readings).toHaveLength(33);
    expect(questions.filter((q) => q.extensions?.['ko:answer-mode'] === 'romanization')).toHaveLength(0);
    for (const q of readings) {
      if (q.kind !== 'typed') throw new Error(q.id);
      expect(JSON.stringify(q.prompt), q.id).toContain('gợi đọc Việt');
      expect(q.answerInput?.lang, q.id).toBe('vi');
      expect(q.answerInput?.hint, q.id).toBeTruthy();
      expect(q.answerInput?.guide, q.id).toBeTruthy();
      expect(q.passage, q.id).toMatch(/^[가-힣]+$/u);
      expect(q.stimulus, q.id).toBeUndefined();
      for (const answer of q.acceptedAnswers) expect(gradeAnswer(answer, q).correct, q.id).toBe(true);
    }
  });
});

describe('Vietnamese answer-copy guard', () => {
  it('checks complete reading spans while keeping normal Vietnamese prompts valid', () => {
    const q = pack.lessons.flatMap((l) => l.questions).find((q) => q.id === 'ko:question:h1-consonants-nasal-rr-mother')!;
    const only = (prompt: string) => ({ ...pack, lessons: [], assessments: [{ ...q, prompt: { vi: prompt } }], placement: [] });
    expect(noAnswerInPrompt(only('Gõ gợi đọc Việt của từ 어머니.'))).toEqual([]);
    expect(noAnswerInPrompt(only('Gõ theo ví dụ `ơ-mơ-ni`.'))).toHaveLength(1);
    expect(noAnswerInPrompt(only('Gõ theo gợi ý `eomeoni`.'))).toHaveLength(1);
    expect(noAnswerInPrompt(only('Gõ theo cách đọc ơ mơ ni.'))).toHaveLength(1);
  });
});

describe('Vietnamese reading choices', () => {
  it('converts all three RR choice questions while preserving their answer indices and grading', () => {
    const all = [...pack.lessons.flatMap((l) => l.questions), ...pack.assessments];
    const choices = all.filter((q) => q.kind === 'choice' && q.extensions?.['ko:reading-options']);
    expect(choices).toHaveLength(3);
    expect(all.filter((q) => /theo RR/iu.test(JSON.stringify(q.prompt)))).toHaveLength(0);
    for (const q of choices) {
      if (q.kind !== 'choice') throw new Error(q.id);
      expect(JSON.stringify(q.prompt)).toContain('gợi đọc Việt');
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(gradeAnswer(q.correctIndex, q).correct).toBe(true);
      q.options.forEach((_, index) => expect(gradeAnswer(index, q).correct).toBe(index === q.correctIndex));
    }
    const eo = choices.find((q) => q.id === 'ko:assessment:h1-day1-review-rr-eo');
    expect(eo).toMatchObject({ options: ['ô', 'u', 'ơ'], correctIndex: 2, passage: '어' });
  });
});

describe('reading option authoring guard', () => {
  const base = pack.lessons.flatMap((l) => l.questions).find((q) => q.id === 'ko:question:h1-vowels-basic-rr-i')!;
  it('rejects unsupported options and choices that merge under the Vietnamese aid', () => {
    if (base.kind !== 'choice') throw new Error('Missing reading choice');
    const question = { ...base, prompt: { vi: 'Theo RR, khối 외 đọc là gì?' } };
    expect(() => adaptVietnameseQuestion({ ...question, options: ['oe', 'we', 'i'] })).toThrow('Ambiguous Vietnamese reading options');
    expect(() => adaptVietnameseQuestion({ ...question, options: ['oe', 'unknown', 'i'] })).toThrow('Missing Vietnamese reading option');
  });
  it('is idempotent for delivered questions', () => expect(adaptVietnameseQuestion(base)).toBe(base));
});

describe('reading option source audit', () => {
  it('rejects a visible choice changed independently of its source', () => {
    const q = pack.assessments.find((q) => q.id === 'ko:assessment:h1-day1-review-rr-eo')!;
    if (q.kind !== 'choice') throw new Error(q.id);
    const changed = { ...pack, lessons: [], assessments: [{ ...q, options: ['ô', 'u', 'ê'] }] };
    expect(untaughtRomanization(changed, taughtJamoFor).some((issue) => issue.message.includes('differ from their authored RR source'))).toBe(true);
  });
});

describe('corrected reference RR with stable vocabulary ids',()=>{
 it('keeps older references readable while using the reviewed RR in the vocabulary book',()=>{
  const word=pack.vocab.find(word=>word.id==='ko:vocab:sanchaekhada')!;
  expect(word.fields.romanization).toBe('sanchaekada');
  expect(readingForRomanization('sanchaekada')).toBe(readingForRomanization('sanchaekhada'));
  expect(readingForRomanization('yeollakada')).toBe(readingForRomanization('yeollakhada'));
 });
});
