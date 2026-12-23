import { coreQuestions } from './listening-check.ts';
import { describe, expect, it } from 'vitest';
import { validateContentPack } from '@solo/content-schema';
import type { LessonBlock, Question } from '@solo/content-schema';
import { checkContentHygiene, checkCurriculum } from '@solo/content-schema/testing';
import language from '../../src/index.ts';
import pack from '../../src/content/index.ts';
import {
  answerPositionBalance, koCurriculumOptions, listeningFallbacks, noAnswerInPrompt, noJamoCopy, untaughtRomanization, vocabIdsInText,
} from '../../src/content/authoring-checks.ts';
import { extensionValidators, testPolicySchema } from '../../src/content/extension-schemas.ts';
import { hangulVocabManifest } from '../../src/content/manifest/hangul.ts';
import { taughtJamoFor as taughtJamoForH1 } from '../../src/content/hangul/h1.ts';
import { taughtJamoFor as taughtJamoForH2 } from '../../src/content/hangul/h2.ts';
import { taughtJamoFor as taughtJamoForH3 } from '../../src/content/hangul/h3.ts';
import { taughtJamoFor as taughtJamoForH4 } from '../../src/content/hangul/h4.ts';
import { taughtJamoFor as taughtJamoForH5 } from '../../src/content/hangul/h5.ts';
import type { ScheduleRow } from '../../src/content/schedule.ts';
import { XP } from '../../src/content/unit-content.ts';
import { gradeAnswer, isAnswerMode } from '../../src/grading.ts';
import { composeJamo, decomposeText } from '../../src/hangul.ts';
import { romanizeSyllables } from '../../src/romanization.ts';
import { hangulKey } from '../../src/text-tools.ts';
import { isNativeText } from '../fixtures/native-text.ts';

export const HANGUL_RUN = /[ᄀ-ᇿㄱ-ㆎ가-힣]+/gu;
export const BLOCK_RUN = /[가-힣]+/gu;
export const hangulOf = (text: string): string[] => text.match(HANGUL_RUN) ?? [];
export const blocksOf = (text: string): string[] => text.match(BLOCK_RUN) ?? [];
export const ticks = (text: string): string[] => [...text.matchAll(/`([a-z]+)`/gu)].map((match) => match[1]!);
export const textOf = (value: unknown): string[] => typeof value === 'string' ? [value]
  : value !== null && typeof value === 'object' ? Object.values(value).flatMap(textOf) : [];
export const vi = (value: Question['prompt']): string => typeof value === 'string' ? value : Object.values(value).join(' ');
export const modeOf = (question: Question) => question.extensions?.['ko:answer-mode'];
export const listeningOf = (question: Question) => question.stimulus === undefined ? undefined
  : { speak: question.stimulus.text, fallback: question.stimulus.fallback.prompt as { vi: string } };
export const sourceOf = (question: Question) => (question.kind === 'choice' ? question.options.flatMap(textOf) : question.acceptedAnswers);
export const taughtForAll = (question: Question) =>
  taughtJamoForH5(question) ?? taughtJamoForH4(question) ?? taughtJamoForH3(question) ?? taughtJamoForH2(question) ?? taughtJamoForH1(question);
/** Letters of a compound final, so that "the first letter of the double final" can be checked against a block. */
const COMPOUND: Record<string, string> = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㅄ': 'ㅂㅅ' };
export const lettersOfBlock = (block: string): string => [...decomposeText(block)].map((letter) => COMPOUND[letter] ?? letter).join('');

export interface UnitSuite {
  readonly name: string;
  readonly unitId: string;
  readonly slugs: readonly string[];
  readonly schedule: readonly ScheduleRow[];
  readonly days: readonly number[];
  /** Letters taught up to the end of each lesson, by slug. */
  readonly lettersAfter: Readonly<Record<string, string>>;
  readonly wordCount: number;
  readonly lessonsBefore: number;
  /** Lessons that are reading practice, with a looser 'at least one new word' rule. */
  readonly noNewWordLessons?: readonly string[];
  /** The reading a learner is shown under an example text, from its Hangul (undefined: the spelling). */
  readonly readingOf: (text: string) => string | undefined;
  /** Checkpoint review counts: prefix regex source and the number of review questions that start with it. */
  readonly checkpoint: { readonly day: number; readonly counts: readonly [number, number, number]; readonly reviews: readonly [string, number][] };
  readonly dailyDays: readonly number[];
  readonly threeLessonSlugs?: readonly string[];
  readonly unitFile: string;
  /** The RR under an example (and in a listening fallback) is the RR of its READING, because the unit teaches sound changes. */
  readonly rrFromReading?: boolean;
  /** Extra per-question check run on every question of the unit (finals, compound vowels, ...). */
  readonly extraTexts?: (question: Question) => void;
}

