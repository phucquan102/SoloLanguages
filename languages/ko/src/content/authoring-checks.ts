import { topik3VocabManifest } from './manifest/topik3.ts';
import {topik2VocabManifest} from './manifest/topik2.ts';
import { readingForRomanization } from '../vietnamese-reading.ts';
import { checkTipStandard } from '@solo/content-schema/testing';
import type { CurriculumChoice, CurriculumOptions } from '@solo/content-schema/testing';
import type { ContentPack, ContentValidationIssue, Lesson, Question } from '@solo/content-schema';
import { answerKeyFor, gradeAnswer, isAnswerMode, romanizationKey, vietnameseReadingKey } from '../grading.ts';
import { decomposeText, toCompatibilityJamo } from '../hangul.ts';
import { compareAnswer, hangulKey, normalize } from '../text-tools.ts';
import { hangulVocabManifest } from './manifest/hangul.ts';
import { topik1VocabManifest } from './manifest/topik1.ts';

/** Editorial workflow markers belong to this module, never to shared schema source. */
export const vietnameseMetaMarkers = [
  'Giả thuyết', 'sẽ được bổ sung', 'sẽ bổ sung', 'giáo viên xác nhận', 'Cần giáo viên',
  'cần người bản ngữ', 'bản ngữ duyệt', 'chờ duyệt', 'chưa được duyệt', 'chưa kiểm chứng',
  'cần kiểm chứng', 'bản nháp', 'đang soạn', 'ai-draft', 'AI draft', 'Unverified', 'TODO',
] as const;

/** Canonical answer key: typed answers go through their answer mode, choice answers through their text. */
export function answerKey(question: Parameters<NonNullable<CurriculumOptions['answerKey']>>[0]): string {
  if (question.kind === 'typed') {
    const text = question.acceptedAnswers[0]!;
    const mode = question.extensions?.['ko:answer-mode'];
    return (isAnswerMode(mode) ? answerKeyFor(mode, text) : hangulKey(text, 'ignore')) ?? normalize(text);
  }
  const answer = question.options[question.correctIndex]!;
  const text = typeof answer === 'string' ? answer : Object.values(answer)[0]!;
  return hangulKey(text, 'ignore') ?? romanizationKey(text) ?? normalize(text);
}

const hangulVocabIds = new Set(hangulVocabManifest.map(row => row.id));
const idsByHangul = new Map<string, string[]>();
for (const row of hangulVocabManifest) idsByHangul.set(row.hangul, [...idsByHangul.get(row.hangul) ?? [], row.id]);
/**
 * TOPIK 1 words. A single-syllable word (저, 제, 성, 씨) names itself only as the stem of a token with a grammar ending (저는);
 * a bare syllable stays a sound drill, as in the Hangul units, which use 저 as a reading syllable.
 */
const t1Stems = new Map<string, string[]>();
for (const row of [...topik1VocabManifest,...topik2VocabManifest,...topik3VocabManifest]) {
  // A determiner (이, 그) or a numeral (오, 이) never takes a grammar ending in the text, and 오이 or 이예요 must not name it.
  if (row.pos !== 'determiner' && row.pos !== 'numeral') t1Stems.set(row.hangul, [...t1Stems.get(row.hangul) ?? [], row.id]);
  if ([...row.hangul].length > 1) idsByHangul.set(row.hangul, [...idsByHangul.get(row.hangul) ?? [], row.id]);
}

/**
 * Grammar-owned endings and particles (guide D26): they are NOT vocabulary ids, but a token such as 학생이에요, 저는 or 이름이
 * names the vocabulary word in front of the ending. Longest ending first. The forms are those the TOPIK 1 units teach;
 * which lesson teaches each one is checked by the unit suite, not here.
 */
export const GRAMMAR_ENDINGS: readonly string[] = ['이에요', '예요', '은', '는', '이', '가', '의', '에', '에서', '을', '를', '하고', '와', '과', '부터', '까지', '까지예요', '도', '께서', '으로', '로', '까지의'];
/** The vocabulary word of a token with a grammar ending (`학생이에요` -> `학생`), or undefined. */
export function stemOfGrammarToken(token: string): { stem: string; ending: string } | undefined {
  for (const ending of GRAMMAR_ENDINGS) {
    if (token.length > ending.length && token.endsWith(ending)) {
      const stem = token.slice(0, -ending.length);
      // A known 하다 verb + 고 is not the newer standalone noun + 하고.
      if(ending==='하고'&&t1Stems.has(stem+'하다')) return {stem:stem+'하다',ending:'고'};
      if (idsByHangul.has(stem) || t1Stems.has(stem)) return { stem, ending };
    }
  }
  return undefined;
}

