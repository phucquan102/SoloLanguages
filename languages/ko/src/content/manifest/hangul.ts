/**
 * Frozen vocab manifest for the Korean `topik` course, Hangul foundation stage (units H1 to H5).
 *
 * Self-authored selection and Vietnamese glosses; AI draft, unreviewed. Each id belongs to exactly one unit and
 * is only reviewed (never redefined) by later units. Ids are `ko:vocab:<rr-slug>`; a homophone added later gets a
 * meaning suffix on the NEW word (ko:vocab:bae-pear), never a rename of an existing id.
 *
 * `romanization` is the Revised Romanization (RR) of the whole word as written by the author, with the sound
 * changes RR itself applies. `pronunciation` (standard reading in Hangul) is present only when it differs from the
 * spelling. None of the H1 to H3 words has a sound change; the H5 words (liaison, silent ㅎ, the -ㅂ니다 chunk) carry the reading in `pronunciation` and their RR follows that reading (RR itself applies liaison and nasalisation). The H4 words with a final consonant (batchim) are written
 * with the end-of-syllable sound that RR itself uses (옷 ot, 꽃 kkot), and 없다 and 많다 also carry the reading with the
 * sound changes that are taught later. `origin` is a planning label (sino / native / loan / mixed):
 * author inference, [Inference], to be confirmed by a native reviewer. `hanViet` is deliberately absent for every
 * Sino-Korean word until a reviewer confirms it (plan rule D10).
 * This is authoring data, independent of the pack and its provenance records.
 */

export type HangulVocabPos = 'noun' | 'pronoun' | 'verb' | 'adjective' | 'adverb' | 'particle' | 'phrase';
export type HangulVocabOrigin = 'sino' | 'native' | 'loan' | 'mixed';

/** Plain local row shape; deliberately independent of `@solo/content-schema`. */
export interface HangulVocabRow {
  readonly id: string;
  readonly hangul: string;
  /** RR of the whole word. */
  readonly romanization: string;
  /** Standard reading in Hangul, only when it differs from `hangul`. */
  readonly pronunciation?: string;
  readonly pos: HangulVocabPos;
  readonly gloss: { readonly vi: string };
  readonly origin: HangulVocabOrigin;
  readonly hanViet?: string;
  readonly unitId: string;
  readonly lessonSlug: string;
  readonly note?: string;
}

const H1 = 'ko:unit:h1';
const H2 = 'ko:unit:h2';
const H3 = 'ko:unit:h3';
const H4 = 'ko:unit:h4';
const H5 = 'ko:unit:h5';

