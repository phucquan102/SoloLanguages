import type { Lesson, LocalizedText, Unit } from '@solo/content-schema';
import type { UnitContent } from '../unit-content.ts';
import { assertSchedule } from '../schedule.ts';
import type { ScheduleRow } from '../schedule.ts';
import {
  dialogue, finishUnit, hangul, ids, introducedBy, item, LISTEN_SENTENCE, mistake, narration, objective, POLITE, questionKit, rule, say,
  sentence, tip, TYPE_SENTENCE, variants, vi, withPassage, wordsOnly,
} from './kit.ts';

/**
 * Unit T3: Sino-Korean numbers. Days 9-12 of stage TOPIK 1, eight main lessons, day 12 closes with the unit checkpoint (4 + 4 + 12).
 * Cloned from T1/T2 (guide D26): narration, objective, `rule`, whole examples, mistakes, tips (pattern = WHY, strategy last), 8-10 practice
 * questions (choose -> recognise -> listen -> produce) and two `-review-` questions of older lessons.
 *
 * Authoring notes (author comments, never shown to learners):
 * - Numerals are single-syllable vocabulary rows (영 공 일 이 삼 사 오 육 칠 팔 구 십 백 천 만); compounds such as 삼십오 or 이천이십육 are not rows. The suite
 *   accepts a token made only of the numeral syllables taught so far (and numeral + 월 once 월 is taught). 이 (“2”) is a homophone of 이 (“này”, T2) and
 *   takes the id `i-two`; 일 is one row for “1” and the day suffix. Hán-Việt echoes (nhất nhị tam ...) are NOT used: plan rule D10.
 * - Numerals in answers (guide D31): a question whose objective is the Sino-Korean WORD (“Viết bằng chữ Hangul”, dictation, the digit drills of D9)
 *   accepts Hangul words only; the Arabic spelling gets a note (`wordsOnly`). A sentence translation whose objective is the sentence (phone number,
 *   price, date) accepts both, written with `variants('{삼천|3000}')`. Spacing is ignored, and a thousands comma (3,000) folds to the same key as 3000.
 * - A number ending in 이 (“2”) is never the end of a copula answer (이이에요 / 이예요 is a spelling question for a native reviewer): phone numbers, prices
 *   and dates in answers end in another numeral or a suffix.
 * - 공 for 0 in phone numbers is taught as the usual reading; 영일영 is accepted too ([Inference]: both occur). 몇 일 is wrong; 며칠 is the word.
 * - No 오늘 (T5) and no 얼마예요? (T8): prices are stated, not asked.
 * - Estimates, not measured: D9-D11 10 + 10 + 6 = 26 min, D12 10 + 10 + 10 (checkpoint) = 30 min.
 */
const FILE = 'languages/ko/src/content/topik1/u3.ts';
const STAGE = 'ko:stage:topik1';
const UNIT = 'ko:unit:t3';
const { meta, choice, typed } = questionKit(FILE);

const digits1 = 't3-digits-1';
const digits2 = 't3-digits-2';
const phone = 't3-phone';
const tens = 't3-tens';
const hundreds = 't3-hundreds';
const tenThousands = 't3-ten-thousands';
const months = 't3-months';
const dates = 't3-dates';

/** Vocabulary ids of the numeral syllables that make up a number written in Hangul (`삼천오백` -> 삼, 천, 오, 백). */
const SINO: Readonly<Record<string, string>> = {
  영: 'yeong', 공: 'gong', 일: 'il', 이: 'i-two', 삼: 'sam', 사: 'sa', 오: 'o', 육: 'yuk', 칠: 'chil', 팔: 'pal', 구: 'gu', 십: 'sip', 백: 'baek', 천: 'cheon', 만: 'man',
};
const num = (digits: string): string[] => ids(...new Set([...digits].flatMap((char) => SINO[char] ?? [])));

export const unit: Unit = {
  id: UNIT, stageId: STAGE, order: 3,
  titles: { vi: 'Số Hán-Hàn: điện thoại, tiền, ngày tháng', en: 'Sino-Korean numbers: phone, money, dates' },
  canDo: [
    { vi: 'Đọc và viết số 0-10 bằng chữ Hangul (영/공, 일 ... 십) và nói “số ...” bằng 번.' },
    { vi: 'Đọc số điện thoại từng số một, hỏi và nói 전화번호가 몇 번이에요?; đọc số 11-99 với 층, 호, 학년, 점.' },
    { vi: 'Đọc số trăm, nghìn, vạn (백, 천, 만) và nói giá tiền với 원, 달러, 엔.' },
    { vi: 'Nói năm, tháng (유월, 시월) và ngày sinh nhật theo thứ tự năm - tháng - ngày, hỏi 몇 월 며칠이에요?' },
  ], ...meta({ declaration: 'unit', item: 't3' }),
};

