import { coreQuestions } from './listening-check.ts';
import { describe, expect, it } from 'vitest';
import { validateContentPack } from '@solo/content-schema';
import type { LessonBlock, Question } from '@solo/content-schema';
import { checkContentHygiene, checkCurriculum } from '@solo/content-schema/testing';
import language from '../../src/index.ts';
import pack from '../../src/content/index.ts';
import {
  answerPositionBalance, koCurriculumOptions, koTipStandard, listeningFallbacks, narrationChecks, narrationRequiredUnits, noAnswerInPrompt, noJamoCopy,
} from '../../src/content/authoring-checks.ts';
import { extensionValidators, testPolicySchema } from '../../src/content/extension-schemas.ts';
import { hangulVocabManifest } from '../../src/content/manifest/hangul.ts';
import { t1GrammarManifest, topik1VocabManifest } from '../../src/content/manifest/topik1.ts';
import type { ScheduleRow } from '../../src/content/schedule.ts';
import { XP } from '../../src/content/unit-content.ts';
import { gradeAnswer, isAnswerMode } from '../../src/grading.ts';
import { hangulKey } from '../../src/text-tools.ts';
import { isNativeText } from '../fixtures/native-text.ts';
import { blocksOf, hangulOf, listeningOf, modeOf, sourceOf, textOf, vi } from './unit-suite.ts';

/**
 * Shared suite for the TOPIK 1 units (guide D26): T1 registers it first and the other fifteen units register it with their
 * own table. It checks the grammar-lesson pattern, the sentence-level answers, the taught-token rule (every Hangul word in a
 * stem, option, answer, example or narration was taught by that point, with its particle or ending taught too) and the
 * schedule. The Hangul-stage checks of unit-suite.ts (jamo, RR in prompts) do not apply here: TOPIK 1 prompts show no RR.
 */
export interface TopikUnitSuite {
  readonly name: string;
  readonly stageId?: string;
  readonly prefix?: string;
  readonly unitId: string;
  readonly slugs: readonly string[];
  readonly schedule: readonly ScheduleRow[];
  readonly days: readonly number[];
  readonly wordCount: number;
  /** Explicit capstone lessons retrieve earlier vocabulary instead of introducing more words. */
  readonly reviewOnlyLessons?: readonly string[];
  /** Comprehension tasks have a response/inference as their key, rather than an exact transcript. */
  readonly comprehensionListening?: Readonly<Record<string, { readonly heard:string; readonly answer:string }>>;
  /** The unit's own words. */
  readonly vocabRows: typeof topik1VocabManifest;
  /** Words of earlier TOPIK units (none for T1): taught before the first lesson. */
  readonly earlierRows?: typeof topik1VocabManifest;
  /** Inflections of known words introduced by this unit, without teaching them retroactively. */
  readonly inflections?: readonly { readonly lemma:string; readonly forms:readonly string[]; readonly at:number }[];
  readonly grammarRows: typeof t1GrammarManifest;
  /** Written particle and ending forms taught up to the end of each lesson (cumulative), by slug. */
  readonly formsAfter: Readonly<Record<string, readonly string[]>>;
  /** Forms that may appear as a wrong choice option or in a mistake block ("이예요"): a rule-choice distractor, not a taught form. */
  readonly wrongForms: readonly string[];
  /** Names used as data in examples and questions. */
  readonly names: readonly string[];
  readonly skills: Readonly<Record<string, string>>;
  readonly checkpoint: { readonly day: number; readonly counts: readonly [number, number, number]; readonly reviews: readonly [string, number][] };
  readonly dailyDays: readonly number[];
  readonly unitFile: string;
  readonly strictSpacingIds?: readonly string[];
  readonly noDialogueLessons?: readonly string[];
  /** Tokens that are taught without being vocabulary rows (T3: compound numerals such as 삼십오 or 삼월), given the lesson index. */
  readonly acceptToken?: (token: string, at: number) => boolean;
  /** Shape of a stored answer; the default is plain Hangul words (T3 also stores Arabic-numeral variants). */
  readonly answerShape?: RegExp;
}

