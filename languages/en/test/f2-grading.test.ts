import { describe, expect, it } from 'vitest';
import type { Question } from '@solo/content-schema';
import { gradeAnswer } from '../src/index.ts';
import type { AnswerMode } from '../src/grading.ts';
import { acceptedForms } from '../src/content/answer-forms.ts';
import { lessons, assessments } from '../src/content/general/f2.ts';
import f1 from '../src/content/general/f1.ts';

const all = [...lessons.flatMap(({ questions }) => questions), ...assessments];
const typed = all.filter((q): q is Question & { kind: 'typed' } => q.kind === 'typed');
const byKey = (suffix: string) => {
  const found = typed.filter(({ id }) => id.endsWith(suffix));
  expect(found, suffix).toHaveLength(1);
  return found[0]!;
};
const build = (answers: string[], mode?: AnswerMode, capitalised?: string[]): Question => ({
  ...typed[0]!, acceptedAnswers: acceptedForms(...answers),
  extensions: mode ? { 'en:answer-mode': mode, ...(capitalised ? { 'en:capitalised': capitalised } : {}) } : {},
});
const ok = (input: string, q: Question) => expect(gradeAnswer(input, q).correct, input).toBe(true);
const no = (input: string, q: Question) => expect(gradeAnswer(input, q).correct, input).toBe(false);

describe('F2 grader regressions: false rejects named in the review', () => {
  it.each(["Here's my pen", "Here's my pen.", 'here is my pen', 'Here is my pen!'])('accepts Here is / Here’s: %s', (input) => {
    ok(input, byKey('-here-pen'));
  });
  it.each(["Here's an umbrella", 'Here is an umbrella.', 'here’s an umbrella'])('accepts %s for the umbrella handover', (input) => {
    ok(input, byKey('-here-umbrella'));
  });
  it("accepts Here's my green notebook", () => ok("Here's my green notebook", byKey('-here-notebook')));
  it.each(["What colour's your notebook?", 'What colour is your notebook', "what color's your notebook?", 'What color is your notebook?'])(
    'accepts colour’s and American spelling: %s', (input) => ok(input, byKey('-ask-notebook')));
  it.each(["Tomorrow's Monday", 'Tomorrow is Monday.', 'tomorrow is Monday', "tomorrow's Monday!"])(
    'accepts tomorrow’s and a lowercase sentence start: %s', (input) => ok(input, byKey('-tomorrow-monday')));
  it.each(['Please listen. Please repeat.', 'Please listen, please repeat', 'Please listen please repeat',
    'please listen, please repeat.', 'Please listen. Please repeat'])('accepts the two-command item: %s', (input) => {
    ok(input, byKey('-polite-listen-repeat'));
  });
  it.each(['Please listen repeat', 'Please listen. Repeat.', 'Listen. Please repeat.', 'Please listen. Please repeat. Please sit.'])(
    'still rejects an incorrect two-command item: %s', (input) => no(input, byKey('-polite-listen-repeat')));
});

describe("'s contractions", () => {
  it.each([["Here's a pen", 'Here is a pen'], ["Tomorrow's Friday", 'Tomorrow is Friday'], ["Colour's red", 'Colour is red']])(
    'generate both directions: %s / %s', (short, full) => {
      ok(short, build([full])); ok(full, build([short]));
    });
  it('does not expand a possessive or accept a missing apostrophe', () => {
    expect(acceptedForms("Tomorrow's lesson")).toContain('Tomorrow is lesson');
    no('Heres my pen', build(['Here is my pen.']));
    no('Here s my pen', build(['Here is my pen.']));
    no("Here's pen", build(['Here is my pen.']));
  });
});

