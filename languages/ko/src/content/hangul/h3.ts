import type { Day, Lesson, LocalizedText, Question, Quest, Test, Unit } from '@solo/content-schema';
import type { UnitContent } from '../unit-content.ts';
import { assertSchedule, buildDays, buildTests, mainQuests, placeAssessment, testQuests } from '../schedule.ts';
import type { QuestionCategory, ScheduleContext, ScheduleRow } from '../schedule.ts';
import {
  example, explain, hangul, ids, introducedBy, LISTEN_BLOCK, LISTEN_WORD, mistake, narration, objective, questionKit, say, tip, vi,
} from './kit.ts';

/**
 * Unit H3: compound vowels. Days D7-D8, four main lessons; D8 is the unit checkpoint.
 *
 * Authoring notes (author comments, never shown to learners):
 * - Same conventions as h1.ts and h2.ts (see kit.ts): `stimulus` with a non-audio fallback for every listening
 *   question, `speak` on examples, explicit answer modes, no jamo copying (D3), balanced answer positions (D14), RR only
 *   for taught letters (D13).
 * - Plan decision 1 asks for romanization hidden by default from H3. The app has no hidden-RR field yet, so the
 *   `transcription` of an example still shows `[reading] RR`. Following the intent as far as the schema allows: no
 *   `romanization`-mode typed question in H3 (the plan keeps that mode for H1-H2), meaning- and sound-based prompts
 *   instead of RR prompts, RR only inside listening fallbacks and for a few "type the block read as" items.
 * - Sound claims are [Inference] by the author and hedged ("gần", "nhiều người") in learner text; a native Korean
 *   teacher must confirm them: ㅐ and ㅔ are nearly merged in Seoul speech, so no listening item asks the learner to
 *   tell them apart (and ㅚ ㅙ ㅞ likewise); spelling items do. ㅘ ~ "oa", ㅝ ~ "uơ", ㅟ ~ "uy", ㅚ ~ "uê".
 *   ㅢ rules: word-initial [의]; after a consonant [ㅣ] (희 [히]); the possessive 의 is often [에], taught as a pattern
 *   for recognition only, with no question that depends on it.
 * - Compound-vowel pattern (written forms, not history): ㅐ = ㅏ+ㅣ, ㅔ = ㅓ+ㅣ, ㅒ = ㅑ+ㅣ, ㅖ = ㅕ+ㅣ; ㅘ = ㅗ+ㅏ,
 *   ㅝ = ㅜ+ㅓ, ㅙ = ㅗ+ㅐ, ㅞ = ㅜ+ㅔ, ㅚ = ㅗ+ㅣ, ㅟ = ㅜ+ㅣ: a lying vowel pairs with a standing vowel whose short stroke
 *   points the same way (ㅗ up, ㅏ right; ㅜ down, ㅓ left).
 * - 시계 and 세계: ㅖ after a consonant is often read like ㅔ; spelling is what is taught and tested.
 * - Estimates, not measured with beginners: D7 10 + 10 + 6 = 26 min, D8 10 + 10 + 10 (checkpoint) = 30 min. D8 is the
 *   unit checkpoint (4 + 4 + 12 questions: 8 reviewing D7, 4 reviewing H2) and replaces the Daily Test of its row.
 */
const FILE = 'languages/ko/src/content/hangul/h3.ts';
const STAGE = 'ko:stage:hangul';
const UNIT = 'ko:unit:h3';
const { meta, choice, typed } = questionKit(FILE);

const aeE = 'h3-ae-e';
const wVowels = 'h3-w-vowels';
const uiLesson = 'h3-ui';
const words = 'h3-words';

export const unit: Unit = {
  id: UNIT, stageId: STAGE, order: 3,
  titles: { vi: 'Nguyên âm ghép', en: 'Compound vowels' },
  canDo: [
    { vi: 'Đọc và viết ㅐ ㅔ ㅒ ㅖ, biết rằng ㅐ và ㅔ gần như cùng một âm trong lời nói nên phải nhớ chính tả của từng từ.' },
    { vi: 'Đọc ㅘ ㅝ ㅙ ㅞ ㅚ ㅟ theo quy luật ghép một nguyên âm nằm với một nguyên âm đứng.' },
    { vi: 'Đọc ㅢ theo ba trường hợp: đầu từ [의], sau phụ âm [ㅣ] và chữ 의 chỉ sở hữu thường nghe gần [에].' },
    { vi: 'Đọc và gõ mười lăm từ mới có nguyên âm ghép, từ 개, 노래 đến 회사, 가위, 귀.' },
  ], ...meta({ declaration: 'unit', item: 'h3' }),
};