const rawLessons: readonly Lesson[] = [
  // ======================================================================================== D9 · 1
  {
    id: `ko:lesson:${digits1}`, stageId: STAGE, unitId: UNIT, order: 1, skill: 'vocabulary',
    titles: { vi: 'Số Hán-Hàn 0-5: 영/공, 일, 이, 삼, 사, 오', en: 'Sino-Korean numbers 0-5' },
    vocabIds: introducedBy(UNIT, digits1),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học bộ số đầu tiên của tiếng Hàn. Tiếng Hàn có hai bộ số. Bộ số Hán-Hàn dùng cho số điện thoại, tiền, ngày tháng, số tầng. Bộ số thuần Hàn dùng để đếm đồ vật và bạn sẽ học ở đơn vị sau.'),
          say('Hãy bắt đầu từ số một đến số năm. Nghe và đọc theo.'),
          hangul('일, 이, 삼, 사, 오'),
          say('Mỗi số chỉ có một âm tiết, rất ngắn. Nghe lại thật chậm từng số.'),
          hangul('일, 일'),
          hangul('삼, 삼'),
          say('Số không có hai cách nói. Cách thứ nhất dùng trong toán học và điểm số. Cách thứ hai thường dùng khi đọc số điện thoại. Nghe cả hai.'),
          hangul('영, 공'),
          say('Số điện thoại được đọc từng số một, không gộp thành chục hay trăm. Nghe: không một không, tức là số không, số một, số không.'),
          hangul('공일공, 공일공'),
          say('Nghe thêm một dãy bốn số: ba, năm, hai, một. Tập đọc chậm rồi nhanh dần.'),
          hangul('삼오이일'),
          say('Một lưu ý: số hai viết giống chữ “này” mà bạn đã học, nhưng nghĩa khác hẳn. Bạn phân biệt nhờ vị trí trong câu. Giờ bạn xem ví dụ và nói to từng dãy số.'),
        ],
      }),
      objective({ text: 'Đọc và viết bảy số đầu (영, 공, 일, 이, 삼, 사, 오), đọc một dãy số từng số một, và biết số 0 có hai cách nói.' }),
      rule({
        text: 'Số Hán-Hàn dùng cho số điện thoại, tiền, ngày tháng, số tầng, số phòng. Số 0 đến 5: 영 hoặc 공 (0), 일 (1), 이 (2), 삼 (3), 사 (4), 오 (5). ' +
          '영 dùng trong toán học và điểm số; 공 thường dùng khi đọc số điện thoại. Một dãy số (số điện thoại) đọc từng số một, viết liền: 삼오이일 = 3-5-2-1. ' +
          'Bài này chỉ cần nhận ra và đọc đúng từng số; từ bài sau bạn ghép chúng vào câu.',
        pattern: '영/공 0 · 일 1 · 이 2 · 삼 3 · 사 4 · 오 5',
      }),
      sentence({ text: '일 이 삼 사 오', translation: 'Một, hai, ba, bốn, năm.', vocabIds: ids('il', 'i-two', 'sam', 'sa', 'o') }),
      sentence({ text: '영 / 공', translation: 'Không (toán học, điểm số). / Không (số điện thoại).', vocabIds: ids('yeong', 'gong'), speak: '영 | 공' }),
      sentence({ text: '공일공', translation: 'Không một không (010).', vocabIds: ids('gong', 'il') }),
      sentence({ text: '삼오이일', translation: 'Ba năm hai một (3521).', vocabIds: ids('sam', 'o', 'i-two', 'il') }),
      sentence({ text: '오삼공사', translation: 'Năm ba không bốn (5304).', vocabIds: ids('o', 'sam', 'gong', 'sa') }),
      mistake({
        wrong: '이', right: '일',
        text: 'Số 1 là 일 (có patchim ㄹ), số 2 là 이 (không có patchim). Hai âm này gần nhau nên rất dễ đổi chỗ khi nghe số điện thoại. Hãy nghe kỹ có ㄹ ở cuối hay không.',
      }),
      mistake({
        wrong: '영일영', right: '공일공',
        text: 'Đọc 영일영 cho số 010 không sai nghĩa, nhưng khi đọc số điện thoại người Hàn thường nói 공일공. Hãy tập đọc 공 cho số điện thoại và dành 영 cho toán học và điểm số.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao có hai bộ số? Bộ Hán-Hàn đi cùng đơn vị đo đạc, tiền, ngày tháng, tức là những chỗ cần số lớn hoặc số chính xác; bộ thuần Hàn đi cùng đồ vật đếm được (T4). ' +
          'Gặp số điện thoại, tiền, ngày tháng, tầng, phòng thì dùng bộ này. Đọc số điện thoại từng số một vì mỗi số là một ký hiệu, không phải một lượng.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to số điện thoại của bạn từng số một bằng số Hán-Hàn (viết ra giấy trước, nhìn chữ Hangul để đọc).\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${digits1}-pick-three`, prompt: 'Chọn chữ Hangul của số 3.',
        options: ['사', '삼', '이'], correctIndex: 1, vocabIds: [...ids('sa', 'sam'), ...num('이')],
        explanation: '삼 là số 3. 사 là số 4; 이 là số 2.',
      }),
      choice({
        key: `${digits1}-pick-five`, prompt: 'Chọn chữ Hangul của số 5.',
        options: ['오', '사', '일'], correctIndex: 0, vocabIds: ids('o', 'sa', 'il'),
        explanation: '오 là số 5. 사 là số 4; 일 là số 1.',
      }),
      choice({
        key: `${digits1}-pick-zero`, prompt: 'Số 0 có hai cách đọc. Chọn cặp đúng.',
        options: [vi('삼 hoặc 사'), vi('일 hoặc 이'), vi('영 hoặc 공')], correctIndex: 2, vocabIds: ids('sam', 'sa', 'il', 'i-two', 'yeong', 'gong'),
        explanation: '영 và 공 đều là số 0 (영 trong toán học và điểm số, 공 khi đọc số điện thoại). 삼, 사 là 3, 4; 일, 이 là 1, 2.',
      }),
      choice({
        key: `${digits1}-listen-digits`, prompt: LISTEN_SENTENCE,
        options: ['삼이오일', '삼오일이', '삼오이일'], correctIndex: 2, vocabIds: [...ids('sam', 'o', 'il'), ...num('이')],
        listen: { speak: '삼오이일', fallback: 'Chọn dãy chữ đọc đúng số 3-5-2-1.' },
        explanation: 'Dãy nghe là 삼오이일 (3-5-2-1). 삼오일이 là 3-5-1-2; 삼이오일 là 3-2-5-1.',
      }),
      typed({
        key: `${digits1}-listen-write`, prompt: TYPE_SENTENCE, answers: ['오이일사'], mode: 'hangul', vocabIds: [...ids('o', 'il', 'sa'), ...num('이')],
        listen: { speak: '오이일사', fallback: 'Gõ bằng chữ Hangul dãy số 5-2-1-4, từng số một.' }, nearMisses: wordsOnly('5214'),
        explanation: '오이일사 = 5-2-1-4: 오 (5), 이 (2), 일 (1), 사 (4).',
      }),
      typed({
        key: `${digits1}-write-351`, prompt: 'Viết bằng chữ Hangul, từng số một: 3 5 1.', answers: ['삼오일'], mode: 'hangul', vocabIds: ids('sam', 'o', 'il'),
        nearMisses: wordsOnly('351'),
        explanation: '3 = 삼, 5 = 오, 1 = 일: 삼오일.',
      }),
      typed({
        key: `${digits1}-write-010`, prompt: 'Viết bằng chữ Hangul, đọc như trong số điện thoại: 0 1 0.', answers: ['공일공', '영일영'], mode: 'hangul', vocabIds: ids('gong', 'yeong', 'il'),
        nearMisses: wordsOnly('010'),
        explanation: '0 = 공 (hoặc 영), 1 = 일: 공일공. Số điện thoại thường đọc 공.',
      }),
      typed({
        key: `${digits1}-write-412`, prompt: 'Viết bằng chữ Hangul, từng số một: 4 1 2.', answers: ['사일이'], mode: 'hangul', vocabIds: ids('sa', 'il', 'i-two'),
        nearMisses: wordsOnly('412'),
        explanation: '4 = 사, 1 = 일, 2 = 이: 사일이.',
      }),
      withPassage(choice({
        key: `${digits1}-review-passage`, prompt: 'Ôn bài T2: người viết KHÔNG có gì?',
        options: [vi('Tủ lạnh và cuộc hẹn'), vi('Lịch và thời gian'), vi('Lịch và tủ lạnh')], correctIndex: 0,
        vocabIds: ids('jeo', 'dallyeok', 'geurigo', 'naengjanggo', 'sigan', 'yaksok', 'isseoyo', 'eopseoyo'),
        explanation: 'Đoạn nói 냉장고가 없어요 (không có tủ lạnh) và 약속이 없어요 (không có hẹn). Người viết có lịch và có thời gian.',
      }), '저는 달력이 있어요. 그리고 냉장고가 없어요. 시간이 있어요. 약속이 없어요.'),
      typed({
        key: `${digits1}-review-money`, prompt: `Ôn bài T2: dịch ${POLITE}: “Tôi không có tiền.”`, answers: variants('{저는|} 돈이 없어요'), mode: 'hangul', vocabIds: ids('jeo', 'don', 'eopseoyo'),
        explanation: '돈 có patchim ㄴ nên dùng 이: 돈이 없어요. Có thể thêm 저는.',
      }),
    ], ...meta({ declaration: 'lessons', item: digits1 }),
  },
  // ======================================================================================== D9 · 2
  {
    id: `ko:lesson:${digits2}`, stageId: STAGE, unitId: UNIT, order: 2, skill: 'vocabulary',
    titles: { vi: 'Số Hán-Hàn 6-10 và 번 “số ...”', en: 'Sino-Korean numbers 6-10 and 번 (“number ...”)' },
    vocabIds: introducedBy(UNIT, digits2),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học nốt năm số cuối từ sáu đến mười. Nghe và đọc theo.'),
          hangul('육, 칠, 팔, 구, 십'),
          say('Nghe lại từng số, chú ý số sáu và số bảy có patchim, còn số chín thì không.'),
          hangul('육, 육'),
          hangul('구, 구'),
          say('Số mười là số lớn đầu tiên. Từ bài sau bạn sẽ dùng nó để ghép số mười một, hai mươi và các số lớn hơn.'),
          say('Hôm nay bạn cũng học một từ rất hữu ích. Nó đứng sau số và nghĩa là “số ...”, như số 3, số 7. Từ này kết thúc bằng patchim nên đuôi “là” là dạng dài. Nghe: đây là số ba.'),
          hangul('이것은 삼 번이에요, 이것은 삼 번이에요'),
          say('Chú ý thứ tự: số đứng trước, rồi mới đến từ chỉ số. Tiếng Việt nói “số ba”, tiếng Hàn đảo lại. Nghe thêm: kia là số mười.'),
          hangul('저것은 십 번이에요'),
          say('Cuối cùng là một đoạn hội thoại ngắn: kia là số sáu à? Không, là số bảy. Giờ bạn xem ví dụ và nói to từng câu.'),
        ],
      }),
      objective({ text: 'Đọc và viết năm số 6-10 (육, 칠, 팔, 구, 십) và nói “số ...” bằng số + 번 + 이에요.' }),
      rule({
        text: 'Số 6 đến 10: 육 (6), 칠 (7), 팔 (8), 구 (9), 십 (10). 번 đứng SAU số và nghĩa là “số ...”: 삼 번 = số 3. ' +
          '번 có patchim ㄴ nên đuôi “là” là 이에요: 삼 번이에요 (là số 3). Chủ đề 이것은 / 저것은 chọn 은 như bài T2. ' +
          'Thứ tự khác tiếng Việt: số trước, 번 sau (삼 번, không phải 번 삼).',
        pattern: '육 6 · 칠 7 · 팔 8 · 구 9 · 십 10; số + 번 + 이에요',
      }),
      sentence({ text: '육 칠 팔 구 십', translation: 'Sáu, bảy, tám, chín, mười.', vocabIds: ids('yuk', 'chil', 'pal', 'gu', 'sip') }),
      sentence({ text: '이것은 삼 번이에요', translation: 'Đây là số 3.', vocabIds: ids('beon') }),
      sentence({ text: '저것은 십 번이에요 / 그것은 구 번이에요', translation: 'Kia là số 10. / Đó là số 9.', speak: '저것은 십 번이에요 | 그것은 구 번이에요' }),
      dialogue({
        lines: [{ who: 'A', ko: '저것은 육 번이에요?', vi: 'Kia là số 6 à?' }, { who: 'B', ko: '아니요, 칠 번이에요.', vi: 'Không, là số 7.' }],
      }),
      sentence({ text: '공일공 육칠팔구', translation: 'Không một không sáu bảy tám chín (0106789).' }),
      mistake({
        wrong: '번 삼이에요', right: '삼 번이에요',
        text: 'Tiếng Việt nói “số ba”, nên người học hay đặt 번 trước số. Tiếng Hàn đặt số TRƯỚC: 삼 번, và đuôi theo patchim của 번.',
      }),
      mistake({
        wrong: '삼 번예요', right: '삼 번이에요',
        text: '번 kết thúc bằng ㄴ (patchim) nên đuôi “là” là 이에요, không phải 예요. Quy tắc chọn đuôi vẫn nhìn chữ cuối: 번 có patchim.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao có 번? Vì số Hán-Hàn đi kèm một từ chỉ loại; 번 là từ chỉ “số thứ tự, số hiệu”. Số đứng trước từ chỉ loại (삼 번, 십 번), giống như bài sau bạn sẽ ghép 층, 호, 원 sau số. ' +
          'Đuôi “là” luôn nhìn chữ cuối của cả cụm: 번 có patchim nên 이에요.',
      }),
      tip({
        variant: 'compare',
        text: '“Số ba” trong tiếng Việt gần với 삼 번 về nghĩa, nhưng thứ tự khác: tiếng Việt đặt chữ “số” trước, tiếng Hàn đặt số trước rồi mới đến 번.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đếm từ 일 đến 십 thành tiếng ba lần, rồi đọc ngược lại.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${digits2}-pick-six`, prompt: 'Chọn chữ Hangul của số 6.',
        options: ['칠', '육', '팔'], correctIndex: 1, vocabIds: ids('chil', 'yuk', 'pal'),
        explanation: '육 là số 6. 칠 là số 7; 팔 là số 8.',
      }),
      choice({
        key: `${digits2}-pick-nine`, prompt: 'Chọn chữ Hangul của số 9.',
        options: ['십', '팔', '구'], correctIndex: 2, vocabIds: ids('sip', 'pal', 'gu'),
        explanation: '구 là số 9. 십 là số 10; 팔 là số 8.',
      }),
      choice({
        key: `${digits2}-meaning-seven`, prompt: '칠 번이에요 có nghĩa là gì?',
        options: [vi('Là số 7.'), vi('Là số 8.'), vi('Là số 6.')], correctIndex: 0, vocabIds: ids('chil', 'beon'),
        explanation: '칠 là 7 và 번 là “số ...”, nên 칠 번이에요 là “là số 7”. 팔 là 8; 육 là 6.',
      }),
      choice({
        key: `${digits2}-listen-eight`, prompt: LISTEN_SENTENCE,
        options: ['이것은 칠 번이에요', '이것은 팔 번이에요', '이것은 육 번이에요'], correctIndex: 1, vocabIds: ids('chil', 'pal', 'yuk', 'beon'),
        listen: { speak: '이것은 팔 번이에요', fallback: 'Chọn câu có nghĩa “Đây là số 8.”' },
        explanation: 'Câu nghe là 이것은 팔 번이에요 (đây là số 8). 칠 là 7; 육 là 6.',
      }),
      typed({
        key: `${digits2}-listen-nine`, prompt: TYPE_SENTENCE, answers: ['저것은 구 번이에요'], mode: 'hangul', vocabIds: ids('gu', 'beon'),
        listen: { speak: '저것은 구 번이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Kia là số 9.” (câu lịch sự, kiểu thân thiện), số viết bằng chữ.' }, nearMisses: wordsOnly('저것은 9 번이에요'),
        explanation: '저것은 구 번이에요: 번 có patchim ㄴ nên dùng 이에요.',
      }),
      typed({
        key: `${digits2}-translate-six`, prompt: `Dịch sang tiếng Hàn ${POLITE}, số viết bằng chữ: “Đây là số 6.”`, answers: ['이것은 육 번이에요'], mode: 'hangul', vocabIds: ids('yuk', 'beon'),
        nearMisses: wordsOnly('이것은 6 번이에요'),
        explanation: '이것은 육 번이에요: 육 (6) + 번, rồi 이에요.',
      }),
      typed({
        key: `${digits2}-translate-ten`, prompt: `Dịch sang tiếng Hàn ${POLITE}, số viết bằng chữ: “Kia là số 10.”`, answers: ['저것은 십 번이에요'], mode: 'hangul', vocabIds: ids('sip', 'beon'),
        nearMisses: wordsOnly('저것은 10 번이에요'),
        explanation: '저것은 십 번이에요: 십 (10) + 번, rồi 이에요.',
      }),
      typed({
        key: `${digits2}-write-789`, prompt: 'Viết bằng chữ Hangul, từng số một: 7 8 9.', answers: ['칠팔구'], mode: 'hangul', vocabIds: ids('chil', 'pal', 'gu'),
        nearMisses: wordsOnly('789'),
        explanation: '7 = 칠, 8 = 팔, 9 = 구: 칠팔구.',
      }),
      withPassage(choice({
        key: `${digits2}-review-passage`, prompt: 'Ôn bài T2: cái nào là của tôi?',
        options: [vi('Bức tranh'), vi('Cái cốc'), vi('Quyển từ điển')], correctIndex: 2,
        vocabIds: ids('i', 'sajeon', 'je', 'geu', 'geurim', 'juin', 'chingu', 'keop'),
        explanation: 'Đoạn nói 이 사전은 제 사전이에요: quyển từ điển là của tôi. Chủ bức tranh và cái cốc là bạn tôi.',
      }), '이 사전은 제 사전이에요. 그 그림의 주인은 친구예요. 이 컵은 친구의 컵이에요.'),
      typed({
        key: `${digits2}-review-who`, speechAct: 'question', prompt: `Ôn bài T2: dịch ${POLITE}: “Người này là ai?”`, answers: ['이 사람은 누구예요'], mode: 'hangul', vocabIds: ids('i', 'saram', 'nugu'),
        explanation: '이 사람 + 은, 누구예요: 이 사람은 누구예요?',
      }),
    ], ...meta({ declaration: 'lessons', item: digits2 }),
  },
  // ======================================================================================== D10 · 1
  {
    id: `ko:lesson:${phone}`, stageId: STAGE, unitId: UNIT, order: 3, skill: 'grammar',
    titles: { vi: 'Số điện thoại: 전화번호가 몇 번이에요?', en: 'Phone numbers: 전화번호가 몇 번이에요?' },
    vocabIds: introducedBy(UNIT, phone),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn dùng các số vừa học để nói số điện thoại. Đây là lúc số Hán-Hàn hữu ích nhất. Trước hết là ba từ mới: điện thoại, số, và số điện thoại.'),
          hangul('전화, 번호'),
          hangul('전화번호, 전화번호'),
          say('Muốn hỏi “số điện thoại của bạn là số mấy”, bạn dùng một từ hỏi số mới nghĩa là “mấy”. Từ này đứng trước chữ chỉ số, như bạn đã học ở bài trước. Nghe câu hỏi.'),
          hangul('전화번호가 몇 번이에요, 전화번호가 몇 번이에요'),
          say('Để trả lời, bạn đọc từng số một, ngắt thành các nhóm cho dễ nghe. Số cuối quyết định đuôi “là”. Nghe câu trả lời đầy đủ.'),
          hangul('제 전화번호는 공일공 일이삼사 오육칠팔이에요'),
          say('Số tám có patchim nên đuôi là dạng dài. Còn nếu số cuối là bốn, năm hoặc chín, những số không có patchim, thì đuôi là dạng ngắn. Nghe ví dụ số cuối là chín.'),
          hangul('공일공 이삼사오 육칠팔구예요'),
          say('Hai từ nữa dùng cùng chủ đề liên lạc: tin nhắn và email. Nghe hai từ này.'),
          hangul('문자, 이메일'),
          say('Giờ bạn xem ví dụ và hội thoại ngắn, rồi đọc to cả số điện thoại của mình.'),
        ],
      }),
      objective({ text: 'Hỏi 전화번호가 몇 번이에요?, đọc số điện thoại từng số một và chọn đuôi 이에요/예요 theo số cuối, với sáu từ mới.' }),
      rule({
        text: 'Hỏi: 전화번호가 몇 번이에요? (몇 = “mấy”, đứng trước 번; cũng nói được 전화번호가 뭐예요?). Đáp: 제 전화번호는 [từng số] + 이에요/예요. ' +
          'Đọc từng số một, ngắt nhóm 3-4-4. Đuôi theo số cuối: có patchim (영, 공, 일, 삼, 육, 칠, 팔, 십) → 이에요; không có patchim (사, 오, 구) → 예요. ' +
          '(Số cuối 이 [2] là chỗ cần hỏi giáo viên bản ngữ, nên bài này tránh nó.) 전화 = điện thoại; 번호 = số; 전화번호 = số điện thoại.',
        pattern: '제 전화번호는 [từng số] + 이에요/예요. / 전화번호가 몇 번이에요?',
      }),
      sentence({ text: '제 전화번호는 공일공 일이삼사 오육칠팔이에요', translation: 'Số điện thoại của tôi là 010-1234-5678.', vocabIds: ids('jeonhwabeonho') }),
      sentence({ text: '전화가 있어요 / 번호가 없어요', translation: 'Có điện thoại. / Không có số.', vocabIds: ids('jeonhwa', 'beonho'), speak: '전화가 있어요 | 번호가 없어요' }),
      sentence({ text: '문자가 없어요 / 저는 이메일이 있어요', translation: 'Không có tin nhắn. / Tôi có email.', vocabIds: ids('munja', 'imeil'), speak: '문자가 없어요 | 저는 이메일이 있어요' }),
      dialogue({
        lines: [{ who: 'A', ko: '전화번호가 몇 번이에요?', vi: 'Số điện thoại của bạn là số mấy?' }, { who: 'B', ko: '공일공 구팔칠육 오사삼칠이에요.', vi: 'Là 010-9876-5437.' }],
        vocabIds: ids('myeot'),
      }),
      sentence({ text: '공일공 이삼사오 육칠팔구예요', translation: 'Là 010-2345-6789.' }),
      mistake({
        wrong: '제 전화번호는 공일공 오육칠팔예요', right: '제 전화번호는 공일공 오육칠팔이에요',
        text: 'Số cuối 팔 có patchim ㄹ nên đuôi là 이에요. Đuôi 예요 chỉ dùng sau số cuối không có patchim như 사, 오, 구.',
      }),
      mistake({
        wrong: '전화번호가 몇이에요?', right: '전화번호가 몇 번이에요?',
        text: '몇 là từ “mấy” và cần chữ chỉ số theo sau: 몇 번 (số mấy). Nói 몇이에요 một mình nghe thiếu mất “số”.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao đọc từng số? Số điện thoại là một dãy ký hiệu, không phải một lượng, nên không gộp thành chục hay trăm. Đuôi “là” vẫn theo quy tắc cũ: nhìn chữ cuối cùng của câu, có patchim thì 이에요, không thì 예요.',
      }),
      tip({
        variant: 'articulation',
        text: 'Hai từ đổi cách đọc: 전화번호 khi nói nhanh đọc là [전화버노] (phát âm chuẩn là [전화번호]) (ㅎ trong 번호 nhẹ đi, ㄴ nối sang) và 문자 đọc là [문짜] (ㅈ sau ㄴ nghe căng hơn). Học như hai từ riêng, nghe hai lần rồi đọc theo.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Viết số điện thoại của bạn bằng chữ Hangul, ngắt nhóm 3-4-4, rồi đọc to cả câu 제 전화번호는 ...\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${phone}-pick-question`, prompt: 'Chọn câu hỏi đúng, nghĩa là “Số điện thoại của bạn là số mấy?”',
        options: ['전화번호가 몇이에요?', '전화번호가 몇 번이에요?', '전화번호가 몇 번예요?'], correctIndex: 1, vocabIds: ids('jeonhwabeonho', 'jeonhwa', 'beonho', 'myeot', 'beon'),
        explanation: '몇 번 là “số mấy” và 번 có patchim nên dùng 이에요. 몇이에요 thiếu 번; 번예요 thiếu 이.',
      }),
      choice({
        key: `${phone}-pick-reading`, prompt: 'Chọn cách đọc đúng số điện thoại 010-3254-9876, từng số một.',
        options: ['공일공 삼십이 오사 구팔칠육', '공일공 삼이오사 구팔칠', '공일공 삼이오사 구팔칠육'], correctIndex: 2, vocabIds: [...ids('gong', 'il', 'sam', 'sa', 'o', 'gu', 'pal', 'chil', 'yuk', 'sip'), ...num('이')],
        explanation: 'Mỗi số đọc riêng: 3 2 5 4 → 삼이오사; 9 8 7 6 → 구팔칠육. Một đáp án thêm 십 (gộp chục), một đáp án thiếu số 6 ở cuối.',
      }),
      choice({
        key: `${phone}-meaning-dialogue`, prompt: 'A: 전화번호가 몇 번이에요? B: 공일공 일이삼사 오육칠팔이에요. — Chọn ý đúng.',
        options: [vi('B nói số điện thoại của mình là 010-1234-5678.'), vi('B hỏi số điện thoại của A.'), vi('B nói mình không có điện thoại.')], correctIndex: 0,
        vocabIds: ids('jeonhwabeonho', 'jeonhwa', 'beonho', 'myeot'),
        explanation: 'A hỏi số điện thoại, B đọc từng số: 공일공 일이삼사 오육칠팔. 이에요 ở cuối vì 팔 có patchim.',
      }),
      choice({
        key: `${phone}-listen-email`, prompt: LISTEN_SENTENCE,
        options: ['저는 문자가 있어요', '저는 이메일이 있어요', '저는 전화가 있어요'], correctIndex: 1, vocabIds: ids('jeo', 'munja', 'imeil', 'jeonhwa'),
        listen: { speak: '저는 이메일이 있어요', fallback: 'Chọn câu có nghĩa “Tôi có email.”' },
        explanation: 'Câu nghe là 저는 이메일이 있어요 (tôi có email). 문자 là tin nhắn; 전화 là điện thoại.',
      }),
      typed({
        key: `${phone}-listen-ask`, prompt: TYPE_SENTENCE, answers: ['전화번호가 몇 번이에요'], mode: 'hangul', vocabIds: ids('jeonhwabeonho', 'jeonhwa', 'beonho', 'myeot', 'beon'),
        listen: { speak: '전화번호가 몇 번이에요', fallback: 'Gõ bằng Hangul câu hỏi “Số điện thoại của bạn là số mấy?” (câu lịch sự, kiểu thân thiện)' },
        explanation: '전화번호가 몇 번이에요: 몇 번 + 이에요 (번 có patchim).',
      }),
      typed({
        key: `${phone}-translate-number`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Số điện thoại của tôi là 010-1234-5678.”`,
        answers: variants('제 전화번호는 {공일공 일이삼사 오육칠팔|영일영 일이삼사 오육칠팔|010 1234 5678|010-1234-5678}이에요'), mode: 'hangul',
        vocabIds: [...ids('je', 'jeonhwabeonho', 'jeonhwa', 'beonho', 'yeong'), ...num('공일이삼사오육칠팔')],
        explanation: '제 전화번호는 + từng số (공일공 일이삼사 오육칠팔) + 이에요 (팔 có patchim). Viết bằng chữ số cũng được ở câu này.',
      }),
      typed({
        key: `${phone}-translate-ask`, speechAct: 'question', prompt: `Dịch sang tiếng Hàn ${POLITE}: “Số điện thoại của bạn là số mấy?”`, answers: ['전화번호가 몇 번이에요', '전화번호가 뭐예요'], mode: 'hangul',
        vocabIds: ids('jeonhwabeonho', 'jeonhwa', 'beonho', 'myeot'),
        explanation: '전화번호가 몇 번이에요? hoặc 전화번호가 뭐예요? (뭐 + 예요).',
      }),
      typed({
        key: `${phone}-translate-have`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ: “Không có tin nhắn. Có email.”`,
        answers: variants('{저는|} 문자가 없어요 {저는|} 이메일이 있어요'), mode: 'hangul', vocabIds: ids('munja', 'imeil', 'eopseoyo', 'isseoyo'),
        explanation: '문자 không có patchim nên dùng 가; 이메일 có patchim ㄹ nên dùng 이: 문자가 없어요, 이메일이 있어요.',
      }),

      withPassage(choice({
        key: `${phone}-review-passage`, prompt: 'Ôn bài T2: người viết có gì?',
        options: [vi('Câu hỏi'), vi('Tiền'), vi('Máy điều hòa')], correctIndex: 0,
        vocabIds: ids('jeo', 'jilmun', 'geurigo', 'don', 'eeokeon', 'isseoyo', 'eopseoyo'),
        explanation: 'Đoạn nói 질문이 있어요: người viết có câu hỏi. Họ không có tiền (돈이 없어요) và không có máy điều hòa.',
      }), '저는 질문이 있어요. 그리고 돈이 없어요. 에어컨이 없어요.'),
      typed({
        key: `${phone}-review-homework`, prompt: `Ôn bài T2: dịch ${POLITE}: “Đây là bài tập tiếng Anh.”`, answers: ['이것은 영어 숙제예요'], mode: 'hangul', vocabIds: ids('igeot', 'yeongeo', 'sukje'),
        explanation: '이것은 + 영어 숙제 (bài tập tiếng Anh) + 예요: 숙제 không có patchim.',
      }),
    ], ...meta({ declaration: 'lessons', item: phone }),
  },
  // ======================================================================================== D10 · 2
  {
    id: `ko:lesson:${tens}`, stageId: STAGE, unitId: UNIT, order: 4, skill: 'grammar',
    titles: { vi: 'Số 11-99 và 층, 호, 학년, 점', en: 'Numbers 11-99 and 층, 호, 학년, 점' },
    vocabIds: introducedBy(UNIT, tens),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn đọc số từ mười một đến chín mươi chín. Quy tắc rất đều: chữ số hàng chục, rồi chữ chỉ mười, rồi chữ số hàng đơn vị.'),
          say('Số mười một là mười cộng một. Số mười hai là mười cộng hai. Nghe.'),
          hangul('십일, 십이'),
          say('Số hai mươi là hai nhân mười, nên chữ số đứng trước chữ mười. Số hai mươi lăm thêm số năm ở sau. Nghe, rồi nghe thêm số ba mươi bảy và chín mươi chín.'),
          hangul('이십, 이십오'),
          hangul('삼십칠, 구십구'),
          say('Lưu ý số mười một mình thì chỉ nói chữ mười, không thêm số một đứng trước.'),
          say('Giờ bạn học bốn từ đi sau số, như bài trước bạn đã học một từ. Từ thứ nhất nghĩa là tầng, từ thứ hai là số phòng, từ thứ ba là năm học, từ thứ tư là điểm. Nghe ba cụm.'),
          hangul('삼 층이에요, 삼 층이에요'),
          hangul('십이 호예요'),
          hangul('저는 삼 학년이에요'),
          say('Và điểm số, với từ điểm số và từ điểm: điểm số là tám mươi lăm điểm. Nghe.'),
          hangul('점수가 팔십오 점이에요, 점수가 팔십오 점이에요'),
          say('Chú ý đuôi: từ số phòng kết thúc bằng nguyên âm nên đuôi là dạng ngắn, còn các từ kia có patchim nên đuôi là dạng dài. Giờ bạn xem ví dụ và nói to.'),
        ],
      }),
      objective({ text: 'Đọc số 11-99 (chục + 십 + đơn vị), và dùng 층, 호, 학년, 점, 점수 sau số, chọn đúng đuôi 이에요/예요.' }),
      rule({
        text: 'Số 11 đến 99: [chữ số hàng chục] + 십 + [chữ số hàng đơn vị]. 10 = 십, 11 = 십일, 20 = 이십, 25 = 이십오, 37 = 삼십칠, 99 = 구십구. ' +
          '10 chỉ là 십 (không nói 일십); 11 là 십일 (không nói 일십일). Từ chỉ loại đứng SAU số: 층 (tầng), 호 (số phòng), 학년 (năm học), 점 (điểm). 점수 là “điểm số”. ' +
          'Đuôi “là” theo chữ cuối: 층, 학년, 점 có patchim → 이에요; 호 không có patchim → 예요.',
        pattern: '[chữ số hàng chục] + 십 + [chữ số hàng đơn vị]; số + 층/호/학년/점 + 이에요/예요',
      }),
      sentence({ text: '십 십일 십이 이십 이십오 삼십칠 구십구', translation: 'Mười, mười một, mười hai, hai mươi, hai mươi lăm, ba mươi bảy, chín mươi chín.' }),
      sentence({ text: '삼 층이에요', translation: 'Là tầng 3.', vocabIds: ids('cheung') }),
      sentence({ text: '저는 삼 학년이에요 / 십이 호예요', translation: 'Tôi học năm thứ ba. / Là phòng 12.', vocabIds: ids('hangnyeon', 'ho'), speak: '저는 삼 학년이에요 | 십이 호예요' }),
      dialogue({
        lines: [{ who: 'A', ko: '점수가 몇 점이에요?', vi: 'Điểm số của bạn là bao nhiêu điểm?' }, { who: 'B', ko: '구십오 점이에요.', vi: 'Là 95 điểm.' }],
        vocabIds: ids('jeomsu', 'jeom'),
      }),
      sentence({ text: '이십오 번이에요 / 삼십칠 번이에요', translation: 'Là số 25. / Là số 37.', speak: '이십오 번이에요 | 삼십칠 번이에요' }),
      mistake({
        wrong: '점수가 이오 점이에요', right: '점수가 이십오 점이에요',
        text: 'Điểm 25 là số lượng, không phải số điện thoại, nên đọc 이십오 (hai mười năm), không đọc từng số 이오. Từng số một chỉ dùng cho số điện thoại.',
      }),
      mistake({
        wrong: '일십 층이에요', right: '십 층이에요',
        text: 'Tầng 10 chỉ là 십, không thêm 일 phía trước (không nói 일십). Số 11 cũng là 십일, không phải 일십일.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao quy tắc đều? Vì số Hán-Hàn đọc theo giá trị vị trí: chữ số chục nhân 십 (mười), cộng chữ số đơn vị. 이십오 = 2 × 10 + 5. ' +
          'Hãy đọc số theo thứ tự trái sang phải, từng phần một, và 십 luôn đứng giữa chữ số chục và chữ số đơn vị.',
      }),
      tip({
        variant: 'articulation',
        text: 'Hai từ đổi cách đọc: 학년 đọc là [항년] (ㄱ + ㄴ thành ㅇ + ㄴ) và 점수 đọc là [점쑤] (ㅅ sau ㅁ nghe căng hơn). Một vài số ghép cũng nối âm: 십일 đọc là [시빌], 십이 là [시비], 십오 là [시보]. Học như các từ riêng.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to số tầng, số phòng và năm học (학년) của bạn bằng số Hán-Hàn.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${tens}-pick-score`, prompt: 'Chọn cách đọc đúng: 25 điểm.',
        options: ['이오 점', '이십오 점', '오십이 점'], correctIndex: 1, vocabIds: [...ids('jeom', 'sip'), ...num('이오')],
        explanation: '25 = 2 × 10 + 5 → 이십오. 이오 đọc từng số (như số điện thoại); 오십이 là 52.',
      }),
      choice({
        key: `${tens}-pick-room`, prompt: 'Số phòng 10 đọc là gì?',
        options: ['십일 호', '일십 호', '십 호'], correctIndex: 2, vocabIds: ids('ho', 'sip', 'il'),
        explanation: '10 chỉ là 십 nên số phòng 10 là 십 호. 십일 là 11; 일십 là cách nói sai.',
      }),
      choice({
        key: `${tens}-meaning-floor`, prompt: 'A: 몇 층이에요? B: 삼 층이에요. — Chọn ý đúng của B.',
        options: [vi('Là tầng 3.'), vi('Đó là phòng số 3.'), vi('Đó là năm học thứ ba.')], correctIndex: 0, vocabIds: ids('myeot', 'cheung', 'sam'),
        explanation: '층 là tầng nên 삼 층이에요 là “là tầng 3”. 호 là số phòng; 학년 là năm học.',
      }),
      choice({
        key: `${tens}-listen-grade`, prompt: LISTEN_SENTENCE,
        options: ['저는 삼 학년이에요', '저는 이 학년이에요', '저는 일 학년이에요'], correctIndex: 1, vocabIds: [...ids('jeo', 'hangnyeon', 'sam', 'il'), ...num('이')],
        listen: { speak: '저는 이 학년이에요', fallback: 'Chọn câu có nghĩa “Tôi học năm thứ hai.”' },
        explanation: 'Câu nghe là 저는 이 학년이에요 (tôi học năm thứ hai). 삼 là 3; 일 là 1.',
      }),
      typed({
        key: `${tens}-listen-score`, prompt: TYPE_SENTENCE, answers: variants('점수가 구십오 점이에요'), mode: 'hangul', vocabIds: [...ids('jeomsu', 'jeom', 'gu', 'o', 'sip')],
        listen: { speak: '점수가 구십오 점이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Điểm số là 95 điểm.” (câu lịch sự, kiểu thân thiện), số viết bằng chữ.' }, nearMisses: wordsOnly('점수가 95 점이에요'),
        explanation: '점수가 구십오 점이에요: 구십오 = 9 × 10 + 5, và 점 có patchim ㅁ nên dùng 이에요.',
      }),
      typed({
        key: `${tens}-write-floor`, prompt: 'Viết bằng chữ Hangul: 20 tầng.', answers: ['이십 층'], mode: 'hangul', vocabIds: [...ids('cheung', 'sip'), ...num('이')], nearMisses: wordsOnly('20 층', '20층'),
        explanation: '20 = 이십 (2 × 10), rồi 층: 이십 층.',
      }),
      typed({
        key: `${tens}-write-room`, prompt: 'Viết bằng chữ Hangul: phòng 12.', answers: ['십이 호'], mode: 'hangul', vocabIds: [...ids('ho', 'sip'), ...num('이')], nearMisses: wordsOnly('12 호', '12호'),
        explanation: '12 = 십이 (10 + 2), rồi 호: 십이 호.',
      }),
      typed({
        key: `${tens}-translate-score`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Điểm số là 85 điểm. Tôi học năm thứ ba.”`,
        answers: variants('점수가 {팔십오|85} 점이에요 {저는|} 삼 학년이에요'), mode: 'hangul', vocabIds: [...ids('jeomsu', 'jeom', 'hangnyeon', 'sam'), ...num('팔십오')],
        explanation: '점수가 팔십오 점이에요 (85 = 8 × 10 + 5), rồi 삼 학년이에요 (학년 có patchim). Viết 85 bằng chữ số cũng được ở câu này.',
      }),
      withPassage(choice({
        key: `${tens}-review-passage`, prompt: 'Ôn bài T2: cái nào là bài tập về nhà?',
        options: ['이것', '저것', '그것'], correctIndex: 2, vocabIds: ids('igeot', 'geugeot', 'jeogeot', 'yeongeo', 'sukje', 'siheom', 'sueop', 'gyosil'),
        explanation: 'Đoạn nói 그것은 숙제예요: cái đó là bài tập về nhà. 이것 là sách tiếng Anh; 저것 không phải là bài thi.',
      }), '이것은 영어 책이에요. 그것은 숙제예요. 저것은 시험이 아니에요. 이것은 수업이 아니에요. 저것은 교실이 아니에요.'),
      typed({
        key: `${tens}-review-meeting`, prompt: `Ôn bài T2: dịch ${POLITE}: “Tôi có hẹn.”`, answers: variants('{저는|} 약속이 있어요'), mode: 'hangul', vocabIds: ids('jeo', 'yaksok', 'isseoyo'),
        explanation: '약속 có patchim ㄱ nên dùng 이: 약속이 있어요. Có thể thêm 저는.',
      }),
    ], ...meta({ declaration: 'lessons', item: tens }),
  },
  // ======================================================================================== D11 · 1
  {
    id: `ko:lesson:${hundreds}`, stageId: STAGE, unitId: UNIT, order: 5, skill: 'grammar',
    titles: { vi: 'Số trăm, nghìn và tiền won: 백, 천, 원', en: 'Hundreds, thousands and won: 백, 천, 원' },
    vocabIds: introducedBy(UNIT, hundreds),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn đọc số trăm và số nghìn, và dùng chúng để nói giá tiền. Có hai chữ mới. Chữ trăm và chữ nghìn. Nghe.'),
          hangul('백, 천'),
          say('Cũng như số mười, số một trăm chỉ là một chữ, không thêm số một đứng trước. Nghe: một trăm, rồi một nghìn.'),
          hangul('백, 백'),
          hangul('천, 천'),
          say('Số lớn hơn thì đặt chữ số ở trước. Hai nghìn, rồi ba nghìn năm trăm. Nghe và để ý thứ tự: nghìn trước, trăm sau.'),
          hangul('이천'),
          hangul('삼천오백, 삼천오백'),
          say('Đơn vị tiền Hàn Quốc là won. Từ này đứng sau số và có patchim nên đuôi là dạng dài. Nghe: cây bút này giá năm trăm won.'),
          hangul('이 연필은 오백 원이에요, 이 연필은 오백 원이에요'),
          say('Còn hai từ nữa về tiền: đồng xu và tiền giấy, cùng từ giá cả. Nghe: kia là tờ tiền một nghìn won.'),
          hangul('저것은 천 원 지폐예요'),
          say('Giờ bạn xem ví dụ, đọc to từng giá, và để ý số hàng nghìn luôn đứng trước số hàng trăm.'),
        ],
      }),
      objective({ text: 'Đọc số trăm, nghìn (백, 천) đến 9.999 và nói giá tiền với 원, cùng 가격, 동전, 지폐.' }),
      rule({
        text: '100 là 백 và 1.000 là 천 (đứng một mình; khi nói giá thường không nói 일백, 일천); số lớn hơn đặt chữ số trước: 200 = 이백, 3.500 = 삼천오백, 4.200 = 사천이백. Thứ tự: hàng nghìn, hàng trăm, hàng chục, hàng đơn vị. ' +
          '원 (won) đứng sau số và có patchim nên đuôi là 이에요: 오백 원이에요 (là 500 won). 가격 = giá, 동전 = tiền xu, 지폐 = tiền giấy (không có patchim, nên 지폐예요).',
        pattern: '[chữ số] + 백/천 (100 = 백, 1.000 = 천); số + 원 + 이에요',
      }),
      sentence({ text: '이 연필은 오백 원이에요', translation: 'Cây bút chì này giá 500 won.', vocabIds: ids('baek', 'won') }),
      sentence({ text: '이 볼펜은 천오백 원이에요', translation: 'Cây bút bi này giá 1.500 won.', vocabIds: ids('cheon') }),
      sentence({ text: '가격이 삼천 원이에요', translation: 'Giá là 3.000 won.', vocabIds: ids('gagyeok') }),
      dialogue({
        lines: [{ who: 'A', ko: '이것은 동전이에요?', vi: 'Đây là đồng xu à?' }, { who: 'B', ko: '네, 백 원 동전이에요.', vi: 'Vâng, là đồng xu 100 won.' }],
        vocabIds: ids('dongjeon'),
      }),
      sentence({ text: '저것은 천 원 지폐예요', translation: 'Kia là tờ tiền giấy 1.000 won.', vocabIds: ids('jipye') }),
      mistake({
        wrong: '일백 원이에요', right: '백 원이에요',
        text: 'Người Việt hay nói “một trăm” và đặt 일 trước 백. Trong tiếng Hàn giá thường nói 백 một mình: 백 원, 천 원. Số lớn hơn mới có chữ số đứng trước: 이백, 이천.',
      }),
      mistake({
        wrong: '오천 원예요', right: '오천 원이에요',
        text: '원 kết thúc bằng ㄴ (patchim) nên đuôi “là” là 이에요, không phải 예요. Hãy nhìn chữ cuối của cả cụm 오천 원.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao đọc từ nghìn xuống? Vì số Hán-Hàn đọc từ vị trí lớn nhất sang nhỏ nhất, từng vị trí một: 삼천 (3.000) 오백 (500) → 삼천오백. ' +
          'Mỗi vị trí có chữ số + đơn vị (천, 백, 십); vị trí chữ số 1 thì bỏ chữ 일 (백, 천, 십). Vị trí trống thì bỏ qua: 3.005 không có hàng trăm.',
      }),
      tip({
        variant: 'compare',
        text: 'Tiếng Việt cũng đọc nghìn trước trăm sau (ba nghìn năm trăm), nên thứ tự 삼천오백 gần với cách đọc quen thuộc của bạn. Khác biệt chính là 100 và 1.000 đứng một mình, không có “một” phía trước.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Nhìn giá một món đồ bất kỳ (ít hơn 10.000) và đọc to bằng chữ Hangul kèm 원.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${hundreds}-pick-hundred`, prompt: 'Chọn cách nói thường dùng cho 100.',
        options: ['일백', '십백', '백'], correctIndex: 2, vocabIds: [...ids('baek', 'il', 'sip')],
        explanation: '100 chỉ là 백. Khi nói giá thường không dùng 일백 (vẫn gặp trên séc, văn bản tài chính); 십백 là cách nói sai; số lớn hơn mới có chữ số trước 백 (이백, 삼백).',
      }),
      choice({
        key: `${hundreds}-pick-3500`, prompt: 'Chọn cách đọc của 3.500.',
        options: ['삼천오백', '삼백오천', '오천삼백'], correctIndex: 0, vocabIds: [...ids('cheon', 'baek'), ...num('삼오')],
        explanation: '3.500 đọc từ lớn đến nhỏ: 삼천 (3.000) 오백 (500). 삼백오천 sai thứ tự (không phải là số hợp lệ); 오천삼백 là 5.300.',
      }),
      choice({
        key: `${hundreds}-meaning-pen`, prompt: '이 볼펜은 천오백 원이에요 có nghĩa là gì?',
        options: [vi('Cây bút bi này giá 150 won.'), vi('Cây bút bi này giá 1.500 won.'), vi('Cây bút bi này giá 15.000 won.')], correctIndex: 1, vocabIds: ids('bolpen', 'cheon', 'baek', 'won', 'o'),
        explanation: '천오백 = 천 (1.000) + 오백 (500) = 1.500. 원 là won.',
      }),
      choice({
        key: `${hundreds}-listen-banknote`, prompt: LISTEN_SENTENCE,
        options: ['저것은 백 원 동전이에요', '저것은 천 원 지폐예요', '저것은 천 원 동전이에요'], correctIndex: 1, vocabIds: ids('jeogeot', 'baek', 'cheon', 'won', 'dongjeon', 'jipye'),
        listen: { speak: '저것은 천 원 지폐예요', fallback: 'Chọn câu có nghĩa “Kia là tờ tiền giấy 1.000 won.”' },
        explanation: 'Câu nghe là 저것은 천 원 지폐예요 (kia là tờ tiền giấy 1.000 won). 동전 là tiền xu; 백 원 là 100 won.',
      }),
      typed({
        key: `${hundreds}-listen-price`, prompt: TYPE_SENTENCE, answers: ['가격이 삼천 원이에요'], mode: 'hangul', vocabIds: [...ids('gagyeok', 'won', 'cheon'), ...num('삼')],
        listen: { speak: '가격이 삼천 원이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Giá là 3.000 won.” (câu lịch sự, kiểu thân thiện), số viết bằng chữ.' }, nearMisses: wordsOnly('가격이 3000 원이에요', '가격이 3000원이에요'),
        explanation: '가격이 삼천 원이에요: 원 có patchim ㄴ nên dùng 이에요.',
      }),
      typed({
        key: `${hundreds}-write-coin`, prompt: 'Viết bằng chữ Hangul: đồng xu 500 won.', answers: ['오백 원 동전'], mode: 'hangul', vocabIds: [...ids('won', 'dongjeon'), ...num('오백')], nearMisses: wordsOnly('500원 동전', '500 원 동전'),
        explanation: '500 = 오백 (5 × 100), rồi 원 và 동전: 오백 원 동전.',
      }),
      typed({
        key: `${hundreds}-write-note`, prompt: 'Viết bằng chữ Hangul: tờ tiền giấy 5.000 won.', answers: ['오천 원 지폐'], mode: 'hangul', vocabIds: [...ids('won', 'jipye'), ...num('오천')], nearMisses: wordsOnly('5000원 지폐', '5000 원 지폐'),
        explanation: '5.000 = 오천 (5 × 1.000), rồi 원 và 지폐: 오천 원 지폐.',
      }),
      typed({
        key: `${hundreds}-translate-price`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Giá cây bút bi này là 1.500 won.”`,
        answers: variants('이 볼펜의 가격은 {천오백|1500} 원이에요'), mode: 'hangul', vocabIds: [...ids('i', 'bolpen', 'gagyeok', 'cheon', 'baek', 'won'), ...num('오')],
        explanation: '이 볼펜의 가격은 천오백 원이에요: 가격 có patchim ㄱ nên dùng 은, và 원 có patchim nên dùng 이에요. Viết 1500 bằng chữ số cũng được ở câu này.',
      }),
      withPassage(choice({
        key: `${hundreds}-review-passage`, prompt: 'Ôn bài T2: cái nào là của anh Minsu?',
        options: [vi('Cái cốc'), vi('Máy ảnh'), vi('Bút bi')], correctIndex: 2,
        vocabIds: ids('i', 'sajeon', 'je', 'geu', 'geurim', 'juin', 'chingu', 'keop', 'igeot', 'kamera', 'jeogeot', 'ssi', 'bolpen'),
        explanation: 'Đoạn nói 저것은 민수 씨의 볼펜이에요: cây bút bi kia là của anh Minsu. Cái cốc là của bạn tôi; máy ảnh là của tôi.',
      }), '이 사전은 제 사전이에요. 그 그림의 주인은 친구예요. 이 컵은 친구의 컵이에요. 이것은 제 카메라예요. 저것은 민수 씨의 볼펜이에요.'),
      typed({
        key: `${hundreds}-review-phone`, prompt: `Ôn bài T3: dịch ${POLITE}: “Tôi học năm thứ ba. Số điện thoại của tôi là 010-2345-6789.”`,
        answers: variants('{저는|} 삼 학년이에요 제 전화번호는 {공일공 이삼사오 육칠팔구|010 2345 6789|010-2345-6789}예요'), mode: 'hangul',
        vocabIds: [...ids('jeo', 'hangnyeon', 'je', 'jeonhwabeonho', 'jeonhwa', 'beonho'), ...num('삼공일이사오육칠팔구')],
        explanation: '삼 학년이에요 (학년 có patchim), rồi 제 전화번호는 + từng số, và số cuối 구 không có patchim nên dùng 예요. Viết số điện thoại bằng chữ số cũng được ở câu này.',
      }),
    ], ...meta({ declaration: 'lessons', item: hundreds }),
  },
  // ======================================================================================== D11 · 2
  {
    id: `ko:lesson:${tenThousands}`, stageId: STAGE, unitId: UNIT, order: 6, skill: 'grammar',
    titles: { vi: 'Số vạn (만), đô la, yên và phần trăm', en: 'Ten-thousands (만), dollars, yen and percent' },
    vocabIds: introducedBy(UNIT, tenThousands),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Đây là bài về số lớn. Tiếng Hàn không đếm theo trăm nghìn như tiếng Việt, mà có một đơn vị riêng cho mười nghìn. Nghe chữ ấy.'),
          hangul('만, 만'),
          say('Mười nghìn là một chữ, không thêm số một đứng trước. Nhiều lần mười nghìn thì đặt chữ số ở trước. Nghe: năm mươi nghìn, rồi một trăm hai mươi nghìn.'),
          hangul('오만'),
          hangul('십이만, 십이만'),
          say('Chú ý: một trăm nghìn là mười lần mười nghìn, nên đọc là mười vạn. Nghe. Và một triệu là một trăm lần mười nghìn.'),
          hangul('십만, 백만'),
          say('Nối thêm phần dưới vạn thì đọc tiếp như bài trước. Mười lăm nghìn là một vạn năm nghìn, nghe.'),
          hangul('만 오천'),
          say('Hôm nay còn bốn từ mới: đô la, yên, phần trăm và tiền tiêu vặt. Nghe cụm có đô la và yên.'),
          hangul('백 달러, 만 엔'),
          say('Và: điểm là chín mươi phần trăm, tiền tiêu vặt là năm mươi nghìn won.'),
          hangul('점수가 구십 퍼센트예요'),
          hangul('용돈이 오만 원이에요, 용돈이 오만 원이에요'),
          say('Giờ bạn xem ví dụ và đọc to từng số.'),
        ],
      }),
      objective({ text: 'Đọc số 만 (10.000), 십만, 백만 và các số như 만 오천, 십이만, nói giá bằng 원, 달러, 엔, và dùng 퍼센트, 용돈.' }),
      rule({
        text: '10.000 là 만 (đứng một mình): 오만 = 50.000, 십이만 = 120.000, 십만 = 100.000, 백만 = 1.000.000. Tiếng Hàn đếm theo 만 (10.000), không theo “trăm nghìn”. ' +
          'Sau phần 만, đọc tiếp như bài trước: 만 오천 = 15.000 (chuẩn chính tả viết cách sau 만; viết liền 만오천 vẫn được chấp nhận khi gõ), 십이만 오천 = 125.000. 원, 달러 (đô la), 엔 (yên) đứng sau số; 달러 không có patchim nên đuôi là 예요, 엔 có patchim nên 이에요, ' +
          '퍼센트 (phần trăm) không có patchim nên 예요; 퍼센트 hay dùng cho tỉ lệ, còn điểm số thường tính bằng 점 (85 점). 용돈 = tiền tiêu vặt.',
        pattern: '만 10.000 · 십만 100.000 · 백만 1.000.000; số + 원/달러/엔/퍼센트',
      }),
      sentence({ text: '만 원 / 오만 원 / 십이만 원', translation: '10.000 won. / 50.000 won. / 120.000 won.', vocabIds: ids('man'), speak: '만 원 | 오만 원 | 십이만 원' }),
      sentence({ text: '용돈이 오만 원이에요', translation: 'Tiền tiêu vặt là 50.000 won.', vocabIds: ids('yongdon') }),
      sentence({ text: '이것은 백 달러예요 / 저것은 만 엔이에요', translation: 'Đây là 100 đô la. / Kia là 10.000 yên.', vocabIds: ids('dalleo', 'en'), speak: '이것은 백 달러예요 | 저것은 만 엔이에요' }),
      sentence({ text: '점수가 구십 퍼센트예요', translation: 'Điểm là 90 phần trăm.', vocabIds: ids('peosenteu') }),
      dialogue({
        lines: [{ who: 'A', ko: '이 지갑은 십오만 원이에요?', vi: 'Cái ví này giá 150.000 won à?' }, { who: 'B', ko: '아니요, 십이만 원이에요.', vi: 'Không, là 120.000 won.' }],
      }),
      sentence({ text: '이 우산은 만 오천 원이에요', translation: 'Cái ô này giá 15.000 won.' }),
      mistake({
        wrong: '일만 원이에요', right: '만 원이에요',
        text: '10.000 thường chỉ nói 만, không thêm 일 phía trước (như 백, 천). Người Việt hay nói “một vạn” theo thói quen đếm; tiếng Hàn nói 만 원.',
      }),
      mistake({
        wrong: '십천 원이에요', right: '만 원이에요',
        text: 'Người Việt nói “mười nghìn” nên hay ghép 십천. Tiếng Hàn có đơn vị riêng 만 cho 10.000: 만 원. 십천 không dùng để chỉ 10.000.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao có đơn vị 만? Vì tiếng Hàn nhóm số theo bốn chữ số (đơn vị, 만, rồi các đơn vị còn lớn hơn), không theo ba chữ số như tiếng Việt. ' +
          'Hãy đọc từ phải sang trái theo nhóm bốn chữ số: 120.000 là 12 (십이) rồi 만, và 15.000 là 1 (만) rồi 5.000 (오천).',
      }),
      tip({
        variant: 'compare',
        text: 'Tiếng Việt nhóm số theo nghìn (mười nghìn, một trăm nghìn), còn tiếng Hàn nhóm theo 만: 100.000 là 십만 (mười lần 만). Vì khác cách nhóm, hãy tập đọc số tiền thật bằng chữ Hangul; đừng dịch từng chữ từ tiếng Việt.',
      }),
      tip({
        variant: 'articulation',
        text: 'Một từ đổi cách đọc: 용돈 đọc là [용똔] (ㄷ sau ㅇ nghe căng hơn); hãy học như một từ riêng. Nghe bản Nghe hai lần rồi đọc theo.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to ba giá tiền thật bằng won (ví dụ 12.000, 35.000, 120.000), viết bằng chữ Hangul.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${tenThousands}-pick-man`, prompt: 'Chọn cách đọc của 10.000.',
        options: ['십천', '일만천', '만'], correctIndex: 2, vocabIds: ids('man', 'sip', 'cheon', 'il'),
        explanation: '10.000 là 만. 십천 là cách ghép theo tiếng Việt, không dùng; 일만천 là 11.000 (cách viết trang trọng), không phải 10.000.',
      }),
      choice({
        key: `${tenThousands}-pick-percent`, prompt: 'Chọn dạng rút gọn. Chọn câu đúng, nghĩa là “Điểm là 90 phần trăm.”',
        options: ['점수가 구십 퍼센트예요', '점수가 구십 퍼센트이에요', '점수가 구십 퍼센트에요'], correctIndex: 0, vocabIds: [...ids('jeomsu', 'peosenteu', 'gu', 'sip')],
        explanation: '퍼센트 kết thúc bằng nguyên âm nên dùng 예요. 퍼센트이에요 là dạng đầy đủ đúng nhưng bài yêu cầu dạng rút gọn; 퍼센트에요 là cách viết sai.',
      }),
      choice({
        key: `${tenThousands}-meaning-allowance`, prompt: '용돈이 오만 원이에요 có nghĩa là gì?',
        options: [vi('Tiền tiêu vặt là 5.000 won.'), vi('Tiền tiêu vặt là 50.000 won.'), vi('Tiền tiêu vặt là 500.000 won.')], correctIndex: 1, vocabIds: [...ids('yongdon', 'man', 'won'), ...num('오')],
        explanation: '오만 = 5 × 10.000 = 50.000. 오천 là 5.000; 오십만 là 500.000.',
      }),
      choice({
        key: `${tenThousands}-listen-dollar`, prompt: LISTEN_SENTENCE,
        options: ['이것은 백 엔이에요', '이것은 백 달러예요', '이것은 천 달러예요'], correctIndex: 1, vocabIds: ids('igeot', 'baek', 'en', 'dalleo', 'cheon'),
        listen: { speak: '이것은 백 달러예요', fallback: 'Chọn câu có nghĩa “Đây là 100 đô la.”' },
        explanation: 'Câu nghe là 이것은 백 달러예요 (đây là 100 đô la). 엔 là yên; 천 là 1.000.',
      }),
      typed({
        key: `${tenThousands}-listen-yen`, prompt: TYPE_SENTENCE, answers: ['저것은 만 엔이에요'], mode: 'hangul', vocabIds: ids('jeogeot', 'man', 'en'),
        listen: { speak: '저것은 만 엔이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Kia là 10.000 yên.” (câu lịch sự, kiểu thân thiện), số viết bằng chữ.' }, nearMisses: wordsOnly('저것은 10000 엔이에요'),
        explanation: '저것은 만 엔이에요: 엔 có patchim ㄴ nên dùng 이에요.',
      }),
      typed({
        key: `${tenThousands}-write-dollar`, prompt: 'Viết bằng chữ Hangul: 100 đô la.', answers: ['백 달러'], mode: 'hangul', vocabIds: [...ids('baek', 'dalleo')], nearMisses: wordsOnly('100 달러', '100달러'),
        explanation: '100 = 백 (khi nói giá thường không nói 일백), rồi 달러: 백 달러.',
      }),
      typed({
        key: `${tenThousands}-write-percent`, prompt: 'Viết bằng chữ Hangul: 90 phần trăm.', answers: ['구십 퍼센트'], mode: 'hangul', vocabIds: [...ids('peosenteu', 'gu', 'sip')],
        nearMisses: wordsOnly('90 퍼센트', '90퍼센트', '90%'),
        explanation: '90 = 구십 (9 × 10), rồi 퍼센트: 구십 퍼센트.',
      }),
      typed({
        key: `${tenThousands}-translate-allowance`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Tiền tiêu vặt là 50.000 won. Cái ô này giá 15.000 won.”`,
        answers: variants('용돈이 {오만|50000} 원이에요 이 우산은 {만 오천|15000} 원이에요'), mode: 'hangul', vocabIds: [...ids('yongdon', 'man', 'won', 'i', 'usan', 'cheon'), ...num('오')],
        explanation: '용돈이 오만 원이에요 (오만 = 50.000), rồi 이 우산은 만 오천 원이에요 (만 오천 = 15.000). Viết bằng chữ số cũng được ở câu này.',
      }),
      choice({
        key: `${tenThousands}-review-contact`, prompt: 'Ôn bài trước: chọn câu có nghĩa “Tôi có email. Không có tin nhắn.”',
        options: ['저는 이메일이 있어요. 문자가 없어요', '저는 문자가 있어요. 이메일이 없어요', '저는 이메일이 없어요. 문자가 있어요'], correctIndex: 0,
        vocabIds: ids('jeo', 'imeil', 'munja', 'isseoyo', 'eopseoyo'),
        explanation: '이메일이 있어요 là “có email” và 문자가 없어요 là “không có tin nhắn”. Hai đáp án còn lại đảo có / không.',
      }),
      typed({
        key: `${tenThousands}-review-floor`, prompt: `Ôn bài trước: dịch ${POLITE}: “Phòng 12 ở tầng 3.”`, answers: variants('십이 호는 삼 층이에요'), mode: 'hangul', vocabIds: [...ids('ho', 'sip', 'cheung', 'sam'), ...num('이')],
        explanation: '십이 호 + 는 (호 không có patchim), rồi 삼 층이에요 (층 có patchim). Nói đầy đủ hơn là 삼 층에 있어요 (học ở bài sau).',
      }),
    ], ...meta({ declaration: 'lessons', item: tenThousands }),
  },
  // ======================================================================================== D12 · 1
  {
    id: `ko:lesson:${months}`, stageId: STAGE, unitId: UNIT, order: 7, skill: 'grammar',
    titles: { vi: 'Năm và tháng: 년, 월, 유월, 시월', en: 'Years and months: 년, 월, 유월, 시월' },
    vocabIds: introducedBy(UNIT, months),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học nói năm và tháng. Tháng được tạo bằng số cộng chữ tháng, viết liền thành một từ. Nghe ba tháng đầu.'),
          hangul('일월, 이월, 삼월'),
          say('Nghe nốt đến tháng năm. Chữ tháng có patchim, nên đuôi “là” sau tháng là dạng dài.'),
          hangul('사월, 오월'),
          say('Có hai tháng đặc biệt mà bạn phải học thuộc, vì chúng không theo quy tắc. Tháng sáu không đọc theo số sáu. Tháng mười cũng không đọc theo số mười. Nghe hai từ đặc biệt.'),
          hangul('유월, 유월'),
          hangul('시월, 시월'),
          say('Nghe nốt các tháng còn lại. Mười một và mười hai ghép như số ghép bạn đã học.'),
          hangul('칠월, 팔월, 구월'),
          hangul('십일월, 십이월'),
          say('Còn chữ năm. Năm 2026 đọc như một số lớn: hai nghìn, hai mươi, sáu. Nghe, rồi nghe câu đầy đủ: đây là lịch năm hai nghìn không trăm hai mươi sáu.'),
          hangul('이천이십육 년, 이천이십육 년'),
          hangul('이것은 이천이십육 년 달력이에요'),
          say('Giờ bạn xem ví dụ, đọc to các tháng, và hỏi đáp về tháng.'),
        ],
      }),
      objective({ text: 'Nói tháng (일월 ... 십이월, trong đó 6 là 유월 và 10 là 시월), nói năm (số + 년) và hỏi 몇 월이에요?' }),
      rule({
        text: 'Tháng = số + 월, viết liền: 삼월 (tháng 3), 십이월 (tháng 12). Hai trường hợp đặc biệt: tháng 6 là 유월 (không nói 육월) và tháng 10 là 시월 (không nói 십월). ' +
          'Năm = số + 년, đọc như một số lớn: 이천이십육 년 = 2026 (2.000 + 20 + 6) (khác số điện thoại đọc từng số). Hỏi tháng: 몇 월이에요? ' +
          '월 có patchim ㄹ nên đuôi “là” là 이에요: 삼월이에요, 유월이에요, 시월이에요.',
        pattern: '[số] + 월 (유월, 시월) · [số] + 년 · 몇 월이에요?',
      }),
      sentence({ text: '삼월이에요 / 오월이에요', translation: 'Là tháng 3. / Là tháng 5.', vocabIds: ids('wol'), speak: '삼월이에요 | 오월이에요' }),
      sentence({ text: '유월이에요 / 시월이에요', translation: 'Là tháng 6. / Là tháng 10.', vocabIds: ids('yuwol', 'siwol'), speak: '유월이에요 | 시월이에요' }),
      sentence({ text: '이것은 이천이십육 년 달력이에요', translation: 'Đây là lịch năm 2026.', vocabIds: ids('nyeon') }),
      dialogue({
        lines: [{ who: 'A', ko: '몇 월이에요?', vi: 'Tháng mấy vậy?' }, { who: 'B', ko: '시월이에요.', vi: 'Là tháng 10.' }],
      }),
      sentence({ text: '일월 이월 삼월 사월 오월 유월', translation: 'Tháng 1, tháng 2, tháng 3, tháng 4, tháng 5, tháng 6.' }),
      sentence({ text: '칠월 팔월 구월 시월 십일월 십이월', translation: 'Tháng 7, tháng 8, tháng 9, tháng 10, tháng 11, tháng 12.' }),
      mistake({
        wrong: '육월이에요', right: '유월이에요',
        text: 'Tháng 6 không phải 육월 mà là 유월. Đây là một trong hai tháng bất quy tắc: hãy học thuộc 유월 như một từ riêng.',
      }),
      mistake({
        wrong: '십월이에요', right: '시월이에요',
        text: 'Tháng 10 là 시월, không phải 십월. Chữ ㅂ của 십 bị bỏ đi khi đọc tháng; học thuộc 시월 như một từ riêng, cùng với 유월.',
      }),
      mistake({
        wrong: '월 삼이에요', right: '삼월이에요',
        text: 'Tiếng Việt nói “tháng ba” (chữ tháng trước), nhưng tiếng Hàn đặt số TRƯỚC, viết liền: 삼월. Đừng đặt 월 ở đầu.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao học thuộc 유월 và 시월? Vì đây là hai trường hợp lịch sử bất quy tắc; mười tháng còn lại đều theo quy tắc số + 월. ' +
          'Hãy nhớ hai từ này như một cặp: 유월 (6), 시월 (10), còn mọi tháng khác cứ ghép số + 월 như thường.',
      }),
      tip({
        variant: 'compare',
        text: '“Tháng ba” trong tiếng Việt gần với 삼월 về nghĩa, nhưng thứ tự chữ khác: tiếng Việt đặt chữ “tháng” trước số, tiếng Hàn đặt số trước chữ 월 và viết liền thành một từ.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to mười hai tháng theo thứ tự, nhấn mạnh 유월 và 시월; rồi nói tháng hiện tại.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${months}-pick-june`, prompt: 'Chọn cách đọc của tháng 6.',
        options: ['육월', '유월', '칠월'], correctIndex: 1, vocabIds: ids('yuwol', 'yuk', 'chil'),
        explanation: 'Tháng 6 là 유월 (bất quy tắc). 육월 là cách đọc sai; 칠월 là tháng 7.',
      }),
      choice({
        key: `${months}-pick-october`, prompt: 'Chọn cách đọc của tháng 10.',
        options: ['십월', '구월', '시월'], correctIndex: 2, vocabIds: ids('siwol', 'sip', 'gu'),
        explanation: 'Tháng 10 là 시월 (bất quy tắc). 십월 là cách đọc sai; 구월 là tháng 9.',
      }),
      choice({
        key: `${months}-meaning-march`, prompt: '삼월이에요 có nghĩa là gì?',
        options: [vi('Là tháng 3.'), vi('Là tháng 5.'), vi('Là tháng 8.')], correctIndex: 0, vocabIds: ids('wol', 'sam'),
        explanation: '삼 là 3 và 월 là tháng, nên 삼월이에요 là “là tháng 3”. 오월 là tháng 5; 팔월 là tháng 8.',
      }),
      choice({
        key: `${months}-listen-month`, prompt: LISTEN_SENTENCE,
        options: ['사월이에요', '시월이에요', '유월이에요'], correctIndex: 1, vocabIds: ids('wol', 'sa', 'siwol', 'yuwol'),
        listen: { speak: '시월이에요', fallback: 'Chọn câu có nghĩa “Là tháng 10.”' },
        explanation: 'Câu nghe là 시월이에요 (là tháng 10). 사월 là tháng 4; 유월 là tháng 6.',
      }),
      typed({
        key: `${months}-listen-year`, prompt: TYPE_SENTENCE, answers: ['이것은 이천이십육 년 달력이에요'], mode: 'hangul', vocabIds: [...ids('igeot', 'nyeon', 'dallyeok'), ...num('이천십육')],
        listen: { speak: '이것은 이천이십육 년 달력이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Đây là lịch năm 2026.” (câu lịch sự, kiểu thân thiện), số viết bằng chữ.' },
        nearMisses: wordsOnly('이것은 2026 년 달력이에요', '이것은 2026년 달력이에요'),
        explanation: '이것은 이천이십육 년 달력이에요: 이천 (2.000) 이십 (20) 육 (6) + 년, rồi 달력 + 이에요 (달력 có patchim ㄱ).',
      }),
      typed({
        key: `${months}-write-december`, prompt: 'Viết bằng chữ Hangul: tháng 12.', answers: ['십이월'], mode: 'hangul', vocabIds: [...ids('wol', 'sip'), ...num('이')], nearMisses: wordsOnly('12월', '12 월'),
        explanation: '12 = 십이, rồi 월: 십이월.',
      }),
      typed({
        key: `${months}-translate-june`, prompt: `Dịch sang tiếng Hàn ${POLITE}, tháng viết bằng chữ: “Là tháng 6.”`, answers: ['유월이에요'], mode: 'hangul', vocabIds: ids('yuwol'),
        nearMisses: wordsOnly('6월이에요'),
        explanation: '유월이에요: 유월 có patchim ㄹ nên dùng 이에요. 육월 là cách nói sai.',
      }),
      typed({
        key: `${months}-write-year`, prompt: 'Viết bằng chữ Hangul: năm 1999.', answers: ['천구백구십구 년'], mode: 'hangul', vocabIds: [...ids('nyeon'), ...num('천구백십')], nearMisses: wordsOnly('1999 년', '1999년'),
        explanation: '1999 = 천 (1.000) 구백 (900) 구십 (90) 구 (9) + 년: 천구백구십구 년.',
      }),
      withPassage(choice({
        key: `${months}-review-prices`, prompt: 'Ôn bài trước: cái nào đắt nhất?',
        options: [vi('Cái ô'), vi('Quyển vở'), vi('Bút chì')], correctIndex: 0, vocabIds: [...ids('i', 'yeonpil', 'gongchaek', 'usan', 'won'), ...num('오백이천만')],
        explanation: 'Đoạn nói 저 우산은 만 오천 원이에요: cái ô giá 15.000 won, đắt nhất. Bút chì 500 won; quyển vở 2.000 won.',
      }), '이 연필은 오백 원이에요. 이 공책은 이천 원이에요. 저 우산은 만 오천 원이에요.'),
      typed({
        key: `${months}-review-coin`, prompt: `Ôn bài trước: dịch ${POLITE}: “Đây là đồng xu 100 won. Kia là tờ tiền giấy 1.000 won.”`,
        answers: variants('이것은 백 원 동전이에요 저것은 천 원 지폐예요'), mode: 'hangul', vocabIds: ids('igeot', 'baek', 'won', 'dongjeon', 'jeogeot', 'cheon', 'jipye'),
        explanation: '이것은 백 원 동전이에요 (동전 có patchim ㄴ), rồi 저것은 천 원 지폐예요 (지폐 không có patchim).',
      }),
    ], ...meta({ declaration: 'lessons', item: months }),
  },
  // ======================================================================================== D12 · 2
  {
    id: `ko:lesson:${dates}`, stageId: STAGE, unitId: UNIT, order: 8, skill: 'writing',
    titles: { vi: 'Ngày tháng và sinh nhật: 몇 월 며칠이에요?', en: 'Dates and birthdays: 몇 월 며칠이에요?' },
    vocabIds: introducedBy(UNIT, dates),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay là bài cuối của đơn vị. Bạn ghép năm, tháng và ngày thành ngày tháng đầy đủ, và nói về sinh nhật của mình. Trước hết là bốn từ mới.'),
          hangul('생일, 며칠'),
          hangul('날짜, 기념일'),
          say('Thứ tự ngày tháng trong tiếng Hàn từ lớn đến nhỏ: năm, tháng, ngày. Ngược với tiếng Việt, nơi bạn nói ngày trước tháng. Nghe: ngày năm tháng năm. Tháng đứng trước, rồi mới đến ngày.'),
          hangul('오월 오 일, 오월 오 일'),
          say('Chữ ngày là chữ một mà bạn đã học, đứng sau số và viết cách một khoảng trống. Muốn hỏi “ngày mấy tháng mấy”, bạn dùng từ hỏi tháng và một từ hỏi ngày riêng. Nghe câu hỏi sinh nhật.'),
          hangul('생일이 몇 월 며칠이에요, 생일이 몇 월 며칠이에요'),
          say('Nghe câu trả lời đầy đủ: sinh nhật của tôi là ngày hai mươi ba tháng năm.'),
          hangul('제 생일은 오월 이십삼 일이에요'),
          say('Và: hỏi ngày tháng nói chung, rồi ngày kỷ niệm của tôi là ngày chín tháng mười. Nhớ tháng mười là từ đặc biệt.'),
          hangul('날짜가 며칠이에요'),
          hangul('제 기념일은 시월 구 일이에요'),
          say('Giờ bạn xem ví dụ, viết ra ngày sinh của mình bằng chữ Hangul, rồi đọc to cả câu.'),
        ],
      }),
      objective({ text: 'Nói và viết ngày tháng theo thứ tự tháng - ngày (và năm đứng trước), hỏi 몇 월 며칠이에요?, nói sinh nhật và ngày kỷ niệm; ôn cả đơn vị.' }),
      rule({
        text: 'Ngày tháng đi từ lớn đến nhỏ: năm 년, tháng 월, ngày 일: 이천이십육 년 오월 이십삼 일. Chữ ngày 일 đứng sau số (오 일 = ngày 5). ' +
          'Hỏi: 몇 월 며칠이에요? (며칠 là “ngày mấy”; không viết 몇 일). Đáp: 제 생일은 [tháng] [ngày] + 이에요: 오월 이십삼 일이에요 (일 có patchim ㄹ). ' +
          '날짜 = ngày tháng (trên lịch); 기념일 = ngày kỷ niệm.',
        pattern: '[năm] 년 [tháng] 월 [ngày] 일 (từ lớn đến nhỏ); 몇 월 며칠이에요?',
      }),
      sentence({ text: '제 생일은 오월 오 일이에요', translation: 'Sinh nhật của tôi là ngày 5 tháng 5.', vocabIds: ids('saengil') }),
      dialogue({
        lines: [{ who: 'A', ko: '생일이 몇 월 며칠이에요?', vi: 'Sinh nhật của bạn là ngày mấy tháng mấy?' }, { who: 'B', ko: '삼월 이십 일이에요.', vi: 'Là ngày 20 tháng 3.' }],
        vocabIds: ids('myeochil'),
      }),
      sentence({ text: '날짜가 며칠이에요', translation: 'Ngày tháng là ngày mấy? (Khi nói thật, thường thêm từ “hôm nay” ở đầu câu; học ở T5.)', vocabIds: ids('naljja') }),
      sentence({ text: '제 기념일은 시월 구 일이에요', translation: 'Ngày kỷ niệm của tôi là ngày 9 tháng 10.', vocabIds: ids('ginyeomil') }),
      sentence({ text: '이천이십육 년 오월 이십삼 일이에요', translation: 'Là ngày 23 tháng 5 năm 2026.' }),
      mistake({
        wrong: '생일이 몇 월 몇 일이에요?', right: '생일이 몇 월 며칠이에요?',
        text: 'Hỏi ngày trong tháng là 며칠 (một từ riêng), không phải 몇 일. 몇 월 (mấy tháng) thì đúng; từ hỏi ngày thì dùng 며칠.',
      }),
      mistake({
        wrong: '제 생일은 오 일 오월이에요', right: '제 생일은 오월 오 일이에요',
        text: 'Tiếng Việt nói ngày trước tháng (ngày 5 tháng 5), nhưng tiếng Hàn đặt tháng trước, ngày sau (오월 오 일), và năm đứng đầu nếu có. Đó là thứ tự từ lớn đến nhỏ.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao thứ tự này? Vì tiếng Hàn viết đơn vị lớn trước đơn vị nhỏ (năm, tháng, ngày), giống như viết địa chỉ từ lớn đến nhỏ. ' +
          'Hãy nhớ một dãy: 년 → 월 → 일, mỗi chỗ là số + đơn vị, và đuôi “là” nhìn chữ cuối (일 có patchim nên 이에요).',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Viết bằng chữ Hangul ngày sinh và số điện thoại của bạn: 제 생일은 ... / 제 전화번호는 ..., che lại và gõ lại.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${dates}-pick-question`, prompt: 'Chọn câu hỏi đúng, nghĩa là “Sinh nhật của bạn là ngày mấy tháng mấy?”',
        options: ['생일이 몇 월 몇 일이에요?', '생일이 몇 월 며칠이에요?', '생일이 며칠 월이에요?'], correctIndex: 1, vocabIds: ids('saengil', 'myeot', 'wol', 'myeochil'),
        explanation: 'Hỏi ngày trong tháng là 며칠: 몇 월 며칠이에요? 몇 일 là cách viết sai; 며칠 월 đảo thứ tự.',
      }),
      choice({
        key: `${dates}-pick-order`, prompt: 'Chọn câu đúng, nghĩa là “Sinh nhật của tôi là ngày 5 tháng 5.”',
        options: ['제 생일은 오 일 오월이에요', '제 생일은 오월 오 일이에요', '제 생일은 오월 오 월이에요'], correctIndex: 1, vocabIds: ids('saengil', 'je', 'wol', 'o', 'il'),
        explanation: 'Tháng trước, ngày sau: 오월 오 일 (일 chỉ ngày). Đảo thứ tự (오 일 오월) hay dùng 월 hai lần đều sai.',
      }),
      choice({
        key: `${dates}-meaning-date`, prompt: '날짜가 며칠이에요? có nghĩa là gì?',
        options: [vi('Hôm nay là thứ mấy?'), vi('Hôm nay là tháng mấy?'), vi('Ngày tháng là ngày mấy?')], correctIndex: 2, vocabIds: ids('naljja', 'myeochil'),
        explanation: '날짜 là ngày tháng và 며칠 là “ngày mấy”, nên câu hỏi là “ngày tháng là ngày mấy?”. Khi nói thật, người Hàn thường thêm từ “hôm nay” ở đầu câu (học ở T5). Hỏi tháng là 몇 월; hỏi thứ sẽ học ở T5.',
      }),
      choice({
        key: `${dates}-listen-birthday`, prompt: LISTEN_SENTENCE,
        options: ['제 생일은 삼월 이십 일이에요', '제 생일은 삼월 십 일이에요', '제 생일은 사월 이십 일이에요'], correctIndex: 0, vocabIds: [...ids('saengil', 'wol', 'sam', 'sip', 'sa'), ...num('이')],
        listen: { speak: '제 생일은 삼월 이십 일이에요', fallback: 'Chọn câu có nghĩa “Sinh nhật của tôi là ngày 20 tháng 3.”' },
        explanation: 'Câu nghe là 제 생일은 삼월 이십 일이에요 (ngày 20 tháng 3). 십 là 10; 사월 là tháng 4.',
      }),
      typed({
        key: `${dates}-listen-anniversary`, prompt: TYPE_SENTENCE, answers: ['제 기념일은 시월 구 일이에요'], mode: 'hangul', vocabIds: [...ids('je', 'ginyeomil', 'siwol', 'gu', 'il')],
        listen: { speak: '제 기념일은 시월 구 일이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Ngày kỷ niệm của tôi là ngày 9 tháng 10.” (câu lịch sự, kiểu thân thiện), số viết bằng chữ.' },
        nearMisses: wordsOnly('제 기념일은 10월 9일이에요', '제 기념일은 십월 구 일이에요'),
        explanation: '제 기념일은 시월 구 일이에요: 시월 (tháng 10), 구 일 (ngày 9); 일 có patchim nên dùng 이에요.',
      }),
      typed({
        key: `${dates}-translate-birthday`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Sinh nhật của tôi là ngày 5 tháng 5.”`,
        answers: variants('제 생일은 {오월 오 일|5월 5일|5월 오 일}이에요'), mode: 'hangul', vocabIds: [...ids('je', 'saengil', 'wol'), ...num('오')],
        explanation: '제 생일은 오월 오 일이에요: tháng trước, ngày sau, và 일 có patchim nên dùng 이에요. Viết ngày tháng bằng chữ số cũng được ở câu này.',
      }),
      typed({
        key: `${dates}-translate-anniversary`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Ngày kỷ niệm của tôi là ngày 9 tháng 10.”`,
        answers: variants('제 기념일은 {시월 구 일|10월 9일|시월 9일}이에요'), mode: 'hangul', vocabIds: [...ids('je', 'ginyeomil', 'siwol', 'il'), ...num('구')],
        explanation: '제 기념일은 시월 구 일이에요: 시월 (tháng 10 bất quy tắc) và 구 일 (ngày 9). Viết bằng chữ số cũng được ở câu này.',
      }),
      typed({
        key: `${dates}-translate-ask-date`, speechAct: 'question', prompt: `Dịch sang tiếng Hàn ${POLITE}: “Ngày tháng là ngày mấy?” (hỏi bằng 날짜)`, answers: ['날짜가 며칠이에요'], mode: 'hangul', vocabIds: ids('naljja', 'myeochil'),
        explanation: '날짜가 며칠이에요? 날짜 không có patchim nên dùng 가; 며칠 + 이에요 (며칠 có patchim ㄹ).',
      }),
      withPassage(choice({
        key: `${dates}-review-money`, prompt: 'Ôn bài trước: tiền tiêu vặt là bao nhiêu?',
        options: [vi('100 đô la'), vi('10.000 yên'), vi('90 phần trăm')], correctIndex: 0,
        vocabIds: [...ids('yongdon', 'dalleo', 'peosenteu', 'en', 'man', 'baek'), ...num('구십')],
        explanation: 'Đoạn nói 용돈이 백 달러예요: tiền tiêu vặt là 100 đô la. 만 엔 là 10.000 yên; 구십 퍼센트 là 90 phần trăm (điểm).',
      }), '용돈이 백 달러예요. 점수가 구십 퍼센트예요. 저것은 만 엔이에요.'),
      typed({
        key: `${dates}-review-price`, prompt: `Ôn bài trước: dịch ${POLITE}: “Giá là 2.000 won.”`, answers: variants('가격이 {이천|2000} 원이에요'), mode: 'hangul', vocabIds: [...ids('gagyeok', 'cheon', 'won'), ...num('이')],
        explanation: '가격이 이천 원이에요: 이천 = 2 × 1.000, và 원 có patchim nên dùng 이에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: dates }),
  },
];

/** Explicit unit schedule: D9-D12 of stage TOPIK 1, two main lessons each; D12 closes with the unit checkpoint. */
export const schedule: readonly ScheduleRow[] = [
  { day: 9, mainLessons: [digits1, digits2], sideQuests: [], test: { slug: 't3-day9', kind: 'daily', warmUp: false, reviewVocabIds: [] } },
  { day: 10, mainLessons: [phone, tens], sideQuests: [], test: { slug: 't3-day10', kind: 'daily', warmUp: false, reviewVocabIds: [] } },
  { day: 11, mainLessons: [hundreds, tenThousands], sideQuests: [], test: { slug: 't3-day11', kind: 'daily', warmUp: false, reviewVocabIds: [] } },
  { day: 12, mainLessons: [months, dates], sideQuests: [], test: { slug: 't3-day12', kind: 'unit', warmUp: false, reviewVocabIds: [] } },
];
assertSchedule(schedule, 9);

// New directions and answers: no test answer or prompt repeats a practice question of the unit (guide A13 / D20).
const items = [
  // ---------------------------------------------------------------- Day 9 (4 / 3 / 3)
  item({ day: 9, category: 'lesson-a', question: choice({
    key: 't3-day9-a-pick-four', prompt: 'Ngày 9: chọn chữ Hangul của số 4.',
    options: ['오', '사', '삼'], correctIndex: 1, vocabIds: ids('o', 'sa', 'sam'),
    explanation: '사 là số 4. 오 là số 5; 삼 là số 3.' }) }),
  item({ day: 9, category: 'lesson-a', question: choice({
    key: 't3-day9-a-pick-zero', prompt: 'Ngày 9: khi đọc số điện thoại, số 0 thường đọc là gì?',
    options: ['영', '일', '공'], correctIndex: 2, vocabIds: ids('yeong', 'il', 'gong'),
    explanation: 'Số điện thoại thường đọc 0 là 공 (영 dùng trong toán học và điểm số). 일 là số 1.' }) }),
  item({ day: 9, category: 'lesson-a', question: typed({
    key: 't3-day9-a-write-253', prompt: 'Ngày 9: viết bằng chữ Hangul, từng số một: 2 5 3.', answers: ['이오삼'], mode: 'hangul', vocabIds: [...ids('o', 'sam'), ...num('이')],
    nearMisses: wordsOnly('253'),
    explanation: '2 = 이, 5 = 오, 3 = 삼: 이오삼.' }) }),
  item({ day: 9, category: 'lesson-a', question: typed({
    key: 't3-day9-a-listen-4321', prompt: `Ngày 9: ${TYPE_SENTENCE}`, answers: ['사삼이일'], mode: 'hangul', vocabIds: [...ids('sa', 'sam', 'il'), ...num('이')],
    listen: { speak: '사삼이일', fallback: 'Gõ bằng chữ Hangul dãy số 4-3-2-1, từng số một.' }, nearMisses: wordsOnly('4321'),
    explanation: '사삼이일 = 4-3-2-1.' }) }),
  item({ day: 9, category: 'lesson-b', question: choice({
    key: 't3-day9-b-pick-nine', prompt: 'Ngày 9: chọn câu đúng, nghĩa là “Đây là số 9.”',
    options: ['이것은 구 번이에요', '이것은 구 번예요', '이것은 번 구이에요'], correctIndex: 0, vocabIds: ids('igeot', 'gu', 'beon'),
    explanation: 'Số trước, 번 sau, và 번 có patchim nên dùng 이에요: 구 번이에요. 번예요 thiếu 이; 번 구 đảo thứ tự.' }) }),
  item({ day: 9, category: 'lesson-b', question: typed({
    key: 't3-day9-b-type-eight', prompt: `Ngày 9: dịch ${POLITE}, số viết bằng chữ: “Kia là số 8.”`, answers: ['저것은 팔 번이에요'], mode: 'hangul', vocabIds: ids('jeogeot', 'pal', 'beon'),
    nearMisses: wordsOnly('저것은 8 번이에요'),
    explanation: '저것은 팔 번이에요: 팔 (8) + 번, rồi 이에요.' }) }),
  item({ day: 9, category: 'lesson-b', question: choice({
    key: 't3-day9-b-listen-seven', prompt: `Ngày 9: ${LISTEN_SENTENCE}`,
    options: ['그것은 육 번이에요', '그것은 팔 번이에요', '그것은 칠 번이에요'], correctIndex: 2, vocabIds: ids('geugeot', 'yuk', 'pal', 'chil', 'beon'),
    listen: { speak: '그것은 칠 번이에요', fallback: 'Chọn câu có nghĩa “Đó là số 7.”' },
    explanation: 'Câu nghe là 그것은 칠 번이에요 (đó là số 7). 육 là 6; 팔 là 8.' }) }),
  item({ day: 9, category: 'review', question: withPassage(choice({
    key: 't3-day9-review-t2-have', prompt: 'Ôn T2: người viết có gì?',
    options: [vi('Câu hỏi và cuộc hẹn'), vi('Thời gian và cuộc hẹn'), vi('Câu hỏi và thời gian')], correctIndex: 0,
    vocabIds: ids('jeo', 'jilmun', 'geurigo', 'naengjanggo', 'eeokeon', 'sigan', 'yaksok', 'isseoyo', 'eopseoyo'),
    explanation: 'Đoạn nói 질문이 있어요 và 약속이 있어요: có câu hỏi và có hẹn. Người viết không có tủ lạnh và không có thời gian.' }), '저는 질문이 있어요. 그리고 냉장고가 없어요. 에어컨이 있어요. 시간이 없어요. 약속이 있어요.') }),
  item({ day: 9, category: 'review', question: typed({
    key: 't3-day9-review-t2-whose', speechAct: 'question', prompt: `Ôn T2: dịch ${POLITE}: “Cái này là đồ của ai?”`, answers: variants('이것은 {누구의|누구} 물건이에요'), mode: 'hangul', vocabIds: ids('igeot', 'nugu', 'mulgeon'),
    explanation: '이것은 누구의 물건이에요: 누구의 là “của ai”, 물건 có patchim ㄴ nên dùng 이에요.' }) }),
  item({ day: 9, category: 'review', question: typed({
    key: 't3-day9-review-t2-picture', prompt: `Ôn T2: dịch ${POLITE}: “Chủ của bức tranh đó là giáo viên.”`, answers: ['그 그림의 주인은 선생님이에요'], mode: 'hangul', vocabIds: ids('geu', 'geurim', 'juin', 'seonsaengnim'),
    explanation: '그 그림의 주인 + 은 (주인 có patchim ㄴ), 선생님 + 이에요.' }) }),
  // ---------------------------------------------------------------- Day 10 (4 / 3 / 3)
  item({ day: 10, category: 'lesson-a', question: choice({
    key: 't3-day10-a-pick-reading', prompt: 'Ngày 10: chọn cách đọc đúng số điện thoại 010-5678-1234, từng số một.',
    options: ['공일공 오육칠팔 일이삼사', '공일공 오십육 칠십팔 일이삼사', '공일공 오육칠팔 일이삼'], correctIndex: 0, vocabIds: [...ids('gong', 'il', 'o', 'yuk', 'chil', 'pal', 'sam', 'sa', 'sip'), ...num('이')],
    explanation: 'Mỗi số đọc riêng: 5 6 7 8 → 오육칠팔; 1 2 3 4 → 일이삼사. Một đáp án gộp chục (오십육), một đáp án thiếu số 4.' }) }),
  item({ day: 10, category: 'lesson-a', question: choice({
    key: 't3-day10-a-meaning-email', prompt: 'Ngày 10: 저는 이메일이 없어요 có nghĩa là gì?',
    options: [vi('Tôi không có email.'), vi('Tôi không có tin nhắn.'), vi('Tôi có email.')], correctIndex: 0, vocabIds: ids('jeo', 'imeil', 'eopseoyo'),
    explanation: '이메일이 없어요 là “không có email”. 문자 là tin nhắn; 있어요 là “có”.' }) }),
  item({ day: 10, category: 'lesson-a', question: typed({
    key: 't3-day10-a-type-number', prompt: `Ngày 10: dịch ${POLITE}: “Số điện thoại của tôi là 010-9876-5430.”`,
    answers: variants('제 전화번호는 {공일공 구팔칠육 오사삼공|영일영 구팔칠육 오사삼공|010 9876 5430|010-9876-5430}이에요'), mode: 'hangul',
    vocabIds: [...ids('je', 'jeonhwabeonho', 'yeong'), ...num('공일구팔칠육오사삼')],
    explanation: '제 전화번호는 + từng số (공일공 구팔칠육 오사삼공) + 이에요 (공 có patchim ㅇ). Viết bằng chữ số cũng được ở câu này.' }) }),
  item({ day: 10, category: 'lesson-a', question: typed({
    key: 't3-day10-a-listen-text', prompt: `Ngày 10: ${TYPE_SENTENCE}`, answers: ['저는 문자가 있어요'], mode: 'hangul', vocabIds: ids('jeo', 'munja', 'isseoyo'),
    listen: { speak: '저는 문자가 있어요', fallback: 'Gõ bằng Hangul câu có nghĩa “Tôi có tin nhắn.” (câu lịch sự, kiểu thân thiện) Có nêu chủ đề “tôi” ở đầu câu; giữ đủ tiểu từ.' },
    explanation: '저는 문자가 있어요 là câu được đọc; giữ cả 저는 và 가 trong bài nghe. 문자 không có patchim nên dùng 가.' }) }),
  item({ day: 10, category: 'lesson-b', question: choice({
    key: 't3-day10-b-pick-sixty-two', prompt: 'Ngày 10: chọn cách đọc đúng của 62.',
    options: ['육십이', '육이', '이십육'], correctIndex: 0, vocabIds: [...ids('yuk', 'sip'), ...num('이')],
    explanation: '62 = 6 × 10 + 2 → 육십이. 육이 đọc từng số; 이십육 là 26.' }) }),
  item({ day: 10, category: 'lesson-b', question: typed({
    key: 't3-day10-b-write-score', prompt: 'Ngày 10: viết bằng chữ Hangul: 38 điểm.', answers: ['삼십팔 점'], mode: 'hangul', vocabIds: [...ids('jeom', 'sip'), ...num('삼팔')],
    nearMisses: wordsOnly('38 점', '38점'),
    explanation: '38 = 3 × 10 + 8 → 삼십팔, rồi 점: 삼십팔 점.' }) }),
  item({ day: 10, category: 'lesson-b', question: choice({
    key: 't3-day10-b-listen-floor', prompt: `Ngày 10: ${LISTEN_SENTENCE}`,
    options: ['오 층이에요', '사 층이에요', '십 층이에요'], correctIndex: 1, vocabIds: ids('cheung', 'o', 'sa', 'sip'),
    listen: { speak: '사 층이에요', fallback: 'Chọn câu có nghĩa “Là tầng 4.”' },
    explanation: 'Câu nghe là 사 층이에요 (là tầng 4). 오 là 5; 십 là 10.' }) }),
  item({ day: 10, category: 'review', question: typed({
    key: 't3-day10-review-d9-write', prompt: 'Ôn ngày 9: viết bằng chữ Hangul, từng số một: 8 6 9.', answers: ['팔육구'], mode: 'hangul', vocabIds: ids('pal', 'yuk', 'gu'),
    nearMisses: wordsOnly('869'),
    explanation: '8 = 팔, 6 = 육, 9 = 구: 팔육구.' }) }),
  item({ day: 10, category: 'review', question: choice({
    key: 't3-day10-review-d9-meaning', prompt: 'Ôn ngày 9: 구 번이에요 có nghĩa là gì?',
    options: [vi('Là số 6.'), vi('Là số 9.'), vi('Là số 4.')], correctIndex: 1, vocabIds: ids('gu', 'beon'),
    explanation: '구 là 9 và 번 là “số ...”: 구 번이에요 là “là số 9”. 육 là 6; 사 là 4.' }) }),
  item({ day: 10, category: 'review', question: withPassage(choice({
    key: 't3-day10-review-t2-things', prompt: 'Ôn T2: cái nào không phải là phòng học?',
    options: ['이것', '그것', '저것'], correctIndex: 2, vocabIds: ids('igeot', 'geugeot', 'jeogeot', 'yeongeo', 'sukje', 'gyosil', 'sueop'),
    explanation: 'Đoạn nói 저것은 교실이 아니에요: cái kia không phải là phòng học. 이것 là sách tiếng Anh; 그것 là bài tập về nhà.' }),
  '이것은 영어 책이에요. 그것은 숙제예요. 저것은 교실이 아니에요. 이것은 수업이 아니에요.') }),
  // ---------------------------------------------------------------- Day 11 (4 / 3 / 3)
  item({ day: 11, category: 'lesson-a', question: choice({
    key: 't3-day11-a-pick-two-hundred', prompt: 'Ngày 11: chọn cách đọc đúng của 200.',
    options: ['이백', '백이', '이십백'], correctIndex: 0, vocabIds: [...ids('baek', 'sip'), ...num('이')],
    explanation: '200 = 2 × 100 → 이백. 백이 là 102; 이십백 không phải cách đọc.' }) }),
  item({ day: 11, category: 'lesson-a', question: choice({
    key: 't3-day11-a-meaning-notebook', prompt: 'Ngày 11: 이 공책은 이천 원이에요 có nghĩa là gì?',
    options: [vi('Quyển vở này giá 200 won.'), vi('Quyển vở này giá 20.000 won.'), vi('Quyển vở này giá 2.000 won.')], correctIndex: 2, vocabIds: [...ids('i', 'gongchaek', 'cheon', 'won'), ...num('이')],
    explanation: '이천 = 2 × 1.000 = 2.000. 이백 là 200; 이만 là 20.000.' }) }),
  item({ day: 11, category: 'lesson-a', question: typed({
    key: 't3-day11-a-write-4200', prompt: 'Ngày 11: viết bằng chữ Hangul: 4.200 won.', answers: ['사천이백 원'], mode: 'hangul', vocabIds: [...ids('won', 'cheon', 'baek'), ...num('사이')],
    nearMisses: wordsOnly('4200원', '4200 원'),
    explanation: '4.200 = 사천 (4 × 1.000) 이백 (2 × 100), rồi 원: 사천이백 원.' }) }),
  item({ day: 11, category: 'lesson-a', question: typed({
    key: 't3-day11-a-listen-coin', prompt: `Ngày 11: ${TYPE_SENTENCE}`, answers: ['이것은 오백 원 동전이에요'], mode: 'hangul', vocabIds: [...ids('igeot', 'won', 'dongjeon', 'baek'), ...num('오')],
    listen: { speak: '이것은 오백 원 동전이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Đây là đồng xu 500 won.” (câu lịch sự, kiểu thân thiện), số viết bằng chữ.' },
    nearMisses: wordsOnly('이것은 500 원 동전이에요', '이것은 500원 동전이에요'),
    explanation: '이것은 오백 원 동전이에요: 동전 có patchim ㄴ nên dùng 이에요.' }) }),
  item({ day: 11, category: 'lesson-b', question: choice({
    key: 't3-day11-b-pick-120000', prompt: 'Ngày 11: chọn cách đọc đúng của 120.000.',
    options: ['십이만', '일이만', '만이십'], correctIndex: 0, vocabIds: [...ids('man', 'sip', 'il'), ...num('이')],
    explanation: '120.000 = 12 × 10.000 → 십이만. 일이만 và 만이십 không phải cách đọc.' }) }),
  item({ day: 11, category: 'lesson-b', question: typed({
    key: 't3-day11-b-type-yen', prompt: `Ngày 11: dịch ${POLITE}, số viết bằng chữ: “Đây là 1.000 yên.”`, answers: ['이것은 천 엔이에요'], mode: 'hangul', vocabIds: ids('igeot', 'cheon', 'en'),
    nearMisses: wordsOnly('이것은 1000 엔이에요'),
    explanation: '이것은 천 엔이에요: 천 (1.000) đứng một mình, 엔 có patchim ㄴ nên dùng 이에요.' }) }),
  item({ day: 11, category: 'lesson-b', question: choice({
    key: 't3-day11-b-listen-allowance', prompt: `Ngày 11: ${LISTEN_SENTENCE}`,
    options: ['용돈이 만 원이에요', '용돈이 십만 원이에요', '용돈이 오만 원이에요'], correctIndex: 2, vocabIds: [...ids('yongdon', 'man', 'won', 'sip'), ...num('오')],
    listen: { speak: '용돈이 오만 원이에요', fallback: 'Chọn câu có nghĩa “Tiền tiêu vặt là 50.000 won.”' },
    explanation: 'Câu nghe là 용돈이 오만 원이에요 (50.000 won). 만 là 10.000; 십만 là 100.000.' }) }),
  item({ day: 11, category: 'review', question: choice({
    key: 't3-day11-review-d10-reading', prompt: 'Ôn ngày 10: chọn cách đọc đúng: điểm số là 47 điểm.',
    options: ['사칠 점', '칠십사 점', '사십칠 점'], correctIndex: 2, vocabIds: [...ids('jeomsu', 'jeom', 'sa', 'chil', 'sip')],
    explanation: '47 = 4 × 10 + 7 → 사십칠. 사칠 đọc từng số; 칠십사 là 74.' }) }),
  item({ day: 11, category: 'review', question: typed({
    key: 't3-day11-review-d10-phone', prompt: `Ôn ngày 10: dịch ${POLITE}: “Số điện thoại của tôi là 010-2468-1357.”`,
    answers: variants('제 전화번호는 {공일공 이사육팔 일삼오칠|010 2468 1357|010-2468-1357}이에요'), mode: 'hangul',
    vocabIds: [...ids('je', 'jeonhwabeonho', 'jeonhwa', 'beonho'), ...num('공일이사육팔삼오칠')],
    explanation: '제 전화번호는 + từng số (공일공 이사육팔 일삼오칠) + 이에요 (칠 có patchim). Viết bằng chữ số cũng được ở câu này.' }) }),
  item({ day: 11, category: 'review', question: choice({
    key: 't3-day11-review-t2-sajin', prompt: 'Ôn T2: chọn câu có nghĩa “Đây không phải là ảnh.”',
    options: ['이것은 사진이 아니에요', '이것은 사진가 아니에요', '이것은 사진은 아니에요'], correctIndex: 0, vocabIds: ids('igeot', 'sajin', 'anieyo'),
    explanation: '사진 có patchim ㄴ nên dùng 이: 사진이 아니에요. 사진가 sai tiểu từ.' }) }),
  // ---------------------------------------------------------------- Day 12 checkpoint (4 + 4 + 12)
  item({ day: 12, category: 'lesson-a', question: choice({
    key: 't3-day12-a-pick-november', prompt: 'Ngày 12: chọn cách đọc đúng của tháng 11.',
    options: ['십일월', '일일월', '십이월'], correctIndex: 0, vocabIds: ids('wol', 'sip', 'il'),
    explanation: 'Tháng 11 = 11 + 월 → 십일월. 십이월 là tháng 12; 일일월 không phải cách đọc.' }) }),
  item({ day: 12, category: 'lesson-a', question: choice({
    key: 't3-day12-a-meaning-oct', prompt: 'Ngày 12: 시월이에요 có nghĩa là gì?',
    options: [vi('Là tháng 4.'), vi('Là tháng 10.'), vi('Là tháng 12.')], correctIndex: 1, vocabIds: ids('siwol'),
    explanation: '시월 là tháng 10 (bất quy tắc). 사월 là tháng 4; 십이월 là tháng 12.' }) }),
  item({ day: 12, category: 'lesson-a', question: typed({
    key: 't3-day12-a-write-august', prompt: 'Ngày 12: viết bằng chữ Hangul: tháng 8.', answers: ['팔월'], mode: 'hangul', vocabIds: [...ids('wol', 'pal')], nearMisses: wordsOnly('8월', '8 월'),
    explanation: '8 = 팔, rồi 월: 팔월.' }) }),
  item({ day: 12, category: 'lesson-a', question: typed({
    key: 't3-day12-a-listen-year', prompt: `Ngày 12: ${TYPE_SENTENCE}`, answers: ['이천이십 년이에요'], mode: 'hangul', vocabIds: [...ids('nyeon'), ...num('이천십')],
    listen: { speak: '이천이십 년이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Là năm 2020.” (câu lịch sự, kiểu thân thiện), số viết bằng chữ.' }, nearMisses: wordsOnly('2020 년이에요', '2020년이에요'),
    explanation: '이천이십 년이에요: 이천 (2.000) 이십 (20) + 년; 년 có patchim ㄴ nên dùng 이에요.' }) }),
  item({ day: 12, category: 'lesson-b', question: choice({
    key: 't3-day12-b-pick-date-order', prompt: 'Ngày 12: chọn câu đúng, nghĩa là “Sinh nhật của tôi là ngày 23 tháng 9.”',
    options: ['제 생일은 이십삼 일 구월이에요', '제 생일은 구월 이십삼 일이에요', '제 생일은 구월 이십삼 월이에요'], correctIndex: 1, vocabIds: [...ids('saengil', 'je', 'wol', 'gu', 'il', 'sip'), ...num('이삼')],
    explanation: 'Tháng trước, ngày sau: 구월 이십삼 일 (23 = 이십삼). Đảo thứ tự hay dùng 월 hai lần đều sai.' }) }),
  item({ day: 12, category: 'lesson-b', question: typed({
    key: 't3-day12-b-type-ask', speechAct: 'question', prompt: `Ngày 12: dịch ${POLITE}: “Ngày kỷ niệm của bạn là ngày mấy tháng mấy?”`, answers: ['기념일이 몇 월 며칠이에요'], mode: 'hangul', vocabIds: ids('ginyeomil', 'myeot', 'wol', 'myeochil'),
    explanation: '기념일이 몇 월 며칠이에요? 몇 월 (mấy tháng) + 며칠 (ngày mấy); không viết 몇 일.' }) }),
  item({ day: 12, category: 'lesson-b', question: typed({
    key: 't3-day12-b-type-birthday', prompt: `Ngày 12: dịch ${POLITE}: “Sinh nhật của tôi là ngày 10 tháng 6.”`,
    answers: variants('제 생일은 {유월 십 일|6월 10일|유월 10일}이에요'), mode: 'hangul', vocabIds: [...ids('je', 'saengil', 'yuwol', 'il', 'sip')],
    explanation: '제 생일은 유월 십 일이에요: 유월 (tháng 6 bất quy tắc), 십 일 (ngày 10). Viết bằng chữ số cũng được ở câu này.' }) }),
  item({ day: 12, category: 'lesson-b', question: choice({
    key: 't3-day12-b-listen-birthday', prompt: `Ngày 12: ${LISTEN_SENTENCE}`,
    options: ['제 생일은 시월 오 일이에요', '제 생일은 오월 십 일이에요', '제 생일은 유월 오 일이에요'], correctIndex: 0, vocabIds: ids('saengil', 'je', 'siwol', 'o', 'il', 'yuwol'),
    listen: { speak: '제 생일은 시월 오 일이에요', fallback: 'Chọn câu có nghĩa “Sinh nhật của tôi là ngày 5 tháng 10.”' },
    explanation: 'Câu nghe là 제 생일은 시월 오 일이에요 (ngày 5 tháng 10). 유월 là tháng 6.' }) }),
  // review: day 9 (3)
  item({ day: 12, category: 'review', question: choice({
    key: 't3-day12-review-d9-pick', prompt: 'Ôn ngày 9: chọn chữ Hangul của số 7.',
    options: ['칠', '팔', '육'], correctIndex: 0, vocabIds: ids('chil', 'pal', 'yuk'),
    explanation: '칠 là số 7. 팔 là số 8; 육 là số 6.' }) }),
  item({ day: 12, category: 'review', question: typed({
    key: 't3-day12-review-d9-type', prompt: `Ôn ngày 9: dịch ${POLITE}, số viết bằng chữ: “Đây là số 5.”`, answers: ['이것은 오 번이에요'], mode: 'hangul', vocabIds: ids('igeot', 'o', 'beon'),
    nearMisses: wordsOnly('이것은 5 번이에요'),
    explanation: '이것은 오 번이에요: 오 (5) + 번, rồi 이에요.' }) }),
  item({ day: 12, category: 'review', question: typed({
    key: 't3-day12-review-d9-write', prompt: 'Ôn ngày 9: viết bằng chữ Hangul, đọc như số điện thoại: 0 1 0 2 3.', answers: ['공일공이삼', '영일영이삼'], mode: 'hangul', vocabIds: [...ids('gong', 'yeong', 'il', 'sam'), ...num('이')],
    nearMisses: wordsOnly('01023'),
    explanation: '0 = 공, 1 = 일, 0 = 공, 2 = 이, 3 = 삼: 공일공이삼.' }) }),
  // review: day 10 (3)
  item({ day: 12, category: 'review', question: choice({
    key: 't3-day12-review-d10-pick', prompt: 'Ôn ngày 10: chọn cách đọc đúng: điểm số là 78 điểm.',
    options: ['칠팔 점', '칠십팔 점', '팔십칠 점'], correctIndex: 1, vocabIds: ids('jeomsu', 'jeom', 'chil', 'pal', 'sip'),
    explanation: '78 = 7 × 10 + 8 → 칠십팔. 칠팔 đọc từng số; 팔십칠 là 87.' }) }),
  item({ day: 12, category: 'review', question: typed({
    key: 't3-day12-review-d10-type', prompt: `Ôn ngày 10: dịch ${POLITE}: “Tôi học năm thứ nhất.”`, answers: variants('{저는|} 일 학년이에요'), mode: 'hangul', vocabIds: ids('jeo', 'il', 'hangnyeon'),
    nearMisses: wordsOnly('저는 1 학년이에요', '1 학년이에요'),
    explanation: '일 학년이에요: 일 (1) + 학년, và 학년 có patchim nên dùng 이에요. Có thể thêm 저는.' }) }),
  item({ day: 12, category: 'review', question: withPassage(choice({
    key: 't3-day12-review-d10-passage', prompt: 'Ôn ngày 10: phòng 12 ở tầng mấy?',
    options: ['이 층', '삼 층', '십이 층'], correctIndex: 1, vocabIds: [...ids('jeo', 'munja', 'imeil', 'ho', 'cheung', 'sip', 'sam'), ...num('이')],
    explanation: 'Đoạn nói 십이 호는 삼 층이에요: phòng 12 ở tầng 3. Người viết có tin nhắn và không có email.' }),
  '저는 문자가 있어요. 이메일이 없어요. 십이 호는 삼 층이에요.') }),
  // review: day 11 (3)
  item({ day: 12, category: 'review', question: choice({
    key: 't3-day12-review-d11-pick', prompt: 'Ôn ngày 11: chọn cách đọc đúng của 3.000.',
    options: ['삼천', '삼백', '삼만'], correctIndex: 0, vocabIds: ids('sam', 'cheon', 'baek', 'man'),
    explanation: '3.000 = 3 × 1.000 → 삼천. 삼백 là 300; 삼만 là 30.000.' }) }),
  item({ day: 12, category: 'review', question: typed({
    key: 't3-day12-review-d11-price', prompt: `Ôn ngày 11: dịch ${POLITE}: “Đây là tờ tiền giấy 10.000 won.”`,
    answers: variants('이것은 {만|10000} 원 지폐예요'), mode: 'hangul', vocabIds: ids('igeot', 'man', 'won', 'jipye'),
    explanation: '이것은 만 원 지폐예요: 만 (10.000) đứng một mình, 지폐 không có patchim nên dùng 예요. Viết bằng chữ số cũng được ở câu này.' }) }),
  item({ day: 12, category: 'review', question: withPassage(choice({
    key: 't3-day12-review-d11-passage', prompt: 'Ôn ngày 11: cái nào là yên?',
    options: ['이것', '저것', '그것'], correctIndex: 1, vocabIds: ids('igeot', 'jeogeot', 'geugeot', 'baek', 'dalleo', 'man', 'en', 'dongjeon'),
    explanation: 'Đoạn nói 저것은 만 엔이에요: cái kia là 10.000 yên. 이것 là 100 đô la; 그것 là đồng xu.' }),
  '이것은 백 달러예요. 저것은 만 엔이에요. 그것은 동전이에요.') }),
  // review: T2 (3)
  item({ day: 12, category: 'review', question: choice({
    key: 't3-day12-review-t2-possessive', prompt: 'Ôn T2: chọn cụm đúng nghĩa “từ điển của giáo viên”.',
    options: ['선생님의 사전', '사전의 선생님', '선생님 사전의'], correctIndex: 0, vocabIds: ids('seonsaengnim', 'sajeon'),
    explanation: 'Chủ sở hữu đứng trước: 선생님의 사전. 사전의 선생님 đảo thứ tự nên sai nghĩa.' }) }),
  item({ day: 12, category: 'review', question: typed({
    key: 't3-day12-review-t2-have', prompt: `Ôn T2: dịch ${POLITE}, có tiểu từ: “Tôi có hẹn. Tôi không có thời gian.”`, answers: variants('저는 약속이 있어요 {저는|} 시간이 없어요'), mode: 'hangul',
    vocabIds: ids('jeo', 'yaksok', 'isseoyo', 'sigan', 'eopseoyo'),
    explanation: '저는 약속이 있어요 (약속 có patchim ㄱ nên dùng 이), rồi 시간이 없어요 (시간 có patchim ㄴ nên dùng 이).' }) }),
  item({ day: 12, category: 'review', question: choice({
    key: 't3-day12-review-t2-question', prompt: 'Ôn T2: chọn câu có nghĩa “Tôi có câu hỏi.”',
    options: ['저는 질문이 없어요', '저는 질문이 아니에요', '저는 질문이 있어요'], correctIndex: 2, vocabIds: ids('jeo', 'jilmun', 'eopseoyo', 'anieyo', 'isseoyo'),
    explanation: '“Có” là 있어요. 없어요 là “không có”; 아니에요 là “không phải là”.' }) }),
];

const lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>> = {
  [digits1]: { icon: '일이삼', reason: vi('Số Hán-Hàn xuất hiện trong số điện thoại, tiền và ngày tháng; học chúng trước khi ghép vào câu.') },
  [digits2]: { icon: '육칠팔', reason: vi('Nốt các số 6-10 và từ 번 “số ...”, để đọc được một dãy số bất kỳ.') },
  [phone]: { icon: '전화', reason: vi('Hỏi và nói số điện thoại là việc rất hay gặp khi làm quen; số cuối quyết định đuôi “là”.') },
  [tens]: { icon: '십', reason: vi('Số 11-99 theo quy tắc chục + 십 + đơn vị, dùng với tầng, phòng, năm học và điểm số.') },
  [hundreds]: { icon: '백천', reason: vi('Số trăm và nghìn dùng để nói giá tiền bằng won; 100 và 1.000 đứng một mình, không có “một” phía trước.') },
  [tenThousands]: { icon: '만', reason: vi('Tiếng Hàn đếm tiền theo 만 (10.000), khác cách nhóm theo nghìn của tiếng Việt; luyện kỹ để không nhầm giá.') },
  [months]: { icon: '유월', reason: vi('Tháng và năm, kèm hai tháng bất quy tắc 유월 và 시월 mà người học hay đọc sai.') },
  [dates]: { icon: '생일', reason: vi('Ghép năm, tháng, ngày và nói sinh nhật; thứ tự từ lớn đến nhỏ ngược với tiếng Việt.') },
};

export const { lessons, assessments, tests, quests, days } = finishUnit({
  unitId: UNIT, stageId: STAGE, meta, rawLessons, schedule, items, lessonMeta,
  // No lesson of T3 has a particle as its objective: a dropped 은/는 or 이/가 is accepted with a nudge (guide D30).
  particleLessons: [],
  checkpointTitles: { vi: 'Checkpoint T3: Số Hán-Hàn', en: 'T3 checkpoint: Sino-Korean numbers' },
});

export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
