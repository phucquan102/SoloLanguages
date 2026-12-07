import { adaptVietnameseQuestion } from '../vietnamese-question.ts';
import type { AudioStimulus, Day, Lesson, LessonBlock, LocalizedText, Question, Quest, Test, TipVariant, Unit } from '@solo/content-schema';
import { authored } from '../provenance.ts';
import { hangulVocabManifest } from '../manifest/hangul.ts';
import { hangul, narration, say } from './kit.ts';
import type { UnitContent } from '../unit-content.ts';
import type { AnswerMode } from '../../grading.ts';
import { assertSchedule, buildDays, buildTests, mainQuests, placeAssessment, testQuests } from '../schedule.ts';
import type { QuestionCategory, ScheduleContext, ScheduleRow } from '../schedule.ts';

/**
 * Unit H2: plain, aspirated and tense consonants. Days D4-D6, seven main lessons; D5 is the three-lesson sound day.
 *
 * Authoring notes (author comments, never shown to learners):
 * - Same conventions as h1.ts: helpers, `stimulus` with a non-audio fallback for every listening question, `speak` on
 *   examples (syllable blocks only, ` | ` between items), explicit answer modes, no jamo copying (rule D3), answer
 *   positions balanced per lesson and per test (rule D14), RR shown only for letters taught at that point (D13).
 * - Sound comparisons are [Inference] by the author and hedged ("gần") in learner text; a native Korean teacher must
 *   confirm them: aspirated = a strong puff of air; tense = tight throat, no puff; plain = light; the stroke-adding
 *   and doubling logic of Hangul design (Hunminjeongeum Haerye, 1446); th ~ aspirated t; kh and ph are NOT aspirated
 *   k and p; tense consonants ~ c/k, t, p at the start of a Vietnamese syllable but with a tighter throat.
 * - The plan's "14 consonants" are the ten consonants of H1 (with the silent ㅇ) plus the four aspirated ones of D5.
 *   D4 therefore reads with the ten taught consonants; ㅋ ㅌ ㅍ ㅊ arrive on D5, ㄲ ㄸ ㅃ ㅆ ㅉ on D5 as well.
 * - Listening contrasts go from easy to hard: plain vs aspirated (D5 lesson 1), plain vs tense (lesson 2), then all
 *   three (lesson 3). Whether a browser ko-KR voice renders the contrasts clearly is [Unverified]; the fallback is RR.
 * - Estimates, not measured with beginners: D4 10 + 10 + 6 = 26 min, D5 8 + 8 + 8 + 6 = 30 min, D6 10 + 10 + 10
 *   (checkpoint) = 30 min. D6 is the unit checkpoint (kind 'unit', 4 + 4 + 12 questions: 16 of 20 from this unit, 4
 *   reviewing H1) and replaces the Daily Test of its row.
 */
const FILE = 'languages/ko/src/content/hangul/h2.ts';
const STAGE = 'ko:stage:hangul';
const UNIT = 'ko:unit:h2';
const meta = ({ declaration, item }: { declaration: string; item: string }) => authored(FILE, declaration, item);
const ids = ({ slugs }: { slugs: string[] }) => slugs.map((slug) => `ko:vocab:${slug}`);
const introduced = ({ lessonSlug }: { lessonSlug: string }) => hangulVocabManifest
  .filter((row) => row.unitId === UNIT && row.lessonSlug === lessonSlug).map((row) => row.id);

const cvReading = 'h2-cv-reading';
const firstWords = 'h2-first-words';
const aspirated = 'h2-aspirated';
const tense = 'h2-tense';
const triplets = 'h2-triplets';
const words = 'h2-words';
const reviewReading = 'h2-review-reading';

const vi = (text: string): LocalizedText => ({ vi: text });

interface Listen { readonly speak: string; readonly fallback: string }
const stimulusOf = ({ speak, fallback }: Listen): { stimulus: AudioStimulus } =>
  ({ stimulus: { kind: 'audio', text: speak, fallback: { prompt: vi(fallback) } } });

const LISTEN_BLOCK = 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.';
const LISTEN_WORD = 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn từ bạn nghe thấy.';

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
  const items = text.match(/[가-힣]+/gu) ?? [];
  return { kind: 'example', text, ...(items.length === 0 ? {} : { speak: items.join(' | ') }),
    translations: vi(translation), transcription, ...(vocabIds === undefined ? {} : { vocabIds }) };
}
const objective = ({ text }: { text: string }): LessonBlock => ({ kind: 'objective', text: vi(text) });
const explain = ({ text }: { text: string }): LessonBlock => ({ kind: 'explanation', text: vi(text) });
const note = ({ text }: { text: string }): LessonBlock => ({ kind: 'text', text: vi(text) });
const tip = ({ variant, text }: { variant: TipVariant; text: string }): LessonBlock => ({ kind: 'tip', text: vi(text), variant });
const mistake = ({ wrong, right, text }: { wrong: string; right: string; text: string }): LessonBlock =>
  ({ kind: 'mistake', wrong, right, note: vi(text) });

export const unit: Unit = {
  id: UNIT, stageId: STAGE, order: 2,
  titles: { vi: 'Âm bật hơi & âm căng', en: 'Aspirated and tense consonants' },
  canDo: [
    { vi: 'Đọc nhanh khối phụ âm + nguyên âm với mười phụ âm đã học và đọc sáu từ đầu tiên của đơn vị này.' },
    { vi: 'Biết quy luật Hangul: thêm nét thì bật hơi (ㄱ→ㅋ, ㄷ→ㅌ, ㅂ→ㅍ, ㅈ→ㅊ), gấp đôi thì căng (ㄲ ㄸ ㅃ ㅆ ㅉ).' },
    { vi: 'Phân biệt khi nghe và khi đọc ba bậc âm thường, bật hơi và căng: 가/카/까, 다/타/따, 바/파/빠, 자/차/짜.' },
    { vi: 'Đọc mười chín phụ âm đầu và mười chín từ mới, gồm cả từ có âm căng như 아빠, 토끼, 까치.' },
  ], ...meta({ declaration: 'unit', item: 'h2' }),
};

