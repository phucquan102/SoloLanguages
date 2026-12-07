import {t22Rows} from './topik1-t22.ts';
export {t22GrammarManifest} from './topik1-t22.ts';
export {t21GrammarManifest} from './topik1-t21.ts';
/**
 * Frozen manifest for the Korean `topik` course, TOPIK 1 stage: units T1 (greetings), T2 (things) and T3 (Sino-Korean numbers).
 *
 * Self-authored selection and Vietnamese glosses; AI draft, unreviewed. Same conventions as manifest/hangul.ts:
 * ids are `ko:vocab:<rr-slug>` and are owned by exactly one unit and one lesson; later units only review them.
 * `romanization` is the RR of the whole word (kept for the vocab book; TOPIK 1 prompts never show it, plan section 10).
 * `pronunciation` (reading in Hangul) is present only when it differs from the spelling and is an author inference, [Inference]:
 * a native reviewer must confirm every reading below (tensification in 학생 [학쌩], 국적 [국쩍], 반갑습니다 [반갑씀니다]; liaison in 군인 [구닌]).
 * `hanViet` is absent until a reviewer confirms it (plan rule D10). `example` is the one sentence the vocab book and the review quizzes show.
 *
 * Particles and endings (이에요/예요, 은/는, the chunk 이름이 뭐예요?) are GRAMMAR, not vocabulary ids (plan section 4):
 * they are owned by the lessons through `t1GrammarManifest` below, which says which written forms each lesson teaches.
 * Names (민수, 지은, 안, 마이, 린, 수진) are data in examples, not vocabulary.
 */
import { t4Rows } from './topik1-t4.ts';
import { t5Rows } from './topik1-t5.ts';
import { t6Rows } from './topik1-t6.ts';
import { t7Rows } from './topik1-t7.ts';
import { t8Rows } from './topik1-t8.ts';
import { t15Rows } from './topik1-t15.ts';
export { t15GrammarManifest } from './topik1-t15.ts';
export { t16GrammarManifest } from './topik1-t16.ts';
import { t17Rows } from './topik1-t17.ts';
export { t17GrammarManifest } from './topik1-t17.ts';
import {t18Rows} from './topik1-t18.ts';
export {t18GrammarManifest} from './topik1-t18.ts';
import {t19Rows} from './topik1-t19.ts';
export {t19GrammarManifest} from './topik1-t19.ts';
import { t14Rows } from './topik1-t14.ts';
export { t14GrammarManifest } from './topik1-t14.ts';
import { t13Rows } from './topik1-t13.ts';
export { t13GrammarManifest } from './topik1-t13.ts';
import { t12Rows } from './topik1-t12.ts';
export { t12GrammarManifest } from './topik1-t12.ts';
import { t11Rows } from './topik1-t11.ts';
export { t11GrammarManifest } from './topik1-t11.ts';
import { t10Rows } from './topik1-t10.ts';
export { t10GrammarManifest } from './topik1-t10.ts';
import { t9Rows } from './topik1-t9.ts';
export { t9GrammarManifest } from './topik1-t9.ts';
export { t8GrammarManifest } from './topik1-t8.ts';
export {t7GrammarManifest} from './topik1-t7.ts';
export { t6GrammarManifest } from './topik1-t6.ts';
export { t5GrammarManifest } from './topik1-t5.ts';
export { t4GrammarManifest } from './topik1-t4.ts';
import type { HangulVocabRow } from './hangul.ts';

export type Topik1Pos = HangulVocabRow['pos'] | 'determiner' | 'suffix' | 'conjunction' | 'numeral';
export interface Topik1VocabRow extends Omit<HangulVocabRow, 'pos'> {
  readonly pos: Topik1Pos;
  /** Explicit taught inflections; dictionary lemmas remain the review headword. */
  readonly surfaceForms?: readonly string[];
  /** The example shown with the word (Korean sentence and its Vietnamese translation). */
  readonly example: { readonly ko: string; readonly vi: string };
}

const T1 = 'ko:unit:t1';
const T2 = 'ko:unit:t2';
const T3 = 'ko:unit:t3';
type Row = Omit<Topik1VocabRow, 'unitId' | 'lessonSlug'>;
const rows = (unitId: string, lessonSlug: string, list: readonly Row[]): Topik1VocabRow[] =>
  list.map((row) => ({ ...row, unitId, lessonSlug }));

