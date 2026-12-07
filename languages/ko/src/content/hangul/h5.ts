import type { Day, Lesson, LocalizedText, Question, Quest, Test, Unit } from '@solo/content-schema';
import type { UnitContent } from '../unit-content.ts';
import { assertSchedule, buildDays, buildTests, mainQuests, placeAssessment, testQuests } from '../schedule.ts';
import type { QuestionCategory, ScheduleContext, ScheduleRow } from '../schedule.ts';
import {
  example, explain, hangul, ids, introducedBy, LISTEN_BLOCK, LISTEN_WORD, mistake, narration, objective, questionKit, say, tip, vi,
} from './kit.ts';

/**
 * Unit H5: sound changes and sentence reading. Days D12-D14, six main lessons; D14 is the Hangul STAGE TEST (the
 * unit checkpoint: 4 + 4 + 12 questions that sample H1 to H5).
 *
 * Authoring notes (author comments, never shown to learners):
 * - Same conventions as h1-h4 (see kit.ts). Pronunciation is shown as `[reading] RR` in `transcription`; for these words
 *   the RR is the RR of the READING (RR itself applies liaison and nasalisation), and the manifest carries the reading in
 *   `pronunciation`. The shared suite checks each example's reading and RR against an independent pronouncer (test/fixtures/liaison.ts).
 * - Taught sound changes only (plan section 3, H5): liaison (a single final before a block that starts with silent ㅇ moves
 *   over; the final keeps its own letter, so 꽃이 is [꼬치]), final ㅇ never moves, final ㅎ is silent before ㅇ (좋아요),
 *   ㄶ = ㄴ moves + ㅎ silent (많이, 괜찮아요), and ONE nasal chunk, -ㅂ니다 -> [ㅁ니다]. Tensification, general nasalisation,
 *   ㄹ-assimilation, palatalisation, aspiration (좋다 [조타]) and liaison with other double finals (읽어요) are left for later.
 * - Sound claims are [Inference] by the author and phrased as a pattern; a native Korean teacher must confirm the readings,
 *   the formal / polite notes (-ㅂ니다 is formal; -아요/어요 is polite and everyday) and the greeting use cases.
 * - Dictation (typed listening) shows the spelling the learner must produce: the prompt gives the meaning (a reading such as
 *   [으막] can be spelled several ways by ear), and the no-audio fallback gives the reading in RR and asks for the spelling.
 *   The fallback has no Hangul, so it never contains the answer. Typed listening answers avoid ㅐ ㅔ ㅒ ㅖ ㅙ ㅞ ㅚ (guide D18).
 * - 안녕히 가세요 / 안녕히 계세요 contain a space, so they are tested by meaning and use, not by listening (the shared suite
 *   keeps spoken texts to one word).
 * - Estimates, not measured: D12 10 + 10 + 6 = 26 min, D13 10 + 10 + 6 = 26 min, D14 10 + 10 + 10 (stage test) = 30 min.
 */
const FILE = 'languages/ko/src/content/hangul/h5.ts';
const STAGE = 'ko:stage:hangul';
const UNIT = 'ko:unit:h5';
const { meta, choice, typed } = questionKit(FILE);

const liaison = 'h5-liaison';
const hWeak = 'h5-h-weak';
const nasal = 'h5-nasal-chunks';
const greetings = 'h5-greetings';
const sentences = 'h5-sentence-reading';
const dictation = 'h5-dictation';

const TYPE_LISTEN = 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi gõ dạng viết của từ bạn nghe thấy';

export const unit: Unit = {
  id: UNIT, stageId: STAGE, order: 5,
  titles: { vi: 'Biến âm & đọc câu', en: 'Sound changes and sentence reading' },
  canDo: [
    { vi: 'Đọc nối âm: patchim đứng trước khối bắt đầu bằng ㅇ trượt sang khối sau (한국어 đọc là [한구거]); patchim ㅇ không trượt.' },
    { vi: 'Đọc ㅎ câm trước ㅇ (좋아요 [조아요], 많이 [마니]) và cụm -ㅂ니다 đọc là [ㅁ니다] (감사합니다 [감사함니다]).' },
    { vi: 'Dùng đúng các cụm cố định: 안녕하세요, 감사합니다, 죄송합니다, 안녕히 가세요, 안녕히 계세요, 네, 아니요.' },
    { vi: 'Đọc câu ngắn có biến âm, phân biệt dạng viết với cách đọc, và nghe viết lại từ đã học bằng Hangul.' },
  ], ...meta({ declaration: 'unit', item: 'h5' }),
};

