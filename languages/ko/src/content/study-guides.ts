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
  'ko:lesson:t10-home': {
    purpose: vi('Hỏi mình đang nói một người ở đâu hay đang nói họ làm gì ở đó. Hai câu có thể cùng dùng một địa điểm nhưng cần tiểu từ khác nhau.'),
    worked: {
      before: { label: vi('Có mặt ở đâu?'), text: '집에 있어요', meaning: vi('Tôi đang ở nhà.') },
      after: { label: vi('Làm gì ở đó?'), text: '집에서 청소해요', focus: '에서', meaning: vi('Tôi dọn dẹp ở nhà.') },
      note: vi('Với 있어요 trong ví dụ này, 집에 nêu vị trí. Với 청소해요, 집에서 nêu nơi hành động dọn dẹp diễn ra.'),
    },
    recall: {
      prompt: vi('Bạn nghỉ ngơi ở công viên. Hoàn thành 공원___ 쉬어요 bằng 에 hoặc 에서.'),
      answer: vi('공원에서 쉬어요. 쉬어요 là hành động nghỉ ngơi nên dùng 에서. 공원에 있어요 chỉ cho biết bạn đang ở công viên.'),
    },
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
      before: { label: vi('Minsu nói'), text: '내일 가요.', meaning: vi('Mai mình đi.') },
      after: { label: vi('Bạn kể lại ngay hôm đó'), text: '민수가 내일 간다고 해요.', focus: '간다고 해요', meaning: vi('Minsu nói mai bạn ấy đi.') },
      note: vi('Bạn nói lại trong cùng ngày nên 내일 vẫn là “mai”. Bỏ 다 trong 가다 để lấy thân 가. Thân 가 không có phụ âm cuối nên nối -ㄴ다고 thành 간다고. 해요 đánh dấu đây là lời được kể lại.'),
    },
    cases: [
      { when: vi('Thân động từ không có phụ âm cuối'), form: '가다 → 간다고 해요' },
      { when: vi('Có phụ âm cuối khác ㄹ'), form: '읽다 → 읽는다고 해요' },
      { when: vi('Có phụ âm cuối ㄹ: bỏ ㄹ rồi dùng -ㄴ다고'), form: '살다 → 산다고 해요' },
    ],
    recall: {
      prompt: vi('Jieun nói “저는 저녁에 쉬어요.” (Tối mình nghỉ). Kể lại lời Jieun bằng mẫu vừa học.'),
      answer: vi('지은 씨가 저녁에 쉰다고 해요. Thân 쉬 không có phụ âm cuối nên nối -ㄴ다고. Khi kể lại, bỏ 저는 và nêu tên Jieun để giữ đúng người nói.'),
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
  'ko:lesson:s3u11-read-test-the-evidence': {
    purpose: vi('Kiểm tra xem căn cứ đo điều gì trước khi dùng nó để kết luận.'),
    worked: {
      before: { label: vi('Dữ liệu có'), text: '이 조사에서는 참여 의향을 물었다', meaning: vi('Khảo sát hỏi về ý định tham gia.') },
      after: { label: vi('Điều chưa biết'), text: '실제로 참여한 인원은 조사하지 않았다', focus: '실제로 참여한 인원', meaning: vi('Khảo sát chưa đo số người có mặt thực tế.') },
      note: vi('Có thể kết luận về ý định của người được hỏi. Muốn kết luận về lượt tham dự, cần dữ liệu quan sát sau khi hoạt động diễn ra.'),
    },
  },
  'ko:lesson:s3u11-write-an-outline': {
    purpose: vi('Đặt mỗi yêu cầu của đề cạnh một ý chính và một chi tiết sẽ dùng để viết.'),
    worked: {
      before: { label: vi('Yêu cầu trong đề'), text: '공동 공간의 필요성과 운영상의 문제를 설명한다', meaning: vi('Giải thích sự cần thiết của không gian chung và vấn đề khi vận hành.') },
      after: { label: vi('Từ khóa dựng đoạn'), text: '모임 장소 부족 → 신청 시간의 겹침 → 예약표 공유', focus: '예약표 공유', meaning: vi('Thiếu nơi họp → trùng giờ đăng ký → chia sẻ lịch đặt.') },
      note: vi('Ý cuối là cách xử lý được thêm vào để trả lời trọn một đề có ba yêu cầu. Kiểm tra cách này có xử lý đúng việc trùng giờ không.'),
    },
    recall: {
      prompt: vi('Trung tâm muốn mở lớp buổi tối. Hãy ghi một lợi ích, một trở ngại và một cách xử lý trở ngại đó.'),
      answer: vi('Ví dụ, người đi làm có thể tham gia. Trung tâm có ít người trực tối. Hãy khảo sát giờ cần học rồi bố trí người trực luân phiên ở những buổi có nhu cầu.'),
    },
  },
  'ko:lesson:s3u11-write-support-and-limit': {
    purpose: vi('Viết một đoạn ngắn, rồi kiểm tra ví dụ có thật sự giải thích được nhận định không.'),
    writing: {
      prompt: vi('Viết 120–180 ký tự tiếng Hàn về ích lợi của việc có buổi tư vấn vào cuối tuần. Đưa một ví dụ cụ thể và nêu một điều kiện giúp cách này thực hiện được.'),
      minLength: 120,
      maxLength: 180,
      model: '주말 상담은 평일에 시간을 내기 어려운 사람에게 도움이 된다. 예를 들어 평일에 늦게 퇴근하는 직장인도 토요일에는 상담을 받으러 갈 수 있다. 다만 센터가 상담 시간과 신청 방법을 미리 알려야 이용자가 일정을 조정할 수 있다. 처음에는 토요일에만 운영하며 이용자가 얼마나 되는지 살펴보는 것이 좋다.',
      checklist: [
        vi('Nêu lợi ích và nhóm được hưởng lợi.'),
        vi('Dùng một ví dụ đúng với lợi ích đã nêu, rồi gắn điều kiện với ví dụ.'),
        vi('Giữ phạm vi cuối tuần và dùng văn phong -다.'),
      ],
    },
  },
  'ko:lesson:s3u11-write-a-full-argument': {
    purpose: vi('Lập dàn ý theo ba câu hỏi, viết thành bài, rồi rà lần lượt nội dung, bố cục và ngôn ngữ.'),
    writing: {
      prompt: vi('Đề luyện dạng câu 54. 주민 센터에서 주민이 공구나 생활용품을 빌려 쓰는 사업을 운영하려고 한다. 이러한 사업은 주민에게 어떤 도움이 되는가? 운영 과정에서 어떤 문제가 생길 수 있는가? 사업을 지속하려면 어떤 방법이 필요한가? Viết suy nghĩ của bạn bằng tiếng Hàn trong 600–700 ký tự. Nêu lợi ích, khó khăn và cách duy trì. Dùng văn phong -다 và diễn đạt bằng lời của mình.'),
      minLength: 600,
      maxLength: 700,
      model: [
        '가정에는 필요할 때만 쓰는 물건이 적지 않다. 이런 물건을 집마다 따로 사면 비용이 들고 보관할 공간도 필요하다. 주민 센터에서 물건을 빌려 쓸 수 있게 하면 생활비를 줄이는 데 도움이 된다. 예를 들어 일 년에 몇 번만 쓰는 공구를 한곳에 두면 여러 가정이 번갈아 이용할 수 있다. 이미 있는 물건을 오래 쓰게 되어 버려지는 물건도 줄일 수 있다.',
        '다만 공동으로 쓰는 물건은 누가 언제 돌려주는지 확인하기가 어렵다. 정해진 날에 반납하지 않으면 다음 이용자의 계획에 차질이 생긴다. 또 빌려주기 전의 상태를 기록하지 않으면 물건이 고장 났을 때 수리 책임을 두고 다툼이 생길 수 있다. 이용자가 늘어날수록 점검과 정리에 드는 시간도 무시하기 어렵다.',
        '따라서 센터는 대여할 때 반납 날짜와 물건의 상태를 함께 기록하고, 날짜가 다가오면 이용자에게 안내를 보내야 한다. 반납할 때는 직원과 이용자가 상태를 함께 확인하고, 오래 써서 닳은 부분과 이용 수칙을 어겨 생긴 파손을 구분할 기준도 마련할 필요가 있다. 인터넷을 쓰기 어려운 주민에게는 전화로 신청하는 방법을 열어 두는 것이 좋다.',
        '처음에는 자주 찾는 물건 몇 가지로 시작하고, 반납이 늦어진 횟수와 관리에 걸린 시간을 기록해 운영 방식을 조정할 수 있다. 이처럼 빌리기 쉬운 절차와 함께 관리 기준을 갖추면 공유 사업을 꾸준히 이어 갈 수 있을 것이다.',
      ].join('\n\n'),
      checklist: [
        vi('Nội dung. Trả lời đủ ba yêu cầu. Nêu một ví dụ cụ thể về lợi ích hoặc khó khăn.'),
        vi('Nội dung. Gắn cách làm với khó khăn đã nêu, chẳng hạn theo dõi hạn trả để giảm trùng lượt.'),
        vi('Bố cục. Chuyển đoạn khi chuyển ý và nối lập luận bằng dấu hiệu như 다만, 따라서 khi phù hợp.'),
        vi('Ngôn ngữ. Rà văn phong -다, tiểu từ, khoảng cách và cách dùng từ trong từng câu.'),
        vi('Độ dài. Viết trong 600–700 ký tự và diễn đạt lại chủ đề bằng lời của bạn.'),
      ],
    },
  },
  'ko:lesson:s3u12-final-writing-53': {
    purpose: vi('Đọc tên hai nhóm và hai mốc. Sau khi viết, rà lại đơn vị và hướng thay đổi.'),
    writing: {
      prompt: vi('연도별 일정 변경 안내 확인 방법을 조사하였다. 주어진 자료를 바탕으로 두 해의 결과를 비교하고 가장 많이 선택된 방법이 어떻게 달라졌는지 쓰시오.\nViết 200–300 ký tự tiếng Hàn. Nêu thay đổi của cả tin nhắn và bảng tin, rồi cho biết phương thức nào đứng đầu ở từng năm.'),
      minLength: 200,
      maxLength: 300,
      model: '한 주민 센터는 2024년과 2026년에 이용자가 일정 변경을 주로 어느 방법으로 확인하는지 조사했다. 2024년에는 문자 메시지를 선택한 비율이 45%, 게시판을 선택한 비율이 55%였다. 2026년에는 문자가 68%로 높아진 반면, 게시판은 32%로 낮아졌다. 두 방법의 비율이 각각 23퍼센트포인트씩 반대 방향으로 변하면서 가장 많이 선택된 방법은 게시판에서 문자 메시지로 바뀌었다. 이 자료만으로는 두 해의 결과가 달라진 이유를 알 수 없다.',
      checklist: [
        vi('Nội dung. Nêu đối tượng khảo sát, hai phương thức và cả hai năm.'),
        vi('Số liệu. Nhắn tin tăng 23 điểm phần trăm, bảng tin giảm 23 điểm phần trăm.'),
        vi('Kết luận. Bảng tin dẫn đầu năm 2024. Tin nhắn dẫn đầu năm 2026.'),
        vi('Ngôn ngữ. Viết thành đoạn 200–300 ký tự, dùng đuôi -다 và kiểm tra xem mọi nhận xét đều có căn cứ trong bảng.'),
      ],
      percentages: {
        caption: vi('Phương thức chính để biết lịch thay đổi · Dữ liệu mô phỏng, đơn vị %'),
        rows: [
          { label: vi('Tin nhắn · 2024'), value: 45 },
          { label: vi('Bảng tin · 2024'), value: 55 },
          { label: vi('Tin nhắn · 2026'), value: 68 },
          { label: vi('Bảng tin · 2026'), value: 32 },
        ],
      },
    },
  },
  'ko:lesson:s3u12-final-writing-54': {
    purpose: vi('Trả lời đủ ba yêu cầu. Nối mỗi đề xuất với một trở ngại cụ thể.'),
    writing: {
      prompt: vi('지역 행사에서 처음 방문한 사람도 참여하기 쉬운 안내를 마련하는 일이 중요하다. 아래 질문에 답하며 자신의 생각을 쓰시오.\n• 알기 쉬운 안내는 방문객과 행사 운영에 어떤 도움이 되는가?\n• 처음 방문한 사람은 안내를 이용할 때 어떤 어려움을 겪는가?\n• 주최 측은 그러한 어려움을 줄이기 위해 무엇을 할 수 있는가?\nViết 600–700 ký tự tiếng Hàn. Dùng văn phong -다 và diễn đạt bằng lời của mình.'),
      minLength: 600,
      maxLength: 700,
      model: [
        '지역 행사에 처음 가는 사람은 필요한 정보를 어디에서 찾을지 모를 수 있다. 안내가 알기 쉬우면 방문객은 접수 장소와 시작 시간을 스스로 확인할 수 있다. 덕분에 원하는 활동에 제시간에 참여할 가능성이 높아진다. 운영하는 쪽도 같은 질문에 여러 번 답하는 시간을 줄이고 안전 관리나 행사 진행에 더 집중할 수 있다.',
        '그러나 주최 측에 익숙한 장소 이름은 처음 온 사람에게 낯설다. 예를 들어 정보에 강의실 이름만 있고 입구에서 가는 길이 없다면 방문객은 늦을 수 있다. 또 안내를 인터넷에만 올리면 현장에서 휴대 전화로 정보를 찾기 어려운 사람에게는 도움이 적다. 일정이 바뀌었는데 여러 곳의 안내가 서로 다르면 혼란은 더 커진다.',
        '이를 줄이려면 행사 전에는 처음 온 사람의 입장에서 안내문을 점검해야 한다. 입구부터 접수 장소까지 가는 길은 지도와 짧은 문장으로 보여 주고, 현장에도 같은 정보를 담은 안내판을 두는 것이 좋다. 글자만 읽기 어려운 사람을 위해 방향을 나타내는 기호를 함께 쓸 수도 있다. 일정이 바뀌면 담당자를 정해 인터넷과 현장 안내를 함께 고쳐야 한다.',
        '행사가 끝난 뒤에는 어떤 질문이 자주 나왔는지 모아 다음 안내를 고칠 때 활용할 수 있다. 이렇게 방문객이 실제로 겪는 어려움에 맞추어 정보를 제공하면 처음 온 사람도 활동에 참여하기 쉬워지고, 운영하는 사람도 불필요한 혼선을 줄일 수 있다.',
      ].join('\n\n'),
      checklist: [
        vi('Nội dung. Trả lời lợi ích với khách và ban tổ chức, khó khăn của khách mới, cùng giải pháp phù hợp.'),
        vi('Lập luận. Giải thích cách mỗi giải pháp xử lý khó khăn, chẳng hạn sơ đồ chỉ đường giải quyết việc không biết vị trí.'),
        vi('Bố cục. Chuyển đoạn khi đổi ý. Kết bài tổng hợp lợi ích của các giải pháp đã nêu.'),
        vi('Ngôn ngữ. Rà văn phong -다, tiểu từ, khoảng cách và từ nối trước khi đối chiếu mẫu.'),
        vi('Độ dài. Kiểm tra bài nằm trong 600–700 ký tự.'),
      ],
    },
  },
};
