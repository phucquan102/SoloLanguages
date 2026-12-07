import type { ContentPack, ContentValidationIssue, Lesson, LessonBlock } from '../types.ts';

/**
 * Opt-in lesson tip standard (authoring guide A-Tips). Languages choose which rules apply; nothing here names a
 * language. Each rule reports one issue per offending lesson, with the lesson's path in the pack.
 */
export interface TipStandardOptions {
  /** Lessons to check; default: every lesson. */
  readonly appliesTo?: (lesson: Lesson) => boolean;
  /** At least one `pattern` or `mnemonic` tip (the "why" of the lesson). Default true. */
  readonly requireWhy?: boolean;
  /** Lessons that must carry at least one `articulation` tip (for example sound lessons). Default: none. */
  readonly requireArticulation?: (lesson: Lesson) => boolean;
  /** At most this many `compare` tips. Default 1. */
  readonly maxCompare?: number;
  /** Exactly one `strategy` tip, placed after every other block. Default true. */
  readonly requireStrategyLast?: boolean;
}

const variantOf = (block: LessonBlock): string | undefined => (block.kind === 'tip' ? block.variant : undefined);

export function checkTipStandard(pack: Pick<ContentPack, 'lessons'>, options: TipStandardOptions = {}): ContentValidationIssue[] {
  const { appliesTo = () => true, requireWhy = true, requireArticulation, maxCompare = 1, requireStrategyLast = true } = options;
  const issues: ContentValidationIssue[] = [];
  try {
    pack.lessons.forEach((lesson, index) => {
      if (!appliesTo(lesson)) return;
      const path = ['lessons', index, 'blocks'];
      const add = (message: string) => issues.push({ path, message: `${lesson.id}: ${message}` });
      const variants = lesson.blocks.map(variantOf);
      const count = (name: string) => variants.filter((variant) => variant === name).length;
      if (requireWhy && count('pattern') + count('mnemonic') === 0) add('needs at least one pattern or mnemonic tip');
      if (requireArticulation?.(lesson) === true && count('articulation') === 0) add('needs at least one articulation tip');
      if (count('compare') > maxCompare) add(`has ${count('compare')} compare tips; at most ${maxCompare}`);
      if (requireStrategyLast) {
        if (count('strategy') !== 1) add(`needs exactly one strategy tip (found ${count('strategy')})`);
        else if (variants[variants.length - 1] !== 'strategy') add('the strategy tip must be the last block');
      }
    });
  } catch { return issues.length > 0 ? issues : [{ path: [], message: 'Unable to check tip standard' }]; }
  return issues;
}
