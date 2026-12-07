import { describe, expect, it } from 'vitest';
import type { LessonBlock, Question } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { schedule, taughtFinalsAfter } from '../../src/content/hangul/h4.ts';
import { taughtJamoAfter as h3Letters } from '../../src/content/hangul/h3.ts';
import { hangulVocabManifest } from '../../src/content/manifest/hangul.ts';
import { composeJamo, decomposeText } from '../../src/hangul.ts';
import { blocksOf, lettersOfBlock, listeningOf, modeOf, registerUnitSuite, textOf } from './unit-suite.ts';

const SLUGS = ['h4-batchim-intro', 'h4-batchim-stops', 'h4-batchim-l', 'h4-seven-sounds', 'h4-batchim-words', 'h4-double-batchim'];
const ALL_LETTERS = h3Letters['h3-ui']!;

/** The sound of each final consonant at the end of a syllable: seven sounds, a double final keeps one of its letters. */
const REPRESENTATIVE: Record<string, string> = {
  'ㄱ': 'ㄱ', 'ㄲ': 'ㄱ', 'ㅋ': 'ㄱ', 'ㄳ': 'ㄱ', 'ㄺ': 'ㄱ', 'ㄴ': 'ㄴ', 'ㄵ': 'ㄴ', 'ㄶ': 'ㄴ',
  'ㄷ': 'ㄷ', 'ㅅ': 'ㄷ', 'ㅆ': 'ㄷ', 'ㅈ': 'ㄷ', 'ㅊ': 'ㄷ', 'ㅌ': 'ㄷ', 'ㅎ': 'ㄷ', 'ㄹ': 'ㄹ', 'ㅁ': 'ㅁ',
  'ㅂ': 'ㅂ', 'ㅍ': 'ㅂ', 'ㅄ': 'ㅂ', 'ㅇ': 'ㅇ',
};
const finalOf = (syllable: string): string | undefined => {
  const letters = decomposeText(syllable);
  return letters.length === 3 ? letters[2] : undefined;
};
/** How a syllable is read alone: its final replaced by the representative sound. */
const neutralize = (syllable: string): string => {
  const letters = decomposeText(syllable);
  return letters.length === 3 ? composeJamo(`${letters[0]}${letters[1]}${REPRESENTATIVE[letters[2]!]!}`) : syllable;
};

registerUnitSuite({
  name: 'H4', unitId: 'ko:unit:h4', slugs: SLUGS, schedule, days: [9, 10, 11], wordCount: 17, lessonsBefore: 17,
  lettersAfter: Object.fromEntries(SLUGS.map((slug) => [slug, ALL_LETTERS])),
  noNewWordLessons: ['h4-batchim-words'],
  readingOf: (text) => text.includes('+') || text.includes('다') ? undefined : blocksOf(text).map((run) => [...run].map(neutralize).join('')).join(' '),
  checkpoint: { day: 11, counts: [4, 4, 12], reviews: [['Ôn ngày 9:', 3], ['Ôn ngày 10:', 5], ['Ôn ngày [78]:', 4]] },
  dailyDays: [9, 10], unitFile: 'languages/ko/src/content/hangul/h4.ts',
});

const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h4');
const lesson = (slug: string) => lessons.find(({ id }) => id === `ko:lesson:${slug}`)!;
const assessments = pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h4-'));
const blocksText = (slug: string) => lesson(slug).blocks.flatMap((block) => textOf(block)).join(' ');
const tips = (slug: string) => lesson(slug).blocks.filter((block): block is Extract<LessonBlock, { kind: 'tip' }> => block.kind === 'tip');
const textsOfQuestion = (question: Question) =>
  [...textOf(question.prompt), ...textOf(question.explanations), ...(question.kind === 'choice' ? question.options.flatMap(textOf) : question.acceptedAnswers),
    ...textOf(listeningOf(question)?.fallback)];