const t1Rows: readonly Topik1VocabRow[] = [
  // ---------------------------------------------------------------- D1 · t1-copula
  ...rows(T1, 't1-copula', [
    { id: 'ko:vocab:haksaeng', hangul: '학생', romanization: 'haksaeng', pronunciation: '학쌩', pos: 'noun', gloss: { vi: 'học sinh, sinh viên' }, origin: 'sino', example: { ko: '학생이에요.', vi: 'Là học sinh.' } },
    { id: 'ko:vocab:seonsaengnim', hangul: '선생님', romanization: 'seonsaengnim', pos: 'noun', gloss: { vi: 'giáo viên, thầy cô' }, origin: 'sino', example: { ko: '선생님이에요.', vi: 'Là giáo viên.' } },
    { id: 'ko:vocab:hoesawon', hangul: '회사원', romanization: 'hoesawon', pos: 'noun', gloss: { vi: 'nhân viên công ty' }, origin: 'sino', example: { ko: '회사원이에요.', vi: 'Là nhân viên công ty.' } },
    { id: 'ko:vocab:yorisa', hangul: '요리사', romanization: 'yorisa', pos: 'noun', gloss: { vi: 'đầu bếp' }, origin: 'sino', example: { ko: '요리사예요.', vi: 'Là đầu bếp.' } },
    { id: 'ko:vocab:gyeongchal', hangul: '경찰', romanization: 'gyeongchal', pos: 'noun', gloss: { vi: 'cảnh sát' }, origin: 'sino', example: { ko: '경찰이에요.', vi: 'Là cảnh sát.' } },
    { id: 'ko:vocab:ganhosa', hangul: '간호사', romanization: 'ganhosa', pos: 'noun', gloss: { vi: 'y tá' }, origin: 'sino', example: { ko: '간호사예요.', vi: 'Là y tá.' } },
  ]),
  // ---------------------------------------------------------------- D1 · t1-yes-no
  ...rows(T1, 't1-yes-no', [
    { id: 'ko:vocab:daehaksaeng', hangul: '대학생', romanization: 'daehaksaeng', pronunciation: '대학쌩', pos: 'noun', gloss: { vi: 'sinh viên đại học' }, origin: 'sino', example: { ko: '대학생이에요?', vi: 'Là sinh viên đại học à?' } },
    { id: 'ko:vocab:eunhaengwon', hangul: '은행원', romanization: 'eunhaengwon', pos: 'noun', gloss: { vi: 'nhân viên ngân hàng' }, origin: 'sino', example: { ko: '은행원이에요.', vi: 'Là nhân viên ngân hàng.' } },
    { id: 'ko:vocab:gija', hangul: '기자', romanization: 'gija', pos: 'noun', gloss: { vi: 'phóng viên, nhà báo' }, origin: 'sino', example: { ko: '기자예요.', vi: 'Là phóng viên.' } },
    { id: 'ko:vocab:gunin', hangul: '군인', romanization: 'gunin', pronunciation: '구닌', pos: 'noun', gloss: { vi: 'quân nhân, bộ đội' }, origin: 'sino', example: { ko: '군인이에요.', vi: 'Là quân nhân.' } },
    { id: 'ko:vocab:jubu', hangul: '주부', romanization: 'jubu', pos: 'noun', gloss: { vi: 'nội trợ' }, origin: 'sino', example: { ko: '주부예요.', vi: 'Là người nội trợ.' } },
    { id: 'ko:vocab:baeu', hangul: '배우', romanization: 'baeu', pos: 'noun', gloss: { vi: 'diễn viên' }, origin: 'sino', example: { ko: '배우예요.', vi: 'Là diễn viên.' } },
  ]),
  // ---------------------------------------------------------------- D2 · t1-topic
  ...rows(T1, 't1-topic', [
    { id: 'ko:vocab:jeo', hangul: '저', romanization: 'jeo', pos: 'pronoun', gloss: { vi: 'tôi (cách nói lịch sự)' }, note: 'Đứng trước danh từ, 저 còn là “kia” (저 사람 = người kia, T2); hai nghĩa này là hai từ đồng âm.', origin: 'native', example: { ko: '저는 학생이에요.', vi: 'Tôi là học sinh.' } },
    { id: 'ko:vocab:saram', hangul: '사람', romanization: 'saram', pos: 'noun', gloss: { vi: 'người, con người (“người này” là 이 사람)' }, origin: 'native', example: { ko: '이 사람은 학생이에요.', vi: 'Người này là học sinh.' } },
    { id: 'ko:vocab:chingu', hangul: '친구', romanization: 'chingu', pos: 'noun', gloss: { vi: 'bạn bè' }, origin: 'sino', example: { ko: '친구는 회사원이에요.', vi: 'Bạn tôi là nhân viên công ty.' } },
    { id: 'ko:vocab:uri', hangul: '우리', romanization: 'uri', pos: 'pronoun', gloss: { vi: 'chúng tôi, chúng ta' }, origin: 'native', example: { ko: '우리는 학생이에요.', vi: 'Chúng tôi là học sinh.' } },
    { id: 'ko:vocab:namja', hangul: '남자', romanization: 'namja', pos: 'noun', gloss: { vi: 'đàn ông, con trai' }, origin: 'sino', example: { ko: '남자는 의사예요.', vi: 'Người đàn ông là bác sĩ.' } },
    { id: 'ko:vocab:yeoja', hangul: '여자', romanization: 'yeoja', pos: 'noun', gloss: { vi: 'phụ nữ, con gái' }, origin: 'sino', example: { ko: '여자는 선생님이에요.', vi: 'Người phụ nữ là giáo viên.' } },
  ]),
  // ---------------------------------------------------------------- D2 · t1-greetings
  ...rows(T1, 't1-greetings', [
    { id: 'ko:vocab:bangapseumnida', hangul: '반갑습니다', romanization: 'bangapseumnida', pronunciation: '반갑씀니다', pos: 'phrase', gloss: { vi: 'rất vui được gặp bạn' }, origin: 'native', example: { ko: '반갑습니다.', vi: 'Rất vui được gặp bạn.' } },
    { id: 'ko:vocab:mannaseobangapseumnida', hangul: '만나서 반갑습니다', romanization: 'mannaseobangapseumnida', pronunciation: '만나서 반갑씀니다', pos: 'phrase', gloss: { vi: 'rất vui được gặp bạn (khi mới gặp)' }, origin: 'native', example: { ko: '만나서 반갑습니다.', vi: 'Rất vui được gặp bạn.' } },
    { id: 'ko:vocab:cheoeumboepgetseumnida', hangul: '처음 뵙겠습니다', romanization: 'cheoeumboepgetseumnida', pronunciation: '처음 뵙껟씀니다', pos: 'phrase', gloss: { vi: 'xin chào, lần đầu gặp (trang trọng)' }, origin: 'native', example: { ko: '처음 뵙겠습니다.', vi: 'Xin chào, đây là lần đầu tôi gặp bạn.' } },
    { id: 'ko:vocab:jalbutakdeurimnida', hangul: '잘 부탁드립니다', romanization: 'jalbutakdeurimnida', pronunciation: '잘 부탁뜨림니다', pos: 'phrase', gloss: { vi: 'mong được giúp đỡ, mong bạn chiếu cố' }, origin: 'native', example: { ko: '잘 부탁드립니다.', vi: 'Mong được bạn giúp đỡ.' } },
    { id: 'ko:vocab:yeoreobun', hangul: '여러분', romanization: 'yeoreobun', pos: 'pronoun', gloss: { vi: 'các bạn, mọi người' }, origin: 'native', example: { ko: '여러분은 학생이에요.', vi: 'Các bạn là học sinh.' } },
  ]),
  // ---------------------------------------------------------------- D3 · t1-ask-name
  ...rows(T1, 't1-ask-name', [
    { id: 'ko:vocab:ireum', hangul: '이름', romanization: 'ireum', pos: 'noun', gloss: { vi: 'tên' }, origin: 'native', example: { ko: '이름이 뭐예요?', vi: 'Tên bạn là gì?' } },
    { id: 'ko:vocab:je', hangul: '제', romanization: 'je', pos: 'pronoun', gloss: { vi: 'của tôi (đứng trước danh từ)' }, origin: 'native', example: { ko: '제 이름은 민수예요.', vi: 'Tên tôi là Minsu.' } },
    { id: 'ko:vocab:seong', hangul: '성', romanization: 'seong', pos: 'noun', gloss: { vi: 'họ' }, origin: 'sino', example: { ko: '제 성은 김이에요.', vi: 'Họ của tôi là Kim.' } },
    { id: 'ko:vocab:ssi', hangul: '씨', romanization: 'ssi', pos: 'suffix', gloss: { vi: 'anh, chị, bạn (đặt sau tên người ngang hàng; không dùng với người lớn hơn hẳn hay thầy cô)' }, origin: 'sino', example: { ko: '민수 씨는 학생이에요.', vi: 'Anh Minsu là học sinh.' } },
  ]),
  // ---------------------------------------------------------------- D3 · t1-which-country
  ...rows(T1, 't1-which-country', [
    { id: 'ko:vocab:eoneu', hangul: '어느', romanization: 'eoneu', pos: 'determiner', gloss: { vi: 'nào (hỏi lựa chọn)' }, origin: 'native', example: { ko: '어느 나라 사람이에요?', vi: 'Bạn là người nước nào?' } },
    { id: 'ko:vocab:nara', hangul: '나라', romanization: 'nara', pos: 'noun', gloss: { vi: 'đất nước, quốc gia' }, origin: 'native', example: { ko: '한국은 나라예요.', vi: 'Hàn Quốc là một đất nước.' } },
    { id: 'ko:vocab:hanguk', hangul: '한국', romanization: 'hanguk', pos: 'noun', gloss: { vi: 'Hàn Quốc' }, origin: 'sino', example: { ko: '한국 사람이에요.', vi: 'Là người Hàn Quốc.' } },
    { id: 'ko:vocab:beteunam', hangul: '베트남', romanization: 'beteunam', pos: 'noun', gloss: { vi: 'Việt Nam' }, origin: 'loan', example: { ko: '베트남 사람이에요.', vi: 'Là người Việt Nam.' } },
    { id: 'ko:vocab:jungguk', hangul: '중국', romanization: 'jungguk', pos: 'noun', gloss: { vi: 'Trung Quốc' }, origin: 'sino', example: { ko: '중국 사람이에요.', vi: 'Là người Trung Quốc.' } },
    { id: 'ko:vocab:ilbon', hangul: '일본', romanization: 'ilbon', pos: 'noun', gloss: { vi: 'Nhật Bản' }, origin: 'sino', example: { ko: '일본 사람이에요.', vi: 'Là người Nhật Bản.' } },
  ]),
  // ---------------------------------------------------------------- D4 · t1-countries-jobs
  ...rows(T1, 't1-countries-jobs', [
    { id: 'ko:vocab:miguk', hangul: '미국', romanization: 'miguk', pos: 'noun', gloss: { vi: 'Mỹ, Hoa Kỳ' }, origin: 'sino', example: { ko: '미국 사람이에요.', vi: 'Là người Mỹ.' } },
    { id: 'ko:vocab:taeguk', hangul: '태국', romanization: 'taeguk', pos: 'noun', gloss: { vi: 'Thái Lan' }, origin: 'sino', example: { ko: '태국 사람이에요.', vi: 'Là người Thái Lan.' } },
    { id: 'ko:vocab:yeongguk', hangul: '영국', romanization: 'yeongguk', pos: 'noun', gloss: { vi: 'Anh, Vương quốc Anh' }, origin: 'sino', example: { ko: '영국 사람이에요.', vi: 'Là người Anh.' } },
    { id: 'ko:vocab:hoju', hangul: '호주', romanization: 'hoju', pos: 'noun', gloss: { vi: 'Úc' }, origin: 'sino', example: { ko: '호주 사람이에요.', vi: 'Là người Úc.' } },
    { id: 'ko:vocab:oeguk', hangul: '외국', romanization: 'oeguk', pos: 'noun', gloss: { vi: 'nước ngoài' }, origin: 'sino', example: { ko: '외국 사람이에요.', vi: 'Là người nước ngoài.' } },
  ]),
  // ---------------------------------------------------------------- D4 · t1-intro
  ...rows(T1, 't1-intro', [
    { id: 'ko:vocab:jagisogae', hangul: '자기소개', romanization: 'jagisogae', pos: 'noun', gloss: { vi: 'tự giới thiệu bản thân' }, origin: 'sino', example: { ko: '자기소개예요.', vi: 'Đây là phần tự giới thiệu.' } },
    { id: 'ko:vocab:jigeop', hangul: '직업', romanization: 'jigeop', pronunciation: '지겁', pos: 'noun', gloss: { vi: 'nghề nghiệp' }, origin: 'sino', example: { ko: '직업이 뭐예요?', vi: 'Nghề nghiệp của bạn là gì?' } },
    { id: 'ko:vocab:gukjeok', hangul: '국적', romanization: 'gukjeok', pronunciation: '국쩍', pos: 'noun', gloss: { vi: 'quốc tịch' }, origin: 'sino', example: { ko: '국적은 한국이에요.', vi: 'Quốc tịch là Hàn Quốc.' } },
  ]),
];

