import type { Lesson, LocalizedText, Unit } from '@solo/content-schema';
import type { UnitContent } from '../unit-content.ts';
import { assertSchedule } from '../schedule.ts';
import type { ScheduleRow } from '../schedule.ts';
import {
  dialogue, finishUnit, hangul, ids, introducedBy, item, LISTEN_SENTENCE, mistake, narration, objective, POLITE, questionKit, rule, say,
  sentence, tip, TYPE_SENTENCE, variants, vi, withPassage,
} from './kit.ts';

/**
 * Unit T1: greetings and self-introduction. The FIRST TOPIK 1 unit and the TEMPLATE of the other fifteen (guide D26).
 * Days 1-4 of stage TOPIK 1, eight main lessons; day 4 closes with the unit checkpoint (4 + 4 + 12 questions).
 *
 * Authoring notes (author comments, never shown to learners):
 * - Grammar lesson pattern (guide D26): narration, objective, `rule` (explanation with `pattern`), whole-sentence examples
 *   incl. one mini dialogue, mistakes, tips (pattern = the WHY, strategy last), then practice that goes from choosing the
 *   form to producing the sentence from its Vietnamese meaning, plus listening and two review questions of older lessons.
 * - Style: 해요체 only (-이에요/-예요, -요). 합니다체 appears only in the fixed greeting chunks (반갑습니다 ...), as in H5.
 *   Every Vietnamese-to-Korean prompt says "(câu lịch sự kết thúc bằng -요)" and accepts only that style. 반말 is not taught.
 * - Spacing is ignored (`hangul` mode, plan D2). Sentence answers list every natural variant that uses taught forms
 *   (with or without the subject 저는 when the prompt does not demand it); a missing 은/는 is NOT accepted where the lesson
 *   teaches it (the plan does not say; dropping the particle is common in speech, so this is a native-review question).
 * - 이름이 뭐예요? and 직업이 뭐예요? are taught as chunks after patchim nouns (이 is formally taught in T2); no 이/가, 아니에요,
 *   N의 (제 is a fixed word here), 당신 or 너 (the learner is addressed by name + 씨, never "you").
 * - Names are data: 민수, 지은, 수진, 김 (Korean), 안, 마이, 린 (Vietnamese in Hangul).
 * - Romanization is not shown in prompts or examples (plan section 10); the vocab book keeps RR from the manifest. A reading in
 *   [brackets] is shown in tips only where the unit's own words change in speech; all readings are [Inference], native review.
 * - Listening: choice items pick the spoken sentence among Korean sentences, typed items are dictation; both have a Vietnamese
 *   fallback that states the meaning and shows no Hangul. At most 3 of 10 (Daily Test) and 6 of 20 (checkpoint) are listening.
 * - Estimates, not measured: D1-D3 10 + 10 + 6 = 26 min, D4 10 + 10 + 10 (checkpoint) = 30 min.
 */
const FILE = 'languages/ko/src/content/topik1/u1.ts';
const STAGE = 'ko:stage:topik1';
const UNIT = 'ko:unit:t1';
const { meta, choice, typed } = questionKit(FILE);

const copula = 't1-copula';
const yesNo = 't1-yes-no';
const topic = 't1-topic';
const greetings = 't1-greetings';
const askName = 't1-ask-name';
const whichCountry = 't1-which-country';
const countriesJobs = 't1-countries-jobs';
const intro = 't1-intro';

const OPT_ENDINGS = ['이에요', '예요', '이예요'];

export const unit: Unit = {
  id: UNIT, stageId: STAGE, order: 1,
  titles: { vi: 'Chào hỏi & giới thiệu bản thân', en: 'Greetings and introducing yourself' },
  canDo: [
    { vi: 'Nói “A là B” bằng danh từ + 이에요/예요, chọn đúng dạng theo patchim, và hỏi đáp có/không với 네 / 아니요.' },
    { vi: 'Dùng 저는 và tiểu từ chủ đề 은/는 để giới thiệu mình, và chào lần đầu gặp: 만나서 반갑습니다.' },
    { vi: 'Hỏi và nói tên: 이름이 뭐예요? — 제 이름은 ... 이에요/예요; gọi người khác bằng tên + 씨.' },
    { vi: 'Hỏi và nói quốc tịch, nghề nghiệp: 어느 나라 사람이에요? — 베트남 사람이에요; viết và đọc đoạn tự giới thiệu 3-4 câu.' },
  ], ...meta({ declaration: 'unit', item: 't1' }),
};