/**
 * Manifest vocabulary named by a Hangul text: a word counts when it is a whole space- or slash-separated token.
 * Single syllables and nonsense blocks used as sound drills never name vocabulary.
 */
export function vocabIdsInText(text: string, scope: 'all' | 'hangul' = 'all'): string[] {
  const found = new Set<string>();
  const normalized = normalize(text);
  for (const token of normalized.split(/[\s/,.;:!?·~]+/u)) {
    for (const id of idsByHangul.get(token) ?? []) found.add(id);
    // A word followed by a taught particle or ending (저는, 학생이에요) names the word.
    const split = idsByHangul.has(token) ? undefined : stemOfGrammarToken(token);
    if (split !== undefined) for (const id of [...idsByHangul.get(split.stem) ?? [], ...t1Stems.get(split.stem) ?? []]) found.add(id);
  }
  // Fixed phrases of several words (안녕히 가세요) count when the whole phrase is written.
  for (const [hangul, ids] of idsByHangul) if (hangul.includes(' ') && normalized.includes(hangul)) ids.forEach((id) => found.add(id));
  return [...found].filter(id => scope === 'all' || hangulVocabIds.has(id));
}

/** Schema v1 options are text; plain-string options are target-language text, localized ones are Vietnamese. */
export function optionVocabIds(question: CurriculumChoice, index: number): string[] {
  const option = question.options[index];
  if (typeof option !== 'string') return [];
  const ids = vocabIdsInText(option);
  // Hangul drills may decode a future dictionary word without teaching its lexical meaning.
  // Explicit vocabulary claims still pass through the curriculum's ordinary introduction checks.
  return /^ko:(?:question|assessment):h[1-5]-/u.test(question.id)
    ? ids.filter(id => hangulVocabIds.has(id)) : ids;
}

/** All learner-visible text of a question stem: prompt in every locale, passage, and the no-audio listening fallback. */
function stemTexts(question: Question): string[] {
  const texts: string[] = [];
  const add = (value: unknown): void => {
    if (typeof value === 'string') texts.push(value);
    else if (value !== null && typeof value === 'object') Object.values(value).forEach(add);
  };
  add(question.prompt);
  add(question.passage);
  // The spoken `text` is hidden until the answer is submitted and is deliberately not a stem; the fallback is shown.
  add(question.stimulus?.fallback.prompt);
  return texts;
}

/** One character in compatibility form: conjoining and halfwidth jamo fold to the stand-alone letter. */
const foldChar = (char: string): string => {
  const cp = char.codePointAt(0)!;
  return cp >= 0xffa0 && cp <= 0xffdc ? toCompatibilityJamo(char.normalize('NFKC')) : toCompatibilityJamo(char);
};
const isLetter = (char: string): boolean => /[\u3131-\u318e]/u.test(char);

/** Stand-alone letters of a text in compatibility form; syllable blocks are NOT decomposed. */
const standaloneJamo = (text: string): Set<string> => new Set([...text].map(foldChar).filter(isLetter));

/** The letters that make up an answer: syllable blocks are decomposed, jamo kept. */
const answerJamo = (answer: string): Set<string> =>
  new Set([...decomposeText([...answer.normalize('NFC')].map(foldChar).join(''))].filter(isLetter));

type Located = { question: Question; path: (string | number)[] };

function allQuestions(pack: ContentPack): Located[] {
  const all: Located[] = [];
  pack.lessons.forEach((lesson, index) => lesson.questions.forEach((question, position) =>
    all.push({ question, path: ['lessons', index, 'questions', position] })));
  pack.placement.forEach((question, index) => all.push({ question, path: ['placement', index] }));
  pack.assessments.forEach((question, index) => all.push({ question, path: ['assessments', index] }));
  return all;
}
const typedQuestions = (pack: ContentPack): Located[] => allQuestions(pack).filter(({ question }) => question.kind === 'typed');

