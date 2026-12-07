/**
 * Independent pronouncer for the sound changes taught in H5, used only to check authored readings.
 * Works on a Hangul word (a run of syllable blocks) and applies, left to right:
 * - liaison: a single final before a block that starts with the silent ㅇ moves over and keeps its own letter;
 *   a final ㅇ (ng) never moves;
 * - final ㅎ before ㅇ is silent; the ㄴ of ㄶ moves and its ㅎ is silent;
 * - the -ㅂ니다 chunk: a final ㅂ before 니 at the end of a word that ends in 니다 is read as ㅁ.
 * Anything else (tensification, aspiration, other double finals) is NOT modelled: the words of H5 do not need it.
 */
const BASE = 0xac00;
const TAIL_COUNT = 28;
const VOWEL_COUNT = 21;
const LEAD_IEUNG = 11;
const LEAD_NIEUN = 2;
const TAIL_IEUNG = 21;
const TAIL_HIEUH = 27;
const TAIL_NIEUN_HIEUH = 6;
const TAIL_PIEUP = 17;
const TAIL_MIEUM = 16;
/** Final -> the lead consonant it becomes when it moves to the next block (0 = cannot move). */
const MOVES_TO: Readonly<Record<number, number>> = {
  1: 0, 2: 1, 4: 2, 7: 3, 8: 5, 16: 6, 17: 7, 19: 9, 20: 10, 22: 12, 23: 14, 24: 15, 25: 16, 26: 17,
};

interface Block { lead: number; vowel: number; tail: number }
const split = (char: string): Block => {
  const code = char.charCodeAt(0) - BASE;
  return { lead: Math.floor(code / (VOWEL_COUNT * TAIL_COUNT)), vowel: Math.floor((code % (VOWEL_COUNT * TAIL_COUNT)) / TAIL_COUNT), tail: code % TAIL_COUNT };
};
const join = ({ lead, vowel, tail }: Block): string => String.fromCharCode(BASE + (lead * VOWEL_COUNT + vowel) * TAIL_COUNT + tail);

/** Reading of one word of syllable blocks. */
export function pronounceWord(word: string): string {
  const blocks = [...word].map(split);
  for (let index = 0; index + 1 < blocks.length; index += 1) {
    const here = blocks[index]!;
    const next = blocks[index + 1]!;
    if (next.lead === LEAD_IEUNG) {
      if (here.tail === TAIL_HIEUH) here.tail = 0;
      else if (here.tail === TAIL_NIEUN_HIEUH) { here.tail = 0; next.lead = LEAD_NIEUN; }
      else if (here.tail !== 0 && here.tail !== TAIL_IEUNG && MOVES_TO[here.tail] !== undefined) { next.lead = MOVES_TO[here.tail]!; here.tail = 0; }
    } else if (here.tail === TAIL_PIEUP && next.lead === LEAD_NIEUN && index + 2 === blocks.length - 1 && join(blocks[index + 2]!) === '다') {
      here.tail = TAIL_MIEUM;
    }
  }
  return blocks.map(join).join('');
}

/** Reading of a text: every run of syllable blocks is pronounced on its own, other characters are kept. */
export const pronounce = (text: string): string => text.replace(/[가-힣]+/gu, pronounceWord);