const rawLessons: readonly Lesson[] = [
  // ======================================================================================== D1 · 1
  {
    id: `ko:lesson:${copula}`, stageId: STAGE, unitId: UNIT, order: 1, skill: 'grammar',
    titles: { vi: 'Danh từ + 이에요/예요 (chọn theo patchim)', en: 'Noun + 이에요/예요 (chosen by the final consonant)' },
    vocabIds: introducedBy(UNIT, copula),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Từ hôm nay bạn nói câu tiếng Hàn thật. Câu đầu tiên rất ngắn: một danh từ cộng đuôi nghĩa là “là”. Tiếng Việt đặt “là” ở trước danh từ, còn tiếng Hàn đặt nó ở sau cùng và viết liền.'),
          say('Đuôi “là” có hai dạng, bạn chọn theo chữ cuối của danh từ. Nếu chữ cuối có patchim, tức phụ âm cuối, thì dùng dạng dài. Nghe từ “học sinh”: khối cuối có patchim.'),
          hangul('학생이에요, 학생이에요'),
          say('Nếu chữ cuối không có patchim, tức kết thúc bằng nguyên âm, thì dùng dạng ngắn. Nghe từ “bác sĩ”: khối cuối không có patchim.'),
          hangul('의사예요, 의사예요'),
          say('Vì sao có hai dạng? Cách giải thích thường gặp là dạng ngắn là dạng dài rút gọn khi không có patchim để nối. Bạn chỉ cần nhớ quy tắc chọn.'),
          say('Giờ nghe thêm hai từ mới. Giáo viên, rồi nhân viên công ty. Cả hai đều kết thúc bằng patchim nên dùng dạng dài.'),
          hangul('선생님이에요'),
          hangul('회사원이에요'),
          say('Còn từ “đầu bếp” kết thúc bằng nguyên âm nên dùng dạng ngắn.'),
          hangul('요리사예요, 요리사예요'),
          say('Hai đuôi này là kiểu nói lịch sự, thân thiện, dùng được với người lạ và người lớn hơn. Gặp danh từ nào cũng hỏi một câu: chữ cuối có patchim không? Có thì dạng dài, không thì dạng ngắn.'),
          say('Giờ bạn xem ví dụ, bấm Nghe và đọc theo từng câu. Hãy che phần nghĩa tiếng Việt để tự đoán trước.'),
        ],
      }),
      objective({ text: 'Nói “A là B” bằng danh từ + 이에요 (có patchim) hoặc 예요 (không có patchim), với sáu từ nghề nghiệp mới, và tự chọn đúng dạng.' }),
      rule({
        text: 'Cấu trúc đầu tiên của câu tiếng Hàn: danh từ + đuôi nghĩa là “là”. Đuôi này nằm SAU danh từ và viết liền với nó. ' +
          'Bài này luyện cách dùng thông dụng của hai dạng: có patchim (phụ âm cuối) → 이에요; không có patchim (kết thúc bằng nguyên âm) → 예요. ' +
          'Ví dụ 학생이에요 (là học sinh), 의사예요 (là bác sĩ). Cả hai là kiểu nói lịch sự, thân thiện (kiểu -요), dùng với người lạ và người lớn hơn. ' +
          'Sau nguyên âm, 예요 là dạng rút gọn thông dụng của 이에요; dạng đầy đủ vẫn đúng. Chủ ngữ có thể bỏ khi người nghe đã hiểu: 학생이에요 đã đủ nghĩa “(tôi/người này) là học sinh”.',
        pattern: 'Danh từ + 이에요 (có patchim) / 예요 (không có patchim)',
      }),
      sentence({ text: '학생이에요', translation: 'Là học sinh.', vocabIds: ids('haksaeng') }),
      sentence({ text: '선생님이에요', translation: 'Là giáo viên.', vocabIds: ids('seonsaengnim') }),
      sentence({ text: '회사원이에요', translation: 'Là nhân viên công ty.', vocabIds: ids('hoesawon') }),
      sentence({ text: '의사예요', translation: 'Là bác sĩ.', vocabIds: ids('uisa') }),
      sentence({ text: '요리사예요', translation: 'Là đầu bếp.', vocabIds: ids('yorisa') }),
      sentence({
        text: '경찰이에요 / 간호사예요', translation: 'Là cảnh sát. / Là y tá.', vocabIds: ids('gyeongchal', 'ganhosa'), speak: '경찰이에요 | 간호사예요',
      }),
      mistake({
        wrong: '의사에요', right: '의사예요',
        text: '의사 kết thúc bằng nguyên âm (không có patchim) nên dùng dạng ngắn 예요. 의사에요 sai chính tả. 의사이에요 là dạng đầy đủ đúng, còn 의사예요 là dạng rút gọn thông dụng mà bài này luyện.',
      }),
      mistake({
        wrong: '이에요 학생', right: '학생이에요',
        text: 'Tiếng Việt nói “là học sinh”, nhưng tiếng Hàn đặt đuôi ở SAU danh từ và viết liền: 학생이에요. Đừng đặt 이에요 trước danh từ như chữ “là”.',
      }),
      tip({
        variant: 'pattern',
        text: 'Trước khi gắn đuôi, hỏi một câu: chữ cuối của danh từ có patchim không? Có → 이에요 (학생이에요, 경찰이에요); không → 예요 (의사예요, 간호사예요). ' +
          'Cách giải thích thường gặp trong giáo trình: dạng ngắn 예요 là 이에요 rút gọn khi không có patchim để nối, nên dạng đầy đủ sau nguyên âm vẫn đúng; trong bài này hãy ưu tiên dạng rút gọn thông dụng.',
      }),
      tip({
        variant: 'compare',
        text: 'Chữ “là” của tiếng Việt gần với 이에요/예요 về nghĩa, nhưng vị trí khác: tiếng Việt đặt “là” TRƯỚC danh từ, tiếng Hàn đặt đuôi SAU danh từ và viết liền: “là học sinh” → 학생이에요.',
      }),
      tip({
        variant: 'articulation',
        text: 'Hai chỗ đọc cần để ý. 학생 đọc gần như [학쌩] (ㅅ sau ㄱ nghe căng hơn); hãy học nó như một từ riêng, quy luật sẽ học sau. ' +
          'Và nối âm (đã học ở H5): patchim trượt sang 이, nên 선생님이에요 đọc là [선생니미에요], 경찰이에요 là [경차리에요]. Nghe hai lần rồi đọc theo.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che nghĩa, đọc to sáu từ nghề nghiệp và gắn 이에요 hoặc 예요 đúng ngay khi nhìn chữ cuối.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${copula}-pick-teacher`, prompt: 'Chọn đuôi đúng: 선생님 + ___',
        options: OPT_ENDINGS, correctIndex: 0, vocabIds: ids('seonsaengnim'),
        explanation: '선생님 kết thúc bằng ㅁ (patchim) nên dùng 이에요. 이예요 là dạng ghép sai; 예요 chỉ dùng sau nguyên âm.',
      }),
      choice({
        key: `${copula}-pick-cook`, prompt: 'Chọn dạng rút gọn. Chọn đuôi đúng: 요리사 + ___',
        options: OPT_ENDINGS, correctIndex: 1, vocabIds: ids('yorisa'),
        explanation: '요리사 kết thúc bằng 사, không có patchim nên dùng 예요. 예요 là dạng rút gọn của 이에요 sau nguyên âm; bài này yêu cầu dạng rút gọn.',
      }),
      choice({
        key: `${copula}-meaning-teacher`, prompt: 'Chọn câu có nghĩa “Là giáo viên.”',
        options: ['경찰이에요', '선생님이에요', '요리사예요'], correctIndex: 1, vocabIds: ids('gyeongchal', 'seonsaengnim', 'yorisa'),
        explanation: '선생님이에요 là “là giáo viên”. 경찰이에요 là cảnh sát; 요리사예요 là đầu bếp.',
      }),
      choice({
        key: `${copula}-which-ye-yo`, prompt: 'Từ nào dùng 예요 (không có patchim)?',
        options: ['학생', '회사원', '간호사'], correctIndex: 2, vocabIds: ids('haksaeng', 'hoesawon', 'ganhosa'),
        explanation: '간호사 kết thúc bằng 사 (không có patchim) nên là 간호사예요. 학생 (ㅇ) và 회사원 (ㄴ) có patchim nên dùng 이에요.',
      }),
      typed({
        key: `${copula}-listen-student`, prompt: TYPE_SENTENCE, answers: ['학생이에요'], mode: 'hangul', vocabIds: ids('haksaeng'),
        listen: { speak: '학생이에요', fallback: `Gõ bằng Hangul câu có nghĩa “Là học sinh.” (câu lịch sự, kiểu thân thiện)` },
        explanation: '학생이에요: 학생 kết thúc bằng patchim ㅇ nên dùng 이에요.',
      }),
      typed({
        key: `${copula}-translate-police`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Là cảnh sát.”`, answers: ['경찰이에요'], mode: 'hangul',
        vocabIds: ids('gyeongchal'),
        explanation: '경찰 có patchim ㄹ nên dùng 이에요: 경찰이에요. 경찰예요 là sai.',
      }),
      typed({
        key: `${copula}-translate-nurse`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Là y tá.”`, answers: ['간호사예요'], mode: 'hangul',
        vocabIds: ids('ganhosa'),
        explanation: '간호사 không có patchim nên dùng 예요: 간호사예요.',
      }),
      typed({
        key: `${copula}-translate-office`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Là nhân viên công ty.”`, answers: ['회사원이에요'], mode: 'hangul',
        vocabIds: ids('hoesawon'),
        explanation: '회사원 kết thúc bằng ㄴ (patchim) nên dùng 이에요: 회사원이에요.',
      }),
      choice({
        key: `${copula}-review-doctor`, prompt: 'Ôn bài Hangul: 의사 có nghĩa là gì?',
        options: [vi('Bác sĩ'), vi('Ca sĩ'), vi('Học sinh')], correctIndex: 0, vocabIds: ids('uisa', 'gasu'),
        explanation: '의사 (uisa) là bác sĩ. 가수 là ca sĩ; 학생 là học sinh.',
      }),
      typed({
        key: `${copula}-review-singer`, prompt: `Ôn bài Hangul: dịch ${POLITE}: “Là ca sĩ.”`, answers: ['가수예요'], mode: 'hangul', vocabIds: ids('gasu'),
        explanation: '가수 (ca sĩ) không có patchim nên dùng 예요: 가수예요.',
      }),
    ], ...meta({ declaration: 'lessons', item: copula }),
  },
  // ======================================================================================== D1 · 2
  {
    id: `ko:lesson:${yesNo}`, stageId: STAGE, unitId: UNIT, order: 2, skill: 'grammar',
    titles: { vi: 'Câu hỏi có/không: ...이에요/예요? 네 / 아니요', en: 'Yes/no questions with 이에요/예요, and 네 / 아니요' },
    vocabIds: introducedBy(UNIT, yesNo),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học cách hỏi và trả lời có hay không. Tin tốt là tiếng Hàn không đổi gì trong câu: không đổi trật tự, không thêm chữ “có … không”.'),
          say('Cùng một câu nói “là nhân viên ngân hàng” có thể là câu nói thường, cũng có thể là câu hỏi. Khi hỏi, bạn lên giọng ở cuối câu, và khi viết thì thêm dấu hỏi. Nghe câu hỏi, giọng đi lên ở cuối.'),
          hangul('은행원이에요, 은행원이에요'),
          say('Để trả lời đồng ý, bạn nói “vâng” rồi lặp lại đúng danh từ của câu hỏi. Nghe: vâng, là nhân viên ngân hàng.'),
          hangul('네, 은행원이에요'),
          say('Để trả lời không đồng ý, bạn nói “không”, rồi nói thông tin đúng. Nghe: không, là phóng viên. Lưu ý, sau “không” phải là thông tin khác với câu hỏi.'),
          hangul('아니요, 기자예요'),
          say('Một chỗ đọc cần nghe kỹ. Từ “quân nhân” có patchim đứng trước khối bắt đầu bằng chữ tròn, nên patchim trượt sang, đúng như quy luật nối âm bạn đã học.'),
          hangul('군인이에요, 군인이에요'),
          say('Đừng quên chọn đuôi theo patchim: có patchim thì dạng dài, không có thì dạng ngắn. Còn cách đọc từ “sinh viên đại học” thì học như một từ riêng.'),
          say('Giờ bạn xem ví dụ và hai đoạn hội thoại ngắn. Bấm Nghe, lên giọng ở câu hỏi, rồi đọc theo.'),
        ],
      }),
      objective({ text: 'Hỏi “A là B à?” bằng ...이에요/예요? (lên giọng), trả lời bằng 네 hoặc 아니요, và dùng sáu từ nghề nghiệp mới.' }),
      rule({
        text: 'Câu hỏi có/không giữ nguyên hình thức của câu trần thuật: 은행원이에요? chỉ khác 은행원이에요 ở dấu hỏi khi viết và giọng lên ở cuối câu khi nói. ' +
          'Không có chữ “có … không”, không đổi trật tự từ. Trả lời đồng ý: 네 + danh từ + 이에요/예요. Trả lời phủ định: 아니요 + THÔNG TIN ĐÚNG. ' +
          'Hãy nhớ: 아니요 nghĩa là “không phải như bạn hỏi”, nên phần sau phải là điều khác. Chủ ngữ vẫn có thể bỏ.',
        pattern: 'Danh từ + 이에요/예요? → 네, Danh từ + 이에요/예요. / 아니요, [thông tin khác] + 이에요/예요.',
      }),
      dialogue({
        lines: [{ who: 'A', ko: '은행원이에요?', vi: 'Là nhân viên ngân hàng à?' }, { who: 'B', ko: '네, 은행원이에요.', vi: 'Vâng, là nhân viên ngân hàng.' }],
        vocabIds: ids('eunhaengwon'),
      }),
      dialogue({
        lines: [{ who: 'A', ko: '대학생이에요?', vi: 'Là sinh viên đại học à?' }, { who: 'B', ko: '아니요, 기자예요.', vi: 'Không, là phóng viên.' }],
        vocabIds: ids('daehaksaeng', 'gija'),
      }),
      dialogue({
        lines: [{ who: 'A', ko: '군인이에요?', vi: 'Là quân nhân à?' }, { who: 'B', ko: '네, 군인이에요.', vi: 'Vâng, là quân nhân.' }],
        vocabIds: ids('gunin'),
      }),
      dialogue({
        lines: [{ who: 'A', ko: '주부예요?', vi: 'Là người nội trợ à?' }, { who: 'B', ko: '아니요, 배우예요.', vi: 'Không, là diễn viên.' }],
        vocabIds: ids('jubu', 'baeu'),
      }),
      dialogue({
        lines: [{ who: 'A', ko: '선생님이에요?', vi: 'Là giáo viên à?' }, { who: 'B', ko: '네, 선생님이에요.', vi: 'Vâng, là giáo viên.' }],
      }),
      mistake({
        wrong: '네, 군인예요', right: '네, 군인이에요',
        text: 'Khi trả lời nhanh, người học hay bỏ mất 이. 군인 kết thúc bằng ㄴ (patchim) nên vẫn phải dùng 이에요, cả trong câu trả lời.',
      }),
      mistake({
        wrong: '주부예요? 아니요, 주부예요.', right: '주부예요? 아니요, 배우예요.',
        text: '아니요 nghĩa là câu hỏi không đúng, nên phần sau phải là thông tin khác. Nếu đúng như câu hỏi thì trả lời 네.',
      }),
      tip({
        variant: 'pattern',
        text: 'Vì sao tiếng Hàn không thêm “có … không”? Vì giọng nói và dấu hỏi đã làm nhiệm vụ đó: câu trần thuật và câu hỏi dùng cùng một hình thức. ' +
          'Muốn trả lời, chỉ cần chọn 네 hoặc 아니요 rồi lặp lại danh từ (hoặc nói danh từ đúng) cùng đuôi 이에요/예요.',
      }),
      tip({
        variant: 'articulation',
        text: 'Cách đọc: 대학생 đọc gần như [대학쌩] (như 학생), 군인 đọc nối âm là [구닌]. ' +
          'Đặt tay trước ngực và hỏi bằng giọng đi lên ở âm cuối, rồi trả lời bằng giọng xuống nhẹ: bạn sẽ nghe và cảm nhận được sự khác nhau.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che cột nghĩa, tự hỏi và tự trả lời cả hai hướng (네 và 아니요) với từng nghề nghiệp.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${yesNo}-answer-yes`, prompt: 'A: 군인이에요? — Chọn câu trả lời “Vâng, là quân nhân.”',
        options: ['네, 군인이에요', '아니요, 군인이에요', '네, 군인예요'], correctIndex: 0, vocabIds: ids('gunin'),
        explanation: '네 là đồng ý, và 군인 có patchim ㄴ nên dùng 이에요. 아니요 mà lặp lại cùng từ là sai; 군인예요 thiếu 이.',
      }),
      choice({
        key: `${yesNo}-answer-no`, prompt: 'Chọn dạng rút gọn. A: 배우예요? — Chọn câu trả lời “Không, là phóng viên.”',
        options: ['네, 기자예요', '아니요, 기자예요', '아니요, 기자이에요'], correctIndex: 1, vocabIds: ids('baeu', 'gija'),
        explanation: '아니요 là không, rồi nói thông tin đúng: 기자예요. Bài yêu cầu dạng rút gọn 기자예요; 기자이에요 vẫn là dạng đầy đủ đúng; 네 là đồng ý nên không hợp.',
      }),
      choice({
        key: `${yesNo}-meaning-dialogue`, prompt: 'A: 대학생이에요? B: 아니요, 기자예요. — Chọn ý đúng của B.',
        options: [vi('Không phải sinh viên, là phóng viên.'), vi('Là sinh viên đại học.'), vi('Là diễn viên.')], correctIndex: 0,
        vocabIds: ids('daehaksaeng', 'gija', 'aniyo'),
        explanation: 'B nói 아니요 (không) rồi nói thông tin đúng: 기자예요 (là phóng viên). A hỏi có phải 대학생 (sinh viên đại học) không.',
      }),
      choice({
        key: `${yesNo}-listen-homemaker`, prompt: LISTEN_SENTENCE,
        options: ['은행원이에요', '배우예요', '주부예요'], correctIndex: 2, vocabIds: ids('eunhaengwon', 'baeu', 'jubu'),
        listen: { speak: '주부예요', fallback: 'Chọn câu có nghĩa “Là người nội trợ.”' },
        explanation: 'Câu nghe là 주부예요 (là người nội trợ). 은행원이에요 là nhân viên ngân hàng; 배우예요 là diễn viên.',
      }),
      typed({
        key: `${yesNo}-listen-soldier`, prompt: TYPE_SENTENCE, answers: ['군인이에요'], mode: 'hangul', vocabIds: ids('gunin'),
        listen: { speak: '군인이에요', fallback: `Gõ bằng Hangul câu có nghĩa “Là quân nhân.” (câu lịch sự, kiểu thân thiện)` },
        explanation: '군인이에요: 군인 có patchim ㄴ nên dùng 이에요; khi đọc nối âm, ㄴ trượt sang khối sau nên nghe là [구니니에요].',
      }),
      typed({
        key: `${yesNo}-translate-student-q`, speechAct: 'question', prompt: `Dịch sang tiếng Hàn ${POLITE}: “Là sinh viên đại học à?”`, answers: ['대학생이에요'], mode: 'hangul',
        vocabIds: ids('daehaksaeng'),
        explanation: '대학생 có patchim ㅇ nên dùng 이에요. Dấu ? ở cuối là tùy chọn khi chấm.',
      }),
      typed({
        key: `${yesNo}-translate-yes-bank`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Vâng, là nhân viên ngân hàng.”`,
        answers: ['네 은행원이에요'], mode: 'hangul', vocabIds: ids('eunhaengwon', 'ne'),
        explanation: '네 (vâng) rồi 은행원이에요. 은행원 có patchim ㄴ nên dùng 이에요.',
      }),
      typed({
        key: `${yesNo}-translate-no-homemaker`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Không, là người nội trợ.”`,
        answers: ['아니요 주부예요'], mode: 'hangul', vocabIds: ids('jubu', 'aniyo'),
        explanation: '아니요 (không) rồi 주부예요. 주부 kết thúc bằng nguyên âm nên dùng 예요.',
      }),
      choice({
        key: `${yesNo}-review-no-word`, prompt: 'Ôn bài Hangul: từ nào có nghĩa là “không”?',
        options: [vi('네'), vi('감사합니다'), vi('아니요')], correctIndex: 2, vocabIds: ids('ne', 'aniyo', 'gamsahamnida'),
        explanation: '아니요 là không. 네 là vâng; 감사합니다 là cảm ơn.',
      }),
      typed({
        key: `${yesNo}-review-teacher-q`, speechAct: 'question', prompt: `Ôn bài 1: dịch ${POLITE}: “Là giáo viên à?”`, answers: ['선생님이에요'], mode: 'hangul',
        vocabIds: ids('seonsaengnim'),
        explanation: '선생님 có patchim ㅁ nên dùng 이에요: 선생님이에요?',
      }),
    ], ...meta({ declaration: 'lessons', item: yesNo }),
  },
  // ======================================================================================== D2 · 1
  {
    id: `ko:lesson:${topic}`, stageId: STAGE, unitId: UNIT, order: 3, skill: 'grammar',
    titles: { vi: 'Tiểu từ chủ đề 은/는: 저는 ...', en: 'The topic particle 은/는: 저는 ...' },
    vocabIds: introducedBy(UNIT, topic),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học cách nói “tôi là học sinh” đúng như người Hàn. Câu đầy đủ có ba phần: chủ đề, danh từ, và đuôi “là” mà bạn vừa học.'),
          say('Chủ đề được đánh dấu bằng một tiểu từ nhỏ gắn vào sau danh từ. Tiểu từ này nghĩa gần như “còn, về phần”. Nó cũng có hai dạng theo patchim. Từ “tôi” không có patchim nên dùng dạng ngắn.'),
          hangul('저는, 저는'),
          say('Nghe cả câu: tôi là học sinh. Có hai tiểu từ nhỏ trong câu: một sau từ “tôi”, một sau từ “học sinh”.'),
          hangul('저는 학생이에요, 저는 학생이에요'),
          say('Từ “người” có patchim nên dùng dạng dài. Một mình nó nghĩa là “con người” nói chung; muốn nói “người này” thì thêm một chữ nghĩa là “này” đứng trước, hôm nay bạn học cả cụm. Nghe: người này là bác sĩ.'),
          hangul('이 사람은 의사예요, 이 사람은 의사예요'),
          say('Bạn thấy quy luật quen không? Cũng là câu hỏi về patchim. Có patchim thì dạng dài, không có thì dạng ngắn, giống như với đuôi “là”.'),
          say('Hai từ mới nữa: bạn bè, rồi chúng tôi. Cả hai kết thúc bằng nguyên âm nên đi với dạng ngắn.'),
          hangul('친구는, 우리는'),
          say('Giờ bạn xem ví dụ, bấm Nghe và đọc theo cả câu. Đừng bỏ tiểu từ nhỏ ở giữa nhé.'),
        ],
      }),
      objective({ text: 'Dùng 저는 và danh từ + 은 (có patchim) / 는 (không có patchim) làm chủ đề của câu, rồi nối với danh từ + 이에요/예요; học sáu từ mới.' }),
      rule({
        text: 'Tiểu từ chủ đề 은/는 gắn vào SAU danh từ và nêu ra điều bạn sắp nói về: 저는 = “còn tôi / về phần tôi”. Nó không phải chữ “là”: chữ “là” vẫn là 이에요/예요 ở cuối câu. ' +
          'Cách chọn dạng cũng theo patchim: có patchim → 은 (이 사람은, 학생은); không có patchim → 는 (저는, 친구는). ' +
          '이 사람 là cụm “người này”: 사람 một mình nghĩa là “người, con người” nói chung, nên cứ nói “người này” thì dùng cả cụm 이 사람 (이 = “này”, chữ 이 này sẽ học kỹ ở T2). '+
          'Tiếng Việt không có tiểu từ này, nên câu “Tôi là học sinh” trong tiếng Hàn có hai chỗ cần chọn dạng: 저는 và 학생이에요.',
        pattern: 'Danh từ + 은 (có patchim) / 는 (không có patchim) + Danh từ + 이에요/예요',
      }),
      sentence({ text: '저는 학생이에요', translation: 'Tôi là học sinh.', vocabIds: ids('jeo') }),
      sentence({ text: '이 사람은 경찰이에요', translation: 'Người này là cảnh sát.', vocabIds: ids('saram') }),
      sentence({ text: '친구는 의사예요', translation: 'Bạn tôi là bác sĩ.', vocabIds: ids('chingu') }),
      sentence({ text: '우리는 학생이에요', translation: 'Chúng tôi là học sinh.', vocabIds: ids('uri') }),
      sentence({
        text: '남자는 군인이에요 / 여자는 간호사예요', translation: 'Người đàn ông là quân nhân. / Người phụ nữ là y tá.',
        vocabIds: ids('namja', 'yeoja'), speak: '남자는 군인이에요 | 여자는 간호사예요',
      }),
      dialogue({
        lines: [{ who: 'A', ko: '저는 학생이에요. 친구는 학생이에요?', vi: 'Tôi là học sinh. Bạn của bạn có là học sinh không?' },
          { who: 'B', ko: '아니요, 친구는 선생님이에요.', vi: 'Không, bạn tôi là giáo viên.' }],
        vocabIds: ids('chingu'),
      }),
      mistake({
        wrong: '저은 학생이에요', right: '저는 학생이에요',
        text: '저 không có patchim nên tiểu từ chủ đề là 는, không phải 은. Dạng 은 chỉ dùng sau chữ có patchim như 사람은.',
      }),
      mistake({
        wrong: '저는 학생', right: '저는 학생이에요',
        text: 'Người Việt hay nói “Tôi là học sinh” rồi bỏ đuôi vì quen với chữ “là”. Câu tiếng Hàn cần đuôi 이에요/예요 ở cuối: 저는 학생이에요.',
      }),
      tip({
        variant: 'pattern',
        text: 'Hai tiểu từ dùng cùng một cách chọn: nhìn chữ cuối của danh từ trước nó. Có patchim → 은 / 이에요. Không patchim → 는 / 예요. ' +
          'Trong 이 사람은 의사예요 hay 저는 학생이에요, hãy chọn dạng ở hai chỗ và đọc lại cả câu.',
      }),
      tip({
        variant: 'compare',
        text: 'Tiếng Việt không có tiểu từ chủ đề. Chữ “thì” hoặc “còn” trong “Tôi thì là học sinh” gần với 는 về ý nghĩa, nhưng tiếng Hàn dùng nó thường xuyên và luôn gắn liền sau danh từ.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che bản tiếng Hàn, nói to câu “tôi là ...” với ba nghề khác nhau, rồi so lại tiểu từ và đuôi.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${topic}-pick-i`, prompt: 'Chọn tiểu từ chủ đề đúng: 저 + ___ 학생이에요.',
        options: ['은', '는', '이에요'], correctIndex: 1, vocabIds: ids('jeo'),
        explanation: '저 không có patchim nên dùng 는: 저는 학생이에요. 은 dành cho danh từ có patchim; 이에요 là đuôi “là”, không phải tiểu từ chủ đề.',
      }),
      choice({
        key: `${topic}-which-eun`, prompt: 'Từ nào có patchim nên gắn 은?',
        options: ['사람', '남자', '여자'], correctIndex: 0, vocabIds: ids('saram', 'namja', 'yeoja'),
        explanation: '사람 kết thúc bằng ㅁ (patchim) nên gắn 은: 이 사람은 (người này), còn 사람은 một mình là “con người nói chung”. 남자 và 여자 kết thúc bằng nguyên âm nên gắn 는.',
      }),
      choice({
        key: `${topic}-pick-sentence`, prompt: 'Chọn dạng rút gọn. Chọn câu đúng, nghĩa là “Người đàn ông là bác sĩ.”',
        options: ['남자은 의사예요', '남자는 의사이에요', '남자는 의사예요'], correctIndex: 2, vocabIds: ids('namja'),
        explanation: '남자 không có patchim nên dùng 는, và 의사 không có patchim nên dùng 예요. Hai chỗ cùng phải đúng.',
      }),
      choice({
        key: `${topic}-listen-we`, prompt: LISTEN_SENTENCE,
        options: ['저는 학생이에요', '우리는 학생이에요', '우리는 선생님이에요'], correctIndex: 1, vocabIds: ids('uri', 'jeo'),
        listen: { speak: '우리는 학생이에요', fallback: 'Chọn câu có nghĩa “Chúng tôi là học sinh.”' },
        explanation: 'Câu nghe là 우리는 학생이에요 (chúng tôi là học sinh). 저는 là “tôi”; 선생님 là giáo viên.',
      }),
      typed({
        key: `${topic}-translate-i-student`, prompt: `Dịch sang tiếng Hàn ${POLITE}, có chủ đề “tôi” (저 + tiểu từ): “Tôi là học sinh.”`,
        answers: ['저는 학생이에요'], mode: 'hangul', vocabIds: ids('jeo', 'haksaeng'),
        explanation: '저 + 는 (không patchim), 학생 + 이에요 (có patchim): 저는 학생이에요. Thiếu 는 là câu sai ở bài này.',
      }),
      typed({
        key: `${topic}-translate-we-friend`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Chúng tôi là bạn.”`,
        answers: ['우리는 친구예요'], mode: 'hangul', vocabIds: ids('uri', 'chingu'),
        explanation: '우리 + 는, 친구 + 예요 (không patchim): 우리는 친구예요.',
      }),
      typed({
        key: `${topic}-translate-person`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Người này là giáo viên.”`,
        answers: ['이 사람은 선생님이에요'], mode: 'hangul', vocabIds: ids('saram', 'seonsaengnim'),
        explanation: '이 사람 (người này) + 은 (có patchim ㅁ), 선생님 + 이에요: 이 사람은 선생님이에요. Chỉ 사람은 nghĩa là “con người nói chung”.',
      }),
      typed({
        key: `${topic}-translate-woman-friend`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Người phụ nữ là bạn.”`,
        answers: ['여자는 친구예요'], mode: 'hangul', vocabIds: ids('yeoja', 'chingu'),
        explanation: '여자 + 는, 친구 + 예요: 여자는 친구예요.',
      }),
      choice({
        key: `${topic}-review-mother`, prompt: 'Ôn bài Hangul: 어머니 có nghĩa là gì?',
        options: [vi('Bố'), vi('Anh trai'), vi('Mẹ')], correctIndex: 2, vocabIds: ids('eomeoni', 'abeoji'),
        explanation: '어머니 (eomeoni) là mẹ. 아버지 là bố.',
      }),
      typed({
        key: `${topic}-review-actor-q`, speechAct: 'question', prompt: `Ôn bài 2: dịch ${POLITE}: “Là diễn viên à?”`, answers: ['배우예요'], mode: 'hangul', vocabIds: ids('baeu'),
        explanation: '배우 không có patchim nên dùng 예요: 배우예요?',
      }),
    ], ...meta({ declaration: 'lessons', item: topic }),
  },
  // ======================================================================================== D2 · 2
  {
    id: `ko:lesson:${greetings}`, stageId: STAGE, unitId: UNIT, order: 4, skill: 'vocabulary',
    titles: { vi: 'Chào lần đầu gặp: 만나서 반갑습니다', en: 'Meeting someone for the first time' },
    vocabIds: introducedBy(UNIT, greetings),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học bốn câu chào lần đầu gặp. Chúng là cụm cố định, bạn học thuộc nguyên khối chứ không tách ra để chia.'),
          say('Câu đầu rất quen: xin chào. Bạn đã học nó ở bài Hangul và dùng được mọi lúc.'),
          hangul('안녕하세요'),
          say('Khi gặp người lần đầu và muốn trang trọng, bạn nói câu nghĩa là “đây là lần đầu tôi được gặp bạn”.'),
          hangul('처음 뵙겠습니다, 처음 뵙겠습니다'),
          say('Rồi đến câu rất hay gặp: rất vui được gặp bạn. Đuôi của nó giống chữ cảm ơn bạn đã học ở H5, nên âm b ở giữa đọc thành âm mũi.'),
          hangul('만나서 반갑습니다, 만나서 반갑습니다'),
          say('Người kia có thể đáp lại gọn hơn, chỉ bằng hai khối cuối. Nghe và lặp lại.'),
          hangul('반갑습니다, 반갑습니다'),
          say('Cuối cùng là câu nghĩa là “mong được bạn giúp đỡ”, hay nói khi bắt đầu quen nhau, học tập hay làm việc cùng nhau.'),
          hangul('잘 부탁드립니다, 잘 부탁드립니다'),
          say('Còn một từ để gọi nhiều người cùng lúc: các bạn. Nghe câu chào cả lớp.'),
          hangul('여러분, 안녕하세요'),
          say('Cả chuỗi này nghe trang trọng hơn câu có đuôi thân thiện mà bạn học hôm qua. Khi giới thiệu mình, bạn thường dùng cả hai kiểu. Giờ bạn xem ví dụ và nói to từng câu.'),
        ],
      }),
      objective({ text: 'Dùng đúng và đọc đúng bốn câu chào lần đầu gặp (처음 뵙겠습니다, 만나서 반갑습니다, 반갑습니다, 잘 부탁드립니다) và gọi cả nhóm bằng 여러분.' }),
      rule({
        text: 'Bốn câu chào này là cụm cố định, đuôi -ㅂ니다 trang trọng (bạn đã gặp ở 감사합니다 trong H5): học nguyên cụm, không chia và không thêm 저는. ' +
          'Khi gặp lần đầu, trình tự thường là: chào (안녕하세요) → nói về mình (저는 ...이에요/예요) → 만나서 반갑습니다 → 잘 부탁드립니다. ' +
          '반갑습니다 là câu đáp gọn của 만나서 반갑습니다. 여러분 gọi cả nhóm người và đứng trước lời chào.',
        pattern: '안녕하세요. → 저는 N이에요/예요. → 만나서 반갑습니다. → 잘 부탁드립니다.',
      }),
      sentence({ text: '만나서 반갑습니다', translation: 'Rất vui được gặp bạn.', vocabIds: ids('mannaseobangapseumnida') }),
      sentence({ text: '반갑습니다', translation: 'Rất vui được gặp bạn (câu đáp gọn).', vocabIds: ids('bangapseumnida') }),
      sentence({ text: '처음 뵙겠습니다', translation: 'Xin chào, lần đầu tôi được gặp bạn (trang trọng).', vocabIds: ids('cheoeumboepgetseumnida') }),
      sentence({ text: '잘 부탁드립니다', translation: 'Mong được bạn giúp đỡ.', vocabIds: ids('jalbutakdeurimnida') }),
      sentence({ text: '여러분, 안녕하세요', translation: 'Xin chào các bạn.', vocabIds: ids('yeoreobun', 'annyeonghaseyo') }),
      dialogue({
        lines: [{ who: 'A', ko: '안녕하세요. 처음 뵙겠습니다.', vi: 'Xin chào. Lần đầu tôi được gặp bạn.' },
          { who: 'B', ko: '안녕하세요. 만나서 반갑습니다.', vi: 'Xin chào. Rất vui được gặp bạn.' }],
      }),
      mistake({
        wrong: '안녕히 계세요', right: '안녕하세요',
        text: '안녕히 계세요 là lời tạm biệt của người ra đi. Khi mới gặp nhau bạn chào bằng 안녕하세요, rồi mới nói 만나서 반갑습니다.',
      }),
      mistake({
        wrong: '저는 만나서 반갑습니다', right: '만나서 반갑습니다',
        text: 'Tiếng Việt hay nói “Tôi rất vui...” nên người học thêm 저는. Trong tiếng Hàn đây là cụm cố định, nói nguyên khối, không thêm 저는.',
      }),
      tip({
        variant: 'pattern',
        text: 'Một lần giới thiệu dùng hai kiểu lịch sự cùng lúc, và có lý do: cụm chào cố định (-ㅂ니다) trang trọng hơn, còn câu nói về mình dùng 이에요/예요 thân thiện hơn. ' +
          'Hãy xem cả chuỗi là một khuôn: chào → mình là ai → vui được gặp → mong giúp đỡ.',
      }),
      tip({
        variant: 'articulation',
        text: 'Bốn cách đọc cần nghe kỹ, học như cụm: 반갑습니다 đọc là [반갑씀니다], 만나서 반갑습니다 là [만나서 반갑씀니다], 처음 뵙겠습니다 là [처음 뵙껟씀니다], 잘 부탁드립니다 là [잘 부탁뜨림니다] (ㄷ sau ㄱ nghe căng hơn; ㅂ + 니 thành [ㅁ니], như ở H5). ' +
          'Nghe từng cụm hai lần, rồi nói liền một hơi, không ngắt giữa các khối.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Che bản tiếng Việt, nói to cả chuỗi bốn câu như đang gặp người lạ lần đầu.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${greetings}-first-meeting`, prompt: 'Lần đầu gặp một người lớn tuổi, bạn nói câu nào để chào trang trọng?',
        options: ['처음 뵙겠습니다', '안녕히 계세요', '죄송합니다'], correctIndex: 0, vocabIds: ids('cheoeumboepgetseumnida'),
        explanation: '처음 뵙겠습니다 là “lần đầu tôi được gặp bạn”. 안녕히 계세요 là tạm biệt của người đi; 죄송합니다 là xin lỗi.',
      }),
      choice({
        key: `${greetings}-meaning-help`, prompt: 'Chọn câu có nghĩa “Mong được bạn giúp đỡ.”',
        options: ['반갑습니다', '잘 부탁드립니다', '감사합니다'], correctIndex: 1, vocabIds: ids('bangapseumnida', 'jalbutakdeurimnida', 'gamsahamnida'),
        explanation: '잘 부탁드립니다 là mong được giúp đỡ. 반갑습니다 là rất vui được gặp; 감사합니다 là cảm ơn.',
      }),
      choice({
        key: `${greetings}-listen-nice`, prompt: LISTEN_SENTENCE,
        options: ['처음 뵙겠습니다', '잘 부탁드립니다', '만나서 반갑습니다'], correctIndex: 2, vocabIds: ids('mannaseobangapseumnida'),
        listen: { speak: '만나서 반갑습니다', fallback: 'Chọn câu có nghĩa “Rất vui được gặp bạn.”' },
        explanation: 'Câu nghe là 만나서 반갑습니다 (rất vui được gặp bạn). 처음 뵙겠습니다 là lần đầu gặp; 잘 부탁드립니다 là mong được giúp đỡ.',
      }),
      choice({
        key: `${greetings}-reply`, prompt: 'A: 만나서 반갑습니다. — Chọn câu đáp gọn “Rất vui được gặp bạn.”',
        options: ['반갑습니다', '죄송합니다', '안녕히 가세요'], correctIndex: 0, vocabIds: ids('bangapseumnida', 'mannaseobangapseumnida'),
        explanation: '반갑습니다 là câu đáp gọn. 죄송합니다 là xin lỗi và 안녕히 가세요 là tạm biệt, không hợp ở lần gặp đầu.',
      }),
      typed({
        key: `${greetings}-listen-help`, prompt: TYPE_SENTENCE, answers: ['잘 부탁드립니다'], mode: 'hangul', vocabIds: ids('jalbutakdeurimnida'),
        listen: { speak: '잘 부탁드립니다', fallback: 'Gõ bằng Hangul câu có nghĩa “Mong được bạn giúp đỡ.”' },
        explanation: '잘 부탁드립니다 (mong được giúp đỡ). Cụm này viết là 부탁드립니다 nhưng đọc là [부탁뜨림니다].',
      }),
      typed({
        key: `${greetings}-type-nice`, prompt: 'Gõ câu “Rất vui được gặp bạn (khi mới gặp).”', answers: ['만나서 반갑습니다'], mode: 'hangul',
        vocabIds: ids('mannaseobangapseumnida'),
        explanation: '만나서 반갑습니다 là cụm cố định, không thêm 저는 hay đuôi 이에요/예요.',
      }),
      typed({
        key: `${greetings}-type-everyone`, prompt: 'Gõ câu “Xin chào các bạn.”', answers: ['여러분 안녕하세요'], mode: 'hangul',
        vocabIds: ids('yeoreobun', 'annyeonghaseyo'),
        explanation: '여러분 (các bạn) đứng trước 안녕하세요.',
      }),
      typed({
        key: `${greetings}-type-first`, prompt: 'Gõ câu chào trang trọng khi lần đầu gặp: “Lần đầu tôi được gặp bạn.”', answers: ['처음 뵙겠습니다'], mode: 'hangul',
        vocabIds: ids('cheoeumboepgetseumnida'),
        explanation: '처음 뵙겠습니다 (lần đầu tôi được gặp bạn) là cụm cố định, đọc là [처음 뵙껟씀니다].',
      }),
      choice({
        key: `${greetings}-review-leaving`, prompt: 'Ôn bài Hangul: bạn là người ĐI. Chọn lời tạm biệt bạn nói với người ở lại.',
        options: ['안녕히 가세요', '안녕히 계세요', '안녕하세요'], correctIndex: 1, vocabIds: ids('annyeonghigaseyo', 'annyeonghigyeseyo', 'annyeonghaseyo'),
        explanation: 'Người đi nói 안녕히 계세요 (chúc người ở lại). 안녕히 가세요 là lời của người ở lại; 안녕하세요 là xin chào.',
      }),
      typed({
        key: `${greetings}-review-all-college`, prompt: `Ôn bài 3: dịch ${POLITE}: “Các bạn là sinh viên đại học.”`,
        answers: ['여러분은 대학생이에요'], mode: 'hangul', vocabIds: ids('yeoreobun', 'daehaksaeng'),
        explanation: '여러분 + 은 (có patchim ㄴ), 대학생 + 이에요 (có patchim ㅇ): 여러분은 대학생이에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: greetings }),
  },
  // ======================================================================================== D3 · 1
  {
    id: `ko:lesson:${askName}`, stageId: STAGE, unitId: UNIT, order: 5, skill: 'grammar',
    titles: { vi: 'Hỏi tên: 이름이 뭐예요? — 제 이름은 ...', en: 'Asking and giving a name' },
    vocabIds: introducedBy(UNIT, askName),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn học cách hỏi tên và nói tên mình. Đầu tiên là câu hỏi, nghĩa là “tên bạn là gì?”. Nó có ba phần: từ “tên”, một tiểu từ nhỏ, và từ “gì”.'),
          hangul('이름이 뭐예요, 이름이 뭐예요'),
          say('Tiểu từ nhỏ sau chữ “tên” là một dạng bạn sẽ học đầy đủ ở bài sau. Hôm nay bạn chỉ cần nhớ cả cụm, và nó dùng sau danh từ có patchim. Còn “gì” ở cuối chính là từ bạn đã học ở H3, cộng đuôi “là”.'),
          say('Để trả lời, bạn nói “tên tôi là ...”. Chữ “của tôi” là một từ ngắn, đặt trước danh từ. Từ “tên” có patchim nên đi với dạng dài của tiểu từ chủ đề.'),
          hangul('제 이름은, 제 이름은'),
          say('Rồi đến tên. Tên Minsu kết thúc bằng nguyên âm nên đuôi là dạng ngắn.'),
          hangul('제 이름은 민수예요'),
          say('Còn tên Jieun kết thúc bằng patchim nên đuôi là dạng dài.'),
          hangul('제 이름은 지은이에요'),
          say('Khi gọi người khác, bạn thêm một chữ sau tên, nghĩa gần như “anh, chị, bạn”. Chữ này không bao giờ dùng cho chính mình.'),
          hangul('민수 씨'),
          say('Một chỗ đọc cần nghe: từ “tên” đứng trước tiểu từ nhỏ nên patchim trượt sang, đúng quy luật nối âm. Giờ bạn xem ví dụ và đọc theo.'),
        ],
      }),
      objective({ text: 'Hỏi tên bằng 이름이 뭐예요?, trả lời 제 이름은 ... 이에요/예요, và gọi người khác bằng tên + 씨.' }),
      rule({
        text: 'Câu hỏi tên: 이름이 뭐예요? (tên là gì?). Ở đây bạn chỉ cần học cụm “N이 뭐예요?” sau danh từ có patchim (이름이, 직업이, 국적이); tiểu từ 이/가 sẽ học đầy đủ ở T2. ' +
          'Trả lời: 제 이름은 + tên + 이에요/예요. 제 (“của tôi”) là một từ cố định đứng trước danh từ; 이름은 dùng 은 vì có patchim ㅁ; tên có patchim → 이에요, không patchim → 예요. ' +
          'Gọi người khác bằng tên + 씨 (có dấu cách), ví dụ 민수 씨. Không dùng 씨 cho chính mình, và cũng không dùng với thầy cô hay người lớn hơn hẳn (gọi thầy cô là 선생님).',
        pattern: 'N이 뭐예요? → 제 N은 + tên + 이에요/예요',
      }),
      sentence({ text: '이름이 뭐예요?', translation: 'Tên bạn là gì?', vocabIds: ids('ireum', 'mwo') }),
      sentence({ text: '제 이름은 민수예요', translation: 'Tên tôi là Minsu.', vocabIds: ids('je') }),
      sentence({ text: '제 이름은 지은이에요', translation: 'Tên tôi là Jieun.' }),
      sentence({ text: '제 성은 김이에요', translation: 'Họ của tôi là Kim.', vocabIds: ids('seong') }),
      sentence({ text: '민수 씨는 학생이에요', translation: 'Anh Minsu là học sinh.', vocabIds: ids('ssi') }),
      dialogue({
        lines: [{ who: 'A', ko: '이름이 뭐예요?', vi: 'Tên bạn là gì?' }, { who: 'B', ko: '제 이름은 마이예요.', vi: 'Tên tôi là Mai.' }],
      }),
      mistake({
        wrong: '제 이름은 민수이에요', right: '제 이름은 민수예요',
        text: '민수 kết thúc bằng nguyên âm (không có patchim) nên dùng 예요. Đuôi theo chữ cuối của TÊN, không theo chữ 이름.',
      }),
      mistake({
        wrong: '저 씨는 학생이에요', right: '저는 학생이에요',
        text: '씨 chỉ gắn sau tên người khác để gọi lịch sự. Với chính mình bạn dùng 저는, không dùng 씨.',
      }),
      tip({
        variant: 'pattern',
        text: 'Cụm hỏi và cụm đáp dùng chung từ 이름: hỏi 이름이 뭐예요?, đáp 제 이름은 ... Chữ cuối của tên quyết định đuôi: 민수 → 예요, 지은 → 이에요, 김 → 이에요. ' +
          'Chỉ học 이 trong cụm “N이 뭐예요?” sau danh từ có patchim; quy luật đầy đủ có ở T2.',
      }),
      tip({
        variant: 'compare',
        text: '씨 không phải chữ “anh/chị” dùng ở mọi nơi như tiếng Việt: đừng dùng với người lớn hơn hẳn, thầy cô hay cấp trên (với thầy cô gọi 선생님), và đừng gắn sau họ trơn (김 씨 nghe trịch thượng). ' +
          'An toàn nhất là dùng 씨 sau tên riêng hoặc tên đầy đủ, với người ngang hàng.',
      }),
      tip({
        variant: 'articulation',
        text: 'Nối âm: 이름이 đọc là [이르미], 제 이름은 đọc là [제 이르믄]. Đặt tay trước miệng và đọc liền không ngắt, rồi nghe lại để đối chiếu.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Nói to câu trả lời bằng tên thật của bạn viết bằng Hangul, chọn đúng 이에요 hoặc 예요.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${askName}-ask-name`, prompt: 'Chọn câu hỏi “Tên bạn là gì?”',
        options: ['이름이 뭐예요', '제 성은 김이에요', '민수 씨는 학생이에요'], correctIndex: 0, vocabIds: ids('ireum', 'mwo', 'seong', 'ssi'),
        explanation: '이름이 뭐예요 là câu hỏi tên. 제 성은 김이에요 là câu trả lời về họ; 민수 씨는 학생이에요 nói về nghề nghiệp.',
      }),
      choice({
        key: `${askName}-pick-jieun`, prompt: 'Chọn đuôi đúng: 제 이름은 지은 + ___',
        options: OPT_ENDINGS, correctIndex: 0, vocabIds: ids('ireum', 'je'),
        explanation: '지은 kết thúc bằng ㄴ (patchim) nên dùng 이에요: 제 이름은 지은이에요.',
      }),
      choice({
        key: `${askName}-pick-minsu`, prompt: 'Chọn dạng rút gọn. Chọn đuôi đúng: 제 이름은 민수 + ___',
        options: OPT_ENDINGS, correctIndex: 1, vocabIds: ids('ireum'),
        explanation: '민수 kết thúc bằng 수, không có patchim nên dùng 예요: 제 이름은 민수예요.',
      }),
      choice({
        key: `${askName}-listen-mai`, prompt: LISTEN_SENTENCE,
        options: ['제 이름은 린이에요', '제 이름은 마이예요', '제 이름은 민수예요'], correctIndex: 1, vocabIds: ids('ireum', 'je'),
        listen: { speak: '제 이름은 마이예요', fallback: 'Chọn câu có nghĩa “Tên tôi là Mai.”' },
        explanation: 'Câu nghe là 제 이름은 마이예요 (tên tôi là Mai). 린 và 민수 là hai tên khác.',
      }),
      typed({
        key: `${askName}-translate-ask`, speechAct: 'question', prompt: `Dịch sang tiếng Hàn ${POLITE}: “Tên bạn là gì?”`, answers: ['이름이 뭐예요'], mode: 'hangul', vocabIds: ids('ireum', 'mwo'),
        explanation: '이름이 뭐예요? là câu hỏi tên: 이름 + 이 + 뭐예요.',
      }),
      typed({
        key: `${askName}-translate-minsu`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Tên tôi là Minsu.”`, answers: ['제 이름은 민수예요'], mode: 'hangul',
        vocabIds: ids('je', 'ireum'),
        explanation: '제 (của tôi) + 이름은 + 민수예요. Tên Minsu không có patchim nên dùng 예요.',
      }),
      typed({
        key: `${askName}-translate-surname`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Họ của tôi là Kim.”`, answers: ['제 성은 김이에요'], mode: 'hangul',
        vocabIds: ids('je', 'seong'),
        explanation: '성 có patchim ㅇ nên dùng 은, và 김 có patchim ㅁ nên dùng 이에요: 제 성은 김이에요.',
      }),
      typed({
        key: `${askName}-listen-mr-minsu`, prompt: TYPE_SENTENCE, answers: ['민수 씨는 학생이에요'], mode: 'hangul', vocabIds: ids('ssi', 'haksaeng'),
        listen: { speak: '민수 씨는 학생이에요', fallback: `Gõ bằng Hangul câu có nghĩa “Anh Minsu là học sinh.” (câu lịch sự, kiểu thân thiện)` },
        explanation: '민수 씨는 학생이에요: 씨 không có patchim nên dùng 는; 학생 có patchim nên dùng 이에요.',
      }),
      choice({
        key: `${askName}-review-reply`, prompt: 'Ôn bài 4: A nói “만나서 반갑습니다.” Chọn câu đáp lại.',
        options: ['안녕히 계세요', '아니요', '반갑습니다'], correctIndex: 2, vocabIds: ids('bangapseumnida', 'mannaseobangapseumnida', 'aniyo'),
        explanation: '반갑습니다 là câu đáp gọn cho lời chào gặp mặt. 안녕히 계세요 là tạm biệt; 아니요 là không.',
      }),
      typed({
        key: `${askName}-review-friend-nurse`, prompt: `Ôn bài 3: dịch ${POLITE}: “Người bạn là y tá.”`, answers: variants('{친구는|제 친구는} 간호사예요'), mode: 'hangul',
        vocabIds: ids('chingu', 'ganhosa'),
        explanation: '친구 + 는, 간호사 + 예요: 친구는 간호사예요.',
      }),
    ], ...meta({ declaration: 'lessons', item: askName }),
  },
  // ======================================================================================== D3 · 2
  {
    id: `ko:lesson:${whichCountry}`, stageId: STAGE, unitId: UNIT, order: 6, skill: 'grammar',
    titles: { vi: 'Quốc tịch: 어느 나라 사람이에요?', en: 'Nationality: which country are you from?' },
    vocabIds: introducedBy(UNIT, whichCountry),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Bài này bạn học cách hỏi và nói quốc tịch. Câu hỏi nghĩa là “bạn là người nước nào?”. Nó gồm từ “nào”, từ “nước”, từ “người”, và đuôi “là” có dấu hỏi.'),
          hangul('어느 나라 사람이에요, 어느 나라 사람이에요'),
          say('Để trả lời, bạn nói tên nước trước, rồi chữ “người”. Thứ tự này ngược với tiếng Việt: tiếng Việt nói “người Việt Nam”, còn tiếng Hàn nói “Việt Nam người”.'),
          hangul('베트남 사람이에요'),
          say('Hàn Quốc, rồi Trung Quốc, rồi Nhật Bản. Nghe và đọc theo.'),
          hangul('한국, 중국, 일본'),
          say('Chữ “người” kết thúc bằng một patchim, nên đuôi “là” luôn là dạng dài. Vì vậy mọi câu quốc tịch đều kết thúc giống nhau.'),
          hangul('한국 사람이에요, 일본 사람이에요'),
          say('Còn từ “nước” bạn nghe lại một lần. Bạn có thể nói về nó như một danh từ bình thường.'),
          hangul('나라, 나라'),
          say('Khi hỏi người khác, hãy gọi bằng tên cộng chữ “anh chị”, đừng dùng từ “bạn”. Nghe một câu hoàn chỉnh. Giờ bạn xem ví dụ và đọc to.'),
          hangul('민수 씨는 어느 나라 사람이에요'),
        ],
      }),
      objective({ text: 'Hỏi quốc tịch bằng 어느 나라 사람이에요?, trả lời [nước] 사람이에요 với Hàn Quốc, Việt Nam, Trung Quốc, Nhật Bản, và gọi người đối diện bằng tên + 씨.' }),
      rule({
        text: 'Hỏi quốc tịch: 어느 나라 사람이에요? (người nước nào?). 어느 = “nào”, 나라 = “nước”. Trả lời: [tên nước] + 사람이에요. ' +
          'Trong tiếng Hàn, từ bổ nghĩa đứng TRƯỚC danh từ: “người Việt Nam” là 베트남 사람 (nước trước, người sau). 사람 có patchim ㅁ nên đuôi luôn là 이에요. ' +
          'Khi hỏi người đối diện, dùng tên + 씨 thay cho “bạn”.',
        pattern: '어느 나라 사람이에요? → [Nước] 사람이에요.',
      }),
      sentence({ text: '어느 나라 사람이에요?', translation: 'Bạn là người nước nào?', vocabIds: ids('eoneu', 'nara') }),
      sentence({ text: '한국 사람이에요', translation: 'Là người Hàn Quốc.', vocabIds: ids('hanguk') }),
      sentence({ text: '베트남 사람이에요', translation: 'Là người Việt Nam.', vocabIds: ids('beteunam') }),
      sentence({
        text: '중국 사람이에요 / 일본 사람이에요', translation: 'Là người Trung Quốc. / Là người Nhật Bản.', vocabIds: ids('jungguk', 'ilbon'),
        speak: '중국 사람이에요 | 일본 사람이에요',
      }),
      sentence({ text: '저는 베트남 사람이에요', translation: 'Tôi là người Việt Nam.' }),
      dialogue({
        lines: [{ who: 'A', ko: '민수 씨는 어느 나라 사람이에요?', vi: 'Anh Minsu là người nước nào?' },
          { who: 'B', ko: '저는 한국 사람이에요.', vi: 'Tôi là người Hàn Quốc.' }],
      }),
      mistake({
        wrong: '저는 사람 베트남이에요', right: '저는 베트남 사람이에요',
        text: 'Tiếng Việt nói “người Việt Nam” (người trước), nhưng tiếng Hàn đặt tên nước TRƯỚC: 베트남 사람. Đảo thứ tự là lỗi rất hay gặp.',
      }),
      mistake({
        wrong: '어느 사람이에요?', right: '어느 나라 사람이에요?',
        text: 'Muốn hỏi quốc tịch phải có 나라 (nước): 어느 나라 사람. 어느 사람이에요 chỉ hỏi “người nào”, không hỏi nước.',
      }),
      tip({
        variant: 'pattern',
        text: 'Tiếng Hàn đặt từ bổ nghĩa TRƯỚC danh từ chính: nước + người (베트남 사람), rồi mới đến đuôi. Vì chữ cuối luôn là 사람 (có patchim ㅁ) nên đuôi quốc tịch luôn là 이에요. ' +
          'Câu trả lời lặp lại cấu trúc của câu hỏi: 어느 나라 사람이에요? → 한국 사람이에요.',
      }),
      tip({
        variant: 'compare',
        text: 'Thứ tự “người + nước” của tiếng Việt gần như bị đảo ngược trong tiếng Hàn: “người Việt Nam” → 베트남 사람 (nước + người). Hãy tập nói to vài lần để thành phản xạ.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Hỏi và trả lời thành tiếng với bốn nước, chuyển hết sang thứ tự “nước + người”.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      choice({
        key: `${whichCountry}-meaning-which`, prompt: '어느 나라 사람이에요? có nghĩa là gì?',
        options: [vi('Bạn là người nước nào?'), vi('Bạn là học sinh nào?'), vi('Bạn có phải người Hàn Quốc không?')], correctIndex: 0, vocabIds: ids('eoneu', 'nara'),
        explanation: '어느 나라 사람이에요? hỏi quốc tịch: “người nước nào?”. 나라 là nước, 사람 là người.',
      }),
      choice({
        key: `${whichCountry}-order`, prompt: 'Chọn câu đúng, nghĩa là “Tôi là người Việt Nam.”',
        options: ['저는 사람 베트남이에요', '저는 베트남 사람예요', '저는 베트남 사람이에요'], correctIndex: 2, vocabIds: ids('beteunam', 'jeo', 'saram'),
        explanation: 'Tên nước đứng trước 사람, và 사람 có patchim nên dùng 이에요. Hai câu còn lại sai thứ tự hoặc sai đuôi.',
      }),
      choice({
        key: `${whichCountry}-country-japan`, prompt: '일본 có nghĩa là gì?',
        options: [vi('Trung Quốc'), vi('Nhật Bản'), vi('Hàn Quốc')], correctIndex: 1, vocabIds: ids('ilbon', 'jungguk', 'hanguk'),
        explanation: '일본 (ilbon) là Nhật Bản. 중국 là Trung Quốc; 한국 là Hàn Quốc.',
      }),
      choice({
        key: `${whichCountry}-listen-korean`, prompt: LISTEN_SENTENCE,
        options: ['저는 중국 사람이에요', '저는 한국 사람이에요', '저는 일본 사람이에요'], correctIndex: 1, vocabIds: ids('hanguk', 'jungguk', 'ilbon', 'saram'),
        listen: { speak: '저는 한국 사람이에요', fallback: 'Chọn câu có nghĩa “Tôi là người Hàn Quốc.”' },
        explanation: 'Câu nghe là 저는 한국 사람이에요 (tôi là người Hàn Quốc). 중국 và 일본 là hai nước khác.',
      }),
      typed({
        key: `${whichCountry}-translate-ask`, speechAct: 'question', prompt: `Dịch sang tiếng Hàn ${POLITE}: “Bạn là người nước nào?”`, answers: ['어느 나라 사람이에요'], mode: 'hangul',
        vocabIds: ids('eoneu', 'nara'),
        explanation: '어느 (nào) + 나라 (nước) + 사람이에요 (là người).',
      }),
      typed({
        key: `${whichCountry}-translate-vn`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Tôi là người Việt Nam.”`,
        answers: ['저는 베트남 사람이에요', '베트남 사람이에요'], mode: 'hangul', vocabIds: ids('beteunam', 'saram'),
        explanation: '베트남 사람이에요 (nước + người + đuôi). Có thể nói đầy đủ với 저는 hoặc bỏ chủ ngữ khi người nghe đã hiểu.',
      }),
      typed({
        key: `${whichCountry}-translate-mr-japan`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Anh Minsu là người Nhật Bản.”`,
        answers: ['민수 씨는 일본 사람이에요'], mode: 'hangul', vocabIds: ids('ssi', 'ilbon'),
        explanation: '민수 씨 + 는 (씨 không patchim), 일본 사람이에요: 민수 씨는 일본 사람이에요.',
      }),
      typed({
        key: `${whichCountry}-listen-china`, prompt: TYPE_SENTENCE, answers: ['중국 사람이에요'], mode: 'hangul', vocabIds: ids('jungguk', 'saram'),
        listen: { speak: '중국 사람이에요', fallback: `Gõ bằng Hangul câu có nghĩa “Là người Trung Quốc.” (câu lịch sự, kiểu thân thiện)` },
        explanation: '중국 사람이에요: nước + 사람 + 이에요.',
      }),
      choice({
        key: `${whichCountry}-review-all`, prompt: 'Ôn bài 4: 여러분 có nghĩa là gì?',
        options: [vi('Các bạn'), vi('Chúng tôi'), vi('Của tôi')], correctIndex: 0, vocabIds: ids('yeoreobun', 'uri'),
        explanation: '여러분 là các bạn, mọi người. 우리 là chúng tôi; 제 là “của tôi” và đứng trước danh từ.',
      }),
      typed({
        key: `${whichCountry}-review-no-police`, prompt: `Ôn bài 2: dịch ${POLITE}: “Không, là cảnh sát.”`, answers: ['아니요 경찰이에요'], mode: 'hangul',
        vocabIds: ids('aniyo', 'gyeongchal'),
        explanation: '아니요 (không) rồi 경찰이에요. 경찰 có patchim ㄹ nên dùng 이에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: whichCountry }),
  },
  // ======================================================================================== D4 · 1
  {
    id: `ko:lesson:${countriesJobs}`, stageId: STAGE, unitId: UNIT, order: 7, skill: 'reading',
    titles: { vi: 'Quốc tịch + nghề nghiệp: đọc và hỏi đáp', en: 'Nationality and job: reading and Q&A' },
    vocabIds: introducedBy(UNIT, countriesJobs),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay bạn ghép những gì đã học: quốc tịch và nghề nghiệp. Bạn học thêm năm từ mới, bốn nước và một từ “nước ngoài”.'),
          hangul('미국, 태국, 영국, 호주'),
          say('Mỗi nước kết hợp với chữ “người” giống hệt bài trước. Nước trước, người sau, rồi đuôi dạng dài.'),
          hangul('미국 사람이에요, 태국 사람이에요'),
          say('Từ mới thứ năm nghĩa là “nước ngoài”. Khi thêm chữ “người” vào, bạn có từ “người nước ngoài”, dùng khi không muốn nói rõ nước.'),
          hangul('외국 사람이에요, 외국 사람이에요'),
          say('Khi nói về mình, bạn nói quốc tịch trước rồi nghề nghiệp. Câu thứ hai bỏ chủ đề vì vẫn là chủ đề cũ. Nghe một đoạn rất ngắn.'),
          hangul('저는 영국 사람이에요, 의사예요'),
          say('Khi người khác hỏi bạn có phải người nước nào đó không, hãy trả lời có hoặc không rồi nói thông tin đúng. Nghe một đoạn hỏi đáp.'),
          hangul('한국 사람이에요, 아니요, 외국 사람이에요'),
          say('Giờ bạn xem ví dụ, đọc hai đoạn ngắn ở phần luyện, rồi trả lời câu hỏi.'),
        ],
      }),
      objective({ text: 'Nói và hiểu hai câu liền nhau: quốc tịch + nghề nghiệp, với Mỹ, Thái Lan, Anh, Úc và 외국; đọc đoạn ngắn 3-4 câu và trả lời câu hỏi.' }),
      rule({
        text: 'Ghép hai câu đã học: [Nước] 사람이에요. + [Nghề]이에요/예요. Chủ đề 저는 chỉ cần nói một lần ở câu đầu; câu sau cùng chủ đề nên thường bỏ. ' +
          '외국 là “nước ngoài” nên 외국 사람 là “người nước ngoài”. Trả lời câu hỏi có/không về quốc tịch: 네, ... hoặc 아니요, [thông tin đúng].',
        pattern: '저는 [Nước] 사람이에요. [Nghề]이에요/예요.',
      }),
      sentence({ text: '미국 사람이에요', translation: 'Là người Mỹ.', vocabIds: ids('miguk') }),
      sentence({ text: '태국 사람이에요', translation: 'Là người Thái Lan.', vocabIds: ids('taeguk') }),
      sentence({
        text: '영국 사람이에요 / 호주 사람이에요', translation: 'Là người Anh. / Là người Úc.', vocabIds: ids('yeongguk', 'hoju'),
        speak: '영국 사람이에요 | 호주 사람이에요',
      }),
      sentence({ text: '외국 사람이에요', translation: 'Là người nước ngoài.', vocabIds: ids('oeguk') }),
      sentence({ text: '저는 영국 사람이에요. 의사예요.', translation: 'Tôi là người Anh. Là bác sĩ.' }),
      dialogue({
        lines: [{ who: 'A', ko: '한국 사람이에요?', vi: 'Bạn là người Hàn Quốc à?' },
          { who: 'B', ko: '아니요, 외국 사람이에요.', vi: 'Không, tôi là người nước ngoài.' }],
      }),
      mistake({
        wrong: '저는 미국이에요', right: '저는 미국 사람이에요',
        text: '저는 미국이에요 nghĩa là “tôi là nước Mỹ”. Muốn nói quốc tịch bạn phải thêm 사람: 미국 사람이에요.',
      }),
      mistake({
        wrong: '한국 사람이에요? 네, 외국 사람이에요.', right: '한국 사람이에요? 아니요, 외국 사람이에요.',
        text: 'Khi thông tin của bạn khác câu hỏi, bạn trả lời 아니요 chứ không phải 네. 네 chỉ dùng khi bạn đồng ý với điều đã hỏi.',
      }),
      tip({
        variant: 'pattern',
        text: 'Hai câu nối nhau chia sẻ một chủ đề, nên chỉ cần 저는 ở câu đầu. Cách đọc đoạn: tìm từ nước, tìm từ nghề, rồi tìm đuôi 이에요/예요 để biết cả hai phần. ' +
          'Hãy đọc từng câu như một khối và đừng dịch từng chữ một.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Đọc đoạn ngắn lần một không nhìn câu hỏi, lần hai mới đọc câu hỏi, rồi tìm câu có đáp án.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      withPassage(choice({
        key: `${countriesJobs}-read-mai`, prompt: 'Mai làm nghề gì?',
        options: [vi('Học sinh'), vi('Giáo viên'), vi('Y tá')], correctIndex: 0, vocabIds: ids('haksaeng', 'oeguk', 'beteunam', 'yeoja'),
        explanation: 'Đoạn nói 학생이에요: Mai là học sinh. Cô là phụ nữ (여자), người nước ngoài (외국 사람) và là người Việt Nam.',
      }), '안녕하세요. 저는 마이예요. 여자예요. 외국 사람이에요. 베트남 사람이에요. 학생이에요.'),
      withPassage(choice({
        key: `${countriesJobs}-read-friend`, prompt: 'Bạn của Mai là người nước nào?',
        options: [vi('Việt Nam'), vi('Hàn Quốc'), vi('Mỹ')], correctIndex: 1, vocabIds: ids('chingu', 'hanguk', 'beteunam', 'miguk', 'namja'),
        explanation: 'Đoạn nói 친구는 민수 씨예요, 한국 사람이에요: bạn của Mai là người Hàn Quốc. Mai là người Việt Nam.',
      }), '저는 마이예요. 베트남 사람이에요. 학생이에요. 친구는 민수 씨예요. 남자예요. 한국 사람이에요.'),
      choice({
        key: `${countriesJobs}-meaning-foreign`, prompt: '외국 사람이에요 có nghĩa là gì?',
        options: [vi('Là người Hàn Quốc.'), vi('Là học sinh.'), vi('Là người nước ngoài.')], correctIndex: 2, vocabIds: ids('oeguk'),
        explanation: '외국 là nước ngoài, nên 외국 사람 là người nước ngoài. 한국 사람 mới là người Hàn Quốc.',
      }),
      choice({
        key: `${countriesJobs}-listen-us`, prompt: LISTEN_SENTENCE,
        options: ['저는 태국 사람이에요', '저는 영국 사람이에요', '저는 미국 사람이에요'], correctIndex: 2, vocabIds: ids('miguk', 'taeguk', 'yeongguk'),
        listen: { speak: '저는 미국 사람이에요', fallback: 'Chọn câu có nghĩa “Tôi là người Mỹ.”' },
        explanation: 'Câu nghe là 저는 미국 사람이에요 (tôi là người Mỹ). 태국 là Thái Lan; 영국 là Anh.',
      }),
      typed({
        key: `${countriesJobs}-translate-thai-bank`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Tôi là người Thái Lan. Là nhân viên ngân hàng.”`,
        answers: variants('{저는|} 태국 사람이에요 {저는|} 은행원이에요'), mode: 'hangul',
        vocabIds: ids('taeguk', 'eunhaengwon'),
        explanation: '태국 사람이에요 rồi 은행원이에요 (có patchim ㄴ nên dùng 이에요). Câu sau có thể bỏ 저는.',
      }),
      typed({
        key: `${countriesJobs}-translate-aus-soldier`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Tôi là người Úc. Là quân nhân.”`,
        answers: variants('{저는|} 호주 사람이에요 {저는|} 군인이에요'), mode: 'hangul', vocabIds: ids('hoju', 'gunin'),
        explanation: '호주 사람이에요 rồi 군인이에요 (군인 có patchim ㄴ nên dùng 이에요). Chủ ngữ của câu hai có thể bỏ.',
      }),
      typed({
        key: `${countriesJobs}-listen-australia`, prompt: TYPE_SENTENCE, answers: ['호주 사람이에요'], mode: 'hangul', vocabIds: ids('hoju'),
        listen: { speak: '호주 사람이에요', fallback: 'Gõ bằng Hangul câu có nghĩa “Là người Úc.” (câu lịch sự, kiểu thân thiện)' },
        explanation: '호주 사람이에요: tên nước + 사람이에요.',
      }),
      typed({
        key: `${countriesJobs}-translate-english-doctor`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Tôi là người Anh. Là bác sĩ.”`,
        answers: variants('{저는|} 영국 사람이에요 {저는|} 의사예요'), mode: 'hangul', vocabIds: ids('yeongguk', 'uisa'),
        explanation: '영국 사람이에요 (có patchim ㅁ), rồi 의사예요 (không patchim). Chủ ngữ của câu hai có thể bỏ.',
      }),
      choice({
        key: `${countriesJobs}-review-first-meet`, prompt: 'Ôn bài 4: lần đầu gặp một người lớn, bạn nói câu nào?',
        options: ['안녕히 계세요', '처음 뵙겠습니다', '죄송합니다'], correctIndex: 1, vocabIds: ids('annyeonghigyeseyo', 'cheoeumboepgetseumnida', 'joesonghamnida'),
        explanation: '처음 뵙겠습니다 là câu chào lần đầu gặp. 안녕히 계세요 là tạm biệt của người đi; 죄송합니다 là xin lỗi.',
      }),
      typed({
        key: `${countriesJobs}-review-mr-student`, prompt: `Ôn bài 5: dịch ${POLITE}: “Chị Jieun là sinh viên đại học.”`,
        answers: ['지은 씨는 대학생이에요'], mode: 'hangul', vocabIds: ids('ssi', 'daehaksaeng'),
        explanation: '지은 씨 + 는, 대학생 + 이에요: 지은 씨는 대학생이에요.',
      }),
    ], ...meta({ declaration: 'lessons', item: countriesJobs }),
  },
  // ======================================================================================== D4 · 2
  {
    id: `ko:lesson:${intro}`, stageId: STAGE, unitId: UNIT, order: 8, skill: 'writing',
    titles: { vi: 'Tự giới thiệu: ghép các câu', en: 'Introducing yourself: putting the sentences together' },
    vocabIds: introducedBy(UNIT, intro),
    blocks: [
      narration({
        segments: [
          say('Chào bạn! Hôm nay là bài cuối của đơn vị. Bạn sẽ ghép mọi thứ đã học thành một đoạn tự giới thiệu ngắn. Từ mới đầu tiên chính là tên của hoạt động này.'),
          hangul('자기소개, 자기소개'),
          say('Mẫu đoạn giới thiệu có năm phần. Một, chào. Hai, tên của bạn. Ba, quốc tịch. Bốn, nghề nghiệp. Năm, lời vui được gặp. Nghe cả mẫu.'),
          hangul('안녕하세요, 제 이름은 민수예요'),
          hangul('한국 사람이에요, 회사원이에요'),
          hangul('만나서 반갑습니다'),
          say('Hai từ mới còn lại là “nghề nghiệp” và “quốc tịch”. Bạn có thể hỏi bằng cụm quen thuộc, giống như khi hỏi tên.'),
          hangul('직업이 뭐예요, 직업이 뭐예요'),
          say('Để nói quốc tịch theo cách trang trọng hơn, bạn dùng từ này với tiểu từ chủ đề. Từ này có patchim nên dùng dạng dài.'),
          hangul('국적은 한국이에요, 국적은 한국이에요'),
          say('Một lưu ý nhỏ khi nói nhiều câu liền: chủ đề không đổi nên bạn nói chữ “tôi” một lần là đủ. Lặp lại ở mỗi câu thì không sai nhưng nghe nặng nề.'),
          say('Hôm nay là ngày kiểm tra cuối đơn vị. Hãy đọc đoạn mẫu to một lần rồi làm phần luyện tập.'),
        ],
      }),
      objective({ text: 'Viết và đọc đoạn tự giới thiệu 4-5 câu (chào, tên, quốc tịch, nghề nghiệp, vui được gặp) và hỏi/đáp 직업이 뭐예요?, 국적은 ...이에요/예요.' }),
      rule({
        text: 'Mẫu tự giới thiệu: 안녕하세요. → 제 이름은 [tên]이에요/예요. → [Nước] 사람이에요. → [Nghề]이에요/예요. → 만나서 반갑습니다. ' +
          'Dùng lại cụm “N이 뭐예요?” cho 직업이 뭐예요? (nghề nghiệp là gì?), và 국적은 [Nước]이에요/예요 để nói quốc tịch (국적 có patchim nên 국적은; 한국 có patchim nên 한국이에요). ' +
          'Chủ đề đã nêu thì các câu sau thường bỏ chủ ngữ.',
        pattern: '안녕하세요. 제 이름은 [tên]이에요/예요. [Nước] 사람이에요. [Nghề]이에요/예요. 만나서 반갑습니다.',
      }),
      sentence({ text: '자기소개예요', translation: 'Đây là phần tự giới thiệu.', vocabIds: ids('jagisogae') }),
      sentence({ text: '안녕하세요. 제 이름은 민수예요.', translation: 'Xin chào. Tên tôi là Minsu.' }),
      sentence({ text: '저는 한국 사람이에요. 회사원이에요.', translation: 'Tôi là người Hàn Quốc. Là nhân viên công ty.' }),
      sentence({ text: '직업이 뭐예요?', translation: 'Nghề nghiệp của bạn là gì?', vocabIds: ids('jigeop') }),
      sentence({ text: '국적은 한국이에요', translation: 'Quốc tịch là Hàn Quốc.', vocabIds: ids('gukjeok') }),
      dialogue({
        lines: [{ who: 'A', ko: '직업이 뭐예요?', vi: 'Nghề nghiệp của bạn là gì?' }, { who: 'B', ko: '저는 선생님이에요.', vi: 'Tôi là giáo viên.' }],
      }),
      mistake({
        wrong: '국적은 한국예요', right: '국적은 한국이에요',
        text: '한국 kết thúc bằng ㄱ (patchim) nên đuôi là 이에요, không phải 예요. Bỏ 이 là lỗi hay gặp khi nói nhanh.',
      }),
      mistake({
        wrong: '저는 민수예요. 저는 한국 사람이에요. 저는 회사원이에요.', right: '저는 민수예요. 한국 사람이에요. 회사원이에요.',
        text: 'Lặp 저는 ở mọi câu không sai, nhưng nghe nặng nề. Chủ đề đã nêu rồi thì bỏ ở các câu sau cho tự nhiên.',
      }),
      tip({
        variant: 'pattern',
        text: 'Mỗi câu của đoạn giới thiệu là một khuôn đã học: chào, tên (제 이름은), quốc tịch ([nước] 사람이에요), nghề ([nghề]이에요/예요), rồi vui được gặp. ' +
          'Chỉ cần thay phần trong ngoặc bằng thông tin của bạn và chọn đuôi theo patchim, bạn có cả đoạn.',
      }),
      tip({
        variant: 'articulation',
        text: 'Cách đọc: 직업 là [지겁] (nối âm), 국적 là [국쩍] (ㅈ sau ㄱ nghe căng hơn), hãy học như hai từ riêng. Đọc to cả đoạn mẫu một lần, nghe lại bản Nghe để đối chiếu.',
      }),
      tip({
        variant: 'strategy',
        text: 'Hôm nay làm hai việc:\n• Viết đoạn giới thiệu bằng thông tin thật của bạn vào vở, che lại và gõ lại bằng Hangul.\n• Làm lại câu sai sau 10 phút.',
      }),
    ],
    questions: [
      withPassage(choice({
        key: `${intro}-read-an`, prompt: 'Đoạn 자기소개 này: An làm nghề gì?',
        options: [vi('Giáo viên'), vi('Học sinh'), vi('Y tá')], correctIndex: 0, vocabIds: ids('jagisogae', 'seonsaengnim', 'haksaeng', 'ganhosa', 'beteunam', 'saram'),
        explanation: 'Đoạn nói 선생님이에요: An là giáo viên. An là người Việt Nam.',
      }), '안녕하세요. 제 이름은 안이에요. 저는 베트남 사람이에요. 선생님이에요. 만나서 반갑습니다.'),
      choice({
        key: `${intro}-first-sentence`, prompt: 'Trong đoạn 자기소개, câu nào nên nói ĐẦU TIÊN?',
        options: ['반갑습니다', '안녕하세요', '저는 학생이에요'], correctIndex: 1, vocabIds: ids('jagisogae', 'bangapseumnida', 'annyeonghaseyo'),
        explanation: 'Mở đầu bằng lời chào 안녕하세요, rồi mới nói về mình; 반갑습니다 thường ở cuối.',
      }),
      choice({
        key: `${intro}-listen-nationality`, prompt: LISTEN_SENTENCE,
        options: ['국적은 일본이에요', '국적은 한국이에요', '국적은 베트남이에요'], correctIndex: 2, vocabIds: ids('gukjeok', 'beteunam'),
        listen: { speak: '국적은 베트남이에요', fallback: 'Chọn câu có nghĩa “Quốc tịch là Việt Nam.”' },
        explanation: 'Câu nghe là 국적은 베트남이에요 (quốc tịch là Việt Nam). 일본 và 한국 là hai nước khác.',
      }),
      choice({
        key: `${intro}-meaning-job`, prompt: '직업이 뭐예요? có nghĩa là gì?',
        options: [vi('Quốc tịch của bạn là gì?'), vi('Nghề nghiệp của bạn là gì?'), vi('Tên bạn là gì?')], correctIndex: 1, vocabIds: ids('jigeop'),
        explanation: '직업 là nghề nghiệp nên 직업이 뭐예요? hỏi nghề. 국적 là quốc tịch; 이름 là tên.',
      }),
      typed({
        key: `${intro}-translate-job-q`, speechAct: 'question', prompt: `Dịch sang tiếng Hàn ${POLITE}: “Nghề nghiệp của bạn là gì?”`, answers: ['직업이 뭐예요'], mode: 'hangul', vocabIds: ids('jigeop', 'mwo'),
        explanation: '직업 có patchim ㅂ nên 이 xuất hiện trong cụm: 직업이 뭐예요?',
      }),
      typed({
        key: `${intro}-translate-nationality`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Quốc tịch là Hàn Quốc.”`,
        answers: ['국적은 한국이에요', '제 국적은 한국이에요'], mode: 'hangul', vocabIds: ids('gukjeok', 'hanguk'),
        explanation: '국적 + 은 (có patchim), 한국 + 이에요 (có patchim ㄱ).',
      }),
      typed({
        key: `${intro}-write-intro-1`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Tôi là Minsu. Tôi là người Hàn Quốc.”`,
        answers: variants('{저는|제 이름은} 민수예요 {저는|} 한국 사람이에요'), mode: 'hangul',
        vocabIds: ids('hanguk', 'jeo'),
        explanation: '저는 민수예요 (민수 không patchim → 예요), rồi 한국 사람이에요. Câu hai có thể bỏ 저는.',
      }),
      typed({
        key: `${intro}-write-intro-2`, prompt: `Dịch sang tiếng Hàn ${POLITE}: “Xin chào. Tôi là Mai. Tôi là học sinh.”`,
        answers: variants('안녕하세요 {저는|제 이름은} 마이예요 {저는|} 학생이에요'), mode: 'hangul',
        vocabIds: ids('annyeonghaseyo', 'haksaeng'),
        explanation: '안녕하세요, 저는 마이예요 (마이 không patchim), 학생이에요 (có patchim).',
      }),
      choice({
        key: `${intro}-review-help`, prompt: 'Ôn bài 4: chọn câu có nghĩa “Mong được bạn giúp đỡ.”',
        options: ['잘 부탁드립니다', '안녕하세요', '만나서 반갑습니다'], correctIndex: 0, vocabIds: ids('jalbutakdeurimnida', 'annyeonghaseyo', 'mannaseobangapseumnida'),
        explanation: '잘 부탁드립니다 là mong được giúp đỡ. 안녕하세요 là xin chào; 만나서 반갑습니다 là rất vui được gặp.',
      }),
      typed({
        key: `${intro}-review-name-mai`, prompt: `Ôn bài 5: dịch ${POLITE}: “Tên tôi là Mai.”`, answers: ['제 이름은 마이예요'], mode: 'hangul', vocabIds: ids('je', 'ireum'),
        explanation: '제 이름은 마이예요: 마이 không có patchim nên dùng 예요.',
      }),
    ], ...meta({ declaration: 'lessons', item: intro }),
  },
];

/** Explicit unit schedule: D1-D4 of stage TOPIK 1, two main lessons each; D4 closes with the unit checkpoint. */
export const schedule: readonly ScheduleRow[] = [
  { day: 1, mainLessons: [copula, yesNo], sideQuests: [],
    test: { slug: 't1-day1', kind: 'daily', warmUp: false,
      reviewVocabIds: [] } },
  { day: 2, mainLessons: [topic, greetings], sideQuests: [],
    test: { slug: 't1-day2', kind: 'daily', warmUp: false,
      reviewVocabIds: [] } },
  { day: 3, mainLessons: [askName, whichCountry], sideQuests: [],
    test: { slug: 't1-day3', kind: 'daily', warmUp: false,
      reviewVocabIds: [] } },
  { day: 4, mainLessons: [countriesJobs, intro], sideQuests: [],
    test: { slug: 't1-day4', kind: 'unit', warmUp: false,
      reviewVocabIds: [] } },
];
assertSchedule(schedule, 1);

// New directions and answers: no test answer or prompt repeats a practice question of the unit (guide A13 / D20).
const items = [
  // ---------------------------------------------------------------- Day 1 (4 / 3 / 3)
  item({ day: 1, category: 'lesson-a', question: choice({
    key: 't1-day1-a-meaning-police', prompt: 'Ngày 1: 경찰이에요 có nghĩa là gì?',
    options: [vi('Là đầu bếp.'), vi('Là y tá.'), vi('Là cảnh sát.')], correctIndex: 2, vocabIds: ids('gyeongchal'),
    explanation: '경찰 là cảnh sát nên 경찰이에요 là “là cảnh sát”. 요리사 là đầu bếp; 간호사 là y tá.' }) }),
  item({ day: 1, category: 'lesson-a', question: choice({
    key: 't1-day1-a-form-cook', prompt: 'Chọn dạng rút gọn. Ngày 1: chọn dạng đúng của “là đầu bếp”.',
    options: ['요리사이에요', '요리사예요', '요리사에요'], correctIndex: 1, vocabIds: ids('yorisa'),
    explanation: '요리사 kết thúc bằng nguyên âm nên dùng 예요. 요리사이에요 sai vì thêm 이; 요리사에요 là cách viết sai.' }) }),
  item({ day: 1, category: 'lesson-a', question: typed({
    key: 't1-day1-a-type-coffee', prompt: `Ngày 1: dịch ${POLITE}: “Là cà phê.”`, answers: ['커피예요'], mode: 'hangul', vocabIds: ids('keopi'),
    explanation: '커피 (cà phê) không có patchim nên dùng 예요: 커피예요.' }) }),
  item({ day: 1, category: 'lesson-a', question: typed({
    key: 't1-day1-a-listen-water', prompt: `Ngày 1: ${TYPE_SENTENCE}`, answers: ['물이에요'], mode: 'hangul', vocabIds: ids('mul'),
    listen: { speak: '물이에요', fallback: `Gõ bằng Hangul câu có nghĩa “Là nước.” (câu lịch sự, kiểu thân thiện)` },
    explanation: '물 (nước) có patchim ㄹ nên dùng 이에요: 물이에요, đọc nối âm là [무리에요].' }) }),
  item({ day: 1, category: 'lesson-b', question: choice({
    key: 't1-day1-b-yes-reporter', prompt: 'Chọn dạng rút gọn. Ngày 1: A: 기자예요? — Chọn câu trả lời “Vâng, là phóng viên.”',
    options: ['네, 기자예요', '아니요, 기자예요', '네, 기자이에요'], correctIndex: 0, vocabIds: ids('gija'),
    explanation: '네 là đồng ý, và 기자 không có patchim nên dùng 예요. 아니요 mà lặp lại cùng từ là sai.' }) }),
  item({ day: 1, category: 'lesson-b', question: typed({
    key: 't1-day1-b-type-no-soldier', prompt: `Ngày 1: dịch ${POLITE}: “Không, là quân nhân.”`, answers: ['아니요 군인이에요'], mode: 'hangul', vocabIds: ids('gunin', 'aniyo'),
    explanation: '아니요 (không) rồi 군인이에요 (군인 có patchim ㄴ).' }) }),
  item({ day: 1, category: 'lesson-b', question: choice({
    key: 't1-day1-b-listen-bank', prompt: `Ngày 1: ${LISTEN_SENTENCE}`,
    options: ['대학생이에요', '배우예요', '은행원이에요'], correctIndex: 2, vocabIds: ids('eunhaengwon', 'daehaksaeng', 'baeu'),
    listen: { speak: '은행원이에요', fallback: 'Chọn câu có nghĩa “Là nhân viên ngân hàng.”' },
    explanation: 'Câu nghe là 은행원이에요 (là nhân viên ngân hàng). 대학생 là sinh viên đại học; 배우 là diễn viên.' }) }),
  item({ day: 1, category: 'review', question: choice({
    key: 't1-day1-review-thanks', prompt: 'Ôn bài Hangul: 감사합니다 có nghĩa là gì?',
    options: [vi('Xin lỗi'), vi('Cảm ơn'), vi('Tạm biệt')], correctIndex: 1, vocabIds: ids('gamsahamnida', 'joesonghamnida'),
    explanation: '감사합니다 là cảm ơn. 죄송합니다 là xin lỗi.' }) }),
  item({ day: 1, category: 'review', question: typed({
    key: 't1-day1-review-type-book', prompt: `Ôn bài Hangul: dịch ${POLITE}: “Là sách.”`, answers: ['책이에요'], mode: 'hangul', vocabIds: ids('chaek'),
    explanation: '책 (sách) có patchim ㄱ nên dùng 이에요: 책이에요.' }) }),
  item({ day: 1, category: 'review', question: choice({
    key: 't1-day1-review-father', prompt: 'Ôn bài Hangul: từ nào có nghĩa là “bố, cha”?',
    options: ['아버지', '어머니', '아저씨'], correctIndex: 0, vocabIds: ids('abeoji', 'eomeoni', 'ajeossi'),
    explanation: '아버지 (abeoji) là bố. 어머니 là mẹ; 아저씨 là chú, bác.' }) }),
  // ---------------------------------------------------------------- Day 2 (4 / 3 / 3)
  item({ day: 2, category: 'lesson-a', question: choice({
    key: 't1-day2-a-pick-man', prompt: 'Ngày 2: chọn từ “người đàn ông” kèm tiểu từ chủ đề đúng.',
    options: ['남자은', '남자는', '남자예요'], correctIndex: 1, vocabIds: ids('namja'),
    explanation: '남자 không có patchim nên gắn 는: 남자는. 은 dành cho patchim; 예요 là đuôi “là”, không phải tiểu từ chủ đề.' }) }),
  item({ day: 2, category: 'lesson-a', question: choice({
    key: 't1-day2-a-meaning-doctor', prompt: 'Ngày 2: 저는 의사예요 có nghĩa là gì?',
    options: [vi('Tôi là y tá.'), vi('Bạn tôi là bác sĩ.'), vi('Tôi là bác sĩ.')], correctIndex: 2, vocabIds: ids('jeo', 'uisa'),
    explanation: '저는 là “tôi thì” và 의사예요 là “là bác sĩ”. 친구는 mới là bạn.' }) }),
  item({ day: 2, category: 'lesson-a', question: typed({
    key: 't1-day2-a-type-singer', prompt: `Ngày 2: dịch ${POLITE}, có chủ đề “tôi” (저 + tiểu từ): “Tôi là ca sĩ.”`,
    answers: ['저는 가수예요'], mode: 'hangul', vocabIds: ids('jeo', 'gasu'),
    explanation: '저 + 는, 가수 + 예요: 저는 가수예요.' }) }),
  item({ day: 2, category: 'lesson-a', question: typed({
    key: 't1-day2-a-type-woman-police', prompt: `Ngày 2: dịch ${POLITE}: “Người phụ nữ là cảnh sát.”`,
    answers: ['여자는 경찰이에요'], mode: 'hangul', vocabIds: ids('yeoja', 'gyeongchal'),
    explanation: '여자 + 는, 경찰 + 이에요: 여자는 경찰이에요.' }) }),
  item({ day: 2, category: 'lesson-b', question: choice({
    key: 't1-day2-b-when-first', prompt: 'Ngày 2: 처음 뵙겠습니다 dùng khi nào?',
    options: [vi('Khi gặp lần đầu'), vi('Khi chia tay'), vi('Khi xin lỗi')], correctIndex: 0, vocabIds: ids('cheoeumboepgetseumnida'),
    explanation: '처음 뵙겠습니다 là “lần đầu tôi được gặp bạn”, dùng khi mới gặp. Chia tay dùng 안녕히 가세요/계세요.' }) }),
  item({ day: 2, category: 'lesson-b', question: typed({
    key: 't1-day2-b-type-reply', prompt: 'Ngày 2: A: 안녕하세요? 처음 뵙겠습니다. — Gõ câu đáp của B: “Vâng, xin chào. Rất vui được gặp bạn.”',
    answers: variants('네 안녕하세요 {만나서 |}반갑습니다'), mode: 'hangul', vocabIds: ids('ne', 'annyeonghaseyo', 'mannaseobangapseumnida'),
    explanation: 'B đáp 네, 안녕하세요, rồi 만나서 반갑습니다.' }) }),
  item({ day: 2, category: 'lesson-b', question: choice({
    key: 't1-day2-b-listen-teacher', prompt: `Ngày 2: ${LISTEN_SENTENCE}`,
    options: ['저는 회사원이에요', '우리는 선생님이에요', '저는 선생님이에요'], correctIndex: 2, vocabIds: ids('jeo', 'uri', 'seonsaengnim', 'hoesawon'),
    listen: { speak: '저는 선생님이에요', fallback: 'Chọn câu có nghĩa “Tôi là giáo viên.”' },
    explanation: 'Câu nghe là 저는 선생님이에요 (tôi là giáo viên). 우리는 là chúng tôi; 회사원 là nhân viên công ty.' }) }),
  item({ day: 2, category: 'review', question: choice({
    key: 't1-day2-review-form-reporter', prompt: 'Chọn dạng rút gọn. Ôn ngày 1: chọn dạng đúng của “là phóng viên”.',
    options: ['기자이에요', '기자예요', '기자에요'], correctIndex: 1, vocabIds: ids('gija'),
    explanation: '기자 không có patchim nên dùng 예요: 기자예요.' }) }),
  item({ day: 2, category: 'review', question: typed({
    key: 't1-day2-review-type-bank-q', speechAct: 'question', prompt: `Ôn ngày 1: dịch ${POLITE}: “Là nhân viên ngân hàng à?”`, answers: ['은행원이에요'], mode: 'hangul', vocabIds: ids('eunhaengwon'),
    explanation: '은행원 có patchim ㄴ nên dùng 이에요: 은행원이에요?' }) }),
  item({ day: 2, category: 'review', question: choice({
    key: 't1-day2-review-who-says-go', prompt: 'Ôn bài Hangul: ai nói 안녕히 가세요?',
    options: [vi('Người ở lại'), vi('Người ra đi'), vi('Cả hai người')], correctIndex: 0, vocabIds: ids('annyeonghigaseyo'),
    explanation: 'Người ở lại nói 안녕히 가세요, chúc người đi. Người đi nói 안녕히 계세요.' }) }),
  // ---------------------------------------------------------------- Day 3 (4 / 3 / 3)
  item({ day: 3, category: 'lesson-a', question: choice({
    key: 't1-day3-a-form-rin', prompt: 'Ngày 3: chọn câu đúng, nghĩa là “Tên tôi là Rin.”',
    options: ['제 이름은 린예요', '제 이름은 린이에요', '제 이름은 린이예요'], correctIndex: 1, vocabIds: ids('je', 'ireum'),
    explanation: '린 kết thúc bằng ㄴ (patchim) nên dùng 이에요. 린예요 thiếu 이; 린이예요 là dạng ghép sai.' }) }),
  item({ day: 3, category: 'lesson-a', question: choice({
    key: 't1-day3-a-meaning-surname', prompt: 'Ngày 3: 제 성은 김이에요 có nghĩa là gì?',
    options: [vi('Tên tôi là Kim.'), vi('Họ của tôi là Kim.'), vi('Quốc tịch của tôi là Kim.')], correctIndex: 1, vocabIds: ids('je', 'seong'),
    explanation: '성 là họ nên 제 성은 김이에요 là “họ của tôi là Kim”. 이름 mới là tên.' }) }),
  item({ day: 3, category: 'lesson-a', question: typed({
    key: 't1-day3-a-type-jieun', prompt: `Ngày 3: dịch ${POLITE}: “Tên tôi là Jieun.”`, answers: ['제 이름은 지은이에요'], mode: 'hangul', vocabIds: ids('je', 'ireum'),
    explanation: '제 이름은 + 지은이에요 (지은 có patchim ㄴ nên dùng 이에요).' }) }),
  item({ day: 3, category: 'lesson-a', question: typed({
    key: 't1-day3-a-type-mr-sujin', prompt: `Ngày 3: dịch ${POLITE}: “Chị Sujin là giáo viên.”`, answers: ['수진 씨는 선생님이에요'], mode: 'hangul',
    vocabIds: ids('ssi', 'seonsaengnim'),
    explanation: '수진 씨 + 는, 선생님 + 이에요: 수진 씨는 선생님이에요.' }) }),
  item({ day: 3, category: 'lesson-b', question: choice({
    key: 't1-day3-b-order-mai', prompt: 'Ngày 3: chọn câu đúng, nghĩa là “Chị Mai là người Việt Nam.”',
    options: ['마이 씨는 사람 베트남이에요', '마이 씨는 베트남 사람이에요', '마이 씨는 베트남 사람예요'], correctIndex: 1, vocabIds: ids('ssi', 'beteunam'),
    explanation: 'Tên nước đứng trước 사람, và 사람 có patchim nên dùng 이에요.' }) }),
  item({ day: 3, category: 'lesson-b', question: typed({
    key: 't1-day3-b-type-china', prompt: `Ngày 3: dịch ${POLITE}, có chủ đề “tôi”: “Tôi là người Trung Quốc.”`, answers: ['저는 중국 사람이에요'], mode: 'hangul',
    vocabIds: ids('jungguk', 'jeo'),
    explanation: '저는 + 중국 사람이에요: nước trước 사람, và có đủ chủ đề 저는.' }) }),
  item({ day: 3, category: 'lesson-b', question: choice({
    key: 't1-day3-b-listen-minsu-korea', prompt: `Ngày 3: ${LISTEN_SENTENCE}`,
    options: ['민수 씨는 일본 사람이에요', '민수 씨는 중국 사람이에요', '민수 씨는 한국 사람이에요'], correctIndex: 2, vocabIds: ids('ssi', 'hanguk', 'ilbon', 'jungguk'),
    listen: { speak: '민수 씨는 한국 사람이에요', fallback: 'Chọn câu có nghĩa “Anh Minsu là người Hàn Quốc.”' },
    explanation: 'Câu nghe là 민수 씨는 한국 사람이에요. 일본 và 중국 là hai nước khác.' }) }),
  item({ day: 3, category: 'review', question: choice({
    key: 't1-day3-review-we-college', prompt: 'Ôn ngày 2: chọn câu đúng, nghĩa là “Chúng tôi là sinh viên đại học.”',
    options: ['우리는 대학생이에요', '우리은 대학생이에요', '우리는 대학생예요'], correctIndex: 0, vocabIds: ids('uri', 'daehaksaeng'),
    explanation: '우리 không có patchim nên dùng 는, và 대학생 có patchim ㅇ nên dùng 이에요.' }) }),
  item({ day: 3, category: 'review', question: typed({
    key: 't1-day3-review-no-cook', prompt: `Ôn ngày 1: dịch ${POLITE}: “Không, là đầu bếp.”`, answers: ['아니요 요리사예요'], mode: 'hangul', vocabIds: ids('aniyo', 'yorisa'),
    explanation: '아니요 (không) rồi 요리사예요 (không patchim nên dùng 예요).' }) }),
  item({ day: 3, category: 'review', question: choice({
    key: 't1-day3-review-not-job', prompt: 'Ôn ngày 1-2: từ nào KHÔNG phải là nghề nghiệp?',
    options: ['주부', '군인', '남자'], correctIndex: 2, vocabIds: ids('jubu', 'gunin', 'namja'),
    explanation: '남자 là đàn ông, không phải nghề nghiệp. 주부 là nội trợ; 군인 là quân nhân.' }) }),
  // ---------------------------------------------------------------- Day 4 checkpoint (4 + 4 + 12)
  item({ day: 4, category: 'lesson-a', passage: '저는 린이에요. 태국 사람이에요. 은행원이에요.', question: choice({
    key: 't1-day4-a-read-rin', prompt: 'Ngày 4: Rin là người nước nào?',
    options: [vi('Thái Lan'), vi('Trung Quốc'), vi('Việt Nam')], correctIndex: 0, vocabIds: ids('taeguk', 'jungguk', 'beteunam'),
    explanation: 'Đoạn nói 태국 사람이에요: Rin là người Thái Lan. 은행원 là nhân viên ngân hàng.' }) }),
  item({ day: 4, category: 'lesson-a', question: choice({
    key: 't1-day4-a-country-australia', prompt: 'Ngày 4: 호주는 어느 나라예요?',
    options: [vi('Mỹ'), vi('Anh'), vi('Úc')], correctIndex: 2, vocabIds: ids('hoju', 'nara', 'eoneu', 'miguk', 'yeongguk'),
    explanation: '호주 (hoju) là Úc. 미국 là Mỹ; 영국 là Anh.' }) }),
  item({ day: 4, category: 'lesson-a', question: typed({
    key: 't1-day4-a-type-australian', prompt: `Ngày 4: dịch ${POLITE}, có chủ đề “tôi”: “Tôi là người Úc.”`, answers: ['저는 호주 사람이에요'], mode: 'hangul',
    vocabIds: ids('hoju', 'jeo'),
    explanation: '저는 + 호주 사람이에요: nước trước 사람, và 사람 có patchim nên dùng 이에요.' }) }),
  item({ day: 4, category: 'lesson-a', question: typed({
    key: 't1-day4-a-listen-english', prompt: `Ngày 4: ${TYPE_SENTENCE}`, answers: ['저는 영국 사람이에요'], mode: 'hangul', vocabIds: ids('yeongguk', 'jeo'),
    listen: { speak: '저는 영국 사람이에요', fallback: `Gõ bằng Hangul câu có nghĩa “Tôi là người Anh.” (câu lịch sự, kiểu thân thiện) Có nêu chủ đề “tôi” ở đầu câu; giữ đủ tiểu từ.` },
    explanation: '저는 영국 사람이에요: 저 + 는, rồi nước + 사람이에요.' }) }),
  item({ day: 4, category: 'lesson-b', passage: '안녕하세요. 저는 지은이에요. 여자예요. 한국 사람이에요. 간호사예요.', question: choice({
    key: 't1-day4-b-read-jieun', prompt: 'Ngày 4: Jieun làm nghề gì?',
    options: [vi('Bác sĩ'), vi('Y tá'), vi('Giáo viên')], correctIndex: 1, vocabIds: ids('ganhosa', 'uisa', 'seonsaengnim', 'yeoja'),
    explanation: 'Đoạn nói 간호사예요: Jieun là y tá. Cô là người Hàn Quốc.' }) }),
  item({ day: 4, category: 'lesson-b', question: choice({
    key: 't1-day4-b-form-nationality', prompt: 'Ngày 4: chọn câu đúng, nghĩa là “Quốc tịch là Nhật Bản.”',
    options: ['국적은 일본예요', '국적은 일본이에요', '국적는 일본이에요'], correctIndex: 1, vocabIds: ids('gukjeok', 'ilbon'),
    explanation: '국적 có patchim nên dùng 은; 일본 có patchim ㄴ nên dùng 이에요. 국적는 và 일본예요 đều sai dạng.' }) }),
  item({ day: 4, category: 'lesson-b', question: typed({
    key: 't1-day4-b-type-job-teacher', prompt: `Ngày 4: dịch ${POLITE}: “Nghề nghiệp là giáo viên.”`, answers: ['직업은 선생님이에요'], mode: 'hangul',
    vocabIds: ids('jigeop', 'seonsaengnim'),
    explanation: '직업 + 은 (có patchim ㅂ), 선생님 + 이에요: 직업은 선생님이에요.' }) }),
  item({ day: 4, category: 'lesson-b', question: typed({
    key: 't1-day4-b-type-intro-sujin', prompt: `Ngày 4: dịch ${POLITE}: “Xin chào. Tôi là Sujin. Tôi là người Nhật Bản.”`,
    answers: variants('안녕하세요 {저는|제 이름은} 수진이에요 {저는|} 일본 사람이에요'), mode: 'hangul',
    vocabIds: ids('annyeonghaseyo', 'ilbon'),
    explanation: '안녕하세요, 저는 수진이에요 (수진 có patchim ㄴ), rồi 일본 사람이에요.' }) }),
  // review: day 1 (3)
  item({ day: 4, category: 'review', question: choice({
    key: 't1-day4-review-d1-which-i', prompt: 'Ôn ngày 1: từ nào dùng 이에요 (có patchim)?',
    options: ['기자', '주부', '회사원'], correctIndex: 2, vocabIds: ids('gija', 'jubu', 'hoesawon'),
    explanation: '회사원 kết thúc bằng ㄴ (patchim) nên dùng 이에요. 기자 và 주부 không có patchim nên dùng 예요.' }) }),
  item({ day: 4, category: 'review', question: typed({
    key: 't1-day4-review-d1-yes-cook', prompt: `Ôn ngày 1: dịch ${POLITE}: “Vâng, là đầu bếp.”`, answers: ['네 요리사예요'], mode: 'hangul', vocabIds: ids('ne', 'yorisa'),
    explanation: '네 (vâng) rồi 요리사예요 (không patchim nên dùng 예요).' }) }),
  item({ day: 4, category: 'review', question: choice({
    key: 't1-day4-review-d1-meaning-actor', prompt: 'Ôn ngày 1: 배우 có nghĩa là gì?',
    options: [vi('Diễn viên'), vi('Ca sĩ'), vi('Đầu bếp')], correctIndex: 0, vocabIds: ids('baeu', 'gasu', 'yorisa'),
    explanation: '배우 là diễn viên. 가수 là ca sĩ; 요리사 là đầu bếp.' }) }),
  // review: day 2 (3)
  item({ day: 4, category: 'review', question: choice({
    key: 't1-day4-review-d2-listen-all', prompt: `Ôn ngày 2: ${LISTEN_SENTENCE}`,
    options: ['여러분은 선생님이에요', '우리는 학생이에요', '여러분은 학생이에요'], correctIndex: 2, vocabIds: ids('yeoreobun', 'uri', 'seonsaengnim'),
    listen: { speak: '여러분은 학생이에요', fallback: 'Chọn câu có nghĩa “Các bạn là học sinh.”' },
    explanation: 'Câu nghe là 여러분은 학생이에요 (các bạn là học sinh). 우리 là chúng tôi.' }) }),
  item({ day: 4, category: 'review', question: typed({
    key: 't1-day4-review-d2-type-woman-cook', prompt: `Ôn ngày 2: dịch ${POLITE}: “Người phụ nữ là đầu bếp.”`, answers: ['여자는 요리사예요'], mode: 'hangul', vocabIds: ids('yeoja', 'yorisa'),
    explanation: '여자 + 는, 요리사 + 예요: 여자는 요리사예요.' }) }),
  item({ day: 4, category: 'review', question: choice({
    key: 't1-day4-review-d2-which-greeting', prompt: 'Ôn ngày 2: trong ba câu 반갑습니다 / 처음 뵙겠습니다 / 잘 부탁드립니다, câu nào thể hiện rõ nghĩa “đây là lần đầu gặp”?',
    options: [vi('Câu thứ nhất'), vi('Câu thứ hai'), vi('Câu thứ ba')], correctIndex: 1, vocabIds: ids('bangapseumnida', 'cheoeumboepgetseumnida', 'jalbutakdeurimnida'),
    explanation: 'Câu thứ hai, 처음 뵙겠습니다, là lời chào lần đầu gặp. 반갑습니다 là rất vui được gặp; 잘 부탁드립니다 là mong được giúp đỡ.' }) }),
  // review: day 3 (3)
  item({ day: 4, category: 'review', question: typed({
    key: 't1-day4-review-d3-type-name-rin', prompt: `Ôn ngày 3: dịch ${POLITE}: “Tên tôi là Rin.”`, answers: ['제 이름은 린이에요'], mode: 'hangul', vocabIds: ids('je', 'ireum'),
    explanation: '제 이름은 + 린이에요 (린 có patchim ㄴ).' }) }),
  item({ day: 4, category: 'review', question: typed({
    key: 't1-day4-review-d3-type-mai-vn', prompt: `Ôn ngày 3: dịch ${POLITE}: “Chị Mai là người Việt Nam.”`, answers: ['마이 씨는 베트남 사람이에요'], mode: 'hangul',
    vocabIds: ids('ssi', 'beteunam', 'saram'),
    explanation: '마이 씨 + 는, 베트남 사람이에요: nước trước 사람.' }) }),
  item({ day: 4, category: 'review', question: choice({
    key: 't1-day4-review-d3-surname', prompt: 'Ôn ngày 3: 성 có nghĩa là gì?',
    options: [vi('Tên'), vi('Quốc tịch'), vi('Họ')], correctIndex: 2, vocabIds: ids('seong'),
    explanation: '성 là họ (제 성은 김이에요). 이름 là tên; 국적 là quốc tịch.' }) }),
  // review: Hangul stage (3)
  item({ day: 4, category: 'review', question: choice({
    key: 't1-day4-review-h-yes', prompt: 'Ôn bài Hangul: 네 có nghĩa là gì?',
    options: [vi('Không'), vi('Vâng, dạ'), vi('Cảm ơn')], correctIndex: 1, vocabIds: ids('ne', 'aniyo', 'gamsahamnida'),
    explanation: '네 là vâng, dạ. 아니요 là không; 감사합니다 là cảm ơn.' }) }),
  item({ day: 4, category: 'review', question: typed({
    key: 't1-day4-review-h-type-house', prompt: `Ôn bài Hangul: dịch ${POLITE}: “Là nhà.”`, answers: ['집이에요'], mode: 'hangul', vocabIds: ids('jip'),
    explanation: '집 (nhà) có patchim ㅂ nên dùng 이에요: 집이에요, đọc nối âm là [지비에요].' }) }),
  item({ day: 4, category: 'review', question: choice({
    key: 't1-day4-review-h-sound', prompt: 'Ôn H5: 집이에요 đọc là gì?',
    options: ['[집이에요]', '[지비에요]', '[지이에요]'], correctIndex: 1, vocabIds: ids('jip'),
    explanation: 'ㅂ của 집 trượt sang khối 이 nên đọc là [지비에요]; [집이에요] đọc từng khối riêng và [지이에요] bỏ mất ㅂ.' }) }),
];

const lessonMeta: Readonly<Record<string, { icon: string; reason: LocalizedText }>> = {
  [copula]: { icon: '이에요', reason: vi('Đây là cấu trúc câu đầu tiên của tiếng Hàn: biết chọn 이에요 hay 예요 theo patchim là nói được “A là B”.') },
  [yesNo]: { icon: '네요', reason: vi('Hỏi và đáp có hay không là phần lớn hội thoại đầu tiên; bạn chỉ cần lên giọng và chọn 네 hoặc 아니요.') },
  [topic]: { icon: '저는', reason: vi('Tiểu từ chủ đề 은/는 có mặt trong gần như mọi câu giới thiệu; bạn học cách chọn dạng theo patchim.') },
  [greetings]: { icon: '반갑', reason: vi('Bốn câu chào lần đầu gặp là cụm cố định, dùng ngay trong mọi lần gặp người mới.') },
  [askName]: { icon: '이름', reason: vi('Hỏi và nói tên là việc đầu tiên khi quen ai đó; bạn học cụm hỏi tên và cách gọi người khác bằng 씨.') },
  [whichCountry]: { icon: '나라', reason: vi('Hỏi quốc tịch là câu thứ hai khi làm quen; thứ tự “nước + người” khác tiếng Việt nên cần luyện.') },
  [countriesJobs]: { icon: '사람', reason: vi('Ghép quốc tịch với nghề nghiệp và đọc đoạn ngắn là bước đầu của đọc hiểu.') },
  [intro]: { icon: '소개', reason: vi('Ghép mọi thứ thành một đoạn tự giới thiệu ngắn để dùng thật và để kiểm tra cuối đơn vị.') },
};

export const { lessons, assessments, tests, quests, days } = finishUnit({
  unitId: UNIT, stageId: STAGE, meta, rawLessons, schedule, items, lessonMeta,
  // In the topic lesson the particle itself is the objective, so a dropped particle stays wrong there (guide D30).
  particleLessons: [topic],
  checkpointTitles: { vi: 'Checkpoint T1: Chào hỏi & giới thiệu bản thân', en: 'T1 checkpoint: greetings and self-introduction' },
});

export default { unit, lessons, quests, assessments, days, tests } satisfies UnitContent;
