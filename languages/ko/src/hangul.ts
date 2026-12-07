/**
 * Pure Hangul helpers: the Unicode syllable algorithm (Unicode Standard, section 3.12), jamo forms and
 * composition of jamo sequences into syllable blocks. Nothing here depends on the SDK.
 *
 * Three jamo forms exist and are kept apart on purpose:
 * - conjoining jamo (U+1100-U+11FF): positional letters (lead, vowel, tail) that NFC composes;
 * - compatibility jamo (U+3130-U+318F): stand-alone letters such as those a learner types or sees in a chart;
 * - precomposed syllables (U+AC00-U+D7A3).
 * Only the modern letters are handled; archaic jamo are left untouched.
 */

export const S_BASE = 0xac00;
export const L_BASE = 0x1100;
export const V_BASE = 0x1161;
export const T_BASE = 0x11a7;
export const L_COUNT = 19;
export const V_COUNT = 21;
export const T_COUNT = 28;
export const N_COUNT = V_COUNT * T_COUNT;
export const S_COUNT = L_COUNT * N_COUNT;

/** Compatibility jamo for the 19 lead consonants, in lead-index order. */
const COMPAT_LEAD: readonly number[] = [
  0x3131, 0x3132, 0x3134, 0x3137, 0x3138, 0x3139, 0x3141, 0x3142, 0x3143, 0x3145,
  0x3146, 0x3147, 0x3148, 0x3149, 0x314a, 0x314b, 0x314c, 0x314d, 0x314e,
];
/** Compatibility jamo for the 27 tail consonants; tail index n is entry n - 1. */
const COMPAT_TAIL: readonly number[] = [
  0x3131, 0x3132, 0x3133, 0x3134, 0x3135, 0x3136, 0x3137, 0x3139, 0x313a, 0x313b,
  0x313c, 0x313d, 0x313e, 0x313f, 0x3140, 0x3141, 0x3142, 0x3144, 0x3145, 0x3146,
  0x3147, 0x3148, 0x314a, 0x314b, 0x314c, 0x314d, 0x314e,
];
const COMPAT_VOWEL_BASE = 0x314f;

const COMPAT_LEAD_INDEX = new Map(COMPAT_LEAD.map((cp, index) => [cp, index]));
const COMPAT_TAIL_INDEX = new Map(COMPAT_TAIL.map((cp, index) => [cp, index + 1]));

/** Two stand-alone consonants that form one tail cluster, keyed `first,second`, as the cluster's compatibility jamo. */
const TAIL_CLUSTERS = new Map<string, number>(([
  [0x3131, 0x3145, 0x3133], [0x3134, 0x3148, 0x3135], [0x3134, 0x314e, 0x3136],
  [0x3139, 0x3131, 0x313a], [0x3139, 0x3141, 0x313b], [0x3139, 0x3142, 0x313c],
  [0x3139, 0x3145, 0x313d], [0x3139, 0x314c, 0x313e], [0x3139, 0x314d, 0x313f],
  [0x3139, 0x314e, 0x3140], [0x3142, 0x3145, 0x3144],
] as const).map(([first, second, cluster]): [string, number] => [`${first},${second}`, cluster]));

/** Two vowel letters that form one compound vowel, keyed `first,second` by vowel index, as the compound's index. */
const COMPOUND_VOWELS = new Map<string, number>([
  ['8,0', 9], ['8,1', 10], ['8,20', 11], ['13,4', 14], ['13,5', 15], ['13,20', 16], ['18,20', 19],
]);

const isIndex = (value: number, count: number): boolean => Number.isInteger(value) && value >= 0 && value < count;

/** The code point of a string that holds exactly one code point, else undefined. */
function singleCodePoint(text: string): number | undefined {
  const cp = text.codePointAt(0);
  return cp !== undefined && text.length === (cp > 0xffff ? 2 : 1) ? cp : undefined;
}

export const isHangulSyllableCode = (cp: number): boolean => cp >= S_BASE && cp < S_BASE + S_COUNT;
export const isConjoiningJamoCode = (cp: number): boolean => cp >= 0x1100 && cp <= 0x11ff;
export const isCompatibilityJamoCode = (cp: number): boolean => cp >= 0x3130 && cp <= 0x318f;

