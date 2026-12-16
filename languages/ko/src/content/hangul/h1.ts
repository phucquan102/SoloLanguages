import { adaptVietnameseQuestion } from '../vietnamese-question.ts';
import type { AudioStimulus, Day, Lesson, LessonBlock, LocalizedText, Question, Quest, Test, TipVariant, Unit } from '@solo/content-schema';
import { authored } from '../provenance.ts';
import { hangulVocabManifest } from '../manifest/hangul.ts';
import { hangul, narration, say } from './kit.ts';
import type { UnitContent } from '../unit-content.ts';
import type { AnswerMode } from '../../grading.ts';
import { assertSchedule, buildDays, buildTests, mainQuests, placeAssessment, sideQuests, testQuests } from '../schedule.ts';
import type { QuestionCategory, ScheduleContext, ScheduleRow } from '../schedule.ts';

/**
 * Unit H1 (pilot of the Hangul foundation): vowels, block layout, first consonants. Days D1-D3, six main lessons.
 *
 * Authoring notes (author comments, never shown to learners):
 * - Sound comparisons with Vietnamese (eo ~ "ơ", eu ~ "ư", y-vowels as a glide, plain consonants, ㄹ as a tap) are
 *   [Inference] by the author and are hedged in the learner text ("gần"). A native Korean teacher must confirm each
 *   one; they are listed in the report that accompanies this unit.
 * - Keyboard instructions (menu paths, key names) are [Unverified] for the current OS versions.
 * - Grading rule D3: normalisation composes jamo, so a typed question never DISPLAYS the letters of its answer.
 *   Building a block from letters is a choice question; typed questions give a romanization, a gloss or a syllable
 *   to split. `noJamoCopy` in authoring-checks.ts enforces it.
 * - Every listening question carries `stimulus` (core field) with a non-audio fallback prompt of the same objective
 *   (plan decision 8). The typed ones must be answerable from the fallback alone (RR in backticks).
 * - Estimates, not measured with beginners: 10 min per lesson, 6 min per Daily Test, 10 min for the checkpoint,
 *   3 min for the optional keyboard side quest. Day 3 is the unit checkpoint (kind 'unit') and replaces the Daily
 *   Test of that row. The schedule is truncated (`truncateAtScheduleEnd`) until H2-H5 and TOPIK exist: the five
 *   D2 words are recycled once on D3, the D3 words not yet; later units supply the rest.
 */
const FILE = 'languages/ko/src/content/hangul/h1.ts';
const STAGE = 'ko:stage:hangul';
const UNIT = 'ko:unit:h1';
const meta = ({ declaration, item }: { declaration: string; item: string }) => authored(FILE, declaration, item);
const ids = ({ slugs }: { slugs: string[] }) => slugs.map((slug) => `ko:vocab:${slug}`);
const introduced = ({ lessonSlug }: { lessonSlug: string }) => hangulVocabManifest
  .filter((row) => row.unitId === UNIT && row.lessonSlug === lessonSlug).map((row) => row.id);

const vowelsBasic = 'h1-vowels-basic';
const blockLayout = 'h1-block-layout';
const vowelsY = 'h1-vowels-y';
const vowelPairs = 'h1-vowel-pairs';
const nasal = 'h1-consonants-nasal';
const plain = 'h1-consonants-plain';

const vi = (text: string): LocalizedText => ({ vi: text });

const basicVowels = [
  { symbol: 'ㅏ', sample: '아', reading: 'Gần “a”', shape: 'wide-open', direction: 'right', mouth: 'Hạ hàm, mở miệng rộng và để môi tự nhiên.' },
  { symbol: 'ㅓ', sample: '어', reading: 'Gần “ơ”', shape: 'relaxed', direction: 'right', mouth: 'Mở miệng vừa, môi thả lỏng và không chụm tròn.' },
  { symbol: 'ㅗ', sample: '오', reading: 'Gần “ô”', shape: 'rounded', direction: 'below', mouth: 'Chụm tròn môi. So sánh với 어 để thấy môi đổi hình.' },
  { symbol: 'ㅜ', sample: '우', reading: 'Gần “u”', shape: 'pursed', direction: 'below', mouth: 'Chụm môi thành vòng nhỏ và hơi đưa môi ra trước.' },
  { symbol: 'ㅡ', sample: '으', reading: 'Gần “ư”', shape: 'flat', direction: 'below', mouth: 'Khép hàm hơn, giữ môi dẹt. So sánh với môi tròn của 우.' },
  { symbol: 'ㅣ', sample: '이', reading: 'Gần “i”', shape: 'stretched', direction: 'right', mouth: 'Mở miệng nhẹ và kéo khóe môi sang hai bên.' },
] as const;

interface Listen { readonly speak: string; readonly fallback: string }
/** Core listening stimulus: `text` is spoken by the ko-KR voice; `fallback.prompt` replaces the prompt without a voice. */
const stimulusOf = ({ speak, fallback }: Listen): { stimulus: AudioStimulus } =>
  ({ stimulus: { kind: 'audio', text: speak, fallback: { prompt: vi(fallback) } } });

function choice({ key, prompt, options, correctIndex, explanation, vocabIds, listen }: {
  key: string; prompt: string; options: (string | LocalizedText)[]; correctIndex: number;
  explanation: string; vocabIds?: string[]; listen?: Listen;
}): Question {
  return adaptVietnameseQuestion({ id: `ko:question:${key}`, kind: 'choice', prompt: vi(prompt), options, correctIndex,
    explanations: vi(explanation), vocabIds: vocabIds ?? [],
    ...(listen === undefined ? {} : stimulusOf(listen)),
    ...meta({ declaration: 'practice', item: key }) });
}
/** Every typed question names its answer mode explicitly (rule D1). */
function typed({ key, prompt, answers, mode, explanation, vocabIds, listen }: {
  key: string; prompt: string; answers: string[]; mode: AnswerMode; explanation: string;
  vocabIds?: string[]; listen?: Listen;
}): Question {
  return adaptVietnameseQuestion({ id: `ko:question:${key}`, kind: 'typed', prompt: vi(prompt), acceptedAnswers: answers,
    extensions: { 'ko:answer-mode': mode }, ...(listen === undefined ? {} : stimulusOf(listen)),
    explanations: vi(explanation), vocabIds: vocabIds ?? [], ...meta({ declaration: 'practice', item: key }) });
}
/** `transcription` is the reading aid shown under the text: [Hangul reading] and RR. */
function example({ text, translation, transcription, vocabIds }: {
  text: string; translation: string; transcription: string; vocabIds?: string[];
}): LessonBlock {
  // What the voice reads: the syllable blocks of `text`, one item each, never symbols or bare letters (slash, plus,
  // arrow, equals or ㅇ ㅏ would be read by name). The web app pauses between `|`-separated items.
  const items = text.match(/[가-힣]+/gu) ?? [];
  return { kind: 'example', text, ...(items.length === 0 ? {} : { speak: items.join(' | ') }),
    translations: vi(translation), transcription, ...(vocabIds === undefined ? {} : { vocabIds }) };
}
const objective = ({ text }: { text: string }): LessonBlock => ({ kind: 'objective', text: vi(text) });
const explain = ({ text }: { text: string }): LessonBlock => ({ kind: 'explanation', text: vi(text) });
const note = ({ text }: { text: string }): LessonBlock => ({ kind: 'text', text: vi(text) });
const tip = ({ variant, text }: { variant: TipVariant; text: string }): LessonBlock => ({ kind: 'tip', text: vi(text), variant });
// Mistake blocks are contrastive teaching targets drawn from the Vietnamese-speaker contrasts of plan section 3.
// They are author hypotheses, not measured error rates: the learner text only states the contrast and the fix.
const mistake = ({ wrong, right, text }: { wrong: string; right: string; text: string }): LessonBlock =>
  ({ kind: 'mistake', wrong, right, note: vi(text) });

export const unit: Unit = {
  id: UNIT, stageId: STAGE, order: 1,
  titles: { vi: 'Nguyên âm & khối chữ', en: 'Vowels and syllable blocks' },
  canDo: [
    { vi: 'Đọc mười nguyên âm: sáu nguyên âm cơ bản và bốn nguyên âm y.' },
    { vi: 'Hiểu một khối chữ là một âm tiết; biết ㅇ ở đầu khối im lặng và vị trí của nguyên âm đứng, nguyên âm nằm.' },
    { vi: 'Phân biệt khi đọc và khi nghe ㅓ/ㅗ, ㅡ/ㅜ, ㅕ/ㅛ.' },
    { vi: 'Đọc chín phụ âm đầu ㄴ ㅁ ㄹ ㄱ ㄷ ㅂ ㅅ ㅈ ㅎ và mười ba từ đầu tiên.' },
    { vi: 'Gõ khối Hangul bằng bàn phím Hàn của thiết bị.' },
  ], ...meta({ declaration: 'unit', item: 'h1' }),
};

