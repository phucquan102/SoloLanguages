import type { Day, Lesson, LocalizedText, Question, Quest, Test, Unit } from '@solo/content-schema';
import type { UnitContent } from '../unit-content.ts';
import { assertSchedule, buildDays, buildTests, mainQuests, placeAssessment, testQuests } from '../schedule.ts';
import type { QuestionCategory, ScheduleContext, ScheduleRow } from '../schedule.ts';
import {
  example, explain, hangul, ids, introducedBy, LISTEN_WORD, mistake, narration, objective, questionKit, say, tip, vi,
} from './kit.ts';

/**
 * Unit H4: patchim (final consonants). Days D9-D11, six main lessons; D11 is the unit checkpoint.
 *
 * Authoring notes (author comments, never shown to learners):
 * - Same conventions as h1-h3 (see kit.ts). Romanization hidden by default from H3 is not supported by the app yet (the
 *   `transcription` still shows `[reading] RR`), so as in H3 there is no `romanization`-mode typed question and prompts
 *   are meaning-, sound- or listening-based; RR appears in listening fallbacks and a few "type the block read as" items.
 * - Sound claims are [Inference] by the author and hedged ("gần") in learner text; a native Korean teacher must confirm
 *   them: final ㄴ ㅁ ㅇ ~ Vietnamese -n, -m, -ng; final ㄱ ㄷ ㅂ are unreleased stops ~ Vietnamese -c, -t, -p; final ㄹ is a
 *   held "l" (Vietnamese has no final l); the seven representative final sounds: ㄲ ㅋ -> [ㄱ]; ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ -> [ㄷ];
 *   ㅍ -> [ㅂ]; ㄴ ㅁ ㅇ ㄹ stay.
 * - Scope: no liaison (H5): every word is read alone, never before a vowel; the lesson says so. 없다 and 많다 are
 *   shown only as dictionary forms for recognition of the double final; their readings [업따] and [만타] need sound
 *   changes taught later, so they carry `pronunciation` in the manifest, and 읽다 and 앉다 appear only as recognition.
 * - Dictation (typed listening) is limited to words whose final cannot be mistaken for another spelling by ear: after
 *   the seven-sounds lesson ㄱ ㄷ ㅂ finals are ambiguous (앞 [압], 꽃 [꼳]), so those words are tested by meaning, not by ear.
 * - Estimates, not measured with beginners: D9 10 + 10 + 6 = 26 min, D10 10 + 10 + 6 = 26 min, D11 10 + 10 + 10
 *   (checkpoint) = 30 min. D11 is the unit checkpoint (4 + 4 + 12 questions: 8 reviewing D9-D10, 4 reviewing H3).
 */
const FILE = 'languages/ko/src/content/hangul/h4.ts';
const STAGE = 'ko:stage:hangul';
const UNIT = 'ko:unit:h4';
const { meta, choice, typed } = questionKit(FILE);

const intro = 'h4-batchim-intro';
const stops = 'h4-batchim-stops';
const lLesson = 'h4-batchim-l';
const seven = 'h4-seven-sounds';
const batchimWords = 'h4-batchim-words';
const double = 'h4-double-batchim';

export const unit: Unit = {
  id: UNIT, stageId: STAGE, order: 4,
  titles: { vi: 'Patchim (phụ âm cuối)', en: 'Final consonants (batchim)' },
  canDo: [
    { vi: 'Đọc khối ba tầng có patchim: phụ âm đầu, nguyên âm và phụ âm cuối nằm dưới cùng.' },
    { vi: 'Đọc patchim ㄴ ㅁ ㅇ ㄹ và ba âm chặn ㄱ ㄷ ㅂ ở cuối khối, không bật hơi và không thêm nguyên âm.' },
    { vi: 'Biết quy luật bảy âm đại diện: ㄲ ㅋ đọc như ㄱ; ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ đọc như ㄷ; ㅍ đọc như ㅂ.' },
    { vi: 'Nhận ra patchim kép trong 없다, 읽다, 앉다, 많다 và đọc, gõ mười bảy từ mới có patchim.' },
  ], ...meta({ declaration: 'unit', item: 'h4' }),
};

