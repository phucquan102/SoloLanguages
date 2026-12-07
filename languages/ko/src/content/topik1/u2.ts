import type { Lesson, LocalizedText, Unit } from '@solo/content-schema';
import type { UnitContent } from '../unit-content.ts';
import { assertSchedule } from '../schedule.ts';
import type { ScheduleRow } from '../schedule.ts';
import {
  dialogue, finishUnit, hangul, ids, introducedBy, item, LISTEN_SENTENCE, mistake, narration, objective, POLITE, questionKit, rule, say,
  sentence, tip, TYPE_SENTENCE, variants, vi, withPassage,
} from './kit.ts';

/**
 * Unit T2: things ("what is this"). Days 5-8 of stage TOPIK 1, eight main lessons, day 8 closes with the unit checkpoint (4 + 4 + 12).
 * Cloned from T1 (guide D26): narration, objective, `rule`, whole-sentence examples with one mini dialogue, mistakes, tips (pattern = WHY,
 * strategy last), 8-10 practice questions from choosing the form to producing the sentence, two `-review-` questions of older lessons.
 *
 * Authoring notes (author comments, never shown to learners):
 * - Style: 해요체 only (-이에요/-예요, 아니에요, 있어요/없어요). 합니다체 and 반말 are not taught; every Vietnamese-to-Korean prompt says POLITE.
 * - Order follows plan section 4: 이것/그것/저것 -> 뭐예요? -> 이/그/저 + noun (T1 promised "이 is covered properly in T2") -> N이/가 아니에요 ->
 *   은/는 vs 이/가 -> N의 -> 있어요/없어요 -> a writing lesson. 이/가 is first met with 아니에요 (the complement of 이에요/예요 negation) and the
 *   subject contrast comes after it, so the learner has seen both particles before they are contrasted.
 * - 저 has two meanings: 저 (tôi, T1 id `jeo`) and 저 (kia) before a noun. The schema allows one id per headword, so the determiner is taught in
 *   the lesson and noted on the `jeo` row; 이 and 그 have their own rows.
 * - Spoken contractions (이게, 이건, 이거, 그게) appear only in tips, never in examples or answers (not taught as vocabulary).
 * - Particle policy (guide D30): in the lessons whose objective is 이/가 or 은/는 (`particleLessons`) a dropped particle stays wrong with a hint that
 *   does not give the form; elsewhere it is accepted with a nudge. Answers use the vocabulary and forms taught up to that lesson only.
 * - Estimates, not measured: D5-D7 10 + 10 + 6 = 26 min, D8 10 + 10 + 10 (checkpoint) = 30 min.
 */
const FILE = 'languages/ko/src/content/topik1/u2.ts';
const STAGE = 'ko:stage:topik1';
const UNIT = 'ko:unit:t2';
const { meta, choice, typed } = questionKit(FILE);

const thisThat = 't2-this-that';
const whatIsThis = 't2-what-is-this';
const determiner = 't2-determiner';
const not = 't2-not';
const subjectTopic = 't2-subject-topic';
const possessive = 't2-possessive';
const exist = 't2-exist';
const myThings = 't2-my-things';

export const unit: Unit = {
  id: UNIT, stageId: STAGE, order: 2,
  titles: { vi: 'Đồ vật: đây là gì?', en: 'Things: what is this?' },
  canDo: [
    { vi: 'Chỉ đồ vật bằng 이것 / 그것 / 저것 và 이 / 그 / 저 + danh từ, hỏi và đáp “이것은 뭐예요?”.' },
    { vi: 'Phủ định bằng N이/가 아니에요, và phân biệt 은/는 (chủ đề) với 이/가 (chủ ngữ).' },
    { vi: 'Nói sở hữu với N의 N (cả 제 책, 누구의 책) và nói có / không có bằng N이/가 있어요 / 없어요.' },
    { vi: 'Đọc và viết đoạn ngắn 3-4 câu về đồ vật mình có và không có, nối bằng 그리고.' },
  ], ...meta({ declaration: 'unit', item: 't2' }),
};

