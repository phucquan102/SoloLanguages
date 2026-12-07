// Pairs written with escapes where the spelling (conjoining vs compatibility vs precomposed) is the point.
export const equivalent = [
  ['한', '한'], // conjoining jamo equal the precomposed syllable
  ['ㅎㅏㄴ', '한'], // compatibility jamo as typed
  ['ㅎㅏㄴㄱㅜㄱㅇㅓ', '한국어'],
  ['ㄷㅏㄹㄱ', '닭'], // stand-alone letters make the tail cluster ㄺ
  ['한 국 어', '한국어'], // spacing (띄어쓰기) is ignored by default
  ['감사 합니다', '감사합니다'],
  ['감사합니다.', '감사합니다'],
  ['감사합니다!', '감사합니다'],
  ['ᄀ', 'ㄱ'], // a lone letter has one canonical spelling
  ['ﾡ', 'ㄱ'], // halfwidth letter
  ['ＨＥＬＬＯ', 'hello'],
  ['한​국어', '한국어'],
] as const;

export const nonEquivalent = [
  ['감사합니다', '고맙습니다'],
  ['한', '안'],
  ['각', '가'],
  ['ㅏ', 'ㅓ'],
  ['ㄱ', 'ㅋ'],
  ['', '한'],
  ['​', '한'],
  ['ㅤ', '한'],
] as const;
