import { topik3VocabManifest } from '../manifest/topik3.ts';
import {topik2VocabManifest,topik2OwnForms} from '../manifest/topik2.ts';
import {t22OwnForms} from '../manifest/topik1-t22.ts';
import {t19OwnForms} from '../manifest/topik1-t19.ts';
import {t18OwnForms} from '../manifest/topik1-t18.ts';
import {t17OwnForms,t17HelpForms} from '../manifest/topik1-t17.ts';
import { t15OwnForms, t15RequestForms } from '../manifest/topik1-t15.ts';
import type { SpeechAct } from '../extension-schemas.ts';
import { t14OwnForms } from '../manifest/topik1-t14.ts';
import { t13Forms } from '../manifest/topik1-t13.ts';
import { t12VerbForms } from '../manifest/topik1-t12.ts';
import { t11PastForms } from '../manifest/topik1-t11.ts';
import { t10VerbForms } from '../manifest/topik1-t10.ts';
import type { LessonBlock } from '@solo/content-schema';
import type { Day, Lesson, Question, Quest, Test } from '@solo/content-schema';
import { t7VerbForms } from '../manifest/topik1-t7.ts';
import { topik1VocabManifest } from '../manifest/topik1.ts';
import { buildDays, buildTests, mainQuests, placeAssessment, testQuests } from '../schedule.ts';
import type { QuestionCategory, ScheduleContext, ScheduleRow } from '../schedule.ts';
import { vi } from '../hangul/kit.ts';
import { hangulKey } from '../../text-tools.ts';

export {
  explain, hangul, ids, mistake, narration, note, objective, questionKit, say, tip, vi,
} from '../hangul/kit.ts';

/**
 * Authoring helpers for the TOPIK 1 units (T1 is the template). Same conventions as hangul/kit.ts; what is new is the
 * sentence level: examples are whole sentences (no `[reading] RR` transcription, plan section 10), a dialogue is an
 * example block with its lines joined by ` / ` and spoken line by line, and a grammar lesson states its pattern in the
 * `pattern` field of its explanation block (guide D26).
 */
export const LISTEN_SENTENCE = 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn câu bạn nghe thấy.';
export const TYPE_SENTENCE = 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi gõ câu bạn nghe thấy bằng Hangul.';
/** Reminder shown in every Vietnamese-to-Korean prompt that accepts only the polite -요 style. */
export const POLITE = '(câu lịch sự kết thúc bằng -요)';

/** Manifest ids a TOPIK 1 lesson owns, in manifest order. */
export const introducedBy = (unit: string, lessonSlug: string): string[] => [...topik1VocabManifest,...topik2VocabManifest,...topik3VocabManifest]
  .filter((row) => row.unitId === unit && row.lessonSlug === lessonSlug).map((row) => row.id);

/** An explanation block with the pattern line the app can show on its own (guide D26 step 1). */
export const rule = ({ text, pattern }: { text: string; pattern: string }): LessonBlock =>
  ({ kind: 'explanation', text: vi(text), pattern });

/** One example sentence: Hangul text spoken as written, with its Vietnamese translation. */
export function sentence({ text, translation, vocabIds, speak }: { text: string; translation: string; vocabIds?: string[]; speak?: string }): LessonBlock {
  return { kind: 'example', text, speak: speak ?? (text.match(/[가-힣]+/gu) ?? []).join(' '), translations: vi(translation),
    ...(vocabIds === undefined ? {} : { vocabIds }) };
}

/** A mini dialogue (guide D26 step 5): two or more lines `A: ...`, `B: ...`; the app speaks it line by line. */
export function dialogue({ lines, vocabIds }: { lines: readonly { who: 'A' | 'B'; ko: string; vi: string }[]; vocabIds?: string[] }): LessonBlock {
  return {
    kind: 'example', text: lines.map(({ who, ko }) => `${who}: ${ko}`).join(' / '),
    speak: lines.map(({ ko }) => (ko.match(/[가-힣]+/gu) ?? []).join(' ')).join(' | '),
    translations: vi(lines.map(({ who, vi: text }) => `${who}: ${text}`).join(' / ')),
    ...(vocabIds === undefined ? {} : { vocabIds }),
  };
}