// ======================================================================================================================
// T2 · things: 이것/그것/저것, 뭐예요?, 이/그/저 + noun, 이/가 아니에요, 은/는 vs 이/가, N의, 있어요/없어요
// ======================================================================================================================
const t2Rows: readonly Topik1VocabRow[] = [
  // ---------------------------------------------------------------- D5 · t2-this-that
  ...rows(T2, 't2-this-that', [
    { id: 'ko:vocab:igeot', hangul: '이것', romanization: 'igeot', pronunciation: '이걷', pos: 'pronoun', gloss: { vi: 'cái này (gần người nói)' }, origin: 'native', example: { ko: '이것은 책이에요.', vi: 'Đây là sách.' } },
    { id: 'ko:vocab:geugeot', hangul: '그것', romanization: 'geugeot', pronunciation: '그걷', pos: 'pronoun', gloss: { vi: 'cái đó (gần người nghe, hoặc vừa được nhắc tới)' }, origin: 'native', example: { ko: '그것은 가방이에요.', vi: 'Đó là cái túi.' } },
    { id: 'ko:vocab:jeogeot', hangul: '저것', romanization: 'jeogeot', pronunciation: '저걷', pos: 'pronoun', gloss: { vi: 'cái kia (xa cả hai người)' }, origin: 'native', example: { ko: '저것은 시계예요.', vi: 'Kia là cái đồng hồ.' } },
    { id: 'ko:vocab:gabang', hangul: '가방', romanization: 'gabang', pos: 'noun', gloss: { vi: 'cái túi, cặp, ba lô' }, origin: 'loan', example: { ko: '그것은 가방이에요.', vi: 'Đó là cái túi.' } },
    { id: 'ko:vocab:yeonpil', hangul: '연필', romanization: 'yeonpil', pos: 'noun', gloss: { vi: 'bút chì' }, origin: 'sino', example: { ko: '이것은 연필이에요.', vi: 'Đây là bút chì.' } },
    { id: 'ko:vocab:hyudaepon', hangul: '휴대폰', romanization: 'hyudaepon', pos: 'noun', gloss: { vi: 'điện thoại di động' }, origin: 'mixed', example: { ko: '저것은 휴대폰이에요.', vi: 'Kia là điện thoại di động.' } },
  ]),
  // ---------------------------------------------------------------- D5 · t2-what-is-this
  ...rows(T2, 't2-what-is-this', [
    { id: 'ko:vocab:usan', hangul: '우산', romanization: 'usan', pos: 'noun', gloss: { vi: 'cái ô, cái dù' }, origin: 'sino', example: { ko: '이것은 우산이에요.', vi: 'Đây là cái ô.' } },
    { id: 'ko:vocab:jigap', hangul: '지갑', romanization: 'jigap', pos: 'noun', gloss: { vi: 'cái ví' }, origin: 'sino', example: { ko: '그것은 지갑이에요.', vi: 'Đó là cái ví.' } },
    { id: 'ko:vocab:angyeong', hangul: '안경', romanization: 'angyeong', pos: 'noun', gloss: { vi: 'kính mắt' }, origin: 'sino', example: { ko: '저것은 안경이에요.', vi: 'Kia là cặp kính.' } },
    { id: 'ko:vocab:yeolsoe', hangul: '열쇠', romanization: 'yeolsoe', pronunciation: '열쐬', pos: 'noun', gloss: { vi: 'chìa khóa' }, origin: 'native', example: { ko: '이것은 열쇠예요.', vi: 'Đây là chìa khóa.' } },
    { id: 'ko:vocab:keompyuteo', hangul: '컴퓨터', romanization: 'keompyuteo', pos: 'noun', gloss: { vi: 'máy tính' }, origin: 'loan', example: { ko: '저것은 컴퓨터예요.', vi: 'Kia là máy tính.' } },
    { id: 'ko:vocab:gongchaek', hangul: '공책', romanization: 'gongchaek', pos: 'noun', gloss: { vi: 'vở, quyển vở' }, origin: 'sino', example: { ko: '그것은 공책이에요.', vi: 'Đó là quyển vở.' } },
  ]),
  // ---------------------------------------------------------------- D6 · t2-determiner
  ...rows(T2, 't2-determiner', [
    { id: 'ko:vocab:i', hangul: '이', romanization: 'i', pos: 'determiner', gloss: { vi: 'này (đứng trước danh từ: 이 책 = quyển sách này)' }, origin: 'native', example: { ko: '이 책은 한국어 책이에요.', vi: 'Quyển sách này là sách tiếng Hàn.' } },
    { id: 'ko:vocab:geu', hangul: '그', romanization: 'geu', pos: 'determiner', gloss: { vi: 'đó (đứng trước danh từ: 그 사람 = người đó)' }, origin: 'native', example: { ko: '그 사람은 제 친구예요.', vi: 'Người đó là bạn của tôi.' } },
    { id: 'ko:vocab:chaeksang', hangul: '책상', romanization: 'chaeksang', pronunciation: '책쌍', pos: 'noun', gloss: { vi: 'bàn học, bàn làm việc' }, origin: 'sino', example: { ko: '이 책상은 학생 책상이에요.', vi: 'Cái bàn này là bàn của học sinh.' } },
    { id: 'ko:vocab:mun', hangul: '문', romanization: 'mun', pos: 'noun', gloss: { vi: 'cửa, cánh cửa' }, origin: 'sino', example: { ko: '저 문은 회사 문이에요.', vi: 'Cánh cửa kia là cửa của công ty.' } },
    { id: 'ko:vocab:tellebijeon', hangul: '텔레비전', romanization: 'tellebijeon', pos: 'noun', gloss: { vi: 'ti vi' }, origin: 'loan', example: { ko: '그 텔레비전은 한국 텔레비전이에요.', vi: 'Cái ti vi đó là ti vi Hàn Quốc.' } },
    { id: 'ko:vocab:geoul', hangul: '거울', romanization: 'geoul', pos: 'noun', gloss: { vi: 'cái gương' }, origin: 'native', example: { ko: '이 거울은 제 거울이에요.', vi: 'Cái gương này là gương của tôi.' } },
  ]),
  // ---------------------------------------------------------------- D6 · t2-not
  ...rows(T2, 't2-not', [
    { id: 'ko:vocab:anieyo', hangul: '아니에요', romanization: 'anieyo', pos: 'phrase', gloss: { vi: 'không phải là (phủ định của 이에요/예요)' }, origin: 'native', example: { ko: '이것은 책이 아니에요.', vi: 'Đây không phải là sách.' } },
    { id: 'ko:vocab:mulgeon', hangul: '물건', romanization: 'mulgeon', pos: 'noun', gloss: { vi: 'đồ vật, đồ đạc' }, origin: 'sino', example: { ko: '저것은 제 물건이 아니에요.', vi: 'Kia không phải là đồ của tôi.' } },
    { id: 'ko:vocab:seonmul', hangul: '선물', romanization: 'seonmul', pos: 'noun', gloss: { vi: 'quà, món quà' }, origin: 'sino', example: { ko: '그것은 선물이 아니에요.', vi: 'Đó không phải là quà.' } },
    { id: 'ko:vocab:sajin', hangul: '사진', romanization: 'sajin', pos: 'noun', gloss: { vi: 'ảnh, bức ảnh' }, origin: 'sino', example: { ko: '이것은 사진이 아니에요.', vi: 'Đây không phải là ảnh.' } },
    { id: 'ko:vocab:sinmun', hangul: '신문', romanization: 'sinmun', pos: 'noun', gloss: { vi: 'báo, tờ báo' }, origin: 'sino', example: { ko: '저것은 신문이 아니에요.', vi: 'Kia không phải là tờ báo.' } },
    { id: 'ko:vocab:upyo', hangul: '우표', romanization: 'upyo', pos: 'noun', gloss: { vi: 'tem thư' }, origin: 'sino', example: { ko: '그것은 우표가 아니에요.', vi: 'Đó không phải là con tem.' } },
  ]),
  // ---------------------------------------------------------------- D7 · t2-subject-topic
  ...rows(T2, 't2-subject-topic', [
    { id: 'ko:vocab:nugu', hangul: '누구', romanization: 'nugu', pos: 'pronoun', gloss: { vi: 'ai (“누가” khi làm chủ ngữ)' }, origin: 'native', example: { ko: '이 사람은 누구예요?', vi: 'Người này là ai?' } },
    { id: 'ko:vocab:yeongeo', hangul: '영어', romanization: 'yeongeo', pos: 'noun', gloss: { vi: 'tiếng Anh' }, origin: 'sino', example: { ko: '이것은 영어 책이에요.', vi: 'Đây là sách tiếng Anh.' } },
    { id: 'ko:vocab:gyosil', hangul: '교실', romanization: 'gyosil', pos: 'noun', gloss: { vi: 'phòng học, lớp học' }, origin: 'sino', example: { ko: '그것은 교실이 아니에요.', vi: 'Đó không phải là phòng học.' } },
    { id: 'ko:vocab:sukje', hangul: '숙제', romanization: 'sukje', pronunciation: '숙쩨', pos: 'noun', gloss: { vi: 'bài tập về nhà' }, origin: 'sino', example: { ko: '이것은 숙제예요.', vi: 'Đây là bài tập về nhà.' } },
    { id: 'ko:vocab:siheom', hangul: '시험', romanization: 'siheom', pos: 'noun', gloss: { vi: 'bài thi, kỳ thi' }, origin: 'sino', example: { ko: '저것은 시험이 아니에요.', vi: 'Kia không phải là bài thi.' } },
    { id: 'ko:vocab:sueop', hangul: '수업', romanization: 'sueop', pos: 'noun', gloss: { vi: 'giờ học, buổi học' }, origin: 'sino', example: { ko: '이것은 영어 수업이에요.', vi: 'Đây là giờ học tiếng Anh.' } },
  ]),
  // ---------------------------------------------------------------- D7 · t2-possessive
  ...rows(T2, 't2-possessive', [
    { id: 'ko:vocab:bolpen', hangul: '볼펜', romanization: 'bolpen', pos: 'noun', gloss: { vi: 'bút bi' }, origin: 'loan', example: { ko: '저것은 민수 씨의 볼펜이에요.', vi: 'Kia là bút bi của anh Minsu.' } },
    { id: 'ko:vocab:sajeon', hangul: '사전', romanization: 'sajeon', pos: 'noun', gloss: { vi: 'từ điển' }, origin: 'sino', example: { ko: '이 사전은 지은 씨의 사전이에요.', vi: 'Quyển từ điển này là của chị Jieun.' } },
    { id: 'ko:vocab:kamera', hangul: '카메라', romanization: 'kamera', pos: 'noun', gloss: { vi: 'máy ảnh' }, origin: 'loan', example: { ko: '그것은 제 카메라예요.', vi: 'Đó là máy ảnh của tôi.' } },
    { id: 'ko:vocab:keop', hangul: '컵', romanization: 'keop', pos: 'noun', gloss: { vi: 'cái cốc, cái ly' }, origin: 'loan', example: { ko: '이 컵은 누구의 컵이에요?', vi: 'Cái cốc này là của ai?' } },
    { id: 'ko:vocab:geurim', hangul: '그림', romanization: 'geurim', pos: 'noun', gloss: { vi: 'bức tranh, tranh vẽ' }, origin: 'native', example: { ko: '이 그림은 친구의 그림이에요.', vi: 'Bức tranh này là của bạn tôi.' } },
    { id: 'ko:vocab:juin', hangul: '주인', romanization: 'juin', pos: 'noun', gloss: { vi: 'chủ, người chủ' }, origin: 'sino', example: { ko: '이 가방의 주인은 친구예요.', vi: 'Chủ của cái túi này là bạn tôi.' } },
  ]),
  // ---------------------------------------------------------------- D8 · t2-exist
  ...rows(T2, 't2-exist', [
    { id: 'ko:vocab:isseoyo', hangul: '있어요', romanization: 'isseoyo', pronunciation: '이써요', pos: 'phrase', gloss: { vi: 'có (tồn tại, sở hữu)' }, origin: 'native', example: { ko: '책이 있어요.', vi: 'Có sách.' } },
    { id: 'ko:vocab:eopseoyo', hangul: '없어요', romanization: 'eopseoyo', pronunciation: '업써요', pos: 'phrase', gloss: { vi: 'không có' }, origin: 'native', example: { ko: '우산이 없어요.', vi: 'Không có ô.' } },
    { id: 'ko:vocab:sigan', hangul: '시간', romanization: 'sigan', pos: 'noun', gloss: { vi: 'thời gian, thì giờ' }, origin: 'sino', example: { ko: '시간이 있어요.', vi: 'Có thời gian.' } },
    { id: 'ko:vocab:jilmun', hangul: '질문', romanization: 'jilmun', pos: 'noun', gloss: { vi: 'câu hỏi' }, origin: 'sino', example: { ko: '질문이 있어요.', vi: 'Tôi có câu hỏi.' } },
    { id: 'ko:vocab:yaksok', hangul: '약속', romanization: 'yaksok', pronunciation: '약쏙', pos: 'noun', gloss: { vi: 'cuộc hẹn, lời hứa' }, origin: 'sino', example: { ko: '약속이 있어요.', vi: 'Tôi có hẹn.' } },
    { id: 'ko:vocab:don', hangul: '돈', romanization: 'don', pos: 'noun', gloss: { vi: 'tiền' }, origin: 'native', example: { ko: '돈이 없어요.', vi: 'Không có tiền.' } },
  ]),
  // ---------------------------------------------------------------- D8 · t2-my-things
  ...rows(T2, 't2-my-things', [
    { id: 'ko:vocab:geurigo', hangul: '그리고', romanization: 'geurigo', pos: 'conjunction', gloss: { vi: 'và, và còn (nối hai câu)' }, origin: 'native', example: { ko: '책이 있어요. 그리고 연필이 있어요.', vi: 'Có sách. Và có bút chì.' } },
    { id: 'ko:vocab:dallyeok', hangul: '달력', romanization: 'dallyeok', pos: 'noun', gloss: { vi: 'lịch (treo tường, để bàn)' }, origin: 'mixed', example: { ko: '저는 달력이 있어요.', vi: 'Tôi có một quyển lịch.' } },
    { id: 'ko:vocab:naengjanggo', hangul: '냉장고', romanization: 'naengjanggo', pos: 'noun', gloss: { vi: 'tủ lạnh' }, origin: 'sino', example: { ko: '저는 냉장고가 없어요.', vi: 'Tôi không có tủ lạnh.' } },
    { id: 'ko:vocab:eeokeon', hangul: '에어컨', romanization: 'eeokeon', pos: 'noun', gloss: { vi: 'máy điều hòa' }, origin: 'loan', example: { ko: '저는 에어컨이 없어요.', vi: 'Tôi không có máy điều hòa.' } },
  ]),
];