export const hangulVocabManifest: readonly HangulVocabRow[] = [
  // ---------------------------------------------------------------- H1 · D2 · h1-vowels-y
  { id: 'ko:vocab:yeou', hangul: '여우', romanization: 'yeou', pos: 'noun', gloss: { vi: 'con cáo' }, origin: 'native', unitId: H1, lessonSlug: 'h1-vowels-y' },
  { id: 'ko:vocab:uyu', hangul: '우유', romanization: 'uyu', pos: 'noun', gloss: { vi: 'sữa' }, origin: 'sino', unitId: H1, lessonSlug: 'h1-vowels-y' },
  // ---------------------------------------------------------------- H1 · D2 · h1-vowel-pairs
  { id: 'ko:vocab:ai', hangul: '아이', romanization: 'ai', pos: 'noun', gloss: { vi: 'đứa trẻ, trẻ con' }, origin: 'native', unitId: H1, lessonSlug: 'h1-vowel-pairs' },
  { id: 'ko:vocab:oi', hangul: '오이', romanization: 'oi', pos: 'noun', gloss: { vi: 'dưa chuột' }, origin: 'native', unitId: H1, lessonSlug: 'h1-vowel-pairs' },
  { id: 'ko:vocab:iyu', hangul: '이유', romanization: 'iyu', pos: 'noun', gloss: { vi: 'lý do' }, origin: 'sino', unitId: H1, lessonSlug: 'h1-vowel-pairs' },
  // ---------------------------------------------------------------- H1 · D3 · h1-consonants-nasal
  { id: 'ko:vocab:namu', hangul: '나무', romanization: 'namu', pos: 'noun', gloss: { vi: 'cây, gỗ' }, origin: 'native', unitId: H1, lessonSlug: 'h1-consonants-nasal' },
  { id: 'ko:vocab:eomeoni', hangul: '어머니', romanization: 'eomeoni', pos: 'noun', gloss: { vi: 'mẹ' }, origin: 'native', unitId: H1, lessonSlug: 'h1-consonants-nasal' },
  // ---------------------------------------------------------------- H1 · D3 · h1-consonants-plain
  { id: 'ko:vocab:abeoji', hangul: '아버지', romanization: 'abeoji', pos: 'noun', gloss: { vi: 'bố, cha' }, origin: 'native', unitId: H1, lessonSlug: 'h1-consonants-plain' },
  { id: 'ko:vocab:bada', hangul: '바다', romanization: 'bada', pos: 'noun', gloss: { vi: 'biển' }, origin: 'native', unitId: H1, lessonSlug: 'h1-consonants-plain' },
  { id: 'ko:vocab:moja', hangul: '모자', romanization: 'moja', pos: 'noun', gloss: { vi: 'mũ' }, origin: 'sino', unitId: H1, lessonSlug: 'h1-consonants-plain' },
  { id: 'ko:vocab:gogi', hangul: '고기', romanization: 'gogi', pos: 'noun', gloss: { vi: 'thịt' }, origin: 'native', unitId: H1, lessonSlug: 'h1-consonants-plain' },
  { id: 'ko:vocab:jido', hangul: '지도', romanization: 'jido', pos: 'noun', gloss: { vi: 'bản đồ' }, origin: 'sino', unitId: H1, lessonSlug: 'h1-consonants-plain' },
  { id: 'ko:vocab:sori', hangul: '소리', romanization: 'sori', pos: 'noun', gloss: { vi: 'âm thanh, tiếng' }, origin: 'native', unitId: H1, lessonSlug: 'h1-consonants-plain' },
  // ---------------------------------------------------------------- H2 · D4 · h2-cv-reading
  { id: 'ko:vocab:gasu', hangul: '가수', romanization: 'gasu', pos: 'noun', gloss: { vi: 'ca sĩ' }, origin: 'sino', unitId: H2, lessonSlug: 'h2-cv-reading' },
  { id: 'ko:vocab:dubu', hangul: '두부', romanization: 'dubu', pos: 'noun', gloss: { vi: 'đậu phụ' }, origin: 'sino', unitId: H2, lessonSlug: 'h2-cv-reading' },
  { id: 'ko:vocab:binu', hangul: '비누', romanization: 'binu', pos: 'noun', gloss: { vi: 'xà phòng' }, origin: 'native', unitId: H2, lessonSlug: 'h2-cv-reading' },
  // ---------------------------------------------------------------- H2 · D4 · h2-first-words
  { id: 'ko:vocab:hosu', hangul: '호수', romanization: 'hosu', pos: 'noun', gloss: { vi: 'hồ' }, origin: 'sino', unitId: H2, lessonSlug: 'h2-first-words' },
  { id: 'ko:vocab:radio', hangul: '라디오', romanization: 'radio', pos: 'noun', gloss: { vi: 'đài radio' }, origin: 'loan', unitId: H2, lessonSlug: 'h2-first-words' },
  { id: 'ko:vocab:dari', hangul: '다리', romanization: 'dari', pos: 'noun', gloss: { vi: 'chân, cây cầu' }, origin: 'native', unitId: H2, lessonSlug: 'h2-first-words',
    note: 'Một chữ, hai nghĩa: chân và cây cầu. Ngữ cảnh cho biết nghĩa nào.' },
  // ---------------------------------------------------------------- H2 · D5 · h2-aspirated
  { id: 'ko:vocab:keopi', hangul: '커피', romanization: 'keopi', pos: 'noun', gloss: { vi: 'cà phê' }, origin: 'loan', unitId: H2, lessonSlug: 'h2-aspirated' },
  { id: 'ko:vocab:ko', hangul: '코', romanization: 'ko', pos: 'noun', gloss: { vi: 'mũi' }, origin: 'native', unitId: H2, lessonSlug: 'h2-aspirated' },
  { id: 'ko:vocab:podo', hangul: '포도', romanization: 'podo', pos: 'noun', gloss: { vi: 'nho' }, origin: 'sino', unitId: H2, lessonSlug: 'h2-aspirated' },
  { id: 'ko:vocab:cha-tea', hangul: '차', romanization: 'cha', pos: 'noun', gloss: { vi: 'trà' }, origin: 'sino', unitId: H2, lessonSlug: 'h2-aspirated',
    note: 'Cùng chữ 차 còn có nghĩa khác (xe), như trong 기차. Nghĩa “trà” là nghĩa của bài này.' },
  // ---------------------------------------------------------------- H2 · D5 · h2-triplets
  { id: 'ko:vocab:tomato', hangul: '토마토', romanization: 'tomato', pos: 'noun', gloss: { vi: 'cà chua' }, origin: 'loan', unitId: H2, lessonSlug: 'h2-triplets' },
  { id: 'ko:vocab:gicha', hangul: '기차', romanization: 'gicha', pos: 'noun', gloss: { vi: 'tàu hỏa' }, origin: 'sino', unitId: H2, lessonSlug: 'h2-triplets' },
  { id: 'ko:vocab:pyo', hangul: '표', romanization: 'pyo', pos: 'noun', gloss: { vi: 'vé' }, origin: 'sino', unitId: H2, lessonSlug: 'h2-triplets' },
  // ---------------------------------------------------------------- H2 · D6 · h2-words
  { id: 'ko:vocab:appa', hangul: '아빠', romanization: 'appa', pos: 'noun', gloss: { vi: 'bố, ba (cách gọi thân mật)' }, origin: 'native', unitId: H2, lessonSlug: 'h2-words' },
  { id: 'ko:vocab:oppa', hangul: '오빠', romanization: 'oppa', pos: 'noun', gloss: { vi: 'anh trai (em gái gọi)' }, origin: 'native', unitId: H2, lessonSlug: 'h2-words' },
  { id: 'ko:vocab:tokki', hangul: '토끼', romanization: 'tokki', pos: 'noun', gloss: { vi: 'thỏ' }, origin: 'native', unitId: H2, lessonSlug: 'h2-words' },
  { id: 'ko:vocab:ajeossi', hangul: '아저씨', romanization: 'ajeossi', pos: 'noun', gloss: { vi: 'chú, bác (đàn ông)' }, origin: 'native', unitId: H2, lessonSlug: 'h2-words' },
  { id: 'ko:vocab:kkori', hangul: '꼬리', romanization: 'kkori', pos: 'noun', gloss: { vi: 'đuôi' }, origin: 'native', unitId: H2, lessonSlug: 'h2-words' },
  { id: 'ko:vocab:kkachi', hangul: '까치', romanization: 'kkachi', pos: 'noun', gloss: { vi: 'chim ác là' }, origin: 'native', unitId: H2, lessonSlug: 'h2-words' },
  // ---------------------------------------------------------------- H3 · D7 · h3-ae-e
  { id: 'ko:vocab:gae', hangul: '개', romanization: 'gae', pos: 'noun', gloss: { vi: 'chó' }, origin: 'native', unitId: H3, lessonSlug: 'h3-ae-e',
    note: 'Cùng chữ 개 còn là đơn vị đếm (con, cái) trong tiếng Hàn. Nghĩa “chó” là nghĩa của bài này.' },
  { id: 'ko:vocab:norae', hangul: '노래', romanization: 'norae', pos: 'noun', gloss: { vi: 'bài hát' }, origin: 'native', unitId: H3, lessonSlug: 'h3-ae-e' },
  { id: 'ko:vocab:sigye', hangul: '시계', romanization: 'sigye', pos: 'noun', gloss: { vi: 'đồng hồ' }, origin: 'sino', unitId: H3, lessonSlug: 'h3-ae-e',
    note: 'Nhiều người đọc 계 gần như 게; chính tả vẫn là 시계.' },
  { id: 'ko:vocab:segye', hangul: '세계', romanization: 'segye', pos: 'noun', gloss: { vi: 'thế giới' }, origin: 'sino', unitId: H3, lessonSlug: 'h3-ae-e',
    note: 'Nhiều người đọc 계 gần như 게; chính tả vẫn là 세계.' },
  // ---------------------------------------------------------------- H3 · D7 · h3-w-vowels
  { id: 'ko:vocab:sagwa', hangul: '사과', romanization: 'sagwa', pos: 'noun', gloss: { vi: 'táo' }, origin: 'sino', unitId: H3, lessonSlug: 'h3-w-vowels',
    note: 'Cùng chữ 사과 còn có nghĩa “lời xin lỗi”. Nghĩa “táo” là nghĩa của bài này.' },
  { id: 'ko:vocab:gwaja', hangul: '과자', romanization: 'gwaja', pos: 'noun', gloss: { vi: 'bánh kẹo, đồ ăn vặt' }, origin: 'sino', unitId: H3, lessonSlug: 'h3-w-vowels' },
  { id: 'ko:vocab:mwo', hangul: '뭐', romanization: 'mwo', pos: 'pronoun', gloss: { vi: 'cái gì' }, origin: 'native', unitId: H3, lessonSlug: 'h3-w-vowels' },
  { id: 'ko:vocab:wae', hangul: '왜', romanization: 'wae', pos: 'adverb', gloss: { vi: 'tại sao' }, origin: 'native', unitId: H3, lessonSlug: 'h3-w-vowels' },
  // ---------------------------------------------------------------- H3 · D8 · h3-ui
  { id: 'ko:vocab:uija', hangul: '의자', romanization: 'uija', pos: 'noun', gloss: { vi: 'ghế' }, origin: 'sino', unitId: H3, lessonSlug: 'h3-ui' },
  { id: 'ko:vocab:uisa', hangul: '의사', romanization: 'uisa', pos: 'noun', gloss: { vi: 'bác sĩ' }, origin: 'sino', unitId: H3, lessonSlug: 'h3-ui' },
  // ---------------------------------------------------------------- H3 · D8 · h3-words
  { id: 'ko:vocab:hoesa', hangul: '회사', romanization: 'hoesa', pos: 'noun', gloss: { vi: 'công ty' }, origin: 'sino', unitId: H3, lessonSlug: 'h3-words' },
  { id: 'ko:vocab:dwaeji', hangul: '돼지', romanization: 'dwaeji', pos: 'noun', gloss: { vi: 'lợn, heo' }, origin: 'native', unitId: H3, lessonSlug: 'h3-words' },
  { id: 'ko:vocab:gawi', hangul: '가위', romanization: 'gawi', pos: 'noun', gloss: { vi: 'cái kéo' }, origin: 'native', unitId: H3, lessonSlug: 'h3-words' },
  { id: 'ko:vocab:gwi', hangul: '귀', romanization: 'gwi', pos: 'noun', gloss: { vi: 'tai' }, origin: 'native', unitId: H3, lessonSlug: 'h3-words' },
  { id: 'ko:vocab:wi', hangul: '위', romanization: 'wi', pos: 'noun', gloss: { vi: 'phía trên, trên' }, origin: 'native', unitId: H3, lessonSlug: 'h3-words',
    note: 'Cùng chữ 위 còn có nghĩa “dạ dày”. Nghĩa “phía trên” là nghĩa của bài này.' },
  // ---------------------------------------------------------------- H4 · D9 · h4-batchim-intro
  { id: 'ko:vocab:san', hangul: '산', romanization: 'san', pos: 'noun', gloss: { vi: 'núi' }, origin: 'sino', unitId: H4, lessonSlug: 'h4-batchim-intro' },
  { id: 'ko:vocab:bang', hangul: '방', romanization: 'bang', pos: 'noun', gloss: { vi: 'phòng' }, origin: 'sino', unitId: H4, lessonSlug: 'h4-batchim-intro' },
  { id: 'ko:vocab:bam', hangul: '밤', romanization: 'bam', pos: 'noun', gloss: { vi: 'đêm' }, origin: 'native', unitId: H4, lessonSlug: 'h4-batchim-intro',
    note: 'Cùng chữ 밤 còn có nghĩa “hạt dẻ”. Nghĩa “đêm” là nghĩa của bài này.' },
  // ---------------------------------------------------------------- H4 · D9 · h4-batchim-stops
  { id: 'ko:vocab:chaek', hangul: '책', romanization: 'chaek', pos: 'noun', gloss: { vi: 'sách' }, origin: 'sino', unitId: H4, lessonSlug: 'h4-batchim-stops' },
  { id: 'ko:vocab:bap', hangul: '밥', romanization: 'bap', pos: 'noun', gloss: { vi: 'cơm, bữa ăn' }, origin: 'native', unitId: H4, lessonSlug: 'h4-batchim-stops' },
  { id: 'ko:vocab:jip', hangul: '집', romanization: 'jip', pos: 'noun', gloss: { vi: 'nhà' }, origin: 'native', unitId: H4, lessonSlug: 'h4-batchim-stops' },
  // ---------------------------------------------------------------- H4 · D10 · h4-batchim-l
  { id: 'ko:vocab:mul', hangul: '물', romanization: 'mul', pos: 'noun', gloss: { vi: 'nước' }, origin: 'native', unitId: H4, lessonSlug: 'h4-batchim-l' },
  { id: 'ko:vocab:mal', hangul: '말', romanization: 'mal', pos: 'noun', gloss: { vi: 'ngựa, lời nói' }, origin: 'native', unitId: H4, lessonSlug: 'h4-batchim-l',
    note: 'Một chữ, hai nghĩa: ngựa và lời nói. Ngữ cảnh cho biết nghĩa nào.' },
  { id: 'ko:vocab:bal', hangul: '발', romanization: 'bal', pos: 'noun', gloss: { vi: 'bàn chân' }, origin: 'native', unitId: H4, lessonSlug: 'h4-batchim-l' },
  // ---------------------------------------------------------------- H4 · D10 · h4-seven-sounds
  { id: 'ko:vocab:ot', hangul: '옷', romanization: 'ot', pronunciation: '옫', pos: 'noun', gloss: { vi: 'quần áo' }, origin: 'native', unitId: H4, lessonSlug: 'h4-seven-sounds' },
  { id: 'ko:vocab:kkot', hangul: '꽃', romanization: 'kkot', pronunciation: '꼳', pos: 'noun', gloss: { vi: 'hoa' }, origin: 'native', unitId: H4, lessonSlug: 'h4-seven-sounds' },
  { id: 'ko:vocab:bak', hangul: '밖', romanization: 'bak', pronunciation: '박', pos: 'noun', gloss: { vi: 'bên ngoài' }, origin: 'native', unitId: H4, lessonSlug: 'h4-seven-sounds' },
  { id: 'ko:vocab:ap', hangul: '앞', romanization: 'ap', pronunciation: '압', pos: 'noun', gloss: { vi: 'phía trước' }, origin: 'native', unitId: H4, lessonSlug: 'h4-seven-sounds' },
  { id: 'ko:vocab:nat', hangul: '낮', romanization: 'nat', pronunciation: '낟', pos: 'noun', gloss: { vi: 'ban ngày' }, origin: 'native', unitId: H4, lessonSlug: 'h4-seven-sounds' },
  { id: 'ko:vocab:bueok', hangul: '부엌', romanization: 'bueok', pronunciation: '부억', pos: 'noun', gloss: { vi: 'nhà bếp' }, origin: 'native', unitId: H4, lessonSlug: 'h4-seven-sounds' },
  // ---------------------------------------------------------------- H4 · D11 · h4-double-batchim (recognition of the double final; dictionary form, not conjugated)
  { id: 'ko:vocab:eopda', hangul: '없다', romanization: 'eopda', pronunciation: '업따', pos: 'adjective', gloss: { vi: 'không có' }, origin: 'native', unitId: H4, lessonSlug: 'h4-double-batchim',
    note: 'Dạng từ điển, chưa chia. Cách đọc [업따] có thêm biến âm sẽ học sau; bây giờ chỉ cần nhận ra chữ.' },
  { id: 'ko:vocab:manta', hangul: '많다', romanization: 'manta', pronunciation: '만타', pos: 'adjective', gloss: { vi: 'nhiều' }, origin: 'native', unitId: H4, lessonSlug: 'h4-double-batchim',
    note: 'Dạng từ điển, chưa chia. Cách đọc [만타] có thêm biến âm sẽ học sau; bây giờ chỉ cần nhận ra chữ.' },
  // ---------------------------------------------------------------- H5 · D12 · h5-liaison (sound changes: RR and `pronunciation` both follow the reading)
  { id: 'ko:vocab:eumak', hangul: '음악', romanization: 'eumak', pronunciation: '으막', pos: 'noun', gloss: { vi: 'âm nhạc' }, origin: 'sino', unitId: H5, lessonSlug: 'h5-liaison' },
  { id: 'ko:vocab:hangugeo', hangul: '한국어', romanization: 'hangugeo', pronunciation: '한구거', pos: 'noun', gloss: { vi: 'tiếng Hàn' }, origin: 'sino', unitId: H5, lessonSlug: 'h5-liaison' },
  { id: 'ko:vocab:goyangi', hangul: '고양이', romanization: 'goyangi', pos: 'noun', gloss: { vi: 'con mèo' }, origin: 'native', unitId: H5, lessonSlug: 'h5-liaison',
    note: 'Patchim ㅇ (ng) không nối sang khối sau, nên cách đọc giữ nguyên như chữ viết.' },
  // ---------------------------------------------------------------- H5 · D12 · h5-h-weak
  { id: 'ko:vocab:joayo', hangul: '좋아요', romanization: 'joayo', pronunciation: '조아요', pos: 'phrase', gloss: { vi: 'tốt, thích, được' }, origin: 'native', unitId: H5, lessonSlug: 'h5-h-weak',
    note: 'Học như một cụm cố định; cách chia của 좋다 sẽ học ở TOPIK 1.' },
  { id: 'ko:vocab:gwaenchanayo', hangul: '괜찮아요', romanization: 'gwaenchanayo', pronunciation: '괜차나요', pos: 'phrase', gloss: { vi: 'không sao, ổn' }, origin: 'native', unitId: H5, lessonSlug: 'h5-h-weak',
    note: 'Học như một cụm cố định; cách chia của 괜찮다 sẽ học ở TOPIK 1.' },
  { id: 'ko:vocab:mani', hangul: '많이', romanization: 'mani', pronunciation: '마니', pos: 'adverb', gloss: { vi: 'nhiều' }, origin: 'native', unitId: H5, lessonSlug: 'h5-h-weak' },
  // ---------------------------------------------------------------- H5 · D13 · h5-nasal-chunks (the -ㅂ니다 chunk, learned inside two fixed phrases)
  { id: 'ko:vocab:gamsahamnida', hangul: '감사합니다', romanization: 'gamsahamnida', pronunciation: '감사함니다', pos: 'phrase', gloss: { vi: 'cảm ơn' }, origin: 'sino', unitId: H5, lessonSlug: 'h5-nasal-chunks',
    note: 'Dạng trang trọng, lịch sự; dùng được với mọi người.' },
  { id: 'ko:vocab:joesonghamnida', hangul: '죄송합니다', romanization: 'joesonghamnida', pronunciation: '죄송함니다', pos: 'phrase', gloss: { vi: 'xin lỗi' }, origin: 'sino', unitId: H5, lessonSlug: 'h5-nasal-chunks',
    note: 'Dạng trang trọng, lịch sự; dùng khi xin lỗi.' },
  // ---------------------------------------------------------------- H5 · D13 · h5-greetings (fixed chunks, spelling as written)
  { id: 'ko:vocab:annyeonghaseyo', hangul: '안녕하세요', romanization: 'annyeonghaseyo', pos: 'phrase', gloss: { vi: 'xin chào' }, origin: 'mixed', unitId: H5, lessonSlug: 'h5-greetings',
    note: 'Lời chào lịch sự, dùng cả khi gặp và khi gọi điện.' },
  { id: 'ko:vocab:annyeonghigaseyo', hangul: '안녕히 가세요', romanization: 'annyeonghigaseyo', pos: 'phrase', gloss: { vi: 'tạm biệt (nói với người đi)' }, origin: 'mixed', unitId: H5, lessonSlug: 'h5-greetings',
    note: 'Bạn ở lại, người kia đi: bạn nói 안녕히 가세요.' },
  { id: 'ko:vocab:annyeonghigyeseyo', hangul: '안녕히 계세요', romanization: 'annyeonghigyeseyo', pos: 'phrase', gloss: { vi: 'tạm biệt (nói với người ở lại)' }, origin: 'mixed', unitId: H5, lessonSlug: 'h5-greetings',
    note: 'Bạn đi, người kia ở lại: bạn nói 안녕히 계세요.' },
  { id: 'ko:vocab:ne', hangul: '네', romanization: 'ne', pos: 'adverb', gloss: { vi: 'vâng, dạ' }, origin: 'native', unitId: H5, lessonSlug: 'h5-greetings' },
  { id: 'ko:vocab:aniyo', hangul: '아니요', romanization: 'aniyo', pos: 'adverb', gloss: { vi: 'không, không phải' }, origin: 'native', unitId: H5, lessonSlug: 'h5-greetings' },
];