export const lessons: readonly Lesson[] = [
  // ======================================================================================== D4 · 1
  {
    id: `ko:lesson:${cvReading}`, stageId: STAGE, unitId: UNIT, order: 1, skill: 'ko:hangul',
    titles: { vi: 'Đọc nhanh khối phụ âm + nguyên âm', en: 'Reading consonant + vowel blocks' },
    vocabIds: introduced({ lessonSlug: cvReading }), reviewVocabIds: ids({ slugs: ['namu', 'abeoji'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay chưa có chữ mới. Bạn sẽ học cách đọc nhanh hàng trăm khối chỉ bằng một công thức.'),
          say('Công thức gồm ba bước. Một, tìm nguyên âm trước. Hai, nếu nguyên âm là nét dọc thì phụ âm nằm bên trái, nếu là nét ngang thì phụ âm nằm phía trên. Ba, đọc phụ âm và nguyên âm liền một hơi. Nguyên âm giữ nguyên chỗ dù bạn đổi phụ âm, nên bạn không cần học thuộc từng khối.'),
          say('Thử với nét dọc, phụ âm bên trái.'),
          hangul('가, 나, 사'),
          say('Giờ nét ngang, phụ âm ở trên.'),
          hangul('고, 노, 소'),
          say('Chú ý cặp dễ nhầm: eo và o. Khối này có nguyên âm eo, môi không tròn. Khối kia là o, môi tròn.'),
          hangul('거, 고'),
          say('Giờ đọc ba từ đầu tiên. Từ thứ nhất nghĩa là ca sĩ.'),
          hangul('가수, 가수'),
          say('Từ thứ hai nghĩa là đậu phụ. Phụ âm đầu đọc nhẹ, gần như d, không phải đ của tiếng Việt.'),
          hangul('두부, 두부'),
          say('Từ thứ ba nghĩa là xà phòng.'),
          hangul('비누, 비누'),
          say('Giờ bạn xem ví dụ, che phần phiên âm, đọc to từng hàng khối rồi bấm Nghe để đối chiếu.'),
        ],
      }),
      objective({ text: 'Đọc nhanh các khối gồm một phụ âm và một nguyên âm, với mười phụ âm đã học (kể cả ㅇ) và mười nguyên âm; đọc và gõ ba từ 가수 (ca sĩ), 두부 (đậu phụ), 비누 (xà phòng).' }),
      explain({
        text: 'Bạn đã biết sáu nguyên âm, bốn nguyên âm y và chín phụ âm cùng ㅇ im lặng. Ghép mười phụ âm với mười nguyên âm cho khoảng một trăm khối, và cách đọc luôn theo một công thức: ' +
          'tìm nguyên âm trước (nét dọc thì phụ âm bên trái, nét ngang thì phụ âm phía trên), rồi đọc phụ âm và nguyên âm liền một hơi. ' +
          'Nguyên âm giữ nguyên chỗ dù đổi phụ âm: ㅏ luôn đứng bên phải (가, 나, 사), ㅗ luôn nằm dưới (고, 노, 소). ' +
          'Hôm nay chưa có chữ mới, chỉ luyện đọc nhanh và đọc ba từ đầu tiên của đơn vị này: 가수 (gasu) ca sĩ, 두부 (dubu) đậu phụ, 비누 (binu) xà phòng. ' +
          'Nhớ: g, d, b trong RR là âm thường, đọc nhẹ, không phải “g, đ, b” tiếng Việt.',
      }),
      example({ text: '가 거 고 구 그 기', translation: 'ㄱ ghép với sáu nguyên âm cơ bản.', transcription: '[가 거 고 구 그 기] ga geo go gu geu gi' }),
      example({ text: '갸 겨 교 규', translation: 'ㄱ ghép với bốn nguyên âm y.', transcription: '[갸 겨 교 규] gya gyeo gyo gyu' }),
      example({ text: 'ㅂ + ㅣ = 비', translation: 'Nét dọc ㅣ đứng bên phải ㅂ: đọc bi.', transcription: '[비] bi' }),
      example({ text: '사 소 수 서', translation: 'ㅅ ghép với bốn nguyên âm: nhìn nguyên âm trước, rồi đọc.', transcription: '[사 소 수 서] sa so su seo' }),
      example({
        text: '가수 / 두부 / 비누', translation: 'ca sĩ / đậu phụ / xà phòng', transcription: '[가수 두부 비누] gasu dubu binu',
        vocabIds: ids({ slugs: ['gasu', 'dubu', 'binu'] }),
      }),
      mistake({
        wrong: '거 → go', right: '거 → geo',
        text: 'Khối 거 có ㅓ, không phải ㅗ: đọc geo, môi không tròn. 고 mới là go, môi tròn. Cặp ㅓ/ㅗ vẫn áp dụng với mọi phụ âm.',
      }),
      tip({
        variant: 'pattern',
        text: 'Công thức đọc mọi khối: (1) tìm nguyên âm; (2) nét dọc thì phụ âm ở bên trái, nét ngang thì phụ âm ở phía trên; (3) đọc phụ âm rồi nguyên âm liền một hơi. ' +
          'Một công thức cho cả trăm khối, nên bạn không cần học thuộc từng khối.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che phần phiên âm, đọc to từng hàng khối, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút, không xem lại giải thích trước khi thử.',
      }),
    ],
    questions: [
      choice({
        key: `${cvReading}-compose-su`, prompt: 'ㅅ + ㅜ tạo thành khối nào?',
        options: ['소', '수', '서'], correctIndex: 1,
        explanation: 'ㅜ nằm ngang nên nằm dưới ㅅ: 수 (su). 소 có ㅗ và 서 có ㅓ.',
      }),
      choice({
        key: `${cvReading}-block-byu`, prompt: 'Khối nào đọc là `byu`?',
        options: ['뷰', '부', '비'], correctIndex: 0,
        explanation: '뷰 đọc là byu: ㅂ + ㅠ (ㅠ là ㅜ thêm một nét, đọc lướt “i” rồi u). 부 là bu và 비 là bi.',
      }),
      choice({
        key: `${cvReading}-meaning-singer`, prompt: 'Chọn từ có nghĩa “ca sĩ”.',
        options: ['두부', '비누', '가수'], correctIndex: 2, vocabIds: ids({ slugs: ['gasu', 'dubu', 'binu'] }),
        explanation: '가수 (gasu) là ca sĩ. 두부 (dubu) là đậu phụ; 비누 (binu) là xà phòng.',
      }),
      choice({
        key: `${cvReading}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 가수 / 두부 / 비누.',
        options: [vi('xà phòng / ca sĩ / đậu phụ'), vi('ca sĩ / đậu phụ / xà phòng'), vi('đậu phụ / ca sĩ / xà phòng')], correctIndex: 1,
        vocabIds: ids({ slugs: ['gasu', 'dubu', 'binu'] }),
        explanation: '가수 là ca sĩ, 두부 là đậu phụ, 비누 là xà phòng.',
      }),
      typed({
        key: `${cvReading}-rr-tofu`, prompt: 'Gõ RR (chữ La-tinh) của từ 두부.',
        answers: ['dubu'], mode: 'romanization', vocabIds: ids({ slugs: ['dubu'] }),
        explanation: '두부 là dubu: du (ㄷ + ㅜ) + bu (ㅂ + ㅜ). RR viết d, b cho âm thường.',
      }),
      typed({
        key: `${cvReading}-type-singer`, prompt: 'Gõ từ “ca sĩ” bằng Hangul; cách đọc `gasu`.',
        answers: ['가수'], mode: 'hangul', vocabIds: ids({ slugs: ['gasu'] }),
        explanation: '가수 (gasu) là ca sĩ: 가 (ㄱ + ㅏ) rồi 수 (ㅅ + ㅜ).',
      }),
      typed({
        key: `${cvReading}-type-soap`, prompt: 'Gõ từ “xà phòng” bằng Hangul; cách đọc `binu`.',
        answers: ['비누'], mode: 'hangul', vocabIds: ids({ slugs: ['binu'] }),
        explanation: '비누 (binu) là xà phòng: 비 (ㅂ + ㅣ) rồi 누 (ㄴ + ㅜ).',
      }),
      typed({
        key: `${cvReading}-letter-of-du`, prompt: 'Phụ âm đầu của khối 두 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㄷ'], mode: 'jamo',
        explanation: '두 gồm ㄷ ở trên và nguyên âm ㅜ ở dưới. Trên bàn phím 2-Set, ㄷ là phím E.',
      }),
      choice({
        key: `${cvReading}-review-tree`, prompt: 'Ôn ngày 3: chọn từ có nghĩa “cây, gỗ”.',
        options: ['나무', '가수', '바다'], correctIndex: 0, vocabIds: ids({ slugs: ['namu', 'gasu', 'bada'] }),
        explanation: '나무 (namu) là cây, gỗ. 가수 là ca sĩ; 바다 là biển.',
      }),
      typed({
        key: `${cvReading}-review-rr-father`, prompt: 'Ôn ngày 3: gõ RR (chữ La-tinh) của từ 아버지.',
        answers: ['abeoji'], mode: 'romanization', vocabIds: ids({ slugs: ['abeoji'] }),
        explanation: '아버지 là abeoji: a + beo + ji. beo là một âm (ㅂ + ㅓ), không đọc “be-o”.',
      }),
    ], ...meta({ declaration: 'lessons', item: cvReading }),
  },
  // ======================================================================================== D4 · 2
  {
    id: `ko:lesson:${firstWords}`, stageId: STAGE, unitId: UNIT, order: 2, skill: 'ko:hangul',
    titles: { vi: 'Đọc từ và ghép nghĩa', en: 'Reading words and matching meanings' },
    vocabIds: introduced({ lessonSlug: firstWords }), reviewVocabIds: ids({ slugs: ['namu', 'bada', 'sori'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn đọc từ đầu tiên gồm nhiều khối. Một từ tiếng Hàn là các khối viết liền nhau, không có khoảng trắng giữa chúng.'),
          say('Mẹo đọc rất đơn giản: đếm khối bằng ngón tay, số khối là số nhịp. Mỗi khối một nhịp đều nhau, không nhấn mạnh khối nào và không thêm dấu thanh. Từ đầu tiên có hai khối nên hai nhịp, nghĩa là cái hồ.'),
          hangul('호수, 호수'),
          say('Từ thứ hai có ba khối nên ba nhịp, nghĩa là đài radio. Đây là từ mượn, nên đọc to là bạn nhận ra. Khối đầu bắt đầu bằng chữ r vỗ nhẹ, không phải chữ im lặng.'),
          hangul('라디오, 라디오'),
          say('Từ thứ ba có hai nghĩa là cái chân và cây cầu. Ngữ cảnh sẽ cho bạn biết nghĩa nào. Phụ âm ở khối giữa đọc nhẹ, gần như d, không phải đ.'),
          hangul('다리, 다리'),
          say('Nghe thử hai từ chỉ khác nhau ở khối đầu: ca sĩ và hồ.'),
          hangul('가수, 호수'),
          say('Giờ bạn bấm Nghe từng ví dụ, đọc theo từng nhịp, rồi làm bài tập ghép nghĩa.'),
        ],
      }),
      objective({ text: 'Đọc một từ gồm hai hoặc ba khối, mỗi khối một nhịp; ghép nghĩa và gõ lại ba từ 호수 (hồ), 라디오 (đài radio), 다리 (chân, cây cầu).' }),
      explain({
        text: 'Một từ tiếng Hàn là các khối viết liền nhau, không có khoảng trắng giữa chúng. Đọc từ trái sang phải, mỗi khối là một âm tiết và một nhịp đều nhau: ' +
          '호수 có hai khối nên hai nhịp, 라디오 có ba khối nên ba nhịp. Không nhấn mạnh khối nào và không thêm dấu thanh. ' +
          'Từ mới: 호수 (hosu) hồ, 라디오 (radio) đài radio, 다리 (dari) chân hoặc cây cầu: một chữ, hai nghĩa, ngữ cảnh cho biết nghĩa nào. ' +
          'Hãy nhớ rằng ㄹ đầu khối là r vỗ nhẹ (라 là ra) và ㄷ trong 디 đọc nhẹ, không phải “đ”.',
      }),
      example({ text: '호 / 수 → 호수', translation: 'Hai khối ghép thành một từ: hồ.', transcription: '[호수] hosu', vocabIds: ids({ slugs: ['hosu'] }) }),
      example({
        text: '라 / 디 / 오 → 라디오', translation: 'Ba khối, ba nhịp: đài radio.', transcription: '[라디오] radio', vocabIds: ids({ slugs: ['radio'] }),
      }),
      example({ text: '다리', translation: 'chân, cây cầu', transcription: '[다리] dari', vocabIds: ids({ slugs: ['dari'] }) }),
      example({
        text: '가수 / 호수', translation: 'ca sĩ / hồ: hai từ chỉ khác nhau ở khối đầu.', transcription: '[가수 호수] gasu hosu',
        vocabIds: ids({ slugs: ['gasu', 'hosu'] }),
      }),
      mistake({
        wrong: '라디오 → [아디오]', right: '라디오 → [라디오]',
        text: 'Khối đầu của 라디오 là 라, bắt đầu bằng ㄹ (r vỗ nhẹ), không phải ㅇ im lặng. Đọc đủ ba khối: ra, di, o.',
      }),
      tip({
        variant: 'mnemonic',
        text: 'Từ này có “họ hàng” với tiếng Anh: 라디오 là từ mượn của radio, nên đọc to thử là bạn nhận ra. Gặp từ mượn thì đọc theo từng khối Hangul, không theo chính tả tiếng Anh.',
      }),
      tip({
        variant: 'pattern',
        text: 'Đếm khối bằng ngón tay: số khối là số nhịp. 호수 hai nhịp, 라디오 ba nhịp. Đọc đều từng nhịp thì tự nhiên không bị nhấn hay lên xuống giọng.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che nghĩa tiếng Việt, nhìn từ Hàn và tự nói nghĩa trước khi kiểm tra.\n• Đọc to cả từ, đếm số nhịp bằng ngón tay, rồi bấm Nghe để đối chiếu.',
      }),
    ],
    questions: [
      choice({
        key: `${firstWords}-meaning-lake`, prompt: 'Chọn từ có nghĩa “hồ”.',
        options: ['라디오', '호수', '다리'], correctIndex: 1, vocabIds: ids({ slugs: ['hosu', 'radio', 'dari'] }),
        explanation: '호수 (hosu) là hồ. 라디오 (radio) là đài radio; 다리 (dari) là chân hoặc cây cầu.',
      }),
      choice({
        key: `${firstWords}-meaning-radio`, prompt: 'Chọn từ có nghĩa “đài radio”.',
        options: ['라디오', '다리', '호수'], correctIndex: 0, vocabIds: ids({ slugs: ['radio', 'dari', 'hosu'] }),
        explanation: '라디오 (radio) là đài radio, từ mượn của tiếng Anh. 다리 và 호수 là hai từ khác.',
      }),
      choice({
        key: `${firstWords}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 호수 / 라디오 / 다리.',
        options: [vi('đài radio / hồ / chân, cây cầu'), vi('hồ / chân, cây cầu / đài radio'), vi('hồ / đài radio / chân, cây cầu')], correctIndex: 2,
        vocabIds: ids({ slugs: ['hosu', 'radio', 'dari'] }),
        explanation: '호수 là hồ, 라디오 là đài radio, 다리 là chân hoặc cây cầu.',
      }),
      choice({
        key: `${firstWords}-listen-bridge`, prompt: LISTEN_WORD,
        options: ['가수', '다리', '라디오'], correctIndex: 1, vocabIds: ids({ slugs: ['dari', 'gasu', 'radio'] }),
        listen: { speak: '다리', fallback: 'Chọn từ đọc là `dari`.' },
        explanation: 'Từ là 다리 (dari), hai nhịp: da, ri. 가수 (gasu) và 라디오 (radio) có khối đầu khác.',
      }),
      typed({
        key: `${firstWords}-rr-lake`, prompt: 'Gõ RR (chữ La-tinh) của từ 호수.',
        answers: ['hosu'], mode: 'romanization', vocabIds: ids({ slugs: ['hosu'] }),
        explanation: '호수 là hosu: ho (ㅎ + ㅗ) + su (ㅅ + ㅜ).',
      }),
      typed({
        key: `${firstWords}-type-radio`, prompt: 'Gõ từ “đài radio” bằng Hangul; cách đọc `radio`.',
        answers: ['라디오'], mode: 'hangul', vocabIds: ids({ slugs: ['radio'] }),
        explanation: '라디오 (radio): 라 (ㄹ + ㅏ), 디 (ㄷ + ㅣ), 오 (ㅇ + ㅗ).',
      }),
      typed({
        key: `${firstWords}-listen-lake`, prompt: LISTEN_WORD.replace('chọn từ', 'gõ từ').replace('nghe thấy.', 'nghe thấy bằng Hangul.'),
        answers: ['호수'], mode: 'hangul', vocabIds: ids({ slugs: ['hosu'] }),
        listen: { speak: '호수', fallback: 'Gõ Hangul cho từ đọc là `hosu`.' },
        explanation: '호수 (hosu) là hồ: 호 rồi 수.',
      }),
      typed({
        key: `${firstWords}-type-lake-singer`,
        prompt: 'Gõ hai từ theo thứ tự: “hồ” (đọc `hosu`) rồi “ca sĩ” (đọc `gasu`).',
        answers: ['호수 가수'], mode: 'hangul', vocabIds: ids({ slugs: ['hosu', 'gasu'] }),
        explanation: '호수 (hồ) rồi 가수 (ca sĩ).',
      }),
      choice({
        key: `${firstWords}-review-words-match`, prompt: 'Ôn ngày 3: chọn dòng ghép đúng nghĩa: 바다 / 소리 / 나무.',
        options: [vi('âm thanh, tiếng / biển / cây, gỗ'), vi('cây, gỗ / âm thanh, tiếng / biển'), vi('biển / âm thanh, tiếng / cây, gỗ')], correctIndex: 2,
        vocabIds: ids({ slugs: ['bada', 'sori', 'namu'] }),
        explanation: '바다 là biển, 소리 là âm thanh, tiếng, 나무 là cây, gỗ.',
      }),
      typed({
        key: `${firstWords}-review-letter-of-ba`, prompt: 'Ôn ngày 3: phụ âm đầu của khối 바 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㅂ'], mode: 'jamo',
        explanation: '바 gồm ㅂ và nguyên âm ㅏ (ba). Trên bàn phím 2-Set, ㅂ là phím Q.',
      }),
    ], ...meta({ declaration: 'lessons', item: firstWords }),
  },
  // ======================================================================================== D5 · 1
  {
    id: `ko:lesson:${aspirated}`, stageId: STAGE, unitId: UNIT, order: 3, skill: 'ko:pronunciation',
    titles: { vi: 'Âm bật hơi ㅋ ㅌ ㅍ ㅊ', en: 'Aspirated consonants ㅋ ㅌ ㅍ ㅊ' },
    vocabIds: introduced({ lessonSlug: aspirated }), reviewVocabIds: ids({ slugs: ['eomeoni', 'moja'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học bốn phụ âm bật hơi. Điều giúp bạn nhớ nhanh là quy luật thêm nét: bốn chữ này là bốn chữ cũ cộng thêm một nét. Thêm nét nghĩa là thêm hơi, vì Hangul được thiết kế để nét mạnh hơn tượng trưng cho âm mạnh hơn.'),
          say('Cùng chỗ phát âm trong miệng, nhưng có thêm một luồng hơi bật ra mạnh. Bạn đặt lòng bàn tay hoặc một mảnh giấy trước miệng. Nghe âm nhẹ trước, rồi âm bật hơi.'),
          hangul('가, 카'),
          say('Tay chỉ thấy hơi lay nhẹ ở âm thứ nhất, và một luồng hơi mạnh ở âm thứ hai. Cặp thứ hai.'),
          hangul('다, 타'),
          say('Âm này gần âm th trong tiếng Việt. Cặp thứ ba.'),
          hangul('바, 파'),
          say('Cặp cuối.'),
          hangul('자, 차'),
          say('Chú ý: âm bật hơi gần như k, p có thêm hơi, không phải kh hay ph của tiếng Việt, vì kh và ph tiếng Việt là âm cọ xát.'),
          say('Giờ bốn từ mới. Cà phê.'),
          hangul('커피, 커피'),
          say('Cái mũi.'),
          hangul('코, 코'),
          say('Quả nho.'),
          hangul('포도, 포도'),
          say('Và trà.'),
          hangul('차, 차'),
          say('Giờ bạn bấm Nghe từng ví dụ và tự thử với mảnh giấy.'),
        ],
      }),
      objective({ text: 'Nhận ra và đọc bốn phụ âm bật hơi ㅋ ㅌ ㅍ ㅊ; hiểu quy luật thêm nét; phân biệt khi nghe 가/카, 다/타, 바/파, 자/차; đọc và gõ bốn từ 커피, 코, 포도, 차.' }),
      explain({
        text: 'Bốn phụ âm mới là bốn phụ âm cũ thêm một nét: ㄱ thành ㅋ, ㄷ thành ㅌ, ㅂ thành ㅍ, ㅈ thành ㅊ. Thêm nét nghĩa là thêm hơi: cùng chỗ phát âm trong miệng, nhưng có thêm một luồng hơi bật ra mạnh. ' +
          'Cách viết RR: ㅋ là k, ㅌ là t, ㅍ là p, ㅊ là ch (còn ㄱ là g, ㄷ là d, ㅂ là b, ㅈ là j). RR chỉ gần đúng: k, t, p ở đây không đọc nhẹ như chữ cùng tên trong tiếng Việt, mà phải có hơi bật. ' +
          'Bốn từ mới: 커피 (keopi) cà phê, 코 (ko) mũi, 포도 (podo) nho, 차 (cha) trà.',
      }),
      example({ text: '가 카 다 타', translation: 'Từng cặp: nhẹ rồi bật hơi (ㄱ → ㅋ, ㄷ → ㅌ).', transcription: '[가 카 다 타] ga ka da ta' }),
      example({ text: '바 파 자 차', translation: 'Từng cặp: nhẹ rồi bật hơi (ㅂ → ㅍ, ㅈ → ㅊ).', transcription: '[바 파 자 차] ba pa ja cha' }),
      example({ text: '카 커 코 쿠 크 키', translation: 'ㅋ ghép với sáu nguyên âm cơ bản.', transcription: '[카 커 코 쿠 크 키] ka keo ko ku keu ki' }),
      example({
        text: '커피 / 코', translation: 'cà phê / mũi', transcription: '[커피 코] keopi ko', vocabIds: ids({ slugs: ['keopi', 'ko'] }),
      }),
      example({
        text: '포도 / 차', translation: 'nho / trà', transcription: '[포도 차] podo cha', vocabIds: ids({ slugs: ['podo', 'cha-tea'] }),
      }),
      mistake({
        wrong: '카 → ga', right: '카 → ka',
        text: 'ㅋ và ㄱ là hai chữ khác nhau: ㅋ là k với luồng hơi bật mạnh, ㄱ là g đọc nhẹ. Thấy nét thêm thì đọc có hơi.',
      }),
      tip({
        variant: 'pattern',
        text: 'Học bốn chữ mới bằng cách nhận ra chữ cũ cộng một nét: ㄱ → ㅋ, ㄷ → ㅌ, ㅂ → ㅍ, ㅈ → ㅊ. ' +
          'Theo cách người ta thiết kế Hangul (Hunminjeongeum Haerye, 1446), thêm nét tượng trưng cho âm mạnh hơn. Nhìn thấy nét thêm là nhớ: bật hơi.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt lòng bàn tay (hoặc một mảnh giấy mỏng) cách miệng một gang tay. Đọc 가: giấy chỉ lay nhẹ. Đọc 카: một luồng hơi mạnh, giấy bay rõ. ' +
          'Lưỡi và môi đặt ở cùng chỗ cho cả hai âm, chỉ khác lượng hơi bật ra. Thử tương tự với 다 và 타, 바 và 파.',
      }),
      tip({
        variant: 'compare',
        text: 'So với tiếng Việt: ㅌ gần “th” (như trong “thơ”). ㅋ không phải “kh” và ㅍ không phải “ph”, vì “kh”, “ph” của tiếng Việt là âm cọ xát, còn ㅋ ㅍ là k, p có thêm luồng hơi bật. Đây chỉ là so sánh gần đúng.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đặt tay trước miệng, đọc 가 rồi 카, 다 rồi 타, cảm nhận luồng hơi khác nhau, rồi bấm Nghe để đối chiếu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${aspirated}-listen-ka`, prompt: LISTEN_BLOCK,
        options: ['가', '카', '하'], correctIndex: 1,
        listen: { speak: '카', fallback: 'Chọn khối đọc là `ka`.' },
        explanation: 'Khối là 카 (ka): có luồng hơi bật mạnh, đặt tay trước miệng sẽ thấy. 가 (ga) nhẹ hơn; 하 (ha) là âm h.',
      }),
      choice({
        key: `${aspirated}-stroke-d`, prompt: 'Chữ nào là ㄷ thêm một nét, đọc bật hơi mạnh?',
        options: ['ㅌ', 'ㅈ', 'ㅍ'], correctIndex: 0,
        explanation: 'ㄷ thêm nét thành ㅌ (t). ㅍ là ㅂ thêm nét; ㅈ là chữ khác.',
      }),
      choice({
        key: `${aspirated}-block-cha`, prompt: 'Khối nào đọc là `cha`?',
        options: ['자', '사', '차'], correctIndex: 2, vocabIds: ids({ slugs: ['cha-tea'] }),
        explanation: '차 (cha) là ㅊ + ㅏ, và cũng là từ “trà”. 자 là ja (ㅈ nhẹ) và 사 là sa.',
      }),
      choice({
        key: `${aspirated}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 커피 / 코 / 포도.',
        options: [vi('cà phê / mũi / nho'), vi('mũi / cà phê / nho'), vi('cà phê / nho / mũi')], correctIndex: 0,
        vocabIds: ids({ slugs: ['keopi', 'ko', 'podo'] }),
        explanation: '커피 là cà phê, 코 là mũi, 포도 là nho.',
      }),
      typed({
        key: `${aspirated}-rr-coffee`, prompt: 'Gõ RR (chữ La-tinh) của từ 커피.',
        answers: ['keopi'], mode: 'romanization', vocabIds: ids({ slugs: ['keopi'] }),
        explanation: '커피 là keopi: keo (ㅋ + ㅓ) + pi (ㅍ + ㅣ). keo là một âm, không đọc “ke-o”.',
      }),
      typed({
        key: `${aspirated}-type-grape-tea`,
        prompt: 'Gõ hai từ theo thứ tự: “nho” (đọc `podo`) rồi “trà” (đọc `cha`).',
        answers: ['포도 차'], mode: 'hangul', vocabIds: ids({ slugs: ['podo', 'cha-tea'] }),
        explanation: '포도 (nho) rồi 차 (trà). ㅍ và ㅊ là chữ có nét thêm: đọc có hơi bật.',
      }),
      typed({
        key: `${aspirated}-listen-coffee`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi gõ từ bạn nghe thấy bằng Hangul.',
        answers: ['커피'], mode: 'hangul', vocabIds: ids({ slugs: ['keopi'] }),
        listen: { speak: '커피', fallback: 'Gõ Hangul cho từ đọc là `keopi`.' },
        explanation: '커피 (keopi) là cà phê: 커 rồi 피. Cả ㅋ và ㅍ đều là âm bật hơi.',
      }),
      typed({
        key: `${aspirated}-type-nose-coffee`,
        prompt: 'Gõ hai từ theo thứ tự: “mũi” (đọc `ko`) rồi “cà phê” (đọc `keopi`).',
        answers: ['코 커피'], mode: 'hangul', vocabIds: ids({ slugs: ['ko', 'keopi'] }),
        explanation: '코 (mũi) rồi 커피 (cà phê).',
      }),
      choice({
        key: `${aspirated}-review-mother`, prompt: 'Ôn ngày 3: chọn từ có nghĩa “mẹ”.',
        options: ['커피', '어머니', '코'], correctIndex: 1, vocabIds: ids({ slugs: ['eomeoni'] }),
        explanation: '어머니 (eomeoni) là mẹ, có ba khối. 커피 là cà phê; 코 là mũi.',
      }),
      typed({
        key: `${aspirated}-review-rr-hat`, prompt: 'Ôn ngày 3: gõ RR (chữ La-tinh) của từ 모자.',
        answers: ['moja'], mode: 'romanization', vocabIds: ids({ slugs: ['moja'] }),
        explanation: '모자 là moja: mo (ㅁ + ㅗ) + ja (ㅈ + ㅏ). ㅈ nhẹ, không bật hơi.',
      }),
    ], ...meta({ declaration: 'lessons', item: aspirated }),
  },
  // ======================================================================================== D5 · 2
  {
    id: `ko:lesson:${tense}`, stageId: STAGE, unitId: UNIT, order: 4, skill: 'ko:pronunciation',
    titles: { vi: 'Âm căng ㄲ ㄸ ㅃ ㅆ ㅉ', en: 'Tense consonants ㄲ ㄸ ㅃ ㅆ ㅉ' },
    vocabIds: introduced({ lessonSlug: tense }), reviewVocabIds: ids({ slugs: ['bada', 'gogi'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học năm phụ âm căng. Quy luật rất dễ nhớ: chữ thường được viết gấp đôi. Thấy chữ gấp đôi thì nhớ: căng, gần như không có hơi.'),
          say('Âm căng đặt ở cùng chỗ trong miệng với âm thường, nhưng cổ họng siết lại và hầu như không thổi hơi ra. Hãy đặt lòng bàn tay trước miệng. Nghe âm nhẹ, rồi âm căng.'),
          hangul('가, 까'),
          say('Cặp thứ hai.'),
          hangul('다, 따'),
          say('Cặp thứ ba.'),
          hangul('바, 빠'),
          say('Cặp thứ tư.'),
          hangul('자, 짜'),
          say('Cặp cuối, với chữ s.'),
          hangul('사, 싸'),
          say('Âm căng gần các âm c, t, p ở đầu âm tiết tiếng Việt vì cũng không bật hơi, nhưng cổ họng căng hơn. Đây chỉ là so sánh gần đúng, nên hãy học bằng tai là chính. Cũng đừng đọc dài hơn: căng nghĩa là gọn và dứt khoát.'),
          say('Giờ nghe sáu khối với phụ âm gấp đôi đầu tiên.'),
          hangul('까, 꺼, 꼬, 꾸, 끄, 끼'),
          say('Bài này chưa có từ mới. Giờ bạn bấm Nghe từng cặp ví dụ và đọc theo.'),
        ],
      }),
      objective({ text: 'Nhận ra và đọc năm phụ âm căng ㄲ ㄸ ㅃ ㅆ ㅉ; hiểu quy luật gấp đôi; phân biệt khi nghe âm thường và âm căng: 가/까, 다/따, 바/빠, 사/싸, 자/짜.' }),
      explain({
        text: 'Năm phụ âm căng là chữ thường viết gấp đôi: ㄱ thành ㄲ, ㄷ thành ㄸ, ㅂ thành ㅃ, ㅅ thành ㅆ, ㅈ thành ㅉ. ' +
          'Âm căng cũng đặt ở cùng chỗ trong miệng với âm thường, nhưng cổ họng siết lại và gần như không có hơi thổi ra. ' +
          'Cách viết RR: ㄲ là kk, ㄸ là tt, ㅃ là pp, ㅆ là ss, ㅉ là jj. RR chỉ gần đúng: kk, tt, pp không có nghĩa là đọc dài hay đọc mạnh hơi, mà là đọc căng và dứt khoát. ' +
          'Bài này chưa có từ mới: hãy tập nghe và đọc âm căng trong từng khối, bài D6 sẽ có từ.',
      }),
      example({ text: '가 / 까', translation: 'nhẹ rồi căng (ㄱ → ㄲ)', transcription: '[가 까] ga kka' }),
      example({ text: '다 / 따', translation: 'nhẹ rồi căng (ㄷ → ㄸ)', transcription: '[다 따] da tta' }),
      example({ text: '바 / 빠', translation: 'nhẹ rồi căng (ㅂ → ㅃ)', transcription: '[바 빠] ba ppa' }),
      example({ text: '자 / 짜', translation: 'nhẹ rồi căng (ㅈ → ㅉ)', transcription: '[자 짜] ja jja' }),
      example({ text: '사 / 싸', translation: 'nhẹ rồi căng (ㅅ → ㅆ)', transcription: '[사 싸] sa ssa' }),
      example({ text: '까 꺼 꼬 꾸 끄 끼', translation: 'ㄲ ghép với sáu nguyên âm cơ bản.', transcription: '[까 꺼 꼬 꾸 끄 끼] kka kkeo kko kku kkeu kki' }),
      mistake({
        wrong: '까 → [카]', right: '까 → [까]',
        text: 'Nếu có luồng hơi mạnh bật ra thì bạn đang đọc 카 (ㅋ). 까 (ㄲ) không có hơi: siết cổ họng, nói gọn và dứt khoát.',
      }),
      tip({
        variant: 'pattern',
        text: 'Hangul có ba kiểu cho cùng một chỗ phát âm: một nét (nhẹ), thêm nét (bật hơi), gấp đôi (căng). ' +
          'Thấy chữ gấp đôi như ㅃ thì nhớ: căng, không hơi. Thấy chữ có nét thêm như ㅍ thì nhớ: có hơi bật.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt lòng bàn tay trước miệng. Đọc 까: cổ họng siết, gần như không có hơi ra tay, âm gọn và dứt khoát. ' +
          'So với 카: hơi bật mạnh, và 가: hơi nhẹ. Đọc lần lượt 가, 카, 까 và cảm nhận ba mức hơi: nhẹ, mạnh, hầu như không có.',
      }),
      tip({
        variant: 'compare',
        text: 'So với tiếng Việt: âm căng gần các âm c/k, t, p ở đầu âm tiết tiếng Việt, vì cũng không bật hơi, nhưng cổ họng căng hơn. Đây chỉ là so sánh gần đúng; hãy học bằng tai là chính.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc to từng cặp 가 – 까, 다 – 따, 바 – 빠, mỗi cặp hai lần với tay trước miệng.\n• Câu nghe sai thì bấm Nghe chậm, rồi làm lại sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${tense}-listen-kka`, prompt: LISTEN_BLOCK,
        options: ['가', '나', '까'], correctIndex: 2,
        listen: { speak: '까', fallback: 'Chọn khối đọc là `kka`.' },
        explanation: 'Khối là 까 (kka): cổ họng siết, không có hơi bật. 가 (ga) nhẹ hơn; 나 (na) là âm n.',
      }),
      choice({
        key: `${tense}-double-b`, prompt: 'Chữ nào là ㅂ gấp đôi, đọc căng không bật hơi?',
        options: ['ㅃ', 'ㅍ', 'ㅁ'], correctIndex: 0,
        explanation: 'ㅂ viết gấp đôi thành ㅃ (pp). ㅍ là ㅂ thêm nét, đọc bật hơi; ㅁ là chữ khác.',
      }),
      choice({
        key: `${tense}-block-ppa`, prompt: 'Khối nào đọc là `ppa`?',
        options: ['바', '빠', '파'], correctIndex: 1,
        explanation: '빠 (ppa) là ㅃ + ㅏ: căng. 바 (ba) nhẹ và 파 (pa) bật hơi.',
      }),
      choice({
        key: `${tense}-listen-tta`, prompt: LISTEN_BLOCK,
        options: ['따', '다', '마'], correctIndex: 0,
        listen: { speak: '따', fallback: 'Chọn khối đọc là `tta`.' },
        explanation: 'Khối là 따 (tta): căng, không hơi. 다 (da) đọc nhẹ hơn; 마 (ma) là âm m.',
      }),
      typed({
        key: `${tense}-rr-ssa`, prompt: 'Gõ RR (chữ La-tinh) của khối 싸.',
        answers: ['ssa'], mode: 'romanization',
        explanation: '싸 là ssa: ㅆ (ㅅ gấp đôi, căng) + ㅏ.',
      }),
      typed({
        key: `${tense}-type-tto`, prompt: 'Gõ khối Hangul đọc là `tto`.',
        answers: ['또'], mode: 'hangul',
        explanation: '또 đọc là tto: ㄸ (ㄷ gấp đôi) + ㅗ nằm dưới. Trên bàn phím 2-Set, ㄸ gõ bằng Shift + E rồi H.',
      }),
      typed({
        key: `${tense}-listen-jja`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi gõ khối bạn nghe thấy bằng Hangul.',
        answers: ['짜'], mode: 'hangul',
        listen: { speak: '짜', fallback: 'Gõ khối Hangul đọc là `jja`.' },
        explanation: '짜 (jja) là ㅉ + ㅏ: căng. Trên bàn phím 2-Set, ㅉ gõ bằng Shift + W.',
      }),
      typed({
        key: `${tense}-letter-of-tta`, prompt: 'Phụ âm đầu của khối 따 là chữ nào? Gõ đúng một chữ cái.',
        answers: ['ㄸ'], mode: 'jamo',
        explanation: '따 gồm ㄸ (ㄷ gấp đôi) ở trên và nguyên âm ㅏ bên phải. Gõ Shift + E ra ㄸ.',
      }),
      choice({
        key: `${tense}-review-compose-ta`, prompt: 'Ôn bài trước: ㅌ + ㅏ tạo thành khối nào?',
        options: ['다', '따', '타'], correctIndex: 2,
        explanation: 'ㅌ (thêm nét, bật hơi) + ㅏ là 타 (ta). 다 nhẹ và 따 căng.',
      }),
      typed({
        key: `${tense}-review-type-sea-meat`,
        prompt: 'Ôn ngày 3: gõ hai từ theo thứ tự: “biển” (đọc `bada`) rồi “thịt” (đọc `gogi`).',
        answers: ['바다 고기'], mode: 'hangul', vocabIds: ids({ slugs: ['bada', 'gogi'] }),
        explanation: '바다 (biển) rồi 고기 (thịt). Cả ㅂ ㄷ ㄱ ở đây đều là âm thường, đọc nhẹ.',
      }),
    ], ...meta({ declaration: 'lessons', item: tense }),
  },
  // ======================================================================================== D5 · 3
  {
    id: `ko:lesson:${triplets}`, stageId: STAGE, unitId: UNIT, order: 5, skill: 'ko:pronunciation',
    titles: { vi: 'Ba bậc: thường, bật hơi, căng', en: 'The three grades: plain, aspirated, tense' },
    vocabIds: introduced({ lessonSlug: triplets }), reviewVocabIds: ids({ slugs: ['jido', 'sori'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn ghép ba bậc lại với nhau: nhẹ, bật hơi và căng. Cả ba cùng một chỗ phát âm, chỉ khác hơi và cổ họng. Nhẹ là một nét, bật hơi là thêm nét, căng là gấp đôi. Bạn chỉ cần nhớ bốn họ chữ.'),
          say('Đặt lòng bàn tay trước miệng và nghe liên tiếp: hơi nhẹ, hơi mạnh, hầu như không hơi.'),
          hangul('가, 카, 까'),
          hangul('다, 타, 따'),
          hangul('바, 파, 빠'),
          hangul('자, 차, 짜'),
          say('Nếu tay không cảm thấy khác nhau, hãy đọc âm bật hơi mạnh hơn và âm căng gọn hơn. Chữ s chỉ có hai bậc, nhẹ và căng, nên không nằm trong cặp ba này.'),
          say('Giờ ba từ mới. Từ thứ nhất nghĩa là cà chua, đây là từ mượn.'),
          hangul('토마토, 토마토'),
          say('Từ thứ hai nghĩa là tàu hỏa.'),
          hangul('기차, 기차'),
          say('Chữ cuối của từ này giống chữ trà ở bài trước, nhưng ở đây mang nghĩa xe. Từ thứ ba nghĩa là vé.'),
          hangul('표, 표'),
          say('Giờ bạn bấm Nghe từng hàng ví dụ, rồi làm bài nghe và chọn.'),
        ],
      }),
      objective({ text: 'Phân biệt khi nghe và khi đọc ba bậc thường, bật hơi, căng của ㄱ ㄷ ㅂ ㅈ (가/카/까, 다/타/따, 바/파/빠, 자/차/짜); đọc và gõ ba từ 토마토, 기차, 표.' }),
      explain({
        text: 'Bốn phụ âm có đủ ba bậc: ㄱ ㅋ ㄲ, ㄷ ㅌ ㄸ, ㅂ ㅍ ㅃ, ㅈ ㅊ ㅉ; ㅅ chỉ có hai bậc ㅅ và ㅆ. ' +
          'Cùng chỗ phát âm; khác ở hơi và cổ họng: thường là hơi nhẹ, bật hơi là hơi mạnh, căng là siết cổ họng và hầu như không hơi. ' +
          'RR viết g k kk, d t tt, b p pp, j ch jj. RR chỉ gần đúng, nên chữ La-tinh không giúp phân biệt bằng tai: hãy dựa vào luồng hơi và cổ họng. ' +
          'Từ mới: 토마토 (tomato) cà chua, 기차 (gicha) tàu hỏa, 표 (pyo) vé. Chữ 차 trong 기차 cũng là chữ 차 (trà) của bài trước, nhưng ở đây mang nghĩa xe.',
      }),
      example({ text: '가 카 까', translation: 'ba bậc của ㄱ: nhẹ, bật hơi, căng.', transcription: '[가 카 까] ga ka kka' }),
      example({ text: '다 타 따', translation: 'ba bậc của ㄷ.', transcription: '[다 타 따] da ta tta' }),
      example({ text: '바 파 빠', translation: 'ba bậc của ㅂ.', transcription: '[바 파 빠] ba pa ppa' }),
      example({ text: '자 차 짜', translation: 'ba bậc của ㅈ.', transcription: '[자 차 짜] ja cha jja' }),
      example({
        text: '토마토 / 기차', translation: 'cà chua / tàu hỏa', transcription: '[토마토 기차] tomato gicha', vocabIds: ids({ slugs: ['tomato', 'gicha'] }),
      }),
      example({ text: '표', translation: 'vé', transcription: '[표] pyo', vocabIds: ids({ slugs: ['pyo'] }) }),
      mistake({
        wrong: '빠 → [파]', right: '빠 → [빠]',
        text: 'Hai khối này dễ lẫn vì RR là pp và p. 파 có luồng hơi mạnh bật ra tay; 빠 siết cổ họng và hầu như không có hơi.',
      }),
      tip({
        variant: 'pattern',
        text: 'Ba bậc cùng một chỗ phát âm, chỉ khác hơi và cổ họng: nhẹ (một nét), bật hơi (thêm nét), căng (gấp đôi). ' +
          'Hiểu logic này thì chỉ cần nhớ bốn họ chữ: ㄱ ㅋ ㄲ, ㄷ ㅌ ㄸ, ㅂ ㅍ ㅃ, ㅈ ㅊ ㅉ.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đặt lòng bàn tay trước miệng và nói 가, 카, 까 liên tiếp: hơi nhẹ, hơi mạnh, hầu như không hơi. Nếu tay không cảm thấy sự khác nhau giữa ba âm thì hãy đọc 카 mạnh hơn và 까 gọn hơn.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Trước khi nhìn lựa chọn, bấm Nghe, tự nói lại âm đó với tay trước miệng, rồi mới chọn.\n• Làm lại câu nghe sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${triplets}-listen-ta`, prompt: LISTEN_BLOCK,
        options: ['따', '다', '타'], correctIndex: 2,
        listen: { speak: '타', fallback: 'Chọn khối đọc là `ta`.' },
        explanation: 'Khối là 타 (ta): có luồng hơi mạnh. 다 (da) nhẹ và 따 (tta) căng, không hơi.',
      }),
      choice({
        key: `${triplets}-listen-ppa`, prompt: LISTEN_BLOCK,
        options: ['파', '빠', '바'], correctIndex: 1,
        listen: { speak: '빠', fallback: 'Chọn khối đọc là `ppa`.' },
        explanation: 'Khối là 빠 (ppa): căng, hầu như không hơi. 파 (pa) bật hơi và 바 (ba) nhẹ.',
      }),
      choice({
        key: `${triplets}-listen-jja`, prompt: LISTEN_BLOCK,
        options: ['짜', '차', '자'], correctIndex: 0,
        listen: { speak: '짜', fallback: 'Chọn khối đọc là `jja`.' },
        explanation: 'Khối là 짜 (jja): căng, hầu như không hơi. 차 (cha) bật hơi và 자 (ja) nhẹ.',
      }),
      choice({
        key: `${triplets}-meaning-train`, prompt: 'Chọn từ có nghĩa “tàu hỏa”.',
        options: ['표', '토마토', '기차'], correctIndex: 2, vocabIds: ids({ slugs: ['gicha', 'pyo', 'tomato'] }),
        explanation: '기차 (gicha) là tàu hỏa. 표 (pyo) là vé; 토마토 (tomato) là cà chua.',
      }),
      choice({
        key: `${triplets}-words-match`, prompt: 'Chọn dòng ghép đúng nghĩa: 토마토 / 기차 / 표.',
        options: [vi('vé / cà chua / tàu hỏa'), vi('cà chua / tàu hỏa / vé'), vi('tàu hỏa / vé / cà chua')], correctIndex: 1,
        vocabIds: ids({ slugs: ['tomato', 'gicha', 'pyo'] }),
        explanation: '토마토 là cà chua, 기차 là tàu hỏa, 표 là vé.',
      }),
      typed({
        key: `${triplets}-listen-train`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi gõ từ bạn nghe thấy bằng Hangul.',
        answers: ['기차'], mode: 'hangul', vocabIds: ids({ slugs: ['gicha'] }),
        listen: { speak: '기차', fallback: 'Gõ Hangul cho từ đọc là `gicha`.' },
        explanation: '기차 (gicha) là tàu hỏa: 기 (ㄱ nhẹ) rồi 차 (ㅊ bật hơi).',
      }),
      typed({
        key: `${triplets}-rr-ticket`, prompt: 'Gõ RR (chữ La-tinh) của từ 표.',
        answers: ['pyo'], mode: 'romanization', vocabIds: ids({ slugs: ['pyo'] }),
        explanation: '표 là pyo: ㅍ (bật hơi) + ㅛ. pyo là một âm: p rồi yo, không đọc “pi-o”.',
      }),
      typed({
        key: `${triplets}-type-tomato-ticket`,
        prompt: 'Gõ hai từ theo thứ tự: “cà chua” (đọc `tomato`) rồi “vé” (đọc `pyo`).',
        answers: ['토마토 표'], mode: 'hangul', vocabIds: ids({ slugs: ['tomato', 'pyo'] }),
        explanation: '토마토 (cà chua) rồi 표 (vé).',
      }),
      choice({
        key: `${triplets}-review-map`, prompt: 'Ôn ngày 3: chọn từ có nghĩa “bản đồ”.',
        options: ['지도', '소리', '기차'], correctIndex: 0, vocabIds: ids({ slugs: ['jido', 'sori', 'gicha'] }),
        explanation: '지도 (jido) là bản đồ. 소리 là âm thanh, tiếng; 기차 là tàu hỏa.',
      }),
      typed({
        key: `${triplets}-review-type-sound`, prompt: 'Ôn ngày 3: gõ từ “âm thanh, tiếng” bằng Hangul; cách đọc `sori`.',
        answers: ['소리'], mode: 'hangul', vocabIds: ids({ slugs: ['sori'] }),
        explanation: '소리 (sori) là âm thanh, tiếng: 소 rồi 리.',
      }),
    ], ...meta({ declaration: 'lessons', item: triplets }),
  },
  // ======================================================================================== D6 · 1
  {
    id: `ko:lesson:${words}`, stageId: STAGE, unitId: UNIT, order: 6, skill: 'ko:hangul',
    titles: { vi: 'Sáu từ có âm căng', en: 'Six words with tense consonants' },
    vocabIds: introduced({ lessonSlug: words }), reviewVocabIds: ids({ slugs: ['binu', 'radio', 'dubu', 'ko', 'cha-tea'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn đọc sáu từ có âm căng. Bạn dùng lại quy luật cũ: chữ gấp đôi là căng, không hơi; chữ có nét thêm là bật hơi; chữ còn lại đọc nhẹ. Nhìn chữ là biết cách đọc.'),
          say('Hai từ đầu có âm căng ở khối thứ hai. Từ thứ nhất nghĩa là bố, cách gọi thân mật.'),
          hangul('아빠, 아빠'),
          say('Từ thứ hai nghĩa là anh trai, em gái gọi. Hai môi khép chặt rồi mở gọn, gần như không có hơi ra tay.'),
          hangul('오빠, 오빠'),
          say('Từ này nghĩa là thỏ.'),
          hangul('토끼, 토끼'),
          say('Từ này nghĩa là chú, bác, nói về đàn ông.'),
          hangul('아저씨, 아저씨'),
          say('Hai từ sau có âm căng ở khối đầu. Đuôi.'),
          hangul('꼬리, 꼬리'),
          say('Và chim ác là.'),
          hangul('까치, 까치'),
          say('Hãy so sánh một cặp để cảm nhận khác biệt: âm căng rồi âm nhẹ.'),
          hangul('아빠, 아바'),
          say('Giờ bạn bấm Nghe từng từ, giữ giọng phẳng, rồi làm bài tập.'),
        ],
      }),
      objective({ text: 'Đọc, nghe và gõ sáu từ có âm căng: 아빠, 오빠, 토끼, 아저씨, 꼬리, 까치; phân biệt âm thường và âm căng trong từ.' }),
      explain({
        text: 'Sáu từ hôm nay đều có phụ âm căng: 아빠 (appa) bố, ba (cách gọi thân mật), 오빠 (oppa) anh trai (em gái gọi), 토끼 (tokki) thỏ, ' +
          '아저씨 (ajeossi) chú, bác (đàn ông), 꼬리 (kkori) đuôi, 까치 (kkachi) chim ác là. ' +
          'Trong chữ viết, phụ âm căng nằm ở khối thứ hai (빠, 끼, 씨) hoặc khối đầu (꼬, 까). Đọc căng cổ họng ở khối đó, giữ giọng phẳng. ' +
          'RR viết pp, kk, ss: đó là cách ghi gần đúng của âm căng, không phải âm dài.',
      }),
      example({ text: '아빠', translation: 'bố, ba (cách gọi thân mật)', transcription: '[아빠] appa', vocabIds: ids({ slugs: ['appa'] }) }),
      example({ text: '오빠', translation: 'anh trai (em gái gọi)', transcription: '[오빠] oppa', vocabIds: ids({ slugs: ['oppa'] }) }),
      example({
        text: '토끼 / 꼬리', translation: 'thỏ / đuôi', transcription: '[토끼 꼬리] tokki kkori', vocabIds: ids({ slugs: ['tokki', 'kkori'] }),
      }),
      example({
        text: '까치 / 아저씨', translation: 'chim ác là / chú, bác (đàn ông)', transcription: '[까치 아저씨] kkachi ajeossi',
        vocabIds: ids({ slugs: ['kkachi', 'ajeossi'] }),
      }),
      example({ text: '빠 따 까 싸 짜', translation: 'năm khối có phụ âm căng.', transcription: '[빠 따 까 싸 짜] ppa tta kka ssa jja' }),
      mistake({
        wrong: '아빠 → [아바]', right: '아빠 → [아빠]',
        text: '아바 có ㅂ đọc nhẹ, còn 아빠 có ㅃ căng. Siết cổ họng ở khối thứ hai: hai môi khép rồi mở gọn, không có luồng hơi.',
      }),
      tip({
        variant: 'pattern',
        text: 'Nhận biết nhanh: chữ gấp đôi (ㄲ ㄸ ㅃ ㅆ ㅉ) là căng, không hơi; chữ có nét thêm (ㅋ ㅌ ㅍ ㅊ) là bật hơi; chữ còn lại đọc nhẹ. Nhìn chữ là biết cách đọc.',
      }),
      tip({
        variant: 'articulation',
        text: 'Đọc 아빠 rồi 아바 với tay trước miệng. Ở 빠 hai môi khép chặt rồi mở gọn, gần như không có hơi ra tay; ở 바 môi mềm và hơi nhẹ hơn. Làm tương tự với 까치 (khối đầu căng) và 토끼 (khối thứ hai căng).',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Tự kiểm tra: che nghĩa và nói nghĩa của từ, rồi che từ và gõ lại từ nghe được.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${words}-words-match-family`, prompt: 'Chọn dòng ghép đúng nghĩa: 아빠 / 오빠 / 토끼.',
        options: [vi('thỏ / bố, ba / anh trai (em gái gọi)'), vi('bố, ba / anh trai (em gái gọi) / thỏ'), vi('anh trai (em gái gọi) / thỏ / bố, ba')], correctIndex: 1,
        vocabIds: ids({ slugs: ['appa', 'oppa', 'tokki'] }),
        explanation: '아빠 là bố, ba; 오빠 là anh trai (em gái gọi); 토끼 là thỏ.',
      }),
      choice({
        key: `${words}-words-match-body`, prompt: 'Chọn dòng ghép đúng nghĩa: 꼬리 / 까치 / 아저씨.',
        options: [vi('đuôi / chim ác là / chú, bác'), vi('chú, bác / đuôi / chim ác là'), vi('chim ác là / chú, bác / đuôi')], correctIndex: 0,
        vocabIds: ids({ slugs: ['kkori', 'kkachi', 'ajeossi'] }),
        explanation: '꼬리 là đuôi; 까치 là chim ác là; 아저씨 là chú, bác (đàn ông).',
      }),
      choice({
        key: `${words}-listen-magpie`, prompt: LISTEN_WORD,
        options: ['아저씨', '꼬리', '까치'], correctIndex: 2, vocabIds: ids({ slugs: ['kkachi', 'ajeossi', 'kkori'] }),
        listen: { speak: '까치', fallback: 'Chọn từ đọc là `kkachi`.' },
        explanation: 'Từ là 까치 (kkachi): khối đầu căng, rồi chi. 꼬리 (kkori) cũng có khối đầu căng nhưng khối sau là ri.',
      }),
      choice({
        key: `${words}-meaning-rabbit`, prompt: 'Chọn từ có nghĩa “thỏ”.',
        options: ['토끼', '꼬리', '오빠'], correctIndex: 0, vocabIds: ids({ slugs: ['tokki', 'kkori', 'oppa'] }),
        explanation: '토끼 (tokki) là thỏ. 꼬리 là đuôi; 오빠 là anh trai (em gái gọi).',
      }),
      choice({
        key: `${words}-listen-appa`, prompt: LISTEN_WORD,
        options: ['아바', '아빠', '아저씨'], correctIndex: 1, vocabIds: ids({ slugs: ['appa', 'ajeossi'] }),
        listen: { speak: '아빠', fallback: 'Chọn từ đọc là `appa`.' },
        explanation: 'Từ là 아빠 (appa): khối thứ hai căng, không hơi. 아바 có ㅂ nhẹ; 아저씨 là từ khác.',
      }),
      typed({
        key: `${words}-rr-uncle`, prompt: 'Gõ RR (chữ La-tinh) của từ 아저씨.',
        answers: ['ajeossi'], mode: 'romanization', vocabIds: ids({ slugs: ['ajeossi'] }),
        explanation: '아저씨 là ajeossi: a + jeo + ssi. jeo là một âm (ㅈ + ㅓ); ssi là ㅆ (căng) + ㅣ.',
      }),
      typed({
        key: `${words}-type-dad-brother`,
        prompt: 'Gõ hai từ theo thứ tự: “bố, ba” (đọc `appa`) rồi “anh trai (em gái gọi)” (đọc `oppa`).',
        answers: ['아빠 오빠'], mode: 'hangul', vocabIds: ids({ slugs: ['appa', 'oppa'] }),
        explanation: '아빠 (bố, ba) rồi 오빠 (anh trai). Cả hai có ㅃ ở khối thứ hai.',
      }),
      typed({
        key: `${words}-listen-tail`, prompt: 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi gõ từ bạn nghe thấy bằng Hangul.',
        answers: ['꼬리'], mode: 'hangul', vocabIds: ids({ slugs: ['kkori'] }),
        listen: { speak: '꼬리', fallback: 'Gõ Hangul cho từ đọc là `kkori`.' },
        explanation: '꼬리 (kkori) là đuôi: 꼬 (ㄲ căng + ㅗ) rồi 리.',
      }),
      choice({
        key: `${words}-review-match-soap`, prompt: 'Ôn ngày 4: chọn dòng ghép đúng nghĩa: 비누 / 라디오 / 두부.',
        options: [vi('đậu phụ / xà phòng / đài radio'), vi('đài radio / đậu phụ / xà phòng'), vi('xà phòng / đài radio / đậu phụ')], correctIndex: 2,
        vocabIds: ids({ slugs: ['binu', 'radio', 'dubu'] }),
        explanation: '비누 là xà phòng, 라디오 là đài radio, 두부 là đậu phụ.',
      }),
      typed({
        key: `${words}-review-type-nose-tea`,
        prompt: 'Ôn ngày 5: gõ hai từ theo thứ tự: “mũi” (đọc `ko`) rồi “trà” (đọc `cha`).',
        answers: ['코 차'], mode: 'hangul', vocabIds: ids({ slugs: ['ko', 'cha-tea'] }),
        explanation: '코 (mũi) rồi 차 (trà): ㅋ và ㅊ đều là âm bật hơi.',
      }),
    ], ...meta({ declaration: 'lessons', item: words }),
  },
  // ======================================================================================== D6 · 2
  {
    id: `ko:lesson:${reviewReading}`, stageId: STAGE, unitId: UNIT, order: 7, skill: 'ko:hangul',
    titles: { vi: 'Đọc nhanh dãy khối trộn', en: 'Fast reading of mixed blocks' },
    vocabIds: introduced({ lessonSlug: reviewReading }),
    reviewVocabIds: ids({ slugs: ['podo', 'tomato', 'keopi', 'ko', 'pyo', 'hosu', 'radio', 'moja'] }),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay không có chữ mới. Bạn luyện đọc dãy khối trộn của cả ba bậc, với một công thức gồm ba bước. Một, tìm nguyên âm. Hai, nhìn phụ âm: một nét là nhẹ, thêm nét là bật hơi, gấp đôi là căng. Ba, đọc liền một hơi.'),
          say('Những chữ chỉ khác nét là chỗ dễ nhầm nhất, nên hãy đọc chậm lại và tìm nét khác biệt. Nghe hàng thứ nhất.'),
          hangul('고, 코, 꼬'),
          say('Hàng thứ hai.'),
          hangul('도, 토, 또'),
          say('Hàng thứ ba.'),
          hangul('보, 포, 뽀'),
          say('Giờ đọc lại ba từ cũ, trộn cả ba bậc. Quả nho.'),
          hangul('포도, 포도'),
          say('Thỏ.'),
          hangul('토끼, 토끼'),
          say('Cà phê.'),
          hangul('커피, 커피'),
          say('Nếu chưa chắc, bạn đặt tay trước miệng để kiểm tra luồng hơi. Giờ bạn đọc dãy khối ở các ví dụ không nhìn phiên âm, rồi làm bài nghe.'),
        ],
      }),
      objective({ text: 'Đọc liền dãy khối trộn của cả ba bậc (nhẹ, bật hơi, căng) không nhìn RR; chọn và gõ đúng khối khi nghe; ôn các từ của D4 và D5.' }),
      explain({
        text: 'Hôm nay không có chữ mới. Bạn đọc dãy khối trộn và đọc từng khối nhanh, theo ba bước: tìm nguyên âm, nhìn phụ âm xem là nhẹ, có nét thêm (bật hơi) hay gấp đôi (căng), rồi đọc. ' +
          'Những chữ giống nhau chỉ khác nét là chỗ dễ nhầm nhất: 고 / 코 / 꼬, 도 / 토 / 또. Khi đọc, hãy kiểm tra bằng tay trước miệng nếu chưa chắc. ' +
          'Nếu thấy hai khối giống nhau thì đọc chậm lại và tìm nét khác biệt.',
      }),
      example({ text: '고 코 꼬 구 쿠 꾸', translation: 'hai hàng ba bậc: nhẹ, bật hơi, căng.', transcription: '[고 코 꼬 구 쿠 꾸] go ko kko gu ku kku' }),
      example({ text: '도 토 또 / 보 포 뽀', translation: 'ba bậc của ㄷ và ㅂ với ㅗ.', transcription: '[도 토 또 보 포 뽀] do to tto bo po ppo' }),
      example({ text: '저 처 쩌 / 소 쏘', translation: 'ㅈ ㅊ ㅉ với ㅓ, và ㅅ ㅆ với ㅗ.', transcription: '[저 처 쩌 소 쏘] jeo cheo jjeo so sso' }),
      example({ text: '포도 / 토끼 / 커피', translation: 'nho / thỏ / cà phê: ba từ trộn ba bậc.', transcription: '[포도 토끼 커피] podo tokki keopi' }),
      mistake({
        wrong: '코 → [꼬]', right: '코 → [코]',
        text: '코 (ㅋ) có luồng hơi bật ra tay; 꼬 (ㄲ) siết cổ họng và hầu như không hơi. Nhìn nét: ㅋ là ㄱ thêm nét, ㄲ là ㄱ viết hai lần.',
      }),
      tip({
        variant: 'pattern',
        text: 'Ba bước đọc nhanh mọi khối: (1) tìm nguyên âm; (2) nhìn phụ âm: một nét là nhẹ, thêm nét là bật hơi, gấp đôi là căng; (3) đọc liền. Bạn dùng một công thức, không học thuộc từng khối.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che phần phiên âm, đọc to dãy khối ở các ví dụ, rồi bấm Nghe để đối chiếu.\n• Câu nào sai, nói to đáp án đúng rồi làm lại sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${reviewReading}-listen-kko`, prompt: LISTEN_BLOCK,
        options: ['고', '코', '꼬'], correctIndex: 2,
        listen: { speak: '꼬', fallback: 'Chọn khối đọc là `kko`.' },
        explanation: 'Khối là 꼬 (kko): căng, không hơi. 코 (ko) bật hơi và 고 (go) nhẹ.',
      }),
      choice({
        key: `${reviewReading}-block-tto`, prompt: 'Khối nào đọc là `tto`?',
        options: ['또', '도', '토'], correctIndex: 0,
        explanation: '또 (tto) là ㄸ căng + ㅗ. 도 (do) nhẹ và 토 (to) bật hơi.',
      }),
      choice({
        key: `${reviewReading}-sequence-three-grades`, prompt: 'Chọn dãy khối đọc lần lượt là `ga`, `ka`, `kka`.',
        options: ['까 가 카', '가 카 까', '카 까 가'], correctIndex: 1,
        explanation: '가 (ga) nhẹ, 카 (ka) bật hơi, 까 (kka) căng: 가 카 까.',
      }),
      choice({
        key: `${reviewReading}-review-words-match`, prompt: 'Ôn ngày 5: chọn dòng ghép đúng nghĩa: 포도 / 토마토 / 커피.',
        options: [vi('cà chua / cà phê / nho'), vi('nho / cà chua / cà phê'), vi('cà phê / nho / cà chua')], correctIndex: 1,
        vocabIds: ids({ slugs: ['podo', 'tomato', 'keopi'] }),
        explanation: '포도 là nho, 토마토 là cà chua, 커피 là cà phê.',
      }),
      choice({
        key: `${reviewReading}-listen-rabbit`, prompt: LISTEN_WORD,
        options: ['포도', '기차', '토끼'], correctIndex: 2, vocabIds: ids({ slugs: ['podo', 'gicha', 'tokki'] }),
        listen: { speak: '토끼', fallback: 'Chọn từ đọc là `tokki`.' },
        explanation: 'Từ là 토끼 (tokki): khối đầu bật hơi, khối thứ hai căng. 포도 (podo) và 기차 (gicha) có âm khác.',
      }),
      choice({
        key: `${reviewReading}-review-hat`, prompt: 'Ôn ngày 3: chọn từ có nghĩa “mũ”.',
        options: ['모자', '바다', '소리'], correctIndex: 0, vocabIds: ids({ slugs: ['moja', 'bada', 'sori'] }),
        explanation: '모자 (moja) là mũ. 바다 là biển; 소리 là âm thanh, tiếng.',
      }),
      typed({
        key: `${reviewReading}-type-nose-ticket`,
        prompt: 'Ôn ngày 5: gõ hai từ theo thứ tự: “mũi” (đọc `ko`) rồi “vé” (đọc `pyo`).',
        answers: ['코 표'], mode: 'hangul', vocabIds: ids({ slugs: ['ko', 'pyo'] }),
        explanation: '코 (mũi) rồi 표 (vé). Cả hai đều có chữ bật hơi.',
      }),
      typed({
        key: `${reviewReading}-rr-tomato`, prompt: 'Ôn ngày 5: gõ RR (chữ La-tinh) của từ 토마토.',
        answers: ['tomato'], mode: 'romanization', vocabIds: ids({ slugs: ['tomato'] }),
        explanation: '토마토 là tomato: to + ma + to. ㅌ là âm bật hơi.',
      }),
      typed({
        key: `${reviewReading}-type-pa-ppa-ba`, prompt: 'Gõ ba khối đọc lần lượt là `pa`, `ppa`, `ba`.',
        answers: ['파빠바'], mode: 'hangul',
        explanation: 'pa là 파 (bật hơi), ppa là 빠 (căng), ba là 바 (nhẹ): 파빠바.',
      }),
      typed({
        key: `${reviewReading}-review-type-lake-radio`,
        prompt: 'Ôn ngày 4: gõ hai từ theo thứ tự: “hồ” (đọc `hosu`) rồi “đài radio” (đọc `radio`).',
        answers: ['호수 라디오'], mode: 'hangul', vocabIds: ids({ slugs: ['hosu', 'radio'] }),
        explanation: '호수 (hồ) rồi 라디오 (đài radio).',
      }),
    ], ...meta({ declaration: 'lessons', item: reviewReading }),
  },
];

