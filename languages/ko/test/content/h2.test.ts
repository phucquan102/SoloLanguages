import { describe, expect, it } from 'vitest';
import { validateContentPack } from '@solo/content-schema';
import type { ContentPack, LessonBlock, Question } from '@solo/content-schema';
import { checkContentHygiene, checkCurriculum } from '@solo/content-schema/testing';
import language from '../../src/index.ts';
import pack from '../../src/content/index.ts';
import {
  answerPositionBalance, koCurriculumOptions, listeningFallbacks, noAnswerInPrompt, noJamoCopy, untaughtRomanization, vocabIdsInText,
} from '../../src/content/authoring-checks.ts';
import { extensionValidators, testPolicySchema } from '../../src/content/extension-schemas.ts';
import { hangulVocabManifest } from '../../src/content/manifest/hangul.ts';
import { schedule, taughtJamoAfter, taughtJamoFor } from '../../src/content/hangul/h2.ts';
import { taughtJamoFor as taughtJamoForH1 } from '../../src/content/hangul/h1.ts';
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
const SLUGS = ['h2-cv-reading', 'h2-first-words', 'h2-aspirated', 'h2-tense', 'h2-triplets', 'h2-words', 'h2-review-reading'];
const lessons = pack.lessons.filter(({ unitId }) => unitId === 'ko:unit:h2');
const orderedLessons = pack.lessons; // H1 then H2: the order in which a learner meets them
const assessments = pack.assessments.filter(({ id }) => id.startsWith('ko:assessment:h2-'));
const practice = lessons.flatMap(({ questions }) => questions);
const allQuestions = [...practice, ...assessments];
const h2Days = pack.days!.filter(({ unitId }) => unitId === 'ko:unit:h2');
const h2Tests = pack.tests!.filter(({ id }) => id.startsWith('ko:test:h2-'));
const h2Words = hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h2');
const vi = (value: Question['prompt']): string => typeof value === 'string' ? value : Object.values(value).join(' ');
const textOf = (value: unknown): string[] => typeof value === 'string' ? [value]
  : value !== null && typeof value === 'object' ? Object.values(value).flatMap(textOf) : [];
const modeOf = (question: Question) => question.extensions?.['ko:answer-mode'];
const listeningOf = (question: Question) => question.stimulus === undefined ? undefined
  : { speak: question.stimulus.text, fallback: question.stimulus.fallback.prompt as { vi: string } };
const byId = new Map(allQuestions.map((question) => [question.id, question]));
const HANGUL_RUN = /[ᄀ-ᇿㄱ-ㆎ가-힣]+/gu;
const hangulOf = (text: string): string[] => text.match(HANGUL_RUN) ?? [];
const ticks = (text: string): string[] => [...text.matchAll(/`([a-z]+)`/gu)].map((match) => match[1]!);
const sourceOf = (question: Question) => (question.kind === 'choice' ? question.options.flatMap(textOf) : question.acceptedAnswers);
const taughtFor = (question: Question) => taughtJamoFor(question) ?? taughtJamoForH1(question);