// ======================================================================================================================
// T3 · Sino-Korean numbers: 일 ... 십, 백, 천, 만; phone numbers; 원; 년/월/일. Numerals are single syllables; compounds (삼십오, 이천이십육) are
// never rows. 일 is one row for both “1” and the day suffix (same spelling, one headword); the second 이 (“2”) takes the suffixed id of a homophone.
// ======================================================================================================================
const t3Rows: readonly Topik1VocabRow[] = [
  // ---------------------------------------------------------------- D9 · t3-digits-1
  ...rows(T3, 't3-digits-1', [
    { id: 'ko:vocab:yeong', hangul: '영', romanization: 'yeong', pos: 'numeral', gloss: { vi: 'không, số 0 (toán học, điểm số)' }, origin: 'sino', example: { ko: '영, 일, 이', vi: 'Không, một, hai.' } },
    { id: 'ko:vocab:gong', hangul: '공', romanization: 'gong', pos: 'numeral', gloss: { vi: 'không, số 0 (hay dùng khi đọc số điện thoại)' }, origin: 'sino', example: { ko: '공일공', vi: 'Không một không (010).' } },
    { id: 'ko:vocab:il', hangul: '일', romanization: 'il', pos: 'numeral', gloss: { vi: 'một, số 1 (cũng là “ngày” trong ngày tháng: 오 일 = ngày 5)' }, origin: 'sino', example: { ko: '일, 이, 삼', vi: 'Một, hai, ba.' } },
    { id: 'ko:vocab:i-two', hangul: '이', romanization: 'i', pos: 'numeral', gloss: { vi: 'hai, số 2 (đồng âm với 이 “này”)' }, origin: 'sino', example: { ko: '이, 삼, 사', vi: 'Hai, ba, bốn.' } },
    { id: 'ko:vocab:sam', hangul: '삼', romanization: 'sam', pos: 'numeral', gloss: { vi: 'ba, số 3' }, origin: 'sino', example: { ko: '삼, 사, 오', vi: 'Ba, bốn, năm.' } },
    { id: 'ko:vocab:sa', hangul: '사', romanization: 'sa', pos: 'numeral', gloss: { vi: 'bốn, số 4' }, origin: 'sino', example: { ko: '일, 이, 삼, 사', vi: 'Một, hai, ba, bốn.' } },
    { id: 'ko:vocab:o', hangul: '오', romanization: 'o', pos: 'numeral', gloss: { vi: 'năm, số 5' }, origin: 'sino', example: { ko: '삼, 사, 오', vi: 'Ba, bốn, năm.' } },
  ]),
  // ---------------------------------------------------------------- D9 · t3-digits-2
  ...rows(T3, 't3-digits-2', [
    { id: 'ko:vocab:yuk', hangul: '육', romanization: 'yuk', pos: 'numeral', gloss: { vi: 'sáu, số 6' }, origin: 'sino', example: { ko: '오, 육, 칠', vi: 'Năm, sáu, bảy.' } },
    { id: 'ko:vocab:chil', hangul: '칠', romanization: 'chil', pos: 'numeral', gloss: { vi: 'bảy, số 7' }, origin: 'sino', example: { ko: '육, 칠, 팔', vi: 'Sáu, bảy, tám.' } },
    { id: 'ko:vocab:pal', hangul: '팔', romanization: 'pal', pos: 'numeral', gloss: { vi: 'tám, số 8' }, origin: 'sino', example: { ko: '칠, 팔, 구', vi: 'Bảy, tám, chín.' } },
    { id: 'ko:vocab:gu', hangul: '구', romanization: 'gu', pos: 'numeral', gloss: { vi: 'chín, số 9' }, origin: 'sino', example: { ko: '팔, 구, 십', vi: 'Tám, chín, mười.' } },
    { id: 'ko:vocab:sip', hangul: '십', romanization: 'sip', pos: 'numeral', gloss: { vi: 'mười, số 10' }, origin: 'sino', example: { ko: '구, 십', vi: 'Chín, mười.' } },
    { id: 'ko:vocab:beon', hangul: '번', romanization: 'beon', pos: 'suffix', gloss: { vi: 'số (đặt sau số: 삼 번 = số 3)' }, origin: 'sino', example: { ko: '이것은 삼 번이에요.', vi: 'Đây là số 3.' } },
  ]),
  // ---------------------------------------------------------------- D10 · t3-phone
  ...rows(T3, 't3-phone', [
    { id: 'ko:vocab:jeonhwa', hangul: '전화', romanization: 'jeonhwa', pos: 'noun', gloss: { vi: 'điện thoại; cuộc gọi' }, origin: 'sino', example: { ko: '전화가 있어요.', vi: 'Tôi có điện thoại.' } },
    { id: 'ko:vocab:beonho', hangul: '번호', romanization: 'beonho', pos: 'noun', gloss: { vi: 'số (số điện thoại, số phòng...)' }, origin: 'sino', example: { ko: '번호가 없어요.', vi: 'Không có số.' } },
    { id: 'ko:vocab:jeonhwabeonho', hangul: '전화번호', romanization: 'jeonhwabeonho', pronunciation: '전화버노', pos: 'noun', gloss: { vi: 'số điện thoại' }, origin: 'sino', example: { ko: '제 전화번호는 공일공 일이삼사 오육칠팔이에요.', vi: 'Số điện thoại của tôi là 010-1234-5678.' } },
    { id: 'ko:vocab:myeot', hangul: '몇', romanization: 'myeot', pos: 'determiner', gloss: { vi: 'mấy, bao nhiêu (hỏi số nhỏ, số thứ tự: 몇 번 = số mấy)' }, origin: 'native', example: { ko: '전화번호가 몇 번이에요?', vi: 'Số điện thoại của bạn là số mấy?' } },
    { id: 'ko:vocab:munja', hangul: '문자', romanization: 'munja', pronunciation: '문짜', pos: 'noun', gloss: { vi: 'tin nhắn văn bản (SMS)' }, origin: 'sino', example: { ko: '문자가 없어요.', vi: 'Không có tin nhắn.' } },
    { id: 'ko:vocab:imeil', hangul: '이메일', romanization: 'imeil', pos: 'noun', gloss: { vi: 'email, thư điện tử' }, origin: 'loan', example: { ko: '저는 이메일이 있어요.', vi: 'Tôi có email.' } },
  ]),
  // ---------------------------------------------------------------- D10 · t3-tens
  ...rows(T3, 't3-tens', [
    { id: 'ko:vocab:cheung', hangul: '층', romanization: 'cheung', pos: 'noun', gloss: { vi: 'tầng' }, origin: 'sino', example: { ko: '삼 층이에요.', vi: 'Là tầng 3.' } },
    { id: 'ko:vocab:ho', hangul: '호', romanization: 'ho', pos: 'suffix', gloss: { vi: 'số phòng (십이 호 = phòng 12)' }, origin: 'sino', example: { ko: '십이 호예요.', vi: 'Là phòng 12.' } },
    { id: 'ko:vocab:hangnyeon', hangul: '학년', romanization: 'hangnyeon', pronunciation: '항년', pos: 'noun', gloss: { vi: 'năm học, lớp (삼 학년 = năm thứ ba)' }, origin: 'sino', example: { ko: '저는 삼 학년이에요.', vi: 'Tôi học năm thứ ba.' } },
    { id: 'ko:vocab:jeom', hangul: '점', romanization: 'jeom', pos: 'suffix', gloss: { vi: 'điểm (구십 점 = 90 điểm)' }, origin: 'sino', example: { ko: '구십 점이에요.', vi: 'Là 90 điểm.' } },
    { id: 'ko:vocab:jeomsu', hangul: '점수', romanization: 'jeomsu', pronunciation: '점쑤', pos: 'noun', gloss: { vi: 'điểm số' }, origin: 'sino', example: { ko: '점수가 팔십오 점이에요.', vi: 'Điểm số là 85 điểm.' } },
  ]),
  // ---------------------------------------------------------------- D11 · t3-hundreds
  ...rows(T3, 't3-hundreds', [
    { id: 'ko:vocab:baek', hangul: '백', romanization: 'baek', pos: 'numeral', gloss: { vi: 'trăm, 100 (đứng một mình; khi nói giá thường không nói 일백)' }, origin: 'sino', example: { ko: '백 원이에요.', vi: 'Là 100 won.' } },
    { id: 'ko:vocab:cheon', hangul: '천', romanization: 'cheon', pos: 'numeral', gloss: { vi: 'nghìn, 1.000 (đứng một mình; khi nói giá thường không nói 일천)' }, origin: 'sino', example: { ko: '천 원이에요.', vi: 'Là 1.000 won.' } },
    { id: 'ko:vocab:won', hangul: '원', romanization: 'won', pos: 'suffix', gloss: { vi: 'won (đơn vị tiền Hàn Quốc)' }, origin: 'sino', example: { ko: '이 볼펜은 천오백 원이에요.', vi: 'Cây bút bi này giá 1.500 won.' } },
    { id: 'ko:vocab:gagyeok', hangul: '가격', romanization: 'gagyeok', pos: 'noun', gloss: { vi: 'giá, giá cả' }, origin: 'sino', example: { ko: '가격이 삼천 원이에요.', vi: 'Giá là 3.000 won.' } },
    { id: 'ko:vocab:dongjeon', hangul: '동전', romanization: 'dongjeon', pos: 'noun', gloss: { vi: 'tiền xu' }, origin: 'sino', example: { ko: '이것은 백 원 동전이에요.', vi: 'Đây là đồng xu 100 won.' } },
    { id: 'ko:vocab:jipye', hangul: '지폐', romanization: 'jipye', pos: 'noun', gloss: { vi: 'tiền giấy' }, origin: 'sino', example: { ko: '저것은 천 원 지폐예요.', vi: 'Kia là tờ tiền giấy 1.000 won.' } },
  ]),
  // ---------------------------------------------------------------- D11 · t3-ten-thousands
  ...rows(T3, 't3-ten-thousands', [
    { id: 'ko:vocab:man', hangul: '만', romanization: 'man', pos: 'numeral', gloss: { vi: 'vạn, 10.000 (đứng một mình, 십만 = 100.000)' }, origin: 'sino', example: { ko: '만 원이에요.', vi: 'Là 10.000 won.' } },
    { id: 'ko:vocab:dalleo', hangul: '달러', romanization: 'dalleo', pos: 'noun', gloss: { vi: 'đô la' }, origin: 'loan', example: { ko: '이것은 백 달러예요.', vi: 'Đây là 100 đô la.' } },
    { id: 'ko:vocab:en', hangul: '엔', romanization: 'en', pos: 'noun', gloss: { vi: 'yên Nhật' }, origin: 'loan', example: { ko: '저것은 만 엔이에요.', vi: 'Kia là 10.000 yên.' } },
    { id: 'ko:vocab:peosenteu', hangul: '퍼센트', romanization: 'peosenteu', pos: 'noun', gloss: { vi: 'phần trăm' }, origin: 'loan', example: { ko: '점수가 구십 퍼센트예요.', vi: 'Điểm là 90 phần trăm.' } },
    { id: 'ko:vocab:yongdon', hangul: '용돈', romanization: 'yongdon', pronunciation: '용똔', pos: 'noun', gloss: { vi: 'tiền tiêu vặt' }, origin: 'mixed', example: { ko: '용돈이 오만 원이에요.', vi: 'Tiền tiêu vặt là 50.000 won.' } },
  ]),
  // ---------------------------------------------------------------- D12 · t3-months
  ...rows(T3, 't3-months', [
    { id: 'ko:vocab:nyeon', hangul: '년', romanization: 'nyeon', pos: 'suffix', gloss: { vi: 'năm (이천이십육 년 = năm 2026)' }, origin: 'sino', example: { ko: '이것은 이천이십육 년 달력이에요.', vi: 'Đây là lịch năm 2026.' } },
    { id: 'ko:vocab:wol', hangul: '월', romanization: 'wol', pos: 'suffix', gloss: { vi: 'tháng (삼월 = tháng 3)' }, origin: 'sino', example: { ko: '삼월이에요.', vi: 'Là tháng 3.' } },
    { id: 'ko:vocab:yuwol', hangul: '유월', romanization: 'yuwol', pos: 'noun', gloss: { vi: 'tháng 6 (không nói 육월)' }, origin: 'sino', example: { ko: '유월이에요.', vi: 'Là tháng 6.' } },
    { id: 'ko:vocab:siwol', hangul: '시월', romanization: 'siwol', pos: 'noun', gloss: { vi: 'tháng 10 (không nói 십월)' }, origin: 'sino', example: { ko: '시월이에요.', vi: 'Là tháng 10.' } },
  ]),
  // ---------------------------------------------------------------- D12 · t3-dates
  ...rows(T3, 't3-dates', [
    { id: 'ko:vocab:saengil', hangul: '생일', romanization: 'saengil', pos: 'noun', gloss: { vi: 'sinh nhật' }, origin: 'sino', example: { ko: '제 생일은 오월 오 일이에요.', vi: 'Sinh nhật của tôi là ngày 5 tháng 5.' } },
    { id: 'ko:vocab:myeochil', hangul: '며칠', romanization: 'myeochil', pos: 'noun', gloss: { vi: 'ngày mấy (hỏi ngày trong tháng)' }, origin: 'native', example: { ko: '생일이 몇 월 며칠이에요?', vi: 'Sinh nhật của bạn là ngày mấy tháng mấy?' } },
    { id: 'ko:vocab:naljja', hangul: '날짜', romanization: 'naljja', pos: 'noun', gloss: { vi: 'ngày tháng, ngày (trên lịch)' }, origin: 'mixed', example: { ko: '날짜가 며칠이에요?', vi: 'Ngày tháng là ngày mấy?' } },
    { id: 'ko:vocab:ginyeomil', hangul: '기념일', romanization: 'ginyeomil', pos: 'noun', gloss: { vi: 'ngày kỷ niệm' }, origin: 'sino', example: { ko: '제 기념일은 시월 구 일이에요.', vi: 'Ngày kỷ niệm của tôi là ngày 9 tháng 10.' } },
  ]),
];

