import type { LessonGuide, LocalizedText } from '@solo/content-schema';

const vi = (text: string): LocalizedText => ({ vi: text });

export const studyGuides: Readonly<Partial<Record<string, LessonGuide>>> = {
  'ko:lesson:t1-copula': {
    purpose: vi('Dùng khi giới thiệu ai đó là ai, làm nghề gì hoặc một vật là gì.'),
    worked: {
      before: { label: vi('Danh từ'), text: '학생', meaning: vi('học sinh') },
      after: { label: vi('Nói thành câu'), text: '학생이에요', focus: '이에요', meaning: vi('Là học sinh.') },
      note: vi('Âm tiết cuối 생 có phụ âm cuối ㅇ, nên nối 이에요 ngay sau danh từ.'),
    },
    cases: [
      { when: vi('Có phụ âm cuối'), form: '학생 + 이에요 → 학생이에요' },
      { when: vi('Không có phụ âm cuối'), form: '의사 + 예요 → 의사예요' },
    ],
    recall: { prompt: vi('Âm tiết cuối của 의사 có phụ âm cuối không? Chọn đuôi rồi nói thành câu.'), answer: vi('사 không có phụ âm cuối. Dùng 예요: 의사예요.') },
  },
  'ko:lesson:s2u1-ongoing': {
    purpose: vi('Dùng khi muốn nói một hành động đang diễn ra vào lúc được nhắc đến.'),
    worked: {
      before: { label: vi('Thói quen'), text: '매일 책을 읽어요', meaning: vi('Tôi đọc sách mỗi ngày.') },
      after: { label: vi('Việc đang làm'), text: '지금 책을 읽고 있어요', focus: '고 있어요', meaning: vi('Bây giờ tôi đang đọc sách.') },
      note: vi('Bỏ 다 trong 읽다, rồi nối 고 있어요 vào thân 읽. 지금 cho biết mốc là bây giờ.'),
    },
    recall: { prompt: vi('Dùng 정리하다 để nói “Tôi đang dọn phòng”.'), answer: vi('방을 정리하고 있어요. Giữ thân 정리하 và nối 고 있어요.') },
  },
  'ko:lesson:s2u1-before-after': {
    purpose: vi('Dùng khi cần nói rõ việc nào xảy ra trước và việc nào xảy ra sau.'),
    worked: {
      before: { label: vi('Nói theo mốc trước'), text: '밥을 먹기 전에 손을 씻어요', meaning: vi('Trước khi ăn cơm, tôi rửa tay.') },
      after: { label: vi('Nói theo mốc sau'), text: '손을 씻은 후에 밥을 먹어요', focus: '씻은 후에', meaning: vi('Sau khi rửa tay, tôi ăn cơm.') },
      note: vi('Cả hai câu cùng một thứ tự: rửa tay trước, ăn cơm sau. Vị trí mốc trong câu đã đổi.'),
    },
    recall: { prompt: vi('Trong 책을 읽은 후에 편지를 써요, người nói làm gì trước?'), answer: vi('Đọc sách trước. 읽은 후에 có nghĩa là “sau khi đọc”, rồi mới viết thư.') },
  },
  'ko:lesson:s3u1-report-updates': {
    purpose: vi('Dùng khi kể lại điều người khác nói về một hành động. Có thể hiểu là “người ta nói rằng…” hoặc “nghe nói…”.'),
    worked: {
      before: { label: vi('Tin bạn nghe'), text: '동문이 와요', meaning: vi('Một người từng học cùng trường sẽ đến.') },
      after: { label: vi('Khi kể lại'), text: '동문이 온다고 해요', focus: '온다고 해요', meaning: vi('Nghe nói một người từng học cùng trường sẽ đến.') },
      note: vi('Thân 오 của 오다 không có phụ âm cuối. Thêm -ㄴ다고 thành 온다고, rồi thêm 해요 để kể lại.'),
    },
    cases: [
      { when: vi('Thân động từ không có phụ âm cuối'), form: '가다 → 간다고 해요' },
      { when: vi('Có phụ âm cuối khác ㄹ'), form: '읽다 → 읽는다고 해요' },
      { when: vi('Có phụ âm cuối ㄹ: bỏ ㄹ rồi dùng -ㄴ다고'), form: '살다 → 산다고 해요' },
    ],
    recall: {
      prompt: vi('Kể lại việc “người tham dự đọc hướng dẫn”. Động từ 읽다 cần dùng dạng nào?'),
      answer: vi('참석자가 안내를 읽는다고 해요. Thân 읽 có phụ âm cuối, nên dùng -는다고.'),
    },
  },
  'ko:lesson:s3u1-report-details': {
    purpose: vi('Khi kể lại lời mô tả hoặc lời giới thiệu, nhìn loại vị ngữ trước rồi mới chọn đuôi.'),
    worked: {
      before: { label: vi('Lời mô tả ban đầu'), text: '참가비가 비싸요', meaning: vi('Phí tham gia cao.') },
      after: { label: vi('Khi kể lại'), text: '참가비가 비싸다고 해요', focus: '비싸다고 해요', meaning: vi('Nghe nói phí tham gia cao.') },
      note: vi('비싸다 là tính từ. Nối -다고 vào thân 비싸. Danh từ chỉ vai trò dùng kiểu khác.'),
    },
    cases: [
      { when: vi('Tính từ chỉ trạng thái'), form: '비싸다 → 비싸다고 해요' },
      { when: vi('Danh từ không có phụ âm cuối'), form: '담당자 → 담당자라고 해요' },
      { when: vi('Danh từ có phụ âm cuối'), form: '회신 → 회신이라고 해요' },
    ],
    recall: { prompt: vi('Kể lại “Jieun là người phụ trách”. Sau 담당자 dùng 라고 hay 이라고?'), answer: vi('Dùng 라고 vì 자 không có phụ âm cuối: 지은 씨가 담당자라고 해요.') },
  },
  'ko:lesson:s3u1-report-timeline': {
    purpose: vi('Khi nghe một tin, tách mốc của sự việc trong tin khỏi mốc bạn nghe tin.'),
    worked: {
      before: { label: vi('Nội dung tin'), text: '어제 왔어요', meaning: vi('Người đó đã tới hôm qua.') },
      after: { label: vi('Khi kể lại'), text: '어제 왔다고 해요', focus: '왔다고', meaning: vi('Nghe nói người đó đã tới hôm qua.') },
      note: vi('어제 nói về lúc người đó tới. Giữ dấu quá khứ 왔 bên trong phần được kể.'),
    },
    recall: { prompt: vi('Trong 다음 주에 만날 거라고 해요, cuộc gặp đã xảy ra hay mới là dự định?'), answer: vi('Mới là dự định. 다음 주에 và 만날 거라고 đặt cuộc gặp vào tuần sau.') },
  },
};