export const lessons: readonly Lesson[] = [
  // ======================================================================================== D9 · 1
  {
    id: `ko:lesson:${intro}`, stageId: STAGE, unitId: UNIT, order: 1, skill: 'ko:pronunciation',
    titles: { vi: 'Khối ba tầng và patchim ㄴ ㅁ ㅇ', en: 'Three-layer blocks and final ㄴ ㅁ ㅇ' },
    vocabIds: introducedBy(UNIT, intro), reviewVocabIds: ids('gwi', 'wi', 'gawi', 'norae'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Từ hôm nay, một khối có thể có tầng thứ ba nằm dưới cùng, gọi là patchim, tức phụ âm cuối. Quy luật đọc theo thứ tự: phụ âm đầu ở trên, nguyên âm ở giữa hoặc bên phải, patchim ở dưới cùng. Khối có patchim vẫn là một âm tiết, một nhịp.'),
          say('Hôm nay có ba patchim. Chúng khác nhau ở chỗ miệng khép lại, và gần với n, m, ng ở cuối âm tiết tiếng Việt, nhưng đây chỉ là so sánh gần đúng. Thứ nhất: đầu lưỡi chạm lợi sau răng trên.'),
          hangul('안, 안'),
          say('Thứ hai: hai môi khép lại.'),
          hangul('암, 암'),
          say('Thứ ba: gốc lưỡi nâng lên, môi vẫn mở.'),
          hangul('앙, 앙'),
          say('Chữ tròn đổi vai theo vị trí: ở đầu khối thì im lặng, ở cuối khối thì đọc là ng. So sánh hai khối này.'),
          hangul('아, 앙'),
          say('Giờ ba từ mới. Núi.'),
          hangul('산, 산'),
          say('Phòng.'),
          hangul('방, 방'),
          say('Đêm.'),
          hangul('밤, 밤'),
          say('Giờ bạn bấm Nghe từng ví dụ, rồi đọc hàng khối có cùng khối gốc và thêm patchim.'),
        ],
      }),
      objective({ text: 'Đọc khối có patchim: phụ âm đầu, nguyên âm và phụ âm cuối ở tầng dưới cùng; đọc ㄴ, ㅁ, ㅇ ở cuối khối; đọc và gõ ba từ 산, 방, 밤.' }),
      explain({
        text: 'Đến giờ mỗi khối có hai phần: phụ âm đầu và nguyên âm. Từ hôm nay, khối có thể có phần thứ ba nằm dưới cùng, gọi là patchim (phụ âm cuối). ' +
          'Phụ âm đầu và nguyên âm vẫn viết như cũ; patchim viết ngay bên dưới cả hai. Ví dụ 산: ㅅ ở trên bên trái, ㅏ bên phải, ㄴ ở dưới cùng, đọc là san. ' +
          'Với nguyên âm nằm cũng vậy: 공 có ㄱ ở trên, ㅗ ở giữa và ㅇ ở dưới cùng. Khối có patchim vẫn là một âm tiết, một nhịp. ' +
          'Hôm nay có ba patchim: ㄴ đọc n, ㅁ đọc m, ㅇ đọc ng. Chú ý ㅇ: ở đầu khối nó im lặng (아), còn ở cuối khối nó là âm ng (앙). ' +
          'Ba từ mới: 산 (san) núi, 방 (bang) phòng, 밤 (bam) đêm. Chữ 밤 còn có nghĩa “hạt dẻ”; nghĩa “đêm” là nghĩa của bài này. ' +
          'Hôm nay mỗi từ được đọc riêng lẻ; khi có chữ đứng sau thì cách đọc có thể đổi, bạn sẽ học ở phần sau.',
      }),
      example({ text: 'ㅅ + ㅏ + ㄴ = 산', translation: 'ㅅ ở trên bên trái, ㅏ bên phải, ㄴ ở dưới cùng: đọc san.', transcription: '[산] san' }),
      example({ text: '가 간 감 강', translation: 'Cùng khối gốc 가, thêm ㄴ, ㅁ, ㅇ ở dưới cùng.', transcription: '[가 간 감 강] ga gan gam gang' }),
      example({
        text: '산 / 방 / 밤', translation: 'núi / phòng / đêm', transcription: '[산 방 밤] san bang bam', vocabIds: ids('san', 'bang', 'bam'),
      }),
      example({ text: '아 앙', translation: 'ㅇ đầu khối im lặng (a); ㅇ cuối khối là ng (ang).', transcription: '[아 앙] a ang' }),
      example({ text: '고 곤 곰 공', translation: 'Nguyên âm nằm cũng vậy: patchim luôn ở dưới cùng.', transcription: '[고 곤 곰 공] go gon gom gong' }),
      mistake({
        wrong: '방 → [바]', right: '방 → [방]',
        text: 'ㅇ ở cuối khối không im lặng: nó là âm ng. 방 kết thúc bằng ng (bang), không phải 바 (ba).',
      }),
      tip({
        variant: 'pattern',
        text: 'Đọc khối ba tầng theo thứ tự: (1) phụ âm đầu ở trên; (2) nguyên âm ở giữa hoặc bên phải; (3) patchim ở dưới cùng. ' +
          'Chữ ㅇ đổi vai theo vị trí: đầu khối thì im lặng, cuối khối thì là ng.',
      }),
      tip({
        variant: 'articulation',
        text: 'Ba patchim khác nhau ở chỗ miệng khép lại: ㄴ là đầu lưỡi chạm lợi sau răng trên (안); ㅁ là hai môi khép (암); ㅇ là gốc lưỡi nâng lên, môi vẫn mở (앙). ' +
          'Đọc lần lượt 안, 암, 앙 và để ý: môi chỉ khép ở 암.',
      }),
      tip({
        variant: 'compare',
        text: 'So với tiếng Việt: ㄴ, ㅁ, ㅇ ở cuối khối gần “n”, “m”, “ng” ở cuối âm tiết tiếng Việt (như trong “an”, “am”, “ang”). Đây chỉ là so sánh gần đúng.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to 안, 암, 앙 và 산, 방, 밤, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${intro}-layer-bottom`, prompt: 'Trong khối 산, chữ nào nằm ở tầng dưới cùng?',
        options: ['ㅅ', 'ㅏ', 'ㄴ'], correctIndex: 2, vocabIds: ids('san'),
        explanation: 'Patchim luôn ở dưới cùng: 산 có ㄴ ở dưới. ㅅ là phụ âm đầu ở trên và ㅏ là nguyên âm bên phải.',
      }),
      choice({
        key: `${intro}-meaning-mountain`, prompt: 'Chọn từ có nghĩa “núi”.',
        options: ['방', '산', '밤'], correctIndex: 1, vocabIds: ids('bang', 'san', 'bam'),
        explanation: '산 (san) là núi. 방 (bang) là phòng; 밤 (bam) là đêm.',
      }),
      choice({
        key: `${intro}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 산 / 방 / 밤.',
        options: [vi('phòng / núi / đêm'), vi('đêm / phòng / núi'), vi('núi / phòng / đêm')], correctIndex: 2,
        vocabIds: ids('san', 'bang', 'bam'),
        explanation: '산 là núi, 방 là phòng, 밤 là đêm.',
      }),
      choice({
        key: `${intro}-listen-night`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['바', '밤', '방'], correctIndex: 1, vocabIds: ids('bam', 'bang'),
        listen: { speak: '밤', fallback: 'Chọn khối đọc là `bam`.' },
        explanation: 'Khối là 밤 (bam): kết thúc bằng môi khép. 바 (ba) không có patchim; 방 (bang) kết thúc bằng ng, môi không khép.',
      }),
      typed({
        key: `${intro}-type-room`, prompt: 'Gõ từ “phòng” bằng Hangul.',
        answers: ['방'], mode: 'hangul', vocabIds: ids('bang'),
        explanation: '방 (bang) là phòng: ㅂ + ㅏ rồi ㅇ ở dưới cùng.',
      }),
      typed({
        key: `${intro}-letter-final-bang`, prompt: 'Patchim của khối 방 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅇ'], mode: 'jamo', vocabIds: ids('bang'),
        explanation: '방 có ㅇ ở dưới cùng, đọc là ng. Trên bàn phím 2-Set, ㅇ là phím D.',
      }),
      typed({
        key: `${intro}-listen-mountain`, prompt: LISTEN_WORD.replace('chọn từ', 'gõ từ').replace('nghe thấy.', 'nghe thấy bằng Hangul.'),
        answers: ['산'], mode: 'hangul', vocabIds: ids('san'),
        listen: { speak: '산', fallback: 'Gõ Hangul cho từ đọc là `san`.' },
        explanation: '산 (san) là núi: ㅅ + ㅏ rồi ㄴ ở dưới cùng.',
      }),
      typed({
        key: `${intro}-type-night`, prompt: 'Gõ từ “đêm” bằng Hangul.',
        answers: ['밤'], mode: 'hangul', vocabIds: ids('bam'),
        explanation: '밤 (bam) là đêm: ㅂ + ㅏ rồi ㅁ ở dưới cùng.',
      }),
      choice({
        key: `${intro}-review-ear`, prompt: 'Ôn ngày 8: chọn từ có nghĩa “tai”.',
        options: ['귀', '위', '가위'], correctIndex: 0, vocabIds: ids('gwi', 'wi', 'gawi'),
        explanation: '귀 (gwi) là tai. 위 (wi) là phía trên; 가위 (gawi) là cái kéo.',
      }),
      typed({
        key: `${intro}-review-type-song`, prompt: 'Ôn ngày 7: gõ từ “bài hát” bằng Hangul.',
        answers: ['노래'], mode: 'hangul', vocabIds: ids('norae'),
        explanation: '노래 (norae) là bài hát: 노 (ㄴ + ㅗ) rồi 래 (ㄹ + ㅐ).',
      }),
    ], ...meta({ declaration: 'lessons', item: intro }),
  },
  // ======================================================================================== D9 · 2
  {
    id: `ko:lesson:${stops}`, stageId: STAGE, unitId: UNIT, order: 2, skill: 'ko:pronunciation',
    titles: { vi: 'Patchim ㄱ ㄷ ㅂ: âm chặn', en: 'Final ㄱ ㄷ ㅂ: unreleased stops' },
    vocabIds: introducedBy(UNIT, stops), reviewVocabIds: ids('san', 'bam', 'bang', 'gawi'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học ba patchim đóng miệng, gọi là âm chặn. Quy luật chỉ có một: đóng đúng chỗ rồi dừng. Chỗ đóng cùng chỗ với ba phụ âm đầu cùng tên: gốc lưỡi, đầu lưỡi, hai môi. Điểm khác duy nhất là ở cuối khối, miệng không mở ra nữa, không bật hơi và không thêm nguyên âm.'),
          say('Âm chặn gần c, t, p ở cuối âm tiết tiếng Việt như trong học, mát, hợp. Đây chỉ là so sánh gần đúng. Nghe ba khối mẫu.'),
          hangul('각, 닫, 밥'),
          say('Đặt tay trước miệng. So sánh khối không có patchim và khối có patchim môi: ở khối thứ hai môi khép lại rồi dừng.'),
          hangul('바, 밥'),
          say('Lỗi thường gặp là thêm một âm ư sau chữ cuối, hãy dừng ngay khi miệng đã đóng. Giờ ba từ mới. Sách.'),
          hangul('책, 책'),
          say('Cơm.'),
          hangul('밥, 밥'),
          say('Nhà.'),
          hangul('집, 집'),
          say('Giờ bạn bấm Nghe từng ví dụ và đọc theo, nhớ dừng gọn ở cuối.'),
        ],
      }),
      objective({ text: 'Đọc ㄱ, ㄷ, ㅂ ở cuối khối như âm chặn: miệng đóng lại và giữ yên, không bật hơi, không thêm nguyên âm; đọc và gõ ba từ 책, 밥, 집.' }),
      explain({
        text: 'Ở cuối khối, ㄱ ㄷ ㅂ đọc là âm chặn: miệng đóng đúng chỗ như khi đọc ㄱ ㄷ ㅂ nhưng dừng lại, không mở ra và không có luồng hơi. ' +
          'RR viết lần lượt k, t, p: 책 (chaek), 밥 (bap), 집 (jip). Chỗ đóng miệng của ba âm: ㄱ ở gốc lưỡi, ㄷ ở đầu lưỡi chạm lợi, ㅂ ở hai môi. ' +
          'Lỗi thường gặp là thả hơi hoặc thêm một nguyên âm sau chữ cuối (đọc 책 thành “chae-gư”): hãy dừng ngay khi miệng đã đóng. ' +
          'Ba từ mới: 책 (chaek) sách, 밥 (bap) cơm, 집 (jip) nhà. ' +
          'Lưu ý: ㄷ rất hiếm ở cuối khối trong từ thường gặp, nhưng quy luật vẫn giống ㄱ và ㅂ; ví dụ dưới đây có một khối mẫu với ㄷ.',
      }),
      example({ text: '각 닫 밥', translation: 'Ba khối mẫu có ㄱ, ㄷ, ㅂ ở cuối: miệng đóng và dừng.', transcription: '[각 닫 밥] gak dat bap' }),
      example({
        text: '책 / 밥 / 집', translation: 'sách / cơm / nhà', transcription: '[책 밥 집] chaek bap jip', vocabIds: ids('chaek', 'bap', 'jip'),
      }),
      example({ text: '바 밥', translation: 'Không có ㅂ cuối và có ㅂ cuối: môi khép ở cuối 밥.', transcription: '[바 밥] ba bap' }),
      example({ text: '도 독 / 보 복', translation: 'Thêm ㄱ ở cuối: miệng đóng ở gốc lưỡi.', transcription: '[도 독 보 복] do dok bo bok' }),
      mistake({
        wrong: '책 → chaegeu', right: '책 → chaek',
        text: 'Không thêm nguyên âm sau patchim: 책 kết thúc ngay khi gốc lưỡi chạm vòm miệng, giống như dừng lại, chứ không đọc thành hai âm tiết.',
      }),
      tip({
        variant: 'pattern',
        text: 'Ba patchim ㄱ ㄷ ㅂ đóng miệng ở cùng chỗ với ba phụ âm đầu ㄱ ㄷ ㅂ: gốc lưỡi, đầu lưỡi, hai môi. Điểm khác duy nhất là ở cuối khối miệng không mở ra nữa. ' +
          'Nhờ vậy bạn chỉ cần nhớ một quy luật: đóng đúng chỗ rồi dừng.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt lòng bàn tay trước miệng, đọc 밥: môi khép ở ㅂ rồi dừng, tay không thấy luồng hơi ở cuối. Đọc 바 rồi 밥 để cảm nhận môi khép thêm ở cuối. ' +
          'Làm tương tự với 책 (gốc lưỡi chạm vòm miệng rồi dừng) và 집.',
      }),
      tip({
        variant: 'compare',
        text: 'So với tiếng Việt: ㄱ ㄷ ㅂ ở cuối khối gần “-c”, “-t”, “-p” ở cuối âm tiết tiếng Việt (như trong “học”, “mát”, “hợp”): đều dừng, không bật hơi. Đây chỉ là so sánh gần đúng.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đặt tay trước miệng, đọc 책, 밥, 집 và kiểm tra không có hơi bật ra ở cuối, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${stops}-block-with-p`, prompt: 'Khối nào có patchim ㅂ?',
        options: ['바', '밥', '반'], correctIndex: 1, vocabIds: ids('bap'),
        explanation: '밥 (bap) có ㅂ ở dưới cùng. 바 không có patchim; 반 có ㄴ.',
      }),
      choice({
        key: `${stops}-meaning-book`, prompt: 'Chọn từ có nghĩa “sách”.',
        options: ['집', '밥', '책'], correctIndex: 2, vocabIds: ids('jip', 'bap', 'chaek'),
        explanation: '책 (chaek) là sách. 집 (jip) là nhà; 밥 (bap) là cơm.',
      }),
      choice({
        key: `${stops}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 책 / 밥 / 집.',
        options: [vi('sách / cơm / nhà'), vi('cơm / sách / nhà'), vi('nhà / sách / cơm')], correctIndex: 0,
        vocabIds: ids('chaek', 'bap', 'jip'),
        explanation: '책 là sách, 밥 là cơm, 집 là nhà.',
      }),
      choice({
        key: `${stops}-listen-house`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['지', '집', '진'], correctIndex: 1, vocabIds: ids('jip'),
        listen: { speak: '집', fallback: 'Chọn khối đọc là `jip`.' },
        explanation: 'Khối là 집 (jip): kết thúc bằng môi khép và dừng. 지 (ji) không có patchim; 진 (jin) kết thúc bằng n.',
      }),
      typed({
        key: `${stops}-type-book`, prompt: 'Gõ từ “sách” bằng Hangul.',
        answers: ['책'], mode: 'hangul', vocabIds: ids('chaek'),
        explanation: '책 (chaek) là sách: ㅊ + ㅐ rồi ㄱ ở dưới cùng.',
      }),
      typed({
        key: `${stops}-type-house`, prompt: 'Gõ từ “nhà” bằng Hangul.',
        answers: ['집'], mode: 'hangul', vocabIds: ids('jip'),
        explanation: '집 (jip) là nhà: ㅈ + ㅣ rồi ㅂ ở dưới cùng.',
      }),
      typed({
        key: `${stops}-listen-rice`, prompt: LISTEN_WORD.replace('chọn từ', 'gõ từ').replace('nghe thấy.', 'nghe thấy bằng Hangul.'),
        answers: ['밥'], mode: 'hangul', vocabIds: ids('bap'),
        listen: { speak: '밥', fallback: 'Gõ Hangul cho từ đọc là `bap`.' },
        explanation: '밥 (bap) là cơm: ㅂ + ㅏ rồi ㅂ ở dưới cùng, kết thúc bằng môi khép.',
      }),
      typed({
        key: `${stops}-letter-final-chaek`, prompt: 'Patchim của khối 책 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㄱ'], mode: 'jamo', vocabIds: ids('chaek'),
        explanation: '책 có ㄱ ở dưới cùng, đọc là âm chặn k. Trên bàn phím 2-Set, ㄱ là phím R.',
      }),
      choice({
        key: `${stops}-review-room`, prompt: 'Ôn bài trước: chọn từ có nghĩa “phòng”.',
        options: ['산', '밤', '방'], correctIndex: 2, vocabIds: ids('san', 'bam', 'bang'),
        explanation: '방 (bang) là phòng. 산 là núi; 밤 là đêm.',
      }),
      typed({
        key: `${stops}-review-type-scissors`, prompt: 'Ôn ngày 8: gõ từ “cái kéo” bằng Hangul.',
        answers: ['가위'], mode: 'hangul', vocabIds: ids('gawi'),
        explanation: '가위 (gawi) là cái kéo: 가 (ㄱ + ㅏ) rồi 위 (ㅇ + ㅟ).',
      }),
    ], ...meta({ declaration: 'lessons', item: stops }),
  },
  // ======================================================================================== D10 · 1
  {
    id: `ko:lesson:${lLesson}`, stageId: STAGE, unitId: UNIT, order: 3, skill: 'ko:pronunciation',
    titles: { vi: 'Patchim ㄹ', en: 'Final ㄹ' },
    vocabIds: introducedBy(UNIT, lLesson), reviewVocabIds: ids('jip', 'chaek', 'bap', 'hoesa'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học chữ r khi nó đứng cuối khối. Một chữ, hai cách đọc theo vị trí. Ở đầu khối hoặc giữa hai nguyên âm, nó là âm vỗ nhẹ một lần. Ở cuối khối, nó là l: đầu lưỡi nâng lên chạm lợi sau răng trên và giữ yên, không vỗ xuống.'),
          say('Nghe so sánh: khối đầu là r vỗ nhẹ, khối sau có l giữ lưỡi.'),
          hangul('라, 랄'),
          say('Tiếng Việt không có âm l ở cuối âm tiết nên lưỡi dễ buông ra. Hãy giữ lưỡi ở lợi cho đến hết âm, đừng bỏ âm cuối và cũng đừng đọc thành n. Nghe bốn khối có l cuối.'),
          hangul('알, 얼, 올, 울'),
          say('Có và không có l cuối.'),
          hangul('무, 물'),
          say('Giờ ba từ mới. Nước.'),
          hangul('물, 물'),
          say('Ngựa, hoặc lời nói.'),
          hangul('말, 말'),
          say('Bàn chân.'),
          hangul('발, 발'),
          say('Giờ bạn bấm Nghe từng ví dụ và soi gương xem lưỡi có chạm lợi ở cuối không.'),
        ],
      }),
      objective({ text: 'Đọc ㄹ ở cuối khối là “l” với đầu lưỡi giữ ở lợi; phân biệt ㄹ đầu khối (r vỗ nhẹ) với ㄹ cuối khối; đọc và gõ ba từ 물, 말, 발.' }),
      explain({
        text: 'Chữ ㄹ có hai cách đọc theo vị trí. Ở đầu khối hoặc giữa hai nguyên âm, ㄹ là âm vỗ nhẹ một lần (r). Ở cuối khối, ㄹ là “l”: đầu lưỡi nâng lên chạm lợi sau răng trên và giữ yên, không vỗ xuống. ' +
          'RR viết cả hai là r hoặc l tương ứng: 라 là ra, 랄 là ral. ' +
          'Lỗi thường gặp là bỏ ㄹ cuối (đọc 물 thành “mu”) hoặc đọc thành n (“mun”). Hãy giữ lưỡi ở lợi cho đến hết âm. ' +
          'Ba từ mới: 물 (mul) nước, 말 (mal) ngựa hoặc lời nói, 발 (bal) bàn chân. Chữ 말 có hai nghĩa; ngữ cảnh cho biết nghĩa nào.',
      }),
      example({ text: '알 얼 올 울', translation: 'ㄹ ở cuối bốn khối: lưỡi giữ ở lợi.', transcription: '[알 얼 올 울] al eol ol ul' }),
      example({
        text: '물 / 말 / 발', translation: 'nước / ngựa, lời nói / bàn chân', transcription: '[물 말 발] mul mal bal', vocabIds: ids('mul', 'mal', 'bal'),
      }),
      example({ text: '라 랄', translation: 'ㄹ đầu khối là r vỗ nhẹ (ra); ㄹ cuối khối là l giữ lưỡi (ral).', transcription: '[라 랄] ra ral' }),
      example({ text: '무 물 / 바 발', translation: 'Có và không có ㄹ ở cuối: lưỡi vẫn chạm lợi khi kết thúc.', transcription: '[무 물 바 발] mu mul ba bal' }),
      mistake({
        wrong: '물 → mun', right: '물 → mul',
        text: 'ㄹ cuối khối không đọc thành n và cũng không được bỏ đi: đầu lưỡi chạm lợi sau răng trên và giữ yên cho đến hết âm, thành l.',
      }),
      tip({
        variant: 'pattern',
        text: 'Một chữ ㄹ, hai cách đọc theo vị trí: đầu khối hoặc giữa hai nguyên âm thì r vỗ nhẹ; cuối khối thì l giữ lưỡi. ' +
          'Nhìn vị trí của ㄹ trong khối là biết nên vỗ lưỡi hay giữ lưỡi.',
      }),
      tip({
        variant: 'articulation',
        text: 'Soi gương, đọc 물: ở cuối âm thấy đầu lưỡi nâng lên chạm lợi sau răng trên và giữ yên, không hạ xuống, không thêm âm “ư” hay “ơ”. ' +
          'Đọc 무 rồi 물 để cảm nhận lưỡi nâng thêm ở cuối. Tiếng Việt không có âm “l” ở cuối âm tiết, nên lưỡi dễ buông ra: hãy cố giữ.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Soi gương, đọc 물, 말, 발 và kiểm tra đầu lưỡi còn chạm lợi ở cuối, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${lLesson}-how-to-read`, prompt: 'Patchim ㄹ ở cuối khối 물 đọc thế nào?',
        options: [vi('Giữ đầu lưỡi ở lợi, gần “l”'), vi('Vỗ lưỡi nhẹ như ㄹ ở đầu khối'), vi('Khép hai môi lại như ㅁ')], correctIndex: 0,
        vocabIds: ids('mul'),
        explanation: 'ㄹ cuối khối là l: đầu lưỡi chạm lợi và giữ yên. Vỗ lưỡi là ㄹ đầu khối; khép môi là ㅁ.',
      }),
      choice({
        key: `${lLesson}-meaning-water`, prompt: 'Chọn từ có nghĩa “nước”.',
        options: ['발', '물', '말'], correctIndex: 1, vocabIds: ids('bal', 'mul', 'mal'),
        explanation: '물 (mul) là nước. 발 (bal) là bàn chân; 말 (mal) là ngựa hoặc lời nói.',
      }),
      choice({
        key: `${lLesson}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 물 / 말 / 발.',
        options: [vi('bàn chân / nước / ngựa, lời nói'), vi('ngựa, lời nói / bàn chân / nước'), vi('nước / ngựa, lời nói / bàn chân')], correctIndex: 2,
        vocabIds: ids('mul', 'mal', 'bal'),
        explanation: '물 là nước, 말 là ngựa hoặc lời nói, 발 là bàn chân.',
      }),
      choice({
        key: `${lLesson}-listen-horse`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['마', '말', '만'], correctIndex: 1, vocabIds: ids('mal'),
        listen: { speak: '말', fallback: 'Chọn khối đọc là `mal`.' },
        explanation: 'Khối là 말 (mal): kết thúc bằng l, lưỡi chạm lợi. 마 (ma) không có patchim; 만 (man) kết thúc bằng n.',
      }),
      typed({
        key: `${lLesson}-type-water`, prompt: 'Gõ từ “nước” bằng Hangul.',
        answers: ['물'], mode: 'hangul', vocabIds: ids('mul'),
        explanation: '물 (mul) là nước: ㅁ + ㅜ rồi ㄹ ở dưới cùng.',
      }),
      typed({
        key: `${lLesson}-listen-foot`, prompt: LISTEN_WORD.replace('chọn từ', 'gõ từ').replace('nghe thấy.', 'nghe thấy bằng Hangul.'),
        answers: ['발'], mode: 'hangul', vocabIds: ids('bal'),
        listen: { speak: '발', fallback: 'Gõ Hangul cho từ đọc là `bal`.' },
        explanation: '발 (bal) là bàn chân: ㅂ + ㅏ rồi ㄹ ở dưới cùng.',
      }),
      typed({
        key: `${lLesson}-letter-final-mal`, prompt: 'Patchim của khối 말 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㄹ'], mode: 'jamo', vocabIds: ids('mal'),
        explanation: '말 có ㄹ ở dưới cùng, đọc là l. Trên bàn phím 2-Set, ㄹ là phím F.',
      }),
      typed({
        key: `${lLesson}-type-foot-water`, prompt: 'Gõ hai từ theo thứ tự: “bàn chân” rồi “nước”.',
        answers: ['발 물'], mode: 'hangul', vocabIds: ids('bal', 'mul'),
        explanation: '발 (bàn chân) rồi 물 (nước).',
      }),
      choice({
        key: `${lLesson}-review-house`, prompt: 'Ôn ngày 9: chọn từ có nghĩa “nhà”.',
        options: ['집', '책', '밥'], correctIndex: 0, vocabIds: ids('jip', 'chaek', 'bap'),
        explanation: '집 (jip) là nhà. 책 là sách; 밥 là cơm.',
      }),
      typed({
        key: `${lLesson}-review-type-company`, prompt: 'Ôn ngày 8: gõ từ “công ty” bằng Hangul.',
        answers: ['회사'], mode: 'hangul', vocabIds: ids('hoesa'),
        explanation: '회사 (hoesa) là công ty: 회 (ㅎ + ㅚ) rồi 사 (ㅅ + ㅏ).',
      }),
    ], ...meta({ declaration: 'lessons', item: lLesson }),
  },
  // ======================================================================================== D10 · 2
  {
    id: `ko:lesson:${seven}`, stageId: STAGE, unitId: UNIT, order: 4, skill: 'ko:pronunciation',
    titles: { vi: 'Bảy âm đại diện của patchim', en: 'The seven representative final sounds' },
    vocabIds: introducedBy(UNIT, seven), reviewVocabIds: ids('mul', 'mal', 'bal', 'wae'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Có nhiều patchim hơn là có âm cuối. Ở cuối khối chỉ có bảy âm. Bốn patchim n, m, ng và l bạn đã học thì giữ nguyên. Các patchim còn lại gom về ba âm chặn. Chữ có nét thêm hoặc gấp đôi khi ở cuối khối đều nhẹ về chữ gốc, nên không còn bật hơi hay căng.'),
          say('Hệ quả: nghe cuối khối thì không biết chữ viết là gì, nên bạn phải nhớ chính tả của từng từ. Trong các ví dụ dưới đây, khối thứ nhất là dạng viết, khối thứ hai là dạng đọc. Nhóm thứ nhất gom về âm chặn gốc lưỡi. Bên ngoài.'),
          hangul('밖, 박'),
          say('Nhà bếp.'),
          hangul('부엌, 부억'),
          say('Nhóm thứ hai gom về âm chặn đầu lưỡi. Quần áo, dạng viết rồi dạng đọc.'),
          hangul('옷, 옫'),
          say('Hoa.'),
          hangul('꽃, 꼳'),
          say('Ban ngày.'),
          hangul('낮, 낟'),
          say('Nhóm thứ ba gom về âm chặn môi. Phía trước, dạng viết rồi dạng đọc.'),
          hangul('앞, 압'),
          say('Bốn chữ viết khác nhau nhưng cùng đọc một âm.'),
          hangul('낫, 낮, 낯, 낱'),
          say('Giờ bạn bấm Nghe từng ví dụ, và nhớ khối nào là dạng viết, khối nào là dạng đọc.'),
        ],
      }),
      objective({ text: 'Biết rằng mọi patchim chỉ đọc thành một trong bảy âm: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ; đọc ㄲ ㅋ như ㄱ, ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ như ㄷ, ㅍ như ㅂ; đọc và gõ sáu từ 옷, 꽃, 밖, 앞, 낮, 부엌.' }),
      explain({
        text: 'Có nhiều patchim hơn là có âm cuối: ở cuối khối chỉ có bảy âm. Bốn patchim ㄴ ㅁ ㅇ ㄹ đã học giữ nguyên. Các patchim còn lại gom về ba âm chặn: ' +
          'ㄲ và ㅋ đọc như ㄱ; ㅅ, ㅆ, ㅈ, ㅊ, ㅌ, ㅎ đọc như ㄷ; ㅍ đọc như ㅂ. ' +
          'Ví dụ 밖 (bak) và 부엌 (bueok) kết thúc bằng âm ㄱ; 옷 (ot), 꽃 (kkot), 낮 (nat) kết thúc bằng âm ㄷ; 앞 (ap) kết thúc bằng âm ㅂ. ' +
          'Hệ quả: nghe cuối khối thì không biết chữ viết là ㅅ, ㅈ hay ㅊ, nên phải nhớ chính tả của từng từ. ' +
          'Sáu từ mới: 옷 (ot) quần áo, 꽃 (kkot) hoa, 밖 (bak) bên ngoài, 앞 (ap) phía trước, 낮 (nat) ban ngày, 부엌 (bueok) nhà bếp. ' +
          'Mỗi từ ở đây được đọc riêng lẻ; khi có chữ đứng sau thì cách đọc có thể đổi, bạn sẽ học ở phần sau.',
      }),
      example({
        text: '밖 / 부엌', translation: 'bên ngoài / nhà bếp: ㄲ và ㅋ cuối đều đọc như ㄱ.', transcription: '[박 부억] bak bueok', vocabIds: ids('bak', 'bueok'),
      }),
      example({
        text: '옷 / 낮 / 꽃', translation: 'quần áo / ban ngày / hoa: ㅅ, ㅈ, ㅊ cuối đều đọc như ㄷ.', transcription: '[옫 낟 꼳] ot nat kkot', vocabIds: ids('ot', 'nat', 'kkot'),
      }),
      example({ text: '앞', translation: 'phía trước: ㅍ cuối đọc như ㅂ.', transcription: '[압] ap', vocabIds: ids('ap') }),
      example({ text: '낫 낮 낯 낱', translation: 'Bốn khối viết khác nhau (ㅅ ㅈ ㅊ ㅌ) nhưng cùng đọc là nat.', transcription: '[낟 낟 낟 낟] nat nat nat nat' }),
      mistake({
        wrong: '꽃 → kkoch', right: '꽃 → kkot',
        text: 'ㅊ ở cuối khối không đọc là ch: nó đọc như ㄷ cuối, âm chặn t. 꽃 kết thúc khi đầu lưỡi chạm lợi và dừng.',
      }),
      tip({
        variant: 'pattern',
        text: 'Gom về bảy âm: nhóm ㄱ (ㄱ ㄲ ㅋ), nhóm ㄷ (ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ), nhóm ㅂ (ㅂ ㅍ), và bốn âm giữ nguyên ㄴ ㅁ ㅇ ㄹ. ' +
          'Chữ có nét thêm hoặc gấp đôi (ㅋ ㅍ ㅌ ㅊ ㄲ ㅆ) khi ở cuối khối đều “nhẹ” về chữ gốc của nó, nên không còn bật hơi hay căng.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt tay trước miệng, đọc 앞 rồi 압: cả hai kết thúc bằng môi khép và dừng, tay không thấy hơi bật ra ở cuối. ' +
          'Đọc 옷: đầu lưỡi chạm lợi sau răng trên và giữ yên, không có âm “s” hay “sh” kéo dài ở cuối.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Nhớ mỗi từ theo chính tả, vì nghe cuối khối không đủ để biết chữ viết; viết hoặc gõ mỗi từ hai lần.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${seven}-flower-final`, prompt: 'Patchim ㅊ của khối 꽃 đọc giống patchim nào?',
        options: ['ㄱ', 'ㄷ', 'ㅂ'], correctIndex: 1, vocabIds: ids('kkot'),
        explanation: 'ㅊ ở cuối khối đọc như ㄷ: 꽃 kết thúc bằng âm chặn t. ㄱ là nhóm của ㄲ ㅋ và ㅂ là nhóm của ㅍ.',
      }),
      choice({
        key: `${seven}-front-final`, prompt: 'Patchim ㅍ của khối 앞 đọc giống patchim nào?',
        options: ['ㅂ', 'ㄱ', 'ㄷ'], correctIndex: 0, vocabIds: ids('ap'),
        explanation: 'ㅍ ở cuối khối đọc như ㅂ: 앞 kết thúc bằng môi khép. ㄱ là nhóm của ㄲ ㅋ và ㄷ là nhóm của ㅅ ㅈ ㅊ ㅌ.',
      }),
      choice({
        key: `${seven}-meaning-flower`, prompt: 'Chọn từ có nghĩa “hoa”.',
        options: ['옷', '꽃', '낮'], correctIndex: 1, vocabIds: ids('ot', 'kkot', 'nat'),
        explanation: '꽃 (kkot) là hoa. 옷 (ot) là quần áo; 낮 (nat) là ban ngày.',
      }),
      choice({
        key: `${seven}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 밖 / 낮 / 부엌.',
        options: [vi('nhà bếp / bên ngoài / ban ngày'), vi('ban ngày / nhà bếp / bên ngoài'), vi('bên ngoài / ban ngày / nhà bếp')], correctIndex: 2,
        vocabIds: ids('bak', 'nat', 'bueok'),
        explanation: '밖 là bên ngoài, 낮 là ban ngày, 부엌 là nhà bếp.',
      }),
      choice({
        key: `${seven}-listen-clothes`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['오', '온', '옷'], correctIndex: 2, vocabIds: ids('ot'),
        listen: { speak: '옷', fallback: 'Chọn khối đọc là `ot`.' },
        explanation: 'Khối là 옷 (ot): kết thúc bằng âm chặn t. 오 (o) không có patchim; 온 (on) kết thúc bằng n.',
      }),
      typed({
        key: `${seven}-type-outside`, prompt: 'Gõ từ “bên ngoài” bằng Hangul.',
        answers: ['밖'], mode: 'hangul', vocabIds: ids('bak'),
        explanation: '밖 (bak) là bên ngoài: ㅂ + ㅏ rồi ㄲ ở dưới cùng, đọc như ㄱ cuối.',
      }),
      typed({
        key: `${seven}-type-kitchen`, prompt: 'Gõ từ “nhà bếp” bằng Hangul.',
        answers: ['부엌'], mode: 'hangul', vocabIds: ids('bueok'),
        explanation: '부엌 (bueok) là nhà bếp: 부 rồi 엌 (ㅇ + ㅓ và ㅋ ở dưới cùng, đọc như ㄱ cuối).',
      }),
      typed({
        key: `${seven}-type-front`, prompt: 'Gõ từ “phía trước” bằng Hangul.',
        answers: ['앞'], mode: 'hangul', vocabIds: ids('ap'),
        explanation: '앞 (ap) là phía trước: ㅇ + ㅏ rồi ㅍ ở dưới cùng, đọc như ㅂ cuối.',
      }),
      choice({
        key: `${seven}-review-water`, prompt: 'Ôn bài trước: chọn từ có nghĩa “nước”.',
        options: ['물', '말', '발'], correctIndex: 0, vocabIds: ids('mul', 'mal', 'bal'),
        explanation: '물 (mul) là nước. 말 là ngựa hoặc lời nói; 발 là bàn chân.',
      }),
      typed({
        key: `${seven}-review-type-why`, prompt: 'Ôn ngày 7: gõ từ “tại sao” bằng Hangul.',
        answers: ['왜'], mode: 'hangul', vocabIds: ids('wae'),
        explanation: '왜 (wae) là tại sao: ㅇ im lặng và ㅙ (ㅗ + ㅐ).',
      }),
    ], ...meta({ declaration: 'lessons', item: seven }),
  },
  // ======================================================================================== D11 · 1
  {
    id: `ko:lesson:${batchimWords}`, stageId: STAGE, unitId: UNIT, order: 5, skill: 'ko:hangul',
    titles: { vi: 'Đọc từ có patchim', en: 'Reading words with final consonants' },
    vocabIds: introducedBy(UNIT, batchimWords), reviewVocabIds: ids('mwo', 'wae', 'sagwa', 'uija'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay không có chữ mới, bạn chỉ luyện đọc khối ba tầng. Công thức gồm ba bước. Một, tìm nguyên âm. Hai, nhìn phụ âm đầu. Ba, nhìn xuống dưới cùng tìm patchim và đọc nó như một trong bảy âm.'),
          say('Cùng một khối gốc có thể đổi nghĩa chỉ bằng patchim. Nghe bốn từ chỉ khác chữ cuối: đêm, cơm, phòng, bàn chân.'),
          hangul('밤, 밥, 방, 발'),
          say('Hãy nghe thật kỹ cuối khối. Giờ đọc lại sáu từ cũ. Núi và nước.'),
          hangul('산, 물'),
          say('Sách, nhà.'),
          hangul('책, 집'),
          say('Quần áo, dạng viết rồi dạng đọc.'),
          hangul('옷, 옫'),
          say('Vì nghe cuối khối không phân biệt được nhiều chữ, hãy nhớ chính tả của từng từ qua mặt chữ.'),
          say('Giờ bạn bấm Nghe từng ví dụ, đọc to không nhìn phiên âm, rồi làm bài nghe.'),
        ],
      }),
      objective({ text: 'Đọc nhanh các từ có patchim đã học, phân biệt khi nghe và khi đọc các patchim ㅁ ㅂ ㅇ ㄹ ở cùng một khối gốc, và gõ lại chính xác từng từ.' }),
      explain({
        text: 'Hôm nay không có chữ mới. Bạn luyện đọc khối ba tầng bằng một công thức: tìm nguyên âm, rồi phụ âm đầu, rồi nhìn xuống dưới cùng để tìm patchim và đọc patchim như một trong bảy âm. ' +
          'Cùng một khối gốc có thể đổi nghĩa chỉ bằng patchim: 밤 (đêm), 밥 (cơm), 방 (phòng), 발 (bàn chân) chỉ khác chữ cuối. ' +
          'Vì nghe cuối khối không phân biệt được ㅅ ㅈ ㅊ ㅌ hay ㄱ ㅋ ㄲ, hãy nhớ chính tả của từng từ qua mặt chữ.',
      }),
      example({ text: '밤 밥 방', translation: 'Cùng khối gốc 바, ba patchim ㅁ, ㅂ, ㅇ.', transcription: '[밤 밥 방] bam bap bang' }),
      example({ text: '산 / 물', translation: 'núi / nước', transcription: '[산 물] san mul' }),
      example({ text: '책 / 집 / 옷', translation: 'sách / nhà / quần áo', transcription: '[책 집 옫] chaek jip ot' }),
      example({ text: '꽃 / 부엌 / 앞 / 밖', translation: 'hoa / nhà bếp / phía trước / bên ngoài', transcription: '[꼳 부억 압 박] kkot bueok ap bak' }),
      example({ text: '발 / 말 / 낮', translation: 'bàn chân / ngựa / ban ngày', transcription: '[발 말 낟] bal mal nat' }),
      mistake({
        wrong: '집 → [지]', right: '집 → [집]',
        text: 'Đừng bỏ patchim khi đọc nhanh: 집 kết thúc bằng ㅂ, môi khép lại ở cuối. Bỏ patchim thì thành khối 지, một khối khác.',
      }),
      tip({
        variant: 'pattern',
        text: 'Công thức đọc khối ba tầng: (1) nguyên âm; (2) phụ âm đầu ở trên hoặc bên trái; (3) patchim ở dưới cùng, đọc thành một trong bảy âm ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ. ' +
          'Một công thức cho mọi khối, nên bạn không cần học thuộc từng khối.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che nghĩa tiếng Việt, đọc to từng từ và nói nghĩa trước khi kiểm tra, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${batchimWords}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 책 / 밥 / 옷.',
        options: [vi('cơm / quần áo / sách'), vi('quần áo / sách / cơm'), vi('sách / cơm / quần áo')], correctIndex: 2,
        vocabIds: ids('chaek', 'bap', 'ot'),
        explanation: '책 là sách, 밥 là cơm, 옷 là quần áo.',
      }),
      choice({
        key: `${batchimWords}-sequence-bam-bap-bang`, prompt: 'Chọn dãy khối đọc lần lượt là `bam`, `bap`, `bang`.',
        options: ['밤 밥 방', '밥 방 밤', '방 밤 밥'], correctIndex: 0, vocabIds: ids('bam', 'bap', 'bang'),
        explanation: '밤 (bam) có ㅁ, 밥 (bap) có ㅂ, 방 (bang) có ㅇ: 밤 밥 방. Hai dãy kia đổi thứ tự patchim.',
      }),
      choice({
        key: `${batchimWords}-listen-foot`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn từ bạn nghe thấy.',
        options: ['밤', '발', '방'], correctIndex: 1, vocabIds: ids('bam', 'bal', 'bang'),
        listen: { speak: '발', fallback: 'Chọn từ đọc là `bal`.' },
        explanation: 'Từ là 발 (bal): kết thúc bằng l, lưỡi chạm lợi. 밤 (bam) kết thúc bằng m và 방 (bang) kết thúc bằng ng.',
      }),
      choice({
        key: `${batchimWords}-meaning-rice`, prompt: 'Chọn từ có nghĩa “cơm”.',
        options: ['밤', '방', '밥'], correctIndex: 2, vocabIds: ids('bam', 'bang', 'bap'),
        explanation: '밥 (bap) là cơm. 밤 (bam) là đêm; 방 (bang) là phòng.',
      }),
      typed({
        key: `${batchimWords}-type-book-water`, prompt: 'Gõ hai từ theo thứ tự: “sách” rồi “nước”.',
        answers: ['책 물'], mode: 'hangul', vocabIds: ids('chaek', 'mul'),
        explanation: '책 (sách) rồi 물 (nước).',
      }),
      typed({
        key: `${batchimWords}-type-night-house-foot`, prompt: 'Gõ ba từ theo thứ tự: “đêm”, “nhà”, “bàn chân”.',
        answers: ['밤 집 발'], mode: 'hangul', vocabIds: ids('bam', 'jip', 'bal'),
        explanation: '밤 (đêm), 집 (nhà), 발 (bàn chân).',
      }),
      typed({
        key: `${batchimWords}-listen-water`, prompt: LISTEN_WORD.replace('chọn từ', 'gõ từ').replace('nghe thấy.', 'nghe thấy bằng Hangul.'),
        answers: ['물'], mode: 'hangul', vocabIds: ids('mul'),
        listen: { speak: '물', fallback: 'Gõ Hangul cho từ đọc là `mul`.' },
        explanation: '물 (mul) là nước: ㅁ + ㅜ rồi ㄹ ở dưới cùng.',
      }),
      typed({
        key: `${batchimWords}-letter-final-jip`, prompt: 'Patchim của khối 집 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅂ'], mode: 'jamo', vocabIds: ids('jip'),
        explanation: '집 có ㅂ ở dưới cùng. Trên bàn phím 2-Set, ㅂ là phím Q.',
      }),
      choice({
        key: `${batchimWords}-review-what`, prompt: 'Ôn ngày 7: chọn từ có nghĩa “cái gì”.',
        options: ['뭐', '왜', '사과'], correctIndex: 0, vocabIds: ids('mwo', 'wae', 'sagwa'),
        explanation: '뭐 (mwo) là cái gì. 왜 là tại sao; 사과 là táo.',
      }),
      typed({
        key: `${batchimWords}-review-type-chair`, prompt: 'Ôn ngày 8: gõ từ “ghế” bằng Hangul.',
        answers: ['의자'], mode: 'hangul', vocabIds: ids('uija'),
        explanation: '의자 (uija) là ghế: 의 (ㅇ + ㅢ) rồi 자 (ㅈ + ㅏ).',
      }),
    ], ...meta({ declaration: 'lessons', item: batchimWords }),
  },
  // ======================================================================================== D11 · 2
  {
    id: `ko:lesson:${double}`, stageId: STAGE, unitId: UNIT, order: 6, skill: 'ko:hangul',
    titles: { vi: 'Nhận ra patchim kép', en: 'Recognising double final consonants' },
    vocabIds: introducedBy(UNIT, double), reviewVocabIds: ids('mul', 'mal', 'bal', 'kkot'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Đôi khi dưới cùng của khối có hai chữ, gọi là patchim kép. Bài này chỉ yêu cầu bạn nhận ra, không cần đoán quy luật. Mẹo nhớ: mỗi khối chỉ có một âm cuối, nên chỉ một trong hai chữ được đọc, chữ kia bỏ đi.'),
          say('Bốn khối cần nhớ. Với từng khối, bạn nghe dạng viết rồi dạng đọc. Khối thứ nhất đọc như chữ môi cuối.'),
          hangul('없, 업'),
          say('Khối thứ hai đọc như chữ gốc lưỡi cuối.'),
          hangul('읽, 익'),
          say('Khối thứ ba đọc như chữ n cuối.'),
          hangul('앉, 안'),
          say('Khối thứ tư cũng đọc như n cuối.'),
          hangul('많, 만'),
          say('Hai khối có hai chữ và một chữ nhưng cùng cách đọc.'),
          hangul('안, 앉'),
          say('Giờ hai từ mới, ở dạng từ điển. Từ thứ nhất nghĩa là không có.'),
          hangul('없다, 없다'),
          say('Từ thứ hai nghĩa là nhiều.'),
          hangul('많다, 많다'),
          say('Giờ bạn bấm Nghe từng ví dụ và gắn mỗi khối với từ của nó.'),
        ],
      }),
      objective({ text: 'Nhận ra patchim kép (hai chữ dưới cùng một khối) qua 없다, 읽다, 앉다, 많다; biết chỉ một chữ được đọc; ghép nghĩa và gõ hai từ 없다, 많다.' }),
      explain({
        text: 'Đôi khi dưới cùng của khối có hai chữ, gọi là patchim kép: 없 có ㅂ và ㅅ, 읽 có ㄹ và ㄱ, 앉 có ㄴ và ㅈ, 많 có ㄴ và ㅎ. ' +
          'Bài này chỉ yêu cầu nhận ra chữ, không cần đoán quy luật: ở cuối khối vẫn chỉ có một âm cuối, nên chỉ một trong hai chữ được đọc. ' +
          'Với bốn khối này: 없 đọc như ㅂ ([업]), 읽 đọc như ㄱ ([익]), 앉 đọc như ㄴ ([안]), 많 đọc như ㄴ ([만]). ' +
          'Hai từ mới ở dạng từ điển (chưa chia): 없다 (eopda) không có, 많다 (manta) nhiều. ' +
          'Cách đọc đầy đủ của chúng là [업따] và [만타], có thêm biến âm sẽ học sau; bây giờ bạn chỉ cần nhận ra chữ và nghĩa. ' +
          'Hai từ 읽다 (đọc) và 앉다 (ngồi) cũng chỉ để nhận ra chữ, bạn chưa cần gõ.',
      }),
      example({
        text: '없다 / 많다', translation: 'không có / nhiều', transcription: '[업따 만타] eopda manta', vocabIds: ids('eopda', 'manta'),
      }),
      example({ text: '읽다 / 앉다', translation: 'đọc / ngồi: hai từ có patchim kép; chỉ cần nhận ra chữ.', transcription: '[익따 안따] ikda anda' }),
      example({ text: '없 앉 읽 많', translation: 'Bốn khối có patchim kép: chỉ một trong hai chữ dưới cùng được đọc.', transcription: '[업 안 익 만] eop an ik man' }),
      example({ text: '안 / 앉', translation: 'Hai khối cùng đọc là an: 안 có một chữ, 앉 có hai chữ dưới cùng.', transcription: '[안 안] an an' }),
      mistake({
        wrong: '없 → eopseu', right: '없 → eop',
        text: 'Hai chữ dưới cùng nhưng chỉ một âm cuối: 없 chỉ đọc ㅂ ở cuối, không đọc thêm ㅅ và không thêm nguyên âm.',
      }),
      tip({
        variant: 'pattern',
        text: 'Mỗi khối chỉ có một âm cuối, kể cả khi có hai chữ ở dưới: khối có patchim kép đọc một chữ và bỏ chữ còn lại. ' +
          'Hãy nhớ bốn khối bằng cách gắn với từ: 없 [업], 읽 [익], 앉 [안], 많 [만].',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che cách đọc, nhìn từng khối có patchim kép và tự nói âm cuối trước khi kiểm tra.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${double}-meaning-none`, prompt: 'Chọn từ có nghĩa “không có”.',
        options: ['많다', '없다', '읽다'], correctIndex: 1, vocabIds: ids('manta', 'eopda'),
        explanation: '없다 (eopda) là không có. 많다 (manta) là nhiều; 읽다 là đọc.',
      }),
      choice({
        key: `${double}-which-double`, prompt: 'Khối nào có patchim kép?',
        options: ['안', '앉', '알'], correctIndex: 1,
        explanation: '앉 có hai chữ ở dưới cùng (ㄴ và ㅈ). 안 chỉ có ㄴ và 알 chỉ có ㄹ.',
      }),
      choice({
        key: `${double}-meaning-many`, prompt: 'Chọn từ có nghĩa “nhiều”.',
        options: ['없다', '앉다', '많다'], correctIndex: 2, vocabIds: ids('eopda', 'manta'),
        explanation: '많다 (manta) là nhiều. 없다 là không có; 앉다 là ngồi.',
      }),
      choice({
        key: `${double}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 없다 / 많다 / 읽다.',
        options: [vi('không có / nhiều / đọc'), vi('nhiều / đọc / không có'), vi('đọc / không có / nhiều')], correctIndex: 0,
        vocabIds: ids('eopda', 'manta'),
        explanation: '없다 là không có, 많다 là nhiều, 읽다 là đọc.',
      }),
      typed({
        key: `${double}-type-none`, prompt: 'Gõ từ “không có” (dạng từ điển) bằng Hangul.',
        answers: ['없다'], mode: 'hangul', vocabIds: ids('eopda'),
        explanation: '없다 (eopda) là không có: 없 có ㅂ và ㅅ ở dưới cùng, rồi 다.',
      }),
      typed({
        key: `${double}-type-many`, prompt: 'Gõ từ “nhiều” (dạng từ điển) bằng Hangul.',
        answers: ['많다'], mode: 'hangul', vocabIds: ids('manta'),
        explanation: '많다 (manta) là nhiều: 많 có ㄴ và ㅎ ở dưới cùng, rồi 다.',
      }),
      typed({
        key: `${double}-letter-first-of-eop`, prompt: 'Chữ bên trái trong patchim kép của khối 없 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅂ'], mode: 'jamo',
        explanation: '없 có ㅂ và ㅅ ở dưới cùng; chữ bên trái là ㅂ, và ㅂ cũng là âm được đọc ở cuối khối.',
      }),
      choice({
        key: `${double}-man-final`, prompt: 'Khối 많 (trong 많다) đọc patchim thành âm nào?',
        options: ['[말]', '[맏]', '[만]'], correctIndex: 2, vocabIds: ids('manta'),
        explanation: '많 có ㄴ và ㅎ ở dưới cùng, chỉ đọc như ㄴ: [만]. [말] là khối có ㄹ và [맏] là khối có ㄷ.',
      }),
      choice({
        key: `${double}-review-water`, prompt: 'Ôn ngày 10: chọn từ có nghĩa “nước”.',
        options: ['물', '말', '발'], correctIndex: 0, vocabIds: ids('mul', 'mal', 'bal'),
        explanation: '물 (mul) là nước. 말 là ngựa hoặc lời nói; 발 là bàn chân.',
      }),
      typed({
        key: `${double}-review-type-flower`, prompt: 'Ôn ngày 10: gõ từ “hoa” bằng Hangul.',
        answers: ['꽃'], mode: 'hangul', vocabIds: ids('kkot'),
        explanation: '꽃 (kkot) là hoa: ㄲ + ㅗ rồi ㅊ ở dưới cùng, đọc như ㄷ cuối.',
      }),
    ], ...meta({ declaration: 'lessons', item: double }),
  },
];

/** Explicit unit schedule: D9, D10 and D11, two main lessons each; D11 closes with the unit checkpoint. */
export const schedule: readonly ScheduleRow[] = [
  { day: 9, mainLessons: [intro, stops], sideQuests: [],
    test: { slug: 'h4-day9', kind: 'daily', reviewVocabIds: ids('hoesa', 'dwaeji', 'gwi', 'gawi', 'gae', 'mwo', 'sagwa'), warmUp: false } },
  { day: 10, mainLessons: [lLesson, seven], sideQuests: [],
    test: { slug: 'h4-day10', kind: 'daily', reviewVocabIds: ids('jip', 'chaek', 'bang', 'bam', 'san', 'dwaeji', 'uisa', 'uija'), warmUp: false } },
  { day: 11, mainLessons: [batchimWords, double], sideQuests: [],
    test: { slug: 'h4-day11', kind: 'unit', warmUp: false,
      reviewVocabIds: ids('san', 'bang', 'bam', 'chaek', 'bap', 'jip', 'bal', 'mul', 'mal', 'kkot', 'ot', 'bak', 'ap', 'nat', 'bueok', 'uisa', 'gawi', 'gwi', 'wi', 'gwaja', 'sagwa', 'sigye', 'segye') } },
];
assertSchedule(schedule, 9);

/** All 40 letters are taught by H3; what H4 teaches step by step is the final consonant. */
const ALL = 'ㅇㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠㄴㅁㄹㄱㄷㅂㅅㅈㅎㅋㅌㅍㅊㄲㄸㅃㅆㅉㅐㅔㅒㅖㅘㅝㅙㅞㅚㅟㅢ';
const FINALS_INTRO = 'ㄴㅁㅇ';
const FINALS_STOPS = `${FINALS_INTRO}ㄱㄷㅂ`;
const FINALS_L = `${FINALS_STOPS}ㄹ`;
const FINALS_SEVEN = `${FINALS_L}ㄲㅋㅅㅆㅈㅊㅌㅍㅎ`;
const FINALS_DOUBLE = `${FINALS_SEVEN}ㄳㄵㄶㄺㅄ`;

/** Final consonants taught up to the end of each lesson (cumulative). Texts of a lesson may only end blocks with these. */
export const taughtFinalsAfter: Readonly<Record<string, string>> = {
  [intro]: FINALS_INTRO, [stops]: FINALS_STOPS, [lLesson]: FINALS_L, [seven]: FINALS_SEVEN,
  [batchimWords]: FINALS_SEVEN, [double]: FINALS_DOUBLE,
};

const slugOfQuestion = (question: Question): string | undefined => {
  const practice = Object.keys(taughtFinalsAfter).find((slug) => question.id.startsWith(`ko:question:${slug}-`));
  if (practice !== undefined) return practice;
  const row = schedule.find(({ test }) => question.id.startsWith(`ko:assessment:${test.slug}-`));
  return row === undefined ? undefined : row.mainLessons[row.mainLessons.length - 1];
};

/** Taught final consonants for a question of this unit (by lesson for practice, by the day's last lesson for a test). */
export function taughtFinalsFor(question: Question): string | undefined {
  const slug = slugOfQuestion(question);
  return slug === undefined ? undefined : taughtFinalsAfter[slug];
}

/**
 * Taught letters for the RR check (`untaughtRomanization`): every letter, plus the finals as `_x` so that an RR coda
 * such as the `k` of `chaek` is checked against the finals taught so far (RR k, t, p, l, m, n, ng = ㄱ ㄷ ㅂ ㄹ ㅁ ㄴ ㅇ).
 */
export function taughtJamoFor(question: Question): string | undefined {
  const finals = taughtFinalsFor(question);
  return finals === undefined ? undefined : `${ALL}${[...finals].map((letter) => `_${letter}`).join('')}`;
}

function daily({ question, day, category }: { question: Question; day: number; category: QuestionCategory }): Question {
  return placeAssessment({ question, row: schedule.find((row) => row.day === day)!, category, unitId: UNIT, meta });
}

// New directions and answers: no test answer or prompt repeats a practice question of the unit.
export const assessments: readonly Question[] = [
  // ---------------------------------------------------------------- Day 9 (4 / 3 / 3 review of days 7-8)
  daily({ day: 9, category: 'lesson-a', question: choice({
    key: 'h4-day9-a-meaning-room', prompt: 'Ngày 9: 방 có nghĩa là gì?',
    options: [vi('Núi'), vi('Phòng'), vi('Đêm')], correctIndex: 1, vocabIds: ids('bang', 'san', 'bam'),
    explanation: '방 (bang) là phòng. 산 là núi; 밤 là đêm.' }) }),
  daily({ day: 9, category: 'lesson-a', question: choice({
    key: 'h4-day9-a-block-with-m', prompt: 'Ngày 9: khối nào có patchim ㅁ?',
    options: ['감', '가', '간'], correctIndex: 0,
    explanation: '감 có ㅁ ở dưới cùng, đọc là gam. 가 không có patchim; 간 có ㄴ.' }) }),
  daily({ day: 9, category: 'lesson-a', question: typed({
    key: 'h4-day9-a-type-mountain-room', prompt: 'Ngày 9: gõ hai từ theo thứ tự: “núi” rồi “phòng”.',
    answers: ['산 방'], mode: 'hangul', vocabIds: ids('san', 'bang'),
    explanation: '산 (núi) rồi 방 (phòng).' }) }),
  daily({ day: 9, category: 'lesson-a', question: typed({
    key: 'h4-day9-a-type-gang', prompt: 'Ngày 9: gõ khối Hangul đọc là `gang`.',
    answers: ['강'], mode: 'hangul',
    explanation: '강 đọc là gang: ㄱ + ㅏ rồi ㅇ ở dưới cùng, đọc là ng.' }) }),
  daily({ day: 9, category: 'lesson-b', question: choice({
    key: 'h4-day9-b-meaning-book', prompt: 'Ngày 9: 책 có nghĩa là gì?',
    options: [vi('Nhà'), vi('Cơm'), vi('Sách')], correctIndex: 2, vocabIds: ids('chaek', 'jip', 'bap'),
    explanation: '책 (chaek) là sách. 집 là nhà; 밥 là cơm.' }) }),
  daily({ day: 9, category: 'lesson-b', question: choice({
    key: 'h4-day9-b-listen-gak', prompt: 'Ngày 9: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['가', '각', '간'], correctIndex: 1,
    listen: { speak: '각', fallback: 'Chọn khối đọc là `gak`.' },
    explanation: 'Khối là 각 (gak): kết thúc bằng âm chặn ㄱ. 가 (ga) không có patchim; 간 (gan) kết thúc bằng n.' }) }),
  daily({ day: 9, category: 'lesson-b', question: typed({
    key: 'h4-day9-b-type-book-rice', prompt: 'Ngày 9: gõ hai từ theo thứ tự: “sách” rồi “cơm”.',
    answers: ['책 밥'], mode: 'hangul', vocabIds: ids('chaek', 'bap'),
    explanation: '책 (sách) rồi 밥 (cơm).' }) }),
  daily({ day: 9, category: 'review', question: choice({
    key: 'h4-day9-review-company', prompt: 'Ôn ngày 8: 회사 có nghĩa là gì?',
    options: [vi('Lợn, heo'), vi('Tai'), vi('Công ty')], correctIndex: 2, vocabIds: ids('hoesa', 'dwaeji', 'gwi'),
    explanation: '회사 (hoesa) là công ty. 돼지 là lợn; 귀 là tai.' }) }),
  daily({ day: 9, category: 'review', question: typed({
    key: 'h4-day9-review-type-ear-scissors', prompt: 'Ôn ngày 8: gõ hai từ theo thứ tự: “tai” rồi “cái kéo”.',
    answers: ['귀 가위'], mode: 'hangul', vocabIds: ids('gwi', 'gawi'),
    explanation: '귀 (tai) rồi 가위 (cái kéo).' }) }),
  daily({ day: 9, category: 'review', question: choice({
    key: 'h4-day9-review-match-dog-what-apple', prompt: 'Ôn ngày 7: chọn dòng ghép đúng nghĩa: 개 / 뭐 / 사과.',
    options: [vi('chó / cái gì / táo'), vi('cái gì / táo / chó'), vi('táo / chó / cái gì')], correctIndex: 0,
    vocabIds: ids('gae', 'mwo', 'sagwa'),
    explanation: '개 là chó, 뭐 là cái gì, 사과 là táo.' }) }),
  // ---------------------------------------------------------------- Day 10 (4 / 3 / 3 review of days 8-9)
  daily({ day: 10, category: 'lesson-a', question: choice({
    key: 'h4-day10-a-meaning-water', prompt: 'Ngày 10: 물 có nghĩa là gì?',
    options: [vi('Nước'), vi('Bàn chân'), vi('Ngựa')], correctIndex: 0, vocabIds: ids('mul', 'bal', 'mal'),
    explanation: '물 (mul) là nước. 발 là bàn chân; 말 là ngựa hoặc lời nói.' }) }),
  daily({ day: 10, category: 'lesson-a', question: choice({
    key: 'h4-day10-a-block-with-l', prompt: 'Ngày 10: khối nào có patchim ㄹ?',
    options: ['다', '달', '단'], correctIndex: 1,
    explanation: '달 có ㄹ ở dưới cùng, đọc là dal với lưỡi giữ ở lợi. 다 không có patchim; 단 có ㄴ.' }) }),
  daily({ day: 10, category: 'lesson-a', question: typed({
    key: 'h4-day10-a-type-water-horse', prompt: 'Ngày 10: gõ hai từ theo thứ tự: “nước” rồi “ngựa”.',
    answers: ['물 말'], mode: 'hangul', vocabIds: ids('mul', 'mal'),
    explanation: '물 (nước) rồi 말 (ngựa).' }) }),
  daily({ day: 10, category: 'lesson-a', question: typed({
    key: 'h4-day10-a-type-sal', prompt: 'Ngày 10: gõ khối Hangul đọc là `sal`.',
    answers: ['살'], mode: 'hangul',
    explanation: '살 đọc là sal: ㅅ + ㅏ rồi ㄹ ở dưới cùng, lưỡi giữ ở lợi.' }) }),
  daily({ day: 10, category: 'lesson-b', question: choice({
    key: 'h4-day10-b-meaning-flower', prompt: 'Ngày 10: 꽃 có nghĩa là gì?',
    options: [vi('Quần áo'), vi('Ban ngày'), vi('Hoa')], correctIndex: 2, vocabIds: ids('kkot', 'ot', 'nat'),
    explanation: '꽃 (kkot) là hoa. 옷 là quần áo; 낮 là ban ngày.' }) }),
  daily({ day: 10, category: 'lesson-b', question: choice({
    key: 'h4-day10-b-listen-day', prompt: 'Ngày 10: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['나', '낮', '난'], correctIndex: 1, vocabIds: ids('nat'),
    listen: { speak: '낮', fallback: 'Chọn khối đọc là `nat`.' },
    explanation: 'Khối là 낮 (nat): kết thúc bằng âm chặn t. 나 (na) không có patchim; 난 (nan) kết thúc bằng n.' }) }),
  daily({ day: 10, category: 'lesson-b', question: typed({
    key: 'h4-day10-b-type-clothes-day', prompt: 'Ngày 10: gõ hai từ theo thứ tự: “quần áo” rồi “ban ngày”.',
    answers: ['옷 낮'], mode: 'hangul', vocabIds: ids('ot', 'nat'),
    explanation: '옷 (quần áo) rồi 낮 (ban ngày).' }) }),
  daily({ day: 10, category: 'review', question: choice({
    key: 'h4-day10-review-house', prompt: 'Ôn ngày 9: 집 có nghĩa là gì?',
    options: [vi('Nhà'), vi('Sách'), vi('Phòng')], correctIndex: 0, vocabIds: ids('jip', 'chaek', 'bang'),
    explanation: '집 (jip) là nhà. 책 là sách; 방 là phòng.' }) }),
  daily({ day: 10, category: 'review', question: typed({
    key: 'h4-day10-review-type-night-mountain', prompt: 'Ôn ngày 9: gõ hai từ theo thứ tự: “đêm” rồi “núi”.',
    answers: ['밤 산'], mode: 'hangul', vocabIds: ids('bam', 'san'),
    explanation: '밤 (đêm) rồi 산 (núi).' }) }),
  daily({ day: 10, category: 'review', question: choice({
    key: 'h4-day10-review-pig', prompt: 'Ôn ngày 8: 돼지 có nghĩa là gì?',
    options: [vi('Bác sĩ'), vi('Ghế'), vi('Lợn, heo')], correctIndex: 2, vocabIds: ids('dwaeji', 'uisa', 'uija'),
    explanation: '돼지 (dwaeji) là lợn, heo. 의사 là bác sĩ; 의자 là ghế.' }) }),
  // ---------------------------------------------------------------- Day 11 checkpoint (4 / 4 / 12: D9 3, D10 5, H3 4)
  daily({ day: 11, category: 'lesson-a', question: choice({
    key: 'h4-day11-a-meaning-mountain', prompt: 'Ngày 11: 산 có nghĩa là gì?',
    options: [vi('Phòng'), vi('Núi'), vi('Đêm')], correctIndex: 1, vocabIds: ids('san', 'bang', 'bam'),
    explanation: '산 (san) là núi. 방 là phòng; 밤 là đêm.' }) }),
  daily({ day: 11, category: 'lesson-a', question: choice({
    key: 'h4-day11-a-sequence-san-bang-bam', prompt: 'Ngày 11: chọn dãy khối đọc lần lượt là `san`, `bang`, `bam`.',
    options: ['방 산 밤', '산 방 밤', '밤 방 산'], correctIndex: 1, vocabIds: ids('san', 'bang', 'bam'),
    explanation: '산 (san) có ㄴ, 방 (bang) có ㅇ, 밤 (bam) có ㅁ: 산 방 밤. Hai dãy kia đổi thứ tự.' }) }),
  daily({ day: 11, category: 'lesson-a', question: typed({
    key: 'h4-day11-a-type-mountain-room-book', prompt: 'Ngày 11: gõ ba từ theo thứ tự: “núi”, “phòng”, “sách”.',
    answers: ['산 방 책'], mode: 'hangul', vocabIds: ids('san', 'bang', 'chaek'),
    explanation: '산 (núi), 방 (phòng), 책 (sách).' }) }),
  daily({ day: 11, category: 'lesson-a', question: typed({
    key: 'h4-day11-a-letter-final-bam', prompt: 'Ngày 11: patchim của khối 밤 là chữ nào? Gõ đúng một chữ cái.',
    answers: ['ㅁ'], mode: 'jamo', vocabIds: ids('bam'),
    explanation: '밤 có ㅁ ở dưới cùng, đọc là m với hai môi khép. Trên bàn phím 2-Set, ㅁ là phím A.' }) }),
  daily({ day: 11, category: 'lesson-b', question: choice({
    key: 'h4-day11-b-meaning-many', prompt: 'Ngày 11: 많다 có nghĩa là gì?',
    options: [vi('Không có'), vi('Đọc'), vi('Nhiều')], correctIndex: 2, vocabIds: ids('manta', 'eopda'),
    explanation: '많다 (manta) là nhiều. 없다 là không có; 읽다 là đọc.' }) }),
  daily({ day: 11, category: 'lesson-b', question: choice({
    key: 'h4-day11-b-which-double', prompt: 'Ngày 11: khối nào có patchim kép?',
    options: ['일', '읽', '익'], correctIndex: 1,
    explanation: '읽 có hai chữ ở dưới cùng (ㄹ và ㄱ). 일 chỉ có ㄹ và 익 chỉ có ㄱ.' }) }),
  daily({ day: 11, category: 'lesson-b', question: typed({
    key: 'h4-day11-b-type-many-none', prompt: 'Ngày 11: gõ hai từ (dạng từ điển) theo thứ tự: “nhiều” rồi “không có”.',
    answers: ['많다 없다'], mode: 'hangul', vocabIds: ids('manta', 'eopda'),
    explanation: '많다 (nhiều) rồi 없다 (không có).' }) }),
  daily({ day: 11, category: 'lesson-b', question: choice({
    key: 'h4-day11-b-ik-final', prompt: 'Ngày 11: khối 읽 (trong 읽다) đọc patchim thành âm nào?',
    options: ['[일]', '[익]', '[읻]'], correctIndex: 1,
    explanation: '읽 có ㄹ và ㄱ ở dưới cùng, chỉ đọc như ㄱ: [익]. [일] là khối có ㄹ và [읻] là khối có ㄷ.' }) }),
  daily({ day: 11, category: 'review', question: choice({
    key: 'h4-day11-review-meaning-rice', prompt: 'Ôn ngày 9: 밥 có nghĩa là gì?',
    options: [vi('Nhà'), vi('Sách'), vi('Cơm')], correctIndex: 2, vocabIds: ids('bap', 'jip', 'chaek'),
    explanation: '밥 (bap) là cơm. 집 là nhà; 책 là sách.' }) }),
  daily({ day: 11, category: 'review', question: typed({
    key: 'h4-day11-review-type-rice-house', prompt: 'Ôn ngày 9: gõ hai từ theo thứ tự: “cơm” rồi “nhà”.',
    answers: ['밥 집'], mode: 'hangul', vocabIds: ids('bap', 'jip'),
    explanation: '밥 (cơm) rồi 집 (nhà).' }) }),
  daily({ day: 11, category: 'review', question: choice({
    key: 'h4-day11-review-block-gom', prompt: 'Ôn ngày 9: chọn khối đọc là `gom`.',
    options: ['곤', '곰', '공'], correctIndex: 1,
    explanation: '곰 đọc là gom: ㄱ + ㅗ rồi ㅁ ở dưới cùng. 곤 (gon) có ㄴ và 공 (gong) có ㅇ.' }) }),
  daily({ day: 11, category: 'review', question: choice({
    key: 'h4-day11-review-meaning-foot', prompt: 'Ôn ngày 10: 발 có nghĩa là gì?',
    options: [vi('Bàn chân'), vi('Nước'), vi('Ngựa')], correctIndex: 0, vocabIds: ids('bal', 'mul', 'mal'),
    explanation: '발 (bal) là bàn chân. 물 là nước; 말 là ngựa hoặc lời nói.' }) }),
  daily({ day: 11, category: 'review', question: typed({
    key: 'h4-day11-review-type-flower-clothes', prompt: 'Ôn ngày 10: gõ hai từ theo thứ tự: “hoa” rồi “quần áo”.',
    answers: ['꽃 옷'], mode: 'hangul', vocabIds: ids('kkot', 'ot'),
    explanation: '꽃 (hoa) rồi 옷 (quần áo).' }) }),
  daily({ day: 11, category: 'review', question: choice({
    key: 'h4-day11-review-meaning-kitchen', prompt: 'Ôn ngày 10: 부엌 có nghĩa là gì?',
    options: [vi('Bên ngoài'), vi('Nhà bếp'), vi('Phía trước')], correctIndex: 1, vocabIds: ids('bueok', 'bak', 'ap'),
    explanation: '부엌 (bueok) là nhà bếp. 밖 là bên ngoài; 앞 là phía trước.' }) }),
  daily({ day: 11, category: 'review', question: typed({
    key: 'h4-day11-review-type-outside-front', prompt: 'Ôn ngày 10: gõ hai từ theo thứ tự: “bên ngoài” rồi “phía trước”.',
    answers: ['밖 앞'], mode: 'hangul', vocabIds: ids('bak', 'ap'),
    explanation: '밖 (bên ngoài) rồi 앞 (phía trước).' }) }),
  daily({ day: 11, category: 'review', question: choice({
    key: 'h4-day11-review-listen-day', prompt: 'Ôn ngày 10: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['낮', '남', '날'], correctIndex: 0, vocabIds: ids('nat'),
    listen: { speak: '낮', fallback: 'Chọn khối đọc là `nat`.' },
    explanation: 'Khối là 낮 (nat): kết thúc bằng âm chặn t. 남 (nam) kết thúc bằng m và 날 (nal) kết thúc bằng l.' }) }),
  daily({ day: 11, category: 'review', question: choice({
    key: 'h4-day11-review-match-doctor-scissors-ear', prompt: 'Ôn ngày 8: chọn dòng ghép đúng nghĩa: 의사 / 가위 / 귀.',
    options: [vi('bác sĩ / cái kéo / tai'), vi('cái kéo / tai / bác sĩ'), vi('tai / bác sĩ / cái kéo')], correctIndex: 0,
    vocabIds: ids('uisa', 'gawi', 'gwi'),
    explanation: '의사 là bác sĩ, 가위 là cái kéo, 귀 là tai.' }) }),
  daily({ day: 11, category: 'review', question: typed({
    key: 'h4-day11-review-type-above', prompt: 'Ôn ngày 8: gõ từ “phía trên” bằng Hangul.',
    answers: ['위'], mode: 'hangul', vocabIds: ids('wi'),
    explanation: '위 (wi) là phía trên: ㅇ im lặng và ㅟ (ㅜ + ㅣ).' }) }),
  daily({ day: 11, category: 'review', question: choice({
    key: 'h4-day11-review-meaning-snack', prompt: 'Ôn ngày 7: 과자 có nghĩa là gì?',
    options: [vi('Táo'), vi('Đồng hồ'), vi('Bánh kẹo')], correctIndex: 2, vocabIds: ids('gwaja', 'sagwa', 'sigye'),
    explanation: '과자 (gwaja) là bánh kẹo, đồ ăn vặt. 사과 là táo; 시계 là đồng hồ.' }) }),
  daily({ day: 11, category: 'review', question: typed({
    key: 'h4-day11-review-type-world', prompt: 'Ôn ngày 7: gõ từ “thế giới” bằng Hangul.',
    answers: ['세계'], mode: 'hangul', vocabIds: ids('segye'),
    explanation: '세계 (segye) là thế giới: 세 (ㅅ + ㅔ) rồi 계 (ㄱ + ㅖ).' }) }),
];

const scheduleContext: ScheduleContext = {
  stageId: STAGE, unitId: UNIT, lessons, rows: schedule, meta,
  checkpointTitles: { vi: 'Checkpoint H4: Patchim', en: 'H4 checkpoint' },
};

export const tests: readonly Test[] = buildTests(scheduleContext, assessments);

const lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>> = {
  [intro]: { icon: '산', reason: vi('Khối ba tầng và ba patchim ㄴ ㅁ ㅇ là nền để đọc phần lớn từ tiếng Hàn.') },
  [stops]: { icon: '밥', reason: vi('Ba âm chặn ㄱ ㄷ ㅂ ở cuối khối: dừng đúng chỗ, không bật hơi, không thêm nguyên âm.') },
  [lLesson]: { icon: '물', reason: vi('Chữ ㄹ đọc khác nhau ở đầu và cuối khối; giữ lưỡi ở lợi là chỗ người Việt dễ bỏ sót.') },
  [seven]: { icon: '꽃', reason: vi('Mọi patchim chỉ có bảy âm đại diện; biết điều này thì đọc đúng cả những chữ nghe giống nhau.') },
  [batchimWords]: { icon: '밤', reason: vi('Luyện đọc nhanh các từ có patchim và phân biệt các patchim ở cùng một khối gốc.') },
  [double]: { icon: '없', reason: vi('Nhận ra patchim kép để không bị bối rối khi gặp những từ thường gặp như 없다 và 많다.') },
};

export const quests: readonly Quest[] = [
  ...mainQuests(scheduleContext, lessonMeta),
  ...testQuests(scheduleContext),
];

export const days: readonly Day[] = buildDays(scheduleContext);

export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
