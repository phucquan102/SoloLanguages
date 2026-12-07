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

export function buildVocab(rows: readonly Row[], authoredLessons: readonly Lesson[], file: string, declaration = 'hangulVocabManifest'): Vocab[] {
  return rows.map((row) => {
    const owner = authoredLessons.find((lesson) => lesson.id === `ko:lesson:${row.lessonSlug}` && lesson.unitId === row.unitId);
    return {
      id: row.id, headword: row.hangul, glosses: row.gloss, fields: { romanization: row.romanization },
      examples: row.example !== undefined ? [{ text: row.example.ko, translations: { vi: row.example.vi } }] : owner?.blocks.flatMap((block) => block.kind === 'example' && block.vocabIds?.includes(row.id)
        && block.translations ? [exampleOf(block, row.id)] : []) ?? [],
      ...(owner?.stageId === undefined ? {} : { stageId: owner.stageId }),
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
  ];
}
