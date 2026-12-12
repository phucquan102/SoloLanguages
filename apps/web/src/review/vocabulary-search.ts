import type { Vocab } from '@solo/content-schema';

const normalize = (text: string): string => text.normalize('NFC').toLowerCase().trim();
const readingKey = (text: string): string => normalize(text).replace(/[\s\p{Pd}()]+/gu, '');

export function indexVocabulary(word: Pick<Vocab, 'headword' | 'fields'>, meaning: string, reading?: string) {
  return {
    text: [word.headword, meaning, ...Object.values(word.fields), reading ?? ''].map(normalize).join('\n'),
    headword: readingKey(word.headword), reading: reading ? readingKey(reading) : '',
  };
}

export function matchesIndexedVocabulary(entry: ReturnType<typeof indexVocabulary>, needle: string): boolean {
  if (!needle || entry.text.includes(needle)) return true;
  const key = readingKey(needle);
  return Boolean(key && (entry.headword.includes(key) || entry.reading.includes(key)));
}

/** Flexible headword/reading separators; vowel quality and Vietnamese tone marks remain significant. */
export function matchesVocabulary(word: Pick<Vocab, 'headword' | 'fields'>, meaning: string, query: string, reading?: string): boolean {
  return matchesIndexedVocabulary(indexVocabulary(word, meaning, reading), normalize(query));
}
