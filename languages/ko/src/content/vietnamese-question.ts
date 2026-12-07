import type { Question } from '@solo/content-schema';
import { vietnameseReadingKey } from '../grading.ts';
import { readingForRomanization, VIETNAMESE_READING_GUIDE } from '../vietnamese-reading.ts';

/** Authoring RR stays available for reference; delivered typed exercises use the Vietnamese course notation. */
export function adaptVietnameseQuestion(question: Question): Question {
  const original = typeof question.prompt === 'string' ? question.prompt : question.prompt.vi ?? '';
  if (question.kind === 'choice' && /theo RR/iu.test(original)) {
    if (!question.options.every((option) => typeof option === 'string' && /^[a-z]+$/u.test(option))) {
      throw new Error(`Expected authored RR reading options: ${question.id}`);
    }
    const source = question.options as string[];
    const options = source.map(readingForRomanization);
    if (options.some((option) => option === undefined)) throw new Error(`Missing Vietnamese reading option: ${question.id}`);
    if (new Set(options.map(vietnameseReadingKey)).size !== options.length) {
      throw new Error(`Ambiguous Vietnamese reading options: ${question.id}`);
    }
    const target = /khối\s+([가-힣]+)/u.exec(original)?.[1];
    if (!target) throw new Error(`Missing Korean reading target: ${question.id}`);
    return {
      ...question,
      prompt: { vi: original.replace(/theo RR/iu, (match) => `${match.startsWith('T') ? 'Theo' : 'theo'} gợi đọc Việt (gần âm)`) },
      options: options as string[],
      extensions: { ...question.extensions, 'ko:reading-options': source },
      explanations: { vi: `${target} có gợi đọc gần âm là “${options[question.correctIndex]}”. Chú ý phân biệt ô/ơ, u/ư; i trước nguyên âm đọc lướt. Hãy nghe tiếng Hàn rồi đọc theo, không thêm thanh điệu Việt.` },
      passage: target,
    };
  }
  if (question.kind !== 'typed' || question.extensions?.['ko:answer-mode'] !== 'romanization') return question;
  const answers = question.acceptedAnswers.map(readingForRomanization);
  if (answers.some((answer) => answer === undefined)) throw new Error(`Missing Vietnamese reading: ${question.id}`);
  const target = /(?:khối|từ)\s+([가-힣]+)/u.exec(original)?.[1];
  if (!target) throw new Error(`Missing Korean reading target: ${question.id}`);
  const prompt = { vi: original.replace(/gõ RR \(chữ La-tinh\)/iu, 'Gõ gợi đọc Việt (gần âm)') };
  return {
    ...question,
    prompt,
    acceptedAnswers: answers as string[],
    answerInput: {
      lang: 'vi',
      hint: { vi: 'Gõ theo quy ước gợi đọc Việt của khóa học. Giữ đúng dấu nguyên âm, chữ đôi và h chỉ bật hơi. Dấu nối, khoảng trắng và ngoặc có thể bỏ.' },
      guide: { vi: VIETNAMESE_READING_GUIDE },
    },
    extensions: { ...question.extensions, 'ko:answer-mode': 'vi-reading' },
    explanations: { vi: `${target}: ${answers.join(' / ')} (gợi đọc gần âm). Dấu nối/khoảng trắng có thể bỏ; giữ đúng ô/ơ, u/ư, chữ đôi cho âm căng và h cho bật hơi. Nghe tiếng Hàn rồi đọc theo, không thêm thanh điệu Việt.` },
    passage: target,
  };
}