describe('H4 final consonants are taught step by step (D13 for batchim)', () => {
  const allowed = (slug: string) => taughtFinalsAfter[slug]!;
  const checkTexts = (id: string, finals: string, texts: string[]) => {
    for (const text of texts) {
      for (const syllable of blocksOf(text).join('').split('')) {
        const final = finalOf(syllable);
        if (final !== undefined) expect(finals.includes(final), `${id}: final ${final} of ${syllable} in “${text}” is not taught yet`).toBe(true);
      }
    }
  };

  it('uses in every lesson only the finals taught up to that lesson, in blocks, questions, options and answers', () => {
    for (const item of lessons) {
      const slug = item.id.replace('ko:lesson:', '');
      for (const block of item.blocks) checkTexts(`${slug} block`, allowed(slug), textOf(block));
      for (const question of item.questions) checkTexts(question.id, allowed(slug), textsOfQuestion(question));
    }
  });

  it('uses in every test only the finals taught by the last lesson of its day', () => {
    for (const question of assessments) {
      const row = schedule.find(({ test }) => question.id.startsWith(`ko:assessment:${test.slug}-`))!;
      checkTexts(question.id, allowed(row.mainLessons[row.mainLessons.length - 1]!), textsOfQuestion(question));
    }
  });

  it('teaches three finals on D9 first, then the stops, then ㄹ, then the seven sounds, then recognition of double finals', () => {
    expect(taughtFinalsAfter['h4-batchim-intro']).toBe('ㄴㅁㅇ');
    expect(taughtFinalsAfter['h4-batchim-stops']).toBe('ㄴㅁㅇㄱㄷㅂ');
    expect(taughtFinalsAfter['h4-batchim-l']).toContain('ㄹ');
    expect(taughtFinalsAfter['h4-seven-sounds']).toContain('ㅋ');
    expect(taughtFinalsAfter['h4-seven-sounds']).toContain('ㅍ');
    for (const letter of 'ㅄㄶㄺㄵ') expect(taughtFinalsAfter['h4-double-batchim']).toContain(letter);
  });
});