export const lessons: readonly Lesson[] = [
  // ======================================================================================== D12 · 1
  {
    id: `ko:lesson:${liaison}`, stageId: STAGE, unitId: UNIT, order: 1, skill: 'ko:pronunciation',
    titles: { vi: 'Nối âm 연음: patchim trượt sang khối sau', en: 'Liaison: a final moves to the next block' },
    vocabIds: introducedBy(UNIT, liaison), reviewVocabIds: ids('kkot', 'ot', 'jip', 'chaek'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học một quy luật quan trọng: nối âm. Chữ viết không đổi, chỉ cách đọc đổi. Trên màn hình bạn thấy dạng viết ở trên và cách đọc trong ngoặc vuông ở dưới.'),
          say('Trước mỗi chỗ nối, hỏi hai câu. Một, khối trước có patchim không? Hai, khối sau có bắt đầu bằng chữ tròn im lặng không? Nếu cả hai đều có thì patchim trượt sang chỗ của chữ tròn. Nghe từ tiếng Hàn. Trước tiên là dạng viết.'),
          hangul('한국어'),
          say('Giờ là cách đọc thật: chữ g của khối giữa trượt sang khối cuối.'),
          hangul('한구거, 한구거'),
          say('Cố đọc liền một hơi, không ngắt giữa các khối, để miệng không dừng ở giữa. Ví dụ thứ hai, nghĩa là âm nhạc. Dạng viết trước.'),
          hangul('음악'),
          say('Cách đọc thật.'),
          hangul('으막, 으막'),
          say('Lưu ý một ngoại lệ: patchim ng ở lại, không trượt. Từ này nghĩa là con mèo, đọc đúng như chữ viết.'),
          hangul('고양이, 고양이'),
          say('Giờ bạn xem ví dụ, nhớ khối nào là dạng viết và khối nào là cách đọc, rồi bấm Nghe và đọc theo.'),
        ],
      }),
      objective({ text: 'Đọc nối âm: khi patchim đứng trước một khối bắt đầu bằng ㅇ, patchim trượt sang làm phụ âm đầu của khối sau; phân biệt dạng viết với cách đọc; đọc và gõ 음악, 한국어, 고양이.' }),
      explain({
        text: 'Đến giờ mỗi khối được đọc riêng. Từ hôm nay có một quy luật quan trọng: nếu khối trước có patchim và khối sau bắt đầu bằng ㅇ (im lặng), patchim trượt sang chỗ của ㅇ. Đây gọi là nối âm (연음). ' +
          'Chữ viết không đổi; chỉ cách đọc đổi. Trên màn hình bạn sẽ thấy dạng viết ở trên và cách đọc trong [ngoặc vuông] ở dưới. ' +
          'Ví dụ 한국어 viết là 한-국-어 nhưng đọc là [한구거]: ㄱ của 국 trượt sang 어. 음악 đọc là [으막]: ㅁ của 음 trượt sang 악. ' +
          'Khi nối âm, patchim giữ đúng chữ của nó: 옷이 đọc là [오시] và 꽃이 đọc là [꼬치] (ㅊ), không phải [꼳이]. Ở đây 이 chỉ là một khối bắt đầu bằng ㅇ; nghĩa của nó sẽ học ở TOPIK 1. ' +
          'Ngoại lệ: patchim ㅇ (ng) không trượt. 고양이 vẫn đọc là [고양이], không phải [고야니]. ' +
          'Ba từ mới: 음악 (âm nhạc), 한국어 (tiếng Hàn), 고양이 (con mèo).',
      }),
      example({
        text: '음악', translation: 'âm nhạc: ㅁ của 음 trượt sang 악.', transcription: '[으막] eumak', vocabIds: ids('eumak'),
      }),
      example({
        text: '한국어', translation: 'tiếng Hàn: ㄱ của 국 trượt sang 어.', transcription: '[한구거] hangugeo', vocabIds: ids('hangugeo'),
      }),
      example({ text: '옷이', translation: 'quần áo + 이: ㅅ trượt sang 이 và đọc là ㅅ.', transcription: '[오시] osi' }),
      example({ text: '꽃이', translation: 'hoa + 이: ㅊ trượt sang 이 và giữ là ㅊ.', transcription: '[꼬치] kkochi' }),
      example({
        text: '고양이', translation: 'con mèo: patchim ㅇ không trượt.', transcription: '[고양이] goyangi', vocabIds: ids('goyangi'),
      }),
      mistake({
        wrong: '음악 → [음악]', right: '음악 → [으막]',
        text: 'Đừng đọc từng khối riêng khi khối sau bắt đầu bằng ㅇ: ㅁ của 음 trượt sang 악, nên đọc liền là [으막]. Viết vẫn là 음악.',
      }),
      tip({
        variant: 'pattern',
        text: 'Hỏi hai câu trước khi đọc mỗi chỗ nối: (1) khối trước có patchim không? (2) khối sau bắt đầu bằng ㅇ không? Nếu cả hai đều “có” thì patchim trượt sang chỗ ㅇ. ' +
          'Chỉ patchim ㅇ (ng) là ngoại lệ: nó ở lại. Trong 한국어 nối âm một lần, trong 음악 cũng một lần.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đọc 국 chậm: “guk”, miệng dừng ở ㄱ. Thêm 어 vào: miệng không dừng nữa mà mở luôn thành “gu-geo”. ' +
          'Cố gắng đọc cả cụm 한국어 liền một hơi, không ngắt giữa hai khối: han-gu-geo.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che [cách đọc], tự đọc nối 음악 và 한국어, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${liaison}-read-hangugeo`, prompt: '한국어 đọc là gì?',
        options: ['[한국어]', '[한구거]', '[항구거]'], correctIndex: 1, vocabIds: ids('hangugeo'),
        explanation: 'ㄱ của 국 trượt sang 어 nên đọc là [한구거]. [한국어] đọc từng khối riêng; [항구거] đổi nhầm ㄴ thành ㅇ.',
      }),
      choice({
        key: `${liaison}-read-eumak`, prompt: '음악 đọc là gì?',
        options: ['[으막]', '[음악]', '[으악]'], correctIndex: 0, vocabIds: ids('eumak'),
        explanation: 'ㅁ của 음 trượt sang 악 nên đọc là [으막]. [음악] đọc từng khối riêng; [으악] bỏ mất ㅁ.',
      }),
      choice({
        key: `${liaison}-no-slide`, prompt: 'Từ nào có patchim KHÔNG trượt sang khối sau?',
        options: ['옷이', '꽃이', '고양이'], correctIndex: 2, vocabIds: ids('goyangi'),
        explanation: 'Patchim ㅇ (ng) ở lại: 고양이 đọc là [고양이]. 옷이 đọc là [오시] và 꽃이 đọc là [꼬치].',
      }),
      choice({
        key: `${liaison}-listen-cat`, prompt: LISTEN_WORD,
        options: ['고야니', '고양이', '고아이'], correctIndex: 1, vocabIds: ids('goyangi'),
        listen: { speak: '고양이', fallback: 'Chọn từ đọc là `goyangi` (con mèo).' },
        explanation: 'Từ là 고양이 (con mèo): ㅇ cuối khối 양 ở lại, đọc là ng. 고야니 là nối âm sai, 고아이 bỏ mất ㅇ.',
      }),
      choice({
        key: `${liaison}-meaning-music`, prompt: 'Chọn từ có nghĩa “âm nhạc”.',
        options: ['한국어', '고양이', '음악'], correctIndex: 2, vocabIds: ids('eumak', 'hangugeo', 'goyangi'),
        explanation: '음악 (âm nhạc). 한국어 là tiếng Hàn; 고양이 là con mèo.',
      }),
      typed({
        key: `${liaison}-write-korean`, prompt: 'Gõ dạng viết (không phải cách đọc) của từ có nghĩa “tiếng Hàn”.',
        answers: ['한국어'], mode: 'hangul', vocabIds: ids('hangugeo'),
        explanation: 'Dạng viết là 한국어 (한 + 국 + 어). Cách đọc [한구거] chỉ là âm thanh sau khi nối.',
      }),
      typed({
        key: `${liaison}-letter-slide`, prompt: 'Trong 한국어, patchim của khối 국 trượt sang khối 어. Đó là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㄱ'], mode: 'jamo', vocabIds: ids('hangugeo'),
        explanation: 'Khối 국 có ㄱ ở dưới cùng; ㄱ trượt sang 어 nên đọc là [구거]. Trên bàn phím 2-Set, ㄱ là phím R.',
      }),
      typed({
        key: `${liaison}-listen-music`, prompt: `${TYPE_LISTEN} (nghĩa: âm nhạc).`,
        answers: ['음악'], mode: 'hangul', vocabIds: ids('eumak'),
        listen: { speak: '음악', fallback: 'Từ nghĩa “âm nhạc” đọc là `eumak`. Gõ dạng viết bằng Hangul.' },
        explanation: 'Dạng viết là 음악 (음 + 악); âm bạn nghe là [으막] vì ㅁ trượt sang 악.',
      }),
      choice({
        key: `${liaison}-review-flower`, prompt: 'Ôn ngày 10: 꽃 có nghĩa là gì?',
        options: [vi('Hoa'), vi('Quần áo'), vi('Nhà')], correctIndex: 0, vocabIds: ids('kkot', 'ot', 'jip'),
        explanation: '꽃 (kkot) là hoa. 옷 là quần áo; 집 là nhà.',
      }),
      typed({
        key: `${liaison}-review-type-book`, prompt: 'Ôn ngày 9: gõ từ “sách” bằng Hangul.',
        answers: ['책'], mode: 'hangul', vocabIds: ids('chaek'),
        explanation: '책 (chaek) là sách: ㅊ + ㅐ rồi ㄱ ở dưới cùng.',
      }),
    ], ...meta({ declaration: 'lessons', item: liaison }),
  },
  // ======================================================================================== D12 · 2
  {
    id: `ko:lesson:${hWeak}`, stageId: STAGE, unitId: UNIT, order: 2, skill: 'ko:pronunciation',
    titles: { vi: 'ㅎ câm: 좋아요, 괜찮아요, 많이', en: 'Silent ㅎ before a vowel' },
    vocabIds: introducedBy(UNIT, hWeak), reviewVocabIds: ids('eopda', 'manta', 'mul'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay là chữ h ở cuối khối. Nó không trượt sang khối sau như các patchim khác. Khi khối sau bắt đầu bằng chữ tròn im lặng, chữ h trở thành âm câm. Ghi nhớ nhanh: h im, n đi.'),
          say('Nghe cụm nghĩa là tốt, thích, được. Dạng viết trước, rồi cách đọc thật không có h.'),
          hangul('좋아요'),
          hangul('조아요, 조아요'),
          say('Giữa hai nguyên âm đừng thở ra tiếng h, nếu có thì bạn đang đọc thừa. Hai khối mẫu, viết rồi đọc.'),
          hangul('좋아, 조아'),
          say('Với patchim kép có n và h, hai việc cùng xảy ra: h câm, còn n trượt sang khối sau. Từ nghĩa là nhiều. Dạng viết rồi cách đọc.'),
          hangul('많이'),
          hangul('마니, 마니'),
          say('Cụm nghĩa là không sao, ổn. Dạng viết trước.'),
          hangul('괜찮아요'),
          say('Cách đọc thật.'),
          hangul('괜차나요, 괜차나요'),
          say('Giờ bạn bấm Nghe từng ví dụ và phân biệt dạng viết với cách đọc nhé.'),
        ],
      }),
      objective({ text: 'Đọc patchim ㅎ như âm câm khi khối sau bắt đầu bằng ㅇ, và đọc 많 (ㄴ + ㅎ) với ㄴ trượt sang khối sau; đọc và gõ 좋아요, 괜찮아요, 많이.' }),
      explain({
        text: 'Patchim ㅎ không trượt sang khối sau như ㄱ ㅁ ㅅ. Khi khối sau bắt đầu bằng ㅇ, ㅎ trở thành âm câm: 좋아요 viết với ㅎ nhưng đọc là [조아요]. ' +
          'Patchim kép ㄶ (ㄴ + ㅎ) làm hai việc cùng lúc: ㅎ câm, còn ㄴ trượt sang khối sau như nối âm thường. Vì vậy 많이 đọc là [마니] và 괜찮아요 đọc là [괜차나요]. ' +
          'Ghi nhớ nhanh: ㅎ im, ㄴ đi. ㅎ trước một phụ âm (như 좋다) còn một biến âm khác, bạn sẽ gặp khi nào cần. ' +
          'Ba từ mới là ba cụm hay dùng: 좋아요 (tốt, thích, được), 괜찮아요 (không sao, ổn), 많이 (nhiều). Hãy học 좋아요 và 괜찮아요 như hai cụm cố định, chưa cần phân tích ngữ pháp.',
      }),
      example({
        text: '좋아요', translation: 'tốt, thích, được: ㅎ câm.', transcription: '[조아요] joayo', vocabIds: ids('joayo'),
      }),
      example({
        text: '많이', translation: 'nhiều: ㅎ câm, ㄴ trượt sang 이.', transcription: '[마니] mani', vocabIds: ids('mani'),
      }),
      example({
        text: '괜찮아요', translation: 'không sao, ổn: ㅎ câm, ㄴ trượt sang 아.', transcription: '[괜차나요] gwaenchanayo', vocabIds: ids('gwaenchanayo'),
      }),
      example({ text: '좋아 놓아', translation: 'Hai khối mẫu có ㅎ cuối: ㅎ câm trước ㅇ.', transcription: '[조아 노아] joa noa' }),
      mistake({
        wrong: '좋아요 → [조하요]', right: '좋아요 → [조아요]',
        text: 'Đừng đọc ㅎ cuối khối như chữ h và đừng chuyển nó sang khối sau: ㅎ câm. 좋아요 chỉ có hai nguyên âm liền nhau, jo-a-yo.',
      }),
      tip({
        variant: 'pattern',
        text: 'Hai quy luật cùng một cách hỏi “khối sau bắt đầu bằng ㅇ?”: patchim thường trượt sang (한국어 [한구거]); patchim ㅎ thì câm (좋아요 [조아요]); ㄶ vừa câm vừa trượt (많이 [마니]).',
      }),
      tip({
        variant: 'articulation',
        text: 'Đọc 조-아요 liền nhau, giữa hai nguyên âm ㅗ và ㅏ không có tiếng thở. ' +
          'Để ý hơi thở: nếu bạn thấy mình thở ra một tiếng “h” ở giữa, bạn đang đọc thừa ㅎ.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Nhìn chữ viết 좋아요, 많이, 괜찮아요, tự đọc cách đọc, rồi kiểm tra bằng Nghe.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${hWeak}-read-joayo`, prompt: '좋아요 đọc là gì?',
        options: ['[조하요]', '[조아요]', '[좋아요]'], correctIndex: 1, vocabIds: ids('joayo'),
        explanation: 'ㅎ cuối khối 좋 câm trước ㅇ nên đọc là [조아요]. [조하요] đọc thừa chữ h; [좋아요] đọc từng khối riêng.',
      }),
      choice({
        key: `${hWeak}-read-mani`, prompt: '많이 đọc là gì?',
        options: ['[마니]', '[만이]', '[마이]'], correctIndex: 0, vocabIds: ids('mani'),
        explanation: 'ㅎ câm và ㄴ trượt sang 이 nên đọc là [마니]. [만이] không nối âm; [마이] bỏ mất ㄴ.',
      }),
      choice({
        key: `${hWeak}-read-gwaenchana`, prompt: '괜찮아요 đọc là gì?',
        options: ['[괜찮아요]', '[괜차아요]', '[괜차나요]'], correctIndex: 2, vocabIds: ids('gwaenchanayo'),
        explanation: 'ㅎ câm và ㄴ của 찮 trượt sang 아 nên đọc là [괜차나요]. [괜찮아요] đọc từng khối riêng; [괜차아요] bỏ mất ㄴ.',
      }),
      choice({
        key: `${hWeak}-match-meanings`, prompt: 'Chọn dòng ghép đúng nghĩa: 좋아요 / 많이 / 괜찮아요.',
        options: [vi('nhiều / tốt / ổn'), vi('tốt / nhiều / ổn'), vi('ổn / tốt / nhiều')], correctIndex: 1,
        vocabIds: ids('joayo', 'mani', 'gwaenchanayo'),
        explanation: '좋아요 là tốt, thích; 많이 là nhiều; 괜찮아요 là không sao, ổn.',
      }),
      typed({
        key: `${hWeak}-spell-joayo`, prompt: 'Cách đọc là [조아요] (tốt, thích, được). Gõ dạng viết bằng Hangul.',
        answers: ['좋아요'], mode: 'hangul', vocabIds: ids('joayo'),
        explanation: 'Dạng viết có ㅎ ở cuối khối đầu: 좋아요. Chữ ㅎ câm nên bạn không nghe thấy nó.',
      }),
      typed({
        key: `${hWeak}-spell-mani`, prompt: 'Gõ dạng viết của từ đọc là [마니] (nghĩa: nhiều).',
        answers: ['많이'], mode: 'hangul', vocabIds: ids('mani'),
        explanation: 'Dạng viết là 많이: 많 có ㄴ và ㅎ ở dưới cùng. Cách đọc [마니] giống 마니 vì ㅎ câm và ㄴ trượt.',
      }),
      choice({
        key: `${hWeak}-listen-many`, prompt: LISTEN_WORD,
        options: ['마이', '망이', '많이'], correctIndex: 2, vocabIds: ids('mani'),
        listen: { speak: '많이', fallback: 'Chọn từ đọc là `mani` (nhiều).' },
        explanation: 'Từ là 많이, đọc là [마니]. 마이 bỏ mất ㄴ; 망이 có ng thay cho n.',
      }),
      typed({
        key: `${hWeak}-letter-silent`, prompt: 'Khối 좋 có một patchim sẽ câm khi đứng trước ㅇ. Đó là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅎ'], mode: 'jamo',
        explanation: '좋 có ㅎ ở dưới cùng; ㅎ câm trước ㅇ nên 좋아요 đọc là [조아요]. Trên bàn phím 2-Set, ㅎ là phím G.',
      }),
      choice({
        key: `${hWeak}-review-none`, prompt: 'Ôn ngày 11: 없다 có nghĩa là gì?',
        options: [vi('Nhiều'), vi('Đọc'), vi('Không có')], correctIndex: 2, vocabIds: ids('eopda', 'manta'),
        explanation: '없다 (eopda) là không có. 많다 là nhiều; 읽다 là đọc.',
      }),
      typed({
        key: `${hWeak}-review-type-water`, prompt: 'Ôn ngày 10: gõ từ “nước” bằng Hangul.',
        answers: ['물'], mode: 'hangul', vocabIds: ids('mul'),
        explanation: '물 (mul) là nước: ㅁ + ㅜ rồi ㄹ ở dưới cùng.',
      }),
    ], ...meta({ declaration: 'lessons', item: hWeak }),
  },
  // ======================================================================================== D13 · 1
  {
    id: `ko:lesson:${nasal}`, stageId: STAGE, unitId: UNIT, order: 3, skill: 'ko:pronunciation',
    titles: { vi: 'Cụm -ㅂ니다: 감사합니다, 죄송합니다', en: 'The -ㅂ니다 chunk' },
    vocabIds: introducedBy(UNIT, nasal), reviewVocabIds: ids('eumak', 'hangugeo', 'goyangi'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học một đuôi rất hay gặp trong lời nói trang trọng. Chữ viết có b ở cuối khối, nhưng khi khối sau là khối ni thì b đọc thành m. Bạn chỉ học mẫu này như một cụm cố định, đừng áp dụng cho mọi trường hợp khác.'),
          say('Nghe cụm nghĩa là làm, dạng trang trọng. Dạng viết trước, cách đọc thật sau.'),
          hangul('합니다'),
          hangul('함니다, 함니다'),
          say('Cụm nghĩa là là, cũng trang trọng.'),
          hangul('입니다'),
          hangul('임니다, 임니다'),
          say('Giữ hai môi khép ở âm b nhưng cho hơi thoát qua mũi như khi đọc m. Nếu hai môi bật ra tiếng p, bạn đang đọc theo chữ viết. Giờ hai cụm cố định. Cảm ơn, dạng viết rồi cách đọc.'),
          hangul('감사합니다'),
          hangul('감사함니다, 감사함니다'),
          say('Xin lỗi, dạng viết rồi cách đọc.'),
          hangul('죄송합니다'),
          hangul('죄송함니다, 죄송함니다'),
          say('Giờ bạn bấm Nghe từng ví dụ và đọc theo cách đọc, nhưng vẫn viết theo dạng viết.'),
        ],
      }),
      objective({ text: 'Đọc cụm -ㅂ니다 là [ㅁ니다] như một cụm cố định; đọc và gõ 감사합니다, 죄송합니다 theo dạng viết.' }),
      explain({
        text: 'Đuôi -ㅂ니다 rất hay gặp trong lời nói trang trọng. Chữ viết có ㅂ cuối khối, nhưng khi khối sau là 니 thì ㅂ đọc thành ㅁ: 합니다 đọc là [함니다], 입니다 đọc là [임니다]. ' +
          'Hôm nay chỉ học cụm này, không học quy luật chung. Hai cụm cố định dùng cách đọc đó: 감사합니다 [감사함니다] (cảm ơn) và 죄송합니다 [죄송함니다] (xin lỗi). ' +
          'Dạng -ㅂ니다 là dạng trang trọng, lịch sự. Trong đời sống hằng ngày còn có dạng -아요/어요 mềm hơn; hai dạng đều lịch sự và bạn sẽ học dạng sau ở TOPIK 1. ' +
          'Khi viết, luôn viết ㅂ: 합니다, không viết 함니다.',
      }),
      example({ text: '합니다', translation: 'làm (dạng trang trọng): ㅂ đọc thành ㅁ.', transcription: '[함니다] hamnida' }),
      example({ text: '입니다', translation: 'là (dạng trang trọng): ㅂ đọc thành ㅁ.', transcription: '[임니다] imnida' }),
      example({
        text: '감사합니다', translation: 'cảm ơn (cụm cố định).', transcription: '[감사함니다] gamsahamnida', vocabIds: ids('gamsahamnida'),
      }),
      example({
        text: '죄송합니다', translation: 'xin lỗi (cụm cố định).', transcription: '[죄송함니다] joesonghamnida', vocabIds: ids('joesonghamnida'),
      }),
      mistake({
        wrong: '합니다 → [합니다]', right: '합니다 → [함니다]',
        text: 'Đừng đọc ㅂ như “p” rồi mới tới 니: trước 니, ㅂ đọc thành ㅁ. Viết vẫn là 합니다, nhưng đọc là hamnida.',
      }),
      tip({
        variant: 'pattern',
        text: 'Cụm -ㅂ니다 theo mẫu: ㅂ + 니 → [ㅁ니]. Chỉ học mẫu này như một cụm: 합니다, 입니다, 감사합니다, 죄송합니다. Đừng áp dụng nó cho mọi ㅂ + ㄴ khác.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đọc “hap-ni-da” chậm, rồi giữ hai môi khép ở ㅂ nhưng cho hơi thoát qua mũi như khi đọc ㅁ: “ham-ni-da”. ' +
          'Nếu hai môi bật ra một tiếng “p” trước 니, bạn đang đọc theo chữ viết.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to 감사합니다 và 죄송합니다 năm lần với [cách đọc], rồi che đi và đọc lại.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${nasal}-read-hamnida`, prompt: '합니다 đọc là gì?',
        options: ['[합니다]', '[함니다]', '[한니다]'], correctIndex: 1,
        explanation: 'ㅂ đứng trước 니 đọc thành ㅁ nên đọc là [함니다]. [합니다] đọc theo chữ viết; [한니다] đổi nhầm thành ㄴ.',
      }),
      choice({
        key: `${nasal}-read-gamsa`, prompt: '감사합니다 đọc là gì?',
        options: ['[감사함니다]', '[감사합니다]', '[감사한니다]'], correctIndex: 0, vocabIds: ids('gamsahamnida'),
        explanation: '합 trước 니 đọc là [함] nên cả cụm đọc là [감사함니다]. [감사합니다] đọc theo chữ viết.',
      }),
      choice({
        key: `${nasal}-listen-sorry`, prompt: LISTEN_WORD,
        options: ['조송합니다', '주송합니다', '죄송합니다'], correctIndex: 2, vocabIds: ids('joesonghamnida'),
        listen: { speak: '죄송합니다', fallback: 'Chọn từ đọc là `joesonghamnida` (xin lỗi).' },
        explanation: 'Từ là 죄송합니다 (xin lỗi), đọc là [죄송함니다]. 조송합니다 và 주송합니다 có nguyên âm khác ở khối đầu.',
      }),
      choice({
        key: `${nasal}-meaning-thanks`, prompt: 'Chọn cụm có nghĩa “cảm ơn”.',
        options: ['감사합니다', '죄송합니다', '음악'], correctIndex: 0, vocabIds: ids('gamsahamnida', 'joesonghamnida', 'eumak'),
        explanation: '감사합니다 (cảm ơn). 죄송합니다 là xin lỗi; 음악 là âm nhạc.',
      }),
      choice({
        key: `${nasal}-which-changes`, prompt: 'Từ nào có patchim ㅂ đọc thành ㅁ?',
        options: ['한국어', '합니다', '고양이'], correctIndex: 1,
        explanation: '합니다 đọc là [함니다]. 한국어 chỉ nối âm (ㄱ trượt) và 고양이 không đổi.',
      }),
      typed({
        key: `${nasal}-spell-thanks`, prompt: 'Cách đọc là [감사함니다] (cảm ơn). Gõ dạng viết bằng Hangul.',
        answers: ['감사합니다'], mode: 'hangul', vocabIds: ids('gamsahamnida'),
        explanation: 'Dạng viết có ㅂ: 감사합니다. Âm [함니다] chỉ là cách đọc.',
      }),
      typed({
        key: `${nasal}-spell-sorry`, prompt: 'Gõ dạng viết của cụm có nghĩa “xin lỗi” (đọc là [죄송함니다]).',
        answers: ['죄송합니다'], mode: 'hangul', vocabIds: ids('joesonghamnida'),
        explanation: 'Dạng viết là 죄송합니다 (죄 + 송 + 합 + 니 + 다), với ㅂ ở khối 합.',
      }),
      typed({
        key: `${nasal}-letter-written`, prompt: 'Trong 합니다, chữ ở cuối khối 합 được đọc thành ㅁ. Chữ được viết ở đó là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅂ'], mode: 'jamo',
        explanation: '합 có ㅂ ở dưới cùng; trước 니 nó đọc thành ㅁ. Trên bàn phím 2-Set, ㅂ là phím Q.',
      }),
      choice({
        key: `${nasal}-review-korean`, prompt: 'Ôn ngày 12: 한국어 có nghĩa là gì?',
        options: [vi('Con mèo'), vi('Âm nhạc'), vi('Tiếng Hàn')], correctIndex: 2, vocabIds: ids('hangugeo', 'goyangi', 'eumak'),
        explanation: '한국어 (hangugeo) là tiếng Hàn. 고양이 là con mèo; 음악 là âm nhạc.',
      }),
      typed({
        key: `${nasal}-review-type-music`, prompt: 'Ôn ngày 12: gõ từ “âm nhạc” bằng Hangul.',
        answers: ['음악'], mode: 'hangul', vocabIds: ids('eumak'),
        explanation: '음악 (eumak) là âm nhạc: 음 (ㅇ + ㅡ + ㅁ) rồi 악 (ㅇ + ㅏ + ㄱ).',
      }),
    ], ...meta({ declaration: 'lessons', item: nasal }),
  },
  // ======================================================================================== D13 · 2
  {
    id: `ko:lesson:${greetings}`, stageId: STAGE, unitId: UNIT, order: 4, skill: 'ko:hangul',
    titles: { vi: 'Cụm chào hỏi cố định', en: 'Fixed greeting chunks' },
    vocabIds: introducedBy(UNIT, greetings), reviewVocabIds: ids('gwaenchanayo', 'gamsahamnida', 'joesonghamnida'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học năm cụm chào hỏi cố định. Bạn học mỗi cụm như một khối nguyên, không tách nghĩa từng chữ, và cả năm cụm đều đọc đúng như chữ viết. Cụm đầu là lời chào lịch sự.'),
          hangul('안녕하세요, 안녕하세요'),
          say('Lời tạm biệt có hai dạng, tùy ai đi. Mẹo nhớ: nói theo việc của người nghe. Người kia đi thì bạn ở lại và chúc người đi.'),
          hangul('안녕히 가세요, 안녕히 가세요'),
          say('Còn nếu bạn là người đi, người kia ở lại, thì bạn chúc người ở lại.'),
          hangul('안녕히 계세요, 안녕히 계세요'),
          say('Hai từ ngắn cuối. Từ thứ nhất nghĩa là vâng, dạ.'),
          hangul('네, 네'),
          say('Từ thứ hai nghĩa là không.'),
          hangul('아니요, 아니요'),
          say('Nghe lại hai cụm của bài trước: cảm ơn, rồi xin lỗi. Hai cụm này chỉ cần nhớ chính tả khi viết.'),
          hangul('감사합니다, 죄송합니다'),
          say('Giờ bạn bấm Nghe từng ví dụ, rồi tự hỏi mình đang đi hay đang ở lại trước khi chọn lời tạm biệt.'),
        ],
      }),
      objective({ text: 'Đọc và dùng đúng năm cụm cố định: 안녕하세요, 안녕히 가세요, 안녕히 계세요, 네, 아니요; biết dùng khi nào, và phân biệt người đi với người ở lại.' }),
      explain({
        text: 'Các cụm này học như một khối nguyên, không tách nghĩa từng chữ. 안녕하세요 là lời chào lịch sự (khi gặp, và khi gọi điện). 네 là “vâng, dạ”; 아니요 là “không”. ' +
          'Lời tạm biệt có hai dạng và phụ thuộc vào ai đi: người ở lại nói 안녕히 가세요 (chúc người đi), còn người đi nói 안녕히 계세요 (chúc người ở lại). ' +
          'Cả hai cụm đọc đúng như chữ viết. ' +
          'Cùng với hai cụm ở bài trước và 괜찮아요, bạn đã có bộ cụm chào hỏi: 감사합니다 và 죄송합니다 là dạng trang trọng, lịch sự; 괜찮아요 là lời đáp mềm hơn khi ai đó xin lỗi.',
      }),
      example({
        text: '안녕하세요', translation: 'xin chào (lịch sự).', transcription: '[안녕하세요] annyeonghaseyo', vocabIds: ids('annyeonghaseyo'),
      }),
      example({
        text: '안녕히 가세요', translation: 'tạm biệt (bạn ở lại, người kia đi).', transcription: '[안녕히 가세요] annyeonghi gaseyo', vocabIds: ids('annyeonghigaseyo'),
      }),
      example({
        text: '안녕히 계세요', translation: 'tạm biệt (bạn đi, người kia ở lại).', transcription: '[안녕히 계세요] annyeonghi gyeseyo', vocabIds: ids('annyeonghigyeseyo'),
      }),
      example({
        text: '네 / 아니요', translation: 'vâng / không', transcription: '[네 아니요] ne aniyo', vocabIds: ids('ne', 'aniyo'),
      }),
      example({
        text: '감사합니다 / 죄송합니다', translation: 'cảm ơn / xin lỗi', transcription: '[감사함니다 죄송함니다] gamsahamnida joesonghamnida',
      }),
      mistake({
        wrong: '(bạn rời đi) 안녕히 가세요', right: '(bạn rời đi) 안녕히 계세요',
        text: 'Người đi nói 안녕히 계세요 với người ở lại. Nếu bạn là người ở lại thì nói 안녕히 가세요. Hỏi “ai đang đi?” trước khi chọn.',
      }),
      tip({
        variant: 'pattern',
        text: 'Chia cụm tạm biệt thành hai phần: 안녕히 (bình an) + động từ theo người nghe. 가세요 gắn với “đi”, 계세요 gắn với “ở lại”. ' +
          'Cách nhớ: nói theo việc NGƯỜI NGHE làm. Người kia đi thì chúc 가세요; người kia ở lại thì chúc 계세요.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Tự đặt tình huống: bạn đi, bạn ở lại, gặp ai đó, nói lời cảm ơn, rồi nói to cụm đúng.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${greetings}-when-hello`, prompt: 'Bạn gặp một người quen và muốn chào lịch sự. Bạn nói gì?',
        options: ['안녕히 가세요', '안녕하세요', '죄송합니다'], correctIndex: 1, vocabIds: ids('annyeonghaseyo', 'annyeonghigaseyo', 'joesonghamnida'),
        explanation: '안녕하세요 (xin chào) dùng khi gặp. 안녕히 가세요 là tạm biệt; 죄송합니다 là xin lỗi.',
      }),
      choice({
        key: `${greetings}-stay-says`, prompt: 'Bạn ở lại quán, bạn bè rời đi. Bạn nói gì với họ?',
        options: ['안녕히 계세요', '안녕하세요', '안녕히 가세요'], correctIndex: 2, vocabIds: ids('annyeonghigaseyo', 'annyeonghigyeseyo', 'annyeonghaseyo'),
        explanation: 'Người ở lại nói 안녕히 가세요 (chúc người đi). 안녕히 계세요 là câu của người đi.',
      }),
      choice({
        key: `${greetings}-leave-says`, prompt: 'Bạn rời cửa hàng, chủ quán ở lại. Bạn nói gì với chủ quán?',
        options: ['안녕히 계세요', '안녕하세요', '안녕히 가세요'], correctIndex: 0, vocabIds: ids('annyeonghigyeseyo', 'annyeonghigaseyo', 'annyeonghaseyo'),
        explanation: 'Người đi nói 안녕히 계세요 (chúc người ở lại). 안녕히 가세요 là câu của người ở lại.',
      }),
      choice({
        key: `${greetings}-meaning-yes`, prompt: 'Chọn từ có nghĩa “vâng, dạ”.',
        options: ['아니요', '안녕하세요', '네'], correctIndex: 2, vocabIds: ids('ne', 'aniyo', 'annyeonghaseyo'),
        explanation: '네 (ne) là vâng, dạ. 아니요 là không; 안녕하세요 là xin chào.',
      }),
      choice({
        key: `${greetings}-listen-no`, prompt: LISTEN_WORD,
        options: ['아이요', '아니요', '어니요'], correctIndex: 1, vocabIds: ids('aniyo'),
        listen: { speak: '아니요', fallback: 'Chọn từ đọc là `aniyo` (không).' },
        explanation: 'Từ là 아니요 (không). 아이요 bỏ mất ㄴ; 어니요 có nguyên âm đầu khác.',
      }),
      typed({
        key: `${greetings}-type-yes`, prompt: 'Gõ từ “vâng, dạ” bằng Hangul.',
        answers: ['네'], mode: 'hangul', vocabIds: ids('ne'),
        explanation: '네 (ne) là vâng, dạ: ㄴ + ㅔ.',
      }),
      typed({
        key: `${greetings}-type-hello`, prompt: 'Gõ lời chào “xin chào” (lịch sự) bằng Hangul.',
        answers: ['안녕하세요'], mode: 'hangul', vocabIds: ids('annyeonghaseyo'),
        explanation: '안녕하세요 (annyeonghaseyo) là xin chào; đọc đúng như chữ viết.',
      }),
      typed({
        key: `${greetings}-type-leaving`, prompt: 'Bạn là người rời đi và nói với người ở lại. Gõ câu tạm biệt đúng bằng Hangul.',
        answers: ['안녕히 계세요'], mode: 'hangul', vocabIds: ids('annyeonghigyeseyo'),
        explanation: 'Người đi nói 안녕히 계세요 (chúc người ở lại).',
      }),
      choice({
        key: `${greetings}-review-reply`, prompt: 'Ôn ngày 12: ai đó xin lỗi bạn. Chọn câu đáp “không sao”.',
        options: ['괜찮아요', '감사합니다', '아니요'], correctIndex: 0, vocabIds: ids('gwaenchanayo', 'gamsahamnida', 'aniyo'),
        explanation: '괜찮아요 (không sao) là lời đáp khi ai đó xin lỗi. 감사합니다 là cảm ơn; 아니요 là không.',
      }),
      typed({
        key: `${greetings}-review-type-sorry`, prompt: 'Ôn ngày 13: gõ cụm “xin lỗi” bằng Hangul.',
        answers: ['죄송합니다'], mode: 'hangul', vocabIds: ids('joesonghamnida'),
        explanation: '죄송합니다 (xin lỗi), đọc là [죄송함니다]; khi viết vẫn có ㅂ.',
      }),
    ], ...meta({ declaration: 'lessons', item: greetings }),
  },
  // ======================================================================================== D14 · 1
  {
    id: `ko:lesson:${sentences}`, stageId: STAGE, unitId: UNIT, order: 5, skill: 'ko:hangul',
    titles: { vi: 'Đọc câu ngắn có biến âm', en: 'Reading short sentences with sound changes' },
    vocabIds: introducedBy(UNIT, sentences), reviewVocabIds: ids('gwaenchanayo', 'joayo', 'aniyo', 'joesonghamnida'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn đọc câu ngắn bằng cách dùng ba quy luật đã học, và ghép thêm hai đuôi nghĩa là là. Đuôi thân mật lịch sự, và đuôi trang trọng. Ngữ pháp để dành cho sau này, hôm nay bạn chỉ đọc.'),
          say('Trước khi đọc to, trả lời lần lượt ba câu hỏi. Một, có patchim đứng trước khối bắt đầu bằng chữ tròn không, nếu có thì trượt sang. Hai, patchim đó là h không, nếu có thì câm. Ba, có b trước khối ni không, nếu có thì đọc thành m. Cả hai đuôi đều bắt đầu bằng chữ tròn, nên patchim của từ đứng trước trượt sang. Dạng viết, rồi cách đọc.'),
          hangul('책이에요'),
          hangul('채기에요, 채기에요'),
          say('Ví dụ tiếp theo.'),
          hangul('꽃이에요'),
          hangul('꼬치에요, 꼬치에요'),
          say('Với đuôi trang trọng, hai quy luật chạy cùng lúc: patchim trượt sang, rồi b đọc thành m.'),
          hangul('책입니다'),
          hangul('채김니다, 채김니다'),
          say('Và hai câu trả lời ngắn. Vâng, tốt ạ. Dạng viết rồi cách đọc.'),
          hangul('네, 좋아요'),
          hangul('네, 조아요'),
          say('Giờ bạn bấm Nghe từng câu và đọc theo cách đọc thật.'),
        ],
      }),
      objective({ text: 'Đọc câu ngắn bằng cách áp dụng ba quy luật: nối âm, ㅎ câm và ㅂ + 니 → [ㅁ니]; phân biệt dạng viết với cách đọc, và gõ lại dạng viết từ cách đọc.' }),
      explain({
        text: 'Câu ngắn gồm các khối bạn đã học cộng thêm một đuôi mới: 이에요 (nghĩa “là”, thân mật lịch sự) và 입니다 (nghĩa “là”, trang trọng). Hôm nay chỉ đọc chúng, ngữ pháp để học ở TOPIK 1. ' +
          'Cả hai đều bắt đầu bằng ㅇ, nên patchim của từ đứng trước trượt sang: 책이에요 đọc là [채기에요], 꽃이에요 đọc là [꼬치에요]. ' +
          'Với 입니다 hai quy luật cùng chạy: 책입니다 đọc là [채김니다] (ㄱ trượt sang, rồi ㅂ đọc thành ㅁ). ' +
          'Hãy đọc từng cụm theo thứ tự trái sang phải và dừng ở dấu phẩy hoặc dấu chấm. Khi nghi ngờ, đọc dạng viết trước, rồi tìm chỗ patchim gặp ㅇ.',
      }),
      example({ text: '책이에요', translation: 'là cuốn sách: ㄱ của 책 trượt sang 이.', transcription: '[채기에요] chaegieyo' }),
      example({ text: '꽃이에요', translation: 'là bông hoa: ㅊ của 꽃 trượt sang 이.', transcription: '[꼬치에요] kkochieyo' }),
      example({ text: '집이에요', translation: 'là cái nhà: ㅂ của 집 trượt sang 이.', transcription: '[지비에요] jibieyo' }),
      example({ text: '책입니다', translation: 'là cuốn sách (trang trọng): nối âm, rồi ㅂ đọc thành ㅁ.', transcription: '[채김니다] chaegimnida' }),
      example({ text: '네, 좋아요.', translation: 'Vâng, tốt ạ.', transcription: '[네 조아요] ne joayo' }),
      example({ text: '아니요, 괜찮아요.', translation: 'Không, không sao ạ.', transcription: '[아니요 괜차나요] aniyo gwaenchanayo' }),
      mistake({
        wrong: '집이에요 → [집이에요]', right: '집이에요 → [지비에요]',
        text: 'Khối 집 có patchim và khối 이 bắt đầu bằng ㅇ, nên ㅂ trượt sang: [지비에요]. Đọc từng khối riêng là lỗi thường gặp khi đọc câu.',
      }),
      tip({
        variant: 'pattern',
        text: 'Ba câu hỏi khi đọc một câu: (1) có patchim đứng trước khối bắt đầu bằng ㅇ không → trượt sang; (2) patchim đó là ㅎ không → câm; (3) có ㅂ trước 니 không → ㅁ. ' +
          'Trả lời lần lượt ba câu trước khi đọc to.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Chọn ba câu, đánh dấu bằng mắt chỗ patchim gặp ㅇ, rồi đọc to và bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${sentences}-read-book`, prompt: '책이에요 đọc là gì?',
        options: ['[채기에요]', '[책이에요]', '[채이에요]'], correctIndex: 0,
        explanation: 'ㄱ của 책 trượt sang 이 nên đọc là [채기에요]. [책이에요] đọc từng khối riêng; [채이에요] bỏ mất ㄱ.',
      }),
      choice({
        key: `${sentences}-read-house`, prompt: '집이에요 đọc là gì?',
        options: ['[집이에요]', '[지비에요]', '[지이에요]'], correctIndex: 1,
        explanation: 'ㅂ của 집 trượt sang 이 nên đọc là [지비에요]. [집이에요] đọc từng khối riêng; [지이에요] bỏ mất ㅂ.',
      }),
      choice({
        key: `${sentences}-read-formal`, prompt: '책입니다 đọc là gì?',
        options: ['[책임니다]', '[채깁니다]', '[채김니다]'], correctIndex: 2,
        explanation: 'Hai quy luật cùng chạy: ㄱ trượt sang 입 (채기-), rồi ㅂ đọc thành ㅁ: [채김니다]. [책임니다] thiếu nối âm; [채깁니다] thiếu ㅁ.',
      }),
      choice({
        key: `${sentences}-which-flower`, prompt: 'Chọn câu đọc là [꼬치에요].',
        options: ['꽃이에요', '꼳이에요', '꼬이에요'], correctIndex: 0,
        explanation: '꽃이에요 đọc là [꼬치에요] vì ㅊ trượt sang 이. 꼳이에요 và 꼬이에요 là chính tả sai.',
      }),
      choice({
        key: `${sentences}-meaning-yes-good`, prompt: 'Câu “네, 좋아요.” có nghĩa là gì?',
        options: [vi('Không, cảm ơn.'), vi('Vâng, tốt ạ.'), vi('Xin lỗi, không sao.')], correctIndex: 1, vocabIds: ids('ne', 'joayo'),
        explanation: '네 là vâng, 좋아요 là tốt, thích, được. Cả câu là “Vâng, tốt ạ.”',
      }),
      typed({
        key: `${sentences}-spell-formal`, prompt: 'Cách đọc là [채김니다] (là cuốn sách, trang trọng). Gõ dạng viết bằng Hangul.',
        answers: ['책입니다'], mode: 'hangul',
        explanation: 'Dạng viết là 책입니다: 책 + 입니다. Cách đọc [채김니다] có hai biến âm.',
      }),
      typed({
        key: `${sentences}-spell-flower`, prompt: 'Cách đọc là [꼬치에요] (là bông hoa). Gõ dạng viết bằng Hangul.',
        answers: ['꽃이에요'], mode: 'hangul',
        explanation: 'Dạng viết là 꽃이에요: 꽃 + 이에요. Âm [치] là ㅊ của 꽃 trượt sang 이.',
      }),
      typed({
        key: `${sentences}-letter-house`, prompt: 'Trong 집이에요, patchim của khối 집 trượt sang khối 이. Đó là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅂ'], mode: 'jamo',
        explanation: '집 có ㅂ ở dưới cùng; ㅂ trượt sang 이 nên đọc là [지비에요]. Trên bàn phím 2-Set, ㅂ là phím Q.',
      }),
      choice({
        key: `${sentences}-review-no`, prompt: 'Ôn ngày 13: 아니요 có nghĩa là gì?',
        options: [vi('Vâng'), vi('Xin lỗi'), vi('Không')], correctIndex: 2, vocabIds: ids('aniyo', 'ne', 'joesonghamnida'),
        explanation: '아니요 (aniyo) là không. 네 là vâng; 죄송합니다 là xin lỗi.',
      }),
      typed({
        key: `${sentences}-review-type-ok`, prompt: 'Ôn ngày 12: gõ cụm “không sao, ổn” bằng Hangul.',
        answers: ['괜찮아요'], mode: 'hangul', vocabIds: ids('gwaenchanayo'),
        explanation: '괜찮아요 (không sao, ổn): 찮 có ㄴ và ㅎ ở dưới cùng; đọc là [괜차나요].',
      }),
    ], ...meta({ declaration: 'lessons', item: sentences }),
  },
  // ======================================================================================== D14 · 2
  {
    id: `ko:lesson:${dictation}`, stageId: STAGE, unitId: UNIT, order: 6, skill: 'ko:hangul',
    titles: { vi: 'Nghe viết: từ âm thanh ra chính tả', en: 'Dictation: from sound to spelling' },
    vocabIds: introducedBy(UNIT, dictation), reviewVocabIds: ids('eumak', 'hangugeo', 'gamsahamnida', 'mani', 'aniyo'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn nghe cách đọc và gõ lại dạng viết. Sơ đồ gồm hai bước. Bước một, ghi cách đọc trong đầu. Bước hai, hỏi chỗ nào là biến âm rồi khôi phục chữ gốc. Mỗi biến âm trong ba bài trước có đúng một cách khôi phục.'),
          say('Nếu bạn nghe một khối bắt đầu bằng phụ âm mượn, đó có thể là patchim đã trượt. Bạn nghe cách đọc trước, rồi viết ra dạng viết.'),
          hangul('한구거, 한국어'),
          say('Cũng vậy với từ nghĩa là âm nhạc. Cách đọc rồi dạng viết.'),
          hangul('으막, 음악'),
          say('Nếu hai nguyên âm đứng sát nhau, có thể chữ h đã câm.'),
          hangul('조아요, 좋아요'),
          say('Nếu nghe m trước khối ni, đó có thể là b.'),
          hangul('함니다, 합니다'),
          say('Có khi cách đọc không cho biết chữ viết. Cách đọc này có thể viết theo nhiều cách, nên bạn phải dùng nghĩa của từ đã học để chọn. Từ nghĩa là nhiều là dạng viết thứ hai.'),
          hangul('마니, 많이'),
          say('Giờ bạn bấm Nghe từng ví dụ, nhẩm cách đọc, rồi gõ dạng viết. Với mỗi câu sai, hãy kiểm tra biến âm nào bạn đã bỏ sót.'),
        ],
      }),
      objective({ text: 'Nghe một từ, nhận ra chỗ biến âm và gõ lại dạng viết bằng Hangul; chọn đúng chính tả khi cách đọc không cho biết chữ viết.' }),
      explain({
        text: 'Khi nghe, bạn nhận được cách đọc, còn bài yêu cầu dạng viết. Hai bước giúp bạn đi từ âm sang chữ. ' +
          'Bước 1: ghi cách đọc trong đầu, ví dụ [으막] hoặc [조아요]. Bước 2: hỏi chỗ nào là biến âm. Nguyên âm đứng sát nhau (조-아) có thể là ㅎ câm; một phụ âm đầu “mượn” (으-막) có thể là patchim của khối trước; [함니다] có thể là ㅂ + 니. ' +
          'Cách đọc không luôn cho biết chữ: [마니] có thể viết 마니, 만이 hay 많이. Khi đó dùng nghĩa của từ đã học để chọn 많이. ' +
          'Mọi câu nghe viết hôm nay đều ghi nghĩa của từ, nên bạn chỉ cần tìm ra chính tả.',
      }),
      example({ text: '한국어', translation: 'Nghe [한구거] → viết 한국어: tìm patchim đã trượt (ㄱ).', transcription: '[한구거] hangugeo' }),
      example({ text: '음악', translation: 'Nghe [으막] → viết 음악: 막 mượn ㅁ của khối trước.', transcription: '[으막] eumak' }),
      example({ text: '좋아요', translation: 'Nghe [조아요] → viết 좋아요: hai nguyên âm sát nhau, ㅎ câm.', transcription: '[조아요] joayo' }),
      example({ text: '감사합니다', translation: 'Nghe [함니다] → viết 합니다: ㅁ trước 니 có thể là ㅂ.', transcription: '[감사함니다] gamsahamnida' }),
      example({ text: '많이', translation: 'Nghe [마니] → dùng nghĩa “nhiều” để chọn 많이.', transcription: '[마니] mani' }),
      mistake({
        wrong: '[조아요] → 조아요', right: '[조아요] → 좋아요',
        text: 'Đừng viết đúng như nghe: [조아요] là cách đọc, dạng viết của từ “tốt, thích” là 좋아요. Khi nghe hai nguyên âm sát nhau, hãy thử ㅎ ở khối trước.',
      }),
      tip({
        variant: 'pattern',
        text: 'Sơ đồ nghe viết: âm → tìm biến âm → khôi phục chữ gốc. [한구거] → ㄱ đã trượt → 한국어. [조아요] → ㅎ câm → 좋아요. [함니다] → ㅁ là ㅂ → 합니다. ' +
          'Mỗi biến âm trong ba bài trước có đúng một cách khôi phục.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Trước khi gõ, nói to cách đọc bạn nghe được rồi viết một dòng nháp dạng viết để tự kiểm tra.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      typed({
        key: `${dictation}-listen-korean`, prompt: `${TYPE_LISTEN} (nghĩa: tiếng Hàn).`,
        answers: ['한국어'], mode: 'hangul', vocabIds: ids('hangugeo'),
        listen: { speak: '한국어', fallback: 'Từ nghĩa “tiếng Hàn” đọc là `hangugeo`. Gõ dạng viết bằng Hangul.' },
        explanation: 'Âm [한구거] có ㄱ trượt sang 어, nên dạng viết là 한국어.',
      }),
      typed({
        key: `${dictation}-listen-many`, prompt: `${TYPE_LISTEN} (nghĩa: nhiều).`,
        answers: ['많이'], mode: 'hangul', vocabIds: ids('mani'),
        listen: { speak: '많이', fallback: 'Từ nghĩa “nhiều” đọc là `mani`. Gõ dạng viết bằng Hangul.' },
        explanation: 'Âm [마니] có ㅎ câm và ㄴ trượt sang 이; nghĩa “nhiều” cho biết dạng viết là 많이.',
      }),
      typed({
        key: `${dictation}-listen-thanks`, prompt: `${TYPE_LISTEN} (nghĩa: cảm ơn).`,
        answers: ['감사합니다'], mode: 'hangul', vocabIds: ids('gamsahamnida'),
        listen: { speak: '감사합니다', fallback: 'Cụm nghĩa “cảm ơn” đọc là `gamsahamnida`. Gõ dạng viết bằng Hangul.' },
        explanation: 'Âm [감사함니다] có ㅁ trước 니; dạng viết có ㅂ: 감사합니다.',
      }),
      typed({
        key: `${dictation}-listen-no`, prompt: `${TYPE_LISTEN} (nghĩa: không).`,
        answers: ['아니요'], mode: 'hangul', vocabIds: ids('aniyo'),
        listen: { speak: '아니요', fallback: 'Từ nghĩa “không” đọc là `aniyo`. Gõ dạng viết bằng Hangul.' },
        explanation: 'Âm [아니요] viết đúng như nghe: 아니요 (아 + 니 + 요).',
      }),
      choice({
        key: `${dictation}-spelling-good`, prompt: 'Từ nghĩa “tốt, thích”, đọc là [조아요]. Dạng viết nào đúng?',
        options: ['조아요', '존아요', '좋아요'], correctIndex: 2, vocabIds: ids('joayo'),
        explanation: 'ㅎ câm nên bạn không nghe thấy nó, nhưng dạng viết có ㅎ: 좋아요. 조아요 và 존아요 không phải chính tả đúng.',
      }),
      choice({
        key: `${dictation}-spelling-thanks`, prompt: 'Cụm nghĩa “cảm ơn”, đọc là [감사함니다]. Dạng viết nào đúng?',
        options: ['감사함니다', '감사합니다', '감사한니다'], correctIndex: 1, vocabIds: ids('gamsahamnida'),
        explanation: 'Trước 니, ㅂ đọc thành ㅁ nhưng vẫn viết ㅂ: 감사합니다.',
      }),
      choice({
        key: `${dictation}-listen-thanks-choice`, prompt: LISTEN_BLOCK.replace('khối', 'cụm'),
        options: ['감자합니다', '감사합니다', '간사합니다'], correctIndex: 1, vocabIds: ids('gamsahamnida'),
        listen: { speak: '감사합니다', fallback: 'Chọn cụm đọc là `gamsahamnida` (cảm ơn).' },
        explanation: 'Cụm là 감사합니다 (cảm ơn). 감자합니다 và 간사합니다 khác ở khối thứ hai hoặc khối đầu.',
      }),
      choice({
        key: `${dictation}-review-korean`, prompt: 'Ôn ngày 12: 음악 có nghĩa là gì?',
        options: [vi('Tiếng Hàn'), vi('Con mèo'), vi('Âm nhạc')], correctIndex: 2, vocabIds: ids('eumak', 'hangugeo', 'goyangi'),
        explanation: '음악 (eumak) là âm nhạc. 한국어 là tiếng Hàn; 고양이 là con mèo.',
      }),
      typed({
        key: `${dictation}-review-type-many`, prompt: 'Ôn ngày 12: gõ từ “nhiều” (phó từ) bằng Hangul.',
        answers: ['많이'], mode: 'hangul', vocabIds: ids('mani'),
        explanation: '많이 (mani) là nhiều: 많 có ㄴ và ㅎ ở dưới cùng, rồi 이.',
      }),
    ], ...meta({ declaration: 'lessons', item: dictation }),
  },
];