/** A reading passage shown above the question (a short text of whole sentences). */
export const withPassage = (question: Question, passage: string): Question => ({ ...question, passage });

// --- answer variants and near misses (guide D30) ---------------------------------------------------------------------

/**
 * Expands `{a|b}` slots into every combination (an empty alternative makes a slot optional), so a multi-sentence answer
 * is written once: `'{저는|제 이름은} 민수예요 {저는|} 한국 사람이에요'`. Spacing is collapsed; punctuation is not written
 * (answers are stored as plain Hangul words). Guide D27/D30.
 */
export function variants(pattern: string): string[] {
  const slot = /\{([^{}]*)\}/u.exec(pattern);
  if (slot === null) return [pattern.replace(/\s+/gu, ' ').trim()];
  const [whole, body] = slot;
  const out = body!.split('|').flatMap((alt) => variants(pattern.slice(0, slot.index) + alt + pattern.slice(slot.index + whole.length)));
  return [...new Set(out)];
}

interface NearMissSpec { answers: string[]; accepted: boolean; message: string }
/** Sentence-final -요 forms with their 합니다체 and 반말 counterparts; `copula` ones also have the 에요/이예요 misspellings. */
const ENDINGS: readonly { tail: string; formal: string; formalQuestion?: string; formalRequest?: string; casual: string; copula?: true; misspelt?: string }[] = [
  {tail:' 거예요',formal:' 것입니다',formalQuestion:' 것입니까',casual:' 거야'},
  {tail:' 것이에요',formal:' 것입니다',formalQuestion:' 것입니까',casual:' 거야'},
  { tail: '이에요', formal: '입니다', casual: '이야', copula: true }, { tail: '예요', formal: '입니다', casual: '야', copula: true },
  { tail: '아니에요', formal: '아닙니다', casual: '아니야', misspelt: '아니예요' },
  { tail:'가요', formal:'갑니다', casual:'가' }, { tail:'와요', formal:'옵니다', casual:'와' },
  { tail: '싶어요', formal: '싶습니다', formalQuestion: '싶습니까', casual: '싶어' },
  { tail: '않아요', formal: '않습니다', formalQuestion: '않습니까', casual: '않아' },
  { tail: '매워요', formal: '맵습니다', formalQuestion: '맵습니까', casual: '매워' },
  { tail: '사요', formal: '삽니다', formalQuestion: '삽니까', casual: '사' },
  { tail: '팔아요', formal: '팝니다', formalQuestion: '팝니까', casual: '팔아' },
  { tail: '비싸요', formal: '비쌉니다', formalQuestion: '비쌉니까', casual: '비싸' },
  { tail: '싸요', formal: '쌉니다', formalQuestion: '쌉니까', casual: '싸' },
  ...[...t7VerbForms,...t10VerbForms].map(v=>({tail:v.polite,formal:v.formal,formalQuestion:v.formalQuestion,casual:v.casual})),
  ...t11PastForms.flatMap(form=>[form.past,...(form.full?[form.full]:[])]).map(tail=>({tail,formal:tail.slice(0,-2)+'습니다',formalQuestion:tail.slice(0,-2)+'습니까',casual:tail.slice(0,-1)})),
  ...t12VerbForms.map(v=>({tail:v.polite,formal:v.formal,formalQuestion:v.formalQuestion,casual:v.casual})),
  ...t13Forms.flatMap(f=>[{tail:f.polite,formal:f.formal,formalQuestion:f.formalQuestion,casual:f.casual},{tail:f.past,formal:f.past.slice(0,-2)+'습니다',formalQuestion:f.past.slice(0,-2)+'습니까',casual:f.past.slice(0,-1)}]),
  {tail:'펴요',formal:'핍니다',formalQuestion:'핍니까',casual:'펴'},
  {tail:'폈어요',formal:'폈습니다',formalQuestion:'폈습니까',casual:'폈어'},
  ...t14OwnForms.flatMap(f=>[{tail:f.polite,formal:f.formal,formalQuestion:f.formalQuestion,casual:f.polite.slice(0,-1)},{tail:f.past,formal:f.past.slice(0,-2)+'습니다',formalQuestion:f.past.slice(0,-2)+'습니까',casual:f.past.slice(0,-1)}]),
  ...t15OwnForms.flatMap(f=>[{tail:f.polite,formal:f.formal,formalQuestion:f.formalQuestion,casual:f.polite.slice(0,-1)},{tail:f.past,formal:f.past.slice(0,-2)+'습니다',formalQuestion:f.past.slice(0,-2)+'습니까',casual:f.past.slice(0,-1)}]),
  ...t15RequestForms.flatMap(f=>[f.polite,f.alternative].map(tail=>({tail,formal:f.formal,formalQuestion:f.formalQuestion,formalRequest:f.formalRequest,casual:f.casual}))),
  ...t17OwnForms.flatMap(f=>[{tail:f.polite,formal:f.formal,formalQuestion:f.formalQuestion,casual:f.polite.slice(0,-1)},{tail:f.past,formal:f.past.slice(0,-2)+'습니다',formalQuestion:f.past.slice(0,-2)+'습니까',casual:f.past.slice(0,-1)}]),
  ...t17HelpForms.map(f=>({tail:f.form,formal:f.formal,formalQuestion:f.formalQuestion,formalRequest:f.formalRequest,casual:f.casual})),
  ...[...t18OwnForms,...t19OwnForms,...t22OwnForms,...topik2OwnForms].flatMap(f=>[{tail:f.polite,formal:f.formal,formalQuestion:f.formalQuestion,casual:f.polite.slice(0,-1)},{tail:f.past,formal:f.past.slice(0,-2)+'습니다',formalQuestion:f.past.slice(0,-2)+'습니까',casual:f.past.slice(0,-1)}]),
  { tail: '있어요', formal: '있습니다', casual: '있어' }, { tail: '없어요', formal: '없습니다', casual: '없어' },
];
const TOPIC_PARTICLE = /([가-힣])([은는])(?= )/gu;
/** 이/가 right before 있어요, 없어요 or 아니에요 (the subject or complement of existence and negation). */
const SUBJECT_PARTICLE = /([가-힣]+)[이가](?= (?:있어요|없어요|아니에요))/gu;

