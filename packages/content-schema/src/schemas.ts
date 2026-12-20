import { localeTagSchema } from '@solo/language-sdk';
import { z } from 'zod';
import type { ContentExtensionKey } from './types.ts';

const nonEmpty = z.string().min(1).refine((value) => value.trim() === value, 'Expected non-empty trimmed text');

// Record parsing must not silently discard this own property.
const record = <K extends z.ZodType<string, string>, V extends z.ZodType>(key: K, value: V) =>
  z.custom<unknown>((value) => !(value !== null && typeof value === 'object' && Object.hasOwn(value, '__proto__')), {
    message: 'Key "__proto__" is not allowed',
    path: ['__proto__'],
  }).pipe(z.record(key, value));

export const localizedTextSchema = record(localeTagSchema, nonEmpty)
  .refine((value) => Object.keys(value).length > 0, 'Expected at least one locale');

export const extensionKeySchema = z.string()
  .regex(/^[a-z]{2,3}:[a-zA-Z0-9][a-zA-Z0-9._-]*$/, 'Expected <code>:<name>')
  .transform((key) => key as ContentExtensionKey);
const extensionsSchema = record(extensionKeySchema, z.json());

export const provenanceSchema = z.strictObject({
  source: z.strictObject({
    file: nonEmpty,
    declaration: nonEmpty,
    line: z.number().int().positive().optional(),
    item: z.union([nonEmpty, z.number().int().nonnegative()]).optional(),
  }),
  license: nonEmpty,
  attribution: nonEmpty,
  version: nonEmpty,
  retrievedAt: z.iso.datetime({ offset: true }),
});

export const reviewStatusSchema = z.enum(['ai-draft', 'dev-checked', 'native-reviewed', 'vi-reviewed', 'approved']);

export const reviewSchema = z.strictObject({
  status: reviewStatusSchema,
  reviewerRoles: z.array(nonEmpty),
  date: z.union([z.iso.date(), z.iso.datetime({ offset: true })]),
});

const contentRecord = {
  id: nonEmpty, provenance: provenanceSchema, review: reviewSchema.optional(), extensions: extensionsSchema.optional(),
};

export const stageSchema = z.strictObject({
  ...contentRecord,
  courseCode: nonEmpty,
  order: z.number().int().nonnegative(),
  frameworkCode: nonEmpty.optional(),
  levelCode: nonEmpty.nullable(),
  labels: localizedTextSchema,
  availability: z.enum(['complete', 'preview', 'upcoming']).optional(),
});

export const vocabExampleSchema = z.strictObject({
  text: z.string(),
  translations: localizedTextSchema,
});

export const vocabSchema = z.strictObject({
  ...contentRecord,
  partOfSpeech: localizedTextSchema.optional(),
  headword: nonEmpty,
  glosses: localizedTextSchema,
  examples: z.array(vocabExampleSchema),
  fields: record(nonEmpty, z.string()),
  collocations: z.array(z.string()).optional(),
  notes: localizedTextSchema.optional(),
  mistakes: z.array(localizedTextSchema).optional(),
  topic: z.union([localizedTextSchema, nonEmpty]).optional(),
  stageId: nonEmpty.optional(),
  levelCode: nonEmpty.optional(),
});

export const TIP_VARIANTS = ['mnemonic', 'articulation', 'pattern', 'compare', 'strategy'] as const;

export const NARRATION_MAX_SEGMENTS = 40;
export const NARRATION_MAX_TEXT = 600;
export const NARRATION_MAX_PAUSE_MS = 10_000;
export const narrationSegmentSchema = z.strictObject({
  text: z.string().trim().min(1).max(NARRATION_MAX_TEXT),
  lang: z.string().regex(/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/u),
  pauseAfterMs: z.number().int().min(0).max(NARRATION_MAX_PAUSE_MS).optional(),
});

