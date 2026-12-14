import type { Lesson, LessonBlock, LessonGuide, Vocab } from '@solo/content-schema';
import { resolveText } from '@solo/core';

type Example = Extract<LessonBlock, { kind: 'example' }>;
type Table = Extract<LessonBlock, { kind: 'table' }>;
type Skill = 'sound' | 'grammar' | 'vocabulary' | 'listening' | 'reading' | 'writing' | 'speaking' | 'example';

export interface LessonOverview {
  readonly skill: Skill;
  readonly hint?: string;
  readonly guide?: LessonGuide;
  readonly formula?: readonly string[];
  readonly ruleNote?: string;
  readonly table?: Table;
  readonly mistake?: Extract<LessonBlock, { kind: 'mistake' }>;
  readonly examples: readonly Example[];
  readonly words: readonly Vocab[];
}

function briefGoal(goal: string): string {
  if (goal.length <= 155) return goal;
  const first = goal.split(/;\s|[.!?]\s/u)[0]?.trim() ?? '';
  if (first.length > 24 && first.length <= 155) return /[.!?]$/u.test(first) ? first : `${first}.`;
  return goal;
}

export function patternTerms(pattern: string): readonly string[] {
  return [...new Set(pattern.match(/[가-힣]+(?: [가-힣]+)*/gu) ?? [])]
    .filter((piece) => piece.replaceAll(' ', '').length >= 2)
    .sort((a, b) => b.length - a.length);
}

/** Respect authored parentheses and slots. Do not interpret the meaning of a slash or an arrow. */
export function formulaPieces(formula: string): string[] {
  const pieces: string[] = [];
  let depth = 0;
  let cursor = 0;
  for (const match of formula.matchAll(/[()[\]{}]|\s(?:[+/=]|→)\s|→/gu)) {
    const token = match[0].trim();
    if (['(', '[', '{'].includes(token)) depth++;
    else if ([')', ']', '}'].includes(token)) depth = Math.max(0, depth - 1);
    else if (depth === 0) {
      const part = formula.slice(cursor, match.index).trim();
      if (part) pieces.push(part);
      pieces.push(token);
      cursor = match.index + match[0].length;
    }
  }
  const last = formula.slice(cursor).trim();
  if (last) pieces.push(last);
  return pieces;
}

function skillOf(lesson: Lesson): Skill {
  switch (lesson.skill.split(':').at(-1)) {
    case 'hangul':
    case 'pronunciation': return 'sound';
    case 'grammar': return 'grammar';
    case 'vocabulary': return 'vocabulary';
    case 'listening': return 'listening';
    case 'reading': return 'reading';
    case 'writing': return 'writing';
    case 'speaking': return 'speaking';
    default: return 'example';
  }
}

function chooseExamples(examples: readonly Example[], skill: Skill, pattern: string): Example[] {
  const dialogue = examples.find((example) => /^A:\s/u.test(example.text));
  const samples = examples.filter((example) => example !== dialogue);
  if (skill === 'listening' || skill === 'speaking') {
    return (dialogue ? [dialogue, ...samples] : samples).slice(0, 3);
  }
  if (skill === 'sound') {
    const equation = examples.find((example) => /[→=]/u.test(example.text));
    return (equation ? [equation, ...examples.filter((example) => example !== equation)] : examples).slice(0, 3);
  }
  if (skill === 'grammar' && samples[0]) {
    // Use exact fragments only to select contrasting examples. Do not label a match as a grammatical analysis.
    const fragments = patternTerms(pattern);
    const first = samples[0];
    const contrast = samples.slice(1).find(({ text }) => fragments.some((form) => !first.text.includes(form) && text.includes(form))) ?? samples[1];
    return [first, contrast, dialogue ?? samples.find((item) => item !== first && item !== contrast)]
      .filter((item): item is Example => item !== undefined);
  }
  if (skill === 'reading' || skill === 'writing') {
    const fragments = patternTerms(pattern);
    const relevant = samples.find(({ text }) => fragments.some((form) => text.includes(form)));
    if (relevant) return [relevant, ...samples.filter((item) => item !== relevant)].slice(0, 3);
  }
  return (samples.length > 0 ? samples : examples).slice(0, skill === 'vocabulary' ? 2 : 3);
}

/** A preview is derived only from authored teaching blocks. Assessment passages and answers stay in practice. */
export function buildLessonOverview(lesson: Lesson, vocabulary: readonly Vocab[], locale: string): LessonOverview | undefined {
  if (lesson.blocks.some((block) => block.kind === 'visual')) return undefined;
  const skill = skillOf(lesson);
  const rule = lesson.blocks.find((block) => block.kind === 'explanation' && block.pattern);
  const pattern = rule?.kind === 'explanation' ? rule.pattern?.trim() ?? '' : '';
  const separator = pattern.indexOf(': ');
  const head = separator > 0 ? pattern.slice(0, separator) : pattern;
  const formula = /[\p{Script=Hangul}→+=]/u.test(head) ? formulaPieces(head) : undefined;
  const ruleNote = formula && separator > 0 ? pattern.slice(separator + 2).trim() : '';
  const objective = lesson.blocks.find((block) => block.kind === 'objective');
  const goal = objective?.kind === 'objective' ? resolveText(objective.text, locale).trim() : '';
  const hint = briefGoal(goal || (formula ? '' : pattern));
  const table = lesson.blocks.find((block): block is Table => block.kind === 'table');
  const mistake = skill === 'grammar' ? lesson.blocks.find((block) => block.kind === 'mistake') : undefined;
  const samples = new Map<string, Example>();
  for (const block of lesson.blocks) {
    if (block.kind === 'example' && block.text.trim() && !samples.has(block.text)) samples.set(block.text, block);
  }
  const examples = chooseExamples([...samples.values()], skill, pattern);
  const wordIds = new Set(skill === 'vocabulary' ? lesson.vocabIds : []);
  const words = wordIds.size ? vocabulary.filter((word) => wordIds.has(word.id)).slice(0, 4) : [];
  if (!formula && !table && examples.length === 0 && words.length === 0) return undefined;
  return {
    skill, examples, words,
    ...(hint ? { hint } : {}),
    ...(lesson.guide ? { guide: lesson.guide } : {}),
    ...(table ? { table } : {}),
    ...(mistake ? { mistake } : {}),
    ...(formula ? { formula } : {}),
    ...(ruleNote ? { ruleNote } : {}),
  };
}