export const lessons: readonly Lesson[] = [
  // ======================================================================================== D7 · 1
  {
    id: `ko:lesson:${aeE}`, stageId: STAGE, unitId: UNIT, order: 1, skill: 'ko:pronunciation',
    titles: { vi: 'Nguyên âm ghép ㅐ ㅔ ㅒ ㅖ', en: 'Compound vowels ㅐ ㅔ ㅒ ㅖ' },
    vocabIds: introducedBy(UNIT, aeE), reviewVocabIds: ids('gogi', 'keopi', 'sori'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học bốn nguyên âm ghép. Quy luật rất gọn: mỗi chữ là một nguyên âm cũ cộng thêm nét i ở bên phải. A cộng i thành chữ thứ nhất, eo cộng i thành chữ thứ hai, và hai chữ y cũng ghép tương tự.'),
          say('Điều khó nhất của bài: trong lời nói hiện nay, nhiều người đọc hai chữ đầu gần như giống nhau. Vì vậy bạn không cần cố nghe ra khác biệt, nhưng khi viết thì phải nhớ chính tả của từng từ. Nghe thử từng cặp, nguyên âm cũ rồi nguyên âm ghép.'),
          hangul('가, 개'),
          hangul('거, 게'),
          say('Chữ thứ nhất gần âm e, chữ thứ hai gần âm ê của tiếng Việt, nhưng đây chỉ là so sánh gần đúng. Hàm hạ ít hơn so với a, miệng hơi bẹt, môi không tròn. Mỗi chữ là một âm, đừng đọc rời thành hai âm.'),
          say('Hai chữ còn lại thêm âm lướt y ở đầu: bắt đầu bằng i rồi mới đến e.'),
          hangul('얘, 예'),
          say('Giờ bốn từ mới, nhớ theo mặt chữ. Con chó.'),
          hangul('개, 개'),
          say('Bài hát.'),
          hangul('노래, 노래'),
          say('Đồng hồ.'),
          hangul('시계, 시계'),
          say('Thế giới.'),
          hangul('세계, 세계'),
          say('Giờ bạn bấm Nghe từng ví dụ và đọc theo. Với hai từ chó và thế giới, hãy nhìn kỹ chữ để nhớ chính tả.'),
        ],
      }),
      objective({ text: 'Nhận ra và đọc bốn nguyên âm ㅐ ㅔ ㅒ ㅖ; biết rằng ㅐ và ㅔ nghe gần giống nhau nên phải nhớ chính tả; đọc và gõ bốn từ 개, 노래, 시계, 세계.' }),
      explain({
        text: 'Bốn nguyên âm mới đều là nguyên âm cũ thêm một nét ㅣ ở bên phải: ㅏ + ㅣ = ㅐ, ㅓ + ㅣ = ㅔ, ㅑ + ㅣ = ㅒ, ㅕ + ㅣ = ㅖ. ' +
          'Cách viết RR: ㅐ là ae, ㅔ là e, ㅒ là yae, ㅖ là ye; mỗi chữ là một âm, ae không đọc rời thành “a” rồi “e”. ' +
          'Điều khó nhất của bài: trong lời nói hiện nay, nhiều người đọc ㅐ và ㅔ gần như giống nhau. Vì vậy bạn không cần cố nghe ra khác biệt, nhưng khi viết thì phải nhớ chính tả của từng từ: “chó” là 개 (ㅐ), “thế giới” là 세계 (ㅔ và ㅖ). ' +
          'Bốn từ mới: 개 (gae) chó, 노래 (norae) bài hát, 시계 (sigye) đồng hồ, 세계 (segye) thế giới. ' +
          'Chữ 계 trong 시계 và 세계 có ㅖ; nhiều người đọc nó gần như 게, còn chính tả vẫn viết 계.',
      }),
      example({ text: '가 개 거 게', translation: 'Từng cặp: ㅏ → ㅐ và ㅓ → ㅔ.', transcription: '[가 개 거 게] ga gae geo ge' }),
      example({ text: '배 베 해 헤', translation: 'ㅂ và ㅎ ghép với ㅐ rồi ㅔ.', transcription: '[배 베 해 헤] bae be hae he' }),
      example({ text: '얘 예', translation: 'ㅒ và ㅖ: ㅐ và ㅔ thêm âm lướt “y” ở đầu.', transcription: '[얘 예] yae ye' }),
      example({
        text: '개 / 노래', translation: 'chó / bài hát', transcription: '[개 노래] gae norae', vocabIds: ids('gae', 'norae'),
      }),
      example({
        text: '시계 / 세계', translation: 'đồng hồ / thế giới', transcription: '[시계 세계] sigye segye', vocabIds: ids('sigye', 'segye'),
      }),
      mistake({
        wrong: '개 → [가이]', right: '개 → [개]',
        text: 'Khối 개 chỉ có một âm: ㅐ đọc liền một hơi, không tách thành hai âm tiết “ga” và “i”. Nghe lại nhiều lần để quen một khối một nhịp.',
      }),
      tip({
        variant: 'pattern',
        text: 'Cách ghép: ㅐ là ㅏ + ㅣ, ㅔ là ㅓ + ㅣ, ㅒ là ㅑ + ㅣ, ㅖ là ㅕ + ㅣ. Chỉ cần nhìn ra nguyên âm cũ và nét ㅣ thêm vào bên phải. ' +
          'Vì ㅐ và ㅔ nghe gần giống nhau, hãy nhớ từ theo mặt chữ: “chó” là 개 (ㅐ), “thế giới” là 세계 (ㅔ).',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt ngón tay dưới cằm, đọc 아 rồi 애: ở 애 hàm hạ ít hơn và miệng hơi bẹt sang hai bên, môi không tròn. 에 cũng vậy, nên hai âm gần nhau. ' +
          'Với ㅒ và ㅖ, bắt đầu bằng âm lướt “i” rồi mới đến ㅐ hoặc ㅔ.',
      }),
      tip({
        variant: 'compare',
        text: 'So với tiếng Việt: ㅐ gần “e” và ㅔ gần “ê”, nhưng người Hàn thường đọc hai chữ này gần như nhau, nên đừng cố tách “e” với “ê” khi nghe. Đây chỉ là so sánh gần đúng.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Viết hoặc gõ từng từ mới ba lần, nhìn mặt chữ để nhớ chỗ nào là ㅐ, chỗ nào là ㅔ, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${aeE}-compose-nae`, prompt: 'ㄴ + ㅐ tạo thành khối nào?',
        options: ['나', '내', '니'], correctIndex: 1,
        explanation: 'ㅐ đứng bên phải ㄴ: 내 (nae). 나 có ㅏ và 니 có ㅣ.',
      }),
      choice({
        key: `${aeE}-meaning-dog`, prompt: 'Chọn từ có nghĩa “chó”.',
        options: ['노래', '시계', '개'], correctIndex: 2, vocabIds: ids('gae', 'norae', 'sigye'),
        explanation: '개 (gae) là chó. 노래 (norae) là bài hát; 시계 (sigye) là đồng hồ.',
      }),
      choice({
        key: `${aeE}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 시계 / 세계 / 노래.',
        options: [vi('đồng hồ / thế giới / bài hát'), vi('thế giới / bài hát / đồng hồ'), vi('bài hát / đồng hồ / thế giới')], correctIndex: 0,
        vocabIds: ids('sigye', 'segye', 'norae'),
        explanation: '시계 là đồng hồ, 세계 là thế giới, 노래 là bài hát.',
      }),
      choice({
        key: `${aeE}-spelling-world`, prompt: 'Chọn cách viết đúng của từ “thế giới” (đọc `segye`).',
        options: ['세게', '세계', '새계'], correctIndex: 1, vocabIds: ids('segye'),
        explanation: 'Thế giới viết là 세계: 세 có ㅔ, 계 có ㅖ. Các cách viết khác chỉ khác nét ㅣ hoặc ㅔ/ㅐ nên phải nhớ mặt chữ.',
      }),
      choice({
        key: `${aeE}-listen-song`, prompt: LISTEN_WORD,
        options: ['노래', '다리', '시계'], correctIndex: 0, vocabIds: ids('norae', 'dari', 'sigye'),
        listen: { speak: '노래', fallback: 'Chọn từ đọc là `norae`.' },
        explanation: 'Từ là 노래 (norae), hai nhịp: no, rae. 다리 (dari) và 시계 (sigye) có âm khác hẳn.',
      }),
      typed({
        key: `${aeE}-type-song`, prompt: 'Gõ từ “bài hát” bằng Hangul.',
        answers: ['노래'], mode: 'hangul', vocabIds: ids('norae'),
        explanation: '노래 (norae) là bài hát: 노 (ㄴ + ㅗ) rồi 래 (ㄹ + ㅐ).',
      }),
      typed({
        key: `${aeE}-type-dog-clock`, prompt: 'Gõ hai từ theo thứ tự: “chó” rồi “đồng hồ”.',
        answers: ['개 시계'], mode: 'hangul', vocabIds: ids('gae', 'sigye'),
        explanation: '개 (chó) rồi 시계 (đồng hồ). Dùng ㅐ cho 개 và ㅖ cho 계.',
      }),
      typed({
        key: `${aeE}-letter-of-sae`, prompt: 'Nguyên âm của khối 새 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅐ'], mode: 'jamo',
        explanation: '새 gồm ㅅ và nguyên âm ㅐ (ㅏ thêm ㅣ). Trên bàn phím 2-Set, ㅐ là phím O.',
      }),
      choice({
        key: `${aeE}-review-meat`, prompt: 'Ôn ngày 3: chọn từ có nghĩa “thịt”.',
        options: ['소리', '나무', '고기'], correctIndex: 2, vocabIds: ids('gogi', 'sori', 'namu'),
        explanation: '고기 (gogi) là thịt. 소리 là âm thanh, tiếng; 나무 là cây, gỗ.',
      }),
      typed({
        key: `${aeE}-review-type-coffee`, prompt: 'Ôn ngày 5: gõ từ “cà phê” bằng Hangul.',
        answers: ['커피'], mode: 'hangul', vocabIds: ids('keopi'),
        explanation: '커피 (keopi) là cà phê: 커 (ㅋ bật hơi + ㅓ) rồi 피 (ㅍ bật hơi + ㅣ).',
      }),
    ], ...meta({ declaration: 'lessons', item: aeE }),
  },
  // ======================================================================================== D7 · 2
  {
    id: `ko:lesson:${wVowels}`, stageId: STAGE, unitId: UNIT, order: 2, skill: 'ko:pronunciation',
    titles: { vi: 'Nguyên âm ghép ㅘ ㅝ ㅙ ㅞ ㅚ ㅟ', en: 'Compound vowels ㅘ ㅝ ㅙ ㅞ ㅚ ㅟ' },
    vocabIds: introducedBy(UNIT, wVowels), reviewVocabIds: ids('radio', 'tomato'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học sáu nguyên âm ghép với âm lướt w. Quy luật: ghép một nguyên âm nằm, tức là o hoặc u, với một nguyên âm đứng. Nét ngắn của hai nguyên âm phải cùng phía: o có nét ngắn hướng lên và đi với a, u có nét ngắn hướng xuống và đi với eo.'),
          say('Đọc như một âm liền: môi tròn trước, rồi mở ra. Soi gương và thử. Chữ thứ nhất gần âm oa trong hoa.'),
          hangul('와, 와'),
          say('Chữ thứ hai gần âm uơ, môi tròn rồi mở ra không tròn.'),
          hangul('워, 워'),
          say('Chữ có nguyên âm u cộng i gần âm uy. Giữ môi hơi tròn, đừng bẹt môi từ đầu.'),
          hangul('휘, 휘'),
          say('Ba chữ còn lại thêm i vào các chữ trên, và nhiều người đọc gần như nhau, gần âm uê. Bạn cứ nhớ chúng theo mặt chữ. Nghe cả ba.'),
          hangul('왜, 웨, 외'),
          say('Giờ bốn từ mới. Quả táo.'),
          hangul('사과, 사과'),
          say('Bánh kẹo.'),
          hangul('과자, 과자'),
          say('Cái gì.'),
          hangul('뭐, 뭐'),
          say('Và tại sao.'),
          hangul('왜, 왜'),
          say('Giờ bạn bấm Nghe từng ví dụ, rồi đọc to từng khối và đối chiếu.'),
        ],
      }),
      objective({ text: 'Đọc sáu nguyên âm ghép ㅘ ㅝ ㅙ ㅞ ㅚ ㅟ theo quy luật ghép; phân biệt khi nghe ㅘ, ㅝ, ㅟ với nguyên âm đơn; đọc và gõ bốn từ 사과, 과자, 뭐, 왜.' }),
      explain({
        text: 'Sáu nguyên âm này ghép một nguyên âm nằm (ㅗ hoặc ㅜ) với một nguyên âm đứng: ㅗ + ㅏ = ㅘ, ㅜ + ㅓ = ㅝ, ㅗ + ㅐ = ㅙ, ㅜ + ㅔ = ㅞ, ㅗ + ㅣ = ㅚ, ㅜ + ㅣ = ㅟ. ' +
          'RR viết lần lượt wa, wo, wae, we, oe, wi. Trong khối, phụ âm ở góc trên bên trái, nguyên âm nằm ở dưới phụ âm và nguyên âm đứng ở bên phải: 과 (gwa), 화 (hwa). ' +
          'Đọc như một âm liền: môi tròn trước, rồi mở ra. ㅘ gần “oa”, ㅝ gần “uơ”, ㅟ gần “uy”. ' +
          'Ba chữ ㅙ, ㅞ, ㅚ nhiều người đọc gần như nhau (gần “uê”), nên bạn cứ nhớ chính tả, giống như ㅐ và ㅔ. ' +
          'Bốn từ mới: 사과 (sagwa) táo, 과자 (gwaja) bánh kẹo, 뭐 (mwo) cái gì, 왜 (wae) tại sao.',
      }),
      example({
        text: '화 훠 홰 훼 회 휘', translation: 'ㅎ ghép với sáu nguyên âm ghép.', transcription: '[화 훠 홰 훼 회 휘] hwa hwo hwae hwe hoe hwi',
      }),
      example({ text: 'ㅗ + ㅏ = 와', translation: 'ㅗ nằm ghép ㅏ đứng: đọc wa.', transcription: '[와] wa' }),
      example({ text: 'ㅜ + ㅓ = 워', translation: 'ㅜ nằm ghép ㅓ đứng: đọc wo.', transcription: '[워] wo' }),
      example({
        text: '사과 / 과자', translation: 'táo / bánh kẹo', transcription: '[사과 과자] sagwa gwaja', vocabIds: ids('sagwa', 'gwaja'),
      }),
      example({
        text: '뭐 / 왜', translation: 'cái gì / tại sao', transcription: '[뭐 왜] mwo wae', vocabIds: ids('mwo', 'wae'),
      }),
      mistake({
        wrong: '워 → [우어]', right: '워 → [워]',
        text: 'Khối 워 là một âm: môi tròn như u rồi mở ra ngay, nối liền trong một nhịp. Không đọc thành hai âm tiết “u” và “eo” cách nhau.',
      }),
      tip({
        variant: 'pattern',
        text: 'Quy luật ghép: nguyên âm nằm ghép với nguyên âm đứng cùng “phía” nét ngắn. ㅗ có nét ngắn hướng lên và đi với ㅏ (nét ngắn hướng phải); ' +
          'ㅜ có nét ngắn hướng xuống và đi với ㅓ (nét ngắn hướng trái). Vì vậy có ㅘ = ㅗ + ㅏ và ㅝ = ㅜ + ㅓ. ' +
          'ㅙ, ㅞ thêm ㅣ vào ㅘ, ㅝ; ㅚ và ㅟ ghép ㅗ hoặc ㅜ với ㅣ.',
      }),
      tip({
        variant: 'articulation',
        text: 'Soi gương, đọc 오 rồi 아 thật nhanh và nối liền: môi tròn rồi mở ra, thành 와. Với 우 + 어, môi tròn rồi mở ra không tròn, thành 워. ' +
          'Với 휘, giữ môi hơi tròn và kéo lưỡi lên về phía trước ở cuối; nếu thấy môi bẹt hẳn từ đầu thì bạn đang đọc 히.',
      }),
      tip({
        variant: 'compare',
        text: 'So với tiếng Việt: ㅘ gần “oa” (như trong “hoa”), ㅝ gần “uơ”, ㅟ gần “uy”, còn ㅚ gần “uê”. Đây chỉ là so sánh gần đúng, nên hãy nghe lại ví dụ rồi đối chiếu.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to sáu khối ㅎ ở ví dụ đầu, mỗi khối một nhịp, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${wVowels}-compose-hwa`, prompt: 'ㅎ + ㅘ tạo thành khối nào?',
        options: ['회', '화', '후'], correctIndex: 1,
        explanation: 'ㅘ (ㅗ + ㅏ) nằm dưới và bên phải ㅎ: 화 (hwa). 회 có ㅚ và 후 có ㅜ.',
      }),
      choice({
        key: `${wVowels}-meaning-apple`, prompt: 'Chọn từ có nghĩa “táo”.',
        options: ['사과', '과자', '왜'], correctIndex: 0, vocabIds: ids('sagwa', 'gwaja', 'wae'),
        explanation: '사과 (sagwa) là táo. 과자 (gwaja) là bánh kẹo; 왜 (wae) là tại sao.',
      }),
      choice({
        key: `${wVowels}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 과자 / 뭐 / 사과.',
        options: [vi('táo / bánh kẹo / cái gì'), vi('cái gì / táo / bánh kẹo'), vi('bánh kẹo / cái gì / táo')], correctIndex: 2,
        vocabIds: ids('gwaja', 'mwo', 'sagwa'),
        explanation: '과자 là bánh kẹo, 뭐 là cái gì, 사과 là táo.',
      }),
      choice({
        key: `${wVowels}-meaning-why`, prompt: 'Chọn từ có nghĩa “tại sao”.',
        options: ['과자', '왜', '뭐'], correctIndex: 1, vocabIds: ids('wae', 'gwaja', 'mwo'),
        explanation: '왜 (wae) là tại sao. 과자 là bánh kẹo; 뭐 (mwo) là cái gì.',
      }),
      choice({
        key: `${wVowels}-listen-snack`, prompt: LISTEN_WORD,
        options: ['사과', '가수', '과자'], correctIndex: 2, vocabIds: ids('gwaja', 'sagwa', 'gasu'),
        listen: { speak: '과자', fallback: 'Chọn từ đọc là `gwaja`.' },
        explanation: 'Từ là 과자 (gwaja): gwa rồi ja. 사과 (sagwa) bắt đầu bằng sa; 가수 (gasu) không có ㅘ.',
      }),
      typed({
        key: `${wVowels}-type-what`, prompt: 'Gõ từ “cái gì” bằng Hangul.',
        answers: ['뭐'], mode: 'hangul', vocabIds: ids('mwo'),
        explanation: '뭐 (mwo) là cái gì: ㅁ ở trên bên trái, ㅝ (ㅜ + ㅓ) ở dưới và bên phải.',
      }),
      typed({
        key: `${wVowels}-listen-apple`, prompt: LISTEN_WORD.replace('chọn từ', 'gõ từ').replace('nghe thấy.', 'nghe thấy bằng Hangul.'),
        answers: ['사과'], mode: 'hangul', vocabIds: ids('sagwa'),
        listen: { speak: '사과', fallback: 'Gõ Hangul cho từ đọc là `sagwa`.' },
        explanation: '사과 (sagwa) là táo: 사 rồi 과 (ㄱ + ㅘ).',
      }),
      typed({
        key: `${wVowels}-type-gwa`, prompt: 'Gõ khối Hangul đọc là `gwa`.',
        answers: ['과'], mode: 'hangul',
        explanation: '과 đọc là gwa: ㄱ ở góc trên bên trái, ㅘ (ㅗ + ㅏ) ở dưới và bên phải.',
      }),
      choice({
        key: `${wVowels}-review-tomato`, prompt: 'Ôn ngày 5: chọn từ có nghĩa “cà chua”.',
        options: ['토마토', '라디오', '기차'], correctIndex: 0, vocabIds: ids('tomato', 'radio', 'gicha'),
        explanation: '토마토 (tomato) là cà chua. 라디오 là đài radio; 기차 là tàu hỏa.',
      }),
      typed({
        key: `${wVowels}-review-type-radio`, prompt: 'Ôn ngày 4: gõ từ “đài radio” bằng Hangul.',
        answers: ['라디오'], mode: 'hangul', vocabIds: ids('radio'),
        explanation: '라디오 (radio): 라 (ㄹ + ㅏ), 디 (ㄷ + ㅣ), 오 (ㅇ + ㅗ).',
      }),
    ], ...meta({ declaration: 'lessons', item: wVowels }),
  },
  // ======================================================================================== D8 · 1
  {
    id: `ko:lesson:${uiLesson}`, stageId: STAGE, unitId: UNIT, order: 3, skill: 'ko:pronunciation',
    titles: { vi: 'Nguyên âm ㅢ và ba cách đọc', en: 'The vowel ㅢ and its three readings' },
    vocabIds: introducedBy(UNIT, uiLesson), reviewVocabIds: ids('appa', 'oppa', 'tokki', 'podo'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học một chữ duy nhất, ghép từ u và i, nhưng có ba cách đọc. Mẹo để nhớ là nhìn vị trí trong từ.'),
          say('Cách một: ở đầu từ, đọc đủ cả hai phần, môi bẹt từ đầu đến cuối, gần âm ưi trong từ gửi. Ghế.'),
          hangul('의자, 의자'),
          say('Bác sĩ.'),
          hangul('의사, 의사'),
          say('Cách hai: sau một phụ âm, chữ này đọc thành i. Bây giờ bạn sẽ nghe hai khối. Khối thứ nhất là dạng viết, khối thứ hai là dạng đọc.'),
          hangul('희, 히'),
          say('Chữ viết là khối thứ nhất, nhưng người Hàn đọc như khối thứ hai. Ví dụ nữa.'),
          hangul('늬, 니'),
          say('Cách ba: chữ này khi mang nghĩa của, tức sở hữu, thường nghe gần âm e. Nghe dạng viết rồi dạng đọc.'),
          hangul('아이의, 아이에'),
          say('Ở bài này bạn chỉ cần nhận ra chữ, chưa cần tự đọc. Ba trường hợp, ba vị trí, nên không cần nhớ từng từ riêng.'),
          say('Giờ bạn bấm Nghe từng ví dụ, và chú ý ví dụ nào là dạng viết, ví dụ nào là dạng đọc.'),
        ],
      }),
      objective({ text: 'Đọc ㅢ theo ba trường hợp: đầu từ [의], sau phụ âm [ㅣ], và nhận ra chữ 의 chỉ sở hữu thường nghe gần [에]; đọc và gõ hai từ 의자, 의사.' }),
      explain({
        text: 'ㅢ ghép ㅡ và ㅣ, RR viết là ui. Chữ này có ba cách đọc, và vị trí trong từ cho biết dùng cách nào. ' +
          '(1) Ở đầu từ, đọc đủ [의]: ㅡ rồi ㅣ liền một hơi, như trong 의자 (uija) ghế và 의사 (uisa) bác sĩ. ' +
          '(2) Sau một phụ âm, đọc thành [ㅣ]: 희 đọc là [히], 늬 đọc là [니]. ' +
          '(3) Chữ 의 mang nghĩa “của” (sở hữu) thường nghe gần [에], ví dụ 아이의 nghe gần [아이에]; ở bài này bạn chỉ cần nhận ra chữ, chưa cần tự đọc. ' +
          'Hai từ mới: 의자 (uija) ghế, 의사 (uisa) bác sĩ.',
      }),
      example({ text: 'ㅡ + ㅣ = 의', translation: 'ㅡ ghép ㅣ: ở đầu từ đọc đủ [의].', transcription: '[의] ui' }),
      example({
        text: '의자 / 의사', translation: 'ghế / bác sĩ', transcription: '[의자 의사] uija uisa', vocabIds: ids('uija', 'uisa'),
      }),
      example({ text: '희 / 늬', translation: 'sau phụ âm, ㅢ đọc thành [ㅣ].', transcription: '[히 니] hui nui' }),
      example({ text: '아이의', translation: 'của đứa trẻ: chữ 의 (của) thường nghe gần [에]; chỉ cần nhận ra.', transcription: '[아이에] aiui' }),
      mistake({
        wrong: '의자 → [이자]', right: '의자 → [의자]',
        text: 'Ở đầu từ, ㅢ đọc đủ [의], không bỏ ㅡ. Chỉ khi ㅢ đứng sau một phụ âm (희) mới đọc thành [ㅣ].',
      }),
      tip({
        variant: 'pattern',
        text: 'Nhìn vị trí để chọn cách đọc: đầu từ thì [의]; sau phụ âm thì [ㅣ]; chữ 의 nghĩa “của” thì thường nghe gần [에]. ' +
          'Ba trường hợp, ba vị trí, nên không cần nhớ từng từ riêng.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đọc 으 rồi lướt tới 이 trong cùng một hơi, môi bẹt từ đầu đến cuối (không tròn môi). Soi gương: khi đọc 의 môi chỉ kéo sang hai bên, không chúm lại.',
      }),
      tip({
        variant: 'compare',
        text: 'So với tiếng Việt: ㅢ gần “ưi” (như trong “gửi”), nhưng không có dấu thanh. Đây chỉ là so sánh gần đúng, nên hãy nghe lại ví dụ rồi đối chiếu.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to 의자, 의사, rồi 희, và tự nói “đầu từ” hay “sau phụ âm” trước khi bấm Nghe.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${uiLesson}-meaning-chair`, prompt: 'Chọn từ có nghĩa “ghế”.',
        options: ['의사', '의자', '나무'], correctIndex: 1, vocabIds: ids('uisa', 'uija', 'namu'),
        explanation: '의자 (uija) là ghế. 의사 (uisa) là bác sĩ; 나무 (namu) là cây, gỗ.',
      }),
      choice({
        key: `${uiLesson}-initial-reading`, prompt: 'Chữ 의 ở đầu từ 의자 đọc thế nào?',
        options: ['[의]', '[이]', '[에]'], correctIndex: 0, vocabIds: ids('uija'),
        explanation: 'Ở đầu từ, ㅢ đọc đủ [의]: ㅡ rồi ㅣ liền một hơi. [이] chỉ dùng sau phụ âm; [에] là cách nghe của chữ 의 mang nghĩa “của”.',
      }),
      choice({
        key: `${uiLesson}-after-consonant`, prompt: 'Khối 희 (ㅎ + ㅢ) đọc thế nào?',
        options: ['[희]', '[하]', '[히]'], correctIndex: 2,
        explanation: 'Sau một phụ âm, ㅢ đọc thành [ㅣ]: 희 đọc là [히]. Đầu từ mới đọc đủ [의].',
      }),
      choice({
        key: `${uiLesson}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 의자 / 의사 / 아이.',
        options: [vi('bác sĩ / ghế / đứa trẻ'), vi('ghế / bác sĩ / đứa trẻ'), vi('đứa trẻ / ghế / bác sĩ')], correctIndex: 1,
        vocabIds: ids('uija', 'uisa', 'ai'),
        explanation: '의자 là ghế, 의사 là bác sĩ, 아이 là đứa trẻ.',
      }),
      choice({
        key: `${uiLesson}-listen-doctor`, prompt: LISTEN_WORD,
        options: ['의자', '아이', '의사'], correctIndex: 2, vocabIds: ids('uisa', 'uija', 'ai'),
        listen: { speak: '의사', fallback: 'Chọn từ đọc là `uisa`.' },
        explanation: 'Từ là 의사 (uisa): ui rồi sa. 의자 (uija) có khối sau là ja; 아이 (ai) không có ㅢ.',
      }),
      typed({
        key: `${uiLesson}-type-doctor`, prompt: 'Gõ từ “bác sĩ” bằng Hangul.',
        answers: ['의사'], mode: 'hangul', vocabIds: ids('uisa'),
        explanation: '의사 (uisa) là bác sĩ: 의 (ㅇ + ㅢ) rồi 사 (ㅅ + ㅏ).',
      }),
      typed({
        key: `${uiLesson}-listen-chair`, prompt: LISTEN_WORD.replace('chọn từ', 'gõ từ').replace('nghe thấy.', 'nghe thấy bằng Hangul.'),
        answers: ['의자'], mode: 'hangul', vocabIds: ids('uija'),
        listen: { speak: '의자', fallback: 'Gõ Hangul cho từ đọc là `uija`.' },
        explanation: '의자 (uija) là ghế: 의 rồi 자 (ㅈ + ㅏ).',
      }),
      typed({
        key: `${uiLesson}-letter-of-ui`, prompt: 'Nguyên âm của khối 의 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅢ'], mode: 'jamo',
        explanation: '의 gồm ㅇ im lặng và nguyên âm ㅢ (ㅡ + ㅣ). Trên bàn phím 2-Set, gõ phím M rồi L.',
      }),
      choice({
        key: `${uiLesson}-review-words-match-family`, prompt: 'Ôn ngày 6: chọn dòng ghép đúng nghĩa: 아빠 / 오빠 / 토끼.',
        options: [vi('bố, ba / anh trai / thỏ'), vi('anh trai / thỏ / bố, ba'), vi('thỏ / bố, ba / anh trai')], correctIndex: 0,
        vocabIds: ids('appa', 'oppa', 'tokki'),
        explanation: '아빠 là bố, ba; 오빠 là anh trai (em gái gọi); 토끼 là thỏ.',
      }),
      typed({
        key: `${uiLesson}-review-type-grape`, prompt: 'Ôn ngày 5: gõ từ “nho” bằng Hangul.',
        answers: ['포도'], mode: 'hangul', vocabIds: ids('podo'),
        explanation: '포도 (podo) là nho: 포 (ㅍ bật hơi + ㅗ) rồi 도 (ㄷ + ㅗ).',
      }),
    ], ...meta({ declaration: 'lessons', item: uiLesson }),
  },
  // ======================================================================================== D8 · 2
  {
    id: `ko:lesson:${words}`, stageId: STAGE, unitId: UNIT, order: 4, skill: 'ko:hangul',
    titles: { vi: 'Đọc từ có nguyên âm ghép', en: 'Reading words with compound vowels' },
    vocabIds: introducedBy(UNIT, words), reviewVocabIds: ids('kkori', 'kkachi', 'ajeossi', 'gicha'),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn đọc năm từ có nguyên âm ghép. Không có quy luật mới: nguyên âm ghép chiếm phần dưới và bên phải của khối, phụ âm ở trên bên trái. Bạn vẫn dùng công thức cũ: tìm nguyên âm, rồi đọc phụ âm và nguyên âm liền một hơi.'),
          say('Từ thứ nhất nghĩa là công ty. Chú ý khối đầu có nguyên âm ghép, không phải o đơn.'),
          hangul('회사, 회사'),
          say('Từ thứ hai nghĩa là con lợn.'),
          hangul('돼지, 돼지'),
          say('Từ thứ ba nghĩa là cái kéo.'),
          hangul('가위, 가위'),
          say('Từ thứ tư nghĩa là cái tai.'),
          hangul('귀, 귀'),
          say('Từ cuối nghĩa là phía trên. Chữ này còn có nghĩa khác là dạ dày, nhưng nghĩa của bài này là phía trên.'),
          hangul('위, 위'),
          say('Giờ bạn bấm Nghe từng từ, đọc theo, rồi làm bài ghép nghĩa.'),
        ],
      }),
      objective({ text: 'Đọc nhanh từ có nguyên âm ghép; đọc, ghép nghĩa và gõ năm từ 회사 (công ty), 돼지 (lợn), 가위 (cái kéo), 귀 (tai), 위 (phía trên).' }),
      explain({
        text: 'Nguyên âm ghép vẫn theo công thức đọc khối cũ: tìm nguyên âm, rồi đọc phụ âm và nguyên âm liền một hơi. Nguyên âm ghép chiếm phần dưới và bên phải của khối, như 회 (hoe), 돼 (dwae), 위 (wi). ' +
          'Năm từ mới: 회사 (hoesa) công ty, 돼지 (dwaeji) lợn, 가위 (gawi) cái kéo, 귀 (gwi) tai, 위 (wi) phía trên. ' +
          'Hãy nhớ 회 có ㅚ, không phải ㅗ: 회사 không đọc là [호사]. ' +
          'Chữ 위 còn có nghĩa khác (dạ dày); nghĩa “phía trên” là nghĩa của bài này.',
      }),
      example({
        text: '회사 / 돼지', translation: 'công ty / lợn', transcription: '[회사 돼지] hoesa dwaeji', vocabIds: ids('hoesa', 'dwaeji'),
      }),
      example({
        text: '가위 / 귀', translation: 'cái kéo / tai', transcription: '[가위 귀] gawi gwi', vocabIds: ids('gawi', 'gwi'),
      }),
      example({ text: '돼 / 지 → 돼지', translation: 'Hai khối ghép thành một từ: lợn.', transcription: '[돼지] dwaeji' }),
      example({ text: '위', translation: 'phía trên, trên', transcription: '[위] wi', vocabIds: ids('wi') }),
      mistake({
        wrong: '회사 → [호사]', right: '회사 → [회사]',
        text: 'Khối 회 có ㅚ, không phải ㅗ: môi tròn rồi mở ra, gần “uê”. 호 mới là ho. Hai khối này khác nhau cả khi viết lẫn khi đọc.',
      }),
      tip({
        variant: 'pattern',
        text: 'Đọc mọi khối có nguyên âm ghép theo cùng một công thức: (1) tìm nguyên âm ghép ở dưới và bên phải; (2) phụ âm ở trên bên trái; (3) đọc phụ âm rồi nguyên âm liền một hơi. ' +
          'Nhờ vậy 회, 돼, 위 chỉ khác nhau ở nguyên âm.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che nghĩa tiếng Việt, đọc to từng từ và nói nghĩa trước khi kiểm tra, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${words}-meaning-ear`, prompt: 'Chọn từ có nghĩa “tai”.',
        options: ['위', '귀', '가위'], correctIndex: 1, vocabIds: ids('wi', 'gwi', 'gawi'),
        explanation: '귀 (gwi) là tai. 위 (wi) là phía trên; 가위 (gawi) là cái kéo.',
      }),
      choice({
        key: `${words}-meaning-company`, prompt: 'Chọn từ có nghĩa “công ty”.',
        options: ['돼지', '의사', '회사'], correctIndex: 2, vocabIds: ids('dwaeji', 'uisa', 'hoesa'),
        explanation: '회사 (hoesa) là công ty. 돼지 (dwaeji) là lợn; 의사 (uisa) là bác sĩ.',
      }),
      choice({
        key: `${words}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 가위 / 돼지 / 위.',
        options: [vi('cái kéo / lợn / phía trên'), vi('lợn / phía trên / cái kéo'), vi('phía trên / cái kéo / lợn')], correctIndex: 0,
        vocabIds: ids('gawi', 'dwaeji', 'wi'),
        explanation: '가위 là cái kéo, 돼지 là lợn, 위 là phía trên.',
      }),
      choice({
        key: `${words}-listen-pig`, prompt: LISTEN_WORD,
        options: ['회사', '돼지', '의자'], correctIndex: 1, vocabIds: ids('dwaeji', 'hoesa', 'uija'),
        listen: { speak: '돼지', fallback: 'Chọn từ đọc là `dwaeji`.' },
        explanation: 'Từ là 돼지 (dwaeji): dwae rồi ji. 회사 (hoesa) và 의자 (uija) có âm đầu khác.',
      }),
      typed({
        key: `${words}-type-scissors`, prompt: 'Gõ từ “cái kéo” bằng Hangul.',
        answers: ['가위'], mode: 'hangul', vocabIds: ids('gawi'),
        explanation: '가위 (gawi) là cái kéo: 가 (ㄱ + ㅏ) rồi 위 (ㅇ + ㅟ).',
      }),
      typed({
        key: `${words}-listen-ear`, prompt: LISTEN_WORD.replace('chọn từ', 'gõ từ').replace('nghe thấy.', 'nghe thấy bằng Hangul.'),
        answers: ['귀'], mode: 'hangul', vocabIds: ids('gwi'),
        listen: { speak: '귀', fallback: 'Gõ Hangul cho từ đọc là `gwi`.' },
        explanation: '귀 (gwi) là tai: ㄱ ở trên bên trái, ㅟ (ㅜ + ㅣ) ở dưới và bên phải.',
      }),
      typed({
        key: `${words}-type-company-pig`, prompt: 'Gõ hai từ theo thứ tự: “công ty” rồi “lợn”.',
        answers: ['회사 돼지'], mode: 'hangul', vocabIds: ids('hoesa', 'dwaeji'),
        explanation: '회사 (công ty) rồi 돼지 (lợn).',
      }),
      typed({
        key: `${words}-letter-of-wi`, prompt: 'Nguyên âm của khối 위 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅟ'], mode: 'jamo', vocabIds: ids('wi'),
        explanation: '위 gồm ㅇ im lặng và nguyên âm ㅟ (ㅜ + ㅣ). Trên bàn phím 2-Set, gõ phím N rồi L.',
      }),
      choice({
        key: `${words}-review-words-match`, prompt: 'Ôn ngày 6: chọn dòng ghép đúng nghĩa: 꼬리 / 까치 / 아저씨.',
        options: [vi('đuôi / chim ác là / chú, bác'), vi('chú, bác / đuôi / chim ác là'), vi('chim ác là / chú, bác / đuôi')], correctIndex: 0,
        vocabIds: ids('kkori', 'kkachi', 'ajeossi'),
        explanation: '꼬리 là đuôi, 까치 là chim ác là, 아저씨 là chú, bác (đàn ông).',
      }),
      typed({
        key: `${words}-review-type-train`, prompt: 'Ôn ngày 5: gõ từ “tàu hỏa” bằng Hangul.',
        answers: ['기차'], mode: 'hangul', vocabIds: ids('gicha'),
        explanation: '기차 (gicha) là tàu hỏa: 기 (ㄱ nhẹ + ㅣ) rồi 차 (ㅊ bật hơi + ㅏ).',
      }),
    ], ...meta({ declaration: 'lessons', item: words }),
  },
];

/** Explicit unit schedule: D7 and D8, two main lessons each; D8 closes with the unit checkpoint. */
export const schedule: readonly ScheduleRow[] = [
  { day: 7, mainLessons: [aeE, wVowels], sideQuests: [],
    test: { slug: 'h3-day7', kind: 'daily', reviewVocabIds: ids('appa', 'tokki', 'kkachi'), warmUp: false } },
  { day: 8, mainLessons: [uiLesson, words], sideQuests: [],
    test: { slug: 'h3-day8', kind: 'unit', warmUp: false,
      reviewVocabIds: ids('sigye', 'segye', 'gae', 'norae', 'sagwa', 'gwaja', 'mwo', 'wae', 'appa', 'oppa', 'kkori', 'kkachi', 'ajeossi', 'tokki', 'ko', 'pyo') } },
];
assertSchedule(schedule, 7);

const BASE = 'ㅇㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠㄴㅁㄹㄱㄷㅂㅅㅈㅎㅋㅌㅍㅊㄲㄸㅃㅆㅉ';
const AE = `${BASE}ㅐㅔㅒㅖ`;
const W = `${AE}ㅘㅝㅙㅞㅚㅟ`;
const UI = `${W}ㅢ`;

/** Letters taught up to the end of each lesson (cumulative); same contract as in h2.ts (rule D13). */
export const taughtJamoAfter: Readonly<Record<string, string>> = {
  [aeE]: AE, [wVowels]: W, [uiLesson]: UI, [words]: UI,
};

/** Taught letters for a question of this unit: by lesson slug for practice, by the day's last lesson for a test. */
export function taughtJamoFor(question: Question): string | undefined {
  const practice = Object.keys(taughtJamoAfter).find((slug) => question.id.startsWith(`ko:question:${slug}-`));
  if (practice !== undefined) return taughtJamoAfter[practice];
  const row = schedule.find(({ test }) => question.id.startsWith(`ko:assessment:${test.slug}-`));
  return row === undefined ? undefined : taughtJamoAfter[row.mainLessons[row.mainLessons.length - 1]!];
}

function daily({ question, day, category }: { question: Question; day: number; category: QuestionCategory }): Question {
  return placeAssessment({ question, row: schedule.find((row) => row.day === day)!, category, unitId: UNIT, meta });
}

// New directions and answers: no test answer or prompt repeats a practice question of the unit.
export const assessments: readonly Question[] = [
  // ---------------------------------------------------------------- Day 7 (4 / 3 / 3 review of days 5-6)
  daily({ day: 7, category: 'lesson-a', question: choice({
    key: 'h3-day7-a-compose-se', prompt: 'Ngày 7: ㅅ + ㅔ tạo thành khối nào?',
    options: ['새', '서', '세'], correctIndex: 2,
    explanation: 'ㅔ (ㅓ + ㅣ) đứng bên phải ㅅ: 세 (se). 새 có ㅐ và 서 có ㅓ.' }) }),
  daily({ day: 7, category: 'lesson-a', question: choice({
    key: 'h3-day7-a-listen-clock', prompt: 'Ngày 7: bấm nghe, rồi chọn từ bạn nghe được.',
    options: ['시계', '사과', '노래'], correctIndex: 0, vocabIds: ids('sigye', 'sagwa', 'norae'),
    listen: { speak: '시계', fallback: 'Chọn từ đọc là `sigye`.' },
    explanation: 'Từ là 시계 (sigye): si rồi gye. 사과 (sagwa) và 노래 (norae) có âm khác hẳn.' }) }),
  daily({ day: 7, category: 'lesson-a', question: typed({
    key: 'h3-day7-a-type-mae', prompt: 'Ngày 7: gõ khối Hangul đọc là `mae`.',
    answers: ['매'], mode: 'hangul',
    explanation: '매 đọc là mae: ㅁ + ㅐ (ㅏ thêm ㅣ) đứng bên phải.' }) }),
  daily({ day: 7, category: 'lesson-a', question: typed({
    key: 'h3-day7-a-type-song-world', prompt: 'Ngày 7: gõ hai từ theo thứ tự: “bài hát” rồi “thế giới”.',
    answers: ['노래 세계'], mode: 'hangul', vocabIds: ids('norae', 'segye'),
    explanation: '노래 (bài hát) rồi 세계 (thế giới).' }) }),
  daily({ day: 7, category: 'lesson-b', question: choice({
    key: 'h3-day7-b-meaning-what', prompt: 'Ngày 7: 뭐 có nghĩa là gì?',
    options: [vi('Cái gì'), vi('Tại sao'), vi('Táo')], correctIndex: 0, vocabIds: ids('mwo', 'wae', 'sagwa'),
    explanation: '뭐 (mwo) là cái gì. 왜 (wae) là tại sao; 사과 (sagwa) là táo.' }) }),
  daily({ day: 7, category: 'lesson-b', question: choice({
    key: 'h3-day7-b-block-hwo', prompt: 'Ngày 7: chọn khối đọc là `hwo`.',
    options: ['허', '훠', '휘'], correctIndex: 1,
    explanation: '훠 đọc là hwo: ㅎ + ㅝ (ㅜ + ㅓ). 허 (heo) là ㅓ đơn và 휘 (hwi) có ㅟ.' }) }),
  daily({ day: 7, category: 'lesson-b', question: typed({
    key: 'h3-day7-b-type-why-snack', prompt: 'Ngày 7: gõ hai từ theo thứ tự: “tại sao” rồi “bánh kẹo”.',
    answers: ['왜 과자'], mode: 'hangul', vocabIds: ids('wae', 'gwaja'),
    explanation: '왜 (tại sao) rồi 과자 (bánh kẹo).' }) }),
  daily({ day: 7, category: 'review', question: choice({
    key: 'h3-day7-review-tail', prompt: 'Ôn ngày 6: 꼬리 có nghĩa là gì?',
    options: [vi('Thỏ'), vi('Đuôi'), vi('Chim ác là')], correctIndex: 1, vocabIds: ids('kkori', 'tokki', 'kkachi'),
    explanation: '꼬리 (kkori) là đuôi. 토끼 là thỏ; 까치 là chim ác là.' }) }),
  daily({ day: 7, category: 'review', question: typed({
    key: 'h3-day7-review-type-dad', prompt: 'Ôn ngày 6: gõ từ “bố, ba” bằng Hangul.',
    answers: ['아빠'], mode: 'hangul', vocabIds: ids('appa'),
    explanation: '아빠 (appa) là bố, ba: 아 rồi 빠 (ㅃ căng + ㅏ).' }) }),
  daily({ day: 7, category: 'review', question: choice({
    key: 'h3-day7-review-magpie', prompt: 'Ôn ngày 6: 까치 có nghĩa là gì?',
    options: [vi('Đuôi'), vi('Chú, bác'), vi('Chim ác là')], correctIndex: 2, vocabIds: ids('kkachi'),
    explanation: '까치 (kkachi) là chim ác là. 꼬리 là đuôi; 아저씨 là chú, bác.' }) }),
  // ---------------------------------------------------------------- Day 8 checkpoint (4 / 4 / 12: D7 8, H2 4)
  daily({ day: 8, category: 'lesson-a', question: choice({
    key: 'h3-day8-a-meaning-chair', prompt: 'Ngày 8: 의자 có nghĩa là gì?',
    options: [vi('Bác sĩ'), vi('Ghế'), vi('Đứa trẻ')], correctIndex: 1, vocabIds: ids('uija', 'uisa', 'ai'),
    explanation: '의자 (uija) là ghế. 의사 là bác sĩ; 아이 là đứa trẻ.' }) }),
  daily({ day: 8, category: 'lesson-a', question: choice({
    key: 'h3-day8-a-after-consonant-ni', prompt: 'Ngày 8: khối 늬 (ㄴ + ㅢ) đọc thế nào?',
    options: ['[니]', '[늬]', '[나]'], correctIndex: 0,
    explanation: 'Sau một phụ âm, ㅢ đọc thành [ㅣ]: 늬 đọc là [니]. Đầu từ mới đọc đủ [의].' }) }),
  daily({ day: 8, category: 'lesson-a', question: typed({
    key: 'h3-day8-a-type-chair-doctor', prompt: 'Ngày 8: gõ hai từ theo thứ tự: “ghế” rồi “bác sĩ”.',
    answers: ['의자 의사'], mode: 'hangul', vocabIds: ids('uija', 'uisa'),
    explanation: '의자 (ghế) rồi 의사 (bác sĩ). Cả hai bắt đầu bằng 의.' }) }),
  daily({ day: 8, category: 'lesson-a', question: typed({
    key: 'h3-day8-a-lead-of-hui', prompt: 'Ngày 8: phụ âm đứng trước ㅢ trong khối 희 là chữ nào? Gõ đúng một chữ cái.',
    answers: ['ㅎ'], mode: 'jamo',
    explanation: '희 gồm ㅎ ở trên bên trái và ㅢ. Trên bàn phím 2-Set, ㅎ là phím G.' }) }),
  daily({ day: 8, category: 'lesson-b', question: choice({
    key: 'h3-day8-b-meaning-scissors', prompt: 'Ngày 8: 가위 có nghĩa là gì?',
    options: [vi('Cái kéo'), vi('Tai'), vi('Phía trên, trên')], correctIndex: 0, vocabIds: ids('gawi', 'gwi', 'wi'),
    explanation: '가위 (gawi) là cái kéo. 귀 là tai; 위 là phía trên.' }) }),
  daily({ day: 8, category: 'lesson-b', question: choice({
    key: 'h3-day8-b-meaning-pig', prompt: 'Ngày 8: 돼지 có nghĩa là gì?',
    options: [vi('Công ty'), vi('Ghế'), vi('Lợn, heo')], correctIndex: 2, vocabIds: ids('dwaeji', 'hoesa', 'uija'),
    explanation: '돼지 (dwaeji) là lợn, heo. 회사 là công ty; 의자 là ghế.' }) }),
  daily({ day: 8, category: 'lesson-b', question: typed({
    key: 'h3-day8-b-type-ear-above', prompt: 'Ngày 8: gõ hai từ theo thứ tự: “tai” rồi “phía trên”.',
    answers: ['귀 위'], mode: 'hangul', vocabIds: ids('gwi', 'wi'),
    explanation: '귀 (tai) rồi 위 (phía trên).' }) }),
  daily({ day: 8, category: 'lesson-b', question: choice({
    key: 'h3-day8-b-listen-wi', prompt: 'Ngày 8: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['귀', '위', '의'], correctIndex: 1, vocabIds: ids('gwi', 'wi'),
    listen: { speak: '위', fallback: 'Chọn khối đọc là `wi`.' },
    explanation: 'Khối là 위 (wi), không có phụ âm đầu. 귀 (gwi) có ㄱ và 의 (ui) có ㅢ.' }) }),
  daily({ day: 8, category: 'review', question: choice({
    key: 'h3-day8-review-meaning-clock', prompt: 'Ôn ngày 7: 시계 có nghĩa là gì?',
    options: [vi('Thế giới'), vi('Chó'), vi('Đồng hồ')], correctIndex: 2, vocabIds: ids('sigye', 'segye', 'gae'),
    explanation: '시계 (sigye) là đồng hồ. 세계 là thế giới; 개 là chó.' }) }),
  daily({ day: 8, category: 'review', question: typed({
    key: 'h3-day8-review-type-what-why', prompt: 'Ôn ngày 7: gõ hai từ theo thứ tự: “cái gì” rồi “tại sao”.',
    answers: ['뭐 왜'], mode: 'hangul', vocabIds: ids('mwo', 'wae'),
    explanation: '뭐 (cái gì) rồi 왜 (tại sao).' }) }),
  daily({ day: 8, category: 'review', question: choice({
    key: 'h3-day8-review-meaning-world', prompt: 'Ôn ngày 7: 세계 có nghĩa là gì?',
    options: [vi('Thế giới'), vi('Đồng hồ'), vi('Táo')], correctIndex: 0, vocabIds: ids('segye', 'sigye', 'sagwa'),
    explanation: '세계 (segye) là thế giới. 시계 là đồng hồ; 사과 là táo.' }) }),
  daily({ day: 8, category: 'review', question: choice({
    key: 'h3-day8-review-compose-gwo', prompt: 'Ôn ngày 7: ㄱ + ㅝ tạo thành khối nào?',
    options: ['과', '궈', '귀'], correctIndex: 1,
    explanation: 'ㅝ (ㅜ + ㅓ) ở dưới và bên phải ㄱ: 궈 (gwo). 과 có ㅘ và 귀 có ㅟ.' }) }),
  daily({ day: 8, category: 'review', question: typed({
    key: 'h3-day8-review-type-bae', prompt: 'Ôn ngày 7: gõ khối Hangul đọc là `bae`.',
    answers: ['배'], mode: 'hangul',
    explanation: '배 đọc là bae: ㅂ + ㅐ (ㅏ thêm ㅣ).' }) }),
  daily({ day: 8, category: 'review', question: typed({
    key: 'h3-day8-review-type-apple-snack', prompt: 'Ôn ngày 7: gõ hai từ theo thứ tự: “táo” rồi “bánh kẹo”.',
    answers: ['사과 과자'], mode: 'hangul', vocabIds: ids('sagwa', 'gwaja'),
    explanation: '사과 (táo) rồi 과자 (bánh kẹo).' }) }),
  daily({ day: 8, category: 'review', question: choice({
    key: 'h3-day8-review-meaning-song', prompt: 'Ôn ngày 7: 노래 có nghĩa là gì?',
    options: [vi('Bài hát'), vi('Cái gì'), vi('Tại sao')], correctIndex: 0, vocabIds: ids('norae', 'mwo', 'wae'),
    explanation: '노래 (norae) là bài hát. 뭐 là cái gì; 왜 là tại sao.' }) }),
  daily({ day: 8, category: 'review', question: typed({
    key: 'h3-day8-review-letter-of-se', prompt: 'Ôn ngày 7: nguyên âm của khối 세 là chữ nào? Gõ đúng một chữ cái.',
    answers: ['ㅔ'], mode: 'jamo',
    explanation: '세 gồm ㅅ và nguyên âm ㅔ (ㅓ thêm ㅣ). Trên bàn phím 2-Set, ㅔ là phím P.' }) }),
  daily({ day: 8, category: 'review', question: choice({
    key: 'h3-day8-review-match-family-tail', prompt: 'Ôn ngày 6: chọn dòng ghép đúng nghĩa: 아빠 / 오빠 / 꼬리.',
    options: [vi('bố, ba / anh trai / đuôi'), vi('anh trai / đuôi / bố, ba'), vi('đuôi / bố, ba / anh trai')], correctIndex: 0,
    vocabIds: ids('appa', 'oppa', 'kkori'),
    explanation: '아빠 là bố, ba; 오빠 là anh trai (em gái gọi); 꼬리 là đuôi.' }) }),
  daily({ day: 8, category: 'review', question: choice({
    key: 'h3-day8-review-match-magpie-uncle', prompt: 'Ôn ngày 6: chọn dòng ghép đúng nghĩa: 까치 / 아저씨 / 토끼.',
    options: [vi('chú, bác / thỏ / chim ác là'), vi('chim ác là / chú, bác / thỏ'), vi('thỏ / chim ác là / chú, bác')], correctIndex: 1,
    vocabIds: ids('kkachi', 'ajeossi', 'tokki'),
    explanation: '까치 là chim ác là, 아저씨 là chú, bác (đàn ông), 토끼 là thỏ.' }) }),
  daily({ day: 8, category: 'review', question: choice({
    key: 'h3-day8-review-listen-nose', prompt: 'Ôn ngày 5: bấm nghe, rồi chọn từ bạn nghe được.',
    options: ['꼬', '고', '코'], correctIndex: 2, vocabIds: ids('ko'),
    listen: { speak: '코', fallback: 'Chọn từ đọc là `ko`.' },
    explanation: 'Từ là 코 (ko): có luồng hơi bật mạnh. 고 (go) đọc nhẹ và 꼬 (kko) căng, hầu như không hơi.' }) }),
  daily({ day: 8, category: 'review', question: typed({
    key: 'h3-day8-review-type-ticket', prompt: 'Ôn ngày 5: gõ từ “vé” bằng Hangul.',
    answers: ['표'], mode: 'hangul', vocabIds: ids('pyo'),
    explanation: '표 (pyo) là vé: ㅍ bật hơi + ㅛ.' }) }),
];

const scheduleContext: ScheduleContext = {
  stageId: STAGE, unitId: UNIT, lessons, rows: schedule, meta,
  checkpointTitles: { vi: 'Checkpoint H3: Nguyên âm ghép', en: 'H3 checkpoint' },
};

export const tests: readonly Test[] = buildTests(scheduleContext, assessments);

const lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>> = {
  [aeE]: { icon: 'ㅐ', reason: vi('Bốn nguyên âm này là nguyên âm cũ thêm ㅣ; ㅐ và ㅔ nghe gần nhau nên cần nhớ chính tả từng từ.') },
  [wVowels]: { icon: '와', reason: vi('Sáu nguyên âm ghép theo một quy luật: nguyên âm nằm ghép với nguyên âm đứng; hiểu quy luật là đọc được cả sáu.') },
  [uiLesson]: { icon: '의', reason: vi('Chữ ㅢ có ba cách đọc theo vị trí; biết quy luật vị trí là đọc đúng mà không phải nhớ từng từ.') },
  [words]: { icon: '귀', reason: vi('Đọc năm từ có nguyên âm ghép để chuyển từ chữ cái sang từ vựng và ôn nguyên âm cả đơn vị.') },
};

export const quests: readonly Quest[] = [
  ...mainQuests(scheduleContext, lessonMeta),
  ...testQuests(scheduleContext),
];

export const days: readonly Day[] = buildDays(scheduleContext);

export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
