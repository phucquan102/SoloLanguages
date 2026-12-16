import { vocabIdsInText } from '../authoring-checks.ts';
import { topik3VocabManifest } from '../manifest/topik3.ts';
import type { AssessmentSpec, ChoiceSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { levelTwoVocabulary } from '../topik2/lesson-kit.ts';

const reviewRoutine = 'Thử kể lại điều mình hiểu bằng một câu ngắn, rồi đối chiếu với ví dụ. Mỗi lần luyện chỉ đổi một chi tiết, chẳng hạn người thực hiện hoặc mốc thời gian, để tự kiểm xem kết luận có cần đổi theo không. Bây giờ nghe từng câu mẫu. Sau đó nhìn mục tiêu ở đầu bài và kiểm lại xem câu trả lời của mình đã đủ ý hay chưa.';

export const lectureWithReview = (explanation: string): string => `${explanation}\n\n${reviewRoutine}`;

export const writing = (prompt: string, answer: string, explanation: string, passage?: string, alternatives?: readonly string[]): TypedSpec =>
  [prompt, answer, explanation, undefined, passage, undefined, alternatives];

type Options = readonly [answer: string, ...distractors: [string, string, string]];
type Decision = readonly [prompt: string, options: Options, why: string];

export function choice([prompt, [answer, ...wrong], why]: Decision, source?: string, fallback?: string): ChoiceSpec {
  return [prompt, [answer, ...wrong], 0, why, fallback === undefined ? source : undefined,
    fallback === undefined || source === undefined ? undefined : { speak: source, fallback: `Đọc thay nghe: ${fallback}` }];
}

type Item = ChoiceSpec | TypedSpec;

/** Keep the existing 4/3/3 daily and 4/4/12 checkpoint groups. */
export function prepareGradeThreeAssessments(
  startDay: number,
  days: readonly [readonly Item[], readonly Item[], readonly Item[]] | readonly [readonly Item[], readonly Item[], readonly Item[], readonly Item[]],
): AssessmentSpec[] {
  return days.flatMap((items, day) => {
    const isCheckpoint = day === 3;
    if (items.length !== (isCheckpoint ? 20 : 10)) throw new Error('Unexpected grade 3 assessment length');
    return items.map((question, position): AssessmentSpec => {
      const category = position < 4 ? 'lesson-a' : position < (isCheckpoint ? 8 : 7) ? 'lesson-b' : 'review';
      if (typeof question[2] !== 'number') return [startDay + day, category, question];
      const [prompt, authoredOptions, , explanation, passage, stimulus] = question as ChoiceSpec;
      const [answer, ...options] = authoredOptions;
      const correct = (position * 3 + day + Math.floor(position / 4)) % authoredOptions.length;
      options.splice(correct, 0, answer);
      const [first, second, third, ...rest] = options;
      return [startDay + day, category, [prompt, [first!, second!, third!, ...rest], correct, explanation, passage, stimulus]];
    });
  });
}

export function gradeThreeVocabulary(unit: number): (text: string) => string[] {
  const idsByNoun = new Map(topik3VocabManifest.filter(row => Number(row.unitId.split('-').at(-1)) <= unit)
    .map(row => [row.hangul, row.id]));
  const ownIds = new Set(idsByNoun.values());
  return text => {
    const quotedNouns = text.matchAll(/([가-힣]+?)(?:이라고|라고)(?![가-힣])/gu);
    const quotedIds = Array.from(quotedNouns).flatMap(([, noun]) => {
      const id = idsByNoun.get(noun ?? '');
      return id ? [id] : [];
    });
    return [...new Set([...levelTwoVocabulary(text, 16), ...vocabIdsInText(text).filter(id => ownIds.has(id)), ...quotedIds])];
  };
}