export const lessonBlockSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('table'), caption: localizedTextSchema, columns: z.array(localizedTextSchema).min(1).max(6), rows: z.array(z.array(nonEmpty).min(1).max(6)).min(1).max(30) }).refine(table => table.rows.every(row => row.length === table.columns.length), { message: 'Each table row must match the column count' }),
  z.strictObject({
    kind: z.literal('visual'),
    title: localizedTextSchema,
    text: localizedTextSchema,
    choices: z.array(z.strictObject({
      symbol: nonEmpty,
      sample: nonEmpty,
      description: localizedTextSchema,
      reading: localizedTextSchema.optional(),
      illustration: z.discriminatedUnion('kind', [
        z.strictObject({ kind: z.literal('mouth'), shape: z.enum(['wide-open', 'relaxed', 'rounded', 'pursed', 'flat', 'stretched']) }),
        z.strictObject({ kind: z.literal('assembly'), first: nonEmpty, direction: z.enum(['right', 'below']) }),
      ]),
    })).min(2).max(8),
  }).refine(({ choices }) => new Set(choices.map(({ symbol }) => symbol)).size === choices.length,
    { message: 'Visual choices must have distinct symbols' }),
  z.strictObject({ kind: z.literal('text'), text: z.union([localizedTextSchema, z.string()]) }),
  z.strictObject({
    kind: z.literal('example'),
    text: z.string(),
    speak: nonEmpty.optional(),
    translations: localizedTextSchema.optional(),
    transcription: nonEmpty.optional(),
    vocabIds: z.array(nonEmpty).optional(),
  }),
  z.strictObject({ kind: z.literal('objective'), text: localizedTextSchema }),
  z.strictObject({ kind: z.literal('explanation'), text: localizedTextSchema, pattern: nonEmpty.optional() }),
  z.strictObject({ kind: z.literal('mistake'), wrong: nonEmpty, right: nonEmpty, note: localizedTextSchema }),
  z.strictObject({ kind: z.literal('tip'), text: localizedTextSchema, variant: z.enum(TIP_VARIANTS).optional() }),
  z.strictObject({
    kind: z.literal('narration'),
    title: localizedTextSchema.optional(),
    segments: z.array(narrationSegmentSchema).min(1).max(NARRATION_MAX_SEGMENTS),
  }),
]);

export const audioStimulusSchema = z.strictObject({
  kind: z.literal('audio'),
  text: nonEmpty,
  lang: nonEmpty.optional(),
  fallback: z.strictObject({ prompt: localizedTextSchema }),
});

const questionBase = {
  ...contentRecord,
  prompt: z.union([localizedTextSchema, z.string()]),
  passage: z.string().optional(),
  stimulus: audioStimulusSchema.optional(),
  explanations: localizedTextSchema.optional(),
  group: nonEmpty.optional(),
  category: nonEmpty.optional(),
  vocabIds: z.array(nonEmpty).optional(),
};

export const questionSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    ...questionBase,
    kind: z.literal('choice'),
    options: z.array(z.union([nonEmpty, localizedTextSchema])).min(2),
    correctIndex: z.number().int().nonnegative(),
    optionImages: z.array(z.strictObject({src:z.string().max(60000).regex(/^data:image\/(?:svg\+xml;charset=utf-8,|(?:png|jpeg|webp);base64,)/u),alt:localizedTextSchema})).min(2).optional(),
  }).refine((question) => question.correctIndex < question.options.length, {
    path: ['correctIndex'], message: 'Answer index must be within options',
  }).refine(question=>!question.optionImages||question.optionImages.length===question.options.length,{path:['optionImages'],message:'Every option needs one illustration in original order'}),
  z.strictObject({
    ...questionBase,
    kind: z.literal('typed'),
    acceptedAnswers: z.array(nonEmpty).min(1),
    answerInput: z.strictObject({
      lang: localeTagSchema,
      hint: localizedTextSchema.optional(),
      guide: localizedTextSchema.optional(),
    }).optional(),
  }),
]);

export const unitSchema = z.strictObject({
  ...contentRecord,
  stageId: nonEmpty,
  order: z.number().int().nonnegative(),
  titles: localizedTextSchema,
  canDo: z.array(localizedTextSchema),
});

const workedLine = { label: localizedTextSchema, text: nonEmpty, meaning: localizedTextSchema };
const grammarPracticeSchema = z.strictObject({
  form: nonEmpty,
  prompt: localizedTextSchema,
  answer: localizedTextSchema,
  rule: localizedTextSchema.optional(),
  example: z.strictObject({ text: nonEmpty, meaning: localizedTextSchema }).optional(),
});
const lessonGuideSchema = z.strictObject({
  purpose: localizedTextSchema,
  worked: z.strictObject({
    before: z.strictObject(workedLine),
    after: z.strictObject({ ...workedLine, focus: nonEmpty.optional() })
      .refine((line) => !line.focus || line.text.includes(line.focus), { message: 'The focus must be present in the example' }),
    note: localizedTextSchema,
  }).optional(),
  cases: z.array(z.strictObject({ when: localizedTextSchema, form: nonEmpty })).min(2).max(4).optional(),
  recall: z.strictObject({ prompt: localizedTextSchema, answer: localizedTextSchema }).optional(),
  grammar: z.strictObject({
    apply: z.array(grammarPracticeSchema),
    review: z.array(grammarPracticeSchema),
  }).optional(),
  writing: z.strictObject({
    prompt: localizedTextSchema,
    minLength: z.number().int().positive(),
    maxLength: z.number().int().positive().max(1000),
    model: nonEmpty,
    checklist: z.array(localizedTextSchema).min(1).max(6),
    percentages: z.strictObject({
      caption: localizedTextSchema,
      rows: z.array(z.strictObject({ label: localizedTextSchema, value: z.number().min(0).max(100) })).min(2).max(8),
    }).optional(),
  }).refine(({ model, minLength, maxLength }) => {
    const count = [...model.trim().normalize('NFC').replace(/\r?\n/gu, '')].length;
    return count >= minLength && count <= maxLength;
  }, { message: 'The model must fit the writing length range' }).optional(),
});