describe('H2 lessons', () => {
  it('has the seven planned lessons in order, D5 with three, and the Hangul quest skills', () => {
    expect(lessons.map(({ id }) => id)).toEqual(SLUGS.map((slug) => `ko:lesson:${slug}`));
    expect(lessons.map(({ order }) => order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const lesson of lessons) {
      expect(lesson.stageId).toBe('ko:stage:hangul');
      expect(lesson.titles?.['vi']?.length).toBeGreaterThan(0);
      expect(lesson.titles?.['en']?.length).toBeGreaterThan(0);
      expect(['ko:hangul', 'ko:pronunciation']).toContain(lesson.skill);
    }
    expect(schedule.map(({ mainLessons }) => mainLessons.length)).toEqual([2, 3, 2]);
  });

  it('gives each lesson an objective, an explanation, 4-6 examples, a mistake block and 6-10 questions (>= 2 choice, >= 2 typed)', () => {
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
      for (const block of lesson.blocks) if (block.kind === 'mistake') expect(block.note['vi']!.length).toBeGreaterThan(40);
      for (const question of lesson.questions) expect(question.explanations?.['vi']?.length, question.id).toBeGreaterThan(10);
    }
  });

  it('shows RR under every example as `[reading] rr`, and the RR agrees with the Hangul (no sound change in H2)', () => {
    for (const lesson of lessons) {
      for (const block of lesson.blocks) {
        if (block.kind !== 'example') continue;
        expect(block.transcription, `${lesson.id} ${block.text}`).toMatch(/^\[[^\]]+\] [a-z ]+$/u);
        expect(isNativeText(block.text)).toBe(false);
        if (!block.text.includes('→') && !block.text.includes('+')) {
          const reading = block.transcription!.slice(1, block.transcription!.indexOf(']'));
          expect(reading, `${lesson.id} ${block.text}`).toBe(hangulOf(block.text).join(' '));
          const rr = block.transcription!.slice(block.transcription!.indexOf(']') + 2).split(' ').join('');
          expect(romanizeSyllables(block.text.replace(/[ /]/gu, '')), `${lesson.id} ${block.text}`).toBe(rr);
        } else if (block.text.includes('→')) {
          const rr = block.transcription!.slice(block.transcription!.indexOf(']') + 2).split(' ').join('');
          expect(romanizeSyllables(hangulOf(block.text.split('→')[1]!).join('')), `${lesson.id} ${block.text}`).toBe(rr);
        }
      }
    }
  });

  it('introduces the manifest vocabulary of each lesson, shows it in an example, and the lessons own 19 words', () => {
    for (const lesson of lessons) {
      const owned = hangulVocabManifest.filter(({ lessonSlug }) => `ko:lesson:${lessonSlug}` === lesson.id);
      expect(lesson.vocabIds).toEqual(owned.map(({ id }) => id));
      const shown = lesson.blocks.flatMap((block) => block.kind === 'example' ? block.vocabIds ?? [] : []);
      for (const row of owned) expect(shown, row.id).toContain(row.id);
    }
    expect(lessons.flatMap(({ vocabIds }) => vocabIds ?? [])).toHaveLength(19);
    expect(h2Words).toHaveLength(19);
  });

  it('recycles H1 words in new contexts: every review id is really used by a question of that lesson or test', () => {
    for (const lesson of lessons) {
      for (const id of lesson.reviewVocabIds ?? []) {
        expect(lesson.questions.some((question) => question.vocabIds?.includes(id)), `${lesson.id} ${id}`).toBe(true);
      }
    }
    for (const test of h2Tests) {
      for (const id of test.reviewVocabIds ?? []) {
        expect(test.questionIds.some((questionId) => byId.get(questionId)!.vocabIds?.includes(id)), `${test.id} ${id}`).toBe(true);
      }
    }
    const h1Reviewed = new Set([...lessons.flatMap(({ reviewVocabIds }) => reviewVocabIds ?? []), ...h2Tests.flatMap(({ reviewVocabIds }) => reviewVocabIds ?? [])]);
    // The D3 words have no later H1 day, so H2 must recycle each of them (the D2 words were recycled inside H1).
    for (const row of hangulVocabManifest.filter(({ lessonSlug }) => ['h1-consonants-nasal', 'h1-consonants-plain'].includes(lessonSlug))) {
      expect(h1Reviewed.has(row.id), row.id).toBe(true);
    }
  });

  it('has at least two review questions from older lessons in every lesson (guide A12)', () => {
    for (const lesson of lessons) {
      expect(lesson.questions.filter(({ id }) => id.includes('-review-')).length, lesson.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('teaches the plain / aspirated / tense contrast with hedged comparisons and the RR warning', () => {
    const text = (slug: string) => lessons.find((lesson) => lesson.id === `ko:lesson:${slug}`)!.blocks.flatMap((block) => textOf(block)).join(' ');
    expect(text('h2-aspirated')).toContain('RR chỉ gần đúng');
    expect(text('h2-aspirated')).toContain('ㅋ không phải “kh”');
    expect(text('h2-tense')).toContain('RR chỉ gần đúng');
    expect(text('h2-tense')).toContain('không có nghĩa là đọc dài');
    expect(text('h2-triplets')).toContain('RR chỉ gần đúng');
    for (const slug of SLUGS) expect(text(slug)).not.toMatch(/giống hệt|hoàn toàn như|chính xác là “/u);
  });

  it('does not mention tense letters before the tense lesson, so the aspirated lesson teaches plain versus aspirated first', () => {
    // Learner text only: block kinds and tip variants (`pattern`) are code, not text.
    const learnerText = (block: LessonBlock): string[] => Object.entries(block).filter(([key]) => key !== 'kind' && key !== 'variant').flatMap(([, value]) => textOf(value));
    const aspiratedBlocks = lessons[2]!.blocks.flatMap(learnerText).join(' ');
    expect(aspiratedBlocks).not.toMatch(/[ㄲㄸㅃㅆㅉ]|kk|tt|pp|ss|jj/u);
    for (const question of lessons[2]!.questions) {
      expect([...textOf(question.prompt), ...textOf(question.explanations), ...sourceOf(question)].join(' '), question.id).not.toMatch(/[ㄲㄸㅃㅆㅉ까따빠싸짜]/u);
    }
  });
});

describe('H2 questions', () => {
  it('uses unique ids and well-formed three-option choices', () => {
    expect(new Set(allQuestions.map(({ id }) => id)).size).toBe(allQuestions.length);
    for (const question of allQuestions) {
      if (question.kind !== 'choice') continue;
      expect(question.options.length, question.id).toBe(3);
      expect(question.correctIndex, question.id).toBeGreaterThanOrEqual(0);
      expect(question.correctIndex, question.id).toBeLessThan(3);
      const keys = question.options.map((option) => hangulKey(typeof option === 'string' ? option : Object.values(option)[0], 'keep'));
      expect(new Set(keys).size, question.id).toBe(3);
    }
  });

  it('names an answer mode on every typed question and uses each mode for what it is for (rule D1)', () => {
    const typed = allQuestions.filter((question): question is Question & { kind: 'typed' } => question.kind === 'typed');
    const counts = { hangul: 0, jamo: 0, 'vi-reading': 0 } as Record<string, number>;
    for (const question of typed) {
      const mode = modeOf(question);
      expect(isAnswerMode(mode), question.id).toBe(true);
      counts[mode as string] = (counts[mode as string] ?? 0) + 1;
      for (const answer of question.acceptedAnswers) {
        if (mode === 'jamo') expect(answer, question.id).toMatch(/^[ㄱ-ㅣ]$/u);
        else if (mode === 'vi-reading') expect(answer, question.id).toMatch(/^[a-zơưêô() -]+$/u);
        else expect(answer, question.id).toMatch(/^[가-힣]+(?: [가-힣]+)*$/u);
      }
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
        if (marks.length > 0) expect(marks.join(''), question.id).toBe(romanizeSyllables(question.acceptedAnswers[0]!.replace(/ /gu, '')));
      }
      if (question.kind === 'choice' && !listening) {
        const marks = ticks(stem);
        const key = question.options[question.correctIndex]!;
        if (marks.length === 1 && typeof key === 'string') expect(romanizeSyllables(key), question.id).toBe(marks[0]);
        if (marks.length === 3 && typeof key === 'string') expect(romanizeSyllables(key.replace(/ /gu, '')), question.id).toBe(marks.join(''));
      }
      if (question.kind === 'typed' && modeOf(question) === 'vi-reading') {
        const [word] = hangulOf(stem);
        expect(vietnameseReadingOfPronunciation(word!), question.id).toBe(question.acceptedAnswers[0]);
      }
      if (question.kind === 'typed' && modeOf(question) === 'jamo') {
        const [block] = hangulOf(stem);
        expect(decomposeText(block!), question.id).toContain(question.acceptedAnswers[0]);
      }
      if (question.kind === 'choice' && /^(?:Ôn bài trước: )?.\s\+\s.\stạo thành khối nào\?$/u.test(vi(question.prompt))) {
        const [first, second] = vi(question.prompt).replace('Ôn bài trước: ', '').split(' + ');
        expect(composeJamo(`${first}${second!.charAt(0)}`), question.id).toBe(question.options[question.correctIndex] as string);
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
      if (letters.length > 0) expect(gradeAnswer(letters, question).correct, `${question.id} ${letters}`).toBe(false);
      if (modeOf(question) === 'hangul') expect(textOf(question.prompt).join(' ').match(/[ㄱ-ㆎ]/gu) ?? [], question.id).toEqual([]);
    }
    expect(noJamoCopy(pack)).toEqual([]);
    expect(noAnswerInPrompt(pack)).toEqual([]);
  });

  it('uses only letters and words taught by that point (lesson order within a day, whole day for tests, D13)', () => {
    const taughtWords = (upTo: number) => new Set(orderedLessons.slice(0, upTo + 1).flatMap(({ vocabIds }) => vocabIds ?? []));
    const check = (id: string, jamoSet: string, lessonIndex: number, texts: string[]) => {
      for (const text of texts) {
        for (const letter of decomposeText(hangulOf(text).join(' ')).replace(/ /gu, '')) expect(jamoSet.includes(letter), `${id} uses ${letter} in “${text}”`).toBe(true);
        for (const word of vocabIdsInText(text)) expect(taughtWords(lessonIndex).has(word), `${id} uses ${word} early`).toBe(true);
      }
    };
    const all = (question: Question) => [...textOf(question.prompt), ...textOf(question.explanations), ...sourceOf(question), ...textOf(listeningOf(question)?.fallback)];
    lessons.forEach((lesson, index) => {
      const set = taughtJamoAfter[SLUGS[index]!]!;
      const at = 6 + index;
      for (const block of lesson.blocks) check(`${lesson.id} block`, set, at, textOf(block));
      for (const question of lesson.questions) check(question.id, set, at, all(question));
    });
    for (const question of assessments) {
      const day = schedule.find((row) => question.id.startsWith(`ko:assessment:${row.test.slug}-`))!;
      const last = SLUGS.indexOf(day.mainLessons[day.mainLessons.length - 1]!);
      check(question.id, taughtJamoAfter[SLUGS[last]!]!, 6 + last, all(question));
    }
  });

  it('tags vocabulary ids only with words the question really uses', () => {
    for (const question of allQuestions) {
      const shownText = [...textOf(question.prompt), ...sourceOf(question)].join(' / ');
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

  it('gives every new word at least two lesson questions that really use it', () => {
    for (const row of h2Words) {
      const lesson = lessons.find(({ id }) => id === `ko:lesson:${row.lessonSlug}`)!;
      expect(lesson.questions.filter((question) => question.vocabIds?.includes(row.id)).length, row.id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('H2 listening (core `stimulus`) and its non-audio fallback', () => {
  const listening = allQuestions.filter((question) => question.stimulus !== undefined);

  it('has listening in every lesson that trains sounds, each with a fallback of the same objective and no Hangul', () => {
    expect(listening.length).toBeGreaterThanOrEqual(14);
    for (const question of listening) {
      const spec = listeningOf(question)!;
      expect(spec.fallback['vi']!.length, question.id).toBeGreaterThan(10);
      expect(hangulOf(spec.fallback['vi']!), question.id).toEqual([]);
      expect(vi(question.prompt), question.id).not.toContain(spec.speak);
      if (question.kind === 'choice') expect(question.options.map((option) => String(option)), question.id).toContain(spec.speak);
      else expect(ticks(spec.fallback['vi']).length, question.id).toBeGreaterThan(0);
    }
    expect(listeningFallbacks(pack)).toEqual([]);
  });

  it('speaks syllable blocks and words only, never a lone letter', () => {
    for (const question of listening) expect(listeningOf(question)!.speak, question.id).toMatch(/^[가-힣]+$/u);
  });

  it('orders the contrasts for a beginner: plain vs aspirated first, then plain vs tense, then all three', () => {
    const [a, b, c] = [lessons[2]!, lessons[3]!, lessons[4]!].map((lesson) => lesson.questions.filter(({ stimulus }) => stimulus !== undefined && stimulus.text.length === 1));
    for (const question of a!) {
      const options = (question as Extract<Question, { kind: 'choice' }>).options.map(String);
      expect(options.join(''), question.id).not.toMatch(/[까따빠싸짜]/u);
    }
    for (const question of b!) {
      if (question.kind !== 'choice') continue;
      expect(question.options.map(String).join(''), question.id).not.toMatch(/[카타파차]/u);
    }
    for (const question of c!) {
      if (question.kind !== 'choice') continue;
      const blocks = question.options.map(String);
      // Three-way: the options are the plain, aspirated and tense block of one family.
      const onsets = blocks.map((block) => decomposeText(block)[0]!);
      expect(new Set(onsets).size, question.id).toBe(3);
    }
  });

  it('keeps test fallbacks and prompts new compared with every H2 practice stem and fallback (guide A13)', () => {
    const practiceTexts = new Set(practice.flatMap((question) => [vi(question.prompt), ...textOf(listeningOf(question)?.fallback)]));
    for (const question of assessments.filter((item) => item.stimulus !== undefined)) {
      expect(practiceTexts.has(listeningOf(question)!.fallback['vi']!), question.id).toBe(false);
      expect(practiceTexts.has(vi(question.prompt)), question.id).toBe(false);
    }
  });

  it('keeps listening within the plan caps: at most 3 of 10 in a Daily Test and 6 of 20 in the checkpoint', () => {
    for (const test of h2Tests) {
      const count = test.questionIds.filter((id) => byId.get(id)!.stimulus !== undefined).length;
      expect(count, test.id).toBeLessThanOrEqual(test.kind === 'unit' ? 6 : 3);
    }
  });
});

describe('H2 example audio (`speak`)', () => {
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
    expect(speakOf('ㅂ + ㅣ = 비')).toBe('비');
    expect(speakOf('가 / 까')).toBe('가 | 까');
    expect(speakOf('호 / 수 → 호수')).toBe('호 | 수 | 호수');
    expect(speakOf('가 카 까')).toBe('가 | 카 | 까');
    expect(speakOf('아빠')).toBe('아빠');
  });
});

describe('H2 answer positions, taught letters in RR and the new checks', () => {
  it('passes the answer-position balance check in every lesson and test, and uses all three positions in H2', () => {
    expect(answerPositionBalance(pack)).toEqual([]);
    const counts = [0, 0, 0];
    for (const question of allQuestions) if (question.kind === 'choice') counts[question.correctIndex]! += 1;
    expect(counts.every((count) => count / counts.reduce((a, b) => a + b, 0) > 0.25)).toBe(true);
    // Every H2 lesson and test balances on its own.
    for (const lesson of lessons) {
      const positions = lesson.questions.flatMap((question) => question.kind === 'choice' ? [question.correctIndex] : []);
      for (const position of [0, 1, 2]) expect(positions.filter((value) => value === position).length / positions.length, lesson.id).toBeLessThanOrEqual(0.5);
    }
  });

  it('shows only RR of taught letters, and rejects an untaught one in the aspirated lesson (`kk` before ㄲ is taught)', () => {
    expect(untaughtRomanization(pack, taughtFor)).toEqual([]);
    const copy = structuredClone(pack) as unknown as { lessons: { questions: { id: string; options?: string[] }[] }[] };
    const question = copy.lessons.flatMap(({ questions }) => questions).find(({ id }) => id === 'ko:question:h2-aspirated-block-cha')!;
    question.options = ['자', '사', '짜'];
    expect(untaughtRomanization(copy as unknown as ContentPack, taughtFor)).toEqual([]);
    const fallback = structuredClone(pack) as unknown as { lessons: { questions: { id: string; stimulus?: { fallback: { prompt: Record<string, string> } } }[] }[] };
    fallback.lessons.flatMap(({ questions }) => questions).find(({ id }) => id === 'ko:question:h2-aspirated-listen-ka')!.stimulus!.fallback.prompt['vi'] = 'Chọn khối đọc là `kka`.';
    expect(untaughtRomanization(fallback as unknown as ContentPack, taughtFor).some(({ message }) => message.includes('ㄲ'))).toBe(true);
  });
});

describe('H2 schedule, tests and quests', () => {
  const test = (slug: string) => h2Tests.find(({ id }) => id === `ko:test:${slug}`)!;

  it('has days 4, 5 and 6 from an explicit table; D5 has three main lessons and D6 closes with the checkpoint', () => {
    expect(h2Days.map(({ day }) => day)).toEqual([4, 5, 6]);
    expect(h2Days.map(({ mainQuestIds }) => mainQuestIds)).toEqual([
      ['ko:quest:h2-cv-reading', 'ko:quest:h2-first-words'],
      ['ko:quest:h2-aspirated', 'ko:quest:h2-tense', 'ko:quest:h2-triplets'],
      ['ko:quest:h2-words', 'ko:quest:h2-review-reading'],
    ]);
    expect(h2Days.map(({ testId }) => testId)).toEqual(['ko:test:h2-day4', 'ko:test:h2-day5', 'ko:test:h2-day6']);
    expect(h2Tests.map(({ kind }) => kind)).toEqual(['daily', 'daily', 'unit']);
    for (const day of h2Days) expect(day.stageId).toBe('ko:stage:hangul');
    expect(schedule.flatMap(({ mainLessons }) => mainLessons)).toEqual(SLUGS);
  });

  it('keeps the two-lesson Daily Test at 10 questions in 4/3/3 order with at least 3 typed', () => {
    const questions = test('h2-day4').questionIds.map((id) => byId.get(id)!);
    expect(questions).toHaveLength(10);
    expect(questions.map(({ category }) => category)).toEqual([
      'lesson-a', 'lesson-a', 'lesson-a', 'lesson-a', 'lesson-b', 'lesson-b', 'lesson-b', 'review', 'review', 'review',
    ]);
    expect(questions.filter(({ kind }) => kind === 'typed').length).toBeGreaterThanOrEqual(3);
    expect(test('h2-day4').passRatio).toBe(0.85);
  });

  it('gives the three-lesson day a 3/3/2 split over its lessons plus 2 review questions (plan section 7)', () => {
    const questions = test('h2-day5').questionIds.map((id) => byId.get(id)!);
    expect(questions).toHaveLength(10);
    expect(questions.map(({ category }) => category)).toEqual([
      'lesson-a', 'lesson-a', 'lesson-a', 'lesson-b', 'lesson-b', 'lesson-b', 'lesson-c', 'lesson-c', 'review', 'review',
    ]);
    expect(questions.filter(({ kind }) => kind === 'typed').length).toBeGreaterThanOrEqual(3);
    expect(questions.filter(({ category }) => category === 'lesson-c').every(({ group }) => group === 'ko:lesson:h2-triplets')).toBe(true);
    expect(test('h2-day5').passRatio).toBe(0.85);
  });

  it('makes D6 a 20-question checkpoint: 16 from this unit (4 + 4 + 8 review of D4-D5) and 4 reviewing H1, at least 6 typed', () => {
    const checkpoint = test('h2-day6');
    const questions = checkpoint.questionIds.map((id) => byId.get(id)!);
    expect(questions).toHaveLength(20);
    const count = (category: string) => questions.filter((question) => question.category === category).length;
    expect([count('lesson-a'), count('lesson-b'), count('review')]).toEqual([4, 4, 12]);
    expect(questions.filter(({ kind }) => kind === 'typed').length).toBeGreaterThanOrEqual(6);
    const reviews = questions.filter((question) => question.category === 'review').map(({ prompt }) => vi(prompt));
    expect(reviews.filter((prompt) => prompt.startsWith('Ôn ngày 4')).length).toBe(3);
    expect(reviews.filter((prompt) => prompt.startsWith('Ôn ngày 5')).length).toBe(5);
    expect(reviews.filter((prompt) => /^Ôn ngày [123]:/u.test(prompt)).length).toBe(4);
    expect(checkpoint.passRatio).toBe(0.85);
  });

  it('groups test questions by their lesson slot and by unit for review, and has no warm-up wording on H2 days', () => {
    for (const question of assessments) {
      expect(question.category).toMatch(/^(?:lesson-a|lesson-b|lesson-c|review)$/u);
      if (question.category === 'review') expect(question.group).toBe('ko:unit:h2');
      else expect(question.group).toMatch(/^ko:lesson:h2-/u);
      expect(vi(question.prompt)).not.toMatch(/warm-up|Khởi động/u);
    }
  });

  it('wires main quests, test quests and XP 10/20/30; three-lesson day uses 8-minute lessons, 25-30 minutes a day', () => {
    const quest = (id: string) => pack.quests.find((item) => item.id === id)!;
    for (const lesson of lessons) {
      const main = quest(lesson.id.replace('ko:lesson:', 'ko:quest:'));
      expect(main.lessonIds).toEqual([lesson.id]);
      expect(main.xp).toBe(XP.main);
      expect(main.optional).toBe(false);
      expect(main.minutes).toBe(['h2-aspirated', 'h2-tense', 'h2-triplets'].some((slug) => lesson.id.endsWith(slug)) ? 8 : 10);
    }
    for (const day of h2Days) {
      const tq = quest(day.testId.replace('ko:test:', 'ko:quest:') + '-test');
      const policy = testPolicySchema.parse(tq.extensions!['ko:test-policy']);
      expect(policy.testId).toBe(day.testId);
      expect(policy.afterQuestIds).toEqual(day.mainQuestIds);
      expect(policy.repeatXp).toBe(0);
      expect(tq.xp).toBe(day.testId === 'ko:test:h2-day6' ? XP.unit : XP.daily);
      const minutes = [...day.mainQuestIds.map((id) => quest(id).minutes), tq.minutes].reduce((sum, value) => sum + value, 0);
      expect(minutes, `day ${day.day}`).toBeGreaterThanOrEqual(25);
      expect(minutes, `day ${day.day}`).toBeLessThanOrEqual(30);
    }
    expect(quest('ko:quest:h2-day6-test').titles['vi']).toContain('Checkpoint');
  });
});

describe('H2 curriculum gates', () => {
  it('passes validation, hygiene and the shared curriculum checks (with the schedule truncation of the unfinished course)', () => {
    expect(validateContentPack(pack, context, { extensions: extensionValidators })).toEqual([]);
    expect(checkContentHygiene(pack, { nativeLocales: ['vi'], isNativeText })).toEqual([]);
    expect(checkCurriculum(pack, options)).toEqual([]);
  });

  it('needs the truncation only for the words of D5 and D6 that lack later days; every D4 word is recycled twice', () => {
    const { truncateAtScheduleEnd: _truncate, ...strict } = options;
    const issues = checkCurriculum(pack, strict as typeof options);
    expect(issues.every(({ message }) => message.includes('is recycled'))).toBe(true);
    const named = issues.map(({ message }) => /"(ko:vocab:[a-z-]+)"/u.exec(message)![1]!);
    for (const row of h2Words.filter(({ lessonSlug }) => ['h2-cv-reading', 'h2-first-words'].includes(lessonSlug))) expect(named, row.id).not.toContain(row.id);
    for (const row of hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h1')) expect(named, row.id).not.toContain(row.id);
  });

  it('keeps every learner-facing H2 string free of editorial markers', () => {
    const blob = JSON.stringify(lessons.map(({ blocks, questions }) => ({ blocks, questions: questions.map(({ prompt, explanations }) => ({ prompt, explanations })) })));
    for (const marker of ['Unverified', 'Inference', 'TODO', 'ai-draft', 'giáo viên xác nhận']) expect(blob).not.toContain(marker);
  });
});