/** Dictation grades the words heard; conversational omissions belong to translation practice. */
export function dictationChecks(pack: ContentPack): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  for (const { question, path } of typedQuestions(pack)) {
    if (question.kind !== 'typed' || question.stimulus === undefined) continue;
    const mode = question.extensions?.['ko:answer-mode'] ?? 'hangul';
    if (mode !== 'hangul' && mode !== 'hangul-strict-spacing') continue;
    const heard = answerKeyFor(mode, question.stimulus.text);
    if (heard === undefined) {
      issues.push({ path: [...path, 'stimulus', 'text'], message: 'Dictation needs a valid spoken answer' });
      continue;
    }
    question.acceptedAnswers.forEach((answer, index) => {
      if (answerKeyFor(mode, answer) !== heard) issues.push({ path: [...path, 'acceptedAnswers', index], message: 'Dictation accepts words different from the spoken text' });
    });
    const misses = question.extensions?.['ko:near-miss'];
    if (Array.isArray(misses)) misses.forEach((miss: unknown, index) => {
      if (!miss || typeof miss !== 'object' || !('accepted' in miss) || miss.accepted !== true || !('answers' in miss) || !Array.isArray(miss.answers)) return;
      if (miss.answers.some((answer: unknown) => answerKeyFor(mode, answer) !== heard)) {
        issues.push({ path: [...path, 'extensions', 'ko:near-miss', index], message: 'Dictation accepts an omitted or changed word through a near miss' });
      }
    });
  }
  return issues;
}

/**
 * Plan rule D3. Typed answers are normalised by composing jamo, so a prompt that SHOWS every letter of an
 * accepted answer lets a learner type the letters (ㅇ ㅏ) and be marked right for 아 without knowing the block.
 * Fails when any typed question shows, as stand-alone letters in its prompt, passage or listening fallback, all
 * the letters of one accepted answer. Romanization answers contain no jamo and never match. Never throws.
 */
export function noJamoCopy(pack: ContentPack): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  try {
    for (const { question, path } of typedQuestions(pack)) {
      if (question.kind !== 'typed') continue;
      const shown = new Set(stemTexts(question).flatMap((text) => [...standaloneJamo(text)]));
      for (const [index, answer] of question.acceptedAnswers.entries()) {
        const letters = answerJamo(answer);
        if (letters.size > 0 && [...letters].every((letter) => shown.has(letter))) {
          issues.push({ path: [...path, 'prompt'], message: `Typed prompt shows every letter of accepted answer ${index}: jamo are composed, so it can be copied` });
          break;
        }
      }
    }
  } catch { return issues.length > 0 ? issues : [{ path: [], message: 'Unable to check jamo copying' }]; }
  return issues;
}

/** Letter runs of a text: Unicode words, so Vietnamese words are never cut into Latin fragments. */
const wordsOf = (text: string): string[] => normalize(text).match(/\p{L}+/gu) ?? [];
/** Backticked Latin tokens, the convention for showing a Revised Romanization in a stem. */
export const rrTicks = (text: string): string[] => [...text.matchAll(/`([a-z]+)`/gu)].map((match) => match[1]!);
const hangulRunsOf = (text: string): string => (normalize(text).match(/[ᄀ-ᇿㄱ-ㆎ가-힣]+/gu) ?? []).join('');

/**
 * A typed question whose stem already contains the answer hands it over. `hangul` modes: the Hangul answer appears in
 * the prompt, passage or listening fallback. `romanization`: the RR answer appears there, in backticks or as a
 * separate word. `jamo` questions show a syllable on purpose (split it), so they are skipped here (see noJamoCopy).
 */