/**
 * Explicit unit schedule, one row per day (day numbers are per stage: H1 is D1-D3, H2 is D4-D6). D5 has three main
 * lessons of 8 minutes. D6 closes with the unit checkpoint, which replaces its Daily Test.
 */
export const schedule: readonly ScheduleRow[] = [
  { day: 4, mainLessons: [cvReading, firstWords], sideQuests: [],
    test: { slug: 'h2-day4', kind: 'daily', reviewVocabIds: ids({ slugs: ['gogi', 'jido', 'eomeoni'] }), warmUp: false } },
  { day: 5, mainLessons: [aspirated, tense, triplets], sideQuests: [],
    test: { slug: 'h2-day5', kind: 'daily', reviewVocabIds: ids({ slugs: ['dari', 'gasu'] }), warmUp: false } },
  { day: 6, mainLessons: [words, reviewReading], sideQuests: [],
    test: { slug: 'h2-day6', kind: 'unit', warmUp: false,
      reviewVocabIds: ids({ slugs: ['gasu', 'hosu', 'binu', 'dubu', 'radio', 'dari', 'keopi', 'gicha', 'pyo', 'tomato', 'cha-tea', 'podo', 'abeoji', 'iyu', 'ai', 'oi'] }) } },
];
assertSchedule(schedule, 4);