/** Explicit unit schedule: D12, D13 and D14, two main lessons each; D14 closes with the Hangul stage test. */
export const schedule: readonly ScheduleRow[] = [
  { day: 12, mainLessons: [liaison, hWeak], sideQuests: [],
    test: { slug: 'h5-day12', kind: 'daily', warmUp: false,
      reviewVocabIds: ids('ot', 'bak', 'nat', 'mul', 'mal', 'bal', 'bam', 'bang') } },
  { day: 13, mainLessons: [nasal, greetings], sideQuests: [],
    test: { slug: 'h5-day13', kind: 'daily', warmUp: false,
      reviewVocabIds: ids('eumak', 'hangugeo', 'goyangi', 'joayo', 'gwaenchanayo', 'mani') } },
  { day: 14, mainLessons: [sentences, dictation], sideQuests: [],
    test: { slug: 'h5-day14', kind: 'unit', warmUp: false,
      reviewVocabIds: ids('yeou', 'eomeoni', 'abeoji', 'keopi', 'tokki', 'kkori', 'sagwa', 'uija', 'bueok', 'bak', 'ap', 'nat', 'eopda', 'manta',
        'eumak', 'annyeonghaseyo', 'annyeonghigaseyo', 'annyeonghigyeseyo', 'ne', 'ot') } },
];
assertSchedule(schedule, 12);