export function noAnswerInPrompt(pack: ContentPack): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  try {
    for (const { question, path } of typedQuestions(pack)) {
      if (question.kind !== 'typed') continue;
      const mode = question.extensions?.['ko:answer-mode'];
      const stems = stemTexts(question);
      let copied: boolean;
      if (mode === 'romanization') {
        const answers = question.acceptedAnswers.map((answer) => romanizationKey(answer));
        const shown = new Set(stems.flatMap((text) => [...rrTicks(text), ...wordsOf(text)].map((token) => romanizationKey(token))));
        copied = answers.some((key) => key !== undefined && shown.has(key));
      } else if (mode === 'vi-reading') {
        // Whole tokens/spans only: Vietnamese instruction words must never be cut into answer fragments.
        const shown = new Set(stems.flatMap((text) => {
          const tokens = text.match(/[\p{L}()]+/gu) ?? [];
          const references = [...text.matchAll(/`([^`]+)`/gu)].map((m) => m[1]!);
          const spans = [...references];
          // Inline renders Vietnamese cues for backticked RR. Audit what the learner sees, too.
          for (const reference of references) if (/^[a-z]+$/u.test(reference)) {
            const reading = readingForRomanization(reference);
            if (reading) spans.push(reading);
          }
          for (let i = 0; i < tokens.length; i++) for (let length = 1; length <= 6; length++) {
            spans.push(tokens.slice(i, i + length).join(' '));
          }
          return spans.map(vietnameseReadingKey).filter((key) => key !== undefined);
        }));
        copied = question.acceptedAnswers.some((answer) => {
          const key = vietnameseReadingKey(answer);
          return key !== undefined && shown.has(key);
        });
      } else if (mode === undefined || mode === 'hangul' || mode === 'hangul-strict-spacing') {
        const shown = stems.map(hangulRunsOf);
        copied = question.acceptedAnswers.some((answer) => {
          const key = hangulKey(answer, 'ignore');
          return key !== undefined && shown.some((text) => text.includes(key));
        });
      } else continue;
      if (copied) issues.push({ path: [...path, 'prompt'], message: 'Typed prompt already contains the answer' });
    }
  } catch { return issues.length > 0 ? issues : [{ path: [], message: 'Unable to check answers in prompts' }]; }
  return issues;
}

/**
 * Every `ko:near-miss` pattern must really grade as declared (guide D30): the learner's text is not one of the accepted
 * answers, `gradeAnswer` returns `correct === accepted`, and the feedback is a `nudge` (accepted) or a `note` (wrong) with the
 * declared Vietnamese message. Near misses only belong on typed questions with a text mode, and their messages are short.
 */
export function nearMissChecks(pack: ContentPack): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  try {
    for (const { question, path } of typedQuestions(pack)) {
      const list: unknown = question.extensions?.['ko:near-miss'];
      if (list === undefined) continue;
      const at = [...path, 'extensions', 'ko:near-miss'];
      const mode = question.extensions?.['ko:answer-mode'];
      if (question.kind !== 'typed' || !(mode === 'hangul' || mode === 'hangul-strict-spacing')) {
        issues.push({ path: at, message: 'ko:near-miss needs a typed question in a Hangul answer mode' });
        continue;
      }
      (list as readonly { answers: string[]; accepted: boolean; message: { vi: string } }[]).forEach((miss, index) => {
        if (miss.message.vi.length > 200) issues.push({ path: [...at, index, 'message'], message: 'Near-miss message is too long (max 200 characters)' });
        for (const answer of miss.answers) {
          const plain = gradeAnswer(answer, { ...question, extensions: { 'ko:answer-mode': mode } });
          if (plain.correct) issues.push({ path: [...at, index], message: `Near-miss pattern "${answer}" is already an accepted answer` });
          const graded = gradeAnswer(answer, question);
          const kind = miss.accepted ? 'nudge' : 'note';
          if (graded.correct !== miss.accepted || graded.feedback?.kind !== kind || graded.feedback.message['vi'] !== miss.message.vi) {
            issues.push({ path: [...at, index], message: `Near-miss pattern "${answer}" does not grade as declared (accepted: ${miss.accepted})` });
          }
        }
      });
    }
  } catch { return issues.length > 0 ? issues : [{ path: [], message: 'Unable to check near misses' }]; }
  return issues;
}

/**
 * Listening questions (`stimulus`). The fallback is what a learner without a ko-KR voice sees, so it must stand alone:
 * non-empty, free of Hangul (the answer is Hangul; RR goes in backticks), never the spoken text, and a choice stem
 * or fallback never shows its correct option. A typed listening item must give an RR in backticks to type from. The
 * spoken text is syllable blocks, spaces and sentence punctuation only (a lone letter may be read by its name).
 */
export function listeningFallbacks(pack: ContentPack): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  try {
    for (const { question, path } of allQuestions(pack)) {
      const stimulus = question.stimulus;
      if (stimulus === undefined) continue;
      const where = [...path, 'stimulus'];
      const fallbackText = stemTexts({ ...question, prompt: '', passage: undefined } as unknown as Question).join(' ');
      if (fallbackText.trim().length === 0) issues.push({ path: [...where, 'fallback'], message: 'Listening fallback prompt is empty' });
      if (!/^[가-힣]+(?:(?: |[.,?!] ?)[가-힣]+)*[.?!]?$/u.test(stimulus.text)) {
        issues.push({ path: [...where, 'text'], message: 'Spoken text must be syllable blocks (with spaces and sentence punctuation only)' });
      }
      if (hangulRunsOf(fallbackText).length > 0) issues.push({ path: [...where, 'fallback'], message: 'Listening fallback contains Hangul' });
      const shown = stemTexts(question);
      if (shown.some((text) => hangulRunsOf(text).includes(hangulRunsOf(stimulus.text)))) {
        issues.push({ path: [...where, 'text'], message: 'The spoken text is visible in the prompt or fallback' });
      }
      if (question.kind === 'choice') {
        const answer = question.options[question.correctIndex];
        const answerText = typeof answer === 'string' ? answer : answer === undefined ? '' : Object.values(answer).join(' ');
        const key = hangulKey(answerText, 'ignore');
        if (key !== undefined && shown.some((text) => hangulRunsOf(text).includes(key))) {
          issues.push({ path: [...where, 'fallback'], message: 'Listening stem or fallback shows the correct option' });
        }
      } else if (rrTicks(fallbackText).length === 0 && !TOPIK_ID.test(question.id)) {
        issues.push({ path: [...where, 'fallback'], message: 'A typed listening fallback must give a backticked RR to type from' });
      }
    }
  } catch { return issues.length > 0 ? issues : [{ path: [], message: 'Unable to check listening fallbacks' }]; }
  return issues;
}

/** TOPIK 1 and later: prompts never show romanization (plan section 10), so a typed listening fallback states the meaning instead. */
const TOPIK_ID = /^ko:(?:question|assessment):(?:t\d+|s[2-6]u\d+)-/u;

const positionsOf = (questions: readonly Question[]): number[] =>
  questions.flatMap((question) => (question.kind === 'choice' ? [question.correctIndex] : []));

/**
 * Answer-position balance (review blocker 1). The app shuffles display order, but content must be balanced on its own:
 * in every lesson and every test, no position holds more than half of the choice answers (checked from four choice
 * items up) and no position repeats four or more times in a row (checked on any length).
 */
export function answerPositionBalance(pack: ContentPack): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  const check = (path: (string | number)[], label: string, positions: number[]): void => {
    if (positions.length >= 4) {
      for (const position of new Set(positions)) {
        const count = positions.filter((value) => value === position).length;
        if (count / positions.length > 0.5) issues.push({ path, message: `${label}: position ${position} holds ${count}/${positions.length} correct answers` });
      }
    }
    let run = 1;
    for (let index = 1; index < positions.length; index += 1) {
      run = positions[index] === positions[index - 1] ? run + 1 : 1;
      if (run === 4) issues.push({ path, message: `${label}: correct answer at position ${positions[index]} four times in a row` });
    }
  };
  try {
    pack.lessons.forEach((lesson, index) => check(['lessons', index, 'questions'], lesson.id, positionsOf(lesson.questions)));
    const byId = new Map(pack.assessments.map((question) => [question.id, question]));
    (pack.tests ?? []).forEach((test, index) => check(['tests', index, 'questionIds'], test.id,
      positionsOf(test.questionIds.flatMap((id) => byId.get(id) ?? []))));
  } catch { return issues.length > 0 ? issues : [{ path: [], message: 'Unable to check answer positions' }]; }
  return issues;
}

const RR_LEADS: readonly (readonly [string, string])[] = [
  ['kk', 'ㄲ'], ['tt', 'ㄸ'], ['pp', 'ㅃ'], ['ss', 'ㅆ'], ['jj', 'ㅉ'], ['ch', 'ㅊ'], ['g', 'ㄱ'], ['n', 'ㄴ'], ['d', 'ㄷ'],
  ['r', 'ㄹ'], ['m', 'ㅁ'], ['b', 'ㅂ'], ['s', 'ㅅ'], ['j', 'ㅈ'], ['k', 'ㅋ'], ['t', 'ㅌ'], ['p', 'ㅍ'], ['h', 'ㅎ'],
];
const RR_VOWELS: readonly (readonly [string, string])[] = [
  ['yae', 'ㅒ'], ['yeo', 'ㅕ'], ['wae', 'ㅙ'], ['ya', 'ㅑ'], ['ye', 'ㅖ'], ['yo', 'ㅛ'], ['yu', 'ㅠ'], ['wa', 'ㅘ'], ['wo', 'ㅝ'],
  ['we', 'ㅞ'], ['wi', 'ㅟ'], ['ae', 'ㅐ'], ['eo', 'ㅓ'], ['eu', 'ㅡ'], ['ui', 'ㅢ'], ['oe', 'ㅚ'], ['a', 'ㅏ'], ['e', 'ㅔ'],
  ['i', 'ㅣ'], ['o', 'ㅗ'], ['u', 'ㅜ'],
];

/**
 * Letters named by a Revised Romanization of open syllables (consonant + vowel, no final consonant), e.g. `eomeoni`
 * -> ㅇ ㅓ ㅁ ㅓ ㄴ ㅣ. A missing lead is the silent ㅇ. Undefined when the token is not such a romanization.
 */
export function rrLetters(token: string): string[] | undefined {
  const letters: string[] = [];
  let rest = token;
  while (rest.length > 0) {
    const lead = RR_LEADS.find(([rr]) => rest.startsWith(rr));
    const afterLead = lead === undefined ? rest : rest.slice(lead[0].length);
    const vowel = RR_VOWELS.find(([rr]) => afterLead.startsWith(rr));
    if (vowel === undefined) return undefined;
    letters.push(lead?.[1] ?? 'ㅇ', vowel[1]);
    rest = afterLead.slice(vowel[0].length);
  }
  return letters;
}

/** RR final consonants and the letter each stands for; `_` marks a final (batchim), as in `_ㄱ` for the `k` of `chaek`. */
const RR_CODAS: readonly (readonly [string, string])[] = [
  ['ng', '_ㅇ'], ['k', '_ㄱ'], ['t', '_ㄷ'], ['p', '_ㅂ'], ['l', '_ㄹ'], ['m', '_ㅁ'], ['n', '_ㄴ'],
];

/**
 * Like `rrLetters`, but a syllable may end in an RR final consonant (k, t, p, l, m, n, ng): `chaek` -> ㅊ ㅐ _ㄱ. An
 * onset is preferred to a final when both parse (`ani` is a + ni, never an + i). The `_` letters are finals; a taught
 * set names them the same way (`_ㄴ_ㅁ_ㅇ`). Undefined when the token cannot be read this way.
 */
export function rrLettersWithFinals(token: string): string[] | undefined {
  const parse = (rest: string): string[] | undefined => {
    if (rest.length === 0) return [];
    const lead = RR_LEADS.find(([rr]) => rest.startsWith(rr));
    const afterLead = lead === undefined ? rest : rest.slice(lead[0].length);
    const vowel = RR_VOWELS.find(([rr]) => afterLead.startsWith(rr));
    if (vowel === undefined) return undefined;
    const head = [lead?.[1] ?? 'ㅇ', vowel[1]];
    const after = afterLead.slice(vowel[0].length);
    const open = parse(after);
    if (open !== undefined) return [...head, ...open];
    for (const [rr, letter] of RR_CODAS) {
      if (!after.startsWith(rr)) continue;
      const tail = parse(after.slice(rr.length));
      if (tail !== undefined) return [...head, letter, ...tail];
    }
    return undefined;
  };
  return parse(token);
}

/**
 * Plan rule D13 for Latin text. The letters behind every RR shown to the learner (backticked tokens in a stem, fallback
 * or explanation, plain RR options, romanization answers) must be taught at that point: `e` is the RR of the untaught
 * ㅔ and may not be a distractor before ㅔ is taught. `taughtFor` gives the taught letters of a question, or undefined
 * to skip it. A shown token that cannot be read as syllables with optional finals is reported; finals are checked as `_ㄱ` etc.
 */
export function untaughtRomanization(
  pack: ContentPack, taughtFor: (question: Question) => string | undefined,
): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  try {
    for (const { question, path } of allQuestions(pack)) {
      const taught = taughtFor(question);
      if (taught === undefined) continue;
      const tokens: string[] = [];
      const add = (value: unknown): void => {
        if (typeof value === 'string') tokens.push(...rrTicks(value));
        else if (value !== null && typeof value === 'object') Object.values(value).forEach(add);
      };
      add(question.prompt); add(question.explanations); add(question.stimulus?.fallback.prompt);
      if (question.kind === 'choice') {
        const sources = question.extensions?.['ko:reading-options'];
        if (Array.isArray(sources)) {
          for (const source of sources) if (typeof source === 'string') tokens.push(source);
          if (sources.length !== question.options.length || sources.some((source, i) =>
            typeof source !== 'string' || readingForRomanization(source) !== question.options[i])) {
            issues.push({ path, message: 'Vietnamese reading options differ from their authored RR source' });
          }
        } else for (const option of question.options) {
          if (typeof option === 'string' && /^[a-z]+$/u.test(option)) tokens.push(option);
          else add(option);
        }
      } else if (question.extensions?.['ko:answer-mode'] === 'romanization') tokens.push(...question.acceptedAnswers);
      for (const token of new Set(tokens)) {
        const letters = rrLettersWithFinals(token.toLowerCase());
        if (letters === undefined) issues.push({ path, message: `RR "${token}" cannot be read as syllables` });
        else for (const letter of new Set(letters)) {
          if (!taught.includes(letter)) issues.push({ path, message: `RR "${token}" names ${letter}, not taught yet` });
        }
      }
    }
  } catch { return issues.length > 0 ? issues : [{ path: [], message: 'Unable to check romanization' }]; }
  return issues;
}

/**
 * Hangul lessons that teach no new sound: block-layout and reading practice. Every other Hangul lesson introduces or
 * drills a sound and needs an articulation tip (guide D16).
 */
export const readingOnlyLessons: ReadonlySet<string> = new Set([
  'h1-block-layout', 'h2-cv-reading', 'h2-first-words', 'h2-words', 'h2-review-reading',
  // H3-H4: reading practice, and the recognition-only lesson on double finals (no sound is taught or drilled there).
  'h3-words', 'h4-batchim-words', 'h4-double-batchim',
  // H5: fixed greeting chunks (no new sound), sentence reading and dictation practice.
  'h5-greetings', 'h5-sentence-reading', 'h5-dictation',
]);
const lessonSlug = (lesson: Lesson): string => lesson.id.replace(/^ko:lesson:/u, '');

/**
 * Guide A-Tips / D16 for the Hangul stage: at least one pattern or mnemonic tip (the why), an articulation tip in every
 * sound lesson, at most one compare tip, exactly one strategy tip, placed last. Reuses the generic check.
 */
export function koTipStandard(pack: ContentPack): ContentValidationIssue[] {
  return checkTipStandard(pack, {
    appliesTo: (lesson) => lesson.stageId === 'ko:stage:hangul' || lesson.stageId === 'ko:stage:topik1' || lesson.stageId === 'ko:stage:topik2',
    // Articulation tips belong to the Hangul sound lessons; grammar lessons carry one only where their words change in speech.
    requireArticulation: (lesson) => lesson.stageId === 'ko:stage:hangul' && !readingOnlyLessons.has(lessonSlug(lesson)),
  });
}

/** Course membership brings newly authored topik stages into scope. */
export function koCurriculumOptions(pack: ContentPack): CurriculumOptions {
  return {
    normalize, compareAnswer, nativeLocales: ['vi'], answerKey,
    scopeStageIds: pack.stages.filter(({ courseCode }) => courseCode === 'topik').map(({ id }) => id),
    // T16 retrieves prior words: every introduced word must now have its full two revisits.
    truncateAtScheduleEnd: false,
    testNovelty: true, taughtVocabulary: true, forbiddenPhrases: vietnameseMetaMarkers,
    optionParity: true, optionVocabIds,
  };
}

/**
 * Guide A-Tips / D24: units whose lessons must open with a narration block. Opt-in by unit: add a unit here once all
 * its lectures are written (H1–H5 and T1–T22 are required; a narration in any other unit is still checked).
 */
export const narrationRequiredUnits: ReadonlySet<string> = new Set(['ko:unit:h1', 'ko:unit:h2', 'ko:unit:h3', 'ko:unit:h4', 'ko:unit:h5', 'ko:unit:t1', 'ko:unit:t2', 'ko:unit:t3', 'ko:unit:t4', 'ko:unit:t5', 'ko:unit:t6', 'ko:unit:t7', 'ko:unit:t8', 'ko:unit:t9', 'ko:unit:t10', 'ko:unit:t11', 'ko:unit:t12', 'ko:unit:t13', 'ko:unit:t14', 'ko:unit:t15', 'ko:unit:t16', 'ko:unit:t17', 'ko:unit:t18', 'ko:unit:t19', 'ko:unit:t20', 'ko:unit:t21', 'ko:unit:t22','ko:unit:topik2-1','ko:unit:topik2-2','ko:unit:topik2-3','ko:unit:topik2-4','ko:unit:topik2-5','ko:unit:topik2-6','ko:unit:topik2-7','ko:unit:topik2-8','ko:unit:topik2-9','ko:unit:topik2-10','ko:unit:topik2-11','ko:unit:topik2-12','ko:unit:topik2-13','ko:unit:topik2-14','ko:unit:topik2-15','ko:unit:topik2-16','ko:unit:topik3-1','ko:unit:topik3-2']);
export const NARRATION_SECONDS = { min: 60, max: 150 } as const;
export const NARRATION_SEGMENTS = { min: 8, max: 40 } as const;
export const NARRATION_TEXT_MAX = { 'vi-VN': 450, 'ko-KR': 40 } as const;
const VI_WORDS_PER_SECOND = 2.5;
const KO_SECONDS_PER_SYLLABLE = 0.6;
const KO_SEGMENT_OVERHEAD_SECONDS = 0.6;

type Narration = Extract<Lesson['blocks'][number], { kind: 'narration' }>;

/** Rough spoken length: Vietnamese words at ~2.5 words/s, Korean syllables at ~0.6 s each, plus pauses. [Estimate] */
export function estimateNarrationSeconds(block: Narration): number {
  let seconds = 0;
  for (const { text, lang, pauseAfterMs } of block.segments) {
    seconds += (pauseAfterMs ?? 0) / 1000;
    if (lang.toLowerCase().startsWith('ko')) seconds += (text.match(/[가-힣]/gu)?.length ?? 0) * KO_SECONDS_PER_SYLLABLE + KO_SEGMENT_OVERHEAD_SECONDS;
    else seconds += text.split(/\s+/u).filter(Boolean).length / VI_WORDS_PER_SECOND;
  }
  return seconds;
}

/**
 * One narration per lesson, first block (required in `narrationRequiredUnits`); languages vi-VN or ko-KR; ko-KR segments
 * hold only Hangul syllables, spaces and commas; vi-VN segments hold no Hangul; length and segment-count bounds.
 */
export function narrationChecks(pack: ContentPack): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  pack.lessons.forEach((lesson, li) => {
    const at = (...rest: (string | number)[]) => ['lessons', li, ...rest];
    const found = lesson.blocks.map((block, bi) => [block, bi] as const).filter(([block]) => block.kind === 'narration');
    if (found.length === 0) {
      if (narrationRequiredUnits.has(lesson.unitId ?? '')) issues.push({ path: at('blocks'), message: `${lesson.id} must start with a narration block` });
      return;
    }
    if (found.length > 1) issues.push({ path: at('blocks'), message: `${lesson.id} has ${found.length} narration blocks; exactly one is allowed` });
    const [block, bi] = found[0]!;
    if (bi !== 0) issues.push({ path: at('blocks', bi), message: `${lesson.id}: the narration must be the first block` });
    const { segments } = block as Narration;
    if (segments.length < NARRATION_SEGMENTS.min || segments.length > NARRATION_SEGMENTS.max) {
      issues.push({ path: at('blocks', bi, 'segments'), message: `${lesson.id}: ${segments.length} segments; need ${NARRATION_SEGMENTS.min}-${NARRATION_SEGMENTS.max}` });
    }
    segments.forEach((segment, si) => {
      const where = at('blocks', bi, 'segments', si);
      if (segment.lang === 'ko-KR') {
        if (!/^[가-힣]+(?:[ ,]+[가-힣]+)*$/u.test(segment.text)) issues.push({ path: where, message: `${lesson.id}: ko-KR segment "${segment.text}" may hold only Hangul syllables, spaces and commas` });
      } else if (segment.lang === 'vi-VN') {
        if (/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/u.test(segment.text)) issues.push({ path: where, message: `${lesson.id}: vi-VN segment contains Hangul; put Korean in its own ko-KR segment` });
      } else issues.push({ path: where, message: `${lesson.id}: segment language must be vi-VN or ko-KR, got ${segment.lang}` });
      const max = NARRATION_TEXT_MAX[segment.lang as keyof typeof NARRATION_TEXT_MAX];
      if (max !== undefined && segment.text.length > max) issues.push({ path: where, message: `${lesson.id}: segment of ${segment.text.length} characters exceeds ${max}; split it` });
    });
    const seconds = estimateNarrationSeconds(block as Narration);
    if (seconds < NARRATION_SECONDS.min || seconds > NARRATION_SECONDS.max) {
      issues.push({ path: at('blocks', bi), message: `${lesson.id}: estimated ${Math.round(seconds)} s; need ${NARRATION_SECONDS.min}-${NARRATION_SECONDS.max} s` });
    }
  });
  return issues;
}
