import { z } from 'zod';

export const writingCriteria = {
  51: [{ label: 'Chỗ trống ㉠', max: 5 }, { label: 'Chỗ trống ㉡', max: 5 }],
  52: [{ label: 'Chỗ trống ㉠', max: 5 }, { label: 'Chỗ trống ㉡', max: 5 }],
  53: [{ label: 'Nội dung và yêu cầu', max: 7 }, { label: 'Bố cục và mạch ý', max: 7 }, { label: 'Ngôn ngữ', max: 16 }],
  54: [{ label: 'Nội dung và yêu cầu', max: 12 }, { label: 'Bố cục và mạch ý', max: 12 }, { label: 'Ngôn ngữ', max: 26 }],
} as const;

export const writingFeedbackInput = z.strictObject({
  questionNumber: z.union([z.literal(51), z.literal(52), z.literal(53), z.literal(54)]),
  answer: z.string().trim().min(1).max(4000),
});

const comment = z.string().trim().min(1).max(450);
const correction = z.strictObject({
  // Empty quote signals an omission, never fabricated learner wording.
  quote: z.string().max(250),
  issue: comment,
  suggestion: comment,
});
export const writingFeedbackBody = z.strictObject({
  criteria: z.array(z.strictObject({ points: z.number().int().min(0).max(26), reason: comment })).min(2).max(3),
  corrections: z.array(correction).max(4),
  nextStep: comment,
});
export type WritingFeedbackInput = z.infer<typeof writingFeedbackInput>;
export type WritingFeedback = z.infer<typeof writingFeedbackBody>;

export function validateWritingFeedback(value: unknown, { questionNumber, answer }: WritingFeedbackInput): WritingFeedback | undefined {
  const parsed = writingFeedbackBody.safeParse(value);
  const rubric = writingCriteria[questionNumber];
  if (!parsed.success || parsed.data.criteria.length !== rubric.length ||
      parsed.data.criteria.some((row, index) => row.points > rubric[index]!.max) ||
      parsed.data.corrections.some(row => row.quote && !answer.includes(row.quote))) return undefined;
  return parsed.data;
}