const rawLessons: readonly Lesson[] = [
  // ======================================================================================== D5 · 1
  {
    id: `ko:lesson:${thisThat}`, stageId: STAGE, unitId: UNIT, order: 1, skill: 'grammar',
    titles: { vi: '이것 / 그것 / 저것 + 은 + danh từ', en: 'This / that / that over there: 이것 / 그것 / 저것' },
    vocabIds: introducedBy(UNIT, thisThat),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học cách chỉ vào đồ vật. Tiếng Hàn có ba từ chỉ định, và tin vui là tiếng Việt cũng chia ba: này, đó, kia. Bạn đã có sẵn cách nghĩ.'),
          say('Từ thứ nhất là “cái này”, dùng cho vật ở gần người nói. Nghe, rồi nghe thêm một lần.'),
          hangul('이것, 이것'),
          say('Từ thứ hai là “cái đó”, dùng cho vật ở gần người nghe, hoặc vật mà hai người vừa nhắc tới.'),
          hangul('그것, 그것'),
          say('Từ thứ ba là “cái kia”, dùng cho vật ở xa cả hai người.'),
          hangul('저것, 저것'),
          say('Cả ba kết thúc bằng patchim nên tiểu từ chủ đề là dạng dài mà bạn đã học ở đơn vị trước. Nghe cả câu: đây là sách.'),
          hangul('이것은 책이에요, 이것은 책이에요'),
          say('Còn đây là: đó là cái túi, rồi kia là cái đồng hồ. Chú ý cách chọn đuôi: túi có patchim, đồng hồ thì không.'),
          hangul('그것은 가방이에요'),
          hangul('저것은 시계예요'),
          say('Khuôn câu không đổi: từ chỉ định, tiểu từ chủ đề, danh từ, rồi đuôi “là”. Hôm nay bạn có thêm bút chì và điện thoại di động. Bạn xem ví dụ và nói to từng câu.'),
        ],
      }),
      objective({ text: 'Dùng 이것 / 그것 / 저것 + 은 + danh từ + 이에요/예요 để nói “cái này / cái đó / cái kia là ...”, chọn từ chỉ định theo khoảng cách, với sáu từ mới.' }),
      rule({
        text: '이것 (cái này, gần người nói), 그것 (cái đó, gần người nghe hoặc vừa được nhắc tới), 저것 (cái kia, xa cả hai) là ba đại từ chỉ vật. ' +
          'Chúng làm chủ đề của câu, nên đi với 은/는 như mọi danh từ: cả ba đều kết thúc bằng patchim ㅅ nên dùng 은. ' +
          'Phần còn lại giống bài đầu: danh từ + 이에요/예요 chọn theo patchim. Ví dụ 이것은 책이에요 (đây là sách), 저것은 시계예요 (kia là cái đồng hồ).',
        pattern: '이것/그것/저것 + 은 + Danh từ + 이에요 (có patchim) / 예요 (không có patchim)',
      }),
      sentence({ text: '이것은 책이에요', translation: 'Đây là sách.', vocabIds: ids('igeot') }),
      sentence({ text: '그것은 가방이에요', translation: 'Đó là cái túi.', vocabIds: ids('geugeot', 'gabang') }),
      sentence({ text: '저것은 시계예요', translation: 'Kia là cái đồng hồ.', vocabIds: ids('jeogeot') }),
      sentence({ text: '이것은 연필이에요', translation: 'Đây là bút chì.', vocabIds: ids('yeonpil') }),
      sentence({ text: '저것은 휴대폰이에요', translation: 'Kia là điện thoại di động.', vocabIds: ids('hyudaepon') }),
      mistake({
        wrong: '이것은 책예요', right: '이것은 책이에요',
        text: '책 kết thúc bằng ㄱ (patchim) nên đuôi là 이에요. Bỏ 이 là lỗi hay gặp khi nói nhanh; quy tắc chọn đuôi theo patchim vẫn dùng cho mọi danh từ.',
      }),
      mistake({
        wrong: '이것은 가방이에요', right: '그것은 가방이에요',
        text: 'Khi cái túi nằm gần người NGHE (xa bạn), bạn gọi nó là 그것 chứ không phải 이것. Hãy hỏi trước: vật này gần ai? Gần mình thì 이것, gần người nghe thì 그것, xa cả hai thì 저것.',
      }),
      tip({
        variant: 'pattern',
        text: 'Ba từ cùng một khung: 이 / 그 / 저 chỉ khoảng cách, còn 것 nghĩa là “cái, đồ vật”. Vì vậy 이것 = “cái này”, 그것 = “cái đó”, 저것 = “cái kia”. ' +
          'Nhớ cặp 이 – 그 – 저 là đủ để đọc cả ba, và bài sau bạn sẽ gặp lại chính ba chữ này đứng trước danh từ.',
      }),
      tip({
        variant: 'compare',
        text: 'Ba từ này gần với “này – đó – kia” của tiếng Việt về cách chia theo khoảng cách. Điểm cần chú ý là 그것: nó thường gắn với người nghe hoặc vật vừa nhắc tới, nên đừng dịch máy móc là “cái đó ở xa”.',
      }),
      tip({
        variant: 'articulation',
        text: 'Ba từ đổi cách đọc khi đứng một mình: 이것 đọc là [이걷], 그것 là [그걷], 저것 là [저걷] (ㅅ cuối từ đọc như ㄷ). Gắn tiểu từ thì nối âm: 이것은 đọc là [이거슨]. Nghe hai lần rồi đọc theo.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Chỉ vào ba đồ vật thật quanh bạn (gần, gần người đối diện, xa) và nói to câu 이것은 / 그것은 / 저것은 ... đúng khoảng cách.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${thisThat}-pick-eun`, prompt: 'Chọn tiểu từ đúng: 이것 + ___ 책이에요.',
        options: ['는', '은', '이에요'], correctIndex: 1, vocabIds: ids('igeot'),
        explanation: '이것 kết thúc bằng ㅅ (patchim) nên dùng 은: 이것은. 는 dành cho danh từ không có patchim; 이에요 là đuôi “là”, không phải tiểu từ chủ đề.',
      }),
      choice({
        key: `${thisThat}-pick-distance`, prompt: 'Vật nằm gần người NGHE, xa bạn. Bạn gọi nó là gì?',
        options: ['그것', '이것', '저것'], correctIndex: 0, vocabIds: ids('geugeot', 'igeot', 'jeogeot'),
        explanation: 'Vật gần người nghe là 그것. 이것 là vật gần người nói; 저것 là vật xa cả hai.',
      }),
      choice({
        key: `${thisThat}-meaning-watch`, prompt: '저것은 시계예요 có nghĩa là gì?',
        options: [vi('Đó là cái đồng hồ.'), vi('Kia là cái đồng hồ.'), vi('Đây là cái đồng hồ.')], correctIndex: 1, vocabIds: ids('jeogeot', 'sigye'),
        explanation: '저것 là “cái kia” nên 저것은 시계예요 là “kia là cái đồng hồ”. 그것 là “cái đó”; 이것 là “cái này”.',
      }),
      choice({
        key: `${thisThat}-listen-bag`, prompt: LISTEN_SENTENCE,
        options: ['이것은 연필이에요', '그것은 연필이에요', '그것은 가방이에요'], correctIndex: 2, vocabIds: ids('igeot', 'geugeot', 'yeonpil', 'gabang'),
        listen: { speak: '그것은 가방이에요', fallback: 'Chọn câu có nghĩa “Đó là cái túi.”' },
        explanation: 'Câu nghe là 그것은 가방이에요 (đó là cái túi). 연필 là bút chì; 이것 là cái này.',
      }),
      typed({
        key: `${thisThat}-listen-phone`, prompt: TYPE_SENTENCE, answers: ['저것은 휴대폰이에요'], mode: 'hangul', vocabIds: ids('jeogeot', 'hyudaepon'),
        listen: { speak: '저것은 휴대폰이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Kia là điện thoại di động.” (câu lịch sự, kiểu thân thiện)' },
        explanation: '저것은 휴대폰이에요: 저것 + 은, 휴대폰 có patchim ㄴ nên dùng 이에요.',
      }),
      typed({
        key: `${thisThat}-translate-pencil`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Đây là bút chì.”`, answers: ['이것은 연필이에요'], mode: 'hangul', vocabIds: ids('igeot', 'yeonpil'),
        explanation: '이것 + 은, 연필 có patchim ㄹ nên dùng 이에요: 이것은 연필이에요.',
      }),
      typed({
        key: `${thisThat}-translate-bag`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Kia là cái túi.”`, answers: ['저것은 가방이에요'], mode: 'hangul', vocabIds: ids('jeogeot', 'gabang'),
        explanation: '저것 + 은, 가방 có patchim ㅇ nên dùng 이에요: 저것은 가방이에요.',
      }),
      typed({
        key: `${thisThat}-translate-phone`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Đó là điện thoại di động.”`, answers: ['그것은 휴대폰이에요'], mode: 'hangul',
        vocabIds: ids('geugeot', 'hyudaepon'),
        explanation: '그것 + 은, 휴대폰 có patchim ㄴ nên dùng 이에요: 그것은 휴대폰이에요.',
      }),
      choice({
        key: `${thisThat}-review-book`, prompt: 'Ôn bài Hangul: 책 có nghĩa là gì?',
        options: [vi('Cái nhà'), vi('Cái bàn'), vi('Sách')], correctIndex: 2, vocabIds: ids('chaek', 'jip'),
        explanation: '책 (chaek) là sách. 집 là nhà.',
      }),
      typed({
        key: `${thisThat}-review-usa`, prompt: `Ôn bài T1: dịch ${POLITE}: “Tôi là người Mỹ.”`, answers: variants('{저는|} 미국 사람이에요'), mode: 'hangul',
        vocabIds: ids('jeo', 'miguk', 'saram'),
        explanation: '미국 사람이에요: nước trước 사람, và 사람 có patchim nên dùng 이에요. Có thể thêm 저는.',
      }),
    ], ...meta({ declaration: 'lessons', item: thisThat }),
  },
  // ======================================================================================== D5 · 2
  {
    id: `ko:lesson:${whatIsThis}`, stageId: STAGE, unitId: UNIT, order: 2, skill: 'grammar',
    titles: { vi: 'Hỏi “cái này là gì?”: 이것은 뭐예요?', en: 'Asking “what is this?”: 이것은 뭐예요?' },
    vocabIds: introducedBy(UNIT, whatIsThis),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học cách hỏi “cái này là gì?” và trả lời. Bạn đã gặp từ hỏi “cái gì” trong câu hỏi tên: từ này đứng đúng ở chỗ của danh từ.'),
          say('Muốn hỏi “cái này là gì”, bạn giữ nguyên khung câu bài trước và thay danh từ bằng từ hỏi. Từ hỏi không có patchim nên đuôi là dạng ngắn. Nghe, giọng đi lên ở cuối.'),
          hangul('이것은 뭐예요, 이것은 뭐예요'),
          say('Người trả lời nói tên đồ vật, và thường bỏ phần chủ đề vì cả hai đã biết. Nghe: là cái ô.'),
          hangul('우산이에요'),
          say('Nếu người hỏi đoán, bạn trả lời có hoặc không. Nghe: đó là cái ví à? Không, là kính mắt.'),
          hangul('그것은 지갑이에요'),
          hangul('아니요, 안경이에요'),
          say('Chú ý: khi hỏi bằng từ “cái gì”, bạn không trả lời vâng hay không. Bạn nói thẳng tên đồ vật. Còn thêm ba đồ vật: chìa khóa, máy tính và vở.'),
          hangul('열쇠예요, 열쇠예요'),
          hangul('컴퓨터예요'),
          hangul('공책이에요'),
          say('Từ chìa khóa đổi cách đọc, nghe kỹ ở phần mẹo. Giờ bạn xem các đoạn hội thoại ngắn và hỏi đáp to với từng đồ vật.'),
        ],
      }),
      objective({ text: 'Hỏi “này / đó / kia là gì?” bằng 이것은 뭐예요?, trả lời bằng tên đồ vật (hoặc 아니요 + thông tin đúng), với sáu từ đồ vật mới.' }),
      rule({
        text: 'Từ hỏi 뭐 (cái gì) đứng đúng chỗ của danh từ: 이것은 뭐예요? Vì 뭐 không có patchim nên đuôi là 예요. ' +
          'Trả lời bằng tên đồ vật + 이에요/예요 (chủ đề 이것은 thường bỏ): 우산이에요. Câu hỏi có từ hỏi thì không trả lời 네 / 아니요. ' +
          'Nếu người hỏi đoán (그것은 지갑이에요?) thì mới đáp 네, ... hoặc 아니요, [thông tin đúng].',
        pattern: '이것/그것/저것은 뭐예요? → (이것은) N이에요/예요.',
      }),
      dialogue({
        lines: [{ who: 'A', ko: '이것은 뭐예요?', vi: 'Cái này là gì?' }, { who: 'B', ko: '우산이에요.', vi: 'Là cái ô.' }],
        vocabIds: ids('usan'),
      }),
      dialogue({
        lines: [{ who: 'A', ko: '그것은 지갑이에요?', vi: 'Cái đó là cái ví à?' }, { who: 'B', ko: '아니요, 안경이에요.', vi: 'Không, là kính mắt.' }],
        vocabIds: ids('jigap', 'angyeong'),
      }),
      dialogue({
        lines: [{ who: 'A', ko: '저것은 뭐예요?', vi: 'Cái kia là gì?' }, { who: 'B', ko: '컴퓨터예요.', vi: 'Là máy tính.' }],
        vocabIds: ids('keompyuteo'),
      }),
      sentence({ text: '이것은 열쇠예요', translation: 'Đây là chìa khóa.', vocabIds: ids('yeolsoe') }),
      sentence({ text: '그것은 공책이에요', translation: 'Đó là quyển vở.', vocabIds: ids('gongchaek') }),
      mistake({
        wrong: '이것은 뭐에요', right: '이것은 뭐예요',
        text: '뭐 kết thúc bằng nguyên âm nên đuôi là 예요, và chuẩn chính tả viết 뭐예요 (không viết 뭐에요). Đây là lỗi chính tả rất hay gặp.',
      }),
      mistake({
        wrong: '이것은 뭐예요? 네, 우산이에요.', right: '이것은 뭐예요? 우산이에요.',
        text: 'Câu hỏi có từ “cái gì” không phải câu có/không, nên không trả lời 네. Bạn nói thẳng tên đồ vật: 우산이에요.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao 뭐 đứng ở chỗ danh từ? Vì tiếng Hàn không đảo trật tự khi hỏi: bạn chỉ thay phần chưa biết bằng từ hỏi. 이것은 책이에요 → 이것은 뭐예요. ' +
          'Hãy thấy cả hai câu là một khung, bạn chỉ đổi một chữ. Trong lời nói người Hàn thường rút 이것은 thành 이건 và 이것이 thành 이게 (이게 뭐예요? rất hay gặp); lúc này bạn đã hiểu sẵn khung gốc.',
      }),
      tip({
        variant: 'articulation',
        text: 'Cách đọc: 열쇠 đọc là [열쐬] (ㅅ sau ㄹ nghe căng hơn); hãy học như một từ riêng. Câu hỏi lên giọng ở cuối, câu trả lời thì xuống nhẹ: 이것은 뭐예요? 우산이에요.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Chỉ vào sáu đồ vật quanh bạn, tự hỏi “이것은 뭐예요?” rồi tự trả lời bằng tên đồ vật.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${whatIsThis}-answer-umbrella`, prompt: 'A: 이것은 뭐예요? — Chọn câu trả lời “Là cái ô.”',
        options: ['우산이에요', '우산예요', '우산에요'], correctIndex: 0, vocabIds: ids('usan'),
        explanation: '우산 kết thúc bằng ㄴ (patchim) nên dùng 이에요. 우산예요 thiếu 이; 우산에요 là cách viết sai.',
      }),
      choice({
        key: `${whatIsThis}-answer-computer`, prompt: 'Chọn dạng rút gọn. A: 저것은 뭐예요? — Chọn câu trả lời “Là máy tính.”',
        options: ['컴퓨터이에요', '컴퓨터예요', '컴퓨터에요'], correctIndex: 1, vocabIds: ids('jeogeot', 'mwo', 'keompyuteo'),
        explanation: '컴퓨터 kết thúc bằng nguyên âm nên dùng 예요. 컴퓨터이에요 là dạng đầy đủ đúng nhưng bài yêu cầu dạng rút gọn; 컴퓨터에요 là cách viết sai.',
      }),
      choice({
        key: `${whatIsThis}-meaning-dialogue`, prompt: 'A: 그것은 지갑이에요? B: 아니요, 안경이에요. — Chọn ý đúng của B.',
        options: [vi('Không phải ví, mà là kính mắt.'), vi('Đúng rồi, đó là cái ví thật.'), vi('Không phải ví, mà là chìa khóa.')], correctIndex: 0, vocabIds: ids('jigap', 'angyeong', 'aniyo', 'yeolsoe'),
        explanation: 'B nói 아니요 (không) rồi nói thông tin đúng: 안경이에요 (là kính mắt). A đoán đó là 지갑 (cái ví); 열쇠 mới là chìa khóa.',
      }),
      choice({
        key: `${whatIsThis}-listen-key`, prompt: LISTEN_SENTENCE,
        options: ['이것은 지갑이에요', '이것은 열쇠예요', '이것은 공책이에요'], correctIndex: 1, vocabIds: ids('igeot', 'jigap', 'yeolsoe', 'gongchaek'),
        listen: { speak: '이것은 열쇠예요', fallback: 'Chọn câu có nghĩa “Đây là chìa khóa.”' },
        explanation: 'Câu nghe là 이것은 열쇠예요 (đây là chìa khóa). 지갑 là cái ví; 공책 là quyển vở.',
      }),
      typed({
        key: `${whatIsThis}-listen-computer`, prompt: TYPE_SENTENCE, answers: ['저것은 컴퓨터예요'], mode: 'hangul', vocabIds: ids('jeogeot', 'keompyuteo'),
        listen: { speak: '저것은 컴퓨터예요', fallback: 'Gõ bằng Hangul câu có nghĩa “Kia là máy tính.” (câu lịch sự, kiểu thân thiện)' },
        explanation: '저것은 컴퓨터예요: 컴퓨터 kết thúc bằng nguyên âm nên dùng 예요.',
      }),
      typed({
        key: `${whatIsThis}-translate-ask`, prompt: `Dịch sang tiếng Hàn ${POLITE}, câu hỏi rồi câu đáp: “Cái này là gì? Là quyển vở.”`,
        answers: variants('이것은 뭐예요 {이것은|} 공책이에요'), mode: 'hangul', vocabIds: ids('igeot', 'mwo', 'gongchaek'),
        explanation: '이것은 뭐예요 (뭐 không patchim nên dùng 예요), rồi 공책이에요 (공책 có patchim ㄱ). Câu đáp có thể bỏ 이것은; dấu ? là tùy chọn khi chấm.',
      }),
      typed({
        key: `${whatIsThis}-translate-wallet`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Đó là cái ví. Kia là cặp kính.”`,
        answers: variants('그것은 지갑이에요 저것은 안경이에요'), mode: 'hangul', vocabIds: ids('geugeot', 'jigap', 'jeogeot', 'angyeong'),
        explanation: '그것은 지갑이에요 (지갑 có patchim ㅂ), rồi 저것은 안경이에요 (안경 có patchim ㅇ).',
      }),
      typed({
        key: `${whatIsThis}-translate-umbrella`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Đây là cái ô. Kia là chìa khóa.”`,
        answers: variants('이것은 우산이에요 저것은 열쇠예요'), mode: 'hangul', vocabIds: ids('igeot', 'usan', 'jeogeot', 'yeolsoe'),
        explanation: '이것은 우산이에요 (우산 có patchim ㄴ), rồi 저것은 열쇠예요 (열쇠 không có patchim).',
      }),
      choice({
        key: `${whatIsThis}-review-what`, prompt: 'Ôn bài Hangul: 뭐 có nghĩa là gì?',
        options: [vi('Tại sao'), vi('Ai'), vi('Cái gì')], correctIndex: 2, vocabIds: ids('mwo', 'wae'),
        explanation: '뭐 (mwo) là “cái gì”. 왜 là “tại sao”.',
      }),
      typed({
        key: `${whatIsThis}-review-thai`, prompt: `Ôn bài T1: dịch ${POLITE}: “Chị Mai là người Thái Lan.”`, answers: ['마이 씨는 태국 사람이에요'], mode: 'hangul', vocabIds: ids('ssi', 'taeguk', 'saram'),
        explanation: '마이 씨 + 는, 태국 사람이에요: nước trước 사람, và 사람 có patchim nên dùng 이에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: whatIsThis }),
  },
  // ======================================================================================== D6 · 1
  {
    id: `ko:lesson:${determiner}`, stageId: STAGE, unitId: UNIT, order: 3, skill: 'grammar',
    titles: { vi: '이 / 그 / 저 + danh từ: “quyển sách này”', en: '이 / 그 / 저 before a noun: “this book”' },
    vocabIds: introducedBy(UNIT, determiner),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài trước bạn chỉ đồ vật bằng một đại từ. Bài này bạn học cách nói “quyển sách này”, tức là từ chỉ định đứng trước danh từ. Bạn đã gặp một ví dụ ở đơn vị đầu: người này.'),
          say('Điều đầu tiên: bạn tách từ chỉ định ra. Chữ cuối của đại từ chính là chữ “cái, đồ vật”. Bỏ nó đi, bạn còn lại ba chữ ngắn: này, đó, kia.'),
          hangul('이, 그, 저'),
          say('Ba chữ ngắn này đứng TRƯỚC danh từ và viết cách một khoảng trắng. Khác tiếng Việt, nơi “này” đứng sau danh từ. Nghe: quyển sách này.'),
          hangul('이 책, 이 책'),
          say('Nghe thêm hai cụm: người đó, rồi người kia. Chữ cuối của cụm là người, như bạn đã học.'),
          hangul('그 사람'),
          hangul('저 사람'),
          say('Một chú ý: chữ kia và chữ “tôi” viết giống hệt nhau. Bạn phân biệt nhờ vị trí: đứng trước danh từ là “kia”, còn đứng trước tiểu từ chủ đề là “tôi”.'),
          say('Nghe cả câu, có tiểu từ chủ đề sau cụm: quyển sách này là sách tiếng Hàn.'),
          hangul('이 책은 한국어 책이에요, 이 책은 한국어 책이에요'),
          say('Hôm nay bạn có thêm bàn học, cánh cửa, ti vi và cái gương. Bạn xem ví dụ và nói to từng cụm.'),
        ],
      }),
      objective({ text: 'Dùng 이 / 그 / 저 đứng trước danh từ (이 책, 그 사람, 저 문) rồi gắn 은/는 và 이에요/예요, với sáu từ mới.' }),
      rule({
        text: '이 (này), 그 (đó), 저 (kia) đứng TRƯỚC danh từ, cách một khoảng trắng: 이 책 = quyển sách này. Đây chính là 이 trong 이 사람 (người này) của đơn vị T1; ' +
          '그 và 저 dùng giống hệt. Đại từ 이것 / 그것 / 저것 là cụm này cộng 것 (cái, đồ vật), nên 이것 = 이 + 것. ' +
          'Cả cụm làm chủ đề thì gắn 은/는 theo danh từ cuối: 이 책은 (책 có patchim), 저 문은 (문 có patchim). Hai danh từ đứng liền nhau tạo thành cụm: 한국어 책 = sách tiếng Hàn.',
        pattern: '이 / 그 / 저 + Danh từ + 은/는 + Danh từ + 이에요/예요',
      }),
      sentence({ text: '이 책은 한국어 책이에요', translation: 'Quyển sách này là sách tiếng Hàn.', vocabIds: ids('i') }),
      sentence({ text: '이 책상은 학생 책상이에요 / 저 문은 회사 문이에요', translation: 'Cái bàn này là bàn của học sinh. / Cánh cửa kia là cửa của công ty.', vocabIds: ids('chaeksang', 'mun'), speak: '이 책상은 학생 책상이에요 | 저 문은 회사 문이에요' }),
      sentence({ text: '그 텔레비전은 한국 텔레비전이에요', translation: 'Cái ti vi đó là ti vi Hàn Quốc.', vocabIds: ids('geu', 'tellebijeon') }),
      sentence({ text: '이 거울은 제 거울이에요', translation: 'Cái gương này là gương của tôi.', vocabIds: ids('geoul') }),
      dialogue({
        lines: [{ who: 'A', ko: '저 사람은 학생이에요?', vi: 'Người kia là học sinh à?' }, { who: 'B', ko: '네, 학생이에요.', vi: 'Vâng, là học sinh.' }],
      }),
      mistake({
        wrong: '책 이는 한국어 책이에요', right: '이 책은 한국어 책이에요',
        text: 'Tiếng Việt nói “sách này”, nhưng tiếng Hàn đặt 이 TRƯỚC danh từ: 이 책. Đừng đặt 이 sau danh từ rồi gắn tiểu từ như “책 이는”.',
      }),
      mistake({
        wrong: '이것 책은 한국어 책이에요', right: '이 책은 한국어 책이에요',
        text: '이것 đã có sẵn nghĩa “cái này” nên không đứng trước danh từ. Trước danh từ bạn dùng chữ ngắn 이 / 그 / 저: 이 책.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao có hai bộ từ? Bộ ngắn (이 / 그 / 저) đứng trước một danh từ; bộ dài (이것 / 그것 / 저것) đã gồm cả chữ 것 “cái” nên tự đứng làm chủ đề. ' +
          'Gặp một cụm, hỏi: sau từ chỉ định có danh từ không? Có thì dùng chữ ngắn, không có thì dùng 이것 / 그것 / 저것.',
      }),
      tip({
        variant: 'compare',
        text: 'Chữ “này – đó – kia” của tiếng Việt gần với 이 – 그 – 저 về nghĩa, nhưng vị trí khác: tiếng Việt đặt chúng SAU danh từ (sách này), tiếng Hàn đặt TRƯỚC (이 책).',
      }),
      tip({
        variant: 'articulation',
        text: 'Một từ đổi cách đọc: 책상 đọc là [책쌍] (ㅅ sau ㄱ nghe căng hơn); hãy học nó như một từ riêng. Còn 이 책은 đọc nối âm là [이 채근].',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Chỉ vào sáu đồ vật, nói to “이 ...” cho vật gần, “그 ...” cho vật gần người đối diện, “저 ...” cho vật xa.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${determiner}-pick-this`, prompt: 'Chọn cụm đúng nghĩa “quyển sách này”.',
        options: ['책 이', '이 책', '이것 책'], correctIndex: 1, vocabIds: ids('i', 'chaek', 'igeot'),
        explanation: '이 책: 이 đứng trước danh từ. 책 이 đảo thứ tự theo tiếng Việt; 이것 không đứng trước danh từ.',
      }),
      choice({
        key: `${determiner}-pick-particle`, prompt: 'Chọn câu đúng, nghĩa là “Cánh cửa kia là cửa của công ty.”',
        options: ['저 문는 회사 문이에요', '저 문은 회사 문예요', '저 문은 회사 문이에요'], correctIndex: 2, vocabIds: ids('jeo', 'mun', 'hoesa'),
        explanation: '문 có patchim ㄴ nên dùng 은, và 문 (đứng cuối) có patchim nên dùng 이에요. 문는 và 문예요 đều sai dạng.',
      }),
      choice({
        key: `${determiner}-meaning-tv`, prompt: '그 텔레비전은 한국 텔레비전이에요 có nghĩa là gì?',
        options: [vi('Cái ti vi đó là ti vi Hàn Quốc.'), vi('Cái ti vi này là ti vi Hàn Quốc.'), vi('Cái ti vi kia là ti vi Việt Nam.')], correctIndex: 0,
        vocabIds: ids('geu', 'tellebijeon', 'hanguk'),
        explanation: '그 là “đó” nên 그 텔레비전 là “cái ti vi đó”; 한국 là Hàn Quốc. 이 là “này”; 저 là “kia”.',
      }),
      choice({
        key: `${determiner}-listen-mirror`, prompt: LISTEN_SENTENCE,
        options: ['이 책상은 학생 책상이에요', '이 문은 학생 책상이에요', '이 거울은 제 거울이에요'], correctIndex: 2, vocabIds: ids('i', 'chaeksang', 'mun', 'geoul'),
        listen: { speak: '이 거울은 제 거울이에요', fallback: 'Chọn câu có nghĩa “Cái gương này là gương của tôi.”' },
        explanation: 'Câu nghe là 이 거울은 제 거울이에요 (cái gương này là gương của tôi). 책상 là bàn học; 문 là cửa.',
      }),
      typed({
        key: `${determiner}-listen-desk`, prompt: TYPE_SENTENCE, answers: ['이 책상은 학생 책상이에요'], mode: 'hangul', vocabIds: ids('i', 'chaeksang', 'haksaeng'),
        listen: { speak: '이 책상은 학생 책상이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Cái bàn này là bàn của học sinh.” (câu lịch sự, kiểu thân thiện)' },
        explanation: '이 책상은 학생 책상이에요: 책상 có patchim ㅇ nên dùng 은 và 이에요.',
      }),
      typed({
        key: `${determiner}-translate-book`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Quyển sách đó là sách tiếng Hàn.”`, answers: ['그 책은 한국어 책이에요'], mode: 'hangul', vocabIds: ids('geu', 'chaek', 'hangugeo'),
        explanation: '그 책 + 은 (책 có patchim), 한국어 책 + 이에요: 그 책은 한국어 책이에요.',
      }),
      typed({
        key: `${determiner}-translate-mirror`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Cái gương kia là gương của công ty.”`, answers: ['저 거울은 회사 거울이에요'], mode: 'hangul', vocabIds: ids('jeo', 'geoul', 'hoesa'),
        explanation: '저 거울 + 은 (거울 có patchim ㄹ), 회사 거울 + 이에요: 저 거울은 회사 거울이에요.',
      }),
      typed({
        key: `${determiner}-translate-tv`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Cái ti vi kia là ti vi Hàn Quốc.”`, answers: ['저 텔레비전은 한국 텔레비전이에요'], mode: 'hangul',
        vocabIds: ids('jeo', 'tellebijeon', 'hanguk'),
        explanation: '저 텔레비전 + 은 (텔레비전 có patchim ㄴ), 한국 텔레비전 + 이에요: 저 텔레비전은 한국 텔레비전이에요.',
      }),
      withPassage(choice({
        key: `${determiner}-review-passage`, prompt: 'Ôn bài trước: cái kia là gì?',
        options: [vi('Bút chì'), vi('Cái ô'), vi('Chìa khóa')], correctIndex: 1, vocabIds: ids('jeogeot', 'igeot', 'yeonpil', 'usan'),
        explanation: 'Đoạn nói 저것은 우산이에요: cái kia là cái ô. 이것 là cái này, và 이것 là bút chì.',
      }), '이것은 연필이에요. 저것은 우산이에요.'),
      typed({
        key: `${determiner}-review-england`, prompt: `Ôn bài T1: dịch ${POLITE}: “Anh Minsu là người Anh.”`, answers: ['민수 씨는 영국 사람이에요'], mode: 'hangul', vocabIds: ids('ssi', 'yeongguk', 'saram'),
        explanation: '민수 씨 + 는, 영국 사람이에요: nước trước 사람, và 사람 có patchim nên dùng 이에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: determiner }),
  },
  // ======================================================================================== D6 · 2
  {
    id: `ko:lesson:${not}`, stageId: STAGE, unitId: UNIT, order: 4, skill: 'grammar',
    titles: { vi: 'Phủ định: N이/가 아니에요', en: 'Negation: N이/가 아니에요 (is not)' },
    vocabIds: introducedBy(UNIT, not),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học cách nói “không phải là”. Tiếng Hàn dùng một từ riêng, không phải thêm chữ “không” trước đuôi “là”. Nghe từ ấy.'),
          hangul('아니에요, 아니에요'),
          say('Từ này đứng ở cuối câu, thay cho đuôi “là”. Nhưng danh từ đứng trước nó nhận một tiểu từ mới. Tiểu từ này cũng có hai dạng theo patchim. Có patchim thì dùng chữ thứ nhất, không có thì dùng chữ thứ hai.'),
          say('Nghe: đây không phải là sách. Sách có patchim.'),
          hangul('이것은 책이 아니에요, 이것은 책이 아니에요'),
          say('Nghe: kia không phải là cái đồng hồ. Đồng hồ không có patchim, nên đổi sang chữ thứ hai.'),
          hangul('저것은 시계가 아니에요, 저것은 시계가 아니에요'),
          say('Hai tiểu từ này đứng trước “không phải là”, đóng vai bổ ngữ của nó. Chủ đề của câu vẫn dùng tiểu từ chủ đề, chỉ danh từ phủ định mới đổi sang tiểu từ mới.'),
          say('Muốn nói thêm cái đúng là gì thì bạn nối bằng đuôi “là” quen thuộc. Nghe: không, không phải ảnh.'),
          hangul('아니요, 사진이 아니에요'),
          say('Hôm nay có thêm đồ vật, quà, ảnh, báo, tem, và chữ nghĩa là đồ vật. Xem ví dụ và đọc to từng câu.'),
        ],
      }),
      objective({ text: 'Phủ định bằng N이 (có patchim) / N가 (không có patchim) + 아니에요, chọn đúng tiểu từ, và dùng sáu từ mới (물건, 선물, 사진, 신문, 우표, 아니에요).' }),
      rule({
        text: '아니에요 là phủ định của 이에요/예요: “không phải là”. Danh từ ngay trước nó nhận tiểu từ 이 (bổ ngữ của 아니다, khi danh từ có patchim) hoặc 가 (khi không có patchim): ' +
          '책이 아니에요, 시계가 아니에요. Chủ đề của câu vẫn dùng 은/는: 이것은 책이 아니에요. ' +
          'Để nói cái đúng là gì, nối tiếp bằng N이에요/예요: 이것은 책이 아니에요. 공책이에요. Chính tả chuẩn là 아니에요, không viết 아니예요.',
        pattern: 'N이 (có patchim) / N가 (không có patchim) + 아니에요',
      }),
      sentence({ text: '이것은 책이 아니에요', translation: 'Đây không phải là sách.', vocabIds: ids('anieyo') }),
      sentence({ text: '그것은 선물이 아니에요 / 저것은 신문이 아니에요', translation: 'Đó không phải là quà. / Kia không phải là tờ báo.', vocabIds: ids('seonmul', 'sinmun'), speak: '그것은 선물이 아니에요 | 저것은 신문이 아니에요' }),
      sentence({ text: '저것은 제 물건이 아니에요', translation: 'Kia không phải là đồ của tôi.', vocabIds: ids('mulgeon') }),
      sentence({ text: '이것은 사진이 아니에요', translation: 'Đây không phải là ảnh.', vocabIds: ids('sajin') }),
      sentence({ text: '그것은 우표가 아니에요', translation: 'Đó không phải là con tem.', vocabIds: ids('upyo') }),
      dialogue({
        lines: [{ who: 'A', ko: '그것은 책이에요?', vi: 'Đó là sách à?' }, { who: 'B', ko: '아니요, 책이 아니에요. 공책이에요.', vi: 'Không, không phải sách. Là quyển vở.' }],
      }),
      mistake({
        wrong: '이것은 책이 아니예요', right: '이것은 책이 아니에요',
        text: 'Chuẩn chính tả viết 아니에요. Dạng 예요 chỉ dùng sau danh từ không có patchim; 아니 là một từ riêng nên luôn viết 아니에요.',
      }),
      mistake({
        wrong: '이것은 책가 아니에요', right: '이것은 책이 아니에요',
        text: '책 kết thúc bằng ㄱ (patchim) nên tiểu từ là 이, không phải 가. 가 chỉ dùng sau chữ không có patchim như 시계가.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao đổi sang 이/가 mà không giữ 은/는? Vì 은/는 nêu chủ đề của câu (이것은), còn danh từ bị phủ định (책이) là phần thông tin được nói tới, nên nhận tiểu từ khác. ' +
          'Cách chọn dạng vẫn là câu hỏi quen: danh từ có patchim không? Có → 이 / 은 / 이에요; không → 가 / 는 / 예요.',
      }),
      tip({
        variant: 'compare',
        text: 'Tiếng Việt chỉ thêm “không” trước “là”: không phải là. Tiếng Hàn dùng hẳn một từ riêng (아니에요) và thêm tiểu từ vào danh từ trước nó, nên “không phải sách” không dịch từng chữ được.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Chỉ vào ba đồ vật và nói sai có chủ ý (“이것은 ... 이/가 아니에요”), rồi nói đúng bằng ...이에요/예요.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${not}-pick-particle`, prompt: 'Chọn tiểu từ đúng: 이것은 사진___ 아니에요.',
        options: ['가', '는', '이'], correctIndex: 2, vocabIds: ids('sajin', 'anieyo'),
        explanation: '사진 kết thúc bằng ㄴ (patchim) nên dùng 이: 사진이 아니에요. 가 dành cho danh từ không có patchim; 는 là tiểu từ chủ đề.',
      }),
      choice({
        key: `${not}-pick-ga`, prompt: 'Chọn câu đúng, nghĩa là “Đó không phải là con tem.”',
        options: ['그것은 우표이 아니에요', '그것은 우표가 아니예요', '그것은 우표가 아니에요'], correctIndex: 2, vocabIds: ids('geugeot', 'upyo', 'anieyo'),
        explanation: '우표 không có patchim nên dùng 가, và 아니에요 viết 에요. 우표이 sai tiểu từ; 아니예요 sai chính tả.',
      }),
      choice({
        key: `${not}-meaning-gift`, prompt: '그것은 선물이 아니에요 có nghĩa là gì?',
        options: [vi('Đó là quà.'), vi('Đó không phải là quà.'), vi('Đó không phải là tờ báo.')], correctIndex: 1, vocabIds: ids('seonmul', 'sinmun'),
        explanation: '선물이 아니에요 là “không phải là quà”. 신문 là tờ báo.',
      }),
      choice({
        key: `${not}-listen-newspaper`, prompt: LISTEN_SENTENCE,
        options: ['이것은 신문이 아니에요', '이것은 사진이 아니에요', '이것은 우표가 아니에요'], correctIndex: 0, vocabIds: ids('igeot', 'sinmun', 'sajin', 'upyo'),
        listen: { speak: '이것은 신문이 아니에요', fallback: 'Chọn câu có nghĩa “Đây không phải là tờ báo.”' },
        explanation: 'Câu nghe là 이것은 신문이 아니에요 (đây không phải là tờ báo). 사진 là ảnh; 우표 là tem.',
      }),
      typed({
        key: `${not}-listen-thing`, prompt: TYPE_SENTENCE, answers: ['저것은 제 물건이 아니에요'], mode: 'hangul', vocabIds: ids('jeogeot', 'je', 'mulgeon'),
        listen: { speak: '저것은 제 물건이 아니에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Kia không phải là đồ của tôi.” (câu lịch sự, kiểu thân thiện)' },
        explanation: '저것은 제 물건이 아니에요: 물건 có patchim ㄴ nên dùng 이.',
      }),
      typed({
        key: `${not}-translate-book`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ sau từng danh từ: “Đây không phải là sách. Kia không phải là đồ của tôi.”`,
        answers: variants('이것은 책이 아니에요 저것은 제 물건이 아니에요'), mode: 'hangul', vocabIds: ids('igeot', 'chaek', 'anieyo', 'jeogeot', 'je', 'mulgeon'),
        explanation: '책 có patchim ㄱ nên dùng 이; 물건 có patchim ㄴ nên dùng 이. Thiếu 이 là câu sai ở bài này.',
      }),
      typed({
        key: `${not}-translate-watch`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ sau từng danh từ: “Kia không phải là cái đồng hồ. Đó không phải là quà.”`,
        answers: variants('저것은 시계가 아니에요 그것은 선물이 아니에요'), mode: 'hangul', vocabIds: ids('jeogeot', 'sigye', 'anieyo', 'geugeot', 'seonmul'),
        explanation: '시계 không có patchim nên dùng 가; 선물 có patchim ㄹ nên dùng 이.',
      }),
      typed({
        key: `${not}-translate-photo`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ sau “ảnh”: “Đó không phải là ảnh. Là báo.”`,
        answers: variants('그것은 사진이 아니에요 신문이에요'), mode: 'hangul', vocabIds: ids('geugeot', 'sajin', 'sinmun', 'anieyo'),
        explanation: '그것은 사진이 아니에요 (사진 có patchim nên dùng 이), rồi 신문이에요 (신문 có patchim ㄴ).',
      }),
      choice({
        key: `${not}-review-key`, prompt: 'Ôn bài trước: chọn câu có nghĩa “Kia là chìa khóa.”',
        options: ['저것은 안경이에요', '저것은 열쇠예요', '저것은 지갑이에요'], correctIndex: 1, vocabIds: ids('jeogeot', 'angyeong', 'yeolsoe', 'jigap'),
        explanation: '열쇠 là chìa khóa nên 저것은 열쇠예요 là “kia là chìa khóa”. 안경 là kính mắt; 지갑 là cái ví.',
      }),
      typed({
        key: `${not}-review-australia`, prompt: `Ôn bài T1: dịch ${POLITE}: “Bạn là người nước nào? Tôi là người Úc.”`, answers: variants('어느 나라 사람이에요 {저는|} 호주 사람이에요'), mode: 'hangul',
        vocabIds: ids('eoneu', 'nara', 'saram', 'jeo', 'hoju'),
        explanation: '어느 나라 사람이에요? hỏi quốc tịch, rồi 호주 사람이에요 (nước trước 사람). Có thể thêm 저는.',
      }),
    ], ...meta({ declaration: 'lessons', item: not }),
  },
  // ======================================================================================== D7 · 1
  {
    id: `ko:lesson:${subjectTopic}`, stageId: STAGE, unitId: UNIT, order: 5, skill: 'grammar',
    titles: { vi: '은/는 (chủ đề) và 이/가 (chủ ngữ); 누구예요?', en: 'Topic 은/는 versus subject 이/가; asking “who?”' },
    vocabIds: introducedBy(UNIT, subjectTopic),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bạn đã gặp hai cặp tiểu từ: một cặp nêu chủ đề, một cặp đánh dấu chủ ngữ. Hôm nay bạn học khi nào dùng cặp nào. Cuối bài bạn cũng học hỏi “ai”.'),
          say('Cặp chủ đề nghĩa là “còn, về phần”. Bạn dùng nó khi người nghe đã biết bạn đang nói về ai hoặc cái gì. Nghe: tôi là học sinh.'),
          hangul('저는 학생이에요, 저는 학생이에요'),
          say('Cặp chủ ngữ chỉ ra ai hoặc cái gì là “người thực hiện”, và thường là thông tin cần nói tới. Nó hay xuất hiện khi trả lời câu hỏi “ai”. Từ hỏi “ai” gồm một từ cộng tiểu từ chủ ngữ, và hai âm hợp lại thành một dạng riêng.'),
          hangul('누구, 누가'),
          say('Nghe: ai là học sinh? Chính tôi là học sinh. Chú ý chữ “tôi” đổi dạng khi nhận tiểu từ chủ ngữ.'),
          hangul('누가 학생이에요'),
          hangul('제가 학생이에요, 제가 학생이에요'),
          say('Vì sao đổi dạng? Vì khi chữ “tôi” nhận tiểu từ chủ ngữ, nó đổi dạng và thành chữ có nguyên âm khác. Bạn học thuộc hai dạng này như hai từ mới.'),
          say('Còn một câu hỏi rất hay dùng: người này là ai? Nghe cả hỏi và đáp.'),
          hangul('이 사람은 누구예요'),
          hangul('민수 씨예요'),
          say('Hôm nay có thêm từ về lớp học: tiếng Anh, phòng học, bài tập, kỳ thi, giờ học. Bạn xem ví dụ và nói to từng câu.'),
        ],
      }),
      objective({ text: 'Phân biệt 은/는 (chủ đề, “còn...”) với 이/가 (chủ ngữ, trả lời “ai/cái nào”), biết 저 → 제가 và 누구 → 누가, và hỏi 누구예요?' }),
      rule({
        text: '은/는 nêu chủ đề: điều đã biết, đang nói về. 이/가 đánh dấu chủ ngữ: ai hoặc cái gì là người thực hiện, thường là thông tin mới hoặc là câu trả lời cho “누가”. ' +
          'Cùng một khung 저는 학생이에요 (về phần tôi, tôi là học sinh) so với 제가 학생이에요 (chính tôi là học sinh, khi trả lời “누가 학생이에요?”). ' +
          'Hai chữ đổi dạng: 저 + 가 = 제가 (không viết 저가), 누구 + 가 = 누가 (không viết 누구가). Hỏi người: 이 사람은 누구예요? Đáp: 민수 씨예요.',
        pattern: 'N은/는 (chủ đề: “còn...”) ≠ N이/가 (chủ ngữ; khi trả lời 누가 thì mang nghĩa “chính…”); 저 → 제가, 누구 → 누가',
      }),
      dialogue({
        lines: [{ who: 'A', ko: '이 사람은 누구예요?', vi: 'Người này là ai?' }, { who: 'B', ko: '민수 씨예요.', vi: 'Là anh Minsu.' }],
        vocabIds: ids('nugu'),
      }),
      dialogue({
        lines: [{ who: 'A', ko: '누가 선생님이에요?', vi: 'Ai là giáo viên?' }, { who: 'B', ko: '민수 씨가 선생님이에요.', vi: 'Chính anh Minsu là giáo viên.' }],
      }),
      sentence({ text: '저는 학생이에요 / 제가 학생이에요', translation: 'Về phần tôi, tôi là học sinh. / Chính tôi là học sinh.', speak: '저는 학생이에요 | 제가 학생이에요' }),
      sentence({ text: '이것은 영어 책이에요', translation: 'Đây là sách tiếng Anh.', vocabIds: ids('yeongeo') }),
      sentence({ text: '그 교실은 영어 교실이 아니에요 / 이것은 숙제예요', translation: 'Phòng học đó không phải là phòng học tiếng Anh. / Đây là bài tập về nhà.', vocabIds: ids('geu', 'yeongeo', 'gyosil', 'sukje'), speak: '그 교실은 영어 교실이 아니에요 | 이것은 숙제예요' }),
      sentence({ text: '저것은 시험이 아니에요 / 이 수업은 영어 수업이에요', translation: 'Kia không phải là bài thi. / Buổi học này là giờ học tiếng Anh.', vocabIds: ids('siheom', 'i', 'yeongeo', 'sueop'), speak: '저것은 시험이 아니에요 | 이 수업은 영어 수업이에요' }),
      mistake({
        wrong: '저가 학생이에요', right: '제가 학생이에요',
        text: '저 + 가 không viết thành 저가: chữ “tôi” đổi dạng thành 제가 khi làm chủ ngữ. Hãy học 제가 như một từ riêng (tương tự 누구 → 누가).',
      }),
      mistake({
        wrong: '누구가 학생이에요?', right: '누가 학생이에요?',
        text: '누구 + 가 hợp lại thành 누가 (không viết 누구가). Đây là dạng cố định khi hỏi “ai” ở vị trí chủ ngữ: 누가 학생이에요?',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao có hai cặp? Vì tiếng Hàn tách “nói về cái gì” (은/는) khỏi “cái gì / ai là người làm hay là câu trả lời” (이/가). ' +
          'Quy tắc nhớ: câu hỏi có 누가 thì câu trả lời mang 이/가 (제가, 민수 씨가); câu nói về một chủ đề đã biết thì mang 은/는 (저는, 이것은). Cách chọn dạng vẫn theo patchim.',
      }),
      tip({
        variant: 'compare',
        text: '“Chính tôi là học sinh” gần với 제가 학생이에요, còn “Tôi thì là học sinh” gần với 저는 학생이에요. Sự khác biệt này là sắc thái, không phải đúng sai, và bạn sẽ gặp lại ở T12.',
      }),
      tip({
        variant: 'articulation',
        text: 'Một từ đổi cách đọc: 숙제 đọc là [숙쩨] (ㅈ sau ㄱ nghe căng hơn); hãy học nó như một từ riêng. Còn câu hỏi 누가 학생이에요? lên giọng ở cuối.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Tự hỏi “누가 학생이에요?” rồi trả lời “제가 학생이에요” và “저는 학생이에요”; nghe sự khác nhau về trọng tâm.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${subjectTopic}-pick-who`, prompt: 'Chọn câu trả lời cho “누가 학생이에요?” (chính tôi là học sinh).',
        options: ['제가 학생이에요', '저는 학생이에요', '저가 학생이에요'], correctIndex: 0, vocabIds: ids('haksaeng', 'jeo'),
        explanation: 'Trả lời câu hỏi “ai” thì chủ ngữ mang 이/가, và 저 + 가 đổi thành 제가. 저가 là dạng sai; 저는 là chủ đề.',
      }),
      choice({
        key: `${subjectTopic}-pick-nuga`, prompt: 'Chọn câu hỏi đúng, nghĩa là “Ai là giáo viên?”',
        options: ['누구가 선생님이에요?', '누가 선생님이에요?', '누구는 선생님이에요?'], correctIndex: 1, vocabIds: ids('nugu', 'seonsaengnim'),
        explanation: 'Ai làm chủ ngữ thì là 누가 (누구 + 가 hợp lại). 누구가 là dạng sai.',
      }),
      withPassage(choice({
        key: `${subjectTopic}-read-things`, prompt: 'Trong đoạn này, 숙제 là cái nào?',
        options: ['이것', '저것', '그것'], correctIndex: 2, vocabIds: ids('igeot', 'geugeot', 'jeogeot', 'yeongeo', 'sukje', 'gyosil'),
        explanation: 'Đoạn nói 그것은 숙제예요: cái đó là bài tập về nhà. 이것 là sách tiếng Anh; 저것은 교실이 아니에요 (kia không phải là phòng học).',
      }), '이것은 영어 책이에요. 그것은 숙제예요. 저것은 교실이 아니에요.'),
      choice({
        key: `${subjectTopic}-listen-classroom`, prompt: LISTEN_SENTENCE,
        options: ['이것은 시험이 아니에요', '이 수업은 영어 수업이 아니에요', '이 교실은 영어 교실이 아니에요'], correctIndex: 2, vocabIds: ids('igeot', 'siheom', 'sueop', 'gyosil'),
        listen: { speak: '이 교실은 영어 교실이 아니에요', fallback: 'Chọn câu có nghĩa “Phòng học này không phải là phòng học tiếng Anh.”' },
        explanation: 'Câu nghe là 이 교실은 영어 교실이 아니에요 (phòng học này không phải là phòng học tiếng Anh). 시험 là bài thi, kỳ thi; 수업 là giờ học.',
      }),
      typed({
        key: `${subjectTopic}-listen-english`, prompt: TYPE_SENTENCE, answers: ['이 수업은 영어 수업이에요'], mode: 'hangul', vocabIds: ids('i', 'yeongeo', 'sueop'),
        listen: { speak: '이 수업은 영어 수업이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Buổi học này là giờ học tiếng Anh.” (câu lịch sự, kiểu thân thiện)' },
        explanation: '이 수업은 영어 수업이에요: 수업 có patchim ㅂ nên dùng 은 và 이에요.',
      }),
      typed({
        key: `${subjectTopic}-translate-whoisit`, speechAct: 'question', prompt: `Dịch sang tiếng Hàn ${POLITE}: “Người này là ai?”`, answers: ['이 사람은 누구예요'], mode: 'hangul', vocabIds: ids('i', 'saram', 'nugu'),
        explanation: '이 사람 + 은 (사람 có patchim), 누구 + 예요 (không patchim): 이 사람은 누구예요?',
      }),
      typed({
        key: `${subjectTopic}-translate-i`, prompt: `Dịch sang tiếng Hàn ${POLITE}, trả lời “누가 학생이에요?” (có tiểu từ chủ ngữ): “Chính tôi là học sinh.”`,
        answers: ['제가 학생이에요'], mode: 'hangul', vocabIds: ids('haksaeng'),
        explanation: '저 + 가 đổi thành 제가, rồi 학생이에요: 제가 학생이에요. Thiếu tiểu từ chủ ngữ ở bài này là câu sai.',
      }),
      typed({
        key: `${subjectTopic}-translate-not-exam`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ sau “bài thi”: “Đây là bài tập về nhà. Đó không phải là bài thi.”`,
        answers: variants('이것은 숙제예요 그것은 시험이 아니에요'), mode: 'hangul', vocabIds: ids('igeot', 'sukje', 'geugeot', 'siheom', 'anieyo'),
        explanation: '이것은 숙제예요 (숙제 không patchim), rồi 그것은 시험이 아니에요 (시험 có patchim ㅁ nên dùng 이).',
      }),
      withPassage(choice({
        key: `${subjectTopic}-review-passage`, prompt: 'Ôn bài trước: cái nào là của công ty?',
        options: [vi('Cái bàn'), vi('Cánh cửa'), vi('Cái ti vi')], correctIndex: 1,
        vocabIds: ids('i', 'chaeksang', 'jeo', 'mun', 'hoesa', 'geu', 'tellebijeon', 'geoul', 'je'),
        explanation: 'Đoạn nói 저 문은 회사 문이에요: cánh cửa kia là cửa của công ty. 책상 là bàn của học sinh; 텔레비전 là ti vi Hàn Quốc.',
      }), '이 책상은 학생 책상이에요. 저 문은 회사 문이에요. 그 텔레비전은 한국 텔레비전이에요. 이 거울은 제 거울이에요.'),
      typed({
        key: `${subjectTopic}-review-thing`, prompt: `Ôn bài trước: dịch ${POLITE}, có tiểu từ sau “đồ vật”: “Đây không phải là đồ vật của tôi.”`, answers: ['이것은 제 물건이 아니에요'], mode: 'hangul',
        vocabIds: ids('igeot', 'je', 'mulgeon', 'anieyo'),
        explanation: '물건 có patchim ㄴ nên dùng 이: 이것은 제 물건이 아니에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: subjectTopic }),
  },
  // ======================================================================================== D7 · 2
  {
    id: `ko:lesson:${possessive}`, stageId: STAGE, unitId: UNIT, order: 6, skill: 'grammar',
    titles: { vi: 'Sở hữu: N의 N (“của”)', en: 'Possession: N의 N (“of / belonging to”)' },
    vocabIds: introducedBy(UNIT, possessive),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học nói “của”: cái túi của tôi, cái bút của anh Minsu. Tiếng Hàn dùng một tiểu từ ngắn, và thứ tự khác tiếng Việt.'),
          say('Trong tiếng Việt, vật đứng trước và chủ sở hữu đứng sau: bút của anh Minsu. Trong tiếng Hàn đảo lại: chủ sở hữu trước, rồi tiểu từ, rồi vật. Nghe: bút bi của anh Minsu.'),
          hangul('민수 씨의 볼펜, 민수 씨의 볼펜'),
          say('Chữ của bạn đã học ở dạng gộp: chữ “của tôi” mà bạn dùng với tên, và nó chính là chữ “tôi” cộng tiểu từ sở hữu gộp lại. Nghe: sách của tôi, rồi máy ảnh của tôi.'),
          hangul('제 책'),
          hangul('제 카메라'),
          say('Nghe thêm cách hỏi “của ai”: cái cốc này là của ai?'),
          hangul('이 컵은 누구의 컵이에요, 이 컵은 누구의 컵이에요'),
          say('Đáp: cái cốc của tôi. Và nói về chủ sở hữu: chủ của cái túi này là bạn tôi.'),
          hangul('제 컵이에요'),
          hangul('이 가방의 주인은 친구예요'),
          say('Một điều thú vị khi nói: tiểu từ sở hữu thường đọc là một âm khác, và nhiều khi người ta bỏ hẳn nó. Mẹo ở dưới giải thích. Giờ bạn xem ví dụ và đọc to.'),
        ],
      }),
      objective({ text: 'Dùng N의 N để nói “N2 của N1” (chủ sở hữu trước, vật sau), hiểu 제 = 저의, hỏi 누구의 N예요?, với sáu từ mới.' }),
      rule({
        text: '의 gắn sau chủ sở hữu và đứng giữa hai danh từ: 선생님의 책 = sách của giáo viên (chủ sở hữu TRƯỚC, vật SAU, ngược với tiếng Việt). ' +
          '제 là dạng gộp của 저의, nên 제 책 = 저의 책 = “sách của tôi”. Hỏi chủ sở hữu bằng 누구의: 누구의 컵이에요? Khi nói, 의 thường đọc là [에] và nhiều lúc được bỏ giữa hai danh từ (선생님 책). Khi nói, 누구의 컵 thường thành 누구 컵 (누구 거예요?). ' +
          'Cả cụm làm chủ đề thì gắn 은/는 theo danh từ cuối.',
        pattern: 'N1의 N2 (N2 của N1); 제 = 저의; 누구의 N',
      }),
      sentence({ text: '이것은 선생님의 책이에요', translation: 'Đây là sách của giáo viên.' }),
      sentence({ text: '저것은 민수 씨의 볼펜이에요', translation: 'Kia là bút bi của anh Minsu.', vocabIds: ids('bolpen') }),
      sentence({ text: '이 사전은 지은 씨의 사전이에요 / 그것은 제 카메라예요', translation: 'Quyển từ điển này là của chị Jieun. / Đó là máy ảnh của tôi.', vocabIds: ids('sajeon', 'kamera'), speak: '이 사전은 지은 씨의 사전이에요 | 그것은 제 카메라예요' }),
      dialogue({
        lines: [{ who: 'A', ko: '이 컵은 누구의 컵이에요?', vi: 'Cái cốc này là của ai?' }, { who: 'B', ko: '제 컵이에요.', vi: 'Là cốc của tôi.' }],
        vocabIds: ids('keop'),
      }),
      sentence({ text: '이 그림은 친구의 그림이에요 / 이 가방의 주인은 친구예요', translation: 'Bức tranh này là của bạn tôi. / Chủ của cái túi này là bạn tôi.', vocabIds: ids('geurim', 'juin'), speak: '이 그림은 친구의 그림이에요 | 이 가방의 주인은 친구예요' }),
      mistake({
        wrong: '이것은 책의 선생님이에요', right: '이것은 선생님의 책이에요',
        text: 'Người Việt hay giữ thứ tự “sách của giáo viên”. Tiếng Hàn đặt chủ sở hữu trước: 선생님의 책. Đảo lại sẽ thành “giáo viên của sách”, sai nghĩa.',
      }),
      mistake({
        wrong: '이것은 제의 책이에요', right: '이것은 제 책이에요',
        text: '제 đã là dạng gộp của 저의, nên không thêm 의 lần nữa. Bạn nói 제 책 hoặc 저의 책, không nói 제의 책.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao đảo thứ tự? Vì tiếng Hàn luôn đặt phần bổ nghĩa TRƯỚC phần được bổ nghĩa (như 이 책, 한국 사람). Chủ sở hữu bổ nghĩa cho vật nên đứng trước: 민수 씨의 볼펜. ' +
          'Hãy thấy 의 như dấu “của” gắn sau chủ sở hữu, rồi nghĩ “chủ sở hữu → của → vật”.',
      }),
      tip({
        variant: 'articulation',
        text: 'Khi chỉ sở hữu, 의 thường đọc là [에]: 선생님의 책 là [선생니메 책], 민수 씨의 볼펜 là [민수 씨에 볼펜]. Bạn vẫn viết 의; nghe bản Nghe để quen âm [에].',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Cầm ba đồ vật của bạn và của người khác (giả định), nói “제 ...” và “[tên] 씨의 ...”.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${possessive}-pick-order`, prompt: 'Chọn cụm đúng nghĩa “bút bi của anh Minsu”.',
        options: ['볼펜의 민수 씨', '민수 씨의 볼펜', '민수 씨 볼펜의'], correctIndex: 1, vocabIds: ids('bolpen', 'ssi'),
        explanation: 'Chủ sở hữu đứng trước: 민수 씨의 볼펜. 볼펜의 민수 씨 đảo thứ tự nên sai nghĩa.',
      }),
      choice({
        key: `${possessive}-pick-je`, prompt: 'Chọn dạng rút gọn. Chọn câu đúng, nghĩa là “Đó là máy ảnh của tôi.”',
        options: ['그것은 제의 카메라예요', '그것은 제 카메라이에요', '그것은 제 카메라예요'], correctIndex: 2, vocabIds: ids('geugeot', 'je', 'kamera'),
        explanation: '제 đã là dạng gộp của 저의 nên không thêm 의. 카메라 không có patchim nên dùng 예요.',
      }),
      choice({
        key: `${possessive}-meaning-whose`, prompt: '이 컵은 누구의 컵이에요? có nghĩa là gì?',
        options: [vi('Cái cốc này là của ai?'), vi('Ai là chủ cái cốc đó?'), vi('Cái cốc này là cốc gì?')], correctIndex: 0, vocabIds: ids('keop', 'nugu'),
        explanation: '누구의 là “của ai”, nên 누구의 컵 là “cái cốc của ai”. Câu trả lời đúng dạng là 제 컵이에요 (cốc của tôi).',
      }),
      choice({
        key: `${possessive}-listen-picture`, prompt: LISTEN_SENTENCE,
        options: ['이 컵은 친구의 컵이에요', '이 사전은 친구의 사전이에요', '이 그림은 친구의 그림이에요'], correctIndex: 2, vocabIds: ids('keop', 'geurim', 'sajeon', 'chingu'),
        listen: { speak: '이 그림은 친구의 그림이에요', fallback: 'Chọn câu có nghĩa “Bức tranh này là của bạn tôi.”' },
        explanation: 'Câu nghe là 이 그림은 친구의 그림이에요 (bức tranh này là của bạn tôi). 컵 là cái cốc; 사전 là từ điển.',
      }),
      typed({
        key: `${possessive}-listen-owner`, prompt: TYPE_SENTENCE, answers: ['이 가방의 주인은 친구예요'], mode: 'hangul', vocabIds: ids('i', 'gabang', 'juin', 'chingu'),
        listen: { speak: '이 가방의 주인은 친구예요', fallback: 'Gõ bằng Hangul câu có nghĩa “Chủ của cái túi này là bạn tôi.” (câu lịch sự, kiểu thân thiện)' },
        explanation: '이 가방의 주인은 친구예요: 주인 có patchim ㄴ nên dùng 은; 친구 không patchim nên dùng 예요.',
      }),
      typed({
        key: `${possessive}-translate-pen`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Đây là bút bi của giáo viên.”`, answers: ['이것은 선생님의 볼펜이에요', '이것은 선생님 볼펜이에요'], mode: 'hangul',
        vocabIds: ids('igeot', 'seonsaengnim', 'bolpen'),
        explanation: '선생님의 볼펜: chủ sở hữu trước, và 볼펜 có patchim ㄴ nên dùng 이에요. Bỏ 의 giữa hai danh từ cũng được khi nói.',
      }),
      typed({
        key: `${possessive}-translate-mine`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Kia là quyển từ điển của tôi.”`, answers: ['저것은 제 사전이에요', '저것은 저의 사전이에요'], mode: 'hangul',
        vocabIds: ids('jeogeot', 'je', 'sajeon'),
        explanation: '제 사전 (hoặc 저의 사전): 사전 có patchim ㄴ nên dùng 이에요.',
      }),
      typed({
        key: `${possessive}-translate-two`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Đây là máy ảnh của bạn tôi. Chủ của bức tranh đó là giáo viên.”`,
        answers: variants('이것은 친구의 카메라예요 그 그림의 주인은 선생님이에요'), mode: 'hangul',
        vocabIds: ids('igeot', 'chingu', 'kamera', 'geu', 'geurim', 'juin', 'seonsaengnim'),
        explanation: '친구의 카메라 (카메라 không patchim nên dùng 예요), rồi 그 그림의 주인 + 은 (주인 có patchim ㄴ), 선생님 + 이에요.',
      }),
      typed({
        key: `${possessive}-review-desk`, prompt: `Ôn bài trước: dịch ${POLITE}: “Cái bàn đó là bàn của giáo viên.”`, answers: ['그 책상은 선생님 책상이에요', '그 책상은 선생님의 책상이에요'], mode: 'hangul',
        vocabIds: ids('geu', 'chaeksang', 'seonsaengnim'),
        explanation: '그 책상 + 은 (책상 có patchim ㅇ), 선생님 책상 + 이에요. Thêm 의 (선생님의 책상) cũng đúng.',
      }),
      typed({
        key: `${possessive}-review-foreign`, prompt: `Ôn bài T1: dịch ${POLITE}: “Anh Minsu là người nước ngoài.”`, answers: ['민수 씨는 외국 사람이에요'], mode: 'hangul', vocabIds: ids('ssi', 'oeguk', 'saram'),
        explanation: '민수 씨 + 는, 외국 사람이에요: 외국 (nước ngoài) đứng trước 사람, và 사람 có patchim nên dùng 이에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: possessive }),
  },
  // ======================================================================================== D8 · 1
  {
    id: `ko:lesson:${exist}`, stageId: STAGE, unitId: UNIT, order: 7, skill: 'grammar',
    titles: { vi: 'Có / không có: N이/가 있어요 / 없어요', en: 'Existence: N이/가 있어요 / 없어요' },
    vocabIds: introducedBy(UNIT, exist),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài cuối cùng của khung câu đồ vật: nói có hay không có. Bạn cần hai từ, và chúng đối lập nhau. Nghe từ “có”, rồi nghe từ “không có”.'),
          hangul('있어요, 있어요'),
          hangul('없어요, 없어요'),
          say('Hai từ này ghép với danh từ bằng tiểu từ chủ ngữ, giống như với từ phủ định. Danh từ có patchim thì dùng chữ thứ nhất, không có thì dùng chữ thứ hai. Nghe: có sách, rồi không có ô.'),
          hangul('책이 있어요'),
          hangul('우산이 없어요, 우산이 없어요'),
          say('Chú ý: “không có” là một từ riêng, không phải từ phủ định của bài trước. Từ phủ định chỉ dùng với đuôi “là”.'),
          say('Nghe thêm: có thời gian, rồi có câu hỏi, rồi có hẹn, rồi không có tiền.'),
          hangul('시간이 있어요'),
          hangul('질문이 있어요'),
          hangul('약속이 있어요'),
          hangul('돈이 없어요')
          ,
          say('Hai từ này đổi cách đọc: hãy nghe kỹ ở phần mẹo. Giờ bạn xem ví dụ, hỏi và đáp to với từng danh từ.'),
        ],
      }),
      objective({ text: 'Nói “có / không có” bằng N이/가 있어요 / 없어요, hỏi và đáp có/không, và dùng sáu từ mới (있어요, 없어요, 시간, 질문, 약속, 돈).' }),
      rule({
        text: '있어요 nghĩa là “có”, 없어요 nghĩa là “không có”. Danh từ đứng trước nhận 이 (có patchim) hoặc 가 (không có patchim): 책이 있어요, 시계가 없어요. ' +
          'Muốn nói “tôi có”, đặt chủ đề 저는 ở đầu: 저는 우산이 없어요. Khi nói nhiều người bỏ 이/가: 질문 있어요? Để phủ định “có”, dùng 없어요, KHÔNG dùng 아니에요 (아니에요 chỉ phủ định “là”).',
        pattern: 'N이 (có patchim) / N가 (không có patchim) + 있어요 / 없어요',
      }),
      sentence({ text: '책이 있어요', translation: 'Có sách.', vocabIds: ids('isseoyo') }),
      sentence({ text: '우산이 없어요', translation: 'Không có ô.', vocabIds: ids('eopseoyo') }),
      sentence({ text: '시간이 있어요 / 약속이 있어요', translation: 'Có thời gian. / Tôi có hẹn.', vocabIds: ids('sigan', 'yaksok'), speak: '시간이 있어요 | 약속이 있어요' }),
      dialogue({
        lines: [{ who: 'A', ko: '질문이 있어요?', vi: 'Bạn có câu hỏi không?' }, { who: 'B', ko: '아니요, 질문이 없어요.', vi: 'Không, tôi không có câu hỏi.' }],
        vocabIds: ids('jilmun'),
      }),
      sentence({ text: '저는 시계가 없어요 / 돈이 없어요', translation: 'Tôi không có đồng hồ. / Không có tiền.', vocabIds: ids('don'), speak: '저는 시계가 없어요 | 돈이 없어요' }),
      mistake({
        wrong: '우산가 있어요', right: '우산이 있어요',
        text: '우산 kết thúc bằng ㄴ (patchim) nên tiểu từ là 이, không phải 가. 가 chỉ dùng sau chữ không có patchim như 시계가.',
      }),
      mistake({
        wrong: '책이 아니에요', right: '책이 없어요',
        text: 'Người Việt dịch “không có sách” thành 아니에요 vì quen chữ “không”. 아니에요 nghĩa là “không phải là”; muốn nói “không có” thì dùng 없어요: 책이 없어요.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao 이/가 mà không phải 은/는? Vì cái bạn có hay không có là thông tin mới, được nói tới; 은/는 dành cho chủ đề đã biết (저는). ' +
          'Một câu có thể có cả hai: 저는 (chủ đề: tôi) 시계가 (cái mà tôi có / không có) 없어요. Cách chọn dạng vẫn theo patchim.',
      }),
      tip({
        variant: 'articulation',
        text: 'Hai từ đổi cách đọc: 있어요 đọc là [이써요], 없어요 đọc là [업써요] (ㅆ nghe căng, và ㅅ trong 없 nối sang khối sau). Học thuộc như hai từ riêng, nghe hai lần rồi đọc theo. Còn 약속 đọc là [약쏙].',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Nhìn quanh phòng, nói ba thứ bạn có và ba thứ bạn không có (“저는 ...이/가 있어요 / 없어요”).\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${exist}-pick-particle`, prompt: 'Chọn tiểu từ đúng: 시간___ 있어요.',
        options: ['이', '가', '는'], correctIndex: 0, vocabIds: ids('sigan', 'isseoyo'),
        explanation: '시간 kết thúc bằng ㄴ (patchim) nên dùng 이: 시간이 있어요. 가 dành cho danh từ không có patchim.',
      }),
      choice({
        key: `${exist}-pick-not-have`, prompt: 'Chọn câu có nghĩa “Tôi không có câu hỏi.”',
        options: ['저는 질문이 아니에요', '저는 질문이 있어요', '저는 질문이 없어요'], correctIndex: 2, vocabIds: ids('jeo', 'jilmun', 'eopseoyo', 'isseoyo', 'anieyo'),
        explanation: '“Không có” là 없어요. 아니에요 là “không phải là”; 있어요 là “có”.',
      }),
      choice({
        key: `${exist}-meaning-dialogue`, prompt: 'A: 약속이 있어요? B: 네, 있어요. — Chọn ý đúng của B.',
        options: [vi('Vâng, tôi có hẹn.'), vi('Không, tôi không có hẹn.'), vi('Vâng, tôi có câu hỏi.')], correctIndex: 0, vocabIds: ids('yaksok', 'isseoyo', 'ne'),
        explanation: '네 là đồng ý và 있어요 là “có”, nên B nói là có hẹn. 아니요 mới là không.',
      }),
      choice({
        key: `${exist}-listen-money`, prompt: LISTEN_SENTENCE,
        options: ['시간이 없어요', '돈이 있어요', '돈이 없어요'], correctIndex: 2, vocabIds: ids('sigan', 'don', 'isseoyo', 'eopseoyo'),
        listen: { speak: '돈이 없어요', fallback: 'Chọn câu có nghĩa “Không có tiền.”' },
        explanation: 'Câu nghe là 돈이 없어요 (không có tiền). 시간 là thời gian; 있어요 là “có”.',
      }),
      typed({
        key: `${exist}-listen-question`, prompt: TYPE_SENTENCE, answers: ['질문이 있어요'], mode: 'hangul', vocabIds: ids('jilmun', 'isseoyo'),
        listen: { speak: '질문이 있어요', fallback: 'Gõ bằng Hangul câu có nghĩa “Tôi có câu hỏi.” (câu lịch sự, kiểu thân thiện) Không nêu riêng chủ đề “tôi”; giữ đủ tiểu từ của “câu hỏi”.' },
        explanation: '질문이 있어요 là câu được đọc; giữ đủ 이 trong bài nghe. Trong giao tiếp có thể lược, nhưng nhiệm vụ này cần ghi đúng lời nghe.',
      }),
      typed({
        key: `${exist}-translate-have-three`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ: “Có ảnh. Có tờ báo. Có quà.”`,
        answers: variants('{저는|} 사진이 있어요 {저는|} 신문이 있어요 {저는|} 선물이 있어요'), mode: 'hangul', vocabIds: ids('sajin', 'sinmun', 'seonmul', 'isseoyo'),
        explanation: '사진, 신문, 선물 đều có patchim ㄴ hoặc ㄹ nên dùng 이: 사진이 있어요, 신문이 있어요, 선물이 있어요.',
      }),
      typed({
        key: `${exist}-translate-no-watch`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ: “Tôi không có đồng hồ. Không có tiền.”`, answers: variants('저는 시계가 없어요 돈이 없어요'), mode: 'hangul',
        vocabIds: ids('jeo', 'sigye', 'don', 'eopseoyo'),
        explanation: '저는 시계가 없어요 (시계 không patchim nên dùng 가), rồi 돈이 없어요 (돈 có patchim ㄴ nên dùng 이).',
      }),
      typed({
        key: `${exist}-translate-ask`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ: “Tôi có hẹn. Tôi không có thời gian.”`,
        answers: variants('저는 약속이 있어요 {저는|} 시간이 없어요'), mode: 'hangul', vocabIds: ids('jeo', 'yaksok', 'isseoyo', 'sigan', 'eopseoyo'),
        explanation: '저는 약속이 있어요 (약속 có patchim ㄱ nên dùng 이), rồi 시간이 없어요. Câu hai có thể bỏ 저는.',
      }),
      choice({
        key: `${exist}-review-homework`, prompt: 'Ôn bài trước: chọn câu có nghĩa “Đây là bài tập về nhà.”',
        options: ['이것은 시험이에요', '이것은 숙제예요', '이것은 수업이에요'], correctIndex: 1, vocabIds: ids('igeot', 'siheom', 'sukje', 'sueop'),
        explanation: '숙제 là bài tập về nhà nên 이것은 숙제예요 là câu đúng. 시험 là bài thi, kỳ thi; 수업 là giờ học.',
      }),
      typed({
        key: `${exist}-review-intro`, prompt: `Ôn bài T1: dịch ${POLITE}: “Đây là phần tự giới thiệu.”`, answers: ['이것은 자기소개예요'], mode: 'hangul', vocabIds: ids('igeot', 'jagisogae'),
        explanation: '자기소개 không có patchim nên dùng 예요: 이것은 자기소개예요.',
      }),
    ], ...meta({ declaration: 'lessons', item: exist }),
  },
  // ======================================================================================== D8 · 2
  {
    id: `ko:lesson:${myThings}`, stageId: STAGE, unitId: UNIT, order: 8, skill: 'writing',
    titles: { vi: 'Đồ vật của tôi: ghép các câu bằng 그리고', en: 'My things: joining sentences with 그리고' },
    vocabIds: introducedBy(UNIT, myThings),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay là bài cuối của đơn vị. Bạn ghép mọi thứ đã học thành một đoạn ngắn nói về đồ vật của mình. Từ mới đầu tiên là chữ nối, nghĩa là “và”.'),
          hangul('그리고, 그리고'),
          say('Chữ này đứng ĐẦU câu thứ hai, rồi mới đến phần còn lại. Đừng đặt nó ở cuối câu. Nghe: tôi có sách. Và tôi có bút chì.'),
          hangul('저는 책이 있어요'),
          hangul('그리고 연필이 있어요'),
          say('Chủ đề tôi chỉ cần nói một lần ở câu đầu. Các câu sau thường bỏ đi vì người nghe đã biết bạn nói về ai.'),
          say('Hôm nay bạn có thêm ba đồ gia dụng: lịch, tủ lạnh và máy điều hòa. Nghe: tôi có lịch, rồi tôi không có tủ lạnh.'),
          hangul('저는 달력이 있어요, 저는 달력이 있어요'),
          hangul('냉장고가 없어요'),
          say('Và: không có máy điều hòa. Nghe cả đoạn nhỏ: tôi không có tủ lạnh, và không có máy điều hòa.'),
          hangul('저는 냉장고가 없어요'),
          hangul('그리고 에어컨이 없어요'),
          say('Hôm nay là ngày kiểm tra cuối đơn vị. Hãy đọc to đoạn mẫu một lần rồi làm phần luyện tập.'),
        ],
      }),
      objective({ text: 'Viết và đọc đoạn 3-4 câu về đồ vật mình có và không có, nối bằng 그리고, và hỏi đáp “있어요?” / “없어요?”; ôn cả đơn vị.' }),
      rule({
        text: 'Mẫu đoạn nói về đồ vật: 저는 [N1]이/가 있어요. 그리고 [N2]이/가 있어요. [N3]이/가 없어요. ' +
          '그리고 là chữ nối “và”, đứng đầu câu sau. Chủ đề 저는 nói một lần; các câu sau bỏ đi. Chọn 이/가 theo patchim của từng danh từ (달력이, 냉장고가, 에어컨이), và nhớ “không có” là 없어요.',
        pattern: '저는 N이/가 있어요. 그리고 N이/가 있어요. / 저는 N이/가 없어요.',
      }),
      sentence({ text: '저는 달력이 있어요', translation: 'Tôi có một quyển lịch.', vocabIds: ids('dallyeok') }),
      sentence({ text: '저는 냉장고가 없어요. 그리고 에어컨이 없어요.', translation: 'Tôi không có tủ lạnh. Và không có máy điều hòa.', vocabIds: ids('naengjanggo', 'geurigo', 'eeokeon') }),
      sentence({ text: '저는 컴퓨터가 있어요. 그리고 휴대폰이 있어요.', translation: 'Tôi có máy tính. Và có điện thoại di động.' }),
      dialogue({
        lines: [{ who: 'A', ko: '컴퓨터가 있어요?', vi: 'Bạn có máy tính không?' }, { who: 'B', ko: '네, 컴퓨터가 있어요. 그리고 카메라가 있어요.', vi: 'Vâng, tôi có máy tính. Và có máy ảnh.' }],
      }),
      sentence({ text: '이것은 제 물건이에요', translation: 'Đây là đồ của tôi.' }),
      mistake({
        wrong: '저는 책이 있어요. 연필이 있어요 그리고.', right: '저는 책이 있어요. 그리고 연필이 있어요.',
        text: '그리고 đứng ĐẦU câu thứ hai, không đứng cuối. Câu hoàn chỉnh trước, rồi 그리고 mở đầu câu sau.',
      }),
      mistake({
        wrong: '저는 달력가 있어요', right: '저는 달력이 있어요',
        text: '달력 kết thúc bằng ㄱ (patchim) nên tiểu từ là 이, không phải 가. Hãy hỏi chữ cuối có patchim không trước khi chọn.',
      }),
      tip({
        variant: 'pattern',
        text: 'Mỗi câu của đoạn là một khuôn đã học: chủ đề (저는), vật + 이/가, rồi 있어요 / 없어요. 그리고 chỉ nối hai khuôn. ' +
          'Muốn nói về đồ của mình, thay danh từ trong khuôn và chọn 이/가 theo patchim; bạn có cả đoạn.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Viết đoạn 3-4 câu về ba thứ bạn có và một thứ bạn không có vào vở, che lại và gõ lại bằng Hangul.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      withPassage(choice({
        key: `${myThings}-read-list`, prompt: 'Đoạn này: người viết KHÔNG có gì?',
        options: [vi('Tủ lạnh'), vi('Lịch'), vi('Con tem')], correctIndex: 0, vocabIds: ids('naengjanggo', 'dallyeok', 'upyo', 'seonmul', 'geurigo'),
        explanation: 'Đoạn nói 냉장고가 없어요: người viết không có tủ lạnh. Họ có lịch, tem và quà.',
      }), '저는 달력이 있어요. 그리고 우표가 있어요. 선물이 있어요. 냉장고가 없어요.'),
      choice({
        key: `${myThings}-pick-order`, prompt: 'Chọn đoạn đúng, nghĩa là “Tôi có lịch. Và tôi có máy ảnh.”',
        options: ['저는 달력이 있어요. 카메라가 있어요 그리고.', '그리고 저는 달력이 있어요. 카메라가 있어요.', '저는 달력이 있어요. 그리고 카메라가 있어요.'], correctIndex: 2,
        vocabIds: ids('dallyeok', 'kamera', 'geurigo'),
        explanation: '그리고 đứng đầu câu thứ hai. Đặt ở cuối câu hay đầu đoạn đều sai.',
      }),
      choice({
        key: `${myThings}-listen-fridge`, prompt: LISTEN_SENTENCE,
        options: ['저는 에어컨이 있어요', '저는 냉장고가 없어요', '저는 냉장고가 있어요'], correctIndex: 1, vocabIds: ids('eeokeon', 'naengjanggo', 'isseoyo', 'eopseoyo'),
        listen: { speak: '저는 냉장고가 없어요', fallback: 'Chọn câu có nghĩa “Tôi không có tủ lạnh.”' },
        explanation: 'Câu nghe là 저는 냉장고가 없어요 (tôi không có tủ lạnh). 에어컨 là máy điều hòa; 있어요 là “có”.',
      }),
      choice({
        key: `${myThings}-pick-particle`, prompt: 'Chọn tiểu từ đúng: 저는 에어컨___ 없어요.',
        options: ['이', '가', '는'], correctIndex: 0, vocabIds: ids('jeo', 'eeokeon', 'eopseoyo'),
        explanation: '에어컨 kết thúc bằng ㄴ (patchim) nên dùng 이: 에어컨이 없어요.',
      }),
      typed({
        key: `${myThings}-listen-calendar`, prompt: TYPE_SENTENCE, answers: ['저는 달력이 있어요'], mode: 'hangul', vocabIds: ids('jeo', 'dallyeok'),
        listen: { speak: '저는 달력이 있어요', fallback: 'Gõ bằng Hangul câu có nghĩa “Tôi có một quyển lịch.” (câu lịch sự, kiểu thân thiện) Có nêu chủ đề “tôi” ở đầu câu; giữ đủ tiểu từ.' },
        explanation: '저는 달력이 있어요: 저 + 는, 달력 có patchim ㄱ nên dùng 이.',
      }),
      typed({
        key: `${myThings}-write-1`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ: “Tôi có máy tính. Và tôi có điện thoại.”`,
        answers: variants('저는 컴퓨터가 있어요 그리고 {저는|} 휴대폰이 있어요'), mode: 'hangul', vocabIds: ids('jeo', 'keompyuteo', 'geurigo', 'hyudaepon'),
        explanation: '저는 컴퓨터가 있어요 (컴퓨터 không patchim nên dùng 가), rồi 그리고 휴대폰이 있어요 (휴대폰 có patchim). Câu hai có thể bỏ 저는.',
      }),
      typed({
        key: `${myThings}-write-2`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ: “Tôi không có tủ lạnh. Và tôi không có máy điều hòa.”`,
        answers: variants('저는 냉장고가 없어요 그리고 {저는|} 에어컨이 없어요'), mode: 'hangul', vocabIds: ids('jeo', 'naengjanggo', 'geurigo', 'eeokeon'),
        explanation: '저는 냉장고가 없어요 (냉장고 không patchim nên dùng 가), rồi 그리고 에어컨이 없어요 (에어컨 có patchim nên dùng 이).',
      }),
      typed({
        key: `${myThings}-translate-ask`, speechAct: 'question', prompt: `Dịch sang tiếng Hàn ${POLITE}, có tiểu từ: “Bạn có bút bi không?”`, answers: ['볼펜이 있어요'], mode: 'hangul', vocabIds: ids('bolpen', 'isseoyo'),
        explanation: '볼펜이 있어요? 볼펜 có patchim ㄴ nên dùng 이. Câu hỏi có/không giống câu trần thuật, lên giọng ở cuối.',
      }),
      withPassage(choice({
        key: `${myThings}-review-passage`, prompt: 'Ôn bài trước: cái nào là của công ty?',
        options: [vi('Cái ti vi'), vi('Cánh cửa'), vi('Quyển sách')], correctIndex: 1,
        vocabIds: ids('geu', 'tellebijeon', 'jeo', 'mun', 'hoesa', 'igeot', 'yeongeo', 'jeogeot', 'gyosil'),
        explanation: 'Đoạn nói 저 문은 회사 문이에요: cánh cửa kia là cửa của công ty. 텔레비전 là ti vi Hàn Quốc; 이것 là sách tiếng Anh.',
      }), '그 텔레비전은 한국 텔레비전이에요. 저 문은 회사 문이에요. 이것은 영어 책이에요. 저것은 교실이 아니에요.'),
      typed({
        key: `${myThings}-review-mine`, prompt: `Ôn bài trước: dịch ${POLITE}: “Cái này là đồ của ai? Là đồ của tôi.”`, answers: variants('이것은 {누구의|누구} 물건이에요 {이것은|} 제 물건이에요'), mode: 'hangul',
        vocabIds: ids('igeot', 'nugu', 'mulgeon', 'je'),
        explanation: '이것은 누구의 물건이에요? rồi 제 물건이에요: 물건 có patchim ㄴ nên dùng 이에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: myThings }),
  },
];

/** Explicit unit schedule: D5-D8 of stage TOPIK 1, two main lessons each; D8 closes with the unit checkpoint. */
export const schedule: readonly ScheduleRow[] = [
  { day: 5, mainLessons: [thisThat, whatIsThis], sideQuests: [], test: { slug: 't2-day5', kind: 'daily', warmUp: false, reviewVocabIds: [] } },
  { day: 6, mainLessons: [determiner, not], sideQuests: [], test: { slug: 't2-day6', kind: 'daily', warmUp: false, reviewVocabIds: [] } },
  { day: 7, mainLessons: [subjectTopic, possessive], sideQuests: [], test: { slug: 't2-day7', kind: 'daily', warmUp: false, reviewVocabIds: [] } },
  { day: 8, mainLessons: [exist, myThings], sideQuests: [], test: { slug: 't2-day8', kind: 'unit', warmUp: false, reviewVocabIds: [] } },
];
assertSchedule(schedule, 5);

// New directions and answers: no test answer or prompt repeats a practice question of the unit (guide A13 / D20).
const items = [
  // ---------------------------------------------------------------- Day 5 (4 / 3 / 3)
  item({ day: 5, category: 'lesson-a', question: choice({
    key: 't2-day5-a-form-umbrella', prompt: 'Ngày 5: chọn câu đúng, nghĩa là “Kia là cái ô.”',
    options: ['저것은 우산이에요', '저것은 우산예요', '그것은 우산이에요'], correctIndex: 0, vocabIds: ids('jeogeot', 'usan', 'geugeot'),
    explanation: '저것 là “cái kia”, và 우산 có patchim ㄴ nên dùng 이에요. 그것 là “cái đó”.' }) }),
  item({ day: 5, category: 'lesson-a', question: choice({
    key: 't2-day5-a-pick-far', prompt: 'Ngày 5: vật xa cả bạn và người nghe, nên dùng từ nào?',
    options: ['이것', '그것', '저것'], correctIndex: 2, vocabIds: ids('igeot', 'geugeot', 'jeogeot'),
    explanation: 'Vật xa cả hai người là 저것. 이것 là vật gần người nói; 그것 là vật gần người nghe.' }) }),
  item({ day: 5, category: 'lesson-a', question: typed({
    key: 't2-day5-a-type-computer', prompt: `Ngày 5: dịch ${POLITE}: “Đó là máy tính.”`, answers: ['그것은 컴퓨터예요'], mode: 'hangul', vocabIds: ids('geugeot', 'keompyuteo'),
    explanation: '그것 + 은, 컴퓨터 không có patchim nên dùng 예요: 그것은 컴퓨터예요.' }) }),
  item({ day: 5, category: 'lesson-a', question: typed({
    key: 't2-day5-a-listen-phone', prompt: `Ngày 5: ${TYPE_SENTENCE}`, answers: ['이것은 휴대폰이에요'], mode: 'hangul', vocabIds: ids('igeot', 'hyudaepon'),
    listen: { speak: '이것은 휴대폰이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Đây là điện thoại di động.” (câu lịch sự, kiểu thân thiện)' },
    explanation: '이것은 휴대폰이에요: 휴대폰 có patchim ㄴ nên dùng 이에요.' }) }),
  item({ day: 5, category: 'lesson-b', question: choice({
    key: 't2-day5-b-answer-key', prompt: 'Chọn dạng rút gọn. Ngày 5: A: 저것은 뭐예요? — Chọn câu trả lời “Là chìa khóa.”',
    options: ['열쇠이에요', '열쇠에요', '열쇠예요'], correctIndex: 2, vocabIds: ids('yeolsoe'),
    explanation: '열쇠 kết thúc bằng nguyên âm nên dùng 예요. 열쇠이에요 là dạng đầy đủ đúng nhưng bài yêu cầu dạng rút gọn; 열쇠에요 là cách viết sai.' }) }),
  item({ day: 5, category: 'lesson-b', question: typed({
    key: 't2-day5-b-type-ask', speechAct: 'question', prompt: `Ngày 5: dịch ${POLITE}: “Cái đó là gì?”`, answers: ['그것은 뭐예요'], mode: 'hangul', vocabIds: ids('geugeot', 'mwo'),
    explanation: '그것은 + 뭐예요: 뭐 không có patchim nên dùng 예요.' }) }),
  item({ day: 5, category: 'lesson-b', question: choice({
    key: 't2-day5-b-listen-glasses', prompt: `Ngày 5: ${LISTEN_SENTENCE}`,
    options: ['그것은 안경이에요', '그것은 우산이에요', '그것은 지갑이에요'], correctIndex: 0, vocabIds: ids('geugeot', 'angyeong', 'usan', 'jigap'),
    listen: { speak: '그것은 안경이에요', fallback: 'Chọn câu có nghĩa “Đó là cặp kính.”' },
    explanation: 'Câu nghe là 그것은 안경이에요 (đó là cặp kính). 우산 là cái ô; 지갑 là cái ví.' }) }),
  item({ day: 5, category: 'review', question: typed({
    key: 't2-day5-review-t1-surname', prompt: `Ôn T1: dịch ${POLITE}: “Họ của tôi là Kim. Nghề nghiệp của tôi là giáo viên.”`,
    answers: variants('제 성은 김이에요 {제|} 직업은 선생님이에요'), mode: 'hangul', vocabIds: ids('je', 'seong', 'jigeop', 'seonsaengnim'),
    explanation: '제 성은 김이에요 (성 có patchim nên dùng 은), rồi 직업은 선생님이에요 (직업 có patchim nên dùng 은).' }) }),
  item({ day: 5, category: 'review', question: typed({
    key: 't2-day5-review-t1-countries', prompt: `Ôn T1: dịch ${POLITE}: “Tôi là người Trung Quốc. Bạn tôi là người Nhật Bản.”`,
    answers: variants('{저는|} 중국 사람이에요 {제|} 친구는 일본 사람이에요'), mode: 'hangul', vocabIds: ids('jeo', 'jungguk', 'chingu', 'ilbon', 'saram'),
    explanation: '중국 사람이에요 (nước trước 사람), rồi 친구는 일본 사람이에요 (친구 không patchim nên dùng 는).' }) }),
  item({ day: 5, category: 'review', question: choice({
    key: 't2-day5-review-hangul-clock', prompt: 'Ôn bài Hangul: 시계 có nghĩa là gì?',
    options: [vi('Cái nhà'), vi('Cái đồng hồ'), vi('Quyển sách')], correctIndex: 1, vocabIds: ids('sigye', 'jip', 'chaek'),
    explanation: '시계 (sigye) là cái đồng hồ. 집 là nhà; 책 là sách.' }) }),
  // ---------------------------------------------------------------- Day 6 (4 / 3 / 3)
  item({ day: 6, category: 'lesson-a', question: choice({
    key: 't2-day6-a-pick-that-person', prompt: 'Ngày 6: chọn cụm đúng nghĩa “cái bàn đó”.',
    options: ['책상 그', '그것 책상', '그 책상'], correctIndex: 2, vocabIds: ids('geu', 'chaeksang', 'geugeot'),
    explanation: '그 đứng trước danh từ: 그 책상. 그것 không đứng trước danh từ; 책상 그 đảo thứ tự theo tiếng Việt.' }) }),
  item({ day: 6, category: 'lesson-a', question: choice({
    key: 't2-day6-a-meaning-mirror', prompt: 'Ngày 6: 저 거울은 회사 거울이에요 có nghĩa là gì?',
    options: [vi('Cái gương kia là gương của công ty.'), vi('Cái gương này là gương của tôi.'), vi('Cái bàn kia là bàn của công ty.')], correctIndex: 0, vocabIds: ids('jeo', 'geoul', 'hoesa'),
    explanation: '저 거울 là “cái gương kia”, và 회사 거울 là “gương của công ty”.' }) }),
  item({ day: 6, category: 'lesson-a', question: typed({
    key: 't2-day6-a-type-tv', prompt: `Ngày 6: dịch ${POLITE}: “Cái ti vi này là ti vi Hàn Quốc.”`, answers: ['이 텔레비전은 한국 텔레비전이에요'], mode: 'hangul', vocabIds: ids('i', 'tellebijeon', 'hanguk'),
    explanation: '이 텔레비전 + 은 (텔레비전 có patchim ㄴ), 한국 텔레비전 + 이에요.' }) }),
  item({ day: 6, category: 'lesson-a', question: typed({
    key: 't2-day6-a-listen-door', prompt: `Ngày 6: ${TYPE_SENTENCE}`, answers: ['그 문은 학생 문이에요'], mode: 'hangul', vocabIds: ids('geu', 'mun', 'haksaeng'),
    listen: { speak: '그 문은 학생 문이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Cánh cửa đó là cửa của học sinh.” (câu lịch sự, kiểu thân thiện)' },
    explanation: '그 문은 학생 문이에요: 문 có patchim ㄴ nên dùng 은 và 이에요.' }) }),
  item({ day: 6, category: 'lesson-b', question: choice({
    key: 't2-day6-b-pick-eyo', prompt: 'Ngày 6: chọn câu đúng, nghĩa là “Kia không phải là ảnh.”',
    options: ['저것은 사진가 아니에요', '저것은 사진이 아니에요', '저것은 사진이 아니예요'], correctIndex: 1, vocabIds: ids('jeogeot', 'sajin', 'anieyo'),
    explanation: '사진 có patchim ㄴ nên dùng 이, và 아니에요 viết 에요. 사진가 sai tiểu từ; 아니예요 sai chính tả.' }) }),
  item({ day: 6, category: 'lesson-b', question: typed({
    key: 't2-day6-b-type-stamp', prompt: `Ngày 6: dịch ${POLITE}, có tiểu từ sau “tem”: “Kia không phải là con tem.”`, answers: ['저것은 우표가 아니에요'], mode: 'hangul', vocabIds: ids('jeogeot', 'upyo', 'anieyo'),
    explanation: '우표 không có patchim nên dùng 가: 저것은 우표가 아니에요.' }) }),
  item({ day: 6, category: 'lesson-b', question: choice({
    key: 't2-day6-b-listen-photo', prompt: `Ngày 6: ${LISTEN_SENTENCE}`,
    options: ['그것은 사진이 아니에요', '그것은 선물이 아니에요', '그것은 우표가 아니에요'], correctIndex: 1, vocabIds: ids('geugeot', 'sajin', 'seonmul', 'upyo'),
    listen: { speak: '그것은 선물이 아니에요', fallback: 'Chọn câu có nghĩa “Đó không phải là món quà.”' },
    explanation: 'Câu nghe là 그것은 선물이 아니에요 (đó không phải là món quà). 사진 là ảnh; 우표 là tem.' }) }),
  item({ day: 6, category: 'review', question: typed({
    key: 't2-day6-review-t1-nationality', prompt: `Ôn T1: dịch ${POLITE}: “Quốc tịch của tôi là Mỹ.”`, answers: variants('{제|} 국적은 미국이에요'), mode: 'hangul',
    vocabIds: ids('je', 'gukjeok', 'miguk'),
    explanation: '국적 + 은 (có patchim), 미국 + 이에요 (có patchim ㄱ): 국적은 미국이에요.' }) }),
  item({ day: 6, category: 'review', question: typed({
    key: 't2-day6-review-d5-type-glasses', prompt: `Ôn ngày 5: dịch ${POLITE}: “Cái kia là cặp kính.”`, answers: ['저것은 안경이에요'], mode: 'hangul', vocabIds: ids('jeogeot', 'angyeong'),
    explanation: '저것 + 은, 안경 có patchim ㅇ nên dùng 이에요: 저것은 안경이에요.' }) }),
  item({ day: 6, category: 'review', question: typed({
    key: 't2-day6-review-t1-ask-thai', prompt: `Ôn T1: dịch ${POLITE}: “Bạn là người nước nào? Tôi là người Thái Lan.”`,
    answers: variants('어느 나라 사람이에요 {저는|} 태국 사람이에요'), mode: 'hangul', vocabIds: ids('eoneu', 'nara', 'saram', 'jeo', 'taeguk'),
    explanation: '어느 나라 사람이에요? hỏi quốc tịch, rồi 태국 사람이에요 (nước trước 사람).' }) }),
  // ---------------------------------------------------------------- Day 7 (4 / 3 / 3)
  item({ day: 7, category: 'lesson-a', question: choice({
    key: 't2-day7-a-pick-ga', prompt: 'Ngày 7: chọn câu đúng, nghĩa là “Ai là bác sĩ?”',
    options: ['누구가 의사예요?', '누가 의사예요?', '누구는 의사예요?'], correctIndex: 1, vocabIds: ids('nugu', 'uisa'),
    explanation: 'Ai làm chủ ngữ là 누가. 누구가 là dạng sai; 누구는 hỏi theo chủ đề.' }) }),
  item({ day: 7, category: 'lesson-a', question: choice({
    key: 't2-day7-a-pick-je', prompt: 'Ngày 7: chọn câu đúng, nghĩa là “Chính tôi là giáo viên.”',
    options: ['저가 선생님이에요', '저는 선생님가 에요', '제가 선생님이에요'], correctIndex: 2, vocabIds: ids('jeo', 'seonsaengnim'),
    explanation: 'Chủ ngữ “chính tôi” là 제가 (저 + 가 đổi dạng). 저가 là dạng sai.' }) }),
  item({ day: 7, category: 'lesson-a', question: typed({
    key: 't2-day7-a-type-whois', speechAct: 'question', prompt: `Ngày 7: dịch ${POLITE}: “Người đó là ai?”`, answers: ['그 사람은 누구예요'], mode: 'hangul', vocabIds: ids('geu', 'saram', 'nugu'),
    explanation: '그 사람 + 은 (사람 có patchim), 누구예요 (누구 không patchim): 그 사람은 누구예요?' }) }),
  item({ day: 7, category: 'lesson-a', question: typed({
    key: 't2-day7-a-listen-homework', prompt: `Ngày 7: ${TYPE_SENTENCE}`, answers: ['그것은 숙제가 아니에요'], mode: 'hangul', vocabIds: ids('geugeot', 'sukje', 'anieyo'),
    listen: { speak: '그것은 숙제가 아니에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Đó không phải là bài tập về nhà.” (câu lịch sự, kiểu thân thiện)' },
    explanation: '그것은 숙제가 아니에요: 숙제 không có patchim nên dùng 가.' }) }),
  item({ day: 7, category: 'lesson-b', question: choice({
    key: 't2-day7-b-pick-order', prompt: 'Ngày 7: chọn cụm đúng nghĩa “từ điển của giáo viên”.',
    options: ['선생님의 사전', '사전의 선생님', '선생님 사전의'], correctIndex: 0, vocabIds: ids('seonsaengnim', 'sajeon'),
    explanation: 'Chủ sở hữu đứng trước: 선생님의 사전. 사전의 선생님 đảo thứ tự nên sai nghĩa.' }) }),
  item({ day: 7, category: 'lesson-b', question: typed({
    key: 't2-day7-b-type-mine', prompt: `Ngày 7: dịch ${POLITE}: “Đây là quyển vở của tôi.”`, answers: ['이것은 제 공책이에요', '이것은 저의 공책이에요'], mode: 'hangul', vocabIds: ids('igeot', 'je', 'gongchaek'),
    explanation: '제 공책 (hoặc 저의 공책): 공책 có patchim ㄱ nên dùng 이에요.' }) }),
  item({ day: 7, category: 'lesson-b', question: choice({
    key: 't2-day7-b-listen-camera', prompt: `Ngày 7: ${LISTEN_SENTENCE}`,
    options: ['이것은 지은 씨의 카메라예요', '이것은 지은 씨의 컵이에요', '이것은 민수 씨의 카메라예요'], correctIndex: 0, vocabIds: ids('igeot', 'kamera', 'keop'),
    listen: { speak: '이것은 지은 씨의 카메라예요', fallback: 'Chọn câu có nghĩa “Đây là máy ảnh của chị Jieun.”' },
    explanation: 'Câu nghe là 이것은 지은 씨의 카메라예요 (đây là máy ảnh của chị Jieun). 컵 là cái cốc; 민수 là một người khác.' }) }),
  item({ day: 7, category: 'review', question: choice({
    key: 't2-day7-review-d5-pick', prompt: 'Ôn ngày 5: chọn câu có nghĩa “Đây là cái ô.”',
    options: ['이것은 열쇠예요', '이것은 지갑이에요', '이것은 우산이에요'], correctIndex: 2, vocabIds: ids('igeot', 'yeolsoe', 'jigap', 'usan'),
    explanation: '우산 là cái ô nên 이것은 우산이에요 là câu đúng. 열쇠 là chìa khóa; 지갑 là cái ví.' }) }),
  item({ day: 7, category: 'review', question: typed({
    key: 't2-day7-review-d6-type-desk', prompt: `Ôn ngày 6: dịch ${POLITE}, có tiểu từ sau “bàn”: “Cái bàn này không phải là bàn của học sinh.”`,
    answers: ['이 책상은 학생 책상이 아니에요'], mode: 'hangul', vocabIds: ids('i', 'chaeksang', 'haksaeng', 'anieyo'),
    explanation: '책상 có patchim ㅇ nên dùng 이: 이 책상은 학생 책상이 아니에요.' }) }),
  item({ day: 7, category: 'review', question: typed({
    key: 't2-day7-review-t1-uk-au', prompt: `Ôn T1: dịch ${POLITE}: “Tôi là người Anh. Bạn tôi là người Úc.”`,
    answers: variants('{저는|} 영국 사람이에요 {제|} 친구는 호주 사람이에요'), mode: 'hangul', vocabIds: ids('jeo', 'yeongguk', 'chingu', 'hoju', 'saram'),
    explanation: '영국 사람이에요, rồi 친구는 호주 사람이에요 (친구 không patchim nên dùng 는).' }) }),
  // ---------------------------------------------------------------- Day 8 checkpoint (4 + 4 + 12)
  item({ day: 8, category: 'lesson-a', passage: '안녕하세요. 저는 지은이에요. 저는 책이 있어요. 그리고 연필이 있어요. 가방이 없어요.', question: choice({
    key: 't2-day8-a-read-jieun', prompt: 'Ngày 8: Jieun KHÔNG có gì?',
    options: [vi('Túi'), vi('Sách'), vi('Bút chì')], correctIndex: 0, vocabIds: ids('gabang', 'chaek', 'yeonpil', 'geurigo'),
    explanation: 'Đoạn nói 가방이 없어요: Jieun không có cái túi. Chị có sách và bút chì.' }) }),
  item({ day: 8, category: 'lesson-a', question: choice({
    key: 't2-day8-a-pick-have', prompt: 'Ngày 8: chọn câu đúng, nghĩa là “Tôi có hẹn.”',
    options: ['저는 약속가 있어요', '저는 약속이 없어요', '저는 약속이 있어요'], correctIndex: 2, vocabIds: ids('jeo', 'yaksok', 'isseoyo', 'eopseoyo'),
    explanation: '약속 có patchim ㄱ nên dùng 이, và “có” là 있어요. 없어요 là “không có”.' }) }),
  item({ day: 8, category: 'lesson-a', question: typed({
    key: 't2-day8-a-type-nothing', prompt: `Ngày 8: dịch ${POLITE}, có tiểu từ: “Không có thời gian.”`, answers: ['시간이 없어요'], mode: 'hangul', vocabIds: ids('sigan', 'eopseoyo'),
    explanation: '시간 có patchim ㄴ nên dùng 이: 시간이 없어요.' }) }),
  item({ day: 8, category: 'lesson-a', question: typed({
    key: 't2-day8-a-listen-appointment', prompt: `Ngày 8: ${TYPE_SENTENCE}`, answers: ['저는 약속이 없어요'], mode: 'hangul', vocabIds: ids('jeo', 'yaksok', 'eopseoyo'),
    listen: { speak: '저는 약속이 없어요', fallback: 'Gõ bằng Hangul câu có nghĩa “Tôi không có hẹn.” (câu lịch sự, kiểu thân thiện) Có nêu chủ đề “tôi” ở đầu câu; giữ đủ tiểu từ.' },
    explanation: '저는 약속이 없어요 là câu được đọc; giữ cả 저는 và 이 trong bài nghe. Lược chủ đề có thể dùng khi giao tiếp nhưng không khớp đoạn đọc.' }) }),
  item({ day: 8, category: 'lesson-b', passage: '이것은 제 방이에요. 저는 달력이 있어요. 그리고 컴퓨터가 있어요. 에어컨이 없어요.', question: choice({
    key: 't2-day8-b-read-room', prompt: 'Ngày 8: người viết có gì?',
    options: [vi('Máy điều hòa'), vi('Lịch và máy tính'), vi('Tủ lạnh')], correctIndex: 1, vocabIds: ids('bang', 'dallyeok', 'keompyuteo', 'eeokeon'),
    explanation: 'Đoạn nói 달력이 있어요 và 컴퓨터가 있어요: có lịch và máy tính. 에어컨이 없어요: không có máy điều hòa.' }) }),
  item({ day: 8, category: 'lesson-b', question: choice({
    key: 't2-day8-b-listen-fridge', prompt: `Ngày 8: ${LISTEN_SENTENCE}`,
    options: ['저는 에어컨이 있어요', '저는 냉장고가 있어요', '저는 컴퓨터가 있어요'], correctIndex: 1, vocabIds: ids('eeokeon', 'naengjanggo', 'keompyuteo', 'jeo'),
    listen: { speak: '저는 냉장고가 있어요', fallback: 'Chọn câu có nghĩa “Tôi có tủ lạnh.”' },
    explanation: 'Câu nghe là 저는 냉장고가 있어요 (tôi có tủ lạnh). 에어컨 là máy điều hòa; 컴퓨터 là máy tính.' }) }),
  item({ day: 8, category: 'lesson-b', question: typed({
    key: 't2-day8-b-type-write', prompt: `Ngày 8: dịch ${POLITE}, có tiểu từ: “Tôi có điện thoại. Và tôi có tiền.”`,
    answers: variants('저는 휴대폰이 있어요 그리고 {저는|} 돈이 있어요'), mode: 'hangul', vocabIds: ids('jeo', 'hyudaepon', 'geurigo', 'don', 'isseoyo'),
    explanation: '저는 휴대폰이 있어요 (휴대폰 có patchim ㄴ nên dùng 이), rồi 그리고 돈이 있어요. Câu hai có thể bỏ 저는.' }) }),
  item({ day: 8, category: 'lesson-b', question: choice({
    key: 't2-day8-b-pick-and', prompt: 'Ngày 8: chọn đoạn đúng, nghĩa là “Tôi không có tiền. Và tôi không có thời gian.”',
    options: ['저는 돈이 없어요. 시간이 없어요 그리고.', '저는 돈이 아니에요. 그리고 시간이 없어요.', '저는 돈이 없어요. 그리고 시간이 없어요.'], correctIndex: 2,
    vocabIds: ids('jeo', 'don', 'sigan', 'geurigo', 'eopseoyo', 'anieyo'),
    explanation: '“Không có” là 없어요, và 그리고 đứng đầu câu thứ hai. 아니에요 là “không phải là”.' }) }),
  // review: day 5 (3)
  item({ day: 8, category: 'review', question: choice({
    key: 't2-day8-review-d5-meaning', prompt: 'Ôn ngày 5: 저것은 연필이에요 có nghĩa là gì?',
    options: [vi('Đó là bút chì.'), vi('Đây là bút chì.'), vi('Kia là bút chì.')], correctIndex: 2, vocabIds: ids('jeogeot', 'yeonpil'),
    explanation: '저것 là “cái kia” nên 저것은 연필이에요 là “kia là bút chì”.' }) }),
  item({ day: 8, category: 'review', question: typed({
    key: 't2-day8-review-d5-type-wallet', prompt: `Ôn ngày 5: dịch ${POLITE}: “Đây là cái ví.”`, answers: ['이것은 지갑이에요'], mode: 'hangul', vocabIds: ids('igeot', 'jigap'),
    explanation: '이것 + 은, 지갑 có patchim ㅂ nên dùng 이에요: 이것은 지갑이에요.' }) }),
  item({ day: 8, category: 'review', question: choice({
    key: 't2-day8-review-d5-answer', prompt: 'Ôn ngày 5: A: 그것은 뭐예요? — Chọn câu trả lời “Là quyển vở.”',
    options: ['공책이에요', '공책예요', '공책에요'], correctIndex: 0, vocabIds: ids('gongchaek'),
    explanation: '공책 có patchim ㄱ nên dùng 이에요. 공책예요 thiếu 이; 공책에요 là cách viết sai.' }) }),
  // review: day 6 (3)
  item({ day: 8, category: 'review', question: typed({
    key: 't2-day8-review-d6-type-mirror', prompt: `Ôn ngày 6: dịch ${POLITE}: “Cái gương đó là gương của công ty.”`, answers: ['그 거울은 회사 거울이에요'], mode: 'hangul', vocabIds: ids('geu', 'geoul', 'hoesa'),
    explanation: '그 거울 + 은 (거울 có patchim ㄹ), 회사 거울 + 이에요: 그 거울은 회사 거울이에요.' }) }),
  item({ day: 8, category: 'review', question: choice({
    key: 't2-day8-review-d6-spelling', prompt: 'Ôn ngày 6: chọn câu đúng, nghĩa là “Kia không phải là con tem.”',
    options: ['저것은 우표가 아니예요', '저것은 우표가 아니에요', '저것은 우표이 아니에요'], correctIndex: 1, vocabIds: ids('jeogeot', 'upyo', 'anieyo'),
    explanation: '우표 không có patchim nên dùng 가, và 아니에요 viết 에요. 아니예요 sai chính tả; 우표이 sai tiểu từ.' }) }),
  item({ day: 8, category: 'review', question: typed({
    key: 't2-day8-review-d6-type-news', prompt: `Ôn ngày 6: dịch ${POLITE}, có tiểu từ sau từng danh từ: “Đây không phải là ảnh. Kia không phải là tờ báo.”`,
    answers: variants('이것은 사진이 아니에요 저것은 신문이 아니에요'), mode: 'hangul', vocabIds: ids('igeot', 'sajin', 'jeogeot', 'sinmun', 'anieyo'),
    explanation: '사진 và 신문 đều có patchim ㄴ nên dùng 이: 사진이 아니에요, 신문이 아니에요.' }) }),
  // review: day 7 (3)
  item({ day: 8, category: 'review', question: choice({
    key: 't2-day8-review-d7-juin', prompt: 'Ôn ngày 7: chọn câu có nghĩa “Chủ của cái cốc này là bạn tôi.”',
    options: ['이 컵은 제 컵이에요', '이 컵의 주인은 친구예요', '이 컵은 친구의 컵이에요'], correctIndex: 1, vocabIds: ids('i', 'keop', 'je', 'juin', 'chingu'),
    explanation: '주인 là chủ nên 이 컵의 주인은 친구예요 là “chủ của cái cốc này là bạn tôi”. 친구의 컵 là “cốc của bạn tôi”.' }) }),
  item({ day: 8, category: 'review', question: typed({
    key: 't2-day8-review-d7-type-picture', prompt: `Ôn ngày 7: dịch ${POLITE}: “Đây là bức tranh của bạn tôi.”`, answers: ['이것은 친구의 그림이에요', '이것은 친구 그림이에요'], mode: 'hangul',
    vocabIds: ids('igeot', 'chingu', 'geurim'),
    explanation: '친구의 그림: chủ sở hữu trước, 그림 có patchim ㅁ nên dùng 이에요. Bỏ 의 cũng được khi nói.' }) }),
  item({ day: 8, category: 'review', question: typed({
    key: 't2-day8-review-d7-type-dictionary', prompt: `Ôn ngày 7: dịch ${POLITE}: “Quyển từ điển này là của tôi.”`, answers: ['이 사전은 제 사전이에요', '이 사전은 저의 사전이에요'], mode: 'hangul',
    vocabIds: ids('i', 'sajeon', 'je'),
    explanation: '이 사전 + 은 (사전 có patchim ㄴ), 제 사전 + 이에요: 이 사전은 제 사전이에요.' }) }),
  // review: T1 (3)
  item({ day: 8, category: 'review', question: choice({
    key: 't2-day8-review-t1-foreign', prompt: 'Ôn T1: 외국 사람 có nghĩa là gì?',
    options: [vi('Người nước ngoài'), vi('Người Hàn Quốc'), vi('Người Việt Nam')], correctIndex: 0, vocabIds: ids('oeguk', 'saram', 'hanguk', 'beteunam'),
    explanation: '외국 là nước ngoài nên 외국 사람 là người nước ngoài. 한국 là Hàn Quốc; 베트남 là Việt Nam.' }) }),
  item({ day: 8, category: 'review', question: choice({
    key: 't2-day8-review-t1-meaning', prompt: 'Ôn T1: 자기소개 có nghĩa là gì?',
    options: [vi('Nghề nghiệp'), vi('Quốc tịch'), vi('Tự giới thiệu bản thân')], correctIndex: 2, vocabIds: ids('jagisogae', 'jigeop', 'gukjeok'),
    explanation: '자기소개 là tự giới thiệu bản thân. 직업 là nghề nghiệp; 국적 là quốc tịch.' }) }),
  item({ day: 8, category: 'review', question: typed({
    key: 't2-day8-review-t1-nationality', prompt: `Ôn T1: dịch ${POLITE}: “Quốc tịch của tôi là Việt Nam.”`, answers: variants('{제|} 국적은 베트남이에요'), mode: 'hangul', vocabIds: ids('je', 'gukjeok', 'beteunam'),
    explanation: '국적 + 은 (có patchim), 베트남 + 이에요 (có patchim ㅁ): 국적은 베트남이에요.' }) }),
];

const lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>> = {
  [thisThat]: { icon: '이것', reason: vi('Chỉ vào đồ vật là việc đầu tiên khi nói về thế giới quanh mình; ba từ 이것 / 그것 / 저것 chia theo khoảng cách.') },
  [whatIsThis]: { icon: '뭐예요', reason: vi('Hỏi “cái này là gì?” giúp bạn học từ mới ngay trong hội thoại, bằng chính khung câu đã biết.') },
  [determiner]: { icon: '이 책', reason: vi('이 / 그 / 저 đứng trước danh từ khác hẳn tiếng Việt, và lại là chữ bạn gặp ở 이 사람 từ đơn vị đầu.') },
  [not]: { icon: '아니에요', reason: vi('Nói “không phải là” cần từ riêng và tiểu từ 이/가, là lần đầu bạn gặp cặp tiểu từ này.') },
  [subjectTopic]: { icon: '이/가', reason: vi('Phân biệt chủ đề 은/는 với chủ ngữ 이/가 là chỗ khó đầu tiên của tiếng Hàn; học sớm để khỏi nhầm về sau.') },
  [possessive]: { icon: '의', reason: vi('Nói “của ai” đảo thứ tự so với tiếng Việt; luyện kỹ để nói 제 책, 누구의 책 tự nhiên.') },
  [exist]: { icon: '있어요', reason: vi('있어요 / 없어요 là hai từ bạn dùng suốt ngày; chúng đi với 이/가 chứ không phải 은/는.') },
  [myThings]: { icon: '그리고', reason: vi('Ghép các câu bằng 그리고 thành đoạn ngắn về đồ vật của bạn và kiểm tra cuối đơn vị.') },
};

export const { lessons, assessments, tests, quests, days } = finishUnit({
  unitId: UNIT, stageId: STAGE, meta, rawLessons, schedule, items, lessonMeta,
  // Particles are the objective of these lessons, so a dropped 이/가 or 은/는 stays wrong there (guide D30).
  particleLessons: [not, subjectTopic, exist],
  checkpointTitles: { vi: 'Checkpoint T2: Đồ vật', en: 'T2 checkpoint: things' },
});

export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
