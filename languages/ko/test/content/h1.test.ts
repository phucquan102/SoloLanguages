import { coreQuestions } from './listening-check.ts';
import { describe, expect, it } from 'vitest';
import { validateContentPack } from '@solo/content-schema';
import type { ContentPack, Lesson, LessonBlock, Question } from '@solo/content-schema';
import { checkContentHygiene, checkCurriculum } from '@solo/content-schema/testing';
import language from '../../src/index.ts';
import pack from '../../src/content/index.ts';
import {
  answerPositionBalance, koCurriculumOptions, listeningFallbacks, noAnswerInPrompt, noJamoCopy, rrLetters, untaughtRomanization, vocabIdsInText,
} from '../../src/content/authoring-checks.ts';
import { extensionSchemas, extensionValidators, testPolicySchema } from '../../src/content/extension-schemas.ts';
import { hangulVocabManifest } from '../../src/content/manifest/hangul.ts';
import { schedule, taughtJamoAfter, taughtJamoFor } from '../../src/content/hangul/h1.ts';
import { XP } from '../../src/content/unit-content.ts';
import { gradeAnswer, isAnswerMode } from '../../src/grading.ts';
import { composeJamo, decomposeText } from '../../src/hangul.ts';
import { vietnameseReadingOfPronunciation } from '../../src/vietnamese-reading.ts';
import { romanizeSyllables } from '../../src/romanization.ts';
import { hangulKey } from '../../src/text-tools.ts';
import { isNativeText } from '../fixtures/native-text.ts';

const options = koCurriculumOptions(pack);
const context = {
  language: language.manifest.code,
  skills: language.skills.map((skill) => skill.id),
  levels: Object.fromEntries(language.levelFrameworks.map((framework) => [framework.code, framework.levels.map((level) => level.code)])),
  courses: Object.fromEntries(language.courses.map((course) => [course.code, { framework: course.framework, levels: course.levels }])),
};
const SLUGS = ['h1-vowels-basic', 'h1-block-layout', 'h1-vowels-y', 'h1-vowel-pairs', 'h1-consonants-nasal', 'h1-consonants-plain'];
// The pack also holds unit H2 (see h2.test.ts): everything here is scoped to unit H1.
const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h1');
const assessments = pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h1-'));
const h1Days = pack.days!.filter(({ unitId }) => unitId === 'ko:unit:h1');
const h1Tests = pack.tests!.filter(({ id }) => id.startsWith('ko:test:h1-'));
const practice = lessons.flatMap(({ questions }) => questions);
const allQuestions = [...practice, ...assessments];
const vi = (value: Question['prompt']): string => typeof value === 'string' ? value : Object.values(value).join(' ');
const textOf = (value: unknown): string[] => typeof value === 'string' ? [value]
  : value !== null && typeof value === 'object' ? Object.values(value).flatMap(textOf) : [];
const modeOf = (question: Question) => question.extensions?.['ko:answer-mode'];
const listeningOf = (question: Question) => question.stimulus === undefined ? undefined
  : { speak: question.stimulus.text, fallback: question.stimulus.fallback.prompt as { vi: string } };
const byId = new Map([...practice, ...pack.assessments].map((question) => [question.id, question]));
const HANGUL_RUN = /[ᄀ-ᇿㄱ-ㆎ가-힣]+/gu;
const hangulOf = (text: string): string[] => text.match(HANGUL_RUN) ?? [];
/** Backticked romanization in a stem, e.g. "đọc là `eo`". */
const withFallback = (id: string, text: string): ContentPack => {
  const copy = structuredClone(pack) as unknown as { lessons: { questions: { id: string; stimulus?: { fallback: { prompt: Record<string, string> } } }[] }[] };
  copy.lessons.flatMap(({ questions }) => questions).find((question) => question.id === id)!.stimulus!.fallback.prompt['vi'] = text;
  return copy as unknown as ContentPack;
};
const ticks = (text: string): string[] => [...text.matchAll(/`([a-z]+)`/gu)].map((match) => match[1]!);