export const lessons: readonly Lesson[] = [
  {
    id: `ko:lesson:${vowelsBasic}`, stageId: STAGE, unitId: UNIT, order: 1, skill: 'ko:hangul',
    titles: { vi: 'Sáu nguyên âm cơ bản', en: 'Six basic vowels' }, vocabIds: introduced({ lessonSlug: vowelsBasic }),
    blocks: [
      narration({
        segments: [
          say('Bài này tập trung vào sáu nguyên âm đầu tiên. Mỗi lần nghe, bạn nhìn một chữ, dừng lại và đọc theo. Chưa cần đọc nhanh cả dãy.'),
          say('Chữ Hàn ghép thành khối vuông, mỗi khối là một âm tiết. Với các chữ đang học, nét ngắn bên phải nét dọc gợi âm a, bên trái gợi âm gần ơ. Nét ngắn ở trên nét ngang gợi âm gần ô, ở dưới gợi âm gần u. Hãy nhìn chữ trong ví dụ khi nghe.'),
          say('Nghe âm thứ nhất nhé. Âm a, miệng mở rộng, môi không tròn.'),
          hangul('아, 아'),
          say('Âm tiếp theo gần âm ơ nhưng miệng mở hơn, môi không tròn. Nghe tiếng Hàn rồi bắt chước, đừng thêm thanh điệu Việt.'),
          hangul('어, 어'),
          say('Âm này gần âm ô, môi chụm tròn. Chú ý phân biệt với âm gần ơ vừa nghe.'),
          hangul('오, 오'),
          say('Âm u, gần âm u của mình, môi cũng tròn.'),
          hangul('우, 우'),
          say('Âm này gần âm ư, môi dẹt. Chỉ đọc một âm, không tách cách viết phiên âm thành hai tiếng.'),
          hangul('으, 으'),
          say('Âm i, môi kéo ngang.'),
          hangul('이, 이'),
          say('Còn một điều lạ: vòng tròn ở đầu khối là chữ im lặng, nó chỉ giữ chỗ. Vì vậy khối này chỉ đọc là a.'),
          hangul('아'),
          say('Giờ nghe cả sáu âm liền nhau.'),
          hangul('아, 어, 오, 우, 으, 이'),
          say('Nhớ là các so sánh với tiếng Việt chỉ là gần đúng. Giờ bạn xem ví dụ và bấm Nghe từng khối, rồi che phần phiên âm và đọc to nhé.'),
        ],
      }),
      {
        kind: 'visual',
        title: vi('Nhìn khẩu hình, nghe từng âm'),
        text: vi('Chọn một chữ và thử đọc trước. Bấm nghe để đối chiếu với âm mẫu. Gợi đọc tiếng Việt chỉ gần đúng và ㅇ ở đầu khối im lặng.'),
        choices: basicVowels.map(({ symbol, sample, reading, shape, mouth }) => ({
          symbol, sample, reading: vi(reading), description: vi(mouth), illustration: { kind: 'mouth', shape },
        })),
      },
      objective({ text: 'Nhận ra và đọc sáu nguyên âm ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ; biết ㅇ ở đầu khối không có âm; bật được bàn phím Hàn trên thiết bị.' }),
      note({ text: 'Khóa học có gợi đọc gần âm bằng chữ Việt dưới các ví dụ. Mở mục “Phiên âm gốc / quy ước đọc” để xem cách gõ. Khi luyện, đọc kỹ yêu cầu: bài gõ gợi đọc Việt dùng chữ Việt; bài gõ chữ Hàn dùng bàn phím Hàn. Hãy nghe tiếng Hàn và đọc theo, không thêm thanh điệu Việt.' }),
      explain({
        text: 'Hangul (한글) là bảng chữ cái của tiếng Hàn. Các chữ cái được ghép thành khối vuông, mỗi khối là một âm tiết. ' +
          'Bài này học sáu nguyên âm với gợi đọc gần âm tiếng Việt: ㅏ gần “a”; ' +
          'ㅓ gần “ơ” nhưng miệng mở hơn và môi không tròn; ㅗ gần “ô”, môi tròn; ㅜ gần “u”, môi tròn; ' +
          'ㅡ gần “ư”, môi dẹt; ㅣ gần “i”. Chữ ㅇ ở đầu khối là chữ im lặng, chỉ giữ chỗ: 아 đọc gần “a”, 어 đọc gần “ơ”. ' +
          'Mỗi chữ nguyên âm chỉ là một âm. Nghe mẫu Hàn để chỉnh miệng, không thêm thanh điệu Việt. Cách viết Latin gốc chỉ để tra cứu trong mục phiên âm mở rộng.',
      }),
      example({ text: '아 / 이', translation: 'Bấm nghe từng âm. 아 có ㅏ với nét ngắn bên phải và miệng mở rộng. 이 có ㅣ là nét dọc, miệng hẹp hơn. Khi tắt tiếng, nhìn nét để tự phân biệt hai khối.', transcription: '[아 이] a i' }),
      example({
        text: '어 / 오', translation: 'ㅓ gần “ơ” (môi không tròn, miệng mở hơn); ㅗ gần “ô” (môi tròn).',
        transcription: '[어 오] eo o',
      }),
      example({
        text: '으 / 우', translation: 'ㅡ gần “ư” (môi dẹt); ㅜ gần “u” (môi tròn).', transcription: '[으 우] eu u',
      }),
      example({
        text: '아 어 오 우 으 이', translation: 'Sáu khối có gợi đọc gần âm: a, ơ, ô, u, ư, i. Không thêm thanh điệu Việt.',
        transcription: '[아 어 오 우 으 이] a eo o u eu i',
      }),
      example({
        text: 'ㅇ + ㅏ = 아', translation: 'ㅇ đứng đầu khối là chữ im lặng; 아 chỉ đọc là a.', transcription: '[아] a',
      }),
      note({
        text: 'Với dãy âm, mỗi âm có nút Nghe và Nghe chậm riêng. Bấm âm nào thì chỉ nghe âm đó; bạn có thể đổi sang âm khác hoặc nghe lại tùy ý. ' +
          'Khi không có nguồn âm thanh phù hợp, nút tương ứng bị tắt và bạn vẫn xem được chữ.',
      }),
      mistake({
        wrong: '어 → o', right: '어 → eo',
        text: 'Đừng đọc ㅓ như ㅗ. ㅗ tròn môi, gần “ô”; ㅓ giữ môi không tròn và mở miệng hơn, gần “ơ”. RR của ㅓ là eo: đọc một âm, không đọc “e-o”.',
      }),
      mistake({
        wrong: '으 → u', right: '으 → eu',
        text: 'ㅡ (gần “ư”) không tròn môi; ㅜ (gần “u”) tròn môi. Nhìn chữ eu dễ đọc thành “e-u”, nhưng đó là một âm: môi dẹt như khi nói “ư”.',
      }),
      note({
        text: 'Bật bàn phím Hàn để gõ Hangul trong các câu gõ chữ (nếu có lựa chọn kiểu bàn phím, chọn 2-Set, tiếng Hàn gọi là dubeolsik). ' +
          'macOS: System Settings > Keyboard > Text Input > Input Sources > Edit > dấu + > Korean > 2-Set Korean; đổi bàn phím bằng Control + Space hoặc phím quả địa cầu (fn) nếu máy có. ' +
          'Windows: Settings > Time & language > Language & region > Add a language > Korean; đổi bàn phím bằng Windows + Space; bộ gõ Hàn có thể khởi động ở chế độ chữ La-tinh, khi đó bấm Right Alt hoặc phím chuyển Hàn/Anh (nếu bàn phím có) để chuyển sang gõ Hangul. ' +
          'iPhone/iPad: Settings > General > Keyboard > Keyboards > Add New Keyboard > Korean, chọn 2-Set (tên bố cục có thể khác, ví dụ Standard hay 10-Key); bấm phím quả địa cầu để đổi. ' +
          'Android (Gboard): Settings > System > Languages & input > On-screen keyboard > Gboard > Languages > Add keyboard > Korean; tên bố cục có thể khác tùy máy. ' +
          'Tên menu có thể khác một chút theo phiên bản hệ điều hành.',
      }),
      note({
        text: 'Trên bàn phím máy tính 2-Set, mỗi phím là một chữ cái Hàn: ㅇ là phím D, ㅏ là K, ㅓ là J, ㅗ là H, ㅜ là N, ㅡ là M, ㅣ là L. ' +
          'Gõ D rồi K ra 아; bàn phím tự ghép các chữ thành khối. Luôn gõ phụ âm trước, nguyên âm sau.',
      }),
      tip({
        variant: 'pattern',
        text: 'Nguyên âm Hangul được dựng từ ba hình: một chấm nhỏ (trời; nay viết thành nét ngắn), nét ngang ㅡ (đất phẳng) và nét dọc ㅣ (người đứng). ' +
          'Nét ngắn đặt bên phải ㅣ là ㅏ, bên trái là ㅓ; đặt phía trên ㅡ là ㅗ, phía dưới là ㅜ. Nhớ ba hình và vị trí nét ngắn là đọc được cả sáu chữ.',
      }),
      tip({
        variant: 'mnemonic',
        text: 'Chỉ là gợi nhớ: ㅇ giống vòng tròn của cổ họng đang mở. Ở đầu khối, cổ họng mở mà chưa chặn âm nào nên không có âm, vì vậy ㅇ im lặng.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt gương trước mặt và đọc chậm 아, 어, 오, 우, 으, 이. 아: miệng mở rộng, môi không tròn. 어: miệng mở vừa, môi thả lỏng. 오: môi chụm tròn nhỏ. 우: môi chụm tròn hơn, hơi đưa ra trước. ' +
          '으: môi dẹt. 이: môi kéo ngang. Bạn nhìn thấy môi tròn hay dẹt là biết đang đọc chữ nào.',
      }),
      tip({
        variant: 'compare',
        text: 'So với tiếng Việt: tiếng Hàn không dùng thanh điệu để phân biệt từ, nên giọng đọc mỗi khối gần như phẳng. Khi đọc 아, 어, 오… hãy giữ giọng phẳng, đừng thêm dấu sắc hay huyền.',
      }),
      tip({
        variant: 'strategy',
        text: 'Cách học tiếng Hàn trong SoloLanguages:\n' +
          '• Hiểu logic trước, nhớ sau: mỗi bài có “Quy luật” hoặc “Mẹo nhớ” giải thích vì sao chữ có hình như vậy.\n' +
          '• Nghe trước khi đọc: bấm Nghe rồi mới nhìn chữ. Phiên âm La-tinh (RR) chỉ là cột chống tạm thời; ta bỏ dần từ bài H3.\n' +
          '• Tự kiểm tra thay vì đọc lại: che đáp án, nhớ ra rồi mới đối chiếu.\n' +
          '• Sai là một phần của học: đọc giải thích rồi thử lại.\n' +
          '• Học đều 25–30 phút mỗi ngày hơn là dồn một lần.\n' +
          'Hôm nay: che phần phiên âm, đọc to từng khối, rồi bấm Nghe để đối chiếu.',
      }),
    ],
    questions: [
      choice({
        key: `${vowelsBasic}-sound-u-like`, prompt: 'Chữ nào đọc gần “ư” trong tiếng Việt nhất?',
        options: ['ㅓ', 'ㅡ', 'ㅜ'], correctIndex: 1,
        explanation: 'ㅡ gần “ư”, môi dẹt. ㅜ gần “u” và tròn môi; ㅓ gần “ơ”, miệng mở hơn.',
      }),
      choice({
        key: `${vowelsBasic}-block-eo`, prompt: 'Khối nào đọc là `eo`?',
        options: ['어', '우', '오'], correctIndex: 0,
        explanation: '어 đọc là eo, một âm gần “ơ”. 오 là o (gần “ô”) và 우 là u.',
      }),
      choice({
        key: `${vowelsBasic}-round-lips`, prompt: 'Nguyên âm nào đọc với môi tròn, gần “ô”?',
        options: ['ㅡ', 'ㅓ', 'ㅗ'], correctIndex: 2,
        explanation: 'ㅗ tròn môi, gần “ô”. ㅓ và ㅡ đọc với môi không tròn.',
      }),
      choice({
        key: `${vowelsBasic}-rr-i`, prompt: 'Theo RR, khối 이 đọc là gì?',
        options: ['eu', 'u', 'i'], correctIndex: 2,
        explanation: '이 là i. eu là cách viết RR của ㅡ (으), u là của ㅜ (우).',
      }),
      choice({
        key: `${vowelsBasic}-silent-ieung`, prompt: 'Khối 아 gồm ㅇ và ㅏ. Âm nào được đọc?',
        options: [vi('Chỉ âm a'), vi('Âm ng rồi âm a'), vi('Âm ô rồi âm a')], correctIndex: 0,
        explanation: 'ㅇ ở đầu khối im lặng, chỉ giữ chỗ, nên 아 chỉ đọc là a.',
      }),
      choice({
        key: `${vowelsBasic}-listen-a`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['이', '아', '우'], correctIndex: 1,
        listen: { speak: '아', fallback: 'Chọn khối đọc là `a`.' },
        explanation: 'Khối là 아 (a): miệng mở rộng, môi không tròn. 이 (i) miệng hẹp, môi kéo ngang; 우 (u) môi chụm tròn.',
      }),
      choice({
        key: `${vowelsBasic}-new-order`,
        prompt: 'Tự đọc hai khối 이아 từ trái sang phải. Chọn thứ tự gợi đọc gần đúng.',
        options: [vi('i rồi a'), vi('a rồi i'), vi('i rồi i')], correctIndex: 0,
        explanation: '이 đứng trước và có ㅣ (gần “i”). 아 đứng sau và có ㅏ (gần “a”). Cả hai chữ ㅇ ở đầu đều im lặng.',
      }),
      typed({
        key: `${vowelsBasic}-rr-o`, prompt: 'Gõ RR (chữ La-tinh) của khối 오.',
        answers: ['o'], mode: 'romanization',
        explanation: '오 đọc là o. RR của ㅗ là o.',
      }),
      typed({
        key: `${vowelsBasic}-type-u`, prompt: 'Gõ khối Hangul đọc là `u`. Dùng bàn phím Hàn: gõ phụ âm trước, nguyên âm sau.',
        answers: ['우'], mode: 'hangul',
        explanation: '우 đọc là u. Trên bàn phím 2-Set, gõ D rồi N ra 우.',
      }),
      typed({
        key: `${vowelsBasic}-letter-of-eo`, prompt: 'Nguyên âm của khối 어 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅓ'], mode: 'jamo',
        explanation: '어 gồm ㅇ im lặng và nguyên âm ㅓ. Trên bàn phím 2-Set, ㅓ là phím J.',
      }),
    ], ...meta({ declaration: 'lessons', item: vowelsBasic }),
  },
  {
    id: `ko:lesson:${blockLayout}`, stageId: STAGE, unitId: UNIT, order: 2, skill: 'ko:hangul',
    titles: { vi: 'Khối chữ: nguyên âm đứng và nằm', en: 'Syllable blocks: standing and lying vowels' },
    vocabIds: introduced({ lessonSlug: blockLayout }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này trả lời một câu hỏi: nhìn một khối chữ Hàn, mình đọc nó từ đâu?'),
          say('Mỗi khối là một âm tiết. Quy luật rất gọn: hãy tìm nguyên âm trước. Nếu nguyên âm có nét dọc, phụ âm nằm bên trái, nguyên âm bên phải. Nếu nguyên âm có nét ngang, phụ âm nằm phía trên, nguyên âm phía dưới.'),
          say('Lý do là nét dọc chiếm chiều cao của ô nên phụ âm nhường chỗ bên trái, còn nét ngang chiếm chiều rộng nên phụ âm nhường chỗ phía trên. Nhờ vậy khối nào cũng gần như một ô vuông.'),
          say('Bài này phụ âm luôn là vòng tròn im lặng, nên bạn chỉ nghe nguyên âm. Nguyên âm đứng, viết bên phải.'),
          hangul('아, 어, 이'),
          say('Nguyên âm nằm, viết bên dưới.'),
          hangul('오, 우, 으'),
          say('Cùng một phụ âm nhưng cách xếp khác nhau, nghe hai khối này.'),
          hangul('아, 오'),
          say('Khi nhiều khối viết cạnh nhau, đọc từ trái sang phải, mỗi khối một âm tiết. Nghe ba khối liền nhau, đọc lần lượt a, i, u.'),
          hangul('아 이 우'),
          say('Sau này, vòng tròn sẽ được thay bằng phụ âm khác nhưng vị trí nguyên âm không đổi. Giờ bạn xem ví dụ và bấm Nghe từng khối, mỗi lần nhìn trước xem nét dọc hay nét ngang.'),
        ],
      }),
      {
        kind: 'visual',
        title: vi('Ghép chữ thành một khối'),
        text: vi('Đoán nguyên âm nằm bên phải hay bên dưới ㅇ, rồi bấm chữ để kiểm tra. Mỗi ô là một âm tiết. Đọc các ô từ trái sang phải.'),
        choices: basicVowels.map(({ symbol, sample, reading, direction }) => ({
          symbol, sample, reading: vi(reading),
          description: vi(direction === 'right' ? 'Đặt nguyên âm đứng bên phải ㅇ.' : 'Đặt nguyên âm nằm bên dưới ㅇ.'),
          illustration: { kind: 'assembly', first: 'ㅇ', direction },
        })),
      },
      objective({ text: 'Biết một khối là một âm tiết; xếp được khối với nguyên âm đứng (bên phải phụ âm) và nguyên âm nằm (dưới phụ âm); đọc các khối từ trái sang phải.' }),
      explain({
        text: 'Mỗi khối có phụ âm đầu và nguyên âm (khối có phụ âm cuối học sau). Cách xếp phụ thuộc hình dạng nguyên âm. ' +
          'Nguyên âm ĐỨNG có nét dọc (ㅏ ㅓ ㅣ): đặt bên phải phụ âm, như 아, 어, 이. ' +
          'Nguyên âm NẰM có nét ngang (ㅗ ㅜ ㅡ): đặt dưới phụ âm, như 오, 우, 으. ' +
          'Nhiều khối viết cạnh nhau thì đọc từ trái sang phải; mỗi khối là một âm tiết. ' +
          'Bài này chỉ có ㅇ làm phụ âm. Ở các bài sau, ㅇ được thay bằng phụ âm khác và vị trí của nguyên âm không đổi.',
      }),
      example({
        text: '아 / 어 / 이', translation: 'Nguyên âm đứng: ㅇ ở bên trái, nguyên âm ở bên phải.', transcription: '[아 어 이] a eo i',
      }),
      example({
        text: '오 / 우 / 으', translation: 'Nguyên âm nằm: ㅇ ở phía trên, nguyên âm ở phía dưới.', transcription: '[오 우 으] o u eu',
      }),
      example({ text: '아 / 오', translation: 'Cùng phụ âm ㅇ, khác cách xếp: nguyên âm đứng và nguyên âm nằm.', transcription: '[아 오] a o' }),
      example({ text: '이 / 으', translation: 'ㅣ là nét dọc nên đứng bên phải; ㅡ là nét ngang nên nằm bên dưới.', transcription: '[이 으] i eu' }),
      example({ text: '아 이 우', translation: 'Ba khối viết cạnh nhau, đọc từ trái sang phải: a, i, u.', transcription: '[아 이 우] a i u' }),
      mistake({
        wrong: 'ㅏㅇ', right: '아',
        text: 'Thứ tự gõ luôn là phụ âm trước, nguyên âm sau. Gõ ㅇ rồi ㅏ ra 아; gõ ㅏ rồi ㅇ không ghép thành khối 아.',
      }),
      tip({
        variant: 'pattern',
        text: 'Trước khi đọc một khối, tìm nguyên âm: nét dọc thì phụ âm ở bên trái; nét ngang thì phụ âm ở phía trên. ' +
          'Lý do: nét dọc chiếm chiều cao của ô nên phụ âm nhường chỗ bên trái; nét ngang chiếm chiều rộng nên phụ âm nhường chỗ phía trên. Nhờ vậy khối nào cũng gần một ô vuông.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che phần phiên âm, nhìn mỗi khối và tự nói “nguyên âm đứng hay nằm” trước khi bấm đáp án.\n• Nói to khi gõ: gõ ba khối bất kỳ bằng bàn phím Hàn và đọc từng chữ cái ra tiếng.',
      }),
    ],
    questions: [
      choice({
        key: `${blockLayout}-compose-o`, prompt: 'ㅇ + ㅗ tạo thành khối nào?',
        options: ['우', '으', '오'], correctIndex: 2,
        explanation: 'ㅗ nằm ngang nên nằm dưới ㅇ: 오. 우 có ㅜ và 으 có ㅡ.',
      }),
      choice({
        key: `${blockLayout}-position-a`, prompt: 'Nguyên âm ㅏ (nét dọc) nằm ở đâu so với phụ âm?',
        options: [vi('Bên phải phụ âm'), vi('Bên dưới phụ âm'), vi('Bên trên phụ âm')], correctIndex: 0,
        explanation: 'Nguyên âm đứng như ㅏ nằm bên phải phụ âm: 아.',
      }),
      choice({
        key: `${blockLayout}-group-lying`, prompt: 'Nhóm nào gồm toàn khối có nguyên âm nằm (phụ âm ở phía trên)?',
        options: ['오 어 이', '오 우 으', '아 어 이'], correctIndex: 1,
        explanation: 'ㅗ ㅜ ㅡ có nét ngang nên nằm dưới phụ âm: 오 우 으. 아 어 이 là nguyên âm đứng.',
      }),
      choice({
        key: `${blockLayout}-ieung-above`, prompt: 'ㅇ nằm ở vị trí nào trong khối 으?',
        options: [vi('Phía trên nguyên âm'), vi('Bên trái nguyên âm'), vi('Bên dưới nguyên âm')], correctIndex: 0,
        explanation: 'ㅡ là nguyên âm nằm nên ㅇ ở phía trên nó: 으.',
      }),
      typed({
        key: `${blockLayout}-type-eo`, prompt: 'Gõ khối có nguyên âm đứng, đọc là `eo`.',
        answers: ['어'], mode: 'hangul',
        explanation: '어 có ㅓ (nét dọc) bên phải ㅇ. Trên bàn phím 2-Set, gõ D rồi J.',
      }),
      typed({
        key: `${blockLayout}-type-o`, prompt: 'Gõ khối có nguyên âm nằm, đọc là `o`.',
        answers: ['오'], mode: 'hangul',
        explanation: '오 có ㅗ (nét ngang) dưới ㅇ. Trên bàn phím 2-Set, gõ D rồi H.',
      }),
      typed({
        key: `${blockLayout}-letter-of-u`, prompt: 'Nguyên âm của khối 우 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅜ'], mode: 'jamo',
        explanation: '우 gồm ㅇ ở trên và nguyên âm ㅜ ở dưới. Trên bàn phím 2-Set, ㅜ là phím N.',
      }),
      typed({
        key: `${blockLayout}-rr-u`, prompt: 'Gõ RR (chữ La-tinh) của khối 우.',
        answers: ['u'], mode: 'romanization',
        explanation: '우 đọc là u. RR của ㅜ là u.',
      }),
    ], ...meta({ declaration: 'lessons', item: blockLayout }),
  },
  {
    id: `ko:lesson:${vowelsY}`, stageId: STAGE, unitId: UNIT, order: 3, skill: 'ko:hangul',
    titles: { vi: 'Bốn nguyên âm y', en: 'The four y-vowels' }, vocabIds: introduced({ lessonSlug: vowelsY }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này có bốn nguyên âm mới, và bạn đã gần biết hết rồi.'),
          say('Quy luật là đếm nét ngắn. Nguyên âm cơ bản có một nét ngắn. Nguyên âm y có hai nét ngắn. Thêm một nét nghĩa là đọc lướt âm i ngay trước nguyên âm gốc, liền trong một hơi.'),
          say('Nét ngắn thứ hai thêm vào âm a cho ra âm ya.'),
          hangul('야, 야'),
          say('Thêm vào âm eo cho ra âm yeo, gần i-ơ.'),
          hangul('여, 여'),
          say('Thêm vào âm o cho ra âm yo, gần i-ô.'),
          hangul('요, 요'),
          say('Thêm vào âm u cho ra âm yu, gần i-u.'),
          hangul('유, 유'),
          say('Chú ý, chữ i rất ngắn và nhấn vào âm sau, đọc liền một hơi. Đừng đọc như vần ia hay iu của tiếng Việt, nơi mình nhấn vào chữ i. Đó chỉ là so sánh gần đúng.'),
          say('Cách xếp khối không đổi. Hai nguyên âm có nét dọc đứng bên phải, hai nguyên âm có nét ngang nằm bên dưới.'),
          say('Bây giờ là hai từ đầu tiên của bạn. Từ thứ nhất, yeou, nghĩa là con cáo.'),
          hangul('여우, 여우'),
          say('Từ thứ hai, uyu, nghĩa là sữa.'),
          hangul('우유, 우유'),
          say('Giờ bạn xem ví dụ và bấm Nghe từng khối. Mỗi lần nghe, thử đếm số nét ngắn trong chữ.'),
        ],
      }),
      objective({ text: 'Nhận ra và đọc bốn nguyên âm y ㅑ ㅕ ㅛ ㅠ; đọc và gõ hai từ đầu tiên: 여우 (con cáo), 우유 (sữa).' }),
      explain({
        text: 'Bốn nguyên âm y là nguyên âm cơ bản thêm một nét ngắn: ㅏ thành ㅑ, ㅓ thành ㅕ, ㅗ thành ㅛ, ㅜ thành ㅠ. ' +
          'Thêm nét nghĩa là đọc lướt âm “i” (y) ngay trước nguyên âm gốc, liền trong một hơi: ㅑ (ya), ㅕ (yeo), ㅛ (yo), ㅠ (yu). ' +
          'So với tiếng Việt chỉ là gần đúng: ㅑ gần “i-a”, ㅕ gần “i-ơ”, ㅛ gần “i-ô”, ㅠ gần “i-u”, nhưng chữ i rất ngắn và nhấn vào âm sau, đọc liền một hơi; đừng đọc như vần “ia” hay “iu” của tiếng Việt, nơi nhấn vào chữ i. ' +
          'Cách xếp khối không đổi: ㅑ ㅕ đứng bên phải (야, 여); ㅛ ㅠ nằm dưới (요, 유). ' +
          'Hai từ trong bài: 여우 (yeou) là con cáo, 우유 (uyu) là sữa.',
      }),
      example({ text: '야 / 여', translation: 'ㅑ gần “i-a”, ㅕ gần “i-ơ”: i rất ngắn, nhấn vào âm sau; nguyên âm đứng thêm âm y.', transcription: '[야 여] ya yeo' }),
      example({ text: '요 / 유', translation: 'ㅛ gần “i-ô”, ㅠ gần “i-u”: i rất ngắn, nhấn vào âm sau; nguyên âm nằm thêm âm y.', transcription: '[요 유] yo yu' }),
      example({ text: '오 → 요', translation: 'Thêm một nét ngắn vào ㅗ thì thành ㅛ, đọc thêm âm y đứng trước.', transcription: '[요] yo' }),
      example({
        text: '여우', translation: 'con cáo', transcription: '[여우] yeou', vocabIds: ids({ slugs: ['yeou'] }),
      }),
      example({
        text: '우유', translation: 'sữa', transcription: '[우유] uyu', vocabIds: ids({ slugs: ['uyu'] }),
      }),
      mistake({
        wrong: '여 → yo', right: '여 → yeo',
        text: 'ㅕ (yeo) và ㅛ (yo) dễ lẫn. ㅕ có nét dọc, đứng bên phải, môi không tròn; ㅛ có nét ngang, nằm dưới, môi tròn.',
      }),
      mistake({
        wrong: '우유 → [우우]', right: '우유 → [우유]',
        text: 'Trong 우유, khối thứ hai là ㅠ, có thêm nét: đọc u rồi yu. Đừng đọc hai khối giống nhau.',
      }),
      tip({
        variant: 'pattern',
        text: 'Đếm nét ngắn: nguyên âm cơ bản có một nét ngắn (ㅏ ㅓ ㅗ ㅜ), nguyên âm y có hai nét ngắn (ㅑ ㅕ ㅛ ㅠ). Hai nét ngắn nghĩa là thêm âm “i” lướt (y) ngay trước nguyên âm gốc.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đọc ㅕ và ㅛ chậm, nhìn gương: ㅕ môi không tròn, ㅛ chụm môi tròn. Âm “i” lướt ở đầu rất ngắn: môi bắt đầu kéo ngang rồi chuyển ngay sang nguyên âm gốc.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to 야, 여, 요, 유 rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${vowelsY}-extra-stroke`, prompt: 'Nguyên âm nào là ㅗ thêm một nét ngắn (đọc lướt “i” rồi ô)?',
        options: ['ㅠ', 'ㅛ', 'ㅜ'], correctIndex: 1,
        explanation: 'ㅗ thêm nét thành ㅛ (yo). ㅠ là ㅜ thêm nét (yu).',
      }),
      choice({
        key: `${vowelsY}-block-yeo`, prompt: 'Khối nào đọc là `yeo`?',
        options: ['요', '유', '여'], correctIndex: 2,
        explanation: '여 đọc là yeo (ㅕ đứng bên phải ㅇ). 요 là yo và 유 là yu, cả hai nằm dưới ㅇ.',
      }),
      choice({
        key: `${vowelsY}-meaning-fox`, prompt: 'Chọn từ có nghĩa “con cáo”.',
        options: ['여우', '요우', '우유'], correctIndex: 0,
        vocabIds: ids({ slugs: ['yeou', 'uyu'] }),
        explanation: '여우 (yeou) là con cáo. 우유 (uyu) là sữa; 요우 đổi ㅕ thành ㅛ nên không phải từ này.',
      }),
      choice({
        key: `${vowelsY}-meaning-milk`, prompt: 'Chọn từ có nghĩa “sữa”.',
        options: ['여우', '우요', '우유'], correctIndex: 2,
        vocabIds: ids({ slugs: ['uyu', 'yeou'] }),
        explanation: '우유 (uyu) là sữa, khối thứ hai là 유. 여우 (yeou) là con cáo; 우요 có khối cuối là 요.',
      }),
      typed({
        key: `${vowelsY}-rr-fox`, prompt: 'Gõ RR (chữ La-tinh) của từ 여우.',
        answers: ['yeou'], mode: 'romanization', vocabIds: ids({ slugs: ['yeou'] }),
        explanation: '여우 là yeou: yeo + u. RR của ㅕ là yeo (một âm).',
      }),
      typed({
        key: `${vowelsY}-type-milk`, prompt: 'Gõ từ “sữa” bằng Hangul; cách đọc `uyu`.',
        answers: ['우유'], mode: 'hangul', vocabIds: ids({ slugs: ['uyu'] }),
        explanation: '우유 (uyu) là sữa: 우 nằm dưới ㅇ, 유 cũng nằm dưới ㅇ.',
      }),
      typed({
        key: `${vowelsY}-letter-of-yeo`, prompt: 'Nguyên âm của khối 여 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅕ'], mode: 'jamo',
        explanation: '여 gồm ㅇ và nguyên âm ㅕ. Trên bàn phím 2-Set, ㅕ là phím U.',
      }),
      typed({
        key: `${vowelsY}-type-yu`, prompt: 'Gõ khối Hangul đọc là `yu`.',
        answers: ['유'], mode: 'hangul',
        explanation: '유 đọc là yu: ㅠ nằm dưới ㅇ. Trên bàn phím 2-Set, gõ D rồi B.',
      }),
    ], ...meta({ declaration: 'lessons', item: vowelsY }),
  },
  {
    id: `ko:lesson:${vowelPairs}`, stageId: STAGE, unitId: UNIT, order: 4, skill: 'ko:pronunciation',
    titles: { vi: 'Phân biệt các cặp nguyên âm', en: 'Telling vowel pairs apart' },
    vocabIds: introduced({ lessonSlug: vowelPairs }),
    reviewVocabIds: ids({ slugs: ['yeou'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này không có chữ mới. Bài này giúp bạn nghe và đọc cho đúng ba cặp dễ nhầm.'),
          say('Quy luật chung: chữ có nét dọc đọc với môi không tròn, chữ có nét ngang kèm nét ngắn đọc với môi chụm tròn. Riêng âm eu là ngoại lệ, nét ngang nhưng môi dẹt. Khi nghe, hãy tự hỏi môi người nói có tròn không.'),
          say('Cặp thứ nhất. Âm eo, môi không tròn, miệng mở hơn. Rồi âm o, môi tròn.'),
          hangul('어, 오'),
          hangul('어, 오'),
          say('Cặp thứ hai. Âm eu, môi dẹt. Rồi âm u, môi tròn.'),
          hangul('으, 우'),
          hangul('으, 우'),
          say('Cặp thứ ba. Âm yeo, môi không tròn. Rồi âm yo, môi tròn.'),
          hangul('여, 요'),
          hangul('여, 요'),
          say('Chữ La-tinh eo và o trông giống nhau nên dễ làm bạn nhầm. Hãy học bằng âm thanh và hình dáng môi, không chỉ nhìn chữ. Các so sánh với tiếng Việt chỉ là gần đúng.'),
          say('Giờ ba từ mới. Từ đầu tiên nghĩa là đứa trẻ.'),
          hangul('아이, 아이'),
          say('Từ thứ hai nghĩa là dưa chuột.'),
          hangul('오이, 오이'),
          say('Từ thứ ba nghĩa là lý do.'),
          hangul('이유, 이유'),
          say('Giờ bạn xem ví dụ và bấm Nghe từng khối, bấm Nghe chậm để chú ý xem môi tròn hay dẹt.'),
        ],
      }),
      objective({ text: 'Phân biệt khi nghe và khi đọc ba cặp ㅓ/ㅗ, ㅡ/ㅜ, ㅕ/ㅛ; đọc và gõ ba từ 아이 (đứa trẻ), 오이 (dưa chuột), 이유 (lý do).' }),
      explain({
        text: 'Ba cặp dễ lẫn: ㅓ/ㅗ, ㅡ/ㅜ, ㅕ/ㅛ. Trong mỗi cặp, chữ thứ nhất đọc với môi không tròn, chữ thứ hai đọc với môi tròn. ' +
          'ㅓ gần “ơ” nhưng miệng mở hơn; ㅗ gần “ô”. ㅡ gần “ư”; ㅜ gần “u”. ㅕ gần “i-ơ”; ㅛ gần “i-ô” (i rất ngắn, nhấn vào âm sau). ' +
          'Đó chỉ là so sánh gần đúng với tiếng Việt. RR dễ làm bạn nhầm vì eo và o trông giống nhau: hãy học bằng âm thanh và hình dáng môi, ' +
          'không chỉ nhìn chữ La-tinh. Bài này cũng dạy ba từ: 아이 (ai), 오이 (oi), 이유 (iyu).',
      }),
      example({ text: '어 / 오', translation: 'ㅓ môi không tròn, miệng mở hơn; ㅗ môi tròn.', transcription: '[어 오] eo o' }),
      example({ text: '으 / 우', translation: 'ㅡ môi dẹt; ㅜ môi tròn.', transcription: '[으 우] eu u' }),
      example({ text: '여 / 요', translation: 'ㅕ môi không tròn, đứng bên phải; ㅛ môi tròn, nằm dưới.', transcription: '[여 요] yeo yo' }),
      example({
        text: '아이', translation: 'đứa trẻ, trẻ con', transcription: '[아이] ai', vocabIds: ids({ slugs: ['ai'] }),
      }),
      example({
        text: '오이', translation: 'dưa chuột', transcription: '[오이] oi', vocabIds: ids({ slugs: ['oi'] }),
      }),
      example({
        text: '이유', translation: 'lý do', transcription: '[이유] iyu', vocabIds: ids({ slugs: ['iyu'] }),
      }),
      mistake({
        wrong: '오이 → [어이]', right: '오이 → [오이]',
        text: 'Khối đầu của 오이 là ㅗ, tròn môi, gần “ô”. Nếu môi không tròn bạn đang đọc ㅓ (eo), thành âm khác.',
      }),
      tip({
        variant: 'pattern',
        text: 'Quy luật chung của ba cặp: chữ có nét dọc (ㅓ, ㅕ) đọc với môi không tròn; chữ có nét ngang kèm nét ngắn (ㅗ, ㅜ, ㅛ, ㅠ) đọc với môi chụm tròn. ㅡ là ngoại lệ: nét ngang nhưng môi dẹt. ' +
          'Khi nghe, hãy tự hỏi môi người nói có tròn không.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt gương trước mặt. Đọc 어 rồi 오: môi thu tròn lại khi chuyển sang 오. Đọc 으 rồi 우: môi đi từ dẹt sang chụm tròn. Đọc 여 rồi 요: cũng vậy. Nhìn thấy môi đổi hình là bạn đã đọc đúng cặp.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Với mỗi câu nghe, bấm Nghe và đoán trước khi nhìn các phương án.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${vowelPairs}-listen-eo`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['오', '으', '어'], correctIndex: 2,
        listen: { speak: '어', fallback: 'Chọn khối đọc là `eo`.' },
        explanation: 'Khối là 어 (eo): môi không tròn, miệng mở hơn. 오 tròn môi; 으 gần “ư”.',
      }),
      choice({
        key: `${vowelPairs}-listen-u`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['우', '으', '오'], correctIndex: 0,
        listen: { speak: '우', fallback: 'Chọn khối đọc là `u`.' },
        explanation: 'Khối là 우 (u): môi tròn, gần “u”. 으 môi dẹt, gần “ư”.',
      }),
      choice({
        key: `${vowelPairs}-listen-yo`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['여', '요', '유'], correctIndex: 1,
        listen: { speak: '요', fallback: 'Chọn khối đọc là `yo`.' },
        explanation: 'Khối là 요 (yo): môi tròn. 여 (yeo) môi không tròn; 유 (yu) cũng tròn môi nhưng đọc là yu.',
      }),
      choice({
        key: `${vowelPairs}-review-lying`, prompt: 'Ôn ngày 1: khối nào có nguyên âm nằm dưới phụ âm?',
        options: ['아', '어', '우'], correctIndex: 2,
        explanation: '우 có ㅜ là nét ngang nên nằm dưới ㅇ. 어 và 아 có nguyên âm đứng, nằm bên phải ㅇ.',
      }),
      choice({
        key: `${vowelPairs}-meaning-cucumber`, prompt: 'Chọn từ có nghĩa “dưa chuột”.',
        options: ['이유', '오이', '아이'], correctIndex: 1, vocabIds: ids({ slugs: ['oi', 'ai', 'iyu'] }),
        explanation: '오이 (oi) là dưa chuột. 아이 (ai) là đứa trẻ; 이유 (iyu) là lý do.',
      }),
      typed({
        key: `${vowelPairs}-type-child-reason`,
        prompt: 'Gõ hai từ theo thứ tự: “đứa trẻ, trẻ con” (đọc `ai`) rồi “lý do” (đọc `iyu`).',
        answers: ['아이 이유'], mode: 'hangul', vocabIds: ids({ slugs: ['ai', 'iyu'] }),
        explanation: '아이 (ai) là đứa trẻ, 이유 (iyu) là lý do. Trên bàn phím 2-Set: D K D L, rồi D L D B.',
      }),
      typed({
        key: `${vowelPairs}-rr-cucumber`, prompt: 'Gõ RR (chữ La-tinh) của từ 오이.',
        answers: ['oi'], mode: 'romanization', vocabIds: ids({ slugs: ['oi'] }),
        explanation: '오이 là oi: o (ㅗ) + i (ㅣ). Hai âm tiết, đọc liền.',
      }),
      typed({
        key: `${vowelPairs}-rr-child`, prompt: 'Gõ RR (chữ La-tinh) của từ 아이.',
        answers: ['ai'], mode: 'romanization', vocabIds: ids({ slugs: ['ai'] }),
        explanation: '아이 là ai: a (ㅏ) + i (ㅣ), hai âm tiết.',
      }),
      choice({
        key: `${vowelPairs}-meaning-reason`, prompt: 'Chọn từ có nghĩa “lý do”.',
        options: ['이유', '오이', '아이'], correctIndex: 0, vocabIds: ids({ slugs: ['iyu', 'ai', 'oi'] }),
        explanation: '이유 (iyu) là lý do, kết thúc bằng 유. 아이 là đứa trẻ; 오이 là dưa chuột.',
      }),
      choice({
        key: `${vowelPairs}-review-fox`, prompt: 'Ôn bài trước: chọn từ có nghĩa “con cáo”.',
        options: ['아이', '우유', '여우'], correctIndex: 2, vocabIds: ids({ slugs: ['yeou', 'ai', 'uyu'] }),
        explanation: '여우 (yeou) là con cáo. 아이 là đứa trẻ; 우유 là sữa.',
      }),
    ], ...meta({ declaration: 'lessons', item: vowelPairs }),
  },
  {
    id: `ko:lesson:${nasal}`, stageId: STAGE, unitId: UNIT, order: 5, skill: 'ko:hangul',
    titles: { vi: 'Phụ âm ㄴ ㅁ ㄹ', en: 'Consonants ㄴ ㅁ ㄹ' }, vocabIds: introduced({ lessonSlug: nasal }),
    reviewVocabIds: ids({ slugs: ['uyu'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay mình có phụ âm đầu tiên, ba phụ âm mới.'),
          say('Phụ âm thay cho vòng tròn im lặng ở đầu khối, còn vị trí nguyên âm giữ nguyên. Hình chữ cũng giúp bạn nhớ vì nó mô phỏng khẩu hình. Phụ âm n mô phỏng đầu lưỡi chạm vào lợi sau răng trên. Phụ âm m mô phỏng hai môi khép lại.'),
          say('Âm n gần âm n của tiếng Việt. Nghe n ghép với a.'),
          hangul('나, 나'),
          say('Âm m gần âm m. Nghe m ghép với a.'),
          hangul('마, 마'),
          say('Âm còn lại là âm đặc biệt. Đầu lưỡi chạm nhẹ vào lợi trên một lần rất nhanh, nghe gần giữa r và l, không rung lưỡi nhiều lần. Đây không phải chữ r giọng Bắc. Nghe nhé.'),
          hangul('라, 라'),
          say('Giờ nghe n ghép với sáu nguyên âm cơ bản.'),
          hangul('나, 너, 노, 누, 느, 니'),
          say('Và âm m.'),
          hangul('마, 머, 모, 무, 므, 미'),
          say('Và âm đặc biệt.'),
          hangul('라, 러, 로, 루, 르, 리'),
          say('Hai từ mới. Từ thứ nhất, namu, nghĩa là cây hoặc gỗ.'),
          hangul('나무, 나무'),
          say('Từ thứ hai, eomeoni, nghĩa là mẹ.'),
          hangul('어머니, 어머니'),
          say('Đây là so sánh gần đúng với tiếng Việt. Giờ bạn xem ví dụ và bấm Nghe từng khối, đặc biệt là hàng âm lưỡi vỗ nhé.'),
        ],
      }),
      objective({ text: 'Đọc ba phụ âm đầu ㄴ ㅁ ㄹ ghép với các nguyên âm; đọc và gõ hai từ 나무 (cây), 어머니 (mẹ).' }),
      explain({
        text: 'Phụ âm thay ㅇ ở đầu khối, vị trí nguyên âm giữ nguyên: 나 (nguyên âm đứng), 노 (nguyên âm nằm). ' +
          'ㄴ gần “n”; ㅁ gần “m”. ㄹ là âm đặc biệt: đầu lưỡi chạm nhẹ vào lợi trên một lần rất nhanh (r vỗ), nghe gần giữa “r” và “l”, ' +
          'không rung lưỡi nhiều lần; đây không phải “r” giọng Bắc (đọc như “z”) hay “d”. RR viết ㄹ ở đầu khối là r: 라 (ra), 리 (ri). ' +
          'Đây là so sánh gần đúng với tiếng Việt. Từ mới: 나무 (namu) là cây, gỗ; 어머니 (eomeoni) là mẹ.',
      }),
      example({
        text: '나 너 노 누 느 니', translation: 'ㄴ ghép với sáu nguyên âm cơ bản.', transcription: '[나 너 노 누 느 니] na neo no nu neu ni',
      }),
      example({
        text: '마 머 모 무 므 미', translation: 'ㅁ ghép với sáu nguyên âm cơ bản.', transcription: '[마 머 모 무 므 미] ma meo mo mu meu mi',
      }),
      example({
        text: '라 러 로 루 르 리', translation: 'ㄹ (r vỗ nhẹ) ghép với sáu nguyên âm cơ bản.', transcription: '[라 러 로 루 르 리] ra reo ro ru reu ri',
      }),
      example({
        text: '나무', translation: 'cây, gỗ', transcription: '[나무] namu', vocabIds: ids({ slugs: ['namu'] }),
      }),
      example({
        text: '어머니', translation: 'mẹ', transcription: '[어머니] eomeoni', vocabIds: ids({ slugs: ['eomeoni'] }),
      }),
      mistake({
        wrong: '러 → ro', right: '러 → reo',
        text: 'Khối 러 có ㅓ, không phải ㅗ: đọc reo (môi không tròn). 로 mới là ro, môi tròn. Cặp ㅓ/ㅗ vẫn áp dụng khi có phụ âm.',
      }),
      mistake({
        wrong: '어머니 → [어마니]', right: '어머니 → [어머니]',
        text: 'Khối giữa của 어머니 là 머 (ㅁ + ㅓ), đọc meo. Đừng đọc thành 마 (ma): ㅓ và ㅏ khác nhau về độ mở miệng.',
      }),
      tip({
        variant: 'pattern',
        text: 'Theo cách người ta thiết kế Hangul (Hunminjeongeum Haerye, 1446), hình chữ mô phỏng khẩu hình. ㄴ mô phỏng đầu lưỡi chạm vào lợi phía sau răng trên; ' +
          'ㅁ mô phỏng miệng khép, hình vuông của hai môi. Nhìn chữ là nhớ chỗ phát âm.',
      }),
      tip({
        variant: 'articulation',
        text: 'ㅁ: khép hai môi rồi mở ra. Bịt nhẹ mũi khi đọc 마 sẽ thấy âm bị nghẹt, vì ㅁ phát ra qua mũi. ㄴ: đầu lưỡi chạm lợi phía sau răng trên. ' +
          'ㄹ: đừng cuộn lưỡi rung liên tục; chỉ chạm một lần lên lợi trên, nhanh và nhẹ, rồi chuyển sang nguyên âm.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che phần phiên âm, đọc to hàng 나 너 노 누 느 니 rồi hàng 마… và 라…, bấm Nghe để đối chiếu.\n• Riêng ㄹ, đọc thật chậm và đếm đúng một lần chạm lưỡi.',
      }),
    ],
    questions: [
      choice({
        key: `${nasal}-compose-nu`, prompt: 'ㄴ + ㅜ tạo thành khối nào?',
        options: ['누', '노', '느'], correctIndex: 0,
        explanation: 'ㅜ nằm dưới ㄴ: 누 (nu). 노 có ㅗ và 느 có ㅡ.',
      }),
      choice({
        key: `${nasal}-flap-r`, prompt: 'Chữ nào là phụ âm đọc như “r” vỗ nhẹ, đầu lưỡi chạm lợi trên một lần?',
        options: ['ㄴ', 'ㅁ', 'ㄹ'], correctIndex: 2,
        explanation: 'ㄹ là r vỗ nhẹ. ㄴ gần “n”; ㅁ gần “m”.',
      }),
      choice({
        key: `${nasal}-listen-meo`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.',
        options: ['마', '머', '모'], correctIndex: 1,
        listen: { speak: '머', fallback: 'Chọn khối đọc là `meo`.' },
        explanation: 'Khối là 머 (meo), có ㅓ. 모 (mo) tròn môi; 마 (ma) có ㅏ.',
      }),
      choice({
        key: `${nasal}-meaning-tree`, prompt: 'Chọn từ có nghĩa “cây, gỗ”.',
        options: ['아이', '나무', '어머니'], correctIndex: 1, vocabIds: ids({ slugs: ['namu', 'eomeoni', 'ai'] }),
        explanation: '나무 (namu) là cây, gỗ. 어머니 (eomeoni) là mẹ; 아이 (ai) là đứa trẻ.',
      }),
      choice({
        key: `${nasal}-meaning-mother`, prompt: 'Chọn từ có nghĩa “mẹ”.',
        options: ['우유', '나무', '어머니'], correctIndex: 2, vocabIds: ids({ slugs: ['eomeoni', 'namu', 'uyu'] }),
        explanation: '어머니 (eomeoni) là mẹ, có ba khối. 나무 là cây; 우유 là sữa.',
      }),
      typed({
        key: `${nasal}-rr-tree`, prompt: 'Gõ RR (chữ La-tinh) của từ 나무.',
        answers: ['namu'], mode: 'romanization', vocabIds: ids({ slugs: ['namu'] }),
        explanation: '나무 là namu: na (ㄴ + ㅏ) + mu (ㅁ + ㅜ).',
      }),
      typed({
        key: `${nasal}-rr-mother`, prompt: 'Gõ RR (chữ La-tinh) của từ 어머니.',
        answers: ['eomeoni'], mode: 'romanization', vocabIds: ids({ slugs: ['eomeoni'] }),
        explanation: '어머니 là eomeoni: eo + meo + ni. eo là một âm (ㅓ), không đọc “e-o”.',
      }),
      typed({
        key: `${nasal}-type-tree-mother`,
        prompt: 'Gõ hai từ theo thứ tự: “cây” (đọc `namu`) rồi “mẹ” (đọc `eomeoni`).',
        answers: ['나무 어머니'], mode: 'hangul', vocabIds: ids({ slugs: ['namu', 'eomeoni'] }),
        explanation: '나무 (cây) rồi 어머니 (mẹ). Gõ từng khối từ trái sang phải; bàn phím tự ghép chữ cái thành khối.',
      }),
      choice({
        key: `${nasal}-review-milk`, prompt: 'Ôn bài trước: chọn từ có nghĩa “sữa”.',
        options: ['우유', '나무', '여우'], correctIndex: 0, vocabIds: ids({ slugs: ['yeou', 'uyu', 'namu'] }),
        explanation: '우유 (uyu) là sữa. 여우 (yeou) là con cáo; 나무 là cây.',
      }),
      typed({
        key: `${nasal}-review-letter-of-neu`, prompt: 'Ôn ngày 1: nguyên âm của khối 느 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅡ'], mode: 'jamo',
        explanation: '느 gồm ㄴ ở trên và nguyên âm ㅡ ở dưới (neu). Trên bàn phím 2-Set, ㅡ là phím M.',
      }),
    ], ...meta({ declaration: 'lessons', item: nasal }),
  },
  {
    id: `ko:lesson:${plain}`, stageId: STAGE, unitId: UNIT, order: 6, skill: 'ko:hangul',
    titles: { vi: 'Phụ âm ㄱ ㄷ ㅂ ㅅ ㅈ ㅎ', en: 'Consonants ㄱ ㄷ ㅂ ㅅ ㅈ ㅎ' }, vocabIds: introduced({ lessonSlug: plain }),
    reviewVocabIds: ids({ slugs: ['yeou'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này có sáu phụ âm mới.'),
          say('Quy luật về hình chữ: bốn chữ là chữ cũ cộng thêm nét. Chữ d là chữ n thêm nét, chữ b là chữ m thêm nét, chữ j là chữ s thêm nét, chữ h là chữ vòng tròn thêm nét. Chữ cùng họ thì phát âm gần chỗ nhau.'),
          say('Bốn âm g, d, b, j gọi là âm thường. Ở đầu từ, đọc nhẹ, hơi bật một chút. Chúng không giống chữ cùng tên trong tiếng Việt: chữ d không phải đ, chữ j không phải gi. So sánh này chỉ là gần đúng, hãy học bằng tai.'),
          say('Nghe g, d, b ghép với a.'),
          hangul('가, 다, 바'),
          say('Nghe j, s, h ghép với a. Âm s gần s, âm h gần h.'),
          hangul('자, 사, 하'),
          say('Giờ sáu từ mới. Bố.'),
          hangul('아버지, 아버지'),
          say('Biển.'),
          hangul('바다, 바다'),
          say('Mũ.'),
          hangul('모자, 모자'),
          say('Thịt.'),
          hangul('고기, 고기'),
          say('Bản đồ.'),
          hangul('지도, 지도'),
          say('Âm thanh, tiếng.'),
          hangul('소리, 소리'),
          say('Giữa hai nguyên âm, âm thường nghe nhẹ hơn, như trong từ thịt. Giờ bạn xem ví dụ và bấm Nghe từng khối, nghe kỹ phụ âm đầu mỗi từ nhé.'),
        ],
      }),
      objective({ text: 'Đọc sáu phụ âm đầu ㄱ ㄷ ㅂ ㅅ ㅈ ㅎ (ㄱ ㄷ ㅂ ㅈ là âm thường, đọc nhẹ); đọc và gõ sáu từ: 아버지, 바다, 모자, 고기, 지도, 소리.' }),
      explain({
        text: 'Sáu phụ âm: ㄱ (g), ㄷ (d), ㅂ (b), ㅅ (s), ㅈ (j), ㅎ (h); trong ngoặc là cách viết RR. ' +
          'Nhóm ㄱ ㄷ ㅂ ㅈ gọi là âm thường. Ở đầu từ, âm thường đọc nhẹ, hơi bật một chút, và giọng thấp hơn nguyên âm sau. ' +
          'Hãy học bằng tai: không có chữ Việt nào khớp hẳn, nên các so sánh dưới đây chỉ là gần đúng. ' +
          'Chữ RR g, d, b, j không đọc như chữ cùng tên trong tiếng Việt: ㄷ (d) KHÔNG phải “đ”, ㅈ (j) không phải “gi”, ' +
          'ㅂ (b) và ㄱ (g) cũng không phải “b”, “g” của tiếng Việt. ㅅ gần “s”; ㅎ gần “h”. ' +
          'Giữa hai nguyên âm, âm thường nghe nhẹ hơn, gần như có rung (như trong 고기), nhưng RR vẫn viết g, d, b, j. ' +
          'Chữ ㅅ trước ㅣ nghe gần “sh” (시 gần “shi”). Từ mới: 아버지 (abeoji) bố, 바다 (bada) biển, 모자 (moja) mũ, ' +
          '고기 (gogi) thịt, 지도 (jido) bản đồ, 소리 (sori) âm thanh, tiếng.',
      }),
      example({ text: '가 다 바', translation: 'ㄱ ㄷ ㅂ ghép với ㅏ: g, d, b đọc nhẹ, hơi bật một chút (không phải “g, đ, b” tiếng Việt).', transcription: '[가 다 바] ga da ba' }),
      example({ text: '자 사 하', translation: 'ㅈ ㅅ ㅎ ghép với ㅏ: j, s, h.', transcription: '[자 사 하] ja sa ha' }),
      example({
        text: '아버지 / 바다', translation: 'bố, cha / biển', transcription: '[아버지 바다] abeoji bada',
        vocabIds: ids({ slugs: ['abeoji', 'bada'] }),
      }),
      example({
        text: '모자 / 고기', translation: 'mũ / thịt', transcription: '[모자 고기] moja gogi',
        vocabIds: ids({ slugs: ['moja', 'gogi'] }),
      }),
      example({
        text: '지도 / 소리', translation: 'bản đồ / âm thanh, tiếng', transcription: '[지도 소리] jido sori',
        vocabIds: ids({ slugs: ['jido', 'sori'] }),
      }),
      mistake({
        wrong: '다 → tha', right: '다 → da',
        text: 'ㄷ không phải “đ” tiếng Việt, cũng không bật hơi mạnh như “th”. Đọc nhẹ, hơi bật một chút, đầu lưỡi chạm lợi trên; RR viết là d nhưng không đọc như chữ d giọng Bắc.',
      }),
      tip({
        variant: 'pattern',
        text: 'Hình chữ mô phỏng khẩu hình (Hunminjeongeum Haerye, 1446): ㄱ mô phỏng gốc lưỡi nâng lên về phía vòm mềm; ㅅ mô phỏng hình chiếc răng; ㅇ mô phỏng cổ họng. ' +
          'Các chữ còn lại là chữ cũ cộng nét: ㄷ là ㄴ thêm nét, ㅂ là ㅁ thêm nét, ㅈ là ㅅ thêm nét, ㅎ là ㅇ thêm nét. Chữ cùng họ thì phát âm gần chỗ nhau.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt một tờ giấy mỏng trước miệng khi đọc 가: giấy lay nhẹ, vì âm thường có một chút hơi bật ra. Nhớ cảm giác này để so sánh với các âm khác ở bài sau.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Nhận ra họ chữ: nhìn ㄷ rồi nói “ㄴ thêm nét”, nhìn ㅂ rồi nói “ㅁ thêm nét”, rồi mới đọc.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${plain}-compose-go`, prompt: 'ㄱ + ㅗ tạo thành khối nào?',
        options: ['구', '고', '거'], correctIndex: 1,
        explanation: 'ㅗ nằm dưới ㄱ: 고 (go). 거 có ㅓ và 구 có ㅜ.',
      }),
      choice({
        key: `${plain}-block-ja`, prompt: 'Khối nào đọc là `ja`?',
        options: ['사', '하', '자'], correctIndex: 2,
        explanation: '자 đọc là ja (ㅈ + ㅏ). 사 là sa và 하 là ha.',
      }),
      choice({
        key: `${plain}-words-family`, prompt: 'Chọn dòng ghép đúng nghĩa: 아버지 / 바다 / 모자.',
        options: [vi('bố / biển / mũ'), vi('biển / bố / mũ'), vi('mũ / biển / bố')], correctIndex: 0,
        vocabIds: ids({ slugs: ['abeoji', 'bada', 'moja'] }),
        explanation: '아버지 là bố, 바다 là biển, 모자 là mũ.',
      }),
      choice({
        key: `${plain}-words-things`, prompt: 'Chọn dòng ghép đúng nghĩa: 고기 / 지도 / 소리.',
        options: [vi('bản đồ / thịt / âm thanh'), vi('âm thanh / bản đồ / thịt'), vi('thịt / bản đồ / âm thanh')], correctIndex: 2, vocabIds: ids({ slugs: ['gogi', 'jido', 'sori'] }),
        explanation: '고기 là thịt, 지도 là bản đồ, 소리 là âm thanh, tiếng.',
      }),
      typed({
        key: `${plain}-rr-sea`, prompt: 'Gõ RR (chữ La-tinh) của từ 바다.',
        answers: ['bada'], mode: 'romanization', vocabIds: ids({ slugs: ['bada'] }),
        explanation: '바다 là bada: ba (ㅂ + ㅏ) + da (ㄷ + ㅏ). RR viết d, không viết t.',
      }),
      typed({
        key: `${plain}-listen-meat`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi gõ từ bạn nghe thấy bằng Hangul.',
        answers: ['고기'], mode: 'hangul', vocabIds: ids({ slugs: ['gogi'] }),
        listen: { speak: '고기', fallback: 'Gõ Hangul cho từ đọc là `gogi`.' },
        explanation: '고기 (gogi) là thịt: 고 rồi 기. ㄱ ở giữa từ nghe nhẹ, gần “g”.',
      }),
      typed({
        key: `${plain}-type-father-hat`,
        prompt: 'Gõ hai từ theo thứ tự: “bố” (đọc `abeoji`) rồi “mũ” (đọc `moja`).',
        answers: ['아버지 모자'], mode: 'hangul', vocabIds: ids({ slugs: ['abeoji', 'moja'] }),
        explanation: '아버지 (bố) rồi 모자 (mũ). Gõ từng khối từ trái sang phải.',
      }),
      typed({
        key: `${plain}-type-map-sound`,
        prompt: 'Gõ hai từ theo thứ tự: “bản đồ” (đọc `jido`) rồi “âm thanh” (đọc `sori`).',
        answers: ['지도 소리'], mode: 'hangul', vocabIds: ids({ slugs: ['jido', 'sori'] }),
        explanation: '지도 (bản đồ) rồi 소리 (âm thanh, tiếng).',
      }),
      choice({
        key: `${plain}-review-fox`, prompt: 'Ôn ngày 2: chọn từ có nghĩa “con cáo”.',
        options: ['우유', '여우', '나무'], correctIndex: 1, vocabIds: ids({ slugs: ['yeou', 'namu', 'uyu'] }),
        explanation: '여우 (yeou) là con cáo. 나무 là cây; 우유 là sữa.',
      }),
      typed({
        key: `${plain}-review-letter-of-seo`, prompt: 'Ôn ngày 1: nguyên âm của khối 서 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅓ'], mode: 'jamo',
        explanation: '서 gồm ㅅ và nguyên âm ㅓ (seo). Trên bàn phím 2-Set, ㅓ là phím J.',
      }),
    ], ...meta({ declaration: 'lessons', item: plain }),
  },
];