const BASE = 'ㅇㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠㄴㅁㄹㄱㄷㅂㅅㅈㅎ';
const ASPIRATED = `${BASE}ㅋㅌㅍㅊ`;
const TENSE = `${ASPIRATED}ㄲㄸㅃㅆㅉ`;

/**
 * Letters taught up to the end of each lesson (cumulative). Questions, options, answers and RR of a lesson may only use
 * these (rule D13); a test question may use everything taught up to the last lesson of its day.
 */
export const taughtJamoAfter: Readonly<Record<string, string>> = {
  [cvReading]: BASE, [firstWords]: BASE, [aspirated]: ASPIRATED, [tense]: TENSE, [triplets]: TENSE, [words]: TENSE, [reviewReading]: TENSE,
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

// New blocks, words, glosses and directions (word -> meaning, RR -> Hangul); no practice answer key is reused.
export const assessments: readonly Question[] = [
  // ---------------------------------------------------------------- Day 4 (4 / 3 / 3 review of day 3)
  daily({ day: 4, category: 'lesson-a', question: choice({
    key: 'h2-day4-a-compose-hu', prompt: 'Ngày 4: ㅎ + ㅜ tạo thành khối nào?',
    options: ['후', '호', '허'], correctIndex: 0,
    explanation: 'ㅜ nằm ngang nên nằm dưới ㅎ: 후 (hu). 호 có ㅗ và 허 có ㅓ.' }) }),
  daily({ day: 4, category: 'lesson-a', question: choice({
    key: 'h2-day4-a-rr-gyu', prompt: 'Ngày 4: theo RR, khối 규 đọc là gì?',
    options: ['gyo', 'gyu', 'gu'], correctIndex: 1,
    explanation: '규 đọc là gyu: ㄱ (nhẹ) + ㅠ (ㅜ thêm nét). gyo là 교 và gu là 구.' }) }),
  daily({ day: 4, category: 'lesson-a', question: typed({
    key: 'h2-day4-a-rr-soap', prompt: 'Ngày 4: gõ RR (chữ La-tinh) của từ 비누.',
    answers: ['binu'], mode: 'romanization', vocabIds: ids({ slugs: ['binu'] }),
    explanation: '비누 là binu: bi (ㅂ + ㅣ) + nu (ㄴ + ㅜ).' }) }),
  daily({ day: 4, category: 'lesson-a', question: typed({
    key: 'h2-day4-a-type-ryo', prompt: 'Ngày 4: gõ khối Hangul đọc là `ryo`.',
    answers: ['료'], mode: 'hangul',
    explanation: '료 đọc là ryo: ㄹ (r vỗ nhẹ) + ㅛ (ㅗ thêm nét). Trên bàn phím 2-Set, gõ F rồi Y.' }) }),
  daily({ day: 4, category: 'lesson-b', question: choice({
    key: 'h2-day4-b-meaning-lake', prompt: 'Ngày 4: 호수 có nghĩa là gì?',
    options: [vi('Đài radio'), vi('Chân, cây cầu'), vi('Hồ')], correctIndex: 2, vocabIds: ids({ slugs: ['hosu'] }),
    explanation: '호수 (hosu) là hồ. 라디오 là đài radio; 다리 là chân hoặc cây cầu.' }) }),
  daily({ day: 4, category: 'lesson-b', question: choice({
    key: 'h2-day4-b-listen-tofu', prompt: 'Ngày 4: bấm nghe, rồi chọn từ bạn nghe được.',
    options: ['두부', '비누', '가수'], correctIndex: 0, vocabIds: ids({ slugs: ['dubu', 'binu', 'gasu'] }),
    listen: { speak: '두부', fallback: 'Chọn từ đọc là `dubu`.' },
    explanation: 'Từ là 두부 (dubu): du rồi bu. 비누 (binu) và 가수 (gasu) có âm khác.' }) }),
  daily({ day: 4, category: 'lesson-b', question: typed({
    key: 'h2-day4-b-type-tofu', prompt: 'Ngày 4: gõ từ “đậu phụ” bằng Hangul; cách đọc `dubu`.',
    answers: ['두부'], mode: 'hangul', vocabIds: ids({ slugs: ['dubu'] }),
    explanation: '두부 (dubu) là đậu phụ: 두 (ㄷ + ㅜ) rồi 부 (ㅂ + ㅜ).' }) }),
  daily({ day: 4, category: 'review', question: choice({
    key: 'h2-day4-review-meaning-meat', prompt: 'Ôn ngày 3: 고기 có nghĩa là gì?',
    options: [vi('Mũ'), vi('Thịt'), vi('Bản đồ')], correctIndex: 1, vocabIds: ids({ slugs: ['gogi'] }),
    explanation: '고기 (gogi) là thịt. 모자 là mũ; 지도 là bản đồ.' }) }),
  daily({ day: 4, category: 'review', question: typed({
    key: 'h2-day4-review-rr-map', prompt: 'Ôn ngày 3: gõ RR (chữ La-tinh) của từ 지도.',
    answers: ['jido'], mode: 'romanization', vocabIds: ids({ slugs: ['jido'] }),
    explanation: '지도 là jido: ji (ㅈ + ㅣ) + do (ㄷ + ㅗ). RR viết j, d cho âm nhẹ.' }) }),
  daily({ day: 4, category: 'review', question: choice({
    key: 'h2-day4-review-meaning-mother', prompt: 'Ôn ngày 3: 어머니 có nghĩa là gì?',
    options: [vi('Bố, cha'), vi('Biển'), vi('Mẹ')], correctIndex: 2, vocabIds: ids({ slugs: ['eomeoni'] }),
    explanation: '어머니 (eomeoni) là mẹ. 아버지 là bố, cha; 바다 là biển.' }) }),
  // ---------------------------------------------------------------- Day 5 (3 / 3 / 2 / 2 review)
  daily({ day: 5, category: 'lesson-a', question: choice({
    key: 'h2-day5-a-listen-pa', prompt: 'Ngày 5: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['바', '파', '마'], correctIndex: 1,
    listen: { speak: '파', fallback: 'Chọn khối đọc là `pa`.' },
    explanation: 'Khối là 파 (pa): có luồng hơi bật mạnh. 바 (ba) đọc nhẹ; 마 (ma) là âm m.' }) }),
  daily({ day: 5, category: 'lesson-a', question: choice({
    key: 'h2-day5-a-stroke-b', prompt: 'Ngày 5: chữ nào là ㅂ thêm nét, đọc bật hơi?',
    options: ['ㅍ', 'ㅁ', 'ㅎ'], correctIndex: 0,
    explanation: 'ㅂ thêm nét thành ㅍ (p). ㅁ và ㅎ là chữ khác.' }) }),
  daily({ day: 5, category: 'lesson-a', question: typed({
    key: 'h2-day5-a-type-teo', prompt: 'Ngày 5: gõ khối Hangul đọc là `teo`.',
    answers: ['터'], mode: 'hangul',
    explanation: '터 đọc là teo: ㅌ (bật hơi) + ㅓ đứng bên phải.' }) }),
  daily({ day: 5, category: 'lesson-b', question: choice({
    key: 'h2-day5-b-listen-ppo', prompt: 'Ngày 5: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['보', '포', '뽀'], correctIndex: 2,
    listen: { speak: '뽀', fallback: 'Chọn khối đọc là `ppo`.' },
    explanation: 'Khối là 뽀 (ppo): căng, không hơi. 보 (bo) nhẹ và 포 (po) bật hơi.' }) }),
  daily({ day: 5, category: 'lesson-b', question: choice({
    key: 'h2-day5-b-double-j', prompt: 'Ngày 5: chữ nào là ㅈ gấp đôi, đọc căng?',
    options: ['ㅊ', 'ㅉ', 'ㅅ'], correctIndex: 1,
    explanation: 'ㅈ viết gấp đôi thành ㅉ (jj). ㅊ là ㅈ thêm nét, bật hơi.' }) }),
  daily({ day: 5, category: 'lesson-b', question: typed({
    key: 'h2-day5-b-rr-kko', prompt: 'Ngày 5: gõ RR (chữ La-tinh) của khối 꼬.',
    answers: ['kko'], mode: 'romanization',
    explanation: '꼬 là kko: ㄲ (ㄱ gấp đôi, căng) + ㅗ.' }) }),
  daily({ day: 5, category: 'lesson-c', question: choice({
    key: 'h2-day5-c-listen-ku', prompt: 'Ngày 5: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['꾸', '구', '쿠'], correctIndex: 2,
    listen: { speak: '쿠', fallback: 'Chọn khối đọc là `ku`.' },
    explanation: 'Khối là 쿠 (ku): có luồng hơi mạnh. 구 (gu) nhẹ và 꾸 (kku) căng.' }) }),
  daily({ day: 5, category: 'lesson-c', question: typed({
    key: 'h2-day5-c-type-tomato', prompt: 'Ngày 5: gõ từ “cà chua” bằng Hangul; cách đọc `tomato`.',
    answers: ['토마토'], mode: 'hangul', vocabIds: ids({ slugs: ['tomato'] }),
    explanation: '토마토 (tomato) là cà chua: 토 (ㅌ bật hơi + ㅗ), 마, 토.' }) }),
  daily({ day: 5, category: 'review', question: choice({
    key: 'h2-day5-review-meaning-leg', prompt: 'Ôn ngày 4: 다리 có nghĩa là gì?',
    options: [vi('Chân, cây cầu'), vi('Hồ'), vi('Xà phòng')], correctIndex: 0, vocabIds: ids({ slugs: ['dari'] }),
    explanation: '다리 (dari) là chân hoặc cây cầu. 호수 là hồ; 비누 là xà phòng.' }) }),
  daily({ day: 5, category: 'review', question: typed({
    key: 'h2-day5-review-rr-singer', prompt: 'Ôn ngày 4: gõ RR (chữ La-tinh) của từ 가수.',
    answers: ['gasu'], mode: 'romanization', vocabIds: ids({ slugs: ['gasu'] }),
    explanation: '가수 là gasu: ga (ㄱ + ㅏ) + su (ㅅ + ㅜ).' }) }),
  // ---------------------------------------------------------------- Day 6 checkpoint (4 / 4 / 12: D4 3, D5 5, H1 4)
  daily({ day: 6, category: 'lesson-a', question: choice({
    key: 'h2-day6-a-meaning-dad', prompt: 'Ngày 6: 아빠 có nghĩa là gì?',
    options: [vi('Thỏ'), vi('Đuôi'), vi('Bố, ba')], correctIndex: 2, vocabIds: ids({ slugs: ['appa'] }),
    explanation: '아빠 (appa) là bố, ba (cách gọi thân mật). 토끼 là thỏ; 꼬리 là đuôi.' }) }),
  daily({ day: 6, category: 'lesson-a', question: choice({
    key: 'h2-day6-a-listen-oppa', prompt: 'Ngày 6: bấm nghe, rồi chọn từ bạn nghe được.',
    options: ['아빠', '오빠', '토끼'], correctIndex: 1, vocabIds: ids({ slugs: ['appa', 'oppa', 'tokki'] }),
    listen: { speak: '오빠', fallback: 'Chọn từ đọc là `oppa`.' },
    explanation: 'Từ là 오빠 (oppa): khối đầu là o, khối thứ hai căng. 아빠 (appa) bắt đầu bằng a; 토끼 (tokki) là từ khác.' }) }),
  daily({ day: 6, category: 'lesson-a', question: typed({
    key: 'h2-day6-a-rr-rabbit', prompt: 'Ngày 6: gõ RR (chữ La-tinh) của từ 토끼.',
    answers: ['tokki'], mode: 'romanization', vocabIds: ids({ slugs: ['tokki'] }),
    explanation: '토끼 là tokki: to (ㅌ bật hơi) + kki (ㄲ căng + ㅣ).' }) }),
  daily({ day: 6, category: 'lesson-a', question: typed({
    key: 'h2-day6-a-type-uncle', prompt: 'Ngày 6: gõ từ “chú, bác” (đàn ông) bằng Hangul; cách đọc `ajeossi`.',
    answers: ['아저씨'], mode: 'hangul', vocabIds: ids({ slugs: ['ajeossi'] }),
    explanation: '아저씨 (ajeossi): 아, 저 (ㅈ + ㅓ), 씨 (ㅆ căng + ㅣ).' }) }),
  daily({ day: 6, category: 'lesson-b', question: choice({
    key: 'h2-day6-b-listen-ttu', prompt: 'Ngày 6: bấm nghe, rồi chọn khối bạn nghe được.',
    options: ['두', '뚜', '투'], correctIndex: 1,
    listen: { speak: '뚜', fallback: 'Chọn khối đọc là `ttu`.' },
    explanation: 'Khối là 뚜 (ttu): căng, hầu như không hơi. 두 (du) nhẹ và 투 (tu) bật hơi.' }) }),
  daily({ day: 6, category: 'lesson-b', question: choice({
    key: 'h2-day6-b-sequence-da-ta-tta', prompt: 'Ngày 6: chọn dãy khối đọc lần lượt là `da`, `ta`, `tta`.',
    options: ['다 타 따', '따 다 타', '타 따 다'], correctIndex: 0,
    explanation: '다 (da) nhẹ, 타 (ta) bật hơi, 따 (tta) căng: 다 타 따.' }) }),
  daily({ day: 6, category: 'lesson-b', question: typed({
    key: 'h2-day6-b-type-ja-cha-jja', prompt: 'Ngày 6: gõ ba khối đọc lần lượt là `ja`, `cha`, `jja`.',
    answers: ['자차짜'], mode: 'hangul',
    explanation: 'ja là 자 (nhẹ), cha là 차 (bật hơi), jja là 짜 (căng): 자차짜.' }) }),
  daily({ day: 6, category: 'lesson-b', question: typed({
    key: 'h2-day6-b-rr-peo', prompt: 'Ngày 6: gõ RR (chữ La-tinh) của khối 퍼.',
    answers: ['peo'], mode: 'romanization',
    explanation: '퍼 là peo: ㅍ (bật hơi) + ㅓ. peo là một âm, không đọc “pe-o”.' }) }),
  daily({ day: 6, category: 'review', question: choice({
    key: 'h2-day6-review-match-d4', prompt: 'Ôn ngày 4: chọn dòng ghép đúng nghĩa: 가수 / 호수 / 비누.',
    options: [vi('hồ / ca sĩ / xà phòng'), vi('xà phòng / hồ / ca sĩ'), vi('ca sĩ / hồ / xà phòng')], correctIndex: 2,
    vocabIds: ids({ slugs: ['gasu', 'hosu', 'binu'] }),
    explanation: '가수 là ca sĩ, 호수 là hồ, 비누 là xà phòng.' }) }),
  daily({ day: 6, category: 'review', question: typed({
    key: 'h2-day6-review-type-tofu', prompt: 'Ôn ngày 4: gõ từ “đậu phụ” bằng Hangul; cách đọc `dubu`.',
    answers: ['두부'], mode: 'hangul', vocabIds: ids({ slugs: ['dubu'] }),
    explanation: '두부 (dubu) là đậu phụ: 두 rồi 부.' }) }),
  daily({ day: 6, category: 'review', question: choice({
    key: 'h2-day6-review-match-d4-b', prompt: 'Ôn ngày 4: chọn dòng ghép đúng nghĩa: 라디오 / 다리 / 두부.',
    options: [vi('đậu phụ / đài radio / chân, cây cầu'), vi('đài radio / chân, cây cầu / đậu phụ'), vi('chân, cây cầu / đậu phụ / đài radio')], correctIndex: 1,
    vocabIds: ids({ slugs: ['radio', 'dari', 'dubu'] }),
    explanation: '라디오 là đài radio, 다리 là chân hoặc cây cầu, 두부 là đậu phụ.' }) }),
  daily({ day: 6, category: 'review', question: choice({
    key: 'h2-day6-review-match-d5', prompt: 'Ôn ngày 5: chọn dòng ghép đúng nghĩa: 커피 / 기차 / 표.',
    options: [vi('tàu hỏa / vé / cà phê'), vi('cà phê / tàu hỏa / vé'), vi('vé / cà phê / tàu hỏa')], correctIndex: 1,
    vocabIds: ids({ slugs: ['keopi', 'gicha', 'pyo'] }),
    explanation: '커피 là cà phê, 기차 là tàu hỏa, 표 là vé.' }) }),
  daily({ day: 6, category: 'review', question: choice({
    key: 'h2-day6-review-listen-tomato', prompt: 'Ôn ngày 5: bấm nghe, rồi chọn từ bạn nghe được.',
    options: ['토마토', '포도', '커피'], correctIndex: 0, vocabIds: ids({ slugs: ['tomato', 'podo', 'keopi'] }),
    listen: { speak: '토마토', fallback: 'Chọn từ đọc là `tomato`.' },
    explanation: 'Từ là 토마토 (tomato), ba khối: to, ma, to. 포도 (podo) và 커피 (keopi) có âm khác.' }) }),
  daily({ day: 6, category: 'review', question: typed({
    key: 'h2-day6-review-rr-train', prompt: 'Ôn ngày 5: gõ RR (chữ La-tinh) của từ 기차.',
    answers: ['gicha'], mode: 'romanization', vocabIds: ids({ slugs: ['gicha'] }),
    explanation: '기차 là gicha: gi (ㄱ nhẹ + ㅣ) + cha (ㅊ bật hơi + ㅏ).' }) }),
  daily({ day: 6, category: 'review', question: typed({
    key: 'h2-day6-review-rr-tea', prompt: 'Ôn ngày 5: gõ RR (chữ La-tinh) của từ 차.',
    answers: ['cha'], mode: 'romanization', vocabIds: ids({ slugs: ['cha-tea'] }),
    explanation: '차 (trà) là cha: ㅊ (ㅈ thêm nét, bật hơi) + ㅏ.' }) }),
  daily({ day: 6, category: 'review', question: choice({
    key: 'h2-day6-review-meaning-grape', prompt: 'Ôn ngày 5: chọn từ có nghĩa “nho”.',
    options: ['커피', '코', '포도'], correctIndex: 2, vocabIds: ids({ slugs: ['podo', 'keopi', 'ko'] }),
    explanation: '포도 (podo) là nho. 커피 là cà phê; 코 là mũi.' }) }),
  daily({ day: 6, category: 'review', question: choice({
    key: 'h2-day6-review-meaning-father', prompt: 'Ôn ngày 3: 아버지 có nghĩa là gì?',
    options: [vi('Bố, cha'), vi('Mẹ'), vi('Đứa trẻ')], correctIndex: 0, vocabIds: ids({ slugs: ['abeoji'] }),
    explanation: '아버지 (abeoji) là bố, cha. 어머니 là mẹ; 아이 là đứa trẻ.' }) }),
  daily({ day: 6, category: 'review', question: typed({
    key: 'h2-day6-review-type-reason-child', prompt: 'Ôn ngày 2: gõ hai từ theo thứ tự: “lý do” (đọc `iyu`) rồi “đứa trẻ” (đọc `ai`).',
    answers: ['이유 아이'], mode: 'hangul', vocabIds: ids({ slugs: ['iyu', 'ai'] }),
    explanation: '이유 (lý do) rồi 아이 (đứa trẻ).' }) }),
  daily({ day: 6, category: 'review', question: choice({
    key: 'h2-day6-review-meaning-cucumber', prompt: 'Ôn ngày 2: 오이 có nghĩa là gì?',
    options: [vi('Lý do'), vi('Sữa'), vi('Dưa chuột')], correctIndex: 2, vocabIds: ids({ slugs: ['oi'] }),
    explanation: '오이 (oi) là dưa chuột. 이유 là lý do; 우유 là sữa.' }) }),
  daily({ day: 6, category: 'review', question: typed({
    key: 'h2-day6-review-letter-of-yu', prompt: 'Ôn ngày 2: nguyên âm của khối 유 là chữ nào? Gõ đúng một chữ cái.',
    answers: ['ㅠ'], mode: 'jamo',
    explanation: '유 gồm ㅇ im lặng và nguyên âm ㅠ (ㅜ thêm một nét). Trên bàn phím 2-Set, ㅠ là phím B.' }) }),
];

const scheduleContext: ScheduleContext = {
  stageId: STAGE, unitId: UNIT, lessons, rows: schedule, meta,
  checkpointTitles: { vi: 'Checkpoint H2: Âm bật hơi & âm căng', en: 'H2 checkpoint' },
};

export const tests: readonly Test[] = buildTests(scheduleContext, assessments);

const lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>> = {
  [cvReading]: { icon: '가', reason: vi('Một công thức đọc cho cả trăm khối; học xong là đọc được ba từ đầu tiên của đơn vị này.') },
  [firstWords]: { icon: '호', reason: vi('Đọc từ nhiều khối và ghép nghĩa là bước từ chữ cái sang từ vựng.') },
  [aspirated]: { icon: 'ㅋ', reason: vi('Bốn chữ bật hơi là bốn chữ cũ thêm một nét; hiểu quy luật này thì nhớ được cả bốn.') },
  [tense]: { icon: 'ㄲ', reason: vi('Âm căng viết gấp đôi chữ thường; phân biệt âm căng với âm thường là điểm quan trọng nhất của tiếng Hàn.') },
  [triplets]: { icon: '카', reason: vi('Ba bậc nhẹ, bật hơi, căng cùng một chỗ phát âm; luyện nghe phân biệt cả ba cùng lúc.') },
  [words]: { icon: '빠', reason: vi('Sáu từ có âm căng, gồm cách gọi người thân, giúp bạn nghe và đọc âm căng trong từ thật.') },
  [reviewReading]: { icon: '꼬', reason: vi('Đọc nhanh dãy khối trộn ba bậc, ôn từ D4 và D5, để chuẩn bị cho phần nguyên âm ghép.') },
};

export const quests: readonly Quest[] = [
  ...mainQuests(scheduleContext, lessonMeta),
  ...testQuests(scheduleContext),
];

export const days: readonly Day[] = buildDays(scheduleContext);

export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