/** True when the text is exactly one precomposed syllable block (U+AC00-U+D7A3). */
export function isHangulSyllable(text: string): boolean {
  const cp = typeof text === 'string' ? singleCodePoint(text) : undefined;
  return cp !== undefined && isHangulSyllableCode(cp);
}

/** True when the text is exactly one conjoining jamo (U+1100-U+11FF). */
export function isConjoiningJamo(text: string): boolean {
  const cp = typeof text === 'string' ? singleCodePoint(text) : undefined;
  return cp !== undefined && isConjoiningJamoCode(cp);
}

/** True when the text is exactly one compatibility jamo (U+3130-U+318F). */
export function isCompatibilityJamo(text: string): boolean {
  const cp = typeof text === 'string' ? singleCodePoint(text) : undefined;
  return cp !== undefined && isCompatibilityJamoCode(cp);
}

/** Positions of a syllable's letters: lead 0-18, vowel 0-20, tail 0-27 where 0 means no final consonant. */
export interface SyllableParts {
  readonly lead: number;
  readonly vowel: number;
  readonly tail: number;
}

/** Splits one syllable block into letter indices with the Unicode algorithm; undefined for anything else. */
export function decomposeSyllable(syllable: string): SyllableParts | undefined {
  const cp = typeof syllable === 'string' ? singleCodePoint(syllable) : undefined;
  if (cp === undefined || !isHangulSyllableCode(cp)) return undefined;
  const index = cp - S_BASE;
  return { lead: Math.floor(index / N_COUNT), vowel: Math.floor((index % N_COUNT) / T_COUNT), tail: index % T_COUNT };
}

/** Builds one syllable block from letter indices; undefined when an index is out of range. */
export function composeSyllable(lead: number, vowel: number, tail = 0): string | undefined {
  if (!isIndex(lead, L_COUNT) || !isIndex(vowel, V_COUNT) || !isIndex(tail, T_COUNT)) return undefined;
  return String.fromCodePoint(S_BASE + (lead * V_COUNT + vowel) * T_COUNT + tail);
}

export type JamoForm = 'conjoining' | 'compatibility';

const leadChar = (index: number, form: JamoForm): string =>
  String.fromCodePoint(form === 'conjoining' ? L_BASE + index : COMPAT_LEAD[index]!);
const vowelChar = (index: number, form: JamoForm): string =>
  String.fromCodePoint(form === 'conjoining' ? V_BASE + index : COMPAT_VOWEL_BASE + index);
const tailChar = (index: number, form: JamoForm): string =>
  String.fromCodePoint(form === 'conjoining' ? T_BASE + index : COMPAT_TAIL[index - 1]!);

/**
 * The letters of one syllable block, as conjoining jamo (what NFD gives) or compatibility jamo (what a chart
 * shows). Compound vowels and tail clusters stay single letters (ㅘ, ㄺ). Undefined when not a syllable.
 */
export function syllableToJamo(syllable: string, form: JamoForm = 'compatibility'): string | undefined {
  const parts = decomposeSyllable(syllable);
  if (parts === undefined) return undefined;
  return leadChar(parts.lead, form) + vowelChar(parts.vowel, form) + (parts.tail > 0 ? tailChar(parts.tail, form) : '');
}

/** Replaces every syllable block of a text by its letters; other characters are kept. */
export function decomposeText(text: string, form: JamoForm = 'compatibility'): string {
  if (typeof text !== 'string') return '';
  return Array.from(text, (char) => syllableToJamo(char, form) ?? char).join('');
}

/** Compatibility form of one modern conjoining jamo; any other code point is returned unchanged. */
function foldCodePoint(cp: number): number {
  if (cp >= L_BASE && cp < L_BASE + L_COUNT) return COMPAT_LEAD[cp - L_BASE]!;
  if (cp >= V_BASE && cp < V_BASE + V_COUNT) return COMPAT_VOWEL_BASE + (cp - V_BASE);
  if (cp > T_BASE && cp < T_BASE + T_COUNT) return COMPAT_TAIL[cp - T_BASE - 1]!;
  return cp;
}