/**
 * Explicit unit schedule, one row per day; days, quests and test groups are all generated from it (schedule.ts).
 * Estimates (author, not measured with beginners): D1 10 + 10 + 6 = 26 min, D2 26 min, D3 10 + 10 + 10 (checkpoint) = 30
 * min, plus 3 min for the optional keyboard side quest. Day 1 has no earlier day, so its three review questions are a
 * warm-up on the same day. The D2 words are reviewed on D3 (the lessons and the checkpoint list them).
 */
export const schedule: readonly ScheduleRow[] = [
  {
    day: 1, mainLessons: [vowelsBasic, blockLayout],
    sideQuests: [{
      slug: 'side-keyboard-setup', lessonSlugs: [vowelsBasic],
      titles: { vi: 'Bật bàn phím Hàn', en: 'Set up the Korean keyboard' },
      activity: 'Thêm bàn phím Hàn trên thiết bị theo hướng dẫn trong bài sáu nguyên âm. Mở một ô ghi chú, gõ ㅇ rồi lần lượt ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ ' +
        'và kiểm tra ra các khối 아 어 오 우 으 이. Hoạt động này bạn tự xác nhận, không chấm điểm.',
    }],
    test: { slug: 'h1-day1', kind: 'daily', reviewVocabIds: [], warmUp: true },
  },
  { day: 2, mainLessons: [vowelsY, vowelPairs], sideQuests: [],
    test: { slug: 'h1-day2', kind: 'daily', reviewVocabIds: [], warmUp: false } },
  { day: 3, mainLessons: [nasal, plain], sideQuests: [],
    test: { slug: 'h1-day3', kind: 'unit', reviewVocabIds: ids({ slugs: ['yeou', 'uyu', 'ai', 'oi', 'iyu'] }), warmUp: false } },
];
assertSchedule(schedule);