describe('case-sensitive mode checks only the explicit target words', () => {
  const week = build(['Open the white boxes on Tuesday.'], 'case-sensitive', ['Tuesday']);
  it.each(['Open the white boxes on Tuesday.', 'open the white boxes on Tuesday', 'OPEN THE WHITE BOXES on Tuesday!',
    'Open, the white boxes on Tuesday'])('accepts any case outside the targets: %s', (input) => ok(input, week));
  it.each(['Open the white boxes on tuesday.', 'Open the white boxes on TUESDAY', 'open the white boxes on tuesday',
    'Open the white boxes on Monday.', 'Open the white boxes on Tuesdays'])('rejects a wrong-case or wrong weekday: %s', (input) => no(input, week));
  it('keeps I, English and names as explicit targets', () => {
    const q = build(['I learn English on Thursday.'], 'case-sensitive', ['I', 'English', 'Thursday']);
    ok('I learn English on Thursday.', q);
    for (const input of ['i learn English on Thursday', 'I learn english on Thursday', 'I learn English on thursday',
      'I learn English on Friday']) no(input, q);
    ok("I'm Mai", build(["I'm Mai"], 'case-sensitive', ['I', 'Mai']));
    no("i'm Mai", build(["I'm Mai"], 'case-sensitive', ['I', 'Mai']));
  });
  it('fails closed without a valid target list or for a non-string input', () => {
    no('Open the white boxes on Tuesday.', build(['Open the white boxes on Tuesday.'], 'case-sensitive'));
    no('Open the white boxes on Tuesday.', build(['Open the white boxes on Tuesday.'], 'case-sensitive', []));
    expect(gradeAnswer(5, week).correct).toBe(false);
    expect(gradeAnswer('', week).correct).toBe(false);
  });
  it('rejects a lowercase weekday in every authored F2 case-sensitive question', () => {
    const questions = typed.filter((q) => q.extensions?.['en:answer-mode'] === 'case-sensitive');
    expect(questions.length).toBeGreaterThanOrEqual(4);
    for (const q of questions) {
      const answer = q.acceptedAnswers[0]!;
      const day = /(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/u.exec(answer)![1]!;
      ok(answer, q);
      const first = /^\p{L}+/u.exec(answer)![0];
      const targets = q.extensions?.['en:capitalised'] as string[];
      // A lowercase sentence start fails only when the first word is itself a declared target (I).
      expect(gradeAnswer(answer.charAt(0).toLowerCase() + answer.slice(1), q).correct, q.id).toBe(!targets.includes(first));
      no(answer.replace(day, day.toLowerCase()), q);
    }
  });
});

describe('every case-sensitive question declares its targets', () => {
  const units = [f1.lessons, lessons];
  const every = [...units.flatMap((u) => u.flatMap(({ questions }) => questions)), ...f1.assessments, ...assessments]
    .filter((q) => q.extensions?.['en:answer-mode'] === 'case-sensitive');
  it('lists non-empty targets that occur with that exact capitalisation in the key', () => {
    expect(every.length).toBeGreaterThan(6);
    for (const q of every) {
      const targets = q.extensions?.['en:capitalised'] as string[] | undefined;
      expect(Array.isArray(targets) && targets.length > 0, q.id).toBe(true);
      for (const target of targets!) {
        expect(/^\p{Lu}/u.test(target), `${q.id}: ${target}`).toBe(true);
        expect((q as Question & { kind: 'typed' }).acceptedAnswers[0]!, q.id).toContain(target);
      }
    }
  });
});

describe('a/an by sound and distance questions are real tests of the rule', () => {
  it('rejects the sound-blind article for letter names and nouns', () => {
    no('a F', byKey('-letter-ef')); ok('an F', byKey('-letter-ef')); no('an f.', build(['a F']));
    no('a H / a B', byKey('-letters-aitch-bee')); ok('an H / a B', byKey('-letters-aitch-bee'));
    no('a umbrella / a window / a notebook', byKey('-umbrella-window-notebook-labels'));
    no('a notebook / a umbrella', byKey('-notebook-umbrella'));
    no('That is a L.', byKey('-review-far-letter')); ok("That's an L", byKey('-review-far-letter'));
    no('a R / a D', byKey('-letters-ar-dee'));
  });
  it('requires the learner to pick this or that from the distance alone', () => {
    ok('This is a chair.', byKey('-near-chair')); no('That is a chair.', byKey('-near-chair'));
    ok('That is a door.', byKey('-far-door')); no('This is a door.', byKey('-far-door'));
    ok('That is your pen.', byKey('-day4-b-far-pen')); no('This is your pen.', byKey('-day4-b-far-pen'));
    for (const suffix of ['-near-chair', '-far-door', '-day4-b-far-pen']) {
      const prompt = (byKey(suffix).prompt as { vi: string }).vi;
      expect(prompt.toLowerCase(), suffix).not.toMatch(/bắt đầu bằng (this|that)\b(?! hoặc)/u);
    }
  });
});