describe('H1 lessons', () => {
  it('has the six planned lessons in order, with bilingual titles and the Hangul quest skills', () => {
    expect(lessons.map(({ id }) => id)).toEqual(SLUGS.map((slug) => `ko:lesson:${slug}`));
    expect(lessons.map(({ order }) => order)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const lesson of lessons) {
      expect(lesson.stageId).toBe('ko:stage:hangul');
      expect(lesson.unitId).toBe('ko:unit:h1');
      expect(lesson.titles?.['vi']?.length).toBeGreaterThan(0);
      expect(lesson.titles?.['en']?.length).toBeGreaterThan(0);
      expect(['ko:hangul', 'ko:pronunciation']).toContain(lesson.skill);
    }
  });

  it('gives each lesson an objective, a Vietnamese explanation, 4-6 examples, a mistake block and 6-10 questions', () => {
    for (const lesson of lessons) {
      const kinds = lesson.blocks.map(({ kind }) => kind);
      expect(kinds.filter((kind) => kind === 'objective'), lesson.id).toHaveLength(1);
      expect(kinds, lesson.id).toContain('explanation');
      expect(kinds.filter((kind) => kind === 'mistake').length, lesson.id).toBeGreaterThanOrEqual(1);
      const examples = lesson.blocks.filter((block): block is Extract<LessonBlock, { kind: 'example' }> => block.kind === 'example');
      expect(examples.length, lesson.id).toBeGreaterThanOrEqual(4);
      expect(examples.length, lesson.id).toBeLessThanOrEqual(6);
      for (const block of examples) expect(block.translations?.['vi']?.length, `${lesson.id} ${block.text}`).toBeGreaterThan(0);
      expect(lesson.questions.length, lesson.id).toBeGreaterThanOrEqual(6);
      expect(lesson.questions.length, lesson.id).toBeLessThanOrEqual(10);
      const choice = lesson.questions.filter(({ kind }) => kind === 'choice').length;
      expect(choice, lesson.id).toBeGreaterThanOrEqual(2);
      expect(lesson.questions.length - choice, lesson.id).toBeGreaterThanOrEqual(2);
      for (const block of lesson.blocks) {
        if (block.kind === 'mistake') expect(block.note['vi']!.length).toBeGreaterThan(40);
      }
      for (const question of lesson.questions) expect(question.explanations?.['vi']?.length, question.id).toBeGreaterThan(10);
    }
  });

  it('shows RR under every example as `[reading] rr` (plan decision 1) and keeps plain fields free of Vietnamese', () => {
    for (const lesson of lessons) {
      for (const block of lesson.blocks) {
        if (block.kind !== 'example') continue;
        expect(block.transcription, `${lesson.id} ${block.text}`).toMatch(/^\[[^\]]+\] [a-z ]+$/u);
        if (!block.text.includes('→') && !block.text.includes('+')) {
          // The reading in brackets is the Hangul itself (no sound change occurs in H1); the RR follows it.
          const reading = block.transcription!.slice(1, block.transcription!.indexOf(']'));
          expect(reading, `${lesson.id} ${block.text}`).toBe(hangulOf(block.text).join(' '));
        }
        expect(isNativeText(block.text)).toBe(false);
        if (!block.text.includes('→') && !block.text.includes('+')) {
          const rr = block.transcription!.slice(block.transcription!.indexOf(']') + 2).split(' ').join('');
          expect(romanizeSyllables(block.text.replace(/[ /]/gu, '')), `${lesson.id} ${block.text}`).toBe(rr);
        }
      }
    }
  });

  it('introduces the manifest vocabulary of each lesson, shows it in an example and keeps examples to that vocabulary', () => {
    for (const lesson of lessons) {
      const owned = hangulVocabManifest.filter(({ lessonSlug }) => `ko:lesson:${lessonSlug}` === lesson.id);
      expect(lesson.vocabIds).toEqual(owned.map(({ id }) => id));
      const shown = lesson.blocks.flatMap((block) => block.kind === 'example' ? block.vocabIds ?? [] : []);
      for (const row of owned) expect(shown, row.id).toContain(row.id);
    }
  });

  it('reviews D2 words on D3 in the lessons that use them in a question', () => {
    for (const lesson of lessons.filter(({ reviewVocabIds }) => reviewVocabIds !== undefined)) {
      for (const id of lesson.reviewVocabIds!) {
        expect(lesson.questions.some((question) => question.vocabIds?.includes(id)), `${lesson.id} ${id}`).toBe(true);
      }
    }
    expect(lessons[3]!.reviewVocabIds).toEqual(['ko:vocab:yeou']);
    expect(lessons[4]!.reviewVocabIds).toEqual(['ko:vocab:uyu']);
    expect(lessons[5]!.reviewVocabIds).toEqual(['ko:vocab:yeou']);
  });

  it('has at least two review questions from older lessons in lessons 4, 5 and 6 (guide A12)', () => {
    for (const lesson of lessons.slice(3)) {
      expect(lesson.questions.filter(({ id }) => id.includes('-review-')).length, lesson.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('teaches the Korean keyboard in lesson 1 for macOS, Windows, iOS and Android, with the 2-Set key map', () => {
    const notes = lessons[0]!.blocks.filter((block) => block.kind === 'text').map((block) => vi((block as { text: Question['prompt'] }).text)).join(' ');
    for (const word of ['macOS', 'Windows', 'iPhone', 'Android', '2-Set', 'Korean']) expect(notes).toContain(word);
    for (const pair of ['ㅇ là phím D', 'ㅏ là K', 'ㅓ là J', 'ㅗ là H', 'ㅜ là N', 'ㅡ là M', 'ㅣ là L']) expect(notes).toContain(pair);
    // The setup text is hedged: menu names vary with the OS version.
    expect(notes).toContain('có thể khác');
  });

  it('states the key Vietnamese comparisons as approximations and warns that RR is not Vietnamese spelling', () => {
    const text = (index: number) => lessons[index]!.blocks.flatMap((block) => textOf(block)).join(' ');
    expect(text(0)).toContain('gần “ơ”');
    expect(text(0)).toContain('gần “ư”');
    expect(text(0)).toContain('chỉ là gần đúng');
    expect(text(0)).toContain('không đọc “e-o”');
    expect(text(2)).toContain('gần đúng');
    expect(text(3)).toContain('RR dễ làm bạn nhầm');
    expect(text(4)).toContain('so sánh gần đúng');
    expect(text(5)).toContain('KHÔNG phải “đ”');
    expect(text(5)).toContain('gần');
    // No false certainty: no comparison is stated as an identity.
    for (let index = 0; index < lessons.length; index += 1) expect(text(index)).not.toMatch(/giống hệt|hoàn toàn như|chính xác là “/u);
  });
});

describe('H1 questions', () => {
  it('uses unique ids and well-formed choices: distinct options and a valid key', () => {
    expect(new Set(allQuestions.map(({ id }) => id)).size).toBe(allQuestions.length);
    for (const question of allQuestions) {
      if (question.kind !== 'choice') continue;
      expect(question.options.length, question.id).toBe(3);
      expect(question.correctIndex, question.id).toBeGreaterThanOrEqual(0);
      expect(question.correctIndex, question.id).toBeLessThan(question.options.length);
      const keys = question.options.map((option) => hangulKey(typeof option === 'string' ? option : Object.values(option)[0], 'keep'));
      expect(new Set(keys).size, question.id).toBe(keys.length);
    }
  });

  it('names an answer mode on every typed question and uses each mode only for what it is for (rule D1)', () => {
    const typed = allQuestions.filter((question): question is Question & { kind: 'typed' } => question.kind === 'typed');
    const counts = { hangul: 0, jamo: 0, 'vi-reading': 0 } as Record<string, number>;
    for (const question of typed) {
      const mode = modeOf(question);
      expect(isAnswerMode(mode), question.id).toBe(true);
      counts[mode as string] = (counts[mode as string] ?? 0) + 1;
      expect(question.acceptedAnswers.length, question.id).toBeGreaterThanOrEqual(1);
      for (const answer of question.acceptedAnswers) {
        if (mode === 'jamo') expect(answer, question.id).toMatch(/^[ㄱ-ㅣ]$/u);
        else if (mode === 'vi-reading') expect(answer, question.id).toMatch(/^[a-zơưêô() -]+$/u);
        else expect(answer, question.id).toMatch(/^[가-힣]+(?: [가-힣]+)*$/u);
      }
      // H1 never needs strict spacing and never accepts an RR answer where Hangul is the objective.
      expect(mode).not.toBe('hangul-strict-spacing');
    }
    expect(counts['hangul']).toBeGreaterThan(0);
    expect(counts['jamo']).toBeGreaterThan(0);
    expect(counts['vi-reading']).toBeGreaterThan(0);
  });

  it('grades every stored answer correct and every other option of a choice question wrong', () => {
    for (const question of allQuestions) {
      if (question.kind === 'typed') {
        for (const answer of question.acceptedAnswers) expect(gradeAnswer(answer, question).correct, `${question.id} ${answer}`).toBe(true);
      } else {
        question.options.forEach((_option, index) => {
          expect(gradeAnswer(index, question).correct, `${question.id} ${index}`).toBe(index === question.correctIndex);
        });
      }
    }
  });

  it('keeps the RR in every stem consistent with the Hangul answer it stands for', () => {
    for (const question of allQuestions) {
      const stem = vi(question.prompt);
      const listening = listeningOf(question);
      if (question.kind === 'typed' && modeOf(question) === 'hangul') {
        const marks = ticks(stem);
        if (marks.length > 0) {
          expect(marks.join(''), question.id).toBe(romanizeSyllables(question.acceptedAnswers[0]!.replace(/ /gu, '')));
        }
      }
      if (question.kind === 'choice' && !listening) {
        const marks = ticks(stem);
        const key = question.options[question.correctIndex]!;
        if (marks.length === 1 && typeof key === 'string') expect(romanizeSyllables(key), question.id).toBe(marks[0]);
      }
      if (question.kind === 'typed' && modeOf(question) === 'vi-reading') {
        const [word] = hangulOf(stem);
        expect(vietnameseReadingOfPronunciation(word!), question.id).toBe(question.acceptedAnswers[0]);
      }
      if (question.kind === 'typed' && modeOf(question) === 'jamo') {
        const [block] = hangulOf(stem);
        expect(decomposeText(block!), question.id).toContain(question.acceptedAnswers[0]);
      }
      if (question.kind === 'choice' && /^.\s\+\s.\stạo thành khối nào\?$/u.test(vi(question.prompt))) {
        const [first, second] = vi(question.prompt).split(' + ');
        const key = question.options[question.correctIndex] as string;
        expect(composeJamo(`${first}${second!.charAt(0)}`), question.id).toBe(key);
      }
      if (listening) {
        const key = question.kind === 'choice' ? question.options[question.correctIndex] : question.acceptedAnswers[0];
        expect(key, question.id).toBe(listening.speak);
        expect(ticks(listening.fallback['vi']).join(''), question.id).toBe(romanizeSyllables(listening.speak));
      }
    }
  });

  it('never lets a typed question be answered by typing the letters its stem shows (jamo are composed)', () => {
    for (const question of allQuestions) {
      if (question.kind !== 'typed') continue;
      const letters = textOf(question.prompt).join(' ').replace(/[^ㄱ-ㆎ]/gu, '');
      if (letters.length === 0) continue;
      expect(gradeAnswer(letters, question).correct, `${question.id} ${letters}`).toBe(false);
    }
    // And no typed stem shows any standalone letter that makes up a Hangul-mode answer at all.
    for (const question of allQuestions) {
      if (question.kind !== 'typed' || modeOf(question) !== 'hangul') continue;
      expect(textOf(question.prompt).join(' ').match(/[ㄱ-ㆎ]/gu) ?? [], question.id).toEqual([]);
    }
  });

  it('uses only letters and words taught by that point (lesson order within a day, whole day for tests)', () => {
    const JAMO = taughtJamoAfter;
    const taughtWords = (upTo: number) => new Set(lessons.slice(0, upTo + 1).flatMap(({ vocabIds }) => vocabIds ?? []));
    const check = (id: string, jamoSet: string, lessonIndex: number, texts: string[]) => {
      for (const text of texts) {
        // 한글 names the script itself (a label, never read), so it is shown before its letters are taught.
        for (const letter of decomposeText(hangulOf(text.replaceAll('한글', '')).join(' ')).replace(/ /gu, '')) {
          expect(jamoSet.includes(letter), `${id} uses ${letter} in “${text}”`).toBe(true);
        }
        for (const word of vocabIdsInText(text)) expect(taughtWords(lessonIndex).has(word), `${id} uses ${word} early`).toBe(true);
      }
    };
    lessons.forEach((lesson, index) => {
      const set = JAMO[SLUGS[index]!]!;
      for (const block of lesson.blocks) check(`${lesson.id} block`, set, index, textOf(block));
      for (const question of lesson.questions) {
        check(question.id, set, index, [
          ...textOf(question.prompt), ...textOf(question.explanations),
          ...(question.kind === 'choice' ? question.options.flatMap(textOf) : question.acceptedAnswers),
          ...textOf(listeningOf(question)?.fallback),
        ]);
      }
    });
    for (const question of assessments) {
      const day = schedule.find((row) => question.id.startsWith(`ko:assessment:${row.test.slug}-`))!;
      const last = SLUGS.indexOf(day.mainLessons[day.mainLessons.length - 1]!);
      check(question.id, JAMO[SLUGS[last]!]!, last, [
        ...textOf(question.prompt), ...textOf(question.explanations),
        ...(question.kind === 'choice' ? question.options.flatMap(textOf) : question.acceptedAnswers),
        ...textOf(listeningOf(question)?.fallback),
      ]);
    }
  });

  it('tags vocabulary ids only with words the question really uses (Hangul, RR or gloss shown in the stem or options)', () => {
    for (const question of allQuestions) {
      const shownText = [...textOf(question.prompt), ...(question.kind === 'choice' ? question.options.flatMap(textOf) : question.acceptedAnswers)].join(' / ');
      const shown = new Set(vocabIdsInText(shownText));
      const rr = new Set(ticks([vi(question.prompt), ...textOf(listeningOf(question)?.fallback)].join(' ')));
      for (const id of question.vocabIds ?? []) {
        const row = hangulVocabManifest.find((word) => word.id === id)!;
        const gloss = row.gloss.vi.split(',')[0]!.toLowerCase();
        const used = shown.has(id) || rr.has(row.romanization) || shownText.toLowerCase().includes(gloss)
          || hangulOf(shownText).some((token) => token.includes(row.hangul));
        expect(used, `${question.id} tags ${id}`).toBe(true);
      }
    }
  });
});

describe('H1 listening (core `stimulus`) and its non-audio fallback (plan decision 8, 5b)', () => {
  const listening = allQuestions.filter((question) => question.stimulus !== undefined);

  it('has listening questions, each with a Vietnamese fallback prompt, the same options and a spoken text that is an option or answer', () => {
    expect(listening.length).toBeGreaterThanOrEqual(8);
    for (const question of listening) {
      const spec = listeningOf(question)!;
      expect(question.stimulus!.kind).toBe('audio');
      expect(spec.fallback['vi']!.length, question.id).toBeGreaterThan(10);
      expect(hangulOf(spec.fallback['vi']!), question.id).toEqual([]);
      expect(vi(question.prompt), question.id).not.toContain(spec.speak);
      expect(spec.fallback['vi']!, question.id).not.toContain(spec.speak);
      if (question.kind === 'choice') expect(question.options.map((option) => String(option)), question.id).toContain(spec.speak);
    }
  });

  it('migrated away from the ko:listening extension entirely', () => {
    expect(Object.keys(extensionSchemas)).not.toContain('ko:listening');
    for (const question of allQuestions) expect(question.extensions?.['ko:listening'], question.id).toBeUndefined();
  });

  it('speaks syllable blocks only, never a lone letter (a TTS voice may read a jamo by its letter name)', () => {
    for (const question of listening) expect(listeningOf(question)!.speak, question.id).toMatch(/^[가-힣]+$/u);
  });

  it('answers every typed listening item from its fallback alone: it gives the RR to type from', () => {
    for (const question of listening.filter(({ kind }) => kind === 'typed')) {
      expect(ticks(listeningOf(question)!.fallback['vi']).length, question.id).toBeGreaterThan(0);
    }
  });

  it('passes the listening fallback check, and the check really fails on bad fallbacks', () => {
    expect(listeningFallbacks(pack)).toEqual([]);
    const bad = (mutate: (stimulus: { text: string; fallback: { prompt: Record<string, string> } }) => void, id: string) => {
      const copy = structuredClone(pack) as unknown as { lessons: { questions: { id: string; stimulus?: never }[] }[] };
      const question = copy.lessons.flatMap(({ questions }) => questions).find((item) => item.id === id)!;
      mutate(question.stimulus as never);
      return listeningFallbacks(copy as unknown as ContentPack);
    };
    // Choice: fallback shows the correct block, or the spoken text.
    expect(bad((stimulus) => { stimulus.fallback.prompt['vi'] = 'Chọn khối 아.'; }, 'ko:question:h1-vowels-basic-listen-a').length).toBeGreaterThan(0);
    // Typed: fallback carries no RR to type from; or leaks the answer.
    expect(bad((stimulus) => { stimulus.fallback.prompt['vi'] = 'Gõ từ bạn nghe thấy bằng Hangul.'; }, 'ko:question:h1-consonants-plain-listen-meat').length).toBeGreaterThan(0);
    expect(bad((stimulus) => { stimulus.fallback.prompt['vi'] = 'Gõ 고기 theo `gogi`.'; }, 'ko:question:h1-consonants-plain-listen-meat').length).toBeGreaterThan(0);
    expect(noAnswerInPrompt(withFallback('ko:question:h1-consonants-plain-listen-meat', 'Gõ 고기.'))).toHaveLength(1);
    // Empty fallback.
    expect(bad((stimulus) => { stimulus.fallback.prompt['vi'] = ' '; }, 'ko:question:h1-vowels-basic-listen-a').length).toBeGreaterThan(0);
    // A lone letter must not be spoken.
    expect(bad((stimulus) => { stimulus.text = 'ㅏ'; }, 'ko:question:h1-vowels-basic-listen-a').length).toBeGreaterThan(0);
  });

  it('noJamoCopy scans the fallback of typed listening questions', () => {
    expect(noJamoCopy(withFallback('ko:question:h1-consonants-plain-listen-meat', 'Gõ ㄱ ㅗ ㄱ ㅣ.'))).toHaveLength(1);
  });

  it('blocks a stimulus without a fallback at structural validation', () => {
    const copy = structuredClone(pack) as unknown as { lessons: { questions: { id: string; stimulus?: Record<string, unknown> }[] }[] };
    const question = copy.lessons[0]!.questions.find(({ id }) => id === 'ko:question:h1-vowels-basic-listen-a')!;
    delete question.stimulus!['fallback'];
    expect(validateContentPack(copy, context, { extensions: extensionValidators }).length).toBeGreaterThan(0);
  });

  it('keeps the test fallbacks new compared with every practice stem and fallback (guide A13)', () => {
    const practiceTexts = new Set(practice.flatMap((question) => [vi(question.prompt), ...textOf(listeningOf(question)?.fallback)]));
    for (const question of assessments.filter((item) => item.stimulus !== undefined)) {
      expect(practiceTexts.has(listeningOf(question)!.fallback['vi']!), question.id).toBe(false);
      expect(practiceTexts.has(vi(question.prompt)), question.id).toBe(false);
    }
  });

  it('keeps listening within the plan caps: at most 3 in a Daily Test and 6 in the checkpoint', () => {
    for (const test of h1Tests) {
      const count = test.questionIds.filter((id) => byId.get(id)!.stimulus !== undefined).length;
      expect(count, test.id).toBeLessThanOrEqual(test.kind === 'unit' ? 6 : 3);
    }
  });

  it('gives an absolute beginner an unambiguous first listening item: easiest contrast, taught blocks, a lip-shape explanation', () => {
    const first = lessons[0]!.questions.find(({ stimulus }) => stimulus !== undefined)!;
    expect(vi(first.prompt)).toContain('Bấm Nghe');
    expect(vi(first.prompt)).toContain('nghe lại hoặc nghe chậm');
    expect(first.kind === 'choice' ? first.options : []).toEqual(expect.arrayContaining(['이', '아', '우']));
    expect(vi(first.explanations!)).toContain('môi');
    // 어 and 오 are kept out of lesson 1's listening items: they come with the pairs lesson.
    for (const question of lessons[0]!.questions.filter(({ stimulus }) => stimulus !== undefined)) {
      expect(question.kind === 'choice' ? question.options.join('') : '').not.toMatch(/[어오]/u);
    }
  });
});

describe('H1 example audio (`speak`)', () => {
  const examples = lessons.flatMap((lesson) => lesson.blocks.filter((block): block is Extract<LessonBlock, { kind: 'example' }> => block.kind === 'example'));

  it('gives every example an effective speech text of Hangul syllable blocks, spaces and the | delimiter only', () => {
    for (const block of examples) {
      const spoken = block.speak ?? block.text;
      expect(spoken, block.text).toMatch(/^[가-힣]+(?: \| [가-힣]+| [가-힣]+)*$/u);
      expect(spoken, block.text).not.toMatch(/[ㄱ-ㆎ/+=→]/u);
    }
  });

  it('speaks symbol and sequence examples item by item without the symbols', () => {
    const speakOf = (text: string) => examples.find((block) => block.text === text)?.speak;
    expect(speakOf('ㅇ + ㅏ = 아')).toBe('아');
    expect(speakOf('아 / 이')).toBe('아 | 이');
    expect(speakOf('오 → 요')).toBe('오 | 요');
    expect(speakOf('아 어 오 우 으 이')).toBe('아 | 어 | 오 | 우 | 으 | 이');
    expect(speakOf('여우')).toBe('여우');
  });
});

describe('H1 answer positions, taught letters in RR and the new checks', () => {
  it('passes the answer-position balance check in every lesson and test, and uses all three positions', () => {
    expect(answerPositionBalance(pack)).toEqual([]);
    const counts = [0, 0, 0];
    for (const question of allQuestions) if (question.kind === 'choice') counts[question.correctIndex]! += 1;
    expect(counts.every((count) => count / counts.reduce((a, b) => a + b, 0) > 0.25)).toBe(true);
  });

  it('fails the balance check for a lesson whose answers sit in one position or run four times', () => {
    const copy = structuredClone(pack) as unknown as { lessons: { questions: { kind: string; options: unknown[]; correctIndex: number }[] }[] };
    for (const question of copy.lessons[0]!.questions) if (question.kind === 'choice') question.correctIndex = 0;
    expect(answerPositionBalance(copy as unknown as ContentPack).length).toBeGreaterThan(0);
    const run = structuredClone(pack) as unknown as typeof copy;
    run.lessons[3]!.questions.filter(({ kind }) => kind === 'choice').forEach((question, index) => { question.correctIndex = index < 4 ? 1 : index % 3 === 0 ? 0 : 2; });
    expect(answerPositionBalance(run as unknown as ContentPack).some(({ message }) => message.includes('in a row'))).toBe(true);
  });

  it('shows only RR of taught letters: the check passes the pack and rejects an untaught distractor such as `e`', () => {
    expect(untaughtRomanization(pack, taughtJamoFor)).toEqual([]);
    const copy = structuredClone(pack) as unknown as { assessments: { id: string; options?: string[]; extensions?: Record<string, unknown> }[] };
    const choice = copy.assessments.find(({ id }) => id === 'ko:assessment:h1-day1-review-rr-eo')!;
    choice.options = ['ô', 'ê', 'ơ'];
    choice.extensions = { ...choice.extensions, 'ko:reading-options': ['o', 'e', 'eo'] };
    expect(untaughtRomanization(copy as unknown as ContentPack, taughtJamoFor).some(({ message }) => message.includes('ㅔ'))).toBe(true);
    expect(rrLetters('eomeoni')).toEqual(['ㅇ', 'ㅓ', 'ㅁ', 'ㅓ', 'ㄴ', 'ㅣ']);
    expect(rrLetters('yeou')).toEqual(['ㅇ', 'ㅕ', 'ㅇ', 'ㅜ']);
    expect(rrLetters('gak')).toBeUndefined();
  });

  it('flags an RR answer that names a letter not yet taught (a day-1 test cannot ask for `ba`)', () => {
    const copy = structuredClone(pack) as unknown as { assessments: { id: string; acceptedAnswers?: string[]; extensions?: Record<string, string> }[] };
    const probe = copy.assessments.find(({ id }) => id === 'ko:assessment:h1-day1-review-rr-a')!;
    probe.acceptedAnswers = ['ba'];
    probe.extensions = { 'ko:answer-mode': 'romanization' };
    expect(untaughtRomanization(copy as unknown as ContentPack, taughtJamoFor).length).toBeGreaterThan(0);
  });

  it('rejects a romanization prompt that shows its RR answer, in backticks or as a separate word, and in the fallback', () => {
    const rr = (prompt: string): Question => ({ ...pack.assessments.find(({ id }) => id === 'ko:assessment:h1-day1-review-rr-a')!, extensions: { 'ko:answer-mode': 'romanization' }, prompt: { vi: prompt } }) as Question;
    const only = (question: Question): ContentPack => ({ ...pack, lessons: [], assessments: [question], placement: [] });
    expect(noAnswerInPrompt(only(rr('Gõ RR của 아, ví dụ `a`.')))).toHaveLength(1);
    expect(noAnswerInPrompt(only(rr('Gõ RR a của 아.')))).toHaveLength(1);
    // Vietnamese words are never cut into Latin fragments ("khối" does not contain a stray "i").
    expect(noAnswerInPrompt(only(rr('Gõ RR (chữ La-tinh) của khối 아.')))).toEqual([]);
  });
});

describe('H1 schedule, tests and quests', () => {
  const test = (slug: string) => h1Tests.find(({ id }) => id === `ko:test:${slug}`)!;

  it('has three days from an explicit table: two main lessons each, D3 closing with the checkpoint', () => {
    expect(schedule.map(({ day }) => day)).toEqual([1, 2, 3]);
    expect(h1Days.map(({ day }) => day)).toEqual([1, 2, 3]);
    expect(h1Days.map(({ mainQuestIds }) => mainQuestIds)).toEqual([
      ['ko:quest:h1-vowels-basic', 'ko:quest:h1-block-layout'],
      ['ko:quest:h1-vowels-y', 'ko:quest:h1-vowel-pairs'],
      ['ko:quest:h1-consonants-nasal', 'ko:quest:h1-consonants-plain'],
    ]);
    expect(h1Days.map(({ testId }) => testId)).toEqual(['ko:test:h1-day1', 'ko:test:h1-day2', 'ko:test:h1-day3']);
    expect(h1Tests.map(({ kind }) => kind)).toEqual(['daily', 'daily', 'unit']);
    for (const day of h1Days) {
      expect(day.stageId).toBe('ko:stage:hangul');
      expect(day.unitId).toBe('ko:unit:h1');
    }
  });

  it('puts every main lesson on exactly one day and orders lesson ids as the table does', () => {
    const fromTable = schedule.flatMap(({ mainLessons }) => mainLessons);
    expect(fromTable).toEqual(SLUGS);
  });

  it('keeps the 10 core Daily Test questions in 4/3/3 order with at least 3 typed and a 0.85 pass ratio', () => {
    for (const slug of ['h1-day1', 'h1-day2']) {
      const questions = coreQuestions(test(slug).questionIds.map((id) => byId.get(id)!));
      expect(questions, slug).toHaveLength(10);
      expect(questions.map(({ category }) => category), slug).toEqual([
        'lesson-a', 'lesson-a', 'lesson-a', 'lesson-a', 'lesson-b', 'lesson-b', 'lesson-b', 'review', 'review', 'review',
      ]);
      expect(questions.filter(({ kind }) => kind === 'typed').length, slug).toBeGreaterThanOrEqual(3);
      expect(test(slug).passRatio).toBe(0.85);
    }
  });

  it('makes D3 a 20-question checkpoint (5 + 5 + 10 review of the whole unit) with at least 6 typed', () => {
    const checkpoint = test('h1-day3');
    const questions = checkpoint.questionIds.map((id) => byId.get(id)!);
    expect(questions).toHaveLength(20);
    const count = (category: string) => questions.filter((question) => question.category === category).length;
    expect([count('lesson-a'), count('lesson-b'), count('review')]).toEqual([5, 5, 10]);
    expect(questions.filter(({ kind }) => kind === 'typed').length).toBeGreaterThanOrEqual(6);
    expect(checkpoint.passRatio).toBe(0.85);
    // Unit 1 has no earlier unit, so the review covers D1 and D2 of this unit only.
    const reviews = questions.filter((question) => question.category === 'review').map(({ prompt }) => vi(prompt));
    expect(reviews.filter((prompt) => prompt.startsWith('Ôn ngày 1')).length).toBe(3);
    expect(reviews.filter((prompt) => prompt.startsWith('Ôn ngày 2')).length).toBe(7);
  });

  it('groups test questions by their lesson slot and by unit for review', () => {
    for (const question of assessments) {
      expect(question.category).toMatch(/^(?:lesson-a|lesson-b|review)$/u);
      if (question.category === 'review') expect(question.group).toBe('ko:unit:h1');
      else expect(question.group).toMatch(/^ko:lesson:h1-/u);
    }
  });

  it('marks the three day-1 review questions as a warm-up in prompt and test quest title only on day 1', () => {
    const day1 = test('h1-day1').questionIds.map((id) => byId.get(id)!).filter(({ category }) => category === 'review');
    for (const question of day1) expect(vi(question.prompt)).toMatch(/^Khởi động ngày 1:/u);
    for (const question of assessments.filter(({ id }) => !id.startsWith('ko:assessment:h1-day1-'))) {
      expect(vi(question.prompt)).not.toMatch(/warm-up/u);
    }
    const title = (slug: string) => pack.quests.find(({ id }) => id === `ko:quest:${slug}-test`)!.titles['vi']!;
    expect(title('h1-day1')).toContain('khởi động');
    expect(title('h1-day1')).not.toMatch(/warm-up/u);
    expect(title('h1-day2')).not.toContain('warm-up');
  });

  it('lists the D2 words as D3 test review vocabulary and nothing else', () => {
    expect(test('h1-day1').reviewVocabIds).toEqual([]);
    expect(test('h1-day2').reviewVocabIds).toEqual([]);
    expect(test('h1-day3').reviewVocabIds).toEqual(['ko:vocab:yeou', 'ko:vocab:uyu', 'ko:vocab:ai', 'ko:vocab:oi', 'ko:vocab:iyu']);
    for (const id of test('h1-day3').reviewVocabIds!) {
      expect(test('h1-day3').questionIds.some((questionId) => byId.get(questionId)!.vocabIds?.includes(id)), id).toBe(true);
    }
  });

  it('wires main quests in order and each test quest after exactly its day\'s main quests, with XP 10/20/30/10', () => {
    const quest = (id: string) => pack.quests.find((item) => item.id === id)!;
    for (const lesson of lessons) {
      const main = quest(lesson.id.replace('ko:lesson:', 'ko:quest:'));
      expect(main.lessonIds).toEqual([lesson.id]);
      expect(main.xp).toBe(XP.main);
      expect(main.optional).toBe(false);
      expect(main.minutes).toBe(10);
      expect(typeof main.extensions!['ko:icon']).toBe('string');
      expect(extensionSchemas['ko:reason'].safeParse(main.extensions!['ko:reason']).success).toBe(true);
    }
    for (const day of h1Days) {
      const tq = quest(day.testId.replace('ko:test:', 'ko:quest:') + '-test');
      const policy = testPolicySchema.parse(tq.extensions!['ko:test-policy']);
      expect(policy.testId).toBe(day.testId);
      expect(policy.afterQuestIds).toEqual(day.mainQuestIds);
      expect(policy.repeatXp).toBe(0);
      expect(tq.xp).toBe(day.testId === 'ko:test:h1-day3' ? XP.unit : XP.daily);
      expect(tq.lessonIds).toEqual([]);
      expect(tq.optional).toBe(false);
    }
    expect(quest('ko:quest:h1-day3-test').titles['vi']).toContain('Checkpoint');
  });

  it('wires the keyboard side quest on day 1 as an optional, self-checked 10 XP activity attached to lesson 1', () => {
    const side = pack.quests.find(({ id }) => id === 'ko:quest:side-keyboard-setup')!;
    expect(side.optional).toBe(true);
    expect(side.xp).toBe(XP.side);
    expect(side.lessonIds).toEqual(['ko:lesson:h1-vowels-basic']);
    expect(side.skill).toBe('ko:hangul');
    expect(vi(side.extensions!['ko:activity'] as never)).toContain('không chấm điểm');
    expect(h1Days[0]!.sideQuestIds).toEqual(['ko:quest:side-keyboard-setup']);
    expect(h1Days[1]!.sideQuestIds).toBeUndefined();
    expect(h1Days[2]!.sideQuestIds).toBeUndefined();
  });

  it('plans 25-30 minutes of core work per day (author estimate, not measured), the optional side quest on top', () => {
    for (const day of h1Days) {
      const minutes = [...day.mainQuestIds, day.testId.replace('ko:test:', 'ko:quest:') + '-test']
        .map((id) => pack.quests.find((quest) => quest.id === id)!.minutes).reduce((sum, value) => sum + value, 0);
      expect(minutes, `day ${day.day}`).toBeGreaterThanOrEqual(25);
      expect(minutes, `day ${day.day}`).toBeLessThanOrEqual(30);
    }
  });
});

describe('H1 curriculum gates', () => {
  it('passes validation, hygiene and the shared curriculum checks with truncation', () => {
    expect(validateContentPack(pack, context, { extensions: extensionValidators })).toEqual([]);
    expect(checkContentHygiene(pack, { nativeLocales: ['vi'], isNativeText })).toEqual([]);
    expect(checkCurriculum(pack, options)).toEqual([]);
  });

  it('recycles every H1 word twice within 14 days now that H2 follows: no H1 word is left to the schedule truncation', () => {
    const { truncateAtScheduleEnd: _truncate, ...strict } = options;
    const issues = checkCurriculum(pack, strict as typeof options);
    expect(issues.every(({ message }) => message.includes('is recycled'))).toBe(true);
    const named = issues.map(({ message }) => /"(ko:vocab:[a-z-]+)"/u.exec(message)![1]!);
    const h1Words = hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h1').map(({ id }) => id);
    for (const id of h1Words) expect(named, id).not.toContain(id);
  });

  it('keeps every learner-facing H1 string free of editorial markers', () => {
    const copy: readonly Lesson[] = lessons;
    const blob = JSON.stringify(copy.map(({ blocks, questions }) => ({ blocks, questions: questions.map(({ prompt, explanations }) => ({ prompt, explanations })) })));
    for (const marker of ['Unverified', 'Inference', 'TODO', 'ai-draft', 'giáo viên xác nhận']) expect(blob).not.toContain(marker);
  });
});