/** Every TOPIK 1 word, in unit order. */
export const topik1VocabManifest: readonly Topik1VocabRow[] = [...t1Rows, ...t2Rows, ...t3Rows, ...t4Rows, ...t5Rows, ...t6Rows, ...t7Rows, ...t8Rows, ...t9Rows, ...t10Rows, ...t11Rows, ...t12Rows, ...t13Rows, ...t14Rows, ...t15Rows, ...t17Rows, ...t18Rows, ...t19Rows, ...t22Rows];

/** A grammar point (particle, ending or fixed question pattern) and the lesson of its unit that teaches it. */
export interface GrammarRow {
  readonly id: string;
  readonly unitId: string;
  readonly lessonSlug: string;
  /** The pattern as the lesson states it. */
  readonly pattern: string;
  /** Written forms (particles, endings) a question may use from this lesson on; a form is not a vocabulary id. */
  readonly forms: readonly string[];
  readonly gloss: { readonly vi: string };
  /** Nouns after which a bare form is only a fixed chunk, if the lesson restricts it. */
  readonly note?: string;
}

export const t1GrammarManifest: readonly GrammarRow[] = [
  { id: 'ko:grammar:t1-copula', unitId: T1, lessonSlug: 't1-copula', pattern: 'Danh từ + 이에요 (có patchim) / 예요 (không có patchim)', forms: ['이에요', '예요'], gloss: { vi: 'là (câu lịch sự, kiểu -요)' } },
  { id: 'ko:grammar:t1-copula-question', unitId: T1, lessonSlug: 't1-yes-no', pattern: 'Danh từ + 이에요/예요? (lên giọng) → 네 / 아니요', forms: [], gloss: { vi: 'câu hỏi có/không và cách đáp' } },
  { id: 'ko:grammar:t1-topic-eun-neun', unitId: T1, lessonSlug: 't1-topic', pattern: 'Danh từ + 은 (có patchim) / 는 (không có patchim)', forms: ['은', '는'], gloss: { vi: 'tiểu từ chủ đề: "còn…, về…"' } },
  { id: 'ko:grammar:t1-ireumi-mwoyeyo', unitId: T1, lessonSlug: 't1-ask-name', pattern: 'N이 뭐예요? (N có patchim) → N은 ~이에요/예요', forms: ['이'], gloss: { vi: 'hỏi "N là gì?"' }, note: 'Chỉ học 이 trong cụm này, sau danh từ có patchim; 이/가 học đầy đủ ở T2.' },
  { id: 'ko:grammar:t1-eoneu-nara-saram', unitId: T1, lessonSlug: 't1-which-country', pattern: '어느 나라 사람이에요? → [Nước] 사람이에요', forms: [], gloss: { vi: 'hỏi và nói quốc tịch' } },
];

