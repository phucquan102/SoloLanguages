// Letters that Vietnamese uses and Korean (Hangul, digits, Latin romanization) does not: Vietnamese-only vowels,
// đ, tilde and dotted forms. Plain a/e/i/o/u alone cannot tell a romanization from Vietnamese.
const VIETNAMESE_ONLY = /[đĐăĂâÂêÊôÔơƠưƯãÃĩĨũŨõÕẠ-ỹ]/u;

/** Module-local heuristic: does this string look like Vietnamese rather than Korean, a romanization, or digits? */
export const isNativeText = (text: string): boolean => VIETNAMESE_ONLY.test(text.normalize('NFC'));
