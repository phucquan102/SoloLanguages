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
  'ko:lesson:s3u5-hear-interruption': {
    purpose: vi('Khi nghe kể sự cố, đánh dấu việc đang diễn ra trước rồi nghe xem điều gì xen vào.'),
    worked: {
      before: { label: vi('Đang diễn ra'), text: '전화를 하고 있어요', meaning: vi('Tôi đang gọi điện.') },
      after: { label: vi('Có việc xen vào'), text: '전화를 하다가 배터리가 다 됐어요', focus: '하다가', meaning: vi('Tôi đang gọi thì hết pin.') },
      note: vi('Thân 하 của 하다 nối với -다가. Vế sau cho biết việc xen vào là hết pin.'),
    },
    cases: [
      { when: vi('Xen vào giữa chừng'), form: '통화하다가 전화가 끊겼어요' },
      { when: vi('Xảy ra sau khi đã xong'), form: '통화를 마친 뒤에 문자를 보냈어요' },
    ],
    recall: { prompt: vi('Trong 버스를 기다리다가 친구를 만났어요, người nói đã lên xe chưa?'), answer: vi('Người nói gặp bạn trong lúc đợi xe. Câu chưa cho biết họ có lên xe sau đó hay không.') },
  },
  'ko:lesson:s3u5-hear-unexpected-cause': {
    purpose: vi('Dùng để kể một nguyên nhân gây kết quả bất ngờ, thường là bất lợi.'),
    worked: {
      before: { label: vi('Nguyên nhân'), text: '주소를 잘못 적었어요', meaning: vi('Tôi đã ghi nhầm địa chỉ.') },
      after: { label: vi('Kết quả'), text: '주소를 잘못 적는 바람에 자료가 돌아왔어요', focus: '적는 바람에', meaning: vi('Vì ghi nhầm địa chỉ nên tài liệu bị gửi trả lại.') },
      note: vi('Đặt nguyên nhân ở vế đầu. Vế sau nêu hậu quả. Nếu kể thêm cách khắc phục, hãy chuyển sang câu kế tiếp.'),
    },
    recall: { prompt: vi('Trong 신청 내용을 잘못 읽는 바람에 다시 연락했어요, vì sao người nói phải liên lạc lại?'), answer: vi('Người nói đọc nhầm nội dung đăng ký. Đó là nguyên nhân đứng ngay trước 바람에.') },
  },
  'ko:lesson:s3u5-write-experience': {
    purpose: vi('Tự viết ba câu về một lần gặp trục trặc. Kể việc đang làm, cách xử lý và kết quả đã xảy ra.'),
    worked: {
      before: { label: vi('Sự cố'), text: '자료를 준비하다가 사진 누락을 발견했다', meaning: vi('Đang chuẩn bị tài liệu thì tôi phát hiện thiếu ảnh.') },
      after: { label: vi('Xử lý và kết quả'), text: '그래서 사진을 다시 넣었다. 결국 제시간에 보냈다', focus: '결국', meaning: vi('Vì vậy tôi thêm lại ảnh. Cuối cùng tôi gửi đúng giờ.') },
      note: vi('Ba câu có ba nhiệm vụ riêng. Câu cuối cần cho người đọc biết việc đã kết thúc thế nào.'),
    },
    recall: {
      prompt: vi('Viết ba câu cho tình huống sau. Đang in tài liệu thì hết giấy. Bạn lấy thêm giấy và cuối cùng in xong đúng giờ. Dùng -다가, 그래서 và 결국.'),
      answer: vi('자료를 인쇄하다가 종이가 떨어졌다. 그래서 종이를 더 가져왔다. 결국 제시간에 자료를 다 인쇄했다. Tự rà xem bạn đã kể đủ ba mốc, đúng thứ tự và cùng văn phong -다 chưa.'),
    },
  },
  'ko:lesson:s3u6-read-headline': {
    purpose: vi('Ghép tiêu đề với bài tin bằng hai điểm: đối tượng được nhắc tới và tình trạng thật sự của sự việc.'),
    worked: {
      before: { label: vi('Câu trong bản tin'), text: '도서관은 열람실 연장을 검토하고 있습니다', meaning: vi('Thư viện đang xem xét kéo dài giờ phòng đọc.') },
      after: { label: vi('Tiêu đề'), text: '도서관, 열람실 연장 검토', focus: '검토', meaning: vi('Thư viện xem xét kéo dài giờ phòng đọc.') },
      note: vi('Tiêu đề lược tiểu từ và đuôi câu. Từ 검토 vẫn giữ ý đang xem xét.'),
    },
    cases: [
      { when: vi('Đang cân nhắc'), form: '연장 검토' },
      { when: vi('Dự định sẽ áp dụng'), form: '연장 운영 예정' },
      { when: vi('Đã bắt đầu'), form: '연장 운영 시작' },
    ],
    recall: { prompt: vi('Bản tin nói chưa chốt ngày mở lại. Có dùng tiêu đề “시설 운영 재개” để thông báo đã mở lại được không?'), answer: vi('Nên giữ trạng thái chưa chốt với “시설 운영 재개 일정 미정”. 미정 nghĩa là chưa xác định.') },
  },
  'ko:lesson:s3u6-write-short-brief': {
    purpose: vi('Viết bản tóm tắt hai đến ba câu. Câu đầu nêu thay đổi chính, câu sau giữ chi tiết quan trọng hoặc thông tin chưa chốt.'),
    worked: {
      before: { label: vi('Thay đổi chính'), text: '구청은 공원의 일부를 토요일부터 열기로 했다', meaning: vi('Quận quyết định mở một phần công viên từ thứ Bảy.') },
      after: { label: vi('Thông tin bổ sung'), text: '전체 개방 날짜는 아직 정해지지 않았다', focus: '아직', meaning: vi('Ngày mở toàn bộ chưa được quyết định.') },
      note: vi('Hai câu giữ rõ phạm vi mở một phần, ngày bắt đầu và điều vẫn chưa biết.'),
    },
    recall: {
      prompt: vi('Viết hai câu từ tin sau. Phòng triển lãm sẽ mở thêm Chủ nhật từ tháng sau. Khoảng 40 khách mỗi Chủ nhật là số ước tính của đơn vị quản lý.'),
      answer: vi('전시실은 다음 달부터 일요일에도 문을 열 예정이다. 운영 기관은 일요일마다 약 사십 명이 방문할 것으로 추산했다. Tự rà chủ thể, mốc tháng sau, chỉ Chủ nhật và từ báo ước tính.'),
    },
  },
  'ko:lesson:s3u7-read-counterpoint': {
    purpose: vi('Đọc cả hai vế để nhận ra điều tác giả thừa nhận và trở ngại khiến họ muốn đổi cách làm.'),
    worked: {
      before: { label: vi('Điểm được công nhận'), text: '아침 모임이 편하다', meaning: vi('Họp buổi sáng thuận tiện.') },
      after: { label: vi('Trở ngại'), text: '아침 모임이 편하기는 하지만 일찍 오기 어려운 사람도 있습니다', focus: '편하기는 하지만', meaning: vi('Họp buổi sáng thuận tiện thật, nhưng có người khó đến sớm.') },
      note: vi('Vế trước -기는 하지만 công nhận một điểm. Vế sau nêu trở ngại hoặc giới hạn, nên cần đọc đủ trước khi tóm tắt.'),
    },
    recall: {
      prompt: vi('Trong 혼자 공부하면 편하기는 하지만 모르는 것을 바로 묻기 어렵다, người viết thừa nhận điểm tốt nào? Trở ngại là gì?'),
      answer: vi('Học một mình thuận tiện. Trở ngại là khó hỏi ngay điều chưa hiểu.'),
    },
  },
  'ko:lesson:s3u7-write-opinion-brief': {
    purpose: vi('Viết ba câu lần lượt nêu cách làm mình chọn, lý do và một ví dụ làm rõ lý do.'),
    worked: {
      before: { label: vi('Quan điểm'), text: '나는 짧은 안내가 좋다고 본다', meaning: vi('Tôi cho rằng nên hướng dẫn ngắn gọn.') },
      after: { label: vi('Ví dụ có căn cứ'), text: '예를 들어 지난 시간에는 안내를 줄여 연습을 한 번 더 했다', focus: '예를 들어', meaning: vi('Ví dụ buổi trước giảm thời gian hướng dẫn nên luyện được thêm một lượt.') },
      note: vi('Nối hai câu bằng một lý do: hướng dẫn ngắn giúp dành thêm giờ luyện. Ví dụ ở buổi trước minh họa đúng lý do đó.'),
    },
    recall: {
      prompt: vi('Viết ba câu nêu ý kiến nên đọc trước tài liệu họp. Giải thích lợi ích, rồi lấy ví dụ nhóm bạn đọc trước nên buổi trước còn đủ thời gian bàn hai phương án.'),
      answer: vi('나는 모임 전에 자료를 읽어 두는 편이 좋다고 생각한다. 그 이유는 토론 시간을 더 잘 쓸 수 있기 때문이다. 예를 들어 지난 모임에서는 자료를 미리 읽어서 두 가지 방법을 모두 이야기할 수 있었다.') },
  },
  'ko:lesson:s3u8-read-compare-rates': {
    purpose: vi('Xem tên hàng, cột và đơn vị trước khi lấy số để so sánh.'),
    worked: {
      before: { label: vi('Giá trị đầu và cuối'), text: '50% → 60%', meaning: vi('Tỷ lệ tăng từ 50% lên 60%.') },
      after: { label: vi('Chênh lệch'), text: '두 비율의 차이는 십 퍼센트포인트입니다', focus: '퍼센트포인트', meaning: vi('Hai tỷ lệ chênh nhau 10 điểm phần trăm.') },
      note: vi('60 trừ 50 là 10 điểm phần trăm. Nếu hỏi tỷ lệ tăng so với số ban đầu, lấy 10 chia 50, ra 20%.'),
    },
  },
  'ko:lesson:s3u8-write-data-summary': {
    purpose: vi('Đọc biểu đồ, chọn số cần so sánh rồi viết một đoạn mô tả thống nhất về đơn vị và văn phong.'),
    writing: {
      prompt: vi('Từ biểu đồ luyện tập, viết 200–300 ký tự tiếng Hàn về lựa chọn tài liệu năm 2023 và 2025. Nêu thay đổi ở cả hai nhóm rồi cho biết lựa chọn dẫn đầu đã đổi thế nào. Viết liền thành đoạn, dùng văn phong -다.'),
      minLength: 200,
      maxLength: 300,
      model: '2023년과 2025년에 학습자들이 주로 선택한 자료를 조사하였다. 2023년에는 종이 교재를 선택한 응답자가 60%로 전자 자료를 선택한 응답자보다 많았다. 2025년에는 종이 교재의 비율이 38%로 낮아진 반면 전자 자료의 비율은 40%에서 62%로 높아졌다. 두 자료의 비율은 각각 22퍼센트포인트씩 반대 방향으로 변하였다. 조사 결과, 두 해 사이에 가장 많이 선택한 자료가 종이 교재에서 전자 자료로 바뀌었음을 알 수 있다.',
      checklist: [
        vi('Giới thiệu đã khảo sát điều gì, vào hai năm nào.'),
        vi('So sánh đúng cả hai nhóm. Nếu nêu độ chênh, viết 22 điểm phần trăm.'),
        vi('Kết bằng việc nhóm dẫn đầu thay đổi. Chỉ nêu nguyên nhân nếu nguồn có cung cấp.'),
        vi('Dùng văn phong -다 xuyên suốt và kiểm tra độ dài trước khi đối chiếu mẫu.'),
      ],
      percentages: {
        caption: vi('Lựa chọn chính của người trả lời, dữ liệu mô phỏng, đơn vị %'),
        rows: [
          { label: vi('Giáo trình giấy · 2023'), value: 60 },
          { label: vi('Giáo trình giấy · 2025'), value: 38 },
          { label: vi('Tài liệu điện tử · 2023'), value: 40 },
          { label: vi('Tài liệu điện tử · 2025'), value: 62 },
        ],
      },
    },
  },
  'ko:lesson:s3u9-read-sentence-placement': {
    purpose: vi('Thử đọc liền câu trước, câu cần chèn và câu sau. Kiểm tra từ chỉ đối tượng và thứ tự sự việc.'),
    worked: {
      before: { label: vi('Câu giới thiệu đối tượng'), text: '참가자들이 책을 가져옵니다', meaning: vi('Người tham gia mang sách tới.') },
      after: { label: vi('Câu nhắc lại đối tượng'), text: '이렇게 모인 책을 종류별로 정리합니다', focus: '이렇게 모인 책', meaning: vi('Họ xếp những cuốn sách được gom như vậy theo thể loại.') },
      note: vi('이렇게 모인 책 là số sách được mang tới ở câu trước. Đặt câu này sau bước mang sách và trước những việc dùng sách đã phân loại.'),
    },
  },
  'ko:lesson:s3u9-write-custom-guide': {
    purpose: vi('Viết cho người chưa biết phong tục. Giới thiệu cách chào, lời chúc đáp lại và điểm có thể thay đổi theo gia đình.'),
    writing: {
      prompt: vi('Một người bạn lần đầu đón Seollal hỏi về sebae. Viết 120–180 ký tự tiếng Hàn để giới thiệu dịp thực hiện, cách chào, lời chúc của người lớn và lưu ý khi tới một gia đình khác.'),
      minLength: 120,
      maxLength: 180,
      model: '세배는 설날에 어른께 새해 인사를 드리는 풍습이다. 먼저 어른 앞에서 절을 하며 새해 인사를 드린다. 어른은 건강이나 행복을 비는 덕담을 해 주기도 한다. 세배는 서로 존중하며 새해를 맞는 인사다. 집마다 인사하는 방식이 조금 다르므로 처음이라면 가족에게 먼저 물어보는 것이 좋다.',
      checklist: [
        vi('Nêu tên sebae, dịp Seollal và người được chúc.'),
        vi('Mô tả đúng ai cúi lạy và ai gửi lời chúc đáp lại.'),
        vi('Giữ cách nói có thể khác tùy gia đình. Viết nhất quán bằng văn phong -다.'),
      ],
    },
  },
  'ko:lesson:s3u10-read-evidence-boundary': {
    purpose: vi('Đọc phần nói nơi thử trước khi đọc kết quả. Từ chỉ phạm vi ở câu đầu vẫn áp dụng cho câu sau.'),
    worked: {
      before: { label: vi('Phạm vi thử'), text: '일 층에서만 새 기기를 써 봤습니다', meaning: vi('Chỉ thử thiết bị mới ở tầng một.') },
      after: { label: vi('Kết quả đã thấy'), text: '그곳에서는 입력 오류가 줄었습니다', focus: '그곳에서는', meaning: vi('Lỗi nhập liệu giảm tại nơi đó.') },
      note: vi('그곳 trỏ về tầng một. Khi tóm tắt, giữ cả nơi thử và loại lỗi được đo.'),
    },
  },
  'ko:lesson:s3u10-write-message-gaps': {
    purpose: vi('Trước khi điền, xác định mỗi câu cần làm gì trong lời nhắn. Đọc lại câu ngay trước và sau mỗi chỗ trống.'),
    worked: {
      before: { label: vi('Lý do gửi thư'), text: '확인을 위해 예약 번호가 필요합니다', meaning: vi('Cần mã đặt chỗ để xác minh.') },
      after: { label: vi('Yêu cầu cụ thể'), text: '이 메일에 예약 번호를 적어 주십시오', focus: '적어 주십시오', meaning: vi('Vui lòng ghi mã đặt chỗ khi trả lời email này.') },
      note: vi('Câu yêu cầu nhắc lại đúng thông tin đang thiếu và chỉ cách gửi. Giữ đuôi lịch sự xuyên suốt lời nhắn.'),
    },
  },
  'ko:lesson:s3u10-write-solution-report': {
    purpose: vi('Tính mức tăng ở từng quầy trước. Sau đó so riêng hai tỷ lệ ở mốc sau áp dụng để viết kết luận.'),
    writing: {
      minLength: 200, maxLength: 300,
      prompt: { vi: 'Dựa vào biểu đồ này, viết 200–300 ký tự tiếng Hàn về tỷ lệ xử lý xong yêu cầu trước và sau khi hai quầy thư viện áp dụng cách hướng dẫn mới. Nêu kết quả của từng quầy, so mức tăng và tỷ lệ sau áp dụng. Viết thành một đoạn bằng đuôi -다, không đặt tiêu đề.' },
      model: '두 도서관 안내 데스크의 요청 처리 결과를 새 안내 방식을 쓰기 전과 후로 나누어 살펴보았다. 가 데스크의 처리 완료 비율은 적용 전 48%에서 적용 후 68%로 높아져 20퍼센트포인트 증가했다. 나 데스크도 같은 기간 65%에서 70%로 높아졌으나 상승 폭은 5퍼센트포인트였다. 가 데스크의 변화가 더 컸지만 적용 후에도 완료 비율은 나 데스크가 2퍼센트포인트 더 높았다. 제시된 자료만으로는 이러한 차이가 생긴 이유를 알 수 없다.',
      checklist: [
        { vi: 'Mở đoạn bằng đối tượng, tỷ lệ được đo và hai mốc so sánh.' },
        { vi: 'Nêu đủ số liệu trước và sau của cả hai quầy. A tăng 20, B tăng 5 điểm phần trăm.' },
        { vi: 'Tách mức tăng khỏi tỷ lệ sau áp dụng. A tăng nhiều hơn, B cao hơn 2 điểm phần trăm ở mốc cuối.' },
        { vi: 'Giữ văn phong -다, độ dài 200–300 ký tự và chỉ dùng thông tin có căn cứ từ dữ liệu.' },
      ],
      percentages: {
        caption: { vi: 'Tỷ lệ xử lý xong yêu cầu ở hai quầy thư viện · Dữ liệu mô phỏng (%)' },
        rows: [
          { label: { vi: 'Quầy A · Trước áp dụng' }, value: 48 },
          { label: { vi: 'Quầy A · Sau áp dụng' }, value: 68 },
          { label: { vi: 'Quầy B · Trước áp dụng' }, value: 65 },
          { label: { vi: 'Quầy B · Sau áp dụng' }, value: 70 },
        ],
      },
    },
  },
};