export const t2GrammarManifest: readonly GrammarRow[] = [
  { id: 'ko:grammar:t2-igeot-geugeot-jeogeot', unitId: T2, lessonSlug: 't2-this-that', pattern: '이것/그것/저것 + 은 + Danh từ + 이에요/예요', forms: [], gloss: { vi: 'cái này / cái đó / cái kia là ...' } },
  { id: 'ko:grammar:t2-mwoyeyo', unitId: T2, lessonSlug: 't2-what-is-this', pattern: '이것은 뭐예요? → N이에요/예요', forms: [], gloss: { vi: 'hỏi và đáp “cái này là gì?”' } },
  { id: 'ko:grammar:t2-i-geu-jeo-noun', unitId: T2, lessonSlug: 't2-determiner', pattern: '이 / 그 / 저 + Danh từ', forms: ['이'], gloss: { vi: 'này / đó / kia đứng trước danh từ' } },
  { id: 'ko:grammar:t2-i-ga-anieyo', unitId: T2, lessonSlug: 't2-not', pattern: 'N이 (có patchim) / N가 (không có patchim) + 아니에요', forms: ['이', '가'], gloss: { vi: 'tiểu từ 이/가 và phủ định “không phải là”' } },
  { id: 'ko:grammar:t2-subject-vs-topic', unitId: T2, lessonSlug: 't2-subject-topic', pattern: '은/는 (chủ đề) ≠ 이/가 (chủ ngữ); 저 → 제가, 누구 → 누가', forms: ['제가', '누가'], gloss: { vi: 'chủ đề 은/는 so với chủ ngữ 이/가' } },
  { id: 'ko:grammar:t2-possessive-ui', unitId: T2, lessonSlug: 't2-possessive', pattern: 'N1의 N2 (N2 của N1)', forms: ['의'], gloss: { vi: 'sở hữu: “của”' }, note: 'Khi nói, 의 thường đọc là [에]; có thể bỏ 의 giữa hai danh từ.' },
  { id: 'ko:grammar:t2-isseoyo-eopseoyo', unitId: T2, lessonSlug: 't2-exist', pattern: 'N이/가 있어요 / 없어요', forms: [], gloss: { vi: 'có / không có' } },
];