/**
 * The near misses of one typed question, derived from its accepted answers (policy of guide D30):
 * - dictation keeps the actual spoken words; conversational omissions are not accepted there;
 * - a dropped topic particle (저 학생이에요) or subject particle (책 있어요) is ACCEPTED with a nudge showing the full form;
 *   where the question's objective is the particle itself (`particleRequired`) it stays wrong, with a hint that does not give the form away;
 * - 합니다체 in translation: final speech act selects statement -ㅂ니다 or question -ㅂ니까 (뭐예요 → 뭡니까);
 * - uncontracted vowel-noun + 이에요 in translation: accepted with a nudge showing the usual 예요 form;
 * - 반말 (이야/야/아니야/있어/없어): wrong, with a note that it is casual;
 * - the common misspellings 에요 / 이예요 / 뭐에요 / 아니예요: wrong, with the standard spelling.
 * Patterns that equal an accepted answer are never emitted, so the declared behaviour is always the real one.
 */
export function nearMissesFor(accepted: readonly string[], { asksPolite, particleRequired, speechAct = 'statement', dictation = false }: { asksPolite: boolean; particleRequired: boolean; speechAct?: SpeechAct; dictation?: boolean }): NearMissSpec[] {
  const taken = new Set(accepted.map((answer) => hangulKey(answer, 'ignore')));
  const out: NearMissSpec[] = [];
  const add = (answer: string, accepted: boolean, message: string): void => {
    const key = hangulKey(answer, 'ignore');
    if (key === undefined || taken.has(key)) return;
    taken.add(key);
    out.push({ answers: [answer], accepted, message });
  };
  /** Digits are written without a space before the unit in running Korean (1500원, 85점). */
  const shown = (text: string): string => text.replace(/(\d) (?=[가-힣])/gu, '$1');
  const lastWord = (text: string): string => text.split(' ').at(-1)!;
  for (const full of accepted) {
    const topicDropped = full.replace(TOPIC_PARTICLE, '$1');
    if (topicDropped !== full) {
      const stem = full.match(/([가-힣]+)[은는] /u)?.[1] ?? '';
      if (dictation) add(topicDropped, false, 'Bài nghe cần gõ đủ từ đã nghe. Câu lược tiểu từ có thể dùng trong giao tiếp; hãy nghe lại và giữ đủ tiểu từ.');
      else if (particleRequired) add(topicDropped, false, `Thiếu tiểu từ chủ đề sau “${stem}”: hãy chọn 은 (có patchim) hoặc 는 (không có patchim) rồi thử lại.`);
      else add(topicDropped, true, `Đúng nghĩa! Người Hàn hay bỏ 은/는 khi nói; câu đầy đủ là: ${shown(full)}.`);
    }
    const subjectDropped = full.replace(SUBJECT_PARTICLE, '$1');
    if (subjectDropped !== full) {
      const stem = full.match(SUBJECT_PARTICLE)![0].slice(0, -1);
      if (dictation) add(subjectDropped, false, 'Bài nghe cần gõ đủ từ đã nghe. Câu lược tiểu từ có thể dùng trong giao tiếp; hãy nghe lại và giữ đủ tiểu từ.');
      else if (particleRequired) add(subjectDropped, false, `Thiếu tiểu từ sau “${stem}”: hãy chọn 이 (có patchim) hoặc 가 (không có patchim) rồi thử lại.`);
      else add(subjectDropped, true, `Đúng nghĩa! Người Hàn hay bỏ 이/가 khi nói; câu đầy đủ là: ${shown(full)}.`);
    }
    const ending = ENDINGS.find(({ tail }) => full.endsWith(tail));
    if (ending === undefined) continue;
    const stem = full.slice(0, -ending.tail.length);
    if (asksPolite) {
      if (speechAct === 'request') {
        if (ending.formalRequest) add(`${stem}${ending.formalRequest}`, true, `Đúng ý yêu cầu! Đây là dạng yêu cầu trang trọng; bài này luyện kiểu -요: ${shown(full)}.`);
      } else if (speechAct === 'question') {
        const formal = ending.formalQuestion ?? { 이에요:'입니까', 예요:'입니까', 아니에요:'아닙니까', 있어요:'있습니까', 없어요:'없습니까', 가요:'갑니까', 와요:'옵니까' }[ending.tail];
        if (formal) add(stem.endsWith('뭐') ? `${stem.slice(0,-1)}뭡니까` : `${stem}${formal}`, true, `Đúng nghĩa! Đây là câu hỏi trang trọng; bài này luyện kiểu -요: ${shown(full)}.`);
      } else if (!stem.endsWith('뭐')) add(`${stem}${ending.formal}`, true, `Đúng nghĩa! -ㅂ니다 là kiểu trang trọng; bài này luyện kiểu -요: ${shown(full)}.`);
      if (ending.tail === '예요' && !stem.endsWith('뭐') && ((stem.charCodeAt(stem.length-1)-0xAC00)%28 === 0)) {
        add(`${stem}이에요`, true, `Đúng! Đây là dạng đầy đủ; dạng rút gọn thông dụng là: ${shown(full)}.`);
      }
      add(`${stem}${ending.casual}`, false, 'Đó là 반말 (kiểu thân mật), chưa dùng với người lạ hay người lớn hơn. Bài này dùng kiểu lịch sự kết thúc bằng -요.');
    }
    const spelling = (wrong: string): string => `Chính tả chuẩn là ${lastWord(full)}, không viết ${lastWord(stem + wrong)}.`;
    if (ending.misspelt !== undefined) add(`${stem}${ending.misspelt}`, false, spelling(ending.misspelt));
    if (!ending.copula) continue;
    if (stem.endsWith('뭐')) add(`${stem}에요`, false, 'Chính tả chuẩn là 뭐예요, không viết 뭐에요.');
    else {
      add(`${stem}에요`, false, spelling('에요'));
      if (ending.tail === '예요') add(`${stem}이예요`, false, spelling('이예요'));
    }
  }
  return out;
}

