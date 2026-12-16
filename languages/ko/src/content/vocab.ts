import { topik3VocabManifest } from './manifest/topik3.ts';
import {topik2VocabManifest} from './manifest/topik2.ts';
import type { Lesson, Vocab } from '@solo/content-schema';
import { hangulVocabManifest } from './manifest/hangul.ts';
import type { HangulVocabRow } from './manifest/hangul.ts';
import { topik1VocabManifest } from './manifest/topik1.ts';
import type { Topik1VocabRow } from './manifest/topik1.ts';
import { authored } from './provenance.ts';

type ExampleBlock = Extract<Lesson['blocks'][number], { kind: 'example' }>;

/**
 * One word's own example. A block that pairs several words ("아버지 / 바다" with "bố / biển") yields only the part of
 * the word, when text and translation split into the same number of ` / ` parts as the block has words.
 */
function exampleOf(block: ExampleBlock, id: string): { text: string; translations: NonNullable<ExampleBlock['translations']> } {
  const translations = block.translations!;
  const ids = block.vocabIds ?? [];
  const position = ids.indexOf(id);
  const texts = block.text.split(' / ');
  const glosses = Object.fromEntries(Object.entries(translations).map(([locale, value]) => [locale, value.split(' / ')]));
  const aligned = ids.length > 1 && texts.length === ids.length && Object.values(glosses).every((parts) => parts.length === ids.length);
  if (!aligned) return { text: block.text, translations };
  return { text: texts[position]!, translations: Object.fromEntries(Object.entries(glosses).map(([locale, parts]) => [locale, parts[position]!])) };
}

/**
 * Instantiate each manifest id once. Examples come from authored lesson blocks that show the word with a
 * translation; the owning lesson also gives the stage claim.
 */
type Row = Omit<HangulVocabRow, 'pos'> & { readonly pos: string; readonly example?: Topik1VocabRow['example'] };

// Group words by the situation in which the course first introduces them.
const vocabularyTopics = [
  ['Đọc Hangul', 'h1', 'h2', 'h3', 'h4', 'h5'],
  ['Chào hỏi và giới thiệu', 't1'],
  ['Trường lớp và đồ vật', 't2'],
  ['Số đếm, ngày giờ và lịch hẹn', 't3', 't4', 't5', 'topik2-3'],
  ['Nhà cửa và nơi chốn', 't6', 'topik2-9'],
  ['Sinh hoạt hằng ngày', 't7', 't10', 't11', 'topik2-1'],
  ['Mua sắm và đổi hàng', 't8', 'topik2-7', 'topik3-3'],
  ['Ăn uống và gọi món', 't9'],
  ['Gia đình và kính ngữ', 't12'],
  ['Thời tiết và môi trường', 't13', 'topik2-13'],
  ['Sở thích và lời mời', 't14', 't21', 'topik2-8'],
  ['Đi lại và du lịch', 't15', 'topik2-2', 'topik2-11'],
  ['Nhờ giúp và quy tắc', 't17', 'topik2-4'],
  ['Kế hoạch và thông báo', 't18', 't19'],
  ['Điện thoại và tin nhắn', 't22'],
  ['Tin tức và thông báo học tập', 'topik3-1'],
  ['Điều phối lịch và phản hồi', 'topik3-2'],
  ['Sức khỏe', 'topik2-5', 'topik3-4'],
  ['Kinh nghiệm và xử lý sai sót', 'topik3-5'],
  ['Tin ngắn và thông báo công cộng', 'topik3-6'],
  ['Ý kiến về việc học và sinh hoạt', 'topik3-7'],
  ['Khảo sát và số liệu', 'topik3-8'],
  ['Sự kiện và sinh hoạt cộng đồng', 'topik3-9'],
  ['Vấn đề và cách giải quyết', 'topik3-10'],
  ['Lập luận theo yêu cầu', 'topik3-11'],
  ['Mô tả và so sánh', 'topik2-6'],
  ['Ngân hàng và bưu điện', 'topik2-10'],
  ['Học tập và công việc', 'topik2-12'],
] as const;
const topicByUnit = new Map<string, string>(vocabularyTopics.flatMap(([topic, ...units]) =>
  units.map((unit) => [`ko:unit:${unit}`, topic] as const)));
const partOfSpeech = new Map([
  ['noun', 'Danh từ'], ['verb', 'Động từ'], ['adjective', 'Tính từ'], ['adverb', 'Trạng từ'],
  ['conjunction', 'Liên từ'], ['determiner', 'Định từ'], ['numeral', 'Số từ'], ['pronoun', 'Đại từ'],
  ['phrase', 'Cụm từ'], ['particle', 'Tiểu từ'], ['suffix', 'Hậu tố'], ['interjection', 'Thán từ'],
]);

export function buildVocab(rows: readonly Row[], authoredLessons: readonly Lesson[], file: string, declaration = 'hangulVocabManifest'): Vocab[] {
  return rows.map((row) => {
    const owner = authoredLessons.find((lesson) => lesson.id === `ko:lesson:${row.lessonSlug}` && lesson.unitId === row.unitId);
    const topic = topicByUnit.get(row.unitId);
    const wordClass = partOfSpeech.get(row.pos);
    return {
      id: row.id, headword: row.hangul, glosses: row.gloss, fields: { romanization: row.romanization },
      ...(wordClass ? { partOfSpeech: { vi: wordClass } } : {}),
      examples: row.example !== undefined ? [{ text: row.example.ko, translations: { vi: row.example.vi } }] : owner?.blocks.flatMap((block) => block.kind === 'example' && block.vocabIds?.includes(row.id)
        && block.translations ? [exampleOf(block, row.id)] : []) ?? [],
      ...(owner?.stageId === undefined ? {} : { stageId: owner.stageId }),
      ...(topic === undefined ? {} : { topic: { vi: topic } }),
      ...(row.note === undefined ? {} : { notes: { vi: row.note } }),
      ...authored(file, declaration, row.id, owner?.provenance.retrievedAt),
    };
  });
}

export function vocabOf(authoredLessons: readonly Lesson[]): Vocab[] {
  return [
    ...buildVocab(hangulVocabManifest, authoredLessons, 'languages/ko/src/content/manifest/hangul.ts'),
    ...buildVocab(topik1VocabManifest, authoredLessons, 'languages/ko/src/content/manifest/topik1.ts', 'topik1VocabManifest'),
    ...buildVocab(topik2VocabManifest, authoredLessons, 'languages/ko/src/content/manifest/topik2.ts', 'topik2VocabManifest'),
    ...buildVocab(topik3VocabManifest, authoredLessons, 'languages/ko/src/content/manifest/topik3.ts', 'topik3VocabManifest'),
  ];
}
