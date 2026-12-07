import { localizedTextSchema } from '@solo/content-schema';
import type { ContentExtensionValidator, ContentValidationIssue, JsonValue } from '@solo/content-schema';
import { z } from 'zod';
import { ANSWER_MODES } from '../grading.ts';

/** Question extension: how a typed answer is graded; read by `gradeAnswer`. */
export const answerModeSchema = z.enum(ANSWER_MODES);

export const speechActSchema = z.enum(['question', 'statement', 'request']);
export type SpeechAct = z.infer<typeof speechActSchema>;

const text = z.string().min(1);

/** Test quest extension: prerequisites and first-pass reward policy; references are checked by module tests. */
export const testPolicySchema = z.strictObject({
  testId: text, afterQuestIds: z.array(text).min(1), repeatXp: z.literal(0), reward: z.literal('first-pass-per-day'),
});

/** Near-miss answers of a typed question: not in `acceptedAnswers`, graded as declared, with a short Vietnamese message. */
export const nearMissSchema = z.array(z.strictObject({
  answers: z.array(text).min(1), accepted: z.boolean(), message: z.strictObject({ vi: text }),
})).min(1);

/** Every extension key this module may use, with the schema of its value. */
export const extensionSchemas = {
  'ko:exam-item': z.strictObject({section:z.enum(['listening','reading']),kind:z.enum(['picture','response','detail','gist','reason','cloze','notice','profile','not-true','inference','reading-detail']),cognitiveDemand:z.enum(['recognition','application','inference']),evidence:z.literal('author-judgment')}),
  'ko:answer-mode': answerModeSchema,
  /** Original authored RR options, retained for taught-letter audits after display conversion. */
  'ko:reading-options': z.array(text.regex(/^[a-z]+$/u)).min(2),
  /** Final sentence's speech act; keeps formal requests separate from statements/questions. */
  'ko:speech-act': speechActSchema,
  /** Typed question: near-miss patterns graded as declared (accepted + nudge, or wrong + note); read by `gradeAnswer`. */
  'ko:near-miss': nearMissSchema,
  /** Quest: the glyph shown for the quest. */
  'ko:icon': text,
  /** Quest: why this quest matters, one Vietnamese sentence. */
  'ko:reason': localizedTextSchema,
  /** Test quest: opens after its main quests; pays XP once per day. */
  'ko:test-policy': testPolicySchema,
  /** Side quest: instructions for an optional activity that is self-checked, not graded. */
  'ko:activity': localizedTextSchema,
} as const;

export type ExtensionKey = keyof typeof extensionSchemas;

function toIssues(error: z.ZodError): ContentValidationIssue[] {
  return error.issues.map((issue) => ({
    path: issue.path.map((key) => (typeof key === 'symbol' ? String(key) : key)),
    message: issue.message,
  }));
}

function validatorOf(schema: z.ZodType): ContentExtensionValidator {
  return (value: JsonValue) => {
    const parsed = schema.safeParse(value);
    return parsed.success ? [] : toIssues(parsed.error);
  };
}

/** Hooks for the single `validateContentPack(pack, context, { extensions })` call; issue paths are relative to each value. */
export const extensionValidators = Object.fromEntries(
  Object.entries(extensionSchemas).map(([key, schema]) => [key, validatorOf(schema)]),
) as Record<ExtensionKey, ContentExtensionValidator>;
