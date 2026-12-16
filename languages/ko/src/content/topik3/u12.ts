import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import type { UnitContent } from '../unit-content.ts';
import { finalAssessments, finalExam } from './final-exam.ts';
import { choice, gradeThreeVocabulary, lectureWithReview, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

const unitId = 'ko:unit:topik3-12';
const prefix = 's3u12';

// Lessons own practice. The schedule derives days, quests and tests, with separate assessments for the final.
const lessons: readonly LessonSpec[] = [
  study('listen-revise-a-detail', 'Nghe ý chính và chi tiết được sửa', 'Listen for purpose and revised details', 'listening',
    'Ghi mục đích, thay đổi đã chốt và thông tin còn giữ.',
    'Sau câu dẫn, theo dõi từ báo đổi hướng như 다만 hoặc 대신. So sánh phương án đầu với câu chốt trước khi chọn.',
    [['시간은 그대로입니다', 'Giờ vẫn giữ nguyên.'], ['예약 장소가 바뀌었습니다', 'Địa điểm đặt trước đã thay đổi.'],
      ['신청자는 새 장소로 오시면 됩니다', 'Người đã đăng ký có thể tới địa điểm mới.'], ['참가비는 다시 낼 필요가 없습니다', 'Không cần đóng phí tham gia lần nữa.']],
    [['신청을 다시 해야 합니까?', 'Tôi có cần đăng ký lại không ạ?'], ['아니요, 변경된 장소로만 와 주시면 됩니다.', 'Chỉ cần tới địa điểm đã đổi.']],
    ['Đổi nơi nghĩa là đổi cả giờ và phí', 'Tách địa điểm mới khỏi giờ và phí giữ nguyên', 'Nghe thứ được đổi và những điều không cần làm lại.'],
    [['Chi tiết nào được thay đổi?', 'Địa điểm đã đặt', 'Khoản phí tham gia', 'Thời gian bắt đầu', '장소가 바뀌었다 nhắc đúng địa điểm.'],
      ['Người đã nộp phí cần làm gì?', 'Tới nơi mới và dùng phí đã đóng', 'Nộp lại phí trước khi tới', 'Đợi nhận phí rồi mới đi', '다시 낼 필요가 없다 nêu việc không cần làm lại.']]),

  study('read-references-and-order', 'Đọc từ nhắc lại và trình tự đoạn văn', 'Read references and sentence order', 'reading',
    'Nối câu sau với đối tượng đã được giới thiệu và kiểm tra trật tự việc làm.',
    'Tìm danh từ được nhắc trước khi chọn vị trí cho câu bắt đầu bằng 이 hoặc 그. Mỗi cụm nối phải ăn khớp cả hành động ở câu tiếp theo.',
    [['표를 먼저 읽었다', 'Đã đọc bảng trước.'], ['그 내용부터 확인했다', 'Đã kiểm tra nội dung đó trước.'],
      ['담당자는 신청 순서를 표에 정리했다', 'Người phụ trách ghi trình tự đăng ký vào bảng.'], ['이 표로 다음에 할 일을 알 수 있다', 'Dựa vào bảng này có thể biết việc cần làm tiếp.']],
    [['다음 단계는 어디에 적혀 있나요?', 'Bước tiếp theo ghi ở đâu ạ?'], ['입구에 붙여 둔 표에 나와 있어요.', 'Có trên bảng được dán ở lối vào.']],
    ['Dùng 이 표 trước câu giới thiệu bảng', 'Giới thiệu bảng trước khi dùng 이 표 để nhắc lại', 'Từ chỉ định cần đối tượng đã xuất hiện.'],
    [['Bảng ghi thông tin nào?', 'Trình tự đăng ký', 'Danh sách người đã trả phí', 'Giá của từng vật dụng', '신청 순서 là nội dung sắp vào bảng.'],
      ['이 표 nhắc tới đối tượng nào?', 'Bảng trình tự vừa được giới thiệu', 'Tệp dự kiến gửi sau buổi học', 'Một bảng thu phí năm trước', 'Câu trước giới thiệu bảng do người phụ trách lập.']]),

  study('listen-evidence-and-intent', 'Nghe quan điểm và điều kiện đi kèm', 'Listen for a stance and its conditions', 'listening',
    'Tìm ý người nói công nhận rồi kiểm tra điều họ muốn ưu tiên.',
    'Ghi điểm được công nhận trước. Khi nghe tuy vậy hoặc trước hết, tìm nguồn căn cứ, điều kiện hay việc cần xác minh thêm.',
    [['두 제안 모두 장점이 있습니다', 'Hai đề xuất đều có ưu điểm.'], ['대응은 장소에 따라 다릅니다', 'Cách ứng phó khác tùy địa điểm.'],
      ['늦게 오는 분에게는 다른 방법이 필요합니다', 'Người đến muộn cần có một cách khác.'], ['우선 실제 이용 시간을 조사합시다', 'Trước tiên hãy khảo sát giờ sử dụng thực tế.']],
    [['새 규칙을 오늘 정할까요?', 'Chúng ta chốt quy tắc mới hôm nay nhé?'], ['이용 시간부터 확인한 뒤에 정하는 편이 좋겠어요.', 'Nên kiểm tra giờ sử dụng trước rồi mới chốt.']],
    ['Nghe ưu điểm và chọn quyết định áp dụng ngay', 'Tìm bước khảo sát được đề nghị trước khi chốt', '우선 đặt thứ tự cho bước đi đầu tiên.'],
    [['Nhóm nào cần một cách khác?', 'Người đến muộn', 'Nhóm tới đầu tiên', 'Người phụ trách khảo sát', '늦게 오는 분 là đối tượng được nêu.'],
      ['Việc nào được ưu tiên?', 'Khảo sát giờ dùng thực tế', 'Công bố quy tắc đã chốt', 'Đóng cửa ở mọi địa điểm', 'Câu cuối đề nghị 조사 trước.']]),

  study('read-data-and-scope', 'Đọc số liệu và phạm vi kết luận', 'Read figures without overgeneralizing', 'reading',
    'Giữ đúng nhóm, đơn vị và hai mốc trước khi rút nhận xét.',
    'Với tỉ lệ, tách mức tăng và trị số ở mốc cuối. Với khảo sát, kiểm tra nhóm được hỏi trước khi khái quát.',
    [['수치의 단위를 확인했다', 'Đã kiểm tra đơn vị của trị số.'], ['표본은 두 반의 학생이다', 'Mẫu gồm học viên hai lớp.'],
      ['두 반에서 참여 비율이 높아졌다', 'Tỉ lệ tham gia tăng ở hai lớp.'], ['다른 반은 조사하지 않았다', 'Các lớp khác chưa được khảo sát.']],
    [['학교 전체에 해당하는 결과인가요?', 'Kết quả này áp dụng cho toàn trường ạ?'], ['두 반을 제외한 나머지 반의 결과는 아직 없어요.', 'Các lớp ngoài hai lớp này chưa có kết quả.']],
    ['Hai lớp tăng nên mọi lớp đều tăng', 'Tóm tắt kết quả của hai lớp và giữ phạm vi đó', '표본 và câu cuối định phạm vi của kết luận.'],
    [['Điều nào tăng ở hai lớp?', 'Tỉ lệ tham gia', 'Số lớp được khảo sát', 'Giờ bắt đầu của lớp', '참여 비율 là chỉ số được nêu.'],
      ['Kết quả nào chưa có?', 'Kết quả ở các lớp khác', 'Tên đơn vị của trị số', 'Xu hướng ở hai lớp đã hỏi', '다른 반은 조사하지 않았다 là giới hạn của dữ liệu.']]),

  { ...study('review-writing-51', 'Ôn câu 51 qua lời nhắn hai chỗ trống', 'Review question 51 with a two-gap message', 'writing',
    'Viết một câu cho mỗi chỗ trống và giữ đúng giọng thông báo.',
    'Đọc câu trước và sau của mỗi chỗ trống. Đánh dấu chỗ cần thông báo việc đã đổi và chỗ cần nhờ người nhận phản hồi.',
    [['변경 사항을 안내합니다', 'Chúng tôi thông báo nội dung thay đổi.'], ['연락을 기다리겠습니다', 'Chúng tôi sẽ chờ phản hồi.'],
      ['면담 시간을 오후로 옮겼습니다', 'Đã chuyển giờ gặp sang buổi chiều.'], ['새 시간이 괜찮은지 알려 주십시오', 'Xin cho biết giờ mới có phù hợp không.']],
    [['답장에 무엇을 쓰면 될까요?', 'Tôi nên viết gì trong thư trả lời ạ?'], ['바뀐 시간에 참석할 수 있는지 적어 주세요.', 'Xin ghi có thể dự vào giờ đã đổi hay không.']],
    ['Viết câu nhờ lặp lại cả nội dung cuộc hẹn', 'Nhờ xác nhận đúng chi tiết đang chờ phản hồi', 'Lời nhờ cần nối với việc thay đổi giờ.'],
    [['Thay đổi nào đã thực hiện?', 'Chuyển cuộc gặp sang chiều', 'Đổi hẳn người phụ trách', 'Hủy cuộc gặp tháng sau', '옮겼습니다 cho biết giờ gặp đã được chuyển.'],
      ['Thư muốn người nhận nói điều gì?', 'Giờ mới có phù hợp hay không', 'Có muốn thêm tên người khác không', 'Đã đóng phí hay chưa', '괜찮은지 알려 주십시오 là yêu cầu xác nhận.']]),
    types: [
      writing('Nghe và gõ câu thông báo nội dung thay đổi.', '변경 사항을 안내합니다', '안내합니다 giới thiệu nội dung thông báo.'),
      writing('Điền “Xin cho biết giờ mới có phù hợp không”. Dùng 새 시간, 괜찮다 và 알려 주십시오.',
        '새 시간이 괜찮은지 알려 주십시오', 'Dùng -은지 để yêu cầu xác nhận giờ có phù hợp hay không.',
        '면담 시간은 오후로 바뀌었습니다. (㉠). 답장을 확인하겠습니다.', ['새 시간이 괜찮은지 알려 주시기 바랍니다']),
    ],
  },

  { ...study('review-writing-52', 'Ôn câu 52 qua đoạn giải thích hai chỗ trống', 'Review question 52 with an explanatory passage', 'writing',
    'Điền câu giữ mạch lý do, kết quả và giới hạn của đoạn.',
    'Trước khi viết, kiểm tra từ nối ở câu kế. 이처럼 cần một quá trình đã mô tả, còn 따라서 nối với kết luận có căn cứ.',
    [['기록을 남기기로 했다', 'Đã quyết định ghi lại.'], ['결과를 따로 비교했다', 'Đã so sánh kết quả riêng.'],
      ['사용 시간을 표시하니 대기가 줄었다', 'Khi hiển thị giờ sử dụng, thời gian chờ giảm.'], ['다만 오후에만 확인한 결과다', 'Tuy vậy đây là kết quả chỉ kiểm tra vào buổi chiều.']],
    [['오전도 같은 결과라고 쓸까요?', 'Có nên viết buổi sáng cũng có kết quả như vậy không ạ?'], ['오전에는 자료를 모으지 않았습니다.', 'Buổi sáng chưa thu thập dữ liệu.']],
    ['Viết rằng thử cả ngày đã có hiệu quả', 'Nêu kết quả kèm phạm vi buổi chiều', 'Từ 만 xác định đúng phạm vi quan sát.'],
    [['Thay đổi nào được nêu trước kết quả?', 'Hiển thị giờ sử dụng', 'Mở thêm phòng vào buổi tối', 'Chuyển thiết bị sang ngoài cửa', '사용 시간을 표시하니 dẫn thay đổi.'],
      ['Kết quả được kiểm tra lúc nào?', 'Riêng buổi chiều', 'Cả sáng và chiều', 'Chỉ sáng sớm', '오후에만 giới hạn thời gian.']]),
    types: [
      writing('Nghe và gõ câu nói đã quyết định ghi lại.', '기록을 남기기로 했다', '-기로 했다 nêu quyết định.'),
      writing('Điền “Tuy vậy đây là kết quả chỉ kiểm tra vào buổi chiều”. Dùng 다만, 오후에만, 확인하다 và 결과, đuôi -다.',
        '다만 오후에만 확인한 결과다', '다만 bổ sung giới hạn buổi chiều.',
        '사용 시간을 표시한 뒤 대기가 줄었다. (㉠).', ['다만 오후에만 확인한 결과이다']),
    ],
  },

  { ...study('final-writing-53', 'Tự rà câu 53 qua biểu đồ sử dụng', 'Self-review question 53 with a usage chart', 'writing',
    'Mô tả bảng bằng hai xu hướng và một phép so sánh chính xác.',
    'Ghi đối tượng, mốc và đơn vị trước. Viết kết quả của mỗi nhóm rồi nêu thay đổi giữa chúng. Rà lại để không nhầm điểm phần trăm với lượt sử dụng.',
    [['이용 비율을 비교했다', 'Đã so sánh tỉ lệ sử dụng.'], ['단위를 먼저 살폈다', 'Trước tiên đã kiểm tra đơn vị.'],
      ['오전 이용 비율은 낮아졌다', 'Tỉ lệ sử dụng buổi sáng giảm.'], ['오후 비율이 더 크게 올랐다', 'Tỉ lệ buổi chiều tăng mạnh hơn.']],
    [['전체 이용 건수도 나와 있나요?', 'Có nêu cả tổng lượt sử dụng không ạ?'], ['이 그래프에는 비율만 표시되어 있어요.', 'Biểu đồ này chỉ hiển thị tỉ lệ.']],
    ['Lấy chênh hai tỉ lệ để nói số lượt', 'Báo chênh lệch bằng điểm phần trăm', 'Tỉ lệ chưa cho biết số lượt nếu thiếu quy mô.'],
    [['Chỉ số của buổi sáng thay đổi thế nào?', 'Tỉ lệ giảm', 'Tỉ lệ tăng mạnh nhất', 'Số lượt tăng một nửa', '낮아졌다 chỉ xu hướng giảm của tỉ lệ.'],
      ['Biểu đồ có thông tin nào?', 'Tỉ lệ sử dụng', 'Tên từng người đã dùng', 'Tổng số lượt theo từng ngày', 'Câu đáp xác định biểu đồ chỉ có 비율.']]),
    types: [
      writing('Nghe và gõ câu nói đã so sánh tỉ lệ sử dụng.', '이용 비율을 비교했다', '비율 cho biết đối tượng so sánh là tỉ lệ.'),
      writing('Điền “Không có thông tin về tổng lượt sử dụng”. Dùng 전체 이용 건수 và 정보가 없다, đuôi -다.',
        '전체 이용 건수에 관한 정보가 없다', 'Chỉ báo thông tin được cung cấp, giữ giới hạn của nguồn.',
        '그래프에는 이용 비율이 나와 있다. 그러나 (㉠).', ['전체 이용 건수에 대한 정보가 없다']),
    ],
  },

  { ...study('final-writing-54', 'Tự rà câu 54 qua bài lập luận', 'Self-review question 54 with a complete argument', 'writing',
    'Rà từng yêu cầu, cách sắp ý và mức độ cụ thể của ví dụ.',
    'Dành một ý cho mỗi yêu cầu của đề. Viết rõ khó khăn trước khi đưa biện pháp, rồi kiểm lại cách dùng từ và đuôi câu.',
    [['과제를 하나씩 확인했다', 'Đã kiểm tra từng yêu cầu.'], ['구체적인 예를 들었다', 'Đã nêu ví dụ cụ thể.'],
      ['문제를 해결하려면 원인을 살펴야 한다', 'Muốn xử lý vấn đề cần xem nguyên nhân.'], ['실천 방법을 사례에 연결해 설명한다', 'Giải thích cách thực hiện bằng cách gắn vào tình huống.']],
    [['해결책을 여러 개 적으면 될까요?', 'Liệt kê nhiều giải pháp là được ạ?'], ['왜 효과가 있는지도 설명하는 게 좋아요.', 'Nên giải thích vì sao chúng có tác dụng.']],
    ['Liệt kê nhiều giải pháp rời rạc', 'Giải thích biện pháp nào xử lý đúng trở ngại đã nêu', 'Lập luận cần làm rõ sự liên hệ giữa vấn đề và hành động.'],
    [['Muốn xử lý vấn đề cần xem điều gì?', 'Nguyên nhân', 'Tiêu đề biên lai', 'Số người đang đọc', '원인을 살펴야 한다 nêu việc cần làm trước.'],
      ['Cách giải thích nào được khuyên dùng?', 'Gắn cách thực hiện vào tình huống cụ thể', 'Liệt kê các từ nối ở cuối bài', 'Giữ ví dụ tách xa giải pháp', '사례에 연결해 설명한다 là gắn vào tình huống để giải thích.']]),
    types: [
      writing('Nghe và gõ câu nói đã kiểm tra từng yêu cầu.', '과제를 하나씩 확인했다', '하나씩 chỉ việc rà lần lượt từng yêu cầu.'),
      writing('Điền “Cần giải thích cả vì sao biện pháp có tác dụng”. Dùng 왜, 효과가 있다, -는지 và 설명하다.',
        '왜 효과가 있는지도 설명해야 한다', 'Cần thêm lý do để làm rõ hiệu quả của biện pháp.',
        '방법을 나열하면 실제 도움이 되는지 알기 어렵다. (㉠).', ['왜 효과가 있는지도 설명할 필요가 있다']),
    ],
  },
];

type Item = ChoiceSpec | TypedSpec;
type Scene = readonly [transcript: string, gloss: string];
const listen = ([ko, vi]: Scene, decision: Parameters<typeof choice>[0]) => choice(decision, ko, vi);

const sportsDay: Scene = [
  '내일 열릴 달리기 모임은 운동장 공사 때문에 옆 학교 체육관으로 옮겼습니다. 시작 시각은 오전 열 시로 같습니다. 이미 받은 참가증을 보여 주고 들어오십시오. 주차 공간이 적으니 가급적 버스를 이용해 주시기 바랍니다.',
  'Buổi chạy ngày mai chuyển sang nhà thể thao của trường bên cạnh vì sân đang thi công. Giờ bắt đầu vẫn là 10 giờ sáng. Hãy trình thẻ tham dự đã nhận. Ít chỗ đỗ xe nên nếu có thể hãy đi xe buýt.',
];
const repairFlow = '수리실은 접수한 순서대로 물건에 번호를 붙인다. (가) 직원은 번호가 적힌 표를 손님에게 준다. (나) 이 표를 가지고 오면 수리가 끝난 물건을 찾아갈 수 있다. (다) 수리가 늦어지는 경우에는 연락처로 메시지를 보낸다. (라)';
const day45: readonly Item[] = [
  listen(sportsDay, ['모임을 옮긴 이유는 무엇입니까?', ['운동장에서 공사를 해서', '학교의 수업 시간이 바뀌어서', '참가증을 새로 만들기 위해서', '버스가 늦게 오기 때문에'], 'Sân vận động đang thi công.']),
  listen(sportsDay, ['Giờ bắt đầu là khi nào?', ['10 giờ sáng', '10 giờ tối', 'Một giờ sau giờ cũ', 'Trưa hôm nay'], '오전 열 시로 같습니다 giữ giờ cũ.']),
  listen(sportsDay, ['Cần xuất trình thứ gì?', ['Thẻ tham dự đã nhận', 'Vé xe buýt mới mua', 'Giấy xác nhận gửi xe', 'Phiếu hủy buổi chạy'], '이미 받은 참가증 là thẻ đã được phát.']),
  writing('Viết “Xin dùng phương tiện công cộng nếu có thể”. Dùng 가급적, 대중교통 và 이용하다 theo văn phong thông báo.',
    '가급적 대중교통을 이용해 주십시오', '가급적 diễn đạt lời đề nghị thực hiện nếu có thể.',
    undefined, ['가급적 대중교통을 이용해 주시기 바랍니다']),
  choice(['이 표는 무엇입니까?', ['직원에게 받은 번호가 적힌 표', '손님이 직접 쓴 수리 설명서', '작업실에 붙인 운영 시간표', '직원이 보낸 유료 영수증'], '이 표 nhắc lại giấy ghi số vừa được phát.'], repairFlow),
  choice(['Câu “이때 물건과 표의 번호가 서로 같은지 확인한다.” phù hợp nhất ở đâu?', ['(나)', '(가)', '(다)', '(라)'], 'Sau khi giới thiệu phiếu, chèn bước so số rồi mới nói cách nhận đồ.'], repairFlow),
  writing('Điền “Xin mang theo phiếu ghi số”. Dùng 번호가 적힌 표 và 가져오다 với lời yêu cầu lịch sự.',
    '번호가 적힌 표를 가져오십시오', 'Phiếu là điều cần mang theo khi tới nhận.', '수리한 물건을 찾으실 때는 (㉠).', ['번호가 적힌 표를 가져와 주십시오']),
  choice(['Việc nào được thực hiện khi tới nhận đồ đã sửa xong?', ['Mang phiếu để lấy đúng đồ', 'Xin thêm số mới sau khi đã lấy đồ', 'Để lại số điện thoại của hàng xóm', 'Chờ tin nhắn trong mọi trường hợp'], 'Câu ba hướng dẫn mang phiếu. Tin nhắn dùng khi việc sửa kéo dài.'], repairFlow),
  choice(['언제 손님에게 메시지를 보냅니까?', ['수리가 예정대로 끝나지 않을 때', '모든 손님이 표를 받기 전에', '손님이 물건을 찾아간 뒤', '번호를 붙이지 않고 돌려줄 때'], 'Tin nhắn dành cho trường hợp sửa chậm.'], repairFlow),
  writing('Điền “Chỉ quầy tiếp nhận được chuyển sang tầng hai”. Dùng 안내 창구만, 이 층 và 옮기다 theo văn phong thông báo.',
    '안내 창구만 이 층으로 옮겼습니다', '만 giữ đúng phạm vi thay đổi.',
    '이용 시간과 준비물은 이전과 같습니다. (㉠).', ['안내 창구만 2층으로 옮겼습니다']),
];

const adultClass: Scene = [
  '직장인도 참여할 수 있도록 수업을 저녁에 열자는 의견이 있었습니다. 다만 귀가가 늦어지는 학생이 있을 수 있습니다. 바로 시간을 바꾸기보다는 먼저 저녁에 올 수 있는 인원을 조사하고, 필요하면 주말 반도 제안하는 것이 좋겠습니다.',
  'Có ý kiến mở lớp tối để người đi làm cũng có thể tham gia. Một số học viên có thể về nhà muộn. Người nói muốn hỏi trước có bao nhiêu người tới buổi tối, rồi đề xuất lớp cuối tuần nếu cần.',
];
const seasonalData = '한 마을은 비가 오는 날 빌릴 수 있는 우산을 정류장에 두었다. 5월에 우산을 돌려준 비율은 52%였고, 안내 문자를 보내기 시작한 6월에는 66%였다. 비가 온 날의 수와 우산을 빌린 전체 횟수는 두 달 모두 공개하지 않았다.';
const day46: readonly Item[] = [
  listen(adultClass, ['저녁 수업을 열자는 의견의 이유는 무엇입니까?', ['직장인도 수업에 갈 수 있어서', '주말에 학생이 모두 바빠서', '귀가 시간을 더 늦추기 위해서', '오전 수업에서 강사를 쓰지 않아서'], '직장인도 참여할 수 있도록 nêu mục đích.']),
  listen(adultClass, ['Trở ngại người nói nêu là gì?', ['Một số học viên có thể về nhà muộn', 'Người đi làm chỉ học vào buổi sáng', 'Học viên đã yêu cầu bỏ lớp cuối tuần', 'Không thể hỏi giờ của người học'], 'Câu hai nêu việc về muộn là điểm cần cân nhắc.']),
  listen(adultClass, ['Thứ tự nào phù hợp với đề xuất?', ['Khảo sát nhu cầu lớp tối rồi cân nhắc lớp cuối tuần', 'Mở lớp cuối tuần rồi bỏ khảo sát', 'Đổi giờ ngay và hỏi học viên sau khóa học', 'Hỏi người dạy rồi chuyển hết các lớp sang buổi sáng'], '먼저 nêu khảo sát trước, 필요하면 dẫn lựa chọn bổ sung.']),
  writing('Viết “Cần khảo sát có thể tham gia buổi tối hay không”. Dùng 저녁에, 참여할 수 있다, -는지 và 조사하다.',
    '저녁에 참여할 수 있는지 조사해야 한다', '-는지 đưa khả năng có tham gia vào nội dung khảo sát.',
    undefined, ['저녁에 참여할 수 있는지 조사할 필요가 있다']),
  choice(['Tỉ lệ trả ô tháng Sáu là bao nhiêu?', ['66%', '52%', '14%', '34%'], '66% đi với tháng Sáu.'], seasonalData),
  choice(['두 달 사이에 반납 비율이 얼마나 바뀌었습니까?', ['14퍼센트포인트 높아졌다', '14건 더 많아졌다', '52퍼센트포인트 낮아졌다', '66%만큼 낮아졌다'], '66% trừ 52% bằng 14 điểm phần trăm.'], seasonalData),
  writing('Điền “Không biết tổng số lượt mượn”. Dùng 전체 대여 횟수 và 알다 ở dạng không thể, đuôi -다.',
    '전체 대여 횟수는 알 수 없다', 'Thiếu mẫu số nên chưa thể tính số lượt trả ô.',
    '반납 비율은 발표되었다. 하지만 (㉠).', ['전체 대여 횟수를 알 수 없다']),
  choice(['Dữ liệu còn thiếu ở cả hai tháng là gì?', ['Số ngày mưa và tổng lượt mượn', 'Tháng bắt đầu nhắn tin và tỉ lệ tháng Sáu', 'Vị trí đặt ô và mục đích sử dụng', 'Tỉ lệ từng tháng và tên hai mốc khảo sát'], 'Câu cuối liệt kê hai thông tin chưa công bố.'], seasonalData),
  choice(['Từ dữ liệu này có thể kết luận điều gì?', ['Tỉ lệ tháng Sáu cao hơn. Số lượt trả thực tế chưa xác định.', 'Đã có thêm đúng 14 người trả ô.', 'Tin nhắn là nguyên nhân duy nhất làm tỉ lệ tăng.', 'Số ngày mưa ở hai tháng chắc chắn bằng nhau.'], 'Số liệu hỗ trợ kết luận về tỉ lệ. Chưa đủ để xác định số lượt hay nguyên nhân.'], seasonalData),
  writing('Điền “Cần xét cả thay đổi về lượng mưa”. Dùng 강수량의 변화도, 고려하다 và -아/어야 한다.',
    '강수량의 변화도 고려해야 한다', '도 bổ sung một yếu tố khi đánh giá.',
    '차이가 안내 문자 때문인지를 알려면 (㉠).', ['강수량의 변화도 고려할 필요가 있다']),
];

const workshopMail = '공방에서 재료를 늦게 받게 되었습니다. 그래서 (㉠). 날짜를 바꾸기 어렵다면 메일로 알려 주십시오. 답장에는 (㉡). 가능한 시간을 확인한 뒤 다시 연락드리겠습니다.';
const seatTrial = '열람실에는 비어 있는 자리의 위치를 바로 알 수 있는 표가 없었다. 이를 해결하기 위해 (㉠). 도입 뒤 입구에서 길을 묻는 일이 줄었다. 다만 평일에만 기록을 모았으므로 (㉡).';
const curator: Scene = [
  '내일 전시 준비를 위해 오전에는 사진을 옮기고 오후에는 사진에 이름을 붙입니다. 이름표가 모자라면 먼저 서랍에 남은 종이를 써 주세요. 새 종이를 사기 전에 남아 있는 양을 알려 주시면 됩니다.',
  'Ngày mai chuyển ảnh vào buổi sáng, dán tên vào buổi chiều. Nếu thiếu thẻ tên, trước tiên dùng giấy còn trong ngăn kéo. Trước khi mua giấy mới hãy cho biết số lượng còn lại.',
];
const day47: readonly Item[] = [
  writing('Câu 51 · Điền (㉠) với ý “Chúng tôi sẽ lùi buổi thực hành lại một tuần”. Dùng 실습, 일주일 và 미루다, đuôi -겠습니다.',
    '실습을 일주일 미루겠습니다', 'Dời buổi thực hành là kết quả của việc nhận vật liệu muộn.',
    workshopMail, ['실습 일정을 일주일 미루겠습니다', '실습을 일주일 뒤로 미루겠습니다']),
  writing('Câu 51 · Điền (㉡) với yêu cầu “Xin ghi giờ có thể tham gia”. Dùng 참여할 수 있는 시간 và 적어 주십시오.',
    '참여할 수 있는 시간을 적어 주십시오', 'Người nhận cần đưa đúng thông tin để bên tổ chức sắp xếp.',
    workshopMail, ['참여할 수 있는 시간을 적어 주시기 바랍니다']),
  listen(curator, ['Buổi chiều làm gì?', ['Dán tên vào ảnh', 'Chuyển ảnh sang nơi khác', 'Mua giấy mới ngay', 'Chọn lại tên triển lãm'], '오후에는 사진에 이름을 붙입니다 nêu việc buổi chiều.']),
  listen(curator, ['새 종이를 사기 전에 무엇을 해야 합니까?', ['남은 종이의 양을 알려 준다', '사진을 모두 전시한다', '이름표의 색을 먼저 정한다', '서랍을 다른 직원에게 건넨다'], 'Cần báo số giấy còn lại trước khi mua thêm.']),
  writing('Câu 52 · Điền (㉠) với ý “Đã đặt bảng chỉ vị trí chỗ trống ở lối vào”. Dùng 빈자리의 위치, 보여 주는 표 và 입구에 두다, đuôi -다.',
    '빈자리의 위치를 보여 주는 표를 입구에 두었다', 'Câu này đưa biện pháp giúp khách thấy chỗ trống ngay khi vào.',
    seatTrial, ['입구에 빈자리의 위치를 보여 주는 표를 두었다']),
  writing('Câu 52 · Điền (㉡) với ý “Chưa biết cuối tuần có cùng hiệu quả hay không”. Dùng 주말, 같은 효과, -는지, đuôi -다.',
    '주말에도 같은 효과가 있는지는 알 수 없다', 'Dữ liệu ngày thường chưa đủ để kết luận về cuối tuần.',
    seatTrial, ['주말에도 같은 효과가 있는지 알 수 없다', '주말에도 같은 효과가 있는지는 아직 모른다']),
  choice(['Cụm 이를 giải quyết việc gì?', ['Khó biết vị trí chỗ ngồi trống', 'Khách chưa biết giờ đóng cửa', 'Quầy chỉ trực vào cuối tuần', 'Thiếu lối vào ở tầng dưới'], '이를 nhắc tới việc khó biết chỗ ngồi ở câu trước.'], seatTrial),
  choice(['Điều nào đã được ghi nhận?', ['Ít lượt hỏi đường ở lối vào hơn', 'Cả hai ngày cuối tuần có nhiều chỗ trống hơn', 'Quầy đã kéo dài giờ trực', 'Có thêm một lối ra'], 'Câu ba báo lượt hỏi đường giảm sau thay đổi.'], seatTrial),
  choice(['Câu nào thích hợp trong thư gửi người đã đăng ký?', ['답장으로 가능한 시간을 알려 주십시오', '네가 올 시간을 빨리 말해', '가능한 시간을 알렸다고 한다', '오는 시간을 이미 확인했다'], '주십시오 phù hợp với lời nhờ lịch sự. Câu còn lại khác mức độ lịch sự hoặc không phải lời nhờ.'], workshopMail),
  choice(['Từ nào phù hợp khi thêm giới hạn cho kết quả trước đó?', ['다만', '게다가', '예를 들면', '다시 말해'], '다만 bổ sung ngoại lệ hoặc giới hạn, phù hợp với việc chỉ thu dữ liệu ngày thường.']),
];

const patterns = [
  'A/V-지만 / 대신 / 그대로. Tách thông tin thay đổi và thông tin giữ nguyên.',
  '이 N / 그 N. Tìm đối tượng được nhắc rồi kiểm tra trình tự.',
  'V-(으)ㄹ 수 있다 / 우선 V. Phân biệt khả năng và bước cần làm trước.',
  'N에서 N(으)로 / N에 한해. So hai mốc và giữ phạm vi.',
  'V-았/었습니다 / V-아/어 주십시오. Thông báo thay đổi và yêu cầu phản hồi.',
  '이를 해결하기 위해 / 다만. Nối vấn đề với biện pháp, rồi thêm giới hạn.',
  'N은 증가했다 / N은 줄었다. So xu hướng và trị số trong báo cáo.',
  'N을 해결하려면 / 따라서. Gắn biện pháp với vấn đề cụ thể.',
];

const review = 'Câu tóm tắt phải giữ đúng mốc và nguồn.';
const evidence = 'Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.';
const time = 'So từng mốc trước khi suy ra tình trạng hiện tại.';
const both = 'Tìm cả hai vế rồi mới chọn đáp án.';
const narration = [
  [time, review], [both, review], [review, evidence], [time, both],
  [time, review, both], [review, evidence], [time, both], [time, review, evidence],
];

const assessments = prepareGradeThreeAssessments(45, [day45, day46, day47]);
const base = buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u12.ts', authoredAt: '2026-12-16T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 12, startDay: 45,
  title: 'Vận dụng và đề cuối cấp', en: 'Review and final assessment',
  goals: [
    'Vận dụng kỹ năng nghe thông báo, đối chiếu quan điểm và đọc suy luận trong ngữ liệu mới.',
    'Làm đề cuối cấp có thời gian và xem riêng điểm nghe, đọc.',
    'Luyện điền hai câu, viết báo cáo số liệu và bài lập luận, rồi tự rà theo tiêu chí.',
  ],
  specs: lessons.map((lesson, i) => ({
    ...lesson, lectureIntro: 'Nghe mẫu rồi đọc theo.', lecture: lectureWithReview(narration[i]!.join(' ')),
  })),
  assessment: assessments, vocabulary: gradeThreeVocabulary(12),
  narrationChunks: text => text.split('\n\n').flatMap(splitLecture),
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});

const examMinutes = finalExam.sections.reduce((minutes, section) => minutes + section.durationSeconds / 60, 0);
export default {
  ...base,
  assessments: [...base.assessments, ...finalAssessments],
  quests: base.quests.map(quest => quest.id === 'ko:quest:s3u12-day48-test'
    ? { ...quest, titles: finalExam.title ?? quest.titles, minutes: examMinutes }
    : quest),
  tests: base.tests.map(test => test.id === 'ko:test:s3u12-day48'
    ? {
      ...test, questionIds: finalAssessments.map(item => item.id), exam: finalExam, passRatio: 0.7,
      reviewVocabIds: [...new Set(finalAssessments.flatMap(item => item.vocabIds ?? []))],
    }
    : test),
} satisfies UnitContent;
