import type { Question, Test } from '@solo/content-schema';
import { questionKit, vi } from '../topik1/kit.ts';
import { firstListening, middleReading } from './full-topik2-core.ts';
import { listening, reading } from './full-topik2-items.ts';

const kit = questionKit('languages/ko/src/content/topik-exams/full-topik2.ts', '2026-12-20T00:00:00.000Z');

function expanded(scenes: typeof listening, audio: boolean, group = audio ? 'l' : 'r', start = 31): Question[] {
  return scenes.flatMap(({ source, items }) => items.map(item => ({ source, item })))
    .map(({ source, item: [prompt, right, a, b, c, explanation] }, i) => {
      const key = `topik2-pbt-${group}${i + start}`;
      const options = [a, b, c];
      const correctIndex = [2, 0, 3, 1, 1, 3, 0, 2][i % 8]!;
      options.splice(correctIndex, 0, right);
      return {
        ...kit.choice({ key, prompt, options, correctIndex, explanation, vocabIds: [],
          ...(audio ? { listen: { speak: source, fallback: 'Cần phát được âm thanh tiếng Hàn để làm câu này.' } } : {}) }),
        ...kit.meta({ declaration: 'fullTopik2Questions', item: key }),
        id: `ko:assessment:${key}`,
        ...(audio ? {} : { passage: source }),
      };
    });
}

const writingSources = [
  {
    number: 51,
    passage: '제목: 도서관 견학 시간 변경 알림\n안녕하세요. 다음 주에 예정된 도서관 견학 시간을 알려 드립니다. 오전에는 정전 점검이 있어서 견학을 진행하기 어렵습니다. 따라서 견학 시간을 오후 두 시로 (㉠)\n이미 신청하신 분 중 변경된 시간에 참여하기 어려운 분은 금요일까지 (㉡)\n감사합니다.',
    prompt: '㉠과 ㉡에 들어갈 말을 각각 한 문장으로 쓰십시오.',
    model: '㉠ 변경하고자 합니다.\n㉡ 담당자에게 연락해 주시기 바랍니다.',
    rubric: 'Mỗi chỗ tối đa 5 điểm. ㉠ cần thông báo đổi giờ, dùng đuôi trang trọng. ㉡ cần đề nghị liên hệ hoặc báo việc không thể tham gia. Trừ điểm nếu câu sai chức năng, lặp dữ kiện thừa hoặc dùng văn nói.',
  },
  {
    number: 52,
    passage: '사람은 익숙한 길을 걸을 때 주변 풍경을 자세히 보지 않는 경우가 많다. 이미 아는 곳이라고 생각하면 새로운 정보에 (㉠)\n반면, 같은 길이라도 평소와 다른 방향으로 걸으면 전에 보지 못했던 것을 발견할 수 있다. 이렇게 작은 변화를 주는 것만으로도 주변을 새롭게 (㉡)',
    prompt: '㉠과 ㉡에 들어갈 말을 각각 한 문장으로 쓰십시오.',
    model: '㉠ 주의를 기울이지 않기 때문이다.\n㉡ 볼 수 있다.',
    rubric: 'Mỗi chỗ tối đa 5 điểm. ㉠ phải nêu lý do ít quan sát, khớp với “새로운 정보에”. ㉡ phải chỉ ra khả năng nhìn lại môi trường theo cách mới. Giữ văn phong giải thích -다.',
  },
  {
    number: 53,
    passage: '시립 도서관 전자책 대출 변화\n2021년 12만 건 → 2025년 30만 건\n2025년 연령별 대출 비중: 20~39세 45%, 40~59세 35%, 그 외 20%\n변화 요인: 휴대전화 대출 절차 간소화, 야간 이용 확대\n과제: 고령층을 위한 이용 안내 강화',
    prompt: '위 자료를 바탕으로 전자책 대출 변화에 대해 200~300자로 쓰십시오. 개인적인 견해를 쓰지 마십시오.',
    model: '시립 도서관의 전자책 대출 건수는 2021년 12만 건에서 2025년 30만 건으로 늘었다. 2025년에는 20~39세의 대출 비중이 45%로 가장 높았고, 40~59세가 35%, 나머지 연령층이 20%를 차지했다. 이러한 변화에는 휴대전화 대출 절차가 간소해지고 야간 이용이 확대된 것이 영향을 미쳤다. 앞으로는 디지털 서비스에 익숙하지 않은 고령층도 전자책을 쉽게 이용할 수 있도록 대출 방법에 대한 안내를 강화할 필요가 있다.',
    rubric: 'Nội dung 7 điểm, tổ chức 7 điểm, ngôn ngữ 16 điểm. Nêu năm và đơn vị, so sánh tỷ lệ, trình bày hai yếu tố và việc cần làm. Không suy ra số người từ số lượt mượn hoặc thêm ý kiến ngoài dữ liệu.',
  },
  {
    number: 54,
    passage: '공공기관에서 인공지능을 활용한 자동 안내가 늘어나고 있다. 한편으로는 더 빠른 서비스를 기대할 수 있지만, 다른 한편으로는 모두가 같은 수준으로 서비스를 이용할 수 있는지에 대한 우려도 있다.\n• 자동 안내를 도입하면 어떤 점이 좋은가?\n• 자동 안내에 의존할 때 어떤 문제가 생길 수 있는가?\n• 공공기관은 문제를 줄이기 위해 무엇을 해야 하는가?',
    prompt: '제시된 세 가지 내용을 포함하여 자신의 생각을 600~700자로 쓰십시오.',
    model: '공공기관에서 인공지능을 이용하면 단순한 문의에 빠르게 답할 수 있다. 시민은 운영 시간이 끝난 뒤에도 필요한 서류나 신청 절차를 확인할 수 있고, 직원은 같은 질문에 반복해서 답하는 시간을 줄여 복잡한 상담에 집중할 수 있다. 또한 자주 들어오는 문의를 분석하면 시민들이 어느 단계에서 어려움을 겪는지도 파악할 수 있다.\n그러나 자동 안내가 모든 시민에게 편리한 것은 아니다. 화면 조작이나 문장 입력이 익숙하지 않은 사람은 원하는 메뉴를 찾지 못할 수 있다. 인공지능이 오래된 정보를 바탕으로 잘못된 신청 기한을 알려 주면 시민이 지원을 받을 기회를 잃을 수도 있다. 특히 민원 처리가 여러 부서에 걸쳐 있을 때 자동 안내가 단순한 답만 되풀이하면 문제 해결이 미뤄진다.\n따라서 공공기관은 자동 안내를 상담을 대체하는 수단이 아니라 상담을 돕는 수단으로 운영해야 한다. 예를 들어 모든 화면에 직원 상담으로 넘어가는 버튼을 두고 전화나 방문 접수도 유지할 필요가 있다. 안내 자료의 변경 날짜와 출처를 표시하고, 시민이 오류를 신고하면 담당자가 확인하여 수정하도록 해야 한다. 아울러 서비스를 개선할 때에는 이용 건수만 볼 것이 아니라 다양한 연령과 장애 유형의 시민이 실제로 신청을 마칠 수 있었는지도 점검해야 한다. 이렇게 하면 처리 속도를 높이면서도 누구나 필요한 공공 서비스를 이용할 수 있다.',
    rubric: 'Nội dung 12 điểm, tổ chức 12 điểm, ngôn ngữ 26 điểm. Trả lời cả ba ý, giải thích bằng ví dụ và nêu giải pháp gắn với từng rủi ro. Dùng văn viết trang trọng, chuyển đoạn rõ, tránh chỉ liệt kê ưu nhược điểm.',
  },
];

