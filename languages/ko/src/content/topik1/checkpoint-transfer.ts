import type { Question, Test } from '@solo/content-schema';
import { resolveText } from '@solo/core';
import { questionKit, vi } from './kit.ts';
import { sentenceVocabulary } from './lesson-template.ts';

type Item = readonly [
  replacedSlot: number, source: string, prompt: string, correct: string,
  distractors: readonly [string, string], explanation: string,
];
type Checkpoint = readonly [unit: number, day: number, nghe: Item, fallback: string, doc: Item];

const transferItems: readonly Checkpoint[] = [
  [4, 16,
    [39, '물은 두 병이에요. 주스는 한 병이에요.', 'Trong lời nghe, có bao nhiêu chai nước?', '두 병', ['한 병', '세 병'], 'Hai chai nước, một chai nước trái cây.'],
    'Có hai chai nước và một chai nước trái cây.',
    [40, '물 두 병. 주스 한 병. 콜라 네 병.', 'Trên phiếu đồ uống, món nào có ít chai nhất?', '주스', ['물', '콜라'], 'Nước trái cây có một chai, ít hơn hai chai nước và bốn chai cola.']],
  [6, 24,
    [31, '가방은 의자 위에 있어요. 책은 가방 안에 있어요.', 'Sách ở đâu?', '가방 안', ['의자 위', '가방 옆'], 'Ghế là nơi đặt túi. Sách được đặt trong túi.'],
    'Túi ở trên ghế. Sách ở trong túi.',
    [44, '교실 문 앞에 의자가 있어요. 시계는 문 옆에 있어요. 교실 안에 학생이 있어요.', 'Vật nào ở cạnh cửa lớp?', '시계', ['의자', '가방'], 'Ghế ở trước cửa. Đồng hồ ở bên cạnh cửa.']],
  [8, 32,
    [39, '저는 오늘 편지를 써요. 내일 학교에서 친구를 만나요.', 'Ngày mai người nói làm gì?', '친구를 만나요', ['편지를 써요', '학교에서 운동해요'], 'Viết thư là việc hôm nay, gặp bạn là việc ngày mai.'],
    'Tôi viết thư hôm nay. Ngày mai tôi gặp bạn ở trường.',
    [44, '수진 씨는 오늘 집에서 책을 읽어요. 민수 씨는 학교에서 공부해요. 내일 두 사람은 도서관에 가요.', 'Ngày mai hai người cùng tới đâu?', '도서관', ['학교', '집'], 'Câu cuối nói lịch chung ngày mai.']],
  [10, 40,
    [40, '저는 아침에 우유를 마셔요. 점심에 물을 마셔요.', 'Thức uống được nhắc đến cho bữa trưa là gì?', '물', ['우유', '주스'], 'Sữa đi với buổi sáng, nước đi với buổi trưa.'],
    'Tôi uống sữa buổi sáng. Buổi trưa tôi uống nước.',
    [43, '지은 씨는 월요일에 아침 여덟 시부터 아홉 시까지 운동해요. 화요일 저녁에 집에서 한국어를 공부해요.', 'Jieun làm gì tối thứ Ba?', '한국어를 공부해요', ['운동해요', '학교에 가요'], 'Đoạn ghi tối thứ Ba học tiếng Hàn ở nhà.']],
  [12, 48,
    [32, '어제 저녁에 친구가 우리 집에 왔어요. 둘이 저녁을 먹었어요. 오늘은 식당에서 먹어요.', 'Tối qua người nói ăn với ai?', '친구', ['가족', '선생님'], 'Hôm qua ăn với bạn. Hôm nay người nói ăn ở nhà hàng.'],
    'Tối qua bạn đến nhà và cùng ăn tối. Hôm nay người nói ăn ở nhà hàng.',
    [48, '어제 지은 씨는 공원 약속을 취소했어요. 오후에 집에서 책을 읽었어요.', 'Việc gì đã bị hủy?', '공원 약속', ['학교 수업', '도서관 약속'], '취소했어요 gắn với cuộc hẹn ở công viên.']],
  [18, 72,
    [37, '오늘은 피곤해서 집에서 쉬어요. 내일 친구하고 공원에 갈 거예요.', 'Kế hoạch ngày mai là gì?', 'Đi công viên với bạn', ['Nghỉ ở nhà vì mệt', 'Gặp bạn ở trường'], 'Lý do mệt thuộc hôm nay. Kế hoạch ngày mai nêu công viên và bạn.'],
    'Hôm nay tôi mệt nên nghỉ ở nhà. Ngày mai tôi định đi công viên với bạn.',
    [42, '민수 씨는 버스로 학교에 가요. 오늘은 늦어서 택시를 타요. 수진 씨는 오늘 버스를 타요.', 'Ai đổi sang đi taxi hôm nay?', '민수 씨', ['수진 씨', 'Hai người cùng đổi'], 'Minsu thường đi xe buýt và hôm nay đi taxi. Sujin đi xe buýt như thường.']],
  [21, 81,
    [42, '할머니께 편지를 보낼 거예요. 동생에게 사진을 보낼 거예요.', 'Người nói sẽ gửi gì cho em?', '사진', ['편지', '공책'], 'Thư gửi bà; ảnh gửi em.'],
    'Tôi sẽ gửi thư cho bà. Tôi sẽ gửi ảnh cho em.',
    [46, '지은 씨는 수진 씨에게 책을 보냈어요. 수진 씨는 민수 씨에게 책을 보낼 거예요.', 'Chọn cách mô tả đúng vai trò của Sujin.', 'Đã nhận sách rồi sẽ gửi tiếp', ['Đã gửi sách cho Jieun', 'Đã nhận sách từ Minsu'], 'Sujin nhận sách từ Jieun rồi dự định gửi nó cho Minsu.']],
  [22, 85,
    [39, '오늘 오후에 병원에 가요. 내일 오전에 시간이 있어요. 학교 앞에서 만날까요?', 'Lịch nào phù hợp với lời người nói?', 'Sáng mai, trước trường', ['Chiều nay, trước trường', 'Sáng mai, ở bệnh viện'], 'Người nói bận chiều nay và đề xuất gặp trước trường vào sáng mai.'],
    'Chiều nay tôi đi bệnh viện. Sáng mai tôi rảnh. Gặp trước trường nhé?',
    [48, '한국어 모임 안내: 화요일 저녁에 도서관에서 만나요. 다음 주 수요일 저녁에 도서관에서 만나요.', 'Buổi tuần sau diễn ra khi nào và ở đâu?', 'Thứ Tư, ở thư viện', ['Thứ Ba, ở thư viện', 'Thứ Tư, ở trường'], 'Tuần sau đổi sang thứ Tư. Địa điểm vẫn là thư viện.']],
];