/**
 * Letters taught up to the end of each lesson (cumulative). Questions, options, answers and RR of a lesson may only use
 * these (rule D13); a test question may use everything taught up to the last lesson of its day.
 */
export const taughtJamoAfter: Readonly<Record<string, string>> = {
  [vowelsBasic]: 'ㅇㅏㅓㅗㅜㅡㅣ',
  [blockLayout]: 'ㅇㅏㅓㅗㅜㅡㅣ',
  [vowelsY]: 'ㅇㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠ',
  [vowelPairs]: 'ㅇㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠ',
  [nasal]: 'ㅇㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠㄴㅁㄹ',
  [plain]: 'ㅇㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠㄴㅁㄹㄱㄷㅂㅅㅈㅎ',
};

/** Taught letters for a question of this unit: by lesson slug for practice, by the day's last lesson for a test. */
export function taughtJamoFor(question: Question): string | undefined {
  const practice = Object.keys(taughtJamoAfter).find((slug) => question.id.startsWith(`ko:question:${slug}-`));
  if (practice !== undefined) return taughtJamoAfter[practice];
  const row = schedule.find(({ test }) => question.id.startsWith(`ko:assessment:${test.slug}-`));
  return row === undefined ? undefined : taughtJamoAfter[row.mainLessons[row.mainLessons.length - 1]!];
}