export function registerUnitSuite(cfg: UnitSuite): void {
  const lessons = pack.lessons.filter(({ unitId }) => unitId === cfg.unitId);
  const orderedLessons = pack.lessons;
  const slugPrefix = cfg.unitId.replace('ko:unit:', '');
  const assessments = pack.assessments.filter(({ id }) => id.startsWith(`ko:assessment:${slugPrefix}-`));
  const practice = lessons.flatMap(({ questions }) => questions);
  const allQuestions = [...practice, ...assessments];
  const unitDays = pack.days!.filter(({ unitId }) => unitId === cfg.unitId);
  const unitTests = pack.tests!.filter(({ id }) => id.startsWith(`ko:test:${slugPrefix}-`));
  const words = hangulVocabManifest.filter(({ unitId }) => unitId === cfg.unitId);
  const byId = new Map([...practice, ...pack.assessments].map((question) => [question.id, question]));
  const options = koCurriculumOptions(pack);
  const context = {
    language: language.manifest.code,
    skills: language.skills.map((skill) => skill.id),
    levels: Object.fromEntries(language.levelFrameworks.map((framework) => [framework.code, framework.levels.map((level) => level.code)])),
    courses: Object.fromEntries(language.courses.map((course) => [course.code, { framework: course.framework, levels: course.levels }])),
  };
  const test = (slug: string) => unitTests.find(({ id }) => id === `ko:test:${slug}`)!;
  const examples = lessons.flatMap((lesson) => lesson.blocks.filter((block): block is Extract<LessonBlock, { kind: 'example' }> => block.kind === 'example'));
  const learnerText = (block: LessonBlock): string[] => Object.entries(block).filter(([key]) => key !== 'kind' && key !== 'variant').flatMap(([, value]) => textOf(value));

  describe(`${cfg.name} lessons`, () => {
    it('has the planned lessons in order with the Hangul quest skills, and the planned days', () => {
      expect(lessons.map(({ id }) => id)).toEqual(cfg.slugs.map((slug) => `ko:lesson:${slug}`));
      expect(lessons.map(({ order }) => order)).toEqual(cfg.slugs.map((_slug, index) => index + 1));
      for (const lesson of lessons) {
        expect(lesson.stageId).toBe('ko:stage:hangul');
        expect(lesson.titles?.['vi']?.length).toBeGreaterThan(0);
        expect(lesson.titles?.['en']?.length).toBeGreaterThan(0);
        expect(['ko:hangul', 'ko:pronunciation']).toContain(lesson.skill);
      }
      expect(cfg.schedule.map(({ day }) => day)).toEqual([...cfg.days]);
      expect(cfg.schedule.flatMap(({ mainLessons }) => mainLessons)).toEqual([...cfg.slugs]);
    });

    it('gives each lesson an objective, an explanation, 4-6 examples, a mistake block and 6-10 questions (>= 2 choice, >= 2 typed)', () => {
      for (const lesson of lessons) {
        const kinds = lesson.blocks.map(({ kind }) => kind);
        expect(kinds.filter((kind) => kind === 'objective'), lesson.id).toHaveLength(1);
        expect(kinds, lesson.id).toContain('explanation');
        expect(kinds.filter((kind) => kind === 'mistake').length, lesson.id).toBeGreaterThanOrEqual(1);
        const own = lesson.blocks.filter((block): block is Extract<LessonBlock, { kind: 'example' }> => block.kind === 'example');
        expect(own.length, lesson.id).toBeGreaterThanOrEqual(4);
        expect(own.length, lesson.id).toBeLessThanOrEqual(6);
        for (const block of own) expect(block.translations?.['vi']?.length, `${lesson.id} ${block.text}`).toBeGreaterThan(0);
        expect(lesson.questions.length, lesson.id).toBeGreaterThanOrEqual(6);
        expect(lesson.questions.length, lesson.id).toBeLessThanOrEqual(10);
        const choice = lesson.questions.filter(({ kind }) => kind === 'choice').length;
        expect(choice, lesson.id).toBeGreaterThanOrEqual(2);
        expect(lesson.questions.length - choice, lesson.id).toBeGreaterThanOrEqual(2);
        for (const block of lesson.blocks) if (block.kind === 'mistake') expect(block.note['vi']!.length).toBeGreaterThan(40);
        for (const question of lesson.questions) expect(question.explanations?.['vi']?.length, question.id).toBeGreaterThan(10);
      }
    });

    it('shows `[reading] RR` under every example; the reading and the RR agree with the Hangul', () => {
      for (const block of examples) {
        expect(block.transcription, block.text).toMatch(/^\[[^\]]+\] [a-z ]+$/u);
        expect(isNativeText(block.text), block.text).toBe(false);
        const reading = block.transcription!.slice(1, block.transcription!.indexOf(']'));
        const rr = block.transcription!.slice(block.transcription!.indexOf(']') + 2).split(' ').join('');
        if (block.text.includes('→')) {
          expect(romanizeSyllables(blocksOf(block.text.split('→')[1]!).join('')), block.text).toBe(rr);
          continue;
        }
        const expected = cfg.readingOf(block.text);
        if (expected !== undefined) expect(reading, block.text).toBe(expected);
        if (!block.text.includes('+')) {
          expect(reading.split(' ').length, block.text).toBe(blocksOf(block.text).length);
        }
        if (cfg.rrFromReading === true) expect(romanizeSyllables(reading.split(' ').join('')), block.text).toBe(rr);
        else if (!block.text.includes('다')) {
          expect(romanizeSyllables(blocksOf(block.text).join('')), block.text).toBe(rr);
        }
      }
    });

    it(`introduces the manifest vocabulary of each lesson, shows it in an example, and the lessons own ${cfg.wordCount} words`, () => {
      for (const lesson of lessons) {
        const owned = hangulVocabManifest.filter(({ lessonSlug }) => `ko:lesson:${lessonSlug}` === lesson.id);
        expect(lesson.vocabIds).toEqual(owned.map(({ id }) => id));
        const shown = lesson.blocks.flatMap((block) => block.kind === 'example' ? block.vocabIds ?? [] : []);
        for (const row of owned) expect(shown, row.id).toContain(row.id);
        if (owned.length === 0) expect(cfg.noNewWordLessons ?? [], lesson.id).toContain(lesson.id.replace('ko:lesson:', ''));
      }
      expect(lessons.flatMap(({ vocabIds }) => vocabIds ?? [])).toHaveLength(cfg.wordCount);
      expect(words).toHaveLength(cfg.wordCount);
    });

    it('recycles older words in new contexts: every review id is really used by a question of that lesson or test, from earlier days only', () => {
      for (const lesson of lessons) {
        for (const id of lesson.reviewVocabIds ?? []) {
          expect(lesson.questions.some((question) => question.vocabIds?.includes(id)), `${lesson.id} ${id}`).toBe(true);
          expect(lesson.vocabIds ?? [], `${lesson.id} ${id}`).not.toContain(id);
        }
      }
      for (const row of unitTests) {
        for (const id of row.reviewVocabIds ?? []) {
          expect(row.questionIds.some((questionId) => byId.get(questionId)!.vocabIds?.includes(id)), `${row.id} ${id}`).toBe(true);
        }
      }
    });

    it('has at least two review questions from older lessons in every lesson (guide A12)', () => {
      for (const lesson of lessons) {
        expect(lesson.questions.filter(({ id }) => id.includes('-review-')).length, lesson.id).toBeGreaterThanOrEqual(2);
      }
    });

    it('keeps learner text free of editorial markers and of identity claims about Vietnamese sounds', () => {
      const blob = JSON.stringify(lessons.map(({ blocks, questions }) => ({ blocks, questions: questions.map(({ prompt, explanations }) => ({ prompt, explanations })) })));
      for (const marker of ['Unverified', 'Inference', 'TODO', 'ai-draft', 'giáo viên xác nhận']) expect(blob).not.toContain(marker);
      for (const lesson of lessons) {
        const text = lesson.blocks.flatMap(learnerText).join(' ');
        expect(text, lesson.id).not.toMatch(/giống hệt|hoàn toàn như|chính xác là “/u);
      }
    });
  });

  describe(`${cfg.name} questions`, () => {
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

    it('names an answer mode on every typed question, never romanization (the plan keeps it for H1-H2), and uses each mode for what it is for', () => {
      const typed = allQuestions.filter((question): question is Question & { kind: 'typed' } => question.kind === 'typed');
      const counts = { hangul: 0, jamo: 0 } as Record<string, number>;
      for (const question of typed) {
        const mode = modeOf(question);
        expect(isAnswerMode(mode), question.id).toBe(true);
        expect(mode, question.id).not.toBe('romanization');
        expect(mode, question.id).not.toBe('hangul-strict-spacing');
        counts[mode as string] = (counts[mode as string] ?? 0) + 1;
        for (const answer of question.acceptedAnswers) {
          if (mode === 'jamo') expect(answer, question.id).toMatch(/^[ㄱ-ㅣ]$/u);
          else expect(answer, question.id).toMatch(/^[가-힣]+(?: [가-힣]+)*$/u);
        }
      }
      expect(counts['hangul']).toBeGreaterThan(0);
      expect(counts['jamo']).toBeGreaterThan(0);
    });

    it('grades every stored answer correct and every other option of a choice question wrong', () => {
      for (const question of allQuestions) {
        if (question.kind === 'typed') {
          for (const answer of question.acceptedAnswers) {
            expect(gradeAnswer(answer, question).correct, `${question.id} ${answer}`).toBe(true);
            if (modeOf(question) === 'hangul') expect(gradeAnswer(decomposeText(answer), question).correct, `${question.id} letters`).toBe(true);
          }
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
        if (question.kind === 'typed' && modeOf(question) === 'jamo') {
          const [block] = blocksOf(stem);
          expect(lettersOfBlock(block!), question.id).toContain(question.acceptedAnswers[0]);
        }
        if (question.kind === 'choice' && /^(?:Ôn bài trước: )?(?:Ngày \d+: )?.\s\+\s.\stạo thành khối nào\?$/u.test(stem)) {
          const [first, second] = stem.replace(/^(?:Ôn bài trước: )?(?:Ngày \d+: )?/u, '').split(' + ');
          expect(composeJamo(`${first}${second!.charAt(0)}`), question.id).toBe(question.options[question.correctIndex] as string);
        }
        if (listening) {
          const key = question.kind === 'choice' ? question.options[question.correctIndex] : question.acceptedAnswers[0];
          expect(key, question.id).toBe(listening.speak);
          const shown = ticks(listening.fallback['vi']).join('');
          if (cfg.rrFromReading === true) {
            const reading = cfg.readingOf(listening.speak) ?? listening.speak;
            expect([romanizeSyllables(listening.speak), romanizeSyllables(reading.split(' ').join(''))], question.id).toContain(shown);
          } else expect(shown, question.id).toBe(romanizeSyllables(listening.speak));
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
          for (const letter of decomposeText(hangulOf(text).join(' ')).replace(/ /gu, '')) {
            expect(jamoSet.includes(letter) || COMPOUND[letter] !== undefined, `${id} uses ${letter} in “${text}”`).toBe(true);
          }
          for (const word of vocabIdsInText(text,'hangul')) expect(taughtWords(lessonIndex).has(word), `${id} uses ${word} early`).toBe(true);
        }
      };
      const all = (question: Question) => [...textOf(question.prompt), ...textOf(question.explanations), ...sourceOf(question), ...textOf(listeningOf(question)?.fallback)];
      lessons.forEach((lesson, index) => {
        const set = cfg.lettersAfter[cfg.slugs[index]!]!;
        const at = cfg.lessonsBefore + index;
        for (const block of lesson.blocks) check(`${lesson.id} block`, set, at, textOf(block));
        for (const question of lesson.questions) check(question.id, set, at, all(question));
      });
      for (const question of assessments) {
        const day = cfg.schedule.find((row) => question.id.startsWith(`ko:assessment:${row.test.slug}-`))!;
        const last = cfg.slugs.indexOf(day.mainLessons[day.mainLessons.length - 1]!);
        check(question.id, cfg.lettersAfter[cfg.slugs[last]!]!, cfg.lessonsBefore + last, all(question));
      }
      if (cfg.extraTexts !== undefined) for (const question of allQuestions) cfg.extraTexts(question);
    });

    it('tags vocabulary ids only with words the question really uses', () => {
      for (const question of allQuestions) {
        const shownText = [...textOf(question.prompt), ...sourceOf(question)].join(' / ');
        const shown = new Set(vocabIdsInText(shownText,'hangul'));
        const rr = new Set(ticks([vi(question.prompt), ...textOf(listeningOf(question)?.fallback)].join(' ')));
        for (const id of question.vocabIds ?? []) {
          const row = hangulVocabManifest.find((word) => word.id === id)!;
          const gloss = row.gloss.vi.split(',')[0]!.toLowerCase();
          const used = shown.has(id) || rr.has(row.romanization) || shownText.toLowerCase().includes(gloss)
            || hangulOf(shownText).some((token) => token.includes(row.hangul))
            || shownText.replace(/\s/gu, '').includes(row.hangul.replace(/ /gu, ''));
          expect(used, `${question.id} tags ${id}`).toBe(true);
        }
      }
    });

    it('gives every new word at least two lesson questions that really use it', () => {
      for (const row of words) {
        const lesson = lessons.find(({ id }) => id === `ko:lesson:${row.lessonSlug}`)!;
        expect(lesson.questions.filter((question) => question.vocabIds?.includes(row.id)).length, row.id).toBeGreaterThanOrEqual(2);
      }
    });
  });

  describe(`${cfg.name} listening (core \`stimulus\`) and its non-audio fallback`, () => {
    const listening = allQuestions.filter((question) => question.stimulus !== undefined);

    it('has listening with a fallback of the same objective and no Hangul; typed listening answers are decided by the fallback RR', () => {
      expect(listening.length).toBeGreaterThanOrEqual(8);
      for (const question of listening) {
        const spec = listeningOf(question)!;
        expect(spec.fallback['vi']!.length, question.id).toBeGreaterThan(10);
        expect(hangulOf(spec.fallback['vi']!), question.id).toEqual([]);
        expect(vi(question.prompt), question.id).not.toContain(spec.speak);
        if (question.kind === 'choice') expect(question.options.map((option) => String(option)), question.id).toContain(spec.speak);
        else expect(ticks(spec.fallback['vi']).length, question.id).toBeGreaterThan(0);
        expect(spec.speak, question.id).toMatch(/^[가-힣]+$/u);
      }
      expect(listeningFallbacks(pack)).toEqual([]);
    });

    it('never makes a listening item depend on telling ㅐ from ㅔ (or ㅚ ㅙ ㅞ apart): spelling items test that, ear items do not', () => {
      const merge = (text: string) => decomposeText(text).replace(/ㅔ/gu, 'ㅐ').replace(/ㅖ/gu, 'ㅒ').replace(/[ㅞㅚ]/gu, 'ㅙ');
      for (const question of listening) {
        if (question.kind === 'choice') {
          const keys = question.options.map((option) => merge(String(option)));
          expect(new Set(keys).size, question.id).toBe(3);
        } else {
          // Dictation by ear cannot decide between spellings that sound alike.
          expect(decomposeText(question.acceptedAnswers[0]!), question.id).not.toMatch(/[ㅐㅔㅒㅖㅙㅞㅚ]/u);
        }
      }
    });

    it('keeps test fallbacks and prompts new compared with every practice stem and fallback of the unit (guide A13)', () => {
      const practiceTexts = new Set(practice.flatMap((question) => [vi(question.prompt), ...textOf(listeningOf(question)?.fallback)]));
      for (const question of assessments) {
        expect(practiceTexts.has(vi(question.prompt)), question.id).toBe(false);
        if (question.stimulus !== undefined) expect(practiceTexts.has(listeningOf(question)!.fallback['vi']!), question.id).toBe(false);
      }
    });

    it('keeps listening within the plan caps: at most 3 in a Daily Test and 6 in the checkpoint', () => {
      for (const row of unitTests) {
        const count = row.questionIds.filter((id) => byId.get(id)!.stimulus !== undefined).length;
        expect(count, row.id).toBeLessThanOrEqual(row.kind === 'unit' ? 6 : 3);
      }
    });
  });

  describe(`${cfg.name} example audio (\`speak\`)`, () => {
    it('gives every example an effective speech text of Hangul syllable blocks, spaces and the | delimiter only', () => {
      for (const block of examples) {
        const spoken = block.speak ?? block.text;
        expect(spoken, block.text).toMatch(/^[가-힣]+(?: \| [가-힣]+| [가-힣]+)*$/u);
        expect(spoken, block.text).not.toMatch(/[ㄱ-ㆎ/+=→]/u);
      }
    });
  });

  describe(`${cfg.name} answer positions, taught letters in RR and the shared checks`, () => {
    it('passes the answer-position balance check in every lesson and test, and uses all three positions', () => {
      expect(answerPositionBalance(pack)).toEqual([]);
      const counts = [0, 0, 0];
      for (const question of allQuestions) if (question.kind === 'choice') counts[question.correctIndex]! += 1;
      expect(counts.every((count) => count / counts.reduce((a, b) => a + b, 0) > 0.25), JSON.stringify(counts)).toBe(true);
      for (const lesson of lessons) {
        const positions = lesson.questions.flatMap((question) => question.kind === 'choice' ? [question.correctIndex] : []);
        for (const position of [0, 1, 2]) expect(positions.filter((value) => value === position).length / positions.length, lesson.id).toBeLessThanOrEqual(0.5);
      }
    });

    it('shows only RR of taught letters (finals included)', () => {
      expect(untaughtRomanization(pack, taughtForAll)).toEqual([]);
    });
  });

  describe(`${cfg.name} schedule, tests and quests`, () => {
    it('has the planned days from an explicit table, and each Daily Test or checkpoint closes its day', () => {
      expect(unitDays.map(({ day }) => day)).toEqual([...cfg.days]);
      expect(unitDays.map(({ mainQuestIds }) => mainQuestIds)).toEqual(cfg.schedule.map(({ mainLessons }) => mainLessons.map((slug) => `ko:quest:${slug}`)));
      expect(unitDays.map(({ testId }) => testId)).toEqual(cfg.schedule.map(({ test: row }) => `ko:test:${row.slug}`));
      expect(unitTests.map(({ kind }) => kind)).toEqual(cfg.schedule.map(({ test: row }) => row.kind));
      for (const day of unitDays) expect(day.stageId).toBe('ko:stage:hangul');
    });

    it('keeps the 10 core Daily Test questions in 4/3/3 order with at least 3 typed', () => {
      for (const day of cfg.dailyDays) {
        const row = cfg.schedule.find((item) => item.day === day)!;
        const questions = coreQuestions(test(row.test.slug).questionIds.map((id) => byId.get(id)!));
        expect(questions, row.test.slug).toHaveLength(10);
        expect(questions.map(({ category }) => category), row.test.slug).toEqual([
          'lesson-a', 'lesson-a', 'lesson-a', 'lesson-a', 'lesson-b', 'lesson-b', 'lesson-b', 'review', 'review', 'review',
        ]);
        expect(questions.filter(({ kind }) => kind === 'typed').length, row.test.slug).toBeGreaterThanOrEqual(3);
        expect(test(row.test.slug).passRatio).toBe(0.85);
      }
    });

    it('keeps the 20 core checkpoint questions: 4 + 4 from its day and 12 review questions, at least 6 typed, with the planned review mix', () => {
      const row = cfg.schedule.find((item) => item.day === cfg.checkpoint.day)!;
      const checkpoint = test(row.test.slug);
      const questions = checkpoint.questionIds.map((id) => byId.get(id)!);
      expect(checkpoint.kind).toBe('unit');
      expect(questions).toHaveLength(20);
      const count = (category: string) => questions.filter((question) => question.category === category).length;
      expect([count('lesson-a'), count('lesson-b'), count('review')]).toEqual([...cfg.checkpoint.counts]);
      expect(questions.filter(({ kind }) => kind === 'typed').length).toBeGreaterThanOrEqual(6);
      const reviews = questions.filter((question) => question.category === 'review').map(({ prompt }) => vi(prompt));
      for (const [pattern, expected] of cfg.checkpoint.reviews) {
        expect(reviews.filter((prompt) => new RegExp(`^${pattern}`, 'u').test(prompt)).length, pattern).toBe(expected);
      }
      expect(checkpoint.passRatio).toBe(0.85);
    });

    it('groups test questions by their lesson slot and by unit for review, and has no warm-up wording', () => {
      for (const question of assessments) {
        expect(question.category).toMatch(/^(?:lesson-a|lesson-b|lesson-c|review)$/u);
        if (question.category === 'review') expect(question.group).toBe(cfg.unitId);
        else expect(question.group).toMatch(new RegExp(`^ko:lesson:${slugPrefix}-`, 'u'));
        expect(vi(question.prompt)).not.toMatch(/warm-up|Khởi động/u);
      }
    });

    it('wires main quests, test quests and XP 10/20/30, with 25-30 minutes a day', () => {
      const quest = (id: string) => pack.quests.find((item) => item.id === id)!;
      for (const lesson of lessons) {
        const main = quest(lesson.id.replace('ko:lesson:', 'ko:quest:'));
        expect(main.lessonIds).toEqual([lesson.id]);
        expect(main.xp).toBe(XP.main);
        expect(main.optional).toBe(false);
        expect(main.minutes).toBe(10);
      }
      for (const day of unitDays) {
        const tq = quest(day.testId.replace('ko:test:', 'ko:quest:') + '-test');
        const policy = testPolicySchema.parse(tq.extensions!['ko:test-policy']);
        expect(policy.testId).toBe(day.testId);
        expect(policy.afterQuestIds).toEqual(day.mainQuestIds);
        expect(policy.repeatXp).toBe(0);
        const isCheckpoint = day.day === cfg.checkpoint.day;
        expect(tq.xp).toBe(isCheckpoint ? XP.unit : XP.daily);
        const minutes = [...day.mainQuestIds.map((id) => quest(id).minutes), tq.minutes].reduce((sum, value) => sum + value, 0);
        expect(minutes, `day ${day.day}`).toBeGreaterThanOrEqual(25);
        expect(minutes, `day ${day.day}`).toBeLessThanOrEqual(30);
      }
      expect(quest(`ko:quest:${cfg.schedule.find((row) => row.day === cfg.checkpoint.day)!.test.slug}-test`).titles['vi']).toContain('Checkpoint');
    });
  });

  describe(`${cfg.name} curriculum gates`, () => {
    it('passes validation, hygiene and the shared curriculum checks (with the schedule truncation of the unfinished course)', () => {
      expect(validateContentPack(pack, context, { extensions: extensionValidators })).toEqual([]);
      expect(checkContentHygiene(pack, { nativeLocales: ['vi'], isNativeText })).toEqual([]);
      expect(checkCurriculum(pack, options)).toEqual([]);
    });

    it('records ai-draft provenance that cites this unit file for every record it authors', () => {
      const mine = [...lessons, ...assessments, ...unitDays, ...unitTests, ...practice];
      for (const item of mine) {
        expect(item.review?.status, item.id).toBe('ai-draft');
        expect(item.provenance?.source.file, item.id).toBe(cfg.unitFile);
      }
      for (const row of words) {
        const record = pack.vocab.find(({ id }) => id === row.id)!;
        expect(record.review?.status).toBe('ai-draft');
        expect(record.examples.length, row.id).toBeGreaterThanOrEqual(1);
        expect(record.stageId).toBe('ko:stage:hangul');
      }
    });
  });
}