const DIALOGUE = /^A: .+ \/ B: .+/u;

export function registerTopikSuite(cfg: TopikUnitSuite): void {
  const lessons = pack.lessons.filter(({ unitId }) => unitId === cfg.unitId);
  const slugPrefix = cfg.prefix??cfg.unitId.replace('ko:unit:', '');
  const stageId=cfg.stageId??'ko:stage:topik1';
  const transfer = (question: Question) => /-transfer-(?:listen|read)$/u.test(question.id);
  const assessments = pack.assessments.filter(({ id }) => id.startsWith(`ko:assessment:${slugPrefix}-`));
  const practice = lessons.flatMap(({ questions }) => questions);
  const allQuestions = [...practice, ...assessments];
  const unitDays = pack.days!.filter(({ unitId }) => unitId === cfg.unitId);
  const unitTests = pack.tests!.filter(({ id }) => id.startsWith(`ko:test:${slugPrefix}-`));
  const byId = new Map([...practice, ...pack.assessments].map((question) => [question.id, question]));
  const options = koCurriculumOptions(pack);
  const context = {
    language: language.manifest.code,
    skills: language.skills.map((skill) => skill.id),
    levels: Object.fromEntries(language.levelFrameworks.map((framework) => [framework.code, framework.levels.map((level) => level.code)])),
    courses: Object.fromEntries(language.courses.map((course) => [course.code, { framework: course.framework, levels: course.levels }])),
  };
  const test = (slug: string) => unitTests.find(({ id }) => id === `ko:test:${slug}`)!;
  const examples = (slug: string) => lessons.find(({ id }) => id === `ko:lesson:${slug}`)!.blocks
    .filter((block): block is Extract<LessonBlock, { kind: 'example' }> => block.kind === 'example');

  // ---- the taught-token machinery ---------------------------------------------------------------------------------
  /** Lesson index at which each Hangul word becomes available: Hangul-stage words from the start (-1), unit words by lesson. */
  const taughtAt = new Map<string, number>();
  for (const row of hangulVocabManifest) taughtAt.set(row.hangul, -1);
  for (const row of cfg.earlierRows ?? []) { taughtAt.set(row.hangul,-1); for(const form of row.surfaceForms??[]) taughtAt.set(form,-1); }
  for (const row of cfg.vocabRows) {
    const at=cfg.slugs.indexOf(row.lessonSlug);
    taughtAt.set(row.hangul,at);
    for(const form of row.surfaceForms??[]) taughtAt.set(form,at);
  }
  for(const form of cfg.inflections??[]) for(const text of form.forms) taughtAt.set(text,Math.min(taughtAt.get(text)??Infinity,form.at));
  const phrases = [...taughtAt.keys()].filter((word) => word.includes(' ')).sort((a, b) => b.length - a.length);
  const everyEnding = [...new Set(Object.values(cfg.formsAfter).flat())];
  const nameSet = new Set(cfg.names);

  /** Hangul tokens of a text that are NOT taught at lesson index `at`; brackets hold a reading, so they are skipped. */
  function untaught(text: string, at: number, wrongAllowed: boolean): string[] {
    let rest = text.replace(/\[[^\]]*\]/gu, ' ').replace(/-요/gu, ' ');
    for (const phrase of phrases) if ((taughtAt.get(phrase) ?? 99) <= at) rest = rest.split(phrase).join(' ');
    const forms = new Set([...Object.entries(cfg.formsAfter).flatMap(([slug, list]) => (cfg.slugs.indexOf(slug) <= at ? list : []))]);
    const bad: string[] = [];
    for (const token of rest.match(/[가-힣]+/gu) ?? []) {
      if (forms.has(token) || (wrongAllowed && cfg.wrongForms.includes(token)) || cfg.acceptToken?.(token, at)) continue;
      const ok = (word: string): boolean => (taughtAt.get(word) ?? 99) <= at || nameSet.has(word);
      if (ok(token)) continue;
      const endings = [...everyEnding, ...(wrongAllowed ? cfg.wrongForms : [])].sort((a, b) => b.length - a.length);
      const fit = endings.some((ending) => token.length > ending.length && token.endsWith(ending)
        && ok(token.slice(0, -ending.length)) && (forms.has(ending) || (wrongAllowed && cfg.wrongForms.includes(ending))));
      if (!fit) bad.push(token);
    }
    return bad;
  }

  describe(`${cfg.name} lessons`, () => {
    it('has the planned lessons in order with the planned skills, and the planned days', () => {
      expect(lessons.map(({ id }) => id)).toEqual(cfg.slugs.map((slug) => `ko:lesson:${slug}`));
      expect(lessons.map(({ order }) => order)).toEqual(cfg.slugs.map((_slug, index) => index + 1));
      for (const lesson of lessons) {
        expect(lesson.stageId).toBe(stageId);
        expect(lesson.titles?.['vi']?.length).toBeGreaterThan(0);
        expect(lesson.titles?.['en']?.length).toBeGreaterThan(0);
        expect(lesson.skill, lesson.id).toBe(cfg.skills[lesson.id.replace('ko:lesson:', '')]);
      }
      expect(cfg.schedule.map(({ day }) => day)).toEqual([...cfg.days]);
      expect(cfg.schedule.flatMap(({ mainLessons }) => mainLessons)).toEqual([...cfg.slugs]);
    });

    it('gives each lesson a narration first, an objective, a pattern rule, 4-6 sentence examples, mistakes, 8-10 questions (>= 2 choice, >= 2 typed)', () => {
      for (const lesson of lessons) {
        const kinds = lesson.blocks.map(({ kind }) => kind);
        expect(kinds[0], lesson.id).toBe('narration');
        expect(kinds.filter((kind) => kind === 'objective'), lesson.id).toHaveLength(1);
        const rules = lesson.blocks.filter((block) => block.kind === 'explanation');
        expect(rules, lesson.id).toHaveLength(1);
        const pattern = (rules[0] as { pattern?: string }).pattern;
        expect(pattern?.length, `${lesson.id} states its pattern`).toBeGreaterThan(10);
        expect(kinds.filter((kind) => kind === 'mistake').length, lesson.id).toBeGreaterThanOrEqual(2);
        const own = lesson.blocks.filter((block): block is Extract<LessonBlock, { kind: 'example' }> => block.kind === 'example');
        expect(own.length, lesson.id).toBeGreaterThanOrEqual(4);
        expect(own.length, lesson.id).toBeLessThanOrEqual(6);
        for (const block of own) {
          expect(block.translations?.['vi']?.length, `${lesson.id} ${block.text}`).toBeGreaterThan(0);
          expect(block.transcription, `${lesson.id} ${block.text}: no RR in TOPIK 1 examples`).toBeUndefined();
          expect(isNativeText(block.text), block.text).toBe(false);
        }
        // guide D26 step 5: a mini dialogue in every lesson that teaches a question or a reply
        const dialogues = own.filter((block) => DIALOGUE.test(block.text));
        if (!(cfg.noDialogueLessons ?? []).includes(lesson.id.replace('ko:lesson:', ''))) expect(dialogues.length, lesson.id).toBeGreaterThanOrEqual(1);
        for (const block of dialogues) {
          expect(block.translations!['vi'], block.text).toMatch(DIALOGUE);
          expect(block.speak, block.text).toContain(' | ');
        }
        for (const block of lesson.blocks) if (block.kind === 'mistake') expect(block.note['vi']!.length).toBeGreaterThan(40);
        expect(lesson.questions.length, lesson.id).toBeGreaterThanOrEqual(8);
        expect(lesson.questions.length, lesson.id).toBeLessThanOrEqual(10);
        const choice = lesson.questions.filter(({ kind }) => kind === 'choice').length;
        expect(choice, lesson.id).toBeGreaterThanOrEqual(2);
        expect(lesson.questions.length - choice, lesson.id).toBeGreaterThanOrEqual(2);
        for (const question of lesson.questions) expect(question.explanations?.['vi']?.length, question.id).toBeGreaterThan(10);
      }
    });

    it('orders the tips: a pattern (the why) and exactly one strategy tip last; at most one compare tip', () => {
      expect(koTipStandard(pack)).toEqual([]);
      for (const lesson of lessons) {
        const variants = lesson.blocks.flatMap((block) => (block.kind === 'tip' ? [block.variant] : []));
        expect(variants, lesson.id).toContain('pattern');
        expect(variants.every((variant) => variant !== undefined), lesson.id).toBe(true);
        expect(lesson.blocks[lesson.blocks.length - 1], lesson.id).toMatchObject({ kind: 'tip', variant: 'strategy' });
      }
    });

    it('opens every lesson with a 60-150 s narration whose Korean parts are Hangul only (guide D24)', () => {
      expect(narrationRequiredUnits.has(cfg.unitId)).toBe(true);
      expect(narrationChecks(pack)).toEqual([]);
      for (const lesson of lessons) {
        const narration = lesson.blocks[0] as Extract<LessonBlock, { kind: 'narration' }>;
        const korean = narration.segments.filter(({ lang }) => lang === 'ko-KR').map(({ text }) => text);
        expect(korean.length, lesson.id).toBeGreaterThanOrEqual(3);
        // key demonstrations are repeated: at least one Korean segment says its item twice
        expect(korean.some((text) => { const [first, second] = text.split(', '); return second !== undefined && first === second; }), lesson.id).toBe(true);
      }
    });

    it(`introduces the manifest vocabulary of each lesson, shows it in an example, and the lessons own ${cfg.wordCount} words`, () => {
      for (const lesson of lessons) {
        const owned = cfg.vocabRows.filter(({ lessonSlug }) => `ko:lesson:${lessonSlug}` === lesson.id);
        expect(lesson.vocabIds).toEqual(owned.map(({ id }) => id));
        const shown = lesson.blocks.flatMap((block) => block.kind === 'example' ? block.vocabIds ?? [] : []);
        for (const row of owned) {
          expect(shown, row.id).toContain(row.id);
          const example = examples(lesson.id.replace('ko:lesson:', '')).find((block) => block.vocabIds?.includes(row.id))!;
          expect([row.hangul,...row.surfaceForms??[]].some(form=>example.text.includes(form)), row.id).toBe(true);
        }
        if (cfg.reviewOnlyLessons?.includes(lesson.id.replace('ko:lesson:', ''))) {
          expect(owned, lesson.id).toHaveLength(0);
          expect(lesson.reviewVocabIds?.length, lesson.id).toBeGreaterThanOrEqual(12);
        } else expect(owned.length, lesson.id).toBeGreaterThanOrEqual(3);
      }
      expect(lessons.flatMap(({ vocabIds }) => vocabIds ?? [])).toHaveLength(cfg.wordCount);
      expect(cfg.vocabRows).toHaveLength(cfg.wordCount);
    });

    it('recycles older words: every review id is really used by a question of that lesson or test, and has at least two review questions per lesson', () => {
      for (const lesson of lessons) {
        for (const id of lesson.reviewVocabIds ?? []) {
          expect(lesson.questions.some((question) => question.vocabIds?.includes(id)), `${lesson.id} ${id}`).toBe(true);
          expect(lesson.vocabIds ?? [], `${lesson.id} ${id}`).not.toContain(id);
        }
        expect(lesson.questions.filter(({ id }) => id.includes('-review-')).length, lesson.id).toBeGreaterThanOrEqual(2);
      }
      for (const row of unitTests) {
        for (const id of row.reviewVocabIds ?? []) {
          expect(row.questionIds.some((questionId) => byId.get(questionId)!.vocabIds?.includes(id)), `${row.id} ${id}`).toBe(true);
        }
      }
    });

    it('keeps learner text free of editorial markers', () => {
      const blob = JSON.stringify(lessons.map(({ blocks, questions }) => ({ blocks, questions: questions.map(({ prompt, explanations }) => ({ prompt, explanations })) })));
      for (const marker of ['Unverified', 'Inference', 'TODO', 'ai-draft', 'giáo viên xác nhận', 'bản ngữ duyệt']) expect(blob).not.toContain(marker);
    });
  });

  describe(`${cfg.name} grammar manifest`, () => {
    it('is owned by existing lessons of the unit, once each, and the pattern and forms appear in the lesson that teaches them', () => {
      expect(new Set(cfg.grammarRows.map(({ id }) => id)).size).toBe(cfg.grammarRows.length);
      for (const row of cfg.grammarRows) {
        expect(row.id, row.id).toMatch(/^ko:grammar:(?:t\d+|s[2-6]u\d+)-[a-z-]+$/u);
        expect(row.unitId).toBe(cfg.unitId);
        const lesson = lessons.find(({ id }) => id === `ko:lesson:${row.lessonSlug}`)!;
        expect(lesson, row.id).toBeDefined();
        const rule = lesson.blocks.find((block) => block.kind === 'explanation') as unknown as { pattern?: string; text: { vi: string } };
        for (const form of row.forms) {
          expect(rule.pattern! + rule.text.vi, `${row.id} ${form}`).toContain(form);
          expect(examples(row.lessonSlug).some(({ text }) => text.includes(form)), `${row.id} shows ${form} in an example`).toBe(true);
        }
        expect(cfg.formsAfter[row.lessonSlug] ?? [], row.id).toEqual(expect.arrayContaining([...row.forms]));
      }
      // every lesson of the unit teaches a grammar point or is a vocabulary / review lesson named in the table
      for (const slug of cfg.slugs) expect(slug in cfg.skills, slug).toBe(true);
    });
  });

  describe(`${cfg.name} questions`, () => {
    it('uses unique ids and well-formed three-option choices', () => {
      expect(new Set(allQuestions.map(({ id }) => id)).size).toBe(allQuestions.length);
      for (const question of allQuestions) {
        if (question.kind !== 'choice') continue;
        expect(question.options.length, question.id).toBe(3);
        expect(question.correctIndex, question.id).toBeLessThan(3);
        const keys = question.options.map((option) => hangulKey(typeof option === 'string' ? option : Object.values(option)[0], 'keep'));
        expect(new Set(keys).size, question.id).toBe(3);
      }
    });

    it('types in hangul mode only (spacing ignored, plan D2), with sentence answers written as plain Hangul words and stored without punctuation', () => {
      const typed = allQuestions.filter((question): question is Question & { kind: 'typed' } => question.kind === 'typed');
      expect(typed.length).toBeGreaterThan(40);
      for (const question of typed) {
        expect(isAnswerMode(modeOf(question)), question.id).toBe(true);
        expect(modeOf(question), question.id).toBe(cfg.strictSpacingIds?.includes(question.id)?'hangul-strict-spacing':'hangul');
        for (const answer of question.acceptedAnswers) expect(answer, question.id).toMatch(cfg.answerShape ?? /^[가-힣]+(?: [가-힣]+)*$/u);
        // every variant is a different answer, and the first is the canonical one
        expect(new Set(question.acceptedAnswers.map((answer) => hangulKey(answer, 'ignore'))).size, question.id).toBe(question.acceptedAnswers.length);
      }
    });

    it('states the polite -요 style in every Vietnamese-to-Korean prompt whose answer ends in the copula, and accepts that style only (no 합니다체, no 반말)', () => {
      for (const question of allQuestions) {
        if (question.kind !== 'typed' || question.stimulus !== undefined) continue;
        if (question.acceptedAnswers.some((answer) => /(?:이에요|예요)$/u.test(answer))) expect(vi(question.prompt), question.id).toContain('câu lịch sự');
        for (const answer of question.acceptedAnswers) expect(answer, question.id).not.toMatch(/입니다|이야$|야$/u);
      }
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

    it('never shows romanization or backticks in a TOPIK 1 stem, option or fallback (plan section 10), and never leaks the answer', () => {
      for (const question of allQuestions) {
        const shown = [...textOf(question.prompt), ...(question.passage === undefined ? [] : [question.passage]), ...textOf(listeningOf(question)?.fallback)];
        for (const text of shown) expect(text, question.id).not.toContain('`');
        // options in the target language are plain strings: Hangul only, no Latin letters
        if (question.kind === 'choice') for (const option of question.options) if (typeof option === 'string') expect(option, question.id).not.toMatch(/[a-zA-Z]/u);
        if (question.passage !== undefined) expect(question.passage, question.id).not.toMatch(/[a-zA-Z]/u);
      }
      expect(noJamoCopy(pack)).toEqual([]);
      expect(noAnswerInPrompt(pack)).toEqual([]);
    });

    it('uses only words, particles and endings taught by that point (lesson order, whole day for tests, guide D13/D26)', () => {
      lessons.forEach((lesson, index) => {
        for (const block of lesson.blocks) {
          if (block.kind === 'example') expect.soft(untaught(block.text, index, false), `${lesson.id} example ${block.text}`).toEqual([]);
          if (block.kind === 'mistake') {
            expect.soft(untaught(block.right, index, false), `${lesson.id} right ${block.right}`).toEqual([]);
            expect.soft(untaught(block.wrong, index, true), `${lesson.id} wrong ${block.wrong}`).toEqual([]);
          }
          if (block.kind === 'narration') for (const segment of block.segments) {
            if (segment.lang === 'ko-KR') expect.soft(untaught(segment.text, index, false), `${lesson.id} narration ${segment.text}`).toEqual([]);
          }
        }
        for (const question of lesson.questions) checkQuestion(question, index);
      });
      for (const question of assessments) {
        const day = cfg.schedule.find((row) => question.id.startsWith(`ko:assessment:${row.test.slug}-`))!;
        checkQuestion(question, cfg.slugs.indexOf(day.mainLessons[day.mainLessons.length - 1]!));
      }
      function checkQuestion(question: Question, index: number): void {
        const wrongOk = question.kind === 'choice';
        const texts = [...textOf(question.prompt), ...(question.passage === undefined ? [] : [question.passage]), ...textOf(listeningOf(question)?.fallback)];
        for (const text of texts) expect.soft(untaught(text, index, true), `${question.id} stem “${text}”`).toEqual([]);
        for (const text of sourceOf(question)) expect.soft(untaught(text, index, wrongOk), `${question.id} option or answer “${text}”`).toEqual([]);
        if (question.stimulus !== undefined) expect.soft(untaught(question.stimulus.text, index, false), `${question.id} spoken text`).toEqual([]);
      }
    });

    it('tags vocabulary ids only with words the question really uses (text, options, answers or passage, or the gloss in the prompt)', () => {
      const all = [...hangulVocabManifest, ...(cfg.earlierRows ?? []), ...cfg.vocabRows] as { id: string; hangul: string; pos?: string; surfaceForms?: readonly string[]; gloss: { vi: string } }[];
      for (const question of allQuestions) {
        const shownText = [...textOf(question.prompt), ...(question.passage === undefined ? [] : [question.passage]), ...sourceOf(question), ...textOf(listeningOf(question)?.fallback), listeningOf(question)?.speak ?? ''].join(' / ');
        const shownTokens: string[] = shownText.match(/[가-힣]+/gu) ?? [];
        for (const id of question.vocabIds ?? []) {
          const row = all.find((word) => word.id === id)!;
          const inflected=(row.surfaceForms?.some(form=>shownText.replace(/\s/gu,'').includes(form.replace(/\s/gu,'')))??false)
            || (cfg.inflections?.some(form=>form.lemma===row.hangul&&form.forms.some(text=>text.includes(' ')?shownText.includes(text):shownTokens.includes(text)))??false);
          const connected = row.pos === 'verb' && ['고','지'].some(ending => everyEnding.includes(ending) && shownTokens.includes(row.hangul.slice(0,-1)+ending));
          const used = inflected || connected || shownText.replace(/\s/gu, '').includes(row.hangul.replace(/ /gu, '')) || shownText.toLowerCase().includes(row.gloss.vi.split(',')[0]!.toLowerCase())
            || (listeningOf(question)?.speak ?? '').replace(/\s/gu, '').includes(row.hangul.replace(/ /gu, ''));
          expect(used, `${question.id} tags ${id}`).toBe(true);
        }
      }
    });

    it('treats a particle or ending as grammar, not vocabulary: the shared check reads the word in front of it', () => {
      const ids = (text: string) => options.optionVocabIds!({ options: [text], correctIndex: 0, kind: 'choice' } as never, 0);
      expect(ids('학생이에요')).toEqual(['ko:vocab:haksaeng']);
      expect(ids('저는 의사예요')).toEqual(expect.arrayContaining(['ko:vocab:jeo', 'ko:vocab:uisa']));
      expect(ids('제 이름이 뭐예요')).toEqual(expect.arrayContaining(['ko:vocab:ireum', 'ko:vocab:mwo']));
      expect(ids('만나서 반갑습니다')).toEqual(expect.arrayContaining(['ko:vocab:mannaseobangapseumnida']));
      expect(ids('민수 씨는 한국 사람이에요')).toEqual(expect.arrayContaining(['ko:vocab:ssi', 'ko:vocab:hanguk', 'ko:vocab:saram']));
    });
  });

  describe(`${cfg.name} listening (core \`stimulus\`) and its non-audio fallback`, () => {
    const listening = allQuestions.filter((question) => question.stimulus !== undefined);

    it('has listening with a Hangul-free fallback, declared comprehension keys and matching dictation transcripts', () => {
      expect(listening.filter((question) => practice.includes(question)).length).toBeGreaterThanOrEqual(8);
      for (const question of listening) {
        const spec = listeningOf(question)!;
        expect(spec.fallback['vi']!.length, question.id).toBeGreaterThan(10);
        expect(hangulOf(spec.fallback['vi']!), question.id).toEqual([]);
        if (question.kind === 'choice') {
          const comprehension=cfg.comprehensionListening?.[question.id];
          if(comprehension) {
            expect(spec.speak,question.id).toBe(comprehension.heard);
            const selected=question.options[question.correctIndex]!;
            expect(typeof selected==='string'?selected:selected['vi'],question.id).toBe(comprehension.answer);
            expect(comprehension.answer,question.id).not.toBe(comprehension.heard);
          } else if (transfer(question)) {
            const option = question.options[question.correctIndex]!;
            expect(typeof option === 'string' ? option : option['vi'], question.id).not.toBe(spec.speak);
          } else expect(question.options[question.correctIndex], question.id).toBe(spec.speak);
        }
        else expect(question.acceptedAnswers[0], question.id).toBe(spec.speak);
        // Terminal punctuation preserves question intonation; spoken words still must be Hangul.
        expect(spec.speak, question.id).toMatch(transfer(question)
          ? /^[가-힣]+(?:(?: |[.,?!] ?)[가-힣]+)*[.?!]?$/u
          : /^[가-힣]+(?: [가-힣]+)*[?!.]?$/u);
      }
      expect(listeningFallbacks(pack)).toEqual([]);
    });

    it('keeps test prompts and fallbacks new compared with every practice stem of the unit (guide A13)', () => {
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

    it('gives every example an effective speech text of Hangul syllable blocks, spaces and the | delimiter only', () => {
      for (const lesson of lessons) for (const block of examples(lesson.id.replace('ko:lesson:', ''))) {
        const spoken = block.speak ?? block.text;
        expect(spoken, block.text).toMatch(/^[가-힣]+(?: \| [가-힣]+| [가-힣]+)*$/u);
      }
    });
  });

  describe(`${cfg.name} answer positions`, () => {
    it('passes the answer-position balance check in every lesson and test, and uses all three positions', () => {
      expect(answerPositionBalance(pack)).toEqual([]);
      const counts = [0, 0, 0];
      for (const question of allQuestions) if (question.kind === 'choice') counts[question.correctIndex]! += 1;
      expect(counts.every((count) => count / counts.reduce((a, b) => a + b, 0) > 0.25), JSON.stringify(counts)).toBe(true);
    });
  });

  describe(`${cfg.name} schedule, tests and quests`, () => {
    it('has the planned days from an explicit table, and each Daily Test or checkpoint closes its day', () => {
      expect(unitDays.map(({ day }) => day)).toEqual([...cfg.days]);
      expect(unitDays.map(({ mainQuestIds }) => mainQuestIds)).toEqual(cfg.schedule.map(({ mainLessons }) => mainLessons.map((slug) => `ko:quest:${slug}`)));
      expect(unitTests.map(({ kind }) => kind)).toEqual(cfg.schedule.map(({ test: row }) => row.kind));
      for (const day of unitDays) expect(day.stageId).toBe(stageId);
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
      const questions = coreQuestions(checkpoint.questionIds.map((id) => byId.get(id)!));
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

    it('groups test questions by their lesson slot and by unit for review', () => {
      for (const question of assessments) {
        expect(question.category).toMatch(/^(?:lesson-a|lesson-b|review)$/u);
        if (question.category === 'review') expect(question.group).toBe(cfg.unitId);
        else expect(question.group).toMatch(new RegExp(`^ko:lesson:${slugPrefix}-`, 'u'));
      }
    });

    it('wires main quests, test quests and XP 10/20/30, with 25-30 minutes a day', () => {
      const quest = (id: string) => pack.quests.find((item) => item.id === id)!;
      for (const lesson of lessons) {
        const main = quest(lesson.id.replace('ko:lesson:', 'ko:quest:'));
        expect(main.lessonIds).toEqual([lesson.id]);
        expect(main.xp).toBe(XP.main);
        expect(main.stageId).toBe(stageId);
      }
      for (const day of unitDays) {
        const tq = quest(day.testId.replace('ko:test:', 'ko:quest:') + '-test');
        const policy = testPolicySchema.parse(tq.extensions!['ko:test-policy']);
        expect(policy.afterQuestIds).toEqual(day.mainQuestIds);
        expect(tq.xp).toBe(day.day === cfg.checkpoint.day ? XP.unit : XP.daily);
        const minutes = [...day.mainQuestIds.map((id) => quest(id).minutes), tq.minutes].reduce((sum, value) => sum + value, 0);
        expect(minutes, `day ${day.day}`).toBeGreaterThanOrEqual(25);
        expect(minutes, `day ${day.day}`).toBeLessThanOrEqual(30);
      }
      expect(quest(`ko:quest:${cfg.schedule.find((row) => row.day === cfg.checkpoint.day)!.test.slug}-test`).titles['vi']).toContain('Checkpoint');
    });
  });

  describe(`${cfg.name} curriculum gates`, () => {
    it('passes validation, hygiene and the shared curriculum checks (with the configured vocabulary recycling policy)', () => {
      expect(validateContentPack(pack, context, { extensions: extensionValidators })).toEqual([]);
      expect(checkContentHygiene(pack, { nativeLocales: ['vi'], isNativeText })).toEqual([]);
      expect(checkCurriculum(pack, options)).toEqual([]);
    });

    it('records ai-draft provenance that cites this unit file for every record it authors, and the manifest for every word', () => {
      for (const item of [...lessons, ...assessments, ...unitDays, ...unitTests, ...practice]) {
        expect(item.review?.status, item.id).toBe('ai-draft');
        const file = /-transfer-(?:listen|read)$/u.test(item.id) ? 'languages/ko/src/content/topik1/checkpoint-transfer.ts' : cfg.unitFile;
        expect(item.provenance?.source.file, item.id).toBe(file);
      }
      for (const row of cfg.vocabRows) {
        const record = pack.vocab.find(({ id }) => id === row.id)!;
        expect(record.review?.status).toBe('ai-draft');
        expect(record.stageId).toBe(stageId);
        expect(record.examples.length, row.id).toBeGreaterThanOrEqual(1);
        expect([row.hangul,...row.surfaceForms??[]].some(form=>record.examples[0]!.text.includes(form)),row.id).toBe(true);
        expect(record.fields).toEqual({ romanization: row.romanization });
      }
    });
  });
}

export { blocksOf };