/** Test questions get their lesson slot (a, b or c) or the unit review group from their day. */
function daily({ question, day, category }: { question: Question; day: number; category: QuestionCategory }): Question {
  return placeAssessment({ question, row: schedule.find((row) => row.day === day)!, category, unitId: UNIT, meta });
}

// New syllables, sequences, glosses and numbers; no practice answer key is reused.
export const assessments: readonly Question[] = [
  // ---------------------------------------------------------------- Day 1 (4 / 3 / 3 warm-up)
  daily({ day: 1, category: 'lesson-a', question: choice({
    key: 'h1-day1-a-sound-a', prompt: 'Ngày 1: nguyên âm nào đọc gần “a” trong tiếng Việt nhất?',
    options: ['ㅓ', 'ㅜ', 'ㅏ'], correctIndex: 2,
    explanation: 'ㅏ gần “a”. ㅓ gần “ơ” và ㅜ gần “u”.' }) }),
  daily({ day: 1, category: 'lesson-a', question: choice({
    key: 'h1-day1-a-silent-ieung', prompt: 'Ngày 1: chữ ㅇ đứng đầu khối 이 được đọc thế nào?',
    options: [vi('Không đọc, chỉ giữ chỗ'), vi('Đọc thành âm ng ở đầu'), vi('Đọc thành âm ô ở đầu')], correctIndex: 0,
    explanation: 'ㅇ ở đầu khối im lặng; 이 chỉ đọc là i.' }) }),
  daily({ day: 1, category: 'lesson-a', question: typed({
    key: 'h1-day1-a-rr-eu', prompt: 'Ngày 1: gõ RR (chữ La-tinh) của khối 으.',
    answers: ['eu'], mode: 'romanization',
    explanation: '으 đọc là eu: một âm, gần “ư”, môi dẹt.' }) }),
  daily({ day: 1, category: 'lesson-a', question: typed({
    key: 'h1-day1-a-seq-i-o-a', prompt: 'Ngày 1: gõ ba khối đọc lần lượt là `i`, `o`, `a`.',
    answers: ['이오아'], mode: 'hangul',
    explanation: 'i là 이, o là 오, a là 아: 이오아. Gõ phụ âm ㅇ trước rồi nguyên âm, từng khối một.' }) }),
  daily({ day: 1, category: 'lesson-b', question: choice({
    key: 'h1-day1-b-compose-i', prompt: 'Ngày 1: ㅇ + ㅣ tạo thành khối nào?',
    options: ['으', '이', '어'], correctIndex: 1,
    explanation: 'ㅣ là nét dọc nên đứng bên phải ㅇ: 이. 어 có ㅓ và 으 có ㅡ.' }) }),
  daily({ day: 1, category: 'lesson-b', question: typed({
    key: 'h1-day1-b-letter-i', prompt: 'Ngày 1: nguyên âm của khối 이 là chữ nào? Gõ đúng một chữ cái.',
    answers: ['ㅣ'], mode: 'jamo',
    explanation: '이 gồm ㅇ và nguyên âm ㅣ. Trên bàn phím 2-Set, ㅣ là phím L.' }) }),
  daily({ day: 1, category: 'lesson-b', question: typed({
    key: 'h1-day1-b-type-eu', prompt: 'Ngày 1: gõ khối đọc là `eu`; nguyên âm nằm dưới phụ âm.',
    answers: ['으'], mode: 'hangul',
    explanation: '으 có ㅡ nằm ngang, dưới ㅇ. Trên bàn phím 2-Set, gõ D rồi M.' }) }),
  daily({ day: 1, category: 'review', question: choice({
    key: 'h1-day1-review-rr-eo', prompt: 'Khởi động ngày 1: theo RR, khối 어 đọc là gì?',
    options: ['o', 'u', 'eo'], correctIndex: 2,
    explanation: '어 đọc là eo, một âm gần “ơ”. o là 오.' }) }),
  daily({ day: 1, category: 'review', question: typed({
    key: 'h1-day1-review-rr-a', prompt: 'Khởi động ngày 1: gõ RR (chữ La-tinh) của khối 아.',
    answers: ['a'], mode: 'romanization',
    explanation: '아 đọc là a: ㅇ im lặng, ㅏ gần “a”.' }) }),
  daily({ day: 1, category: 'review', question: typed({
    key: 'h1-day1-review-seq-u-eu', prompt: 'Khởi động ngày 1: gõ hai khối đọc lần lượt là `u` rồi `eu`.',
    answers: ['우으'], mode: 'hangul',
    explanation: 'u là 우, eu là 으: 우으. Cả hai nguyên âm đều nằm dưới ㅇ.' }) }),
  // ---------------------------------------------------------------- Day 2 (4 / 3 / 3 review of day 1)
  daily({ day: 2, category: 'lesson-a', question: choice({
    key: 'h1-day2-a-extra-stroke', prompt: 'Ngày 2: nguyên âm nào là ㅏ thêm một nét ngắn (đọc lướt “i” rồi a)?',
    options: ['ㅛ', 'ㅑ', 'ㅕ'], correctIndex: 1,
    explanation: 'ㅏ thêm nét thành ㅑ (ya). ㅕ là ㅓ thêm nét và ㅛ là ㅗ thêm nét.' }) }),
  daily({ day: 2, category: 'lesson-a', question: choice({
    key: 'h1-day2-a-meaning-fox', prompt: 'Ngày 2: 여우 có nghĩa là gì?',
    options: [vi('Sữa'), vi('Lý do'), vi('Con cáo')], correctIndex: 2, vocabIds: ids({ slugs: ['yeou'] }),
    explanation: '여우 (yeou) là con cáo. 우유 là sữa; 이유 là lý do.' }) }),
  daily({ day: 2, category: 'lesson-a', question: typed({
    key: 'h1-day2-a-rr-ya', prompt: 'Ngày 2: gõ RR (chữ La-tinh) của khối 야.',
    answers: ['ya'], mode: 'romanization',
    explanation: '야 đọc là ya: ㅑ là ㅏ thêm một nét, đọc lướt “i” rồi a.' }) }),
  daily({ day: 2, category: 'lesson-a', question: typed({
    key: 'h1-day2-a-seq-yo-yeo', prompt: 'Ngày 2: gõ hai khối đọc lần lượt là `yo` rồi `yeo`.',
    answers: ['요여'], mode: 'hangul',
    explanation: 'yo là 요 (nằm dưới ㅇ), yeo là 여 (đứng bên phải ㅇ): 요여.' }) }),
  daily({ day: 2, category: 'lesson-b', question: choice({
    key: 'h1-day2-b-listen-ya', prompt: 'Ngày 2: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['야', '여', '요'], correctIndex: 0,
    listen: { speak: '야', fallback: 'Chọn khối đọc là `ya`.' },
    explanation: 'Khối là 야 (ya). 여 là yeo và 요 là yo.' }) }),
  daily({ day: 2, category: 'lesson-b', question: choice({
    key: 'h1-day2-b-meaning-child', prompt: 'Ngày 2: 아이 có nghĩa là gì?',
    options: [vi('Đứa trẻ'), vi('Dưa chuột'), vi('Con cáo')], correctIndex: 0, vocabIds: ids({ slugs: ['ai'] }),
    explanation: '아이 (ai) là đứa trẻ, trẻ con. 오이 là dưa chuột; 여우 là con cáo.' }) }),
  daily({ day: 2, category: 'lesson-b', question: typed({
    key: 'h1-day2-b-type-child-milk',
    prompt: 'Ngày 2: gõ hai từ theo thứ tự: “đứa trẻ” (đọc `ai`) rồi “sữa” (đọc `uyu`).',
    answers: ['아이 우유'], mode: 'hangul', vocabIds: ids({ slugs: ['ai', 'uyu'] }),
    explanation: '아이 (đứa trẻ) rồi 우유 (sữa).' }) }),
  daily({ day: 2, category: 'review', question: choice({
    key: 'h1-day2-review-layout', prompt: 'Ôn ngày 1: khối 우 và khối 아 xếp chữ cái khác nhau thế nào?',
    options: [vi('ㅜ nằm bên phải ㅇ, ㅏ nằm dưới ㅇ'), vi('Cả hai đều nằm bên phải ㅇ'), vi('ㅜ nằm dưới ㅇ, ㅏ nằm bên phải ㅇ')], correctIndex: 2,
    explanation: 'ㅜ có nét ngang nên nằm dưới ㅇ; ㅏ có nét dọc nên nằm bên phải ㅇ.' }) }),
  daily({ day: 2, category: 'review', question: typed({
    key: 'h1-day2-review-seq-eo-u-i', prompt: 'Ôn ngày 1: gõ ba khối đọc lần lượt là `eo`, `u`, `i`.',
    answers: ['어우이'], mode: 'hangul',
    explanation: 'eo là 어, u là 우, i là 이: 어우이.' }) }),
  daily({ day: 2, category: 'review', question: choice({
    key: 'h1-day2-review-flat-voice', prompt: 'Ôn ngày 1: khi đọc các khối Hàn như 아, bạn nên làm gì với giọng?',
    options: [vi('Xuống giọng như dấu huyền'), vi('Giữ giọng phẳng, không gán dấu'), vi('Lên giọng như dấu sắc')], correctIndex: 1,
    explanation: 'Tiếng Hàn không dùng thanh điệu để phân biệt từ như tiếng Việt, nên giữ giọng phẳng.' }) }),
  // ---------------------------------------------------------------- Day 3 checkpoint (5 / 5 / 10)
  daily({ day: 3, category: 'lesson-a', question: choice({
    key: 'h1-day3-a-compose-mo', prompt: 'Ngày 3: ㅁ + ㅗ tạo thành khối nào?',
    options: ['모', '무', '머'], correctIndex: 0,
    explanation: 'ㅗ nằm dưới ㅁ: 모 (mo). 무 có ㅜ và 머 có ㅓ.' }) }),
  daily({ day: 3, category: 'lesson-a', question: choice({
    key: 'h1-day3-a-listen-ra', prompt: 'Ngày 3: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['나', '마', '라'], correctIndex: 2,
    listen: { speak: '라', fallback: 'Chọn khối đọc là `ra`.' },
    explanation: 'Khối là 라 (ra), có ㄹ (r vỗ nhẹ). 나 là na và 마 là ma.' }) }),
  daily({ day: 3, category: 'lesson-a', question: typed({
    key: 'h1-day3-a-rr-ri', prompt: 'Ngày 3: gõ RR (chữ La-tinh) của khối 리.',
    answers: ['ri'], mode: 'romanization',
    explanation: '리 đọc là ri: ㄹ (r vỗ nhẹ) + ㅣ.' }) }),
  daily({ day: 3, category: 'lesson-a', question: typed({
    key: 'h1-day3-a-type-neu', prompt: 'Ngày 3: gõ khối đọc là `neu`.',
    answers: ['느'], mode: 'hangul',
    explanation: '느 đọc là neu: ㄴ ở trên, ㅡ nằm dưới. Trên bàn phím 2-Set, gõ S rồi M.' }) }),
  daily({ day: 3, category: 'lesson-a', question: choice({
    key: 'h1-day3-a-meaning-tree', prompt: 'Ngày 3: 나무 có nghĩa là gì?',
    options: [vi('Biển'), vi('Cây, gỗ'), vi('Mẹ')], correctIndex: 1, vocabIds: ids({ slugs: ['namu'] }),
    explanation: '나무 (namu) là cây, gỗ. 어머니 là mẹ; 바다 là biển.' }) }),
  daily({ day: 3, category: 'lesson-b', question: choice({
    key: 'h1-day3-b-compose-so', prompt: 'Ngày 3: ㅅ + ㅗ tạo thành khối nào?',
    options: ['서', '수', '소'], correctIndex: 2,
    explanation: 'ㅗ nằm dưới ㅅ: 소 (so). 서 có ㅓ và 수 có ㅜ.' }) }),
  daily({ day: 3, category: 'lesson-b', question: choice({
    key: 'h1-day3-b-listen-da', prompt: 'Ngày 3: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['다', '가', '바'], correctIndex: 0,
    listen: { speak: '다', fallback: 'Chọn khối đọc là `da`.' },
    explanation: 'Khối là 다 (da), có ㄷ nhẹ, không phải “đ”. 가 là ga và 바 là ba.' }) }),
  daily({ day: 3, category: 'lesson-b', question: typed({
    key: 'h1-day3-b-rr-ja', prompt: 'Ngày 3: gõ RR (chữ La-tinh) của khối 자.',
    answers: ['ja'], mode: 'romanization',
    explanation: '자 đọc là ja: ㅈ (đọc nhẹ, không phải “gi”) + ㅏ.' }) }),
  daily({ day: 3, category: 'lesson-b', question: typed({
    key: 'h1-day3-b-listen-sea', prompt: 'Ngày 3: bấm nghe, rồi gõ từ bạn nghe được bằng Hangul.',
    answers: ['바다'], mode: 'hangul', vocabIds: ids({ slugs: ['bada'] }),
    listen: { speak: '바다', fallback: 'Gõ Hangul cho từ đọc là `bada`.' },
    explanation: '바다 (bada) là biển: 바 rồi 다.' }) }),
  daily({ day: 3, category: 'lesson-b', question: choice({
    key: 'h1-day3-b-meaning-meat', prompt: 'Ngày 3: 고기 có nghĩa là gì?',
    options: [vi('Mũ'), vi('Thịt'), vi('Bản đồ')], correctIndex: 1, vocabIds: ids({ slugs: ['gogi'] }),
    explanation: '고기 (gogi) là thịt. 지도 là bản đồ; 모자 là mũ.' }) }),
  daily({ day: 3, category: 'review', question: typed({
    key: 'h1-day3-review-seq-o-eo-a', prompt: 'Ôn ngày 1: gõ ba khối đọc lần lượt là `o`, `eo`, `a`.',
    answers: ['오어아'], mode: 'hangul',
    explanation: 'o là 오, eo là 어, a là 아: 오어아.' }) }),
  daily({ day: 3, category: 'review', question: choice({
    key: 'h1-day3-review-eo-vs-o', prompt: 'Ôn ngày 1: ㅓ khác ㅗ ở điểm nào?',
    options: [vi('Hai chữ đọc giống nhau'), vi('ㅓ môi không tròn, ㅗ môi tròn'), vi('ㅓ môi tròn, ㅗ môi không tròn')], correctIndex: 1,
    explanation: 'ㅓ (eo) giữ môi không tròn, miệng mở hơn; ㅗ (o) chụm môi tròn.' }) }),
  daily({ day: 3, category: 'review', question: choice({
    key: 'h1-day3-review-typing-order', prompt: 'Ôn ngày 1: trên bàn phím Hàn, gõ khối 아 theo thứ tự nào?',
    options: [vi('Gõ ㅏ rồi gõ ㅇ'), vi('Gõ cả hai cùng lúc'), vi('Gõ ㅇ rồi gõ ㅏ')], correctIndex: 2,
    explanation: 'Luôn gõ phụ âm trước, nguyên âm sau; gõ ㅏ trước không ghép thành 아.' }) }),
  daily({ day: 3, category: 'review', question: choice({
    key: 'h1-day3-review-meaning-cucumber', prompt: 'Ôn ngày 2: 오이 có nghĩa là gì?',
    options: [vi('Dưa chuột'), vi('Lý do'), vi('Sữa')], correctIndex: 0, vocabIds: ids({ slugs: ['oi'] }),
    explanation: '오이 (oi) là dưa chuột. 이유 là lý do; 우유 là sữa.' }) }),
  daily({ day: 3, category: 'review', question: choice({
    key: 'h1-day3-review-meaning-reason', prompt: 'Ôn ngày 2: 이유 có nghĩa là gì?',
    options: [vi('Đứa trẻ'), vi('Con cáo'), vi('Lý do')], correctIndex: 2, vocabIds: ids({ slugs: ['iyu'] }),
    explanation: '이유 (iyu) là lý do. 아이 là đứa trẻ; 여우 là con cáo.' }) }),
  daily({ day: 3, category: 'review', question: typed({
    key: 'h1-day3-review-rr-milk', prompt: 'Ôn ngày 2: gõ RR (chữ La-tinh) của từ 우유.',
    answers: ['uyu'], mode: 'romanization', vocabIds: ids({ slugs: ['uyu'] }),
    explanation: '우유 là uyu: u (ㅜ) + yu (ㅠ).' }) }),
  daily({ day: 3, category: 'review', question: choice({
    key: 'h1-day3-review-extra-stroke-u', prompt: 'Ôn ngày 2: nguyên âm nào là ㅜ thêm một nét ngắn?',
    options: ['ㅕ', 'ㅠ', 'ㅛ'], correctIndex: 1,
    explanation: 'ㅜ thêm nét thành ㅠ (yu). ㅛ là ㅗ thêm nét và ㅕ là ㅓ thêm nét.' }) }),
  daily({ day: 3, category: 'review', question: typed({
    key: 'h1-day3-review-rr-yeo', prompt: 'Ôn ngày 2: gõ RR (chữ La-tinh) của khối 여.',
    answers: ['yeo'], mode: 'romanization',
    explanation: '여 đọc là yeo: đọc lướt “i” rồi ㅓ. RR là một cụm yeo.' }) }),
  daily({ day: 3, category: 'review', question: typed({
    key: 'h1-day3-review-type-fox-child',
    prompt: 'Ôn ngày 2: gõ hai từ theo thứ tự: “con cáo” (đọc `yeou`) rồi “đứa trẻ” (đọc `ai`).',
    answers: ['여우 아이'], mode: 'hangul', vocabIds: ids({ slugs: ['yeou', 'ai'] }),
    explanation: '여우 (con cáo) rồi 아이 (đứa trẻ).' }) }),
  daily({ day: 3, category: 'review', question: typed({
    key: 'h1-day3-review-rr-reason', prompt: 'Ôn ngày 2: gõ RR (chữ La-tinh) của từ 이유.',
    answers: ['iyu'], mode: 'romanization', vocabIds: ids({ slugs: ['iyu'] }),
    explanation: '이유 là iyu: i (ㅣ) + yu (ㅠ).' }) }),
];