/** Adds the derived `ko:near-miss` list to a typed hangul question (other questions pass through unchanged). */
export function withNearMisses(question: Question, { particleRequired = false }: { particleRequired?: boolean } = {}): Question {
  if (question.kind !== 'typed' || question.extensions?.['ko:answer-mode'] !== 'hangul') return question;
  const prompt = typeof question.prompt === 'string' ? question.prompt : (question.prompt['vi'] ?? '');
  const required = particleRequired || /chủ đề|tiểu từ/u.test(prompt);
  const dictation = question.stimulus !== undefined;
  const list = nearMissesFor(question.acceptedAnswers, { dictation, asksPolite: !dictation && prompt.includes('kết thúc bằng -요'), particleRequired: required, speechAct: question.extensions?.['ko:speech-act'] === 'request' ? 'request' : question.extensions?.['ko:speech-act'] === 'question' ? 'question' : 'statement' });
  if (list.length === 0) return question;
  const authored = (question.extensions?.['ko:near-miss'] as { answers: string[]; accepted: boolean; message: { vi: string } }[] | undefined) ?? [];
  return { ...question, extensions: { ...question.extensions,
    'ko:near-miss': [...authored, ...list.map((miss) => ({ answers: miss.answers, accepted: miss.accepted, message: { vi: miss.message } }))] } };
}

