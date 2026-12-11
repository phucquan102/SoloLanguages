import { topik3VocabManifest } from './content/manifest/topik3.ts';
import {topik2VocabManifest} from './content/manifest/topik2.ts';
import { decomposeSyllable } from './hangul.ts';
import { hangulVocabManifest } from './content/manifest/hangul.ts';
import { topik1VocabManifest } from './content/manifest/topik1.ts';

/** Course notation, not a phonetic alphabet or a replacement for Korean audio.
 * Sound changes follow the authored pronunciation field plus the explicit course overrides below.
 * https://www.korean.go.kr/front/page/pageView.do?page_id=P000102
 * https://www.korean.go.kr/front_eng/roman/roman_01.do
 * RR alone cannot recover tense consonants, so it is never transliterated by string substitution.
 */
export const VIETNAMESE_READING_GUIDE = 'Đọc không thêm thanh điệu Việt. Dấu nối tách âm tiết; i trước nguyên âm đọc lướt. ô/ơ, u/ư là các âm khác nhau. k, t, p, ch: âm thường, nhẹ; k(h), th, p(h), ch(h): bật hơi (p(h) không đọc thành f). kk, tt, pp, ss, chch: âm căng, ngắn, không đọc thành hai âm. r vỗ đầu lưỡi nhẹ, không rung như r ở một số giọng Việt; l cuối âm tiết chạm đầu lưỡi. s trước i có âm gần “sh”. Phụ âm cuối k/t/p khép lại, không bật ra. Đây chỉ là gợi đọc gần âm; hãy ưu tiên nghe tiếng Hàn.';

const LEAD = ['k', 'kk', 'n', 't', 'tt', 'r', 'm', 'p', 'pp', 's', 'ss', '', 'ch', 'chch', 'ch(h)', 'k(h)', 'th', 'p(h)', 'h'] as const;
const VOWEL = ['a', 'e', 'ia', 'ie', 'ơ', 'ê', 'iơ', 'iê', 'ô', 'oa', 'oe', 'uê', 'iô', 'u', 'uơ', 'uê', 'ui', 'iu', 'ư', 'ưi', 'i'] as const;
const TAIL = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'] as const;

/** Input must already be a pronunciation in Hangul, not arbitrary Korean spelling. */
export function vietnameseReadingOfPronunciation(reading: string): string | undefined {
  if (!/^[가-힣]+(?:[ ,|]+[가-힣]+)*$/u.test(reading)) return undefined;
  return reading.split(/(\s+|[,|])/u).map((word) => {
    if (!/^[가-힣]+$/u.test(word)) return word;
    let previousTail = 0;
    return [...word].map((char) => {
      const p = decomposeSyllable(char)!;
      const lead = p.lead === 5 && previousTail === 8 ? 'l' : LEAD[p.lead]!;
      previousTail = p.tail;
      return lead + VOWEL[p.vowel]! + TAIL[p.tail]!;
    }).join('-');
  }).join('');
}

/** Fixed readings for course words whose manifest currently lacks a sound-change reading.
 * Kept explicit: a general spelling-to-pronunciation algorithm would overapply lexical rules.
 */
const READINGS: Readonly<Record<string, string>> = {
  '여덟': '여덜', '동료': '동뇨', '음료': '음뇨', '잡지': '잡찌',
  '목요일': '모교일', '일요일': '이료일', '월요일': '워료일',
  '금요일': '그묘일', '기념일': '기녀밀', '일정': '일쩡', '학교': '학꾜', '식당': '식땅', '약국': '약꾹',
  '편의점': '펴니점', '박물관': '방물관', '입구': '입꾸', '맞은편': '마즌편',
  '먹다': '먹따', '읽다': '익따', '입다': '입따', '단어': '다너',
  '백화점': '배콰점', '옷가게': '옫까게', '목도리': '목또리',
  '복숭아': '복쑹아', '색연필': '생년필',
  '상품권': '상품꿘', '거스름돈': '거스름똔',
  '할인': '하린', '비빔밥': '비빔빱', '국수': '국쑤', '떡볶이': '떡뽀끼',
  '닭고기': '닥꼬기', '맛있다': '마싣따', '맛없다': '마덥따',
  '맵다': '맵따', '접시': '접씨', '숟가락': '숟까락', '젓가락': '젇까락',
  '앞접시': '압쩝씨', '직원': '지권',
};
const rows = [...hangulVocabManifest, ...topik1VocabManifest,...topik2VocabManifest,...topik3VocabManifest];
const known = new Map(rows.map((row) => [row.hangul, READINGS[row.hangul] ?? row.pronunciation ?? row.hangul]));

/** Curated words or an authored `[pronounced Hangul] RR` transcription. Unknown sentences stay unsupported. */
export function vietnameseReading(text: string): string | undefined {
  const bracket = /^\[([가-힣 ,|]+)\](?:\s+[a-zA-Z '\-]+)?$/u.exec(text.trim());
  const reading = bracket?.[1] ?? known.get(text.trim());
  return reading === undefined ? undefined : vietnameseReadingOfPronunciation(reading);
}

/** Only authored vocabulary RR and isolated open syllables; no RR-to-Hangul guessing. */
const rrReadings = new Map<string,string>();
for (const row of rows) {
  const reading=known.get(row.hangul)!;
  rrReadings.set(row.romanization,reading);
  // Keep authored references from older packs readable when the reference RR is corrected.
  const legacy=row.id.replace(/^ko:vocab:/u,'');
  if (/^[a-z]+$/u.test(legacy) && !rrReadings.has(legacy)) rrReadings.set(legacy,reading);
}
const RR_LEAD = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const RR_VOWEL = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
for (let l = 0; l < 19; l++) for (let v = 0; v < 21; v++) {
  const rr = RR_LEAD[l]! + RR_VOWEL[v]!;
  if (!rrReadings.has(rr)) rrReadings.set(rr, String.fromCodePoint(0xac00 + (l * 21 + v) * 28));
}
export function readingForRomanization(rr: string): string | undefined {
  const reading = rrReadings.get(rr);
  return reading === undefined ? undefined : vietnameseReadingOfPronunciation(reading);
}