const scheduleContext: ScheduleContext = {
  stageId: STAGE, unitId: UNIT, lessons, rows: schedule, meta,
  checkpointTitles: { vi: 'Checkpoint H1: Nguyên âm & khối chữ', en: 'H1 checkpoint' },
};

export const tests: readonly Test[] = buildTests(scheduleContext, assessments);

const lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>> = {
  [vowelsBasic]: { icon: 'ㅏ', reason: vi('Nguyên âm là phần giữa của mọi khối chữ; học trước để đọc được mọi âm tiết.') },
  [blockLayout]: { icon: '아', reason: vi('Biết vị trí nguyên âm đứng và nằm thì nhìn khối nào cũng tách được chữ cái.') },
  [vowelsY]: { icon: 'ㅑ', reason: vi('Bốn nguyên âm y chỉ thêm một nét; học xong là đọc được hai từ đầu tiên: con cáo và sữa.') },
  [vowelPairs]: { icon: 'ㅓㅗ', reason: vi('Các cặp ㅓ/ㅗ, ㅡ/ㅜ, ㅕ/ㅛ là chỗ người Việt dễ nhầm nhất; luyện nghe và đọc cùng lúc.') },
  [nasal]: { icon: 'ㄴ', reason: vi('ㄴ và ㅁ gần với âm tiếng Việt, ㄹ là âm đặc biệt cần luyện; ba phụ âm này cùng nguyên âm cho nhiều khối mới.') },
  [plain]: { icon: 'ㄱ', reason: vi('Sáu phụ âm này mở ra phần lớn các từ cơ bản như bố, biển, thịt, bản đồ.') },
};

export const quests: readonly Quest[] = [
  ...mainQuests(scheduleContext, lessonMeta),
  ...testQuests(scheduleContext),
  ...sideQuests(scheduleContext),
];

export const days: readonly Day[] = buildDays(scheduleContext);

export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
