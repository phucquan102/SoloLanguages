import { decomposeSyllable } from './hangul.ts';

/**
 * Revised Romanization (RR) of ISOLATED syllable blocks.
 *
 * Scope and limits. This transcribes each syllable block on its own, with the final consonant read as it is
 * pronounced at the end of a syllable (neutralised to k, n, t, l, m, p, ng). It does NOT apply the sound-change
 * rules that RR follows between syllables (liaison, nasalisation, lateralisation, tensification, palatalisation,
 * ㅎ weakening), so a word is NOT correctly romanised by joining its syllables: 신라 gives "sinra", RR is "Silla".
 * Use it for single syllables, charts and checks, not as a word romaniser.
 */

/** RR of the 19 lead consonants; the silent ieung (ㅇ) is empty and ㄹ is "r" before a vowel. */
const LEAD = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'] as const;
/** RR of the 21 vowels. */
const VOWEL = [
  'a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe',
  'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i',
] as const;
/** RR of the 28 tails (index 0 is no tail): the sound the final consonant has at the end of a syllable. */
const TAIL = [
  '', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l',
  'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't',
] as const;

/** RR of one syllable block read in isolation; undefined when the text is not exactly one syllable block. */
export function romanizeSyllable(syllable: string): string | undefined {
  const parts = decomposeSyllable(syllable);
  if (parts === undefined) return undefined;
  return LEAD[parts.lead]! + VOWEL[parts.vowel]! + TAIL[parts.tail]!;
}

/**
 * Romanises every syllable block of a text one by one (see the limits above) and keeps all other characters.
 * Not RR for words: no sound change between syllables is applied.
 */
export function romanizeSyllables(text: string): string {
  if (typeof text !== 'string') return '';
  return Array.from(text, (char) => romanizeSyllable(char) ?? char).join('');
}