/** All 40 letters are taught by H3 and every final by H4; H5 teaches how they sound next to each other. */
const ALL = 'ㅇㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠㄴㅁㄹㄱㄷㅂㅅㅈㅎㅋㅌㅍㅊㄲㄸㅃㅆㅉㅐㅔㅒㅖㅘㅝㅙㅞㅚㅟㅢ';
const FINALS = 'ㄴㅁㅇㄱㄷㅂㄹ';

/** Taught letters for the RR check: every letter, and the RR finals k, t, p, l, m, n, ng as `_x` (all taught by H4). */
export function taughtJamoFor(question: Question): string | undefined {
  const own = [liaison, hWeak, nasal, greetings, sentences, dictation].some((slug) => question.id.startsWith(`ko:question:${slug}-`))
    || schedule.some(({ test }) => question.id.startsWith(`ko:assessment:${test.slug}-`));
  return own ? `${ALL}${[...FINALS].map((letter) => `_${letter}`).join('')}` : undefined;
}

function place({ question, day, category }: { question: Question; day: number; category: QuestionCategory }): Question {
  return placeAssessment({ question, row: schedule.find((row) => row.day === day)!, category, unitId: UNIT, meta });
}

// New directions and answers: no test answer or prompt repeats a practice question of the unit.
export const assessments: readonly Question[] = [
  // ---------------------------------------------------------------- Day 12 (4 / 3 / 3 review of days 9-11)
  place({ day: 12, category: 'lesson-a', question: choice({
    key: 'h5-day12-a-read-clothes', prompt: 'Ngày 12: 옷이 đọc là gì?',
    options: ['[오시]', '[옷이]', '[오이]'], correctIndex: 0,
    explanation: 'ㅅ của 옷 trượt sang 이 nên đọc là [오시]. [옷이] đọc từng khối riêng; [오이] là một từ khác (dưa chuột).' }) }),
  place({ day: 12, category: 'lesson-a', question: choice({
    key: 'h5-day12-a-read-flower', prompt: 'Ngày 12: 꽃이 đọc là gì?',
    options: ['[꼬이]', '[꼳이]', '[꼬치]'], correctIndex: 2,
    explanation: 'ㅊ của 꽃 trượt sang 이 và giữ là ㅊ nên đọc là [꼬치]. [꼳이] đọc ㅊ thành ㄷ; [꼬이] bỏ mất ㅊ.' }) }),
  place({ day: 12, category: 'lesson-a', question: typed({
    key: 'h5-day12-a-type-music-korean', prompt: 'Ngày 12: gõ hai từ theo thứ tự: “âm nhạc” rồi “tiếng Hàn”.',
    answers: ['음악 한국어'], mode: 'hangul', vocabIds: ids('eumak', 'hangugeo'),
    explanation: '음악 (âm nhạc) rồi 한국어 (tiếng Hàn).' }) }),
  place({ day: 12, category: 'lesson-a', question: choice({
    key: 'h5-day12-a-meaning-cat', prompt: 'Ngày 12: 고양이 có nghĩa là gì?',
    options: [vi('Con chó'), vi('Con mèo'), vi('Con cáo')], correctIndex: 1, vocabIds: ids('goyangi', 'gae', 'yeou'),
    explanation: '고양이 (goyangi) là con mèo. 개 là chó; 여우 là cáo.' }) }),
  place({ day: 12, category: 'lesson-b', question: choice({
    key: 'h5-day12-b-meaning-good', prompt: 'Ngày 12: 좋아요 có nghĩa là gì?',
    options: [vi('Không sao'), vi('Nhiều'), vi('Tốt, thích')], correctIndex: 2, vocabIds: ids('joayo', 'gwaenchanayo', 'mani'),
    explanation: '좋아요 là tốt, thích, được. 괜찮아요 là không sao; 많이 là nhiều.' }) }),
  place({ day: 12, category: 'lesson-b', question: typed({
    key: 'h5-day12-b-type-many-ok', prompt: 'Ngày 12: gõ hai từ theo thứ tự: “nhiều”, “không sao”.',
    answers: ['많이 괜찮아요'], mode: 'hangul', vocabIds: ids('mani', 'gwaenchanayo'),
    explanation: '많이 (nhiều) rồi 괜찮아요 (không sao).' }) }),
  place({ day: 12, category: 'lesson-b', question: choice({
    key: 'h5-day12-b-which-slides', prompt: 'Ngày 12: trong 많이, patchim nào trượt sang khối 이?',
    options: ['ㄴ', 'ㅎ', 'ㅁ'], correctIndex: 0, vocabIds: ids('mani'),
    explanation: '많 có ㄴ và ㅎ: ㅎ câm, ㄴ trượt sang 이 nên đọc là [마니]. ㅁ không có trong khối này.' }) }),
  place({ day: 12, category: 'review', question: choice({
    key: 'h5-day12-review-meaning-water', prompt: 'Ôn ngày 10: 물 có nghĩa là gì?',
    options: [vi('Bàn chân'), vi('Ngựa'), vi('Nước')], correctIndex: 2, vocabIds: ids('mul', 'bal', 'mal'),
    explanation: '물 (mul) là nước. 발 là bàn chân; 말 là ngựa hoặc lời nói.' }) }),
  place({ day: 12, category: 'review', question: typed({
    key: 'h5-day12-review-type-night-room', prompt: 'Ôn ngày 9: gõ hai từ theo thứ tự: “đêm” rồi “phòng”.',
    answers: ['밤 방'], mode: 'hangul', vocabIds: ids('bam', 'bang'),
    explanation: '밤 (đêm) rồi 방 (phòng).' }) }),
  place({ day: 12, category: 'review', question: choice({
    key: 'h5-day12-review-match-clothes-outside-day', prompt: 'Ôn ngày 10: chọn dòng ghép đúng nghĩa: 옷 / 밖 / 낮.',
    options: [vi('ban ngày / quần áo / bên ngoài'), vi('quần áo / bên ngoài / ban ngày'), vi('bên ngoài / ban ngày / quần áo')], correctIndex: 1,
    vocabIds: ids('ot', 'bak', 'nat'),
    explanation: '옷 là quần áo, 밖 là bên ngoài, 낮 là ban ngày.' }) }),
  // ---------------------------------------------------------------- Day 13 (4 / 3 / 3 review of day 12)
  place({ day: 13, category: 'lesson-a', question: choice({
    key: 'h5-day13-a-read-formal-is', prompt: 'Ngày 13: 입니다 đọc là gì?',
    options: ['[임니다]', '[입니다]', '[인니다]'], correctIndex: 0,
    explanation: 'ㅂ đứng trước 니 đọc thành ㅁ nên đọc là [임니다]. [입니다] đọc theo chữ viết; [인니다] đổi nhầm thành ㄴ.' }) }),
  place({ day: 13, category: 'lesson-a', question: choice({
    key: 'h5-day13-a-meaning-thanks', prompt: 'Ngày 13: 감사합니다 có nghĩa là gì?',
    options: [vi('Xin lỗi'), vi('Cảm ơn'), vi('Xin chào')], correctIndex: 1, vocabIds: ids('gamsahamnida', 'joesonghamnida', 'annyeonghaseyo'),
    explanation: '감사합니다 (cảm ơn). 죄송합니다 là xin lỗi; 안녕하세요 là xin chào.' }) }),
  place({ day: 13, category: 'lesson-a', question: typed({
    key: 'h5-day13-a-type-thanks-sorry', prompt: 'Ngày 13: gõ hai cụm theo thứ tự: “cảm ơn” rồi “xin lỗi”.',
    answers: ['감사합니다 죄송합니다'], mode: 'hangul', vocabIds: ids('gamsahamnida', 'joesonghamnida'),
    explanation: '감사합니다 (cảm ơn) rồi 죄송합니다 (xin lỗi).' }) }),
  place({ day: 13, category: 'lesson-a', question: choice({
    key: 'h5-day13-a-listen-is', prompt: 'Ngày 13: bấm nghe, rồi chọn từ bạn nghe được.',
    options: ['인니다', '입니다', '일니다'], correctIndex: 1,
    listen: { speak: '입니다', fallback: 'Chọn từ đọc là `imnida`.' },
    explanation: 'Từ là 입니다, đọc là [임니다]. 인니다 và 일니다 có patchim khác ở khối đầu.' }) }),
  place({ day: 13, category: 'lesson-b', question: choice({
    key: 'h5-day13-b-who-hears-stay', prompt: 'Ngày 13: 안녕히 계세요 nói với ai?',
    options: [vi('Người đang ra đi'), vi('Người ở lại'), vi('Người mới gặp')], correctIndex: 1, vocabIds: ids('annyeonghigyeseyo'),
    explanation: '안녕히 계세요 do người đi nói với người ở lại. 안녕하세요 là lời chào khi gặp.' }) }),
  place({ day: 13, category: 'lesson-b', question: choice({
    key: 'h5-day13-b-match-yes-no-hello', prompt: 'Ngày 13: chọn dòng ghép đúng nghĩa: 네 / 아니요 / 안녕하세요.',
    options: [vi('không / vâng / xin chào'), vi('xin chào / không / vâng'), vi('vâng / không / xin chào')], correctIndex: 2,
    vocabIds: ids('ne', 'aniyo', 'annyeonghaseyo'),
    explanation: '네 là vâng, 아니요 là không, 안녕하세요 là xin chào.' }) }),
  place({ day: 13, category: 'lesson-b', question: typed({
    key: 'h5-day13-b-type-no-yes', prompt: 'Ngày 13: gõ hai từ theo thứ tự: “không”, “vâng”.',
    answers: ['아니요 네'], mode: 'hangul', vocabIds: ids('aniyo', 'ne'),
    explanation: '아니요 (không) rồi 네 (vâng).' }) }),
  place({ day: 13, category: 'review', question: choice({
    key: 'h5-day13-review-meaning-ok', prompt: 'Ôn ngày 12: 괜찮아요 có nghĩa là gì?',
    options: [vi('Không sao, ổn'), vi('Nhiều'), vi('Âm nhạc')], correctIndex: 0, vocabIds: ids('gwaenchanayo', 'mani', 'eumak'),
    explanation: '괜찮아요 là không sao, ổn. 많이 là nhiều; 음악 là âm nhạc.' }) }),
  place({ day: 13, category: 'review', question: typed({
    key: 'h5-day13-review-type-many-good', prompt: 'Ôn ngày 12: gõ hai từ theo thứ tự: “nhiều”, “tốt, thích”.',
    answers: ['많이 좋아요'], mode: 'hangul', vocabIds: ids('mani', 'joayo'),
    explanation: '많이 (nhiều) rồi 좋아요 (tốt, thích).' }) }),
  place({ day: 13, category: 'review', question: choice({
    key: 'h5-day13-review-match-korean-cat-good', prompt: 'Ôn ngày 12: chọn dòng ghép đúng nghĩa: 한국어 / 고양이 / 좋아요.',
    options: [vi('con mèo / tiếng Hàn / tốt'), vi('tiếng Hàn / tốt / con mèo'), vi('tiếng Hàn / con mèo / tốt')], correctIndex: 2,
    vocabIds: ids('hangugeo', 'goyangi', 'joayo'),
    explanation: '한국어 là tiếng Hàn, 고양이 là con mèo, 좋아요 là tốt, thích.' }) }),
  // ---------------------------------------------------------------- Day 14 stage test (4 / 4 / 12: H1 2, H2 2, H3 2, H4 3, H5 3)
  place({ day: 14, category: 'lesson-a', question: choice({
    key: 'h5-day14-a-read-water-is', prompt: 'Ngày 14: 물이에요 đọc là gì?',
    options: ['[물이에요]', '[무리에요]', '[물리에요]'], correctIndex: 1, vocabIds: ids('mul'),
    explanation: 'ㄹ của 물 trượt sang 이 nên đọc là [무리에요]. [물이에요] đọc từng khối riêng; [물리에요] thêm ㄹ.' }) }),
  place({ day: 14, category: 'lesson-a', question: choice({
    key: 'h5-day14-a-read-music-formal', prompt: 'Ngày 14: 음악입니다 đọc là gì?',
    options: ['[으마김니다]', '[으막임니다]', '[으마깁니다]'], correctIndex: 0, vocabIds: ids('eumak'),
    explanation: 'Có hai chỗ nối: ㅁ trượt sang 악, ㄱ trượt sang 입, rồi ㅂ đọc thành ㅁ: [으마김니다]. Hai đáp án kia thiếu một biến âm.' }) }),
  place({ day: 14, category: 'lesson-a', question: typed({
    key: 'h5-day14-a-spell-night-is', prompt: 'Ngày 14: cách đọc là [바미에요] (là đêm). Gõ dạng viết bằng Hangul.',
    answers: ['밤이에요'], mode: 'hangul', vocabIds: ids('bam'),
    explanation: 'Dạng viết là 밤이에요: ㅁ của 밤 trượt sang 이 nên đọc là [바미에요].' }) }),
  place({ day: 14, category: 'lesson-a', question: typed({
    key: 'h5-day14-a-spell-no-ok', prompt: 'Ngày 14: cách đọc là [아니요 괜차나요] (không, không sao). Gõ dạng viết bằng Hangul.',
    answers: ['아니요 괜찮아요'], mode: 'hangul', vocabIds: ids('aniyo', 'gwaenchanayo'),
    explanation: 'Dạng viết là 아니요 괜찮아요: 찮 có ㄴ và ㅎ; ㅎ câm và ㄴ trượt sang 아.' }) }),
  place({ day: 14, category: 'lesson-b', question: typed({
    key: 'h5-day14-b-listen-is', prompt: `${TYPE_LISTEN} (nghĩa: là, dạng trang trọng).`,
    answers: ['입니다'], mode: 'hangul',
    listen: { speak: '입니다', fallback: 'Đuôi trang trọng nghĩa “là” đọc là `imnida`. Gõ dạng viết bằng Hangul.' },
    explanation: 'Âm [임니다] có ㅁ trước 니; dạng viết có ㅂ: 입니다.' }) }),
  place({ day: 14, category: 'lesson-b', question: typed({
    key: 'h5-day14-b-listen-clothes-and', prompt: 'Ngày 14: bấm nghe, rồi gõ dạng viết của từ bạn nghe được (nghĩa: quần áo + 이).',
    answers: ['옷이'], mode: 'hangul', vocabIds: ids('ot'),
    listen: { speak: '옷이', fallback: 'Từ “quần áo” kèm hạt nhỏ đứng sau đọc là `osi`. Gõ dạng viết bằng Hangul.' },
    explanation: 'Âm [오시] có ㅅ của 옷 trượt sang 이; dạng viết là 옷이.' }) }),
  place({ day: 14, category: 'lesson-b', question: choice({
    key: 'h5-day14-b-listen-flower', prompt: 'Ngày 14: bấm nghe, rồi chọn từ bạn nghe được.',
    options: ['꽃에', '꽃아', '꽃이'], correctIndex: 2,
    listen: { speak: '꽃이', fallback: 'Chọn từ đọc là `kkochi`.' },
    explanation: 'Từ là 꽃이, đọc là [꼬치]. 꽃에 và 꽃아 kết thúc bằng nguyên âm khác (ㅔ, ㅏ).' }) }),
  place({ day: 14, category: 'lesson-b', question: typed({
    key: 'h5-day14-b-spell-music-is', prompt: 'Ngày 14: cách đọc là [으마기에요] (là âm nhạc). Gõ dạng viết bằng Hangul.',
    answers: ['음악이에요'], mode: 'hangul', vocabIds: ids('eumak'),
    explanation: 'Dạng viết là 음악이에요: ㅁ trượt sang 악, ㄱ trượt sang 이.' }) }),
  // review: H1 (2)
  place({ day: 14, category: 'review', question: choice({
    key: 'h5-day14-review-h1-fox', prompt: 'Ôn H1: 여우 có nghĩa là gì?',
    options: [vi('Sữa'), vi('Lý do'), vi('Con cáo')], correctIndex: 2, vocabIds: ids('yeou', 'uyu', 'iyu'),
    explanation: '여우 (yeou) là con cáo. 우유 là sữa; 이유 là lý do.' }) }),
  place({ day: 14, category: 'review', question: typed({
    key: 'h5-day14-review-h1-mother-father', prompt: 'Ôn H1: gõ hai từ theo thứ tự: “mẹ” rồi “bố”.',
    answers: ['어머니 아버지'], mode: 'hangul', vocabIds: ids('eomeoni', 'abeoji'),
    explanation: '어머니 (mẹ) rồi 아버지 (bố).' }) }),
  // review: H2 (2)
  place({ day: 14, category: 'review', question: choice({
    key: 'h5-day14-review-h2-coffee', prompt: 'Ôn H2: 커피 có nghĩa là gì?',
    options: [vi('Cà phê'), vi('Nho'), vi('Cà chua')], correctIndex: 0, vocabIds: ids('keopi', 'podo', 'tomato'),
    explanation: '커피 (keopi) là cà phê. 포도 là nho; 토마토 là cà chua.' }) }),
  place({ day: 14, category: 'review', question: typed({
    key: 'h5-day14-review-h2-rabbit-tail', prompt: 'Ôn H2: gõ hai từ theo thứ tự: “thỏ” rồi “đuôi”.',
    answers: ['토끼 꼬리'], mode: 'hangul', vocabIds: ids('tokki', 'kkori'),
    explanation: '토끼 (thỏ) rồi 꼬리 (đuôi).' }) }),
  // review: H3 (2)
  place({ day: 14, category: 'review', question: choice({
    key: 'h5-day14-review-h3-apple', prompt: 'Ôn H3: 사과 có nghĩa là gì?',
    options: [vi('Bác sĩ'), vi('Ghế'), vi('Táo')], correctIndex: 2, vocabIds: ids('sagwa', 'uisa', 'uija'),
    explanation: '사과 (sagwa) là táo. 의사 là bác sĩ; 의자 là ghế.' }) }),
  place({ day: 14, category: 'review', question: typed({
    key: 'h5-day14-review-h3-chair', prompt: 'Ôn H3: gõ từ “ghế” bằng Hangul.',
    answers: ['의자'], mode: 'hangul', vocabIds: ids('uija'),
    explanation: '의자 (uija) là ghế: 의 (ㅇ + ㅢ) rồi 자 (ㅈ + ㅏ).' }) }),
  // review: H4 (3)
  place({ day: 14, category: 'review', question: choice({
    key: 'h5-day14-review-h4-kitchen', prompt: 'Ôn H4: 부엌 có nghĩa là gì?',
    options: [vi('Bên ngoài'), vi('Nhà bếp'), vi('Phía trước')], correctIndex: 1, vocabIds: ids('bueok', 'bak', 'ap'),
    explanation: '부엌 (bueok) là nhà bếp. 밖 là bên ngoài; 앞 là phía trước.' }) }),
  place({ day: 14, category: 'review', question: typed({
    key: 'h5-day14-review-h4-none-many', prompt: 'Ôn H4: gõ hai từ (dạng từ điển) theo thứ tự: “không có” rồi “nhiều”.',
    answers: ['없다 많다'], mode: 'hangul', vocabIds: ids('eopda', 'manta'),
    explanation: '없다 (không có) rồi 많다 (nhiều).' }) }),
  place({ day: 14, category: 'review', question: choice({
    key: 'h5-day14-review-h4-day', prompt: 'Ôn H4: 낮 có nghĩa là gì?',
    options: [vi('Ban ngày'), vi('Ban đêm'), vi('Buổi tối')], correctIndex: 0, vocabIds: ids('nat', 'bam'),
    explanation: '낮 (nat) là ban ngày. 밤 là đêm.' }) }),
  // review: H5 (3)
  place({ day: 14, category: 'review', question: choice({
    key: 'h5-day14-review-h5-which-slides', prompt: 'Ôn H5: trong 괜찮아요, patchim nào của khối 찮 trượt sang khối 아?',
    options: ['ㅊ', 'ㅎ', 'ㄴ'], correctIndex: 2, vocabIds: ids('gwaenchanayo'),
    explanation: '찮 có ㄴ và ㅎ ở dưới cùng: ㅎ câm, còn ㄴ trượt sang 아 nên đọc là [괜차나요].' }) }),
  place({ day: 14, category: 'review', question: choice({
    key: 'h5-day14-review-h5-who-stays-says', prompt: 'Ôn H5: giữa 안녕히 가세요 và 안녕히 계세요, câu nào do người ở lại nói?',
    options: [vi('Câu sau'), vi('Câu đầu'), vi('Cả hai câu')], correctIndex: 1,
    vocabIds: ids('annyeonghigaseyo', 'annyeonghigyeseyo'),
    explanation: 'Người ở lại nói 안녕히 가세요 (câu đầu), chúc người đi. 안녕히 계세요 là câu của người đi.' }) }),
  place({ day: 14, category: 'review', question: typed({
    key: 'h5-day14-review-h5-type-hello-yes', prompt: 'Ôn H5: gõ hai cụm theo thứ tự: “xin chào”, “vâng”.',
    answers: ['안녕하세요 네'], mode: 'hangul', vocabIds: ids('annyeonghaseyo', 'ne'),
    explanation: '안녕하세요 (xin chào) rồi 네 (vâng).' }) }),
];

