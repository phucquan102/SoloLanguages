import type { Vocab } from '@solo/content-schema';

const normalize = (text: string): string => text.normalize('NFC').toLowerCase().trim();
const readingKey = (text: string): string => normalize(text).replace(/[\s\p{Pd}()]+/gu, '');

/** Flexible headword/reading separators; vowel quality and Vietnamese tone marks remain significant. */
export function matchesVocabulary(
  word: Pick<Vocab, 'headword' | 'fields'>, meaning: string, query: string, reading?: string,
): boolean {
  const needle = normalize(query);
  if (!needle) return true;
  const text = [word.headword, meaning, ...Object.values(word.fields), reading ?? ''].map(normalize).join('\n');
  if (text.includes(needle)) return true;
  const key = readingKey(needle);
  return Boolean(key && (readingKey(word.headword).includes(key) || (reading && readingKey(reading).includes(key))));
}