const writing: Question[] = writingSources.map(({ number, passage, prompt, model, rubric }) => ({
  ...kit.meta({ declaration: 'fullTopik2Questions', item: `writing-${number}` }),
  id: `ko:assessment:topik2-pbt-w${number}`,
  kind: 'typed', prompt: `${number}. ${prompt}`, passage,
  acceptedAnswers: [model], explanations: vi(rubric),
}));

const grammarReading = expanded([
  { source: '내일 비가 (     ) 야외 행사는 실내에서 진행될 예정이다.',
    items: [['빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', '올 경우', '온 덕분에', '오는 대신', '오자마자', '올 경우 đặt điều kiện chưa xảy ra. 오자마자 diễn tả hai việc nối tiếp ngay, không phải kế hoạch dự phòng.']] },
  { source: '기한이 지났지만 사정을 설명한 (     ) 서류를 다시 낼 수 있었다.',
    items: [['빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', '끝에', '탓에', '채로', '셈으로', 'V-ㄴ 끝에 nêu kết quả có được qua một quá trình. 탓에 thường gắn với hậu quả tiêu cực, trái hướng câu.']] },
  { source: '운영 시간이 짧은 (     ) 역에서 가까워 이용하는 사람이 많다.',
    items: [['빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', '반면에', '바람에', '것처럼', '만큼만', '반면에 đối chiếu nhược điểm giờ ngắn với lợi thế gần ga, không diễn đạt nguyên nhân bất lợi như 바람에.']] },
  { source: '이 자료만으로는 두 지역의 변화가 같은 원인에서 비롯됐다고 (     ).',
    items: [['빈칸에 들어갈 말로 가장 알맞은 것을 고르십시오.', '단정하기 어렵다', '확인한 바 있다', '주장해도 좋다', '강조할 필요가 있다', '이 자료만으로는 báo rằng dữ liệu chưa đủ. 단정하기 어렵다 diễn đạt giới hạn kết luận.']] },
], false, 'grammar');

const heard = [...expanded(firstListening, true, 'l', 1), ...expanded(listening, true)];
const read = [...grammarReading, ...expanded(middleReading, false, 'r', 5), ...expanded(reading, false)];
export const fullTopik2Questions = [...heard, ...read, ...writing];
export const fullTopik2Exam: Test = {
  ...kit.meta({ declaration: 'fullTopik2Exam', item: 'pbt-01' }),
  id: 'ko:test:topik2-pbt-01',
  kind: 'unit',
  questionIds: [...heard, ...writing, ...read].map(q => q.id),
  passRatio: 0.4,
  exam: {
    title: vi('TOPIK II · Đề thi thử đủ 104 câu'),
    instructions: vi('Đề mô phỏng TOPIK II thi giấy. Làm Nghe 60 phút, Viết 50 phút, rồi Đọc 70 phút. Nghe và Đọc chấm tự động. Sau khi nộp, dùng bài mẫu và tiêu chí để tự chấm Viết. Dạng bài, ngữ liệu và cách phát từng câu là mô phỏng trên web.'),
    sections: [
      { title: vi('Nghe'), durationSeconds: 3600, questionIds: heard.map(q => q.id) },
      { title: vi('Viết'), durationSeconds: 3000, questionIds: writing.map(q => q.id) },
      { title: vi('Đọc'), durationSeconds: 4200, questionIds: read.map(q => q.id) },
    ],
    selfScoredWriting: writing.map(q => q.id),
    weights: Object.fromEntries([
      ...[...heard, ...read].map(q => [q.id, 2]),
      ...writing.map((q, index) => [q.id, [10, 10, 30, 50][index]!]),
    ]),
    passPoints: 120,
  },
};