describe('H4 teaching content', () => {
  it('teaches the 3-layer block and the ㅇ double role, with the three nasal finals (intro)', () => {
    const text = blocksText('h4-batchim-intro');
    expect(text).toContain('patchim (phụ âm cuối)');
    expect(text).toContain('ở dưới cùng');
    expect(text).toContain('ở đầu khối nó im lặng');
    expect(text).toContain('ㅇ đọc ng');
    expect(tips('h4-batchim-intro').find(({ variant }) => variant === 'compare')!.text['vi']).toContain('gần');
  });

  it('teaches ㄱ ㄷ ㅂ as unreleased stops with the hedged Vietnamese -c, -t, -p near-match and the extra-vowel mistake', () => {
    const text = blocksText('h4-batchim-stops');
    expect(text).toContain('âm chặn');
    expect(text).toContain('không có luồng hơi');
    const compare = tips('h4-batchim-stops').find(({ variant }) => variant === 'compare')!.text['vi'];
    expect(compare).toContain('gần “-c”, “-t”, “-p”');
    expect(compare).toContain('gần đúng');
    expect(lesson('h4-batchim-stops').blocks.some((block) => block.kind === 'mistake' && block.right.includes('chaek'))).toBe(true);
  });

  it('teaches ㄹ final as a held l, distinct from the r tap at the start of a block', () => {
    const text = blocksText('h4-batchim-l');
    expect(text).toContain('ㄹ là “l”');
    expect(text).toContain('âm vỗ nhẹ');
    expect(text).toContain('giữ yên');
  });

  it('teaches the seven representative sounds with the exact grouping, and shows four spellings read the same', () => {
    const text = blocksText('h4-seven-sounds');
    expect(text).toContain('ㄲ và ㅋ đọc như ㄱ');
    expect(text).toContain('ㅅ, ㅆ, ㅈ, ㅊ, ㅌ, ㅎ đọc như ㄷ');
    expect(text).toContain('ㅍ đọc như ㅂ');
    expect(text).toContain('phải nhớ chính tả');
    const examples = lesson('h4-seven-sounds').blocks.filter((block): block is Extract<LessonBlock, { kind: 'example' }> => block.kind === 'example');
    const same = examples.find(({ text: sample }) => sample === '낫 낮 낯 낱')!;
    expect(new Set(blocksOf(same.text).map((run) => [...run].map(neutralize).join(''))).size).toBe(1);
    // The grouping used by the lesson is the grouping of the table above, for every vocabulary word with a final.
    for (const row of hangulVocabManifest.filter(({ lessonSlug }) => lessonSlug === 'h4-seven-sounds')) {
      expect(row.pronunciation, row.id).toBe([...row.hangul].map(neutralize).join(''));
    }
  });

  it('recognises double finals only: 없다 읽다 앉다 많다, with the reading marked as learned later, and no sound is drilled', () => {
    const text = blocksText('h4-double-batchim');
    expect(text).toContain('chỉ yêu cầu nhận ra chữ');
    expect(text).toContain('chỉ một trong hai chữ được đọc');
    expect(text).toContain('[업따] và [만타]');
    expect(text).toContain('sẽ học sau');
    for (const word of ['없다', '읽다', '앉다', '많다']) expect(text).toContain(word);
    expect(lesson('h4-double-batchim').questions.filter(({ stimulus }) => stimulus !== undefined)).toHaveLength(0);
    for (const row of hangulVocabManifest.filter(({ lessonSlug }) => lessonSlug === 'h4-double-batchim')) {
      expect(row.pronunciation, row.id).toBeDefined();
      expect(row.note, row.id).toContain('sẽ học sau');
    }
  });

  it('teaches no liaison: no word has a final followed by a vowel-initial block, and every word lesson reads words alone', () => {
    const texts = [...lessons.flatMap((item) => [...item.blocks.flatMap(textOf), ...item.questions.flatMap(textsOfQuestion)]), ...assessments.flatMap(textsOfQuestion)];
    for (const text of texts) {
      for (const token of text.split(/[^가-힣]+/u)) {
        const syllables = [...token];
        for (let index = 0; index + 1 < syllables.length; index += 1) {
          const next = decomposeText(syllables[index + 1]!);
          if (finalOf(syllables[index]!) !== undefined) expect(next[0], `${token} in “${text}” would need liaison`).not.toBe('ㅇ');
        }
      }
    }
    expect(blocksText('h4-batchim-intro')).toContain('cách đọc có thể đổi');
    expect(blocksText('h4-seven-sounds')).toContain('cách đọc có thể đổi');
  });

  it('avoids dictation where the final could be spelled several ways by ear: after the seven-sounds lesson, typed listening answers end in ㄴ ㅁ ㅇ ㄹ or no final', () => {
    const later = [...lessons.slice(3).flatMap(({ questions }) => questions), ...assessments.filter(({ id }) => !id.startsWith('ko:assessment:h4-day9-'))];
    for (const question of later) {
      if (question.kind !== 'typed' || question.stimulus === undefined) continue;
      for (const syllable of [...question.acceptedAnswers[0]!]) {
        const final = finalOf(syllable);
        if (final !== undefined) expect('ㄴㅁㅇㄹ'.includes(final), question.id).toBe(true);
      }
    }
    // Earlier typed dictation exists for the sonorant finals and for the first stops (before ㅍ ㅅ ㅈ are taught).
    expect(lesson('h4-batchim-stops').questions.some((question) => question.kind === 'typed' && question.stimulus !== undefined)).toBe(true);
  });

  it('asks batchim answers as letters: a jamo question per lesson shows only the block, and the letter is in the block', () => {
    for (const slug of ['h4-batchim-intro', 'h4-batchim-stops', 'h4-batchim-l', 'h4-batchim-words', 'h4-double-batchim']) {
      const question = lesson(slug).questions.find((item) => item.kind === 'typed' && modeOf(item) === 'jamo')!;
      expect(question, slug).toBeDefined();
      const [block] = blocksOf(textOf(question.prompt).join(' '));
      expect(lettersOfBlock(block!), question.id).toContain((question as Extract<Question, { kind: 'typed' }>).acceptedAnswers[0]!);
    }
  });
});
