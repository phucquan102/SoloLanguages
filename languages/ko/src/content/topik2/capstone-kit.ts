import type { AssessmentSpec, ChoiceSpec, LessonSpec, TypedSpec } from './lesson-kit.ts';
import { translate } from './lesson-kit.ts';

export type Decision = readonly [prompt: string, correct: string, distractor: string, other: string, why: string];
type Example = readonly [korean: string, vietnamese: string];
export type Scene = readonly [source: string, channel: 'audio' | 'reading', questions: readonly Decision[], fallback?: string];

function choice([prompt, correct, a, b, why]: Decision, seed: number, source: string, audio: boolean, fallback = ''): ChoiceSpec {
  const options: [string, string, string] = [a, b, correct];
  const position = seed % 3;
  options.splice(position, 0, options.pop()!);
  return [
    prompt, options, position, why,
    audio ? undefined : source,
    audio ? { speak: source, fallback: `Đọc thay nghe: ${fallback} ${prompt}` } : undefined,
  ];
}

export interface LessonMaterial {
  readonly slug: string;
  readonly title: string;
  readonly en: string;
  readonly skill: 'grammar' | 'reading' | 'listening' | 'writing';
  readonly goal: string;
  readonly rule: string;
  readonly examples: readonly [Example, Example, Example, Example];
  readonly exchange: readonly [Example, Example];
  readonly mistake: readonly [string, string, string];
  readonly questions: readonly [Decision, Decision, Decision, Decision];
}

export function prepareLesson(material: LessonMaterial): LessonSpec {
  const { examples, exchange, questions, mistake, goal, rule } = material;
  const source = examples.map(([ko]) => ko.replace(/[.!?]+$/u, '')).join('. ') + '.';
  const talk = exchange.map(([ko]) => ko).join(' ');
  const fallback = exchange.map(([, vi]) => vi).join(' ');
  return {
    ...material,
    lecture: `${goal} ${rule} ${mistake[2]} Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ. Thử kể lại điều mình hiểu bằng một câu ngắn, rồi đối chiếu với ví dụ. Mỗi lần luyện chỉ đổi một chi tiết, chẳng hạn người thực hiện hoặc mốc thời gian, để tự kiểm xem kết luận có cần đổi theo không. Bây giờ nghe từng câu mẫu. Sau đó nhìn mục tiêu ở đầu bài và kiểm lại xem câu trả lời của mình đã đủ ý hay chưa.`,
    chat: exchange,
    mistakes: [mistake],
    choices: questions.map((q, index) => choice(q, index, index === 3 ? talk : source, index === 3, fallback)),
    types: [
      [translate(examples[1][1]), examples[1][0], 'Giữ ý và đuôi câu của mẫu đã nghe.'],
      [translate(examples[2][1]), examples[2][0], 'Đối chiếu mốc thời gian và sắc thái với câu mẫu.'],
    ],
    review: [
      choice([`Chọn câu diễn đạt ý sau: ${examples[0][1]}`, examples[0][0], examples[1][0], examples[3][0], 'Giữ thông tin và mức độ chắc chắn của ý gốc.'], 1, source, false),
      choice(['Lời cuối trong hội thoại có nghĩa gì?', exchange[1][1], examples[0][1], examples[2][1], 'Lời cuối là phản hồi của người thứ hai.'], 2, talk, true, fallback),
    ],
  };
}

export type DailyWriting = readonly [TypedSpec, TypedSpec, TypedSpec];

/** The number of questions follows the existing four-day schedule. Every scene is independently authored. */
export function prepareAssessments(start: number, scenes: readonly Scene[], writing: readonly DailyWriting[], includeCheckpoint = true): AssessmentSpec[] {
  const result: AssessmentSpec[] = [];
  for (let day = 0; day < (includeCheckpoint ? 4 : 3); day++) {
    const subset = day < 3 ? scenes.slice(day * 2, day * 2 + 2) : scenes.slice(6);
    const items = subset.flatMap(([source, channel, questions, fallback]) => questions.map(q => ({ q, source, channel, fallback })));
    const required = day === 3 ? 20 : 10;
    if (items.length !== required) throw new Error(`Expected ${required} authored questions on day ${start + day}`);
    items.forEach(({ q, source, channel, fallback }, index) => {
      const category = index < 4 ? 'lesson-a' : index < (day === 3 ? 8 : 7) ? 'lesson-b' : 'review';
      const writingIndex = [3, 6, 9].indexOf(index);
      const form = day < 3 && writingIndex >= 0 ? writing[day]?.[writingIndex] : undefined;
      if (day < 3 && writingIndex >= 0 && !form) throw new Error(`Missing writing prompt on day ${start + day}`);
      result.push([start + day, category, form ?? choice(q, index + day, source, channel === 'audio', fallback)]);
    });
  }
  return result;
}

/** Small authoring form. The two judgment questions are specific to the lesson. */
export function study(
  slug: string, title: string, en: string, skill: LessonMaterial['skill'], goal: string, rule: string,
  examples: LessonMaterial['examples'], exchange: LessonMaterial['exchange'],
  mistake: LessonMaterial['mistake'], judgments: readonly [Decision, Decision],
): LessonSpec {
  return prepareLesson({
    slug, title, en, skill, goal, rule, examples, exchange, mistake,
    questions: [
      ...judgments,
      [`Chọn câu diễn đạt đúng: ${examples[2][1]}`, examples[2][0], examples[0][0], examples[3][0], 'So mốc và ý chính với câu tiếng Hàn.'],
      ['Câu đầu trong hội thoại có nghĩa gì?', exchange[0][1], examples[1][1], examples[3][1], 'Chú ý lời mở đầu trước câu đáp.'],
    ],
  });
}