export const t3GrammarManifest: readonly GrammarRow[] = [
  { id: 'ko:grammar:t3-sino-digits', unitId: T3, lessonSlug: 't3-digits-1', pattern: '영/공 0 · 일 1 · 이 2 · 삼 3 · 사 4 · 오 5', forms: [], gloss: { vi: 'số Hán-Hàn 0-5' } },
  { id: 'ko:grammar:t3-number-beon', unitId: T3, lessonSlug: 't3-digits-2', pattern: '육 6 · 칠 7 · 팔 8 · 구 9 · 십 10; số + 번 + 이에요/예요', forms: [], gloss: { vi: 'số Hán-Hàn 6-10 và 번 “số...”' } },
  { id: 'ko:grammar:t3-phone-number', unitId: T3, lessonSlug: 't3-phone', pattern: '제 전화번호는 [từng số] + 이에요/예요; 전화번호가 몇 번이에요?', forms: [], gloss: { vi: 'đọc số điện thoại từng số một' } },
  { id: 'ko:grammar:t3-tens', unitId: T3, lessonSlug: 't3-tens', pattern: '[chữ số hàng chục] + 십 + [chữ số hàng đơn vị]; N + 층/호/학년/점', forms: [], gloss: { vi: 'số 11-99 và số + loại từ' } },
  { id: 'ko:grammar:t3-hundreds-thousands', unitId: T3, lessonSlug: 't3-hundreds', pattern: '[chữ số] + 백/천 (100 = 백, 1.000 = 천); N + 원', forms: [], gloss: { vi: 'số trăm, nghìn và tiền won' } },
  { id: 'ko:grammar:t3-ten-thousands', unitId: T3, lessonSlug: 't3-ten-thousands', pattern: '만 10.000 · 십만 100.000 · 백만 1.000.000; N + 원/달러/엔', forms: [], gloss: { vi: 'số vạn và các loại tiền' } },
  { id: 'ko:grammar:t3-year-month', unitId: T3, lessonSlug: 't3-months', pattern: '[số] + 년 · [số] + 월 (유월, 시월)', forms: [], gloss: { vi: 'năm và tháng' }, note: 'Tháng 6 là 유월 (không nói 육월) và tháng 10 là 시월 (không nói 십월).' },
  { id: 'ko:grammar:t3-date', unitId: T3, lessonSlug: 't3-dates', pattern: '[năm] 년 [tháng] 월 [ngày] 일 (từ lớn đến nhỏ); 몇 월 며칠이에요?', forms: [], gloss: { vi: 'ngày tháng năm và hỏi ngày' } },
];