/** Maps every modern conjoining jamo to its compatibility jamo; syllables and all other text are kept. */
export function toCompatibilityJamo(text: string): string {
  if (typeof text !== 'string') return '';
  return Array.from(text, (char) => String.fromCodePoint(foldCodePoint(char.codePointAt(0)!))).join('');
}

/**
 * The conjoining jamo for one compatibility jamo in a role. A consonant has a lead form and a tail form
 * (ㄱ is U+1100 as a lead and U+11A8 as a tail); a vowel has one form and ignores the role.
 * Undefined when the letter has no such form (ㄸ cannot be a tail, ㄳ cannot be a lead).
 */
export function toConjoiningJamo(letter: string, role: 'lead' | 'tail' = 'lead'): string | undefined {
  const cp = typeof letter === 'string' ? singleCodePoint(letter) : undefined;
  if (cp === undefined) return undefined;
  if (cp >= COMPAT_VOWEL_BASE && cp < COMPAT_VOWEL_BASE + V_COUNT) return String.fromCodePoint(V_BASE + (cp - COMPAT_VOWEL_BASE));
  const index = role === 'lead' ? COMPAT_LEAD_INDEX.get(cp) : COMPAT_TAIL_INDEX.get(cp);
  if (index === undefined) return undefined;
  return String.fromCodePoint((role === 'lead' ? L_BASE : T_BASE) + index);
}

// ---------------------------------------------------------------------------------------------------------------------
// Composition of jamo sequences

type Kind = 'open' | 'lead' | 'vowel' | 'tail' | 'consonant' | 'other';
interface Item {
  readonly kind: Kind;
  readonly raw: string;
  readonly cp: number;
  readonly lead?: number;
  readonly vowel?: number;
  readonly tail?: number;
}

function classify(char: string): Item {
  const cp = char.codePointAt(0)!;
  const other: Item = { kind: 'other', raw: char, cp };
  if (isHangulSyllableCode(cp)) {
    const parts = decomposeSyllable(char)!;
    // A syllable that already has a final consonant is closed: nothing attaches to it.
    return parts.tail === 0 ? { kind: 'open', raw: char, cp, lead: parts.lead, vowel: parts.vowel } : other;
  }
  if (cp >= L_BASE && cp < L_BASE + L_COUNT) return { kind: 'lead', raw: char, cp, lead: cp - L_BASE };
  if (cp >= V_BASE && cp < V_BASE + V_COUNT) return { kind: 'vowel', raw: char, cp, vowel: cp - V_BASE };
  if (cp > T_BASE && cp < T_BASE + T_COUNT) return { kind: 'tail', raw: char, cp, tail: cp - T_BASE };
  if (cp >= COMPAT_VOWEL_BASE && cp < COMPAT_VOWEL_BASE + V_COUNT) return { kind: 'vowel', raw: char, cp, vowel: cp - COMPAT_VOWEL_BASE };
  const lead = COMPAT_LEAD_INDEX.get(cp);
  const tail = COMPAT_TAIL_INDEX.get(cp);
  if (lead !== undefined || tail !== undefined) {
    return { kind: 'consonant', raw: char, cp, ...(lead !== undefined ? { lead } : {}), ...(tail !== undefined ? { tail } : {}) };
  }
  return other;
}

const isModernConjoining = (cp: number): boolean =>
  (cp >= L_BASE && cp < L_BASE + L_COUNT) || (cp >= V_BASE && cp < V_BASE + V_COUNT) || (cp > T_BASE && cp < T_BASE + T_COUNT);
const isJamoBlockCode = (cp: number): boolean =>
  isConjoiningJamoCode(cp) || (cp >= 0xa960 && cp <= 0xa97f) || (cp >= 0xd7b0 && cp <= 0xd7ff);