const kit = questionKit('languages/ko/src/content/topik1/checkpoint-transfer.ts', '2026-12-11T00:00:00.000Z');

export function addCheckpointTransfer(tests: readonly Test[], assessments: readonly Question[]) {
  const byTest = new Map(transferItems.map(row => [`ko:test:t${row[0]}-day${row[1]}`, row]));
  const bank = new Map(assessments.map(q => [q.id, q]));
  const added: Question[] = [];
  const updatedTests = tests.map(test => {
    const row = byTest.get(test.id);
    if (!row) return test;
    const [unit, day, listening, fallback, reading] = row;
    const questionIds = [...test.questionIds];
    for (const [item, useAudio] of [[listening, true], [reading, false]] as const) {
      const [slot, source, prompt, answer, distractors, explanation] = item;
      const index = questionIds.indexOf(`ko:assessment:t${unit}-day${day}-assessment-${slot}`);
      const previous = bank.get(questionIds[index]!);
      if (previous?.kind !== 'typed' || previous.stimulus || previous.passage) throw new Error(`Expected checkpoint writing slot ${unit}/${slot}`);
      const key = `t${unit}-day${day}-transfer-${useAudio ? 'listen' : 'read'}`;
      const correctIndex = (unit + (useAudio ? 1 : 2)) % 3;
      const options = [...distractors];
      options.splice(correctIndex, 0, answer);
      const reviewLabel = resolveText(previous.prompt, 'vi').match(/^Ôn (?:ngày ?\d+|T\d+(?:–T\d+)?)/u)?.[0];
      const labeledPrompt = reviewLabel ? `${reviewLabel}: ${prompt}` : prompt;
      const question = kit.choice({
        key, prompt: labeledPrompt, options: options.map(text => /\p{Script=Latin}/u.test(text) ? vi(text) : text), correctIndex, explanation,
        vocabIds: sentenceVocabulary([source, ...options].join(' '), unit),
        ...(useAudio ? { listen: { speak: source, fallback: `Đọc thay nghe: ${fallback} ${prompt}` } } : {}),
      });
      const id = `ko:assessment:${key}`;
      const entry: Question = {
        ...question, ...kit.meta({ declaration: 'transferItems', item: key }), id,
        ...(previous.category ? { category: previous.category } : {}),
        ...(previous.group ? { group: previous.group } : {}),
        ...(useAudio ? {} : { passage: source }),
      };
      added.push(entry);
      bank.set(id, entry);
      questionIds[index] = id;
    }
    const seen = new Set(questionIds.flatMap(id => bank.get(id)?.vocabIds ?? []));
    return { ...test, questionIds, reviewVocabIds: test.reviewVocabIds?.filter(id => seen.has(id)) ?? [] };
  });
  if (added.length !== transferItems.length * 2) throw new Error('Missing Grade 1 checkpoint for a transfer pair');
  return { tests: updatedTests, assessments: [...assessments, ...added] };
}