const scheduleContext: ScheduleContext = {
  stageId: STAGE, unitId: UNIT, lessons, rows: schedule, meta,
  checkpointTitles: { vi: 'Checkpoint H5: Bài kiểm tra cuối Hangul', en: 'H5 checkpoint: Hangul stage test' },
};

export const tests: readonly Test[] = buildTests(scheduleContext, assessments);

const lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>> = {
  [liaison]: { icon: '음악', reason: vi('Nối âm là biến âm phổ biến nhất: hiểu quy luật này thì đọc được phần lớn từ có patchim ở giữa.') },
  [hWeak]: { icon: '좋아', reason: vi('ㅎ cuối khối không đọc trước ㅇ; biết điều này thì đọc đúng ba cụm 좋아요, 괜찮아요, 많이.') },
  [nasal]: { icon: '감사', reason: vi('Đuôi -ㅂ니다 gặp ở mọi cụm trang trọng; học nó như một cụm cố định để đọc cho đúng ngay từ đầu.') },
  [greetings]: { icon: '안녕', reason: vi('Các cụm chào hỏi là câu bạn dùng đầu tiên; cần nhớ đúng cụm và đúng tình huống.') },
  [sentences]: { icon: '문장', reason: vi('Đọc câu ngắn là lúc ba quy luật biến âm làm việc cùng nhau.') },
  [dictation]: { icon: '받아', reason: vi('Nghe viết nối từ âm thanh với chính tả: bước cuối để chắc rằng bạn đọc và viết Hangul đúng.') },
};

export const quests: readonly Quest[] = [
  ...mainQuests(scheduleContext, lessonMeta),
  ...testQuests(scheduleContext),
];

export const days: readonly Day[] = buildDays(scheduleContext);

export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