/** Marks every character of a run of conjoining jamo that contains an archaic jamo: such runs are not touched. */
function archaicRuns(chars: readonly string[]): boolean[] {
  const opaque = new Array<boolean>(chars.length).fill(false);
  for (let start = 0; start < chars.length;) {
    if (!isJamoBlockCode(chars[start]!.codePointAt(0)!)) { start += 1; continue; }
    let end = start;
    while (end < chars.length && isJamoBlockCode(chars[end]!.codePointAt(0)!)) end += 1;
    if (chars.slice(start, end).some((char) => !isModernConjoining(char.codePointAt(0)!))) opaque.fill(true, start, end);
    start = end;
  }
  return opaque;
}

/** One left-to-right pass: composes syllables, then folds every jamo left over to its compatibility form. */
function composePass(text: string): string {
  const chars = Array.from(text);
  const opaque = archaicRuns(chars);
  const items = chars.map((char, index) => (opaque[index] ? ({ kind: 'other', raw: char, cp: char.codePointAt(0)! } as Item) : classify(char)));
  let out = '';
  for (let i = 0; i < items.length;) {
    const first = items[i]!;
    const startsSyllable = first.kind === 'open'
      || ((first.kind === 'lead' || (first.kind === 'consonant' && first.lead !== undefined)) && items[i + 1]?.kind === 'vowel');
    if (!startsSyllable) {
      out += first.kind === 'lead' || first.kind === 'vowel' || first.kind === 'tail' ? String.fromCodePoint(foldCodePoint(first.cp)) : first.raw;
      i += 1;
      continue;
    }
    const lead = first.lead!;
    let vowel: number;
    let next: number;
    if (first.kind === 'open') { vowel = first.vowel!; next = i + 1; } else { vowel = items[i + 1]!.vowel!; next = i + 2; }
    // A second vowel letter after the first makes a compound vowel (ㅗ + ㅏ = ㅘ).
    const second = items[next];
    const compound = second?.kind === 'vowel' ? COMPOUND_VOWELS.get(`${vowel},${second.vowel}`) : undefined;
    if (compound !== undefined) { vowel = compound; next += 1; }

    let tail = 0;
    const t1 = items[next];
    if (t1?.kind === 'tail') {
      tail = t1.tail!;
      next += 1;
    } else if (t1?.kind === 'consonant' && t1.tail !== undefined) {
      const t2 = items[next + 1];
      // A consonant followed by a vowel starts the next syllable instead of closing this one.
      if (!(t1.lead !== undefined && t2?.kind === 'vowel')) {
        const cluster = t2?.kind === 'consonant' && t2.tail !== undefined && items[next + 2]?.kind !== 'vowel'
          ? TAIL_CLUSTERS.get(`${t1.cp},${t2.cp}`) : undefined;
        if (cluster !== undefined) { tail = COMPAT_TAIL_INDEX.get(cluster)!; next += 2; } else { tail = t1.tail; next += 1; }
      }
    }
    out += composeSyllable(lead, vowel, tail)!;
    i = next;
  }
  return out;
}

/**
 * Composes valid jamo sequences into syllable blocks and leaves everything else alone, so it never changes
 * text that is already a sequence of syllables. Handles conjoining and compatibility jamo, mixed, and:
 * - compound vowels (ㅗㅏ -> ㅘ) and tail clusters (ㄹㄱ -> ㄺ) from stand-alone letters;
 * - a consonant before a vowel starts the next syllable (ㅎㅏㄴㅏ -> 하나, not 한ㅏ);
 * - a syllable without a final consonant takes a following consonant (하 + ㄴ -> 한).
 * Stand-alone modern conjoining jamo that compose with nothing are returned in compatibility form, so a lone
 * letter has one canonical spelling. Idempotent. Archaic jamo and non-Hangul text are untouched.
 */
export function composeJamo(text: string): string {
  if (typeof text !== 'string') return '';
  let current = text;
  // Folding a left-over conjoining jamo can expose a new composition, so repeat until nothing changes.
  for (let round = 0; round < 8; round += 1) {
    const next = composePass(current);
    if (next === current) return next;
    current = next;
  }
  return current;
}

/** Hangul runs (conjoining jamo, compatibility jamo, jamo extensions and syllables) of a text, for callers that must not touch them. */
export const HANGUL_RUN = /([ᄀ-ᇿ㄰-㆏ꥠ-꥿가-퟿]+)/u;