export const lessonSchema = z.strictObject({
  ...contentRecord,
  stageId: nonEmpty.optional(),
  titles: localizedTextSchema.optional(),
  unitId: nonEmpty.optional(),
  order: z.number().int().nonnegative().optional(),
  skill: nonEmpty,
  guide: lessonGuideSchema.optional(),
  blocks: z.array(lessonBlockSchema),
  questions: z.array(questionSchema),
  vocabIds: z.array(nonEmpty).optional(),
  reviewVocabIds: z.array(nonEmpty).optional(),
});

export const questSchema = z.strictObject({
  ...contentRecord,
  stageId: nonEmpty.optional(),
  titles: localizedTextSchema,
  skill: nonEmpty,
  minutes: z.number().finite().positive(),
  xp: z.number().int().nonnegative(),
  lessonIds: z.array(nonEmpty),
  optional: z.boolean(),
});

export const daySchema = z.strictObject({
  ...contentRecord,
  stageId: nonEmpty,
  unitId: nonEmpty,
  day: z.number().int().positive(),
  mainQuestIds: z.array(nonEmpty),
  sideQuestIds: z.array(nonEmpty).optional(),
  testId: nonEmpty,
});

export const testSchema = z.strictObject({
  ...contentRecord,
  kind: z.enum(['daily', 'unit']),
  questionIds: z.array(nonEmpty),
  passRatio: z.number().gt(0).lte(1),
  reviewVocabIds: z.array(nonEmpty).optional(),
  exam: z.strictObject({
    title: localizedTextSchema.optional(),
    instructions: localizedTextSchema,
    sections: z.array(z.strictObject({ title: localizedTextSchema, durationSeconds: z.number().int().min(1).max(86400), questionIds: z.array(nonEmpty).min(1) })).min(1).max(20),
    weights: z.record(nonEmpty, z.number().int().min(1).max(100)),
    passPoints: z.number().int().positive(),
    selfScoredWriting: z.array(nonEmpty).min(1).optional(),
  }).optional(),
}).superRefine((test, ctx) => {
  if (!test.exam) return;
  const ids = test.exam.sections.flatMap(section => section.questionIds);
  if (new Set(ids).size !== ids.length || JSON.stringify(ids) !== JSON.stringify(test.questionIds)) ctx.addIssue({code:'custom',path:['exam','sections'],message:'Exam sections must partition the test questions in order, exactly once'});
  const writing = test.exam.selfScoredWriting;
  if (writing && !test.exam.sections.some(section => JSON.stringify(section.questionIds) === JSON.stringify(writing))) {
    ctx.addIssue({code:'custom',path:['exam','selfScoredWriting'],message:'Self-scored writing must match a complete exam section'});
  }
  const weights = test.exam.weights;
  if (Object.keys(weights).length !== ids.length || ids.some(id => !Object.hasOwn(weights,id))) ctx.addIssue({code:'custom',path:['exam','weights'],message:'Exam needs exactly one weight per question'});
  const total = Object.values(weights).reduce((sum, value) => sum + value, 0);
  if (test.exam.passPoints > total || Math.abs(test.passRatio - test.exam.passPoints / total) > 1e-9) ctx.addIssue({code:'custom',path:['exam','passPoints'],message:'Exam pass points must fit the total and agree with passRatio'});
});

/** Structural schemas; use validateContentPack for references and lossless JSON checks. */
export const contentPackSchema = z.strictObject({
  schemaVersion: z.literal(1),
  language: nonEmpty,
  stages: z.array(stageSchema),
  vocab: z.array(vocabSchema),
  lessons: z.array(lessonSchema),
  quests: z.array(questSchema),
  units: z.array(unitSchema).optional(),
  days: z.array(daySchema).optional(),
  tests: z.array(testSchema).optional(),
  placement: z.array(questionSchema),
  assessments: z.array(questionSchema),
  extensions: extensionsSchema.optional(),
});

export const contentValidationContextSchema = z.strictObject({
  language: z.string().regex(/^[a-z]{2,3}$/, 'Expected module code'),
  skills: z.array(nonEmpty),
  levels: record(nonEmpty, z.array(nonEmpty)),
  courses: record(nonEmpty, z.strictObject({ framework: nonEmpty, levels: z.array(nonEmpty) })),
}).superRefine((context, ctx) => {
  for (const [code, course] of Object.entries(context.courses)) {
    if (!Object.hasOwn(context.levels, course.framework)) {
      ctx.addIssue({ code: 'custom', path: ['courses', code, 'framework'], message: 'Unknown course framework' });
    }
    course.levels.forEach((level, index) => {
      if (!Object.hasOwn(context.levels, course.framework) || !context.levels[course.framework]!.includes(level)) {
        ctx.addIssue({ code: 'custom', path: ['courses', code, 'levels', index], message: 'Unknown course level' });
      }
    });
  }
});