/**
 * Near misses a question writes itself: the Arabic-numeral spelling of a number that the question asks to write in Hangul words
 * (guide D31). Wrong, with a note that does not give the answer away.
 */
export const wordsOnly = (...digitForms: string[]): { answers: string[]; accepted: boolean; message: string }[] =>
  [{ answers: digitForms, accepted: false, message: 'Bài này luyện viết số bằng chữ Hangul (số Hán-Hàn): hãy viết thành chữ rồi thử lại.' }];

// --- the shared tail of a unit file ------------------------------------------------------------------------------------

/** One assessment question and where it goes: its day, its slot (`lesson-a`, `lesson-b`, `review`) and an optional reading passage. */
export interface TestItem { day: number; category: QuestionCategory; question: Question; passage?: string }
/** Typed identity: a unit lists its test questions as `item({ day, category, question })`. */
export const item = (spec: TestItem): TestItem => spec;

/**
 * Everything a unit derives from its raw lessons, schedule and test items (the same for every TOPIK unit): near misses on the
 * typed questions (`particleLessons` = lessons whose objective is a particle, where a dropped particle stays wrong), review ids
 * derived from the questions that really use older words, assessments placed on their day, tests, quests and days.
 */
export function finishUnit({ unitId, stageId, meta, rawLessons, particleLessons, schedule, items, checkpointTitles, lessonMeta }: {
  unitId: string; stageId: string; meta: ScheduleContext['meta']; rawLessons: readonly Lesson[]; particleLessons: readonly string[];
  schedule: readonly ScheduleRow[]; items: readonly TestItem[]; checkpointTitles: ScheduleContext['checkpointTitles'];
  lessonMeta: Parameters<typeof mainQuests>[1];
}): { lessons: Lesson[]; assessments: Question[]; tests: Test[]; quests: Quest[]; days: Day[] } {
  const lessons = rawLessons.map((lesson) => ({
    ...lesson,
    questions: lesson.questions.map((question) => withNearMisses(question, { particleRequired: particleLessons.includes(lesson.id.replace('ko:lesson:', '')) })),
    reviewVocabIds: [...new Set(lesson.questions.flatMap((question) => question.vocabIds ?? []))].filter((id) => !(lesson.vocabIds ?? []).includes(id)),
  }));
  const assessments = items.map(({ day, category, question, passage }) => placeAssessment({
    question: withNearMisses(passage === undefined ? question : withPassage(question, passage)),
    row: schedule.find((row) => row.day === day)!, category, unitId, meta,
  }));
  // Test review ids are the older words the test questions really use (same rule as for lessons).
  const rows = schedule.map((row) => {
    const own = row.mainLessons.flatMap((slug) => introducedBy(unitId, slug));
    const used = assessments.filter(({ id }) => id.startsWith(`ko:assessment:${row.test.slug}-`)).flatMap((question) => question.vocabIds ?? []);
    return { ...row, test: { ...row.test, reviewVocabIds: [...new Set(used)].filter((id) => !own.includes(id)) } };
  });
  const context: ScheduleContext = { stageId, unitId, lessons, rows, meta, checkpointTitles };
  return { lessons, assessments, tests: buildTests(context, assessments), quests: [...mainQuests(context, lessonMeta), ...testQuests(context)], days: buildDays(context) };
}
