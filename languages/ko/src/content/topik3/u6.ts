import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, lectureWithReview, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

const unitId = 'ko:unit:topik3-6';
const prefix = 's3u6';
const sampleIntro = 'Nghe mẫu rồi đọc theo.';

// These specs own the practice. The lesson and assessment schedule generates the quests, days and tests.
const lessons: readonly LessonSpec[] = [
  { ...study('hear-notice', 'Nghe thông báo và tìm ngay việc cần làm', 'Listen for what to do', 'listening',
    'Tách lý do thông báo khỏi chỉ dẫn cho người nghe.',
    'Nghe tên nơi bị ảnh hưởng, rồi nghe xem thông báo yêu cầu người nghe làm gì. Một lối bị đóng có thể còn lối khác. Ghi lại đúng phạm vi trước khi chọn đáp án.',
    [['입구 통제가 계속됩니다', 'Lối vào vẫn bị hạn chế.'],
      ['산책로 정비가 시작됐습니다', 'Công việc chỉnh trang đường đi bộ đã bắt đầu.'],
      ['공사로 동쪽 출입구만 닫습니다', 'Do thi công, chỉ lối vào phía đông bị đóng.'],
      ['오시는 분은 서쪽 문을 이용해 주십시오', 'Khách tới vui lòng đi cổng phía tây.']],
    [['오늘 공원 전체가 문을 닫습니까?', 'Hôm nay cả công viên đóng cửa ạ?'], ['아닙니다. 서쪽 문으로 들어오실 수 있습니다.', 'Không. Quý khách có thể vào bằng cổng phía tây.']],
    ['Cả công viên đóng cửa', 'Chỉ lối phía đông đóng', 'Từ chỉ phạm vi gắn với lối phía đông. Giữ đúng chỗ bị ảnh hưởng khi diễn đạt lại.'],
    [['Lối nào bị đóng?', 'Lối phía đông', 'Cổng phía tây', 'Mọi lối vào', 'Câu thứ ba chỉ đích danh lối phía đông.'],
      ['Người tới được hướng dẫn đi đâu?', 'Đi cổng phía tây', 'Đợi tại lối phía đông', 'Tới quầy bán vé', 'Câu cuối là chỉ dẫn hành động.']]),
    table: { caption: 'Ba thông tin cần nghe', columns: ['Lý do', 'Phạm vi', 'Việc cần làm'], rows: [['공사', '동쪽 출입구만 닫음', '서쪽 문 이용']] },
    lecture: lectureWithReview('Tách lý do thông báo khỏi chỉ dẫn cho người nghe. Nghe tên nơi bị ảnh hưởng, rồi nghe xem thông báo yêu cầu người nghe làm gì. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.'),
  },

  { ...study('read-public-notice', 'Đọc thông báo theo mốc và phạm vi', 'Read dates and scope', 'reading',
    'Phân biệt ngày áp dụng thay đổi, ngày mở lại và phần dịch vụ vẫn hoạt động.',
    'Đọc một lượt để biết thông báo nói về đâu. Lượt sau nhìn ngày, giờ và bộ phận được nhắc. Nếu mới hẹn báo lịch, chưa thể cho rằng đã chốt ngày mở lại.',
    [['수업 재개 일정은 미정입니다', 'Chưa xác định lịch mở lớp lại.'],
      ['새 규칙의 시행 날짜가 정해졌습니다', 'Ngày áp dụng quy định mới đã được ấn định.'],
      ['월요일부터 오전 반만 쉽니다', 'Từ thứ Hai, chỉ lớp buổi sáng tạm nghỉ.'],
      ['오후 반은 예정대로 진행합니다', 'Lớp buổi chiều diễn ra theo kế hoạch.']],
    [['월요일에 오후 수업도 쉬나요?', 'Thứ Hai lớp buổi chiều cũng nghỉ à?'], ['아니요, 오후 수업은 그대로 진행합니다.', 'Không, lớp chiều vẫn diễn ra như cũ.']],
    ['Thứ Hai tất cả các lớp đều nghỉ', 'Từ thứ Hai chỉ lớp sáng nghỉ', 'Kiểm tra cụm chỉ lớp sáng và mốc bắt đầu trước khi kết luận.'],
    [['Thông tin nào chưa được xác định?', 'Lịch mở lớp lại', 'Ngày bắt đầu cho lớp sáng nghỉ', 'Việc lớp chiều có học hay không', 'Câu đầu báo lịch mở lại vẫn chưa chốt.'],
      ['Lớp buổi chiều ra sao?', 'Học theo kế hoạch', 'Cũng nghỉ từ thứ Hai', 'Đổi thành lớp sáng', 'Câu cuối giữ nguyên lịch chiều.']]),
    lecture: lectureWithReview('So từng mốc trước khi suy ra tình trạng hiện tại. Câu tóm tắt phải giữ đúng mốc và nguồn. Chỉ diễn đạt lại mục có dấu hiệu thay đổi. Các mục còn lại giữ theo nguồn.'),
  },

  { ...study('hear-short-report', 'Nghe bản tin và phân biệt ý chính với con số', 'Listen for the main event', 'listening',
    'Chọn điều mới xảy ra và diễn giải số liệu đúng phạm vi.',
    'Tìm thay đổi chính trước. Con số có thể chỉ minh họa và nói về một giai đoạn ngắn. Nghe kỹ xem nguồn nói về tổng số, một nhóm, hay số tạm tính.',
    [['지역 방송의 보도를 들었습니다', 'Tôi đã nghe bản tin của đài địa phương.'],
      ['집계는 아직 끝나지 않았습니다', 'Việc thống kê vẫn chưa hoàn tất.'],
      ['지난달부터 주말 야시장이 열립니다', 'Từ tháng trước có chợ đêm cuối tuần.'],
      ['방문객 수는 첫 주말만 집계했습니다', 'Số khách mới được thống kê cho cuối tuần đầu tiên.']],
    [['그 숫자가 한 달 동안의 방문객 수입니까?', 'Con số ấy là lượng khách cả tháng ạ?'], ['아닙니다. 첫 주말에 온 사람만 셌습니다.', 'Không. Mới đếm người tới vào cuối tuần đầu tiên.']],
    ['Con số là lượng khách cả tháng', 'Con số chỉ tính cuối tuần đầu tiên', 'Dữ liệu có phạm vi hẹp. Không được lấy một cuối tuần thay cho cả tháng.'],
    [['Điều mới ở khu vực là gì?', 'Có chợ đêm cuối tuần từ tháng trước', 'Từ tháng trước chợ đêm đóng cửa', 'Chợ cũ chỉ mở lại vào sáng thứ Hai', 'Câu thứ ba nói về thay đổi chính.'],
      ['Con số trong bản tin giới hạn ở đâu?', 'Khách cuối tuần đầu tiên', 'Khách cả tháng đầu tiên', 'Mọi người bán ở chợ', 'Câu cuối gắn số khách với đúng một cuối tuần.']]),
    lectureIntro: sampleIntro,
  },

  { ...study('read-headline', 'Chọn tiêu đề bám đúng nội dung bản tin', 'Match a headline to a report', 'reading',
    'Khớp sự kiện và độ chắc chắn của tiêu đề với bài đọc.',
    'Tiêu đề thường lược bớt tiểu từ. Khi chọn tiêu đề, ghép đúng đối tượng và điều mới xảy ra. Để ý thông tin là ước tính hay đã xác nhận, đã bắt đầu hay mới dự kiến.',
    [['날짜 정정 안내가 나왔습니다', 'Đã có thông báo đính chính ngày.'],
      ['기관의 추산에 따르면 약 오백 명입니다', 'Theo ước tính của cơ quan phụ trách, có khoảng năm trăm người.'],
      ['도서관은 열람실 연장을 검토하고 있습니다', 'Thư viện đang xem xét kéo dài giờ phòng đọc.'],
      ['운영 시간은 아직 바뀌지 않았습니다', 'Giờ hoạt động vẫn chưa thay đổi.']],
    [['연장 운영이 이미 시작됐습니까?', 'Việc kéo dài giờ đã bắt đầu ạ?'], ['아직 아닙니다. 검토 결과를 기다리고 있습니다.', 'Chưa. Chúng tôi đang chờ kết quả xem xét.']],
    ['도서관 열람실 연장 운영 시작', '도서관, 열람실 연장 검토', 'Xem xét là trạng thái hiện tại. Tiêu đề bắt đầu nói quá điều bài đọc xác nhận.'],
    [['Tiêu đề nào giữ đúng trạng thái ở câu thứ ba?', 'Đang xem xét kéo dài giờ phòng đọc', 'Đã bắt đầu mở phòng đọc lâu hơn', 'Đã quyết định đóng phòng đọc', 'Động từ xem xét yêu cầu giữ khả năng thay đổi.'],
      ['Số liệu ở câu thứ hai có tính chất gì?', 'Ước tính của cơ quan phụ trách', 'Con số chính thức đã công bố', 'Mục tiêu áp cho từng phòng đọc', 'Danh từ chỉ ước tính không nói rằng số đã được chốt.']]),
    lectureIntro: sampleIntro,
  },

  { ...study('write-main-fact', 'Viết câu tóm tắt sự kiện chính', 'Write a one-sentence summary', 'writing',
    'Viết một câu có rõ chủ thể, việc thay đổi và thời điểm cần thiết.',
    'Đặt đối tượng trước rồi nối việc thay đổi. Giữ trạng thái đã làm, đang làm hoặc dự kiến. Chỉ thêm mốc thời gian khi mốc ấy thật sự làm rõ tin.',
    [['동쪽 통제가 풀렸습니다', 'Hạn chế ở phía đông đã được gỡ.'],
      ['정비가 끝나서 길을 열었습니다', 'Đã mở đường vì việc chỉnh trang hoàn tất.'],
      ['도서관은 다음 달에 강좌를 재개할 예정입니다', 'Thư viện dự kiến mở lại khóa học vào tháng sau.'],
      ['강좌 날짜는 다음 주에 공지합니다', 'Tuần sau sẽ thông báo ngày học.']],
    [['강좌 재개 날짜가 이미 나왔습니까?', 'Ngày mở lại khóa học đã công bố ạ?'], ['아니요, 다음 주에 공지합니다.', 'Chưa. Tuần sau sẽ thông báo.']],
    ['도서관은 다음 달 강좌를 이미 시작했습니다', '도서관은 다음 달에 강좌를 재개할 예정입니다', 'Giữ đúng tình trạng dự kiến và mốc tháng sau.'],
    [['Tin chính ở câu thứ ba là gì?', 'Dự kiến mở lại khóa học vào tháng sau', 'Đã bắt đầu khóa học từ tuần trước', 'Đã công bố ngày học chính xác', 'Hai tín hiệu là tháng sau và dự kiến.'],
      ['Điều gì sẽ làm vào tuần sau?', 'Thông báo ngày học', 'Mở ngay lớp đầu tiên', 'Kiểm tra đường đi bộ', 'Mốc tuần sau gắn với thông báo, không phải mở lớp.']]),
  types: [
    writing('Nghe và gõ câu cho biết phía đông đã gỡ hạn chế.', '동쪽 통제가 풀렸습니다', '풀렸습니다 cho biết hạn chế đã được gỡ.'),
    writing('Điền ý thư viện dự kiến mở lại khóa học vào tháng sau. Dùng 도서관, 다음 달, 강좌 và 재개할 예정이다, văn phong -다.',
      '도서관은 다음 달에 강좌를 재개할 예정이다', 'Đây là lịch dự kiến, chưa xác định ngày học cụ thể.',
      '시설 공사로 잠시 쉬었던 프로그램이 있다. (㉠). 정확한 날짜는 다음 주에 안내한다.', ['도서관은 다음 달부터 강좌를 재개할 예정이다']),
  ] },

  { ...study('write-supporting-fact', 'Thêm một chi tiết có căn cứ vào bản tóm tắt', 'Add a sourced detail', 'writing',
    'Viết câu thứ hai bổ sung điều kiện, phạm vi hoặc một con số có nguồn.',
    'Câu đầu cho biết tin gì. Câu thứ hai làm rõ số liệu hoặc tình trạng. Nếu chỉ có ước tính, giữ từ ước tính. Nếu nguồn đính chính, dùng số liệu trong bản mới.',
    [['집계는 주말만 포함합니다', 'Thống kê chỉ gồm cuối tuần.'],
      ['첫 주말에 천 명이 왔다는 보도가 나왔습니다', 'Đã có tin rằng một nghìn người đến vào cuối tuần đầu.'],
      ['발표된 숫자는 잠정 집계입니다', 'Con số công bố là thống kê tạm thời.'],
      ['평일 방문객 수는 포함하지 않았습니다', 'Số khách ngày thường chưa được tính vào.']],
    [['지금 발표된 수치가 최종 결과입니까?', 'Số công bố bây giờ là kết quả cuối cùng ạ?'], ['아니요, 주말 집계부터 발표했습니다.', 'Chưa. Họ công bố thống kê cuối tuần trước.']],
    ['한 달에 천 명이 방문했다', '첫 주말에 천 명이 왔다고 보도했다', 'Bản tin chỉ nói cuối tuần đầu tiên. Câu tóm tắt phải giữ đúng mốc và nguồn.'],
    [['Vì sao chưa thể dùng số này cho mọi ngày?', 'Mới tính khách cuối tuần', 'Vì số đúng là không có khách', 'Mới thống kê riêng khách ngày thường', 'Câu một và câu cuối cùng chỉ phạm vi cuối tuần.'],
      ['Trạng thái của con số đã công bố là gì?', 'Thống kê tạm thời', 'Kết quả cuối cùng', 'Số dự kiến trước khi mở cửa', 'Câu thứ ba gọi đó là thống kê tạm.']]),
  lecture: lectureWithReview('Nếu chỉ có ước tính, giữ từ ước tính. Bản tin chỉ nói cuối tuần đầu tiên. Câu tóm tắt phải giữ đúng mốc và nguồn. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.'),
  types: [
    writing('Nghe và gõ câu cho biết thống kê chỉ gồm cuối tuần.', '집계는 주말만 포함합니다', '주말만 giới hạn ở cuối tuần.'),
    writing('Điền ý số khách ngày thường chưa được tính. Dùng 평일 방문객 수 và 포함하지 않았다, giữ văn phong -다.',
      '평일 방문객 수는 포함하지 않았다', 'Câu hai phải giới hạn con số ở cuối tuần.',
      '시장 측은 토요일과 일요일 자료로 임시 결과를 냈다. (㉠). 전체 결과는 다음 달에 발표한다.', ['집계에 평일 방문객 수는 포함하지 않았다']),
  ] },

  { ...study('read-updated-source', 'Đối chiếu thông báo cũ với bản đính chính', 'Check an updated notice', 'reading',
    'Giữ chi tiết đã đổi, chi tiết giữ nguyên và thông tin chưa chốt.',
    'Tìm dấu hiệu văn bản mới hơn. Bản đính chính có thể sửa đúng một mục. Đọc cả câu giữ nguyên và câu hẹn thông báo thêm trước khi kết luận.',
    [['정정 공지가 올라왔습니다', 'Thông báo đính chính đã được đăng.'],
      ['재개 날짜만 바뀌었습니다', 'Chỉ ngày mở lại được thay đổi.'],
      ['새 규칙의 시행 날짜는 그대로입니다', 'Ngày áp dụng quy định mới vẫn giữ nguyên.'],
      ['예상 인원은 시설 측의 추산입니다', 'Số người dự kiến là ước tính của đơn vị quản lý.']],
    [['정정 뒤에 이용 시간도 달라졌습니까?', 'Sau khi đính chính, giờ sử dụng có đổi không?'], ['아니요, 다시 여는 날만 바뀌었습니다.', 'Không. Chỉ ngày mở lại được đổi.']],
    ['Đã đổi cả ngày và giờ', 'Bản mới chỉ đổi ngày mở lại', 'Chỉ diễn đạt lại mục có dấu hiệu thay đổi. Các mục còn lại giữ theo nguồn.'],
    [['Chi tiết nào được sửa?', 'Ngày mở lại', 'Ngày áp dụng quy định mới', 'Số người tối đa được phép vào', 'Câu thứ hai chỉ rõ ngày mở lại.'],
      ['Số người dự kiến có phải số đã tới không?', 'Chưa, đó là số ước tính', 'Có, cơ sở đã đếm những người tới', 'Có, vì số là quy định bắt buộc', 'Câu cuối cho biết con số do đơn vị quản lý ước tính.']]),
    lecture: lectureWithReview('Bản đính chính có thể sửa đúng một mục. Chỉ diễn đạt lại mục có dấu hiệu thay đổi. Các mục còn lại giữ theo nguồn. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.'),
  },

  { ...study('write-short-brief', 'Tóm tắt một bản tin bằng hai đến ba câu', 'Write a short news brief', 'writing',
    'Tóm tắt một nguồn, giữ mốc chính và mức độ chắc chắn.',
    'Viết câu đầu nêu thay đổi chính. Câu hai bổ sung hệ quả, phạm vi hoặc thời gian. Thêm câu ba nếu cần nói điều còn chờ xác nhận. Mỗi câu phải dựa vào nguồn.',
    [['구청이 새 소식을 알렸습니다', 'Quận đã thông báo tin mới.'],
      ['보도에 따르면 공원은 일부만 개방합니다', 'Theo bản tin, công viên chỉ mở một phần.'],
      ['예상 방문객 수는 아직 추산입니다', 'Lượng khách dự kiến vẫn chỉ là ước tính.'],
      ['전체 개방 날짜는 아직 정해지지 않았습니다', 'Ngày mở toàn bộ vẫn chưa được quyết định.']],
    [['정정 공지에는 전체 개방 날짜도 있습니까?', 'Thông báo đính chính có ngày mở toàn bộ không?'], ['아니요, 일부 개방 소식만 나왔습니다.', 'Không, mới có tin mở một phần.']],
    ['공원이 모두 문을 열었습니다', '공원의 일부만 개방합니다', 'Giữ phạm vi một phần. Nếu chưa có lịch mở toàn bộ thì có thể nói rõ chưa xác định.'],
    [['Câu nêu sự kiện chính nói công viên mở thế nào?', 'Chỉ mở một phần', 'Đã mở toàn bộ', 'Đóng toàn bộ tới cuối tháng', 'Cụm chỉ một phần giới hạn phạm vi mở.'],
      ['Điều nào chưa xác định?', 'Ngày mở toàn bộ', 'Việc có thông báo hay chưa', 'Việc mở một phần có được nêu không', 'Câu cuối cho biết ngày mở toàn bộ chưa chốt.']]),
  lectureIntro: sampleIntro,
  types: [
    writing('Nghe và gõ câu nói quận đã thông báo tin mới.', '구청이 새 소식을 알렸습니다', 'Câu nêu cơ quan đưa tin và hành động đã làm.'),
    writing('Điền chi tiết ngày mở toàn bộ vẫn chưa chốt. Dùng 전체 개방 날짜 và 아직, văn phong -다.',
      '전체 개방 날짜는 아직 정해지지 않았다', 'Câu giữ thông tin chưa xác định thay vì tự điền lịch.',
      '구청은 다음 주부터 공원의 산책 구역을 일부 개방한다고 밝혔다. (㉠). 나머지 구역의 일정은 별도로 안내한다.', ['공원 전체 개방 날짜는 아직 정해지지 않았다']),
  ] },
];

type Item = ChoiceSpec | TypedSpec;
type Scene = readonly [transcript: string, translation: string];
const listen = ([ko, vi]: Scene, decision: Parameters<typeof choice>[0]) => choice(decision, ko, vi);

const bridgeAlert: Scene = [
  '하천 산책로를 이용하시는 분들께 알려 드립니다. 다리 아래 조명을 정비하는 동안 동쪽 계단의 통제가 이어집니다. 오늘 오후 여섯 시까지 서쪽 계단을 이용해 주십시오. 다리 위를 건너는 길과 자전거 도로는 평소대로 이용하실 수 있습니다.',
  'Xin thông báo tới người sử dụng đường đi bộ ven sông. Trong lúc bảo trì đèn dưới cầu, cầu thang phía đông vẫn bị hạn chế. Vui lòng đi cầu thang phía tây đến sáu giờ chiều nay. Lối qua mặt cầu và đường xe đạp vẫn dùng được như thường lệ.',
];
const branchNotice = '어린이자료실은 바닥 공사로 이번 주 목요일부터 쉽니다. 본관의 다른 자료실과 무인 반납기는 이용할 수 있습니다. 어린이자료실의 재개 일정은 공사가 끝난 뒤 공지합니다. 새 대출 규칙의 시행 날짜는 공사와 관계없이 다음 달 1일입니다.';
const day21: readonly Item[] = [
  listen(bridgeAlert, ['Thông báo này chủ yếu yêu cầu người đi bộ làm gì?', ['Dùng cầu thang phía tây trong thời gian sửa đèn', 'Tránh qua toàn bộ cây cầu trong hôm nay', 'Đi bằng đường xe đạp thay cho cả hai cầu thang', 'Chờ đèn được bật lại mới qua mặt cầu'], 'Câu có 이용해 주십시오 là chỉ dẫn, còn sửa đèn là lý do.']),
  listen(bridgeAlert, ['동쪽 계단은 언제까지 이용할 수 없습니까?', ['오늘 오후 여섯 시까지', '내일 오전 여섯 시까지', '오늘 오후 자전거 도로가 열릴 때까지', '이번 주말까지'], 'Thông báo nêu mốc sáu giờ chiều nay cho thời gian đi lối thay thế.']),
  listen(bridgeAlert, ['Thông tin nào khớp với lời thông báo?', ['Đường xe đạp vẫn sử dụng được', 'Đường qua mặt cầu cũng bị chặn', 'Cả hai cầu thang đều bị hạn chế', 'Việc bảo trì diễn ra trên đường xe đạp'], 'Câu cuối nói rõ đường xe đạp vẫn dùng như bình thường.']),
  writing('Điền chỉ dẫn “Vui lòng sử dụng cầu thang phía tây”. Dùng 서쪽 계단 và 이용해 주십시오.',
    '서쪽 계단을 이용해 주십시오', 'Thông báo yêu cầu dùng lối thay thế. Chỉ nêu lối đã chỉ định.',
    '조명 공사로 동쪽 계단을 닫습니다. 오후 여섯 시까지 (㉠). 자전거 도로는 이용하실 수 있습니다.', ['서쪽 계단으로 가 주십시오']),
  choice(['어린이자료실은 언제부터 쉽니까?', ['이번 주 목요일부터', '다음 달 1일부터', '공사가 끝난 뒤부터', '이번 주 화요일부터'], 'Câu đầu đặt mốc tạm nghỉ vào thứ Năm tuần này.'], branchNotice),
  choice(['Nơi hoặc dịch vụ nào vẫn sử dụng được?', ['Máy trả sách tự động', 'Phòng tài liệu trẻ em', 'Khu vực sàn đang thi công', 'Phòng trẻ em và mọi phòng khác'], 'Câu hai nêu máy trả tự động vẫn hoạt động cùng các phòng khác.'], branchNotice),
  writing('Điền câu “Lịch mở lại phòng tài liệu trẻ em sẽ công bố sau khi công việc kết thúc”. Dùng 어린이자료실, 재개 일정, 공사가 끝난 뒤 và 공지합니다.',
    '어린이자료실의 재개 일정은 공사가 끝난 뒤 공지합니다', 'Mốc này là lúc công bố lịch. Chưa có ngày mở phòng cụ thể.', undefined,
    ['어린이자료실 재개 일정은 공사가 끝난 뒤 공지합니다']),
  choice(['새 대출 규칙의 시행 날짜에 대한 설명으로 맞는 것을 고르십시오.', ['공사와 관계없이 다음 달 1일입니다', '어린이자료실이 다시 여는 날로 미뤄졌습니다', '바닥 공사가 시작되는 목요일입니다', '아직 정해지지 않았습니다'], 'Câu cuối tách ngày áp dụng quy định khỏi công trình.'], branchNotice),
  choice(['Tiêu đề nào phù hợp với toàn bộ thông báo?', ['Phòng tài liệu trẻ em tạm nghỉ do sửa sàn', 'Thư viện đóng toàn bộ từ thứ Năm', 'Thư viện hoãn quy định mượn mới', 'Phòng trẻ em công bố ngày mở cửa chính thức'], 'Tiêu đề đúng giữ phạm vi phòng trẻ em và tình trạng tạm nghỉ.'], branchNotice),
  writing('Viết ý “Các phòng khác của tòa chính vẫn sử dụng được”. Dùng 본관, 다른 자료실 và 이용할 수 있습니다.',
    '본관의 다른 자료실은 이용할 수 있습니다', 'Giữ phạm vi ở các phòng khác của tòa chính.', undefined, ['본관의 다른 자료실을 이용할 수 있습니다']),
];

const nightBus: Scene = [
  '시 교통과에 따르면 금요일부터 밤 열한 시 버스가 한 대 더 다닙니다. 지난주 처음 나온 보도와 달리 이 버스는 금요일과 토요일에만 운행합니다. 교통과는 첫 주 운행이 끝난 뒤 이용객 집계를 발표할 예정입니다. 지금은 아직 실제 이용객 수가 나오지 않았습니다.',
  'Theo phòng giao thông thành phố, từ thứ Sáu sẽ có thêm một chuyến xe buýt lúc mười một giờ đêm. Khác với tin đầu tiên tuần trước, chuyến này chỉ chạy thứ Sáu và thứ Bảy. Phòng giao thông dự kiến công bố thống kê khách sau tuần đầu. Hiện chưa có lượng khách thực tế.',
];
const poolNews = '구청은 안전 정비를 마친 뒤 구립 수영장 바깥 통제를 해제했다. 수영 강습의 재개 일정은 아직 정해지지 않았다. 한 지역 신문은 지난 기사에서 강습이 월요일부터 다시 열린다고 썼으나 오늘 정정 기사를 냈다. 구청은 새 예약 규칙의 시행 시점도 추후 알리겠다고 밝혔다.';
const day22: readonly Item[] = [
  listen(nightBus, ['Thay đổi được nêu ở đầu bản tin là gì?', ['Có thêm một chuyến xe buýt lúc 11 giờ đêm', 'Tất cả xe đêm sẽ giãn cách thêm một giờ', 'Chuyến 11 giờ đêm sẽ dừng từ thứ Sáu', 'Phòng giao thông đã công bố tổng số khách'], 'Câu đầu xác định thêm một chuyến 11 giờ đêm.']),
  listen(nightBus, ['새 버스의 운행일을 고르십시오.', ['금요일과 토요일', '토요일과 일요일', '평일 저녁마다', '금요일부터 매일'], 'Câu hai dùng -에만 để giới hạn hai ngày chạy.']),
  listen(nightBus, ['Vì sao hiện chưa thể so lượng khách thực tế?', ['Chưa có kết quả thống kê khách đi chuyến mới', 'Thống kê chỉ gồm số khách Chủ nhật', 'Thành phố hủy công bố thống kê', 'Đài chỉ đọc số lượng xe của tháng trước'], 'Câu cuối nói chưa có số thực tế. Thống kê dự kiến công bố sau tuần đầu.']),
  writing('Điền câu tóm tắt chuyến xe chỉ chạy thứ Sáu và thứ Bảy. Dùng 금요일과 토요일, -에만 và 운행하다, viết trang trọng.',
    '이 버스는 금요일과 토요일에만 운행합니다', 'Giữ cả hai ngày và giới hạn chỉ hai ngày đó.', '시에서는 밤 열한 시 버스를 한 대 더 마련했습니다. (㉠). 다른 요일의 시간표는 그대로입니다.', ['금요일과 토요일에만 이 버스가 운행합니다']),
  choice(['구청의 발표와 같은 것을 고르십시오.', ['수영장 바깥 통제는 이미 해제했다', '강습을 월요일부터 재개하기로 했다', '예약 규칙의 시행 시점을 함께 발표했다', '정비를 시작하려고 통제 구역을 넓혔다'], 'Câu đầu báo đã dỡ hạn chế bên ngoài sau khi bảo trì.'], poolNews),
  choice(['Tờ báo đính chính thông tin gì?', ['Lịch mở lại lớp bơi', 'Việc dỡ hạn chế bên ngoài', 'Tên đơn vị quản lý hồ bơi', 'Giá mỗi buổi học'], 'Bài cũ nói lớp mở lại thứ Hai. Bản tin hiện chưa có lịch lớp.'], poolNews),
  writing('Điền câu nói lịch mở lại lớp bơi vẫn chưa chốt. Dùng 강습 재개 일정 và 아직, văn phong -다.',
    '강습 재개 일정은 아직 정해지지 않았다', 'Thông tin chỉ xác nhận chưa quyết định, không tự đưa một ngày.', undefined, ['강습의 재개 일정은 아직 정해지지 않았다']),
  choice(['Tiêu đề nào chính xác nhất?', ['Bãi ngoài hồ bơi hết hạn chế, lịch lớp còn chờ', 'Lớp bơi chính thức học lại thứ Hai', 'Quận chốt lịch và áp quy định đặt chỗ mới', 'Hồ bơi bắt đầu đóng cửa để bảo trì'], 'Tiêu đề giữ trạng thái của hai việc riêng.'], poolNews),
  choice(['Tin nào còn chờ được cơ quan quản lý công bố?', ['Thời điểm áp dụng quy định đặt chỗ mới', 'Địa điểm hồ bơi', 'Việc bảo trì đã xong hay chưa', 'Tên tờ báo địa phương'], 'Câu cuối nói sẽ thông báo thời điểm áp dụng sau.'], poolNews),
  writing('Viết ý “Tờ báo đã đăng bài đính chính”. Dùng 신문, 정정 기사 và 내다 theo văn phong -다.',
    '신문은 정정 기사를 냈다', 'Chủ thể đăng đính chính là tờ báo.', undefined, ['신문에서 정정 기사를 냈다', '신문이 정정 기사를 냈다']),
];

const archiveReport: Scene = [
  '시 기록관은 다음 달부터 주말에도 사진 전시실을 엽니다. 두 달 동안 시범 운영한 뒤 이용 상황을 살펴볼 예정입니다. 기록관이 예상하는 주말 방문객은 하루 오십 명 정도입니다. 이 수치는 실제 집계가 아니라 운영을 준비할 때 쓴 추산입니다.',
  'Từ tháng sau, kho lưu trữ thành phố sẽ mở phòng triển lãm ảnh cả cuối tuần. Đơn vị dự kiến vận hành thử hai tháng rồi xem tình hình sử dụng. Họ dự kiến khoảng năm mươi khách mỗi ngày cuối tuần. Đây là số ước tính dùng để chuẩn bị, chưa phải số thống kê thực tế.',
];
const onePark = '시는 꽃길 정비가 끝난 공원 북쪽을 토요일부터 다시 연다고 밝혔다. 남쪽 통제는 다음 주에도 계속된다. 재개 안내의 첫 게시물에는 두 구역이 모두 열린다고 적혀 있었으나 곧 정정했다. 입장 시간은 개방된 구역에서도 오전 아홉 시부터로 이전과 같다.';
const day23: readonly Item[] = [
  listen(archiveReport, ['Chọn câu tóm tắt đúng thay đổi chính.', ['Từ tháng sau phòng triển lãm ảnh mở cả cuối tuần', 'Từ tháng sau chỉ mở đúng cuối tuần', 'Phòng triển lãm đã dừng thử nghiệm cuối tuần', 'Kho lưu trữ đã mở mọi phòng cả cuối tuần'], 'Câu đầu nói mở thêm cuối tuần cho phòng ảnh.']),
  listen(archiveReport, ['방문객 수치에 대한 설명으로 맞는 것을 고르십시오.', ['운영을 준비하며 계산한 예상 인원입니다', '두 달 동안 집계한 실제 인원입니다', '주말 이틀의 인원을 합한 결과입니다', '하루에 입장할 수 있는 최대 인원입니다'], 'Câu cuối đối chiếu thống kê thực tế với ước tính.']),
  choice(['Chọn tiêu đề có giữ trạng thái “sẽ làm thử”.', ['기록관 사진 전시실, 주말 개방 시범 운영 예정', '기록관, 주말 시범 운영 두 달 만에 종료', '기록관, 주말 방문객 최종 통계 발표', '기록관 전시실, 주말 개방 전면 취소'], '시범 운영 예정 báo sắp vận hành thử.']),
  writing('Viết câu tóm tắt “Kho lưu trữ thành phố sẽ mở phòng triển lãm ảnh cả cuối tuần từ tháng sau”. Dùng 시 기록관, 다음 달부터, 주말에도 và 사진 전시실.',
    '시 기록관은 다음 달부터 주말에도 사진 전시실을 연다', 'Dùng 주말에도 để giữ nghĩa cả cuối tuần.', undefined,
    ['다음 달부터 시 기록관은 주말에도 사진 전시실을 연다', '시 기록관은 다음 달부터 주말에도 사진 전시실을 열 예정이다']),
  choice(['Công viên mở phần nào từ thứ Bảy?', ['Phần phía bắc', 'Phần phía nam', 'Cả hai phần', 'Chưa mở phần nào'], 'Câu đầu nêu phần phía bắc đã chỉnh trang xong.'], onePark),
  choice(['정정된 내용과 같은 것을 고르십시오.', ['남쪽은 다음 주에도 이용이 제한된다', '남쪽도 토요일부터 개방한다', '입장 시간이 오전 열 시로 바뀐다', '북쪽 정비가 다음 주에 시작된다'], 'Câu hai nói hạn chế phía nam tiếp tục tuần sau.'], onePark),
  writing('Điền “Phía nam vẫn bị hạn chế trong tuần sau”. Dùng 남쪽 통제, 다음 주에도 và 계속되다, văn phong -다.',
    '남쪽 통제는 다음 주에도 계속된다', 'Phía bắc mở lại. Phía nam giữ hạn chế qua tuần sau.', '북쪽 산책 구역을 토요일부터 개방한다. (㉠). 남쪽 개방 일정은 별도로 안내한다.', ['남쪽의 통제는 다음 주에도 계속된다']),
  choice(['Mục nào giữ nguyên sau bản đính chính?', ['Giờ được vào từ chín giờ sáng', 'Cả hai khu cùng mở thứ Bảy', 'Khu nam hết hạn chế từ tuần sau', 'Công viên tiếp tục đóng toàn bộ'], 'Câu cuối nói giờ vào vẫn như trước.'], onePark),
  choice(['Cặp thông tin nào tạo bản tóm tắt đúng?', ['Phía bắc mở lại thứ Bảy, phía nam vẫn hạn chế', 'Phía nam mở thứ Bảy, phía bắc chưa sửa xong', 'Cả hai khu mở thứ Bảy nhưng phải tới sau mười giờ', 'Công viên đổi giờ vào và chưa nêu khu nào mở'], 'Tóm tắt dựa trên bản đã đính chính.'], onePark),
  writing('Viết câu cho biết lượng khách được ước tính khoảng 50 người một ngày. Dùng 하루 và dạng bị động của động từ tạo từ danh từ 추산. Viết theo văn phong -다.',
    '방문객 수는 하루 오십 명 정도로 추산된다', '정도로 추산된다 giữ tính chất ước tính và đơn vị mỗi ngày.',
    undefined, ['하루 방문객 수는 오십 명 정도로 추산된다', '방문객은 하루 오십 명 정도로 추산된다']),
];

const rainVenue: Scene = [
  '오늘 오후 야외 공연은 비가 많이 올 것으로 예상되어 시민회관 소극장에서 진행합니다. 시작 시간은 예정대로 두 시입니다. 어제 방송된 보도에서는 공연이 취소된다고 했지만 주최 측에서 바로 정정했습니다. 야외 공연 입구 통제와 무대 정비가 끝나는 시점은 따로 알려 드리겠습니다.',
  'Buổi diễn ngoài trời chiều nay được chuyển vào nhà hát nhỏ của hội quán vì dự báo mưa lớn. Giờ bắt đầu vẫn là hai giờ. Bản tin hôm qua nói chương trình bị hủy, nhưng ban tổ chức đã đính chính ngay. Thời điểm kết thúc hạn chế ở lối vào và công việc sửa sang sân khấu ngoài trời sẽ được thông báo riêng.',
];
const eveningLab = '시는 청소년 실습실의 저녁 운영을 다음 주부터 재개한다. 첫 달에는 수요일과 금요일에만 저녁 여덟 시까지 문을 연다. 예약제 시행 날짜는 다음 달 1일이지만 그 전에는 현장에서 이름을 적고 이용할 수 있다. 이용자 집계는 운영 첫 달이 끝난 뒤 안내한다.';
const marketBrief = '구청은 폐창고를 고쳐 주민 시장을 열었다. 첫날 방문객 수는 약 육백 명으로 추산된다. 주최 측은 아직 정확한 집계가 끝나지 않았다고 밝혔다. 따라서 육백 명이라는 숫자를 (㉠). 전체 통계는 주말이 지나면 공개할 예정이므로, 최종 인원을 알려면 (㉡).';
const ticketReport: Scene = [
  '독서 축제의 신청 방식이 바뀝니다. 다음 주부터 단체는 방문 전에 홈페이지로 신청해야 합니다. 개인 방문객은 지난해처럼 현장에서 신청하시면 됩니다. 첫 보도에는 모든 방문객이 미리 신청해야 한다고 나왔으나, 주최 측은 단체만 해당한다고 정정했습니다.',
  'Cách đăng ký lễ hội đọc sách sẽ thay đổi. Từ tuần sau, các đoàn cần đăng ký trên trang web trước khi tới. Khách đi riêng vẫn đăng ký tại chỗ như năm ngoái. Bản tin đầu nói tất cả khách phải đăng ký trước, nhưng ban tổ chức đã đính chính rằng quy định chỉ áp dụng cho các đoàn.',
];
const parkingHeadline = '주말 장터, 첫 달 주차 구역 일부만 개방';
const marketParking = '구는 주말 장터가 열리는 첫 달에만 동쪽 주차장 일부를 쓸 수 있도록 하기로 했다. 서쪽 주차장의 정비는 그 후에 시작된다. 동쪽 주차장의 전체 개방 일정이나 추가 주차장 배정 여부는 아직 발표하지 않았다.';

const checkpoint: readonly Item[] = [
  listen(rainVenue, ['공연에 관한 최신 안내와 같은 것을 고르십시오.', ['시민회관 소극장에서 두 시에 시작합니다', '비가 올 것으로 예상되어 공연을 취소했습니다', '공연 장소는 그대로이고 시작 시간만 늦췄습니다', '정비가 끝날 때까지 공연 날짜가 정해지지 않았습니다'], 'Thông báo mới nói đổi địa điểm và giữ giờ bắt đầu.']),
  listen(rainVenue, ['Bản tin hôm qua sai ở điểm nào?', ['Nói buổi diễn bị hủy', 'Nói bắt đầu lúc hai giờ', 'Nói dự báo có mưa', 'Nói địa điểm là hội quán'], 'Câu ba nói ban tổ chức đã đính chính thông tin hủy.']),
  writing('Điền “Buổi diễn bắt đầu lúc hai giờ như dự kiến”. Dùng 공연, 예정대로 và 두 시, viết trang trọng.',
    '공연은 예정대로 두 시에 시작합니다', 'Thay đổi địa điểm, giữ mốc hai giờ.', '공연 장소를 실내로 옮겼습니다. (㉠). 표는 바꾸실 필요가 없습니다.', ['공연은 두 시에 예정대로 시작합니다']),
  listen(rainVenue, ['Điều nào vẫn chưa được công bố?', ['Khi nào hạn chế ở lối vào ngoài trời kết thúc', 'Phòng nào tổ chức buổi diễn', 'Giờ bắt đầu buổi diễn', 'Thông tin hủy ban đầu có chính xác không'], 'Câu cuối hẹn báo riêng khi nào hạn chế kết thúc.']),
  choice(['청소년 실습실은 첫 달에 언제 저녁 여덟 시까지 엽니까?', ['수요일과 금요일', '화요일과 목요일', '평일마다', '토요일과 일요일'], 'Hai ngày được nêu ở câu thứ hai.'], eveningLab),
  choice(['Trong thời gian chưa áp dụng đặt trước, người tới cần làm gì?', ['Ghi tên ở chỗ sử dụng', 'Đặt chỗ qua mạng', 'Đợi công bố thống kê mới được vào', 'Gọi quản lý để xin chỗ riêng'], 'Câu ba hướng dẫn ghi tên tại chỗ trước khi áp dụng đặt trước.'], eveningLab),
  writing('Điền “Trước đó có thể ghi tên tại chỗ để sử dụng”. Dùng 현장, 이름 và đuôi chỉ khả năng, giữ văn phong -다.',
    '현장에서 이름을 적고 이용할 수 있다', 'Chỗ trống mô tả đúng quy trình trước khi áp dụng đặt chỗ.', '다음 달 1일부터 예약제를 시행한다. 그 전에는 (㉠).', ['현장에서 이름을 적은 뒤 이용할 수 있다']),
  choice(['Thông tin nào sẽ được công bố sau tháng vận hành đầu tiên?', ['Kết quả thống kê người sử dụng', 'Ngày hoạt động của thứ Tư tuần sau', 'Lịch áp dụng đặt chỗ', 'Cách vào phòng khi chưa cần đặt'], 'Câu cuối đặt việc thông báo thống kê sau tháng đầu.'], eveningLab),
  writing('Điền ㉠ sau 육백 명이라는 숫자를. Nêu rằng không thể xem là số đã xác nhận. Dùng 확정된 수치 và 볼 수 없다, văn phong -다.',
    '확정된 수치로 볼 수 없다', 'Sáu trăm là ước tính. Việc đếm chính xác chưa hoàn tất.', marketBrief,
    ['확정된 수치라고 볼 수 없다', '확정된 수치로 보기 어렵다']),
  choice(['첫날 방문객 수에 대해 확인할 수 있는 것을 고르십시오.', ['약 육백 명으로 추산된다', '이미 정확히 육백 명으로 확정되었다', '주말 사흘 동안의 인원이다', '아직 아무런 추산도 없다'], 'Con số khoảng sáu trăm chỉ là ước tính của ngày đầu.'], marketBrief),
  choice(['Tiêu đề nào phù hợp với ý chính đoạn tin?', ['Mở chợ dân cư tại kho cũ, ngày đầu ước tính khoảng 600 khách', 'Chợ tại kho cũ công bố kết quả cuối tuần là đúng 600 khách', 'Kho cũ sắp được lựa chọn làm chợ dân cư', 'Quận đóng chợ sau ngày đầu vì không có thống kê'], 'Tin chính là đã mở chợ, kèm số ước tính của ngày đầu.'], marketBrief),
  writing('Điền ㉡ sau 최종 인원을 알려면. Nêu rằng cần đợi thông báo thống kê toàn bộ. Dùng 전체 통계, 공개 và 기다려야 한다.',
    '전체 통계 공개를 기다려야 한다', 'Kết nối nhu cầu biết số cuối cùng với bản đầy đủ sẽ công bố sau cuối tuần.', marketBrief,
    ['전체 통계가 공개될 때까지 기다려야 한다', '전체 통계 발표를 기다려야 한다']),
  listen(ticketReport, ['사전에 신청해야 하는 사람을 고르십시오.', ['단체 방문객', '모든 방문객', '개인 방문객만', '작년에 현장에 방문한 사람만'], 'Chỉ các đoàn thuộc diện phải đăng ký trước.']),
  listen(ticketReport, ['Khách đi riêng năm nay đăng ký bằng cách nào?', ['Đăng ký tại chỗ như năm ngoái', 'Đăng ký trên trang web trước khi tới', 'Đăng ký qua trưởng đoàn', 'Đợi thay đổi lần nữa mới đăng ký được'], '현장에서 và 지난해처럼 giữ nguyên cách cho khách đi riêng.']),
  writing('Viết “Từ tuần sau các đoàn phải đăng ký trước”. Dùng 다음 주부터 và nêu rõ áp dụng với khách theo đoàn.',
    '다음 주부터 단체는 미리 신청해야 합니다', 'Quy định áp dụng từ tuần sau và chỉ cho khách theo đoàn.', undefined,
    ['단체는 다음 주부터 미리 신청해야 합니다', '다음 주부터 단체 방문객은 미리 신청해야 합니다']),
  choice([`제목과 같은 내용의 기사를 고르십시오. “${parkingHeadline}”`, ['장터는 첫 달 동안 주차 공간을 일부만 제공한다', '장터는 첫 달부터 모든 주차 공간을 열었다', '장터는 첫 달 동안 주차장을 전부 닫는다', '장터는 첫 달이 지난 뒤 처음으로 주차 공간 일부를 제공한다'], 'Tiêu đề nêu hai giới hạn. Chỉ một phần chỗ đỗ, và trong tháng đầu.']),
  choice(['Phần nào có thể sử dụng trong tháng đầu?', ['Một phần bãi phía đông', 'Cả bãi phía đông', 'Bãi phía tây đang bảo trì', 'Cả hai bãi'], 'Câu đầu nói 동쪽 주차장 일부.'], marketParking),
  choice(['아직 발표하지 않은 정보를 고르십시오.', ['동쪽 주차장 전체 개방 일정', '첫 달에 주차할 수 있는 구역', '장터가 열리는 요일', '서쪽 주차장 정비가 첫 달 이후에 시작된다는 사실'], 'Câu cuối nói chưa công bố ngày mở toàn bộ bãi phía đông.'], marketParking),
  writing('Điền câu chi tiết “Lịch mở toàn bộ bãi phía đông chưa được công bố”. Dùng 동쪽 주차장, 전체 개방 일정, 아직 và 발표되지 않았다.',
    '동쪽 주차장 전체 개방 일정은 아직 발표되지 않았다', 'Giữ trạng thái chưa công bố thay vì tự điền ngày mở.',
    '첫 달에는 일부 공간만 이용할 수 있다. (㉠). 전체 개방 날짜가 정해지면 따로 알리기로 했다.', ['동쪽 주차장의 전체 개방 일정은 아직 발표되지 않았다']),
  listen(ticketReport, ['Ban tổ chức sửa gì trong bản tin đầu tiên?', ['Phạm vi người phải đăng ký trước', 'Ngày bắt đầu lễ hội', 'Địa điểm đăng ký của khách đi riêng', 'Tên trang web dùng để đăng ký'], 'Bản đầu nói mọi người phải đăng ký trước. Bản đính chính giới hạn quy định ở các đoàn.']),
];

const patterns = [
  'N(으)로 để nêu lý do. V-아/어 주십시오 cho chỉ dẫn công cộng.',
  'N부터/까지 cho mốc. N만 và N은 그대로 để nhìn phạm vi thay đổi.',
  'N에 따르면 đặt nguồn. N만 giới hạn số đối tượng hoặc kỳ thống kê.',
  'Tiêu đề có thể lược tiểu từ. 검토, 예정, 시작 cho ba trạng thái khác nhau.',
  '[Chủ thể] + [mốc] + [thay đổi chính]. V-(으)ㄹ 예정이다 cho kế hoạch.',
  'N에 따르면 và N은/는 아직 để bổ sung nguồn, phạm vi và mức độ chắc chắn.',
  'N만 바뀌었다, N은 그대로이다 để phân biệt điều đổi và điều giữ nguyên.',
  'N에 따르면 → sự kiện chính → chi tiết có căn cứ. 아직 và 추산 giữ giới hạn của nguồn.',
];

const assessments = prepareGradeThreeAssessments(21, [day21, day22, day23, checkpoint]);

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u6.ts',
  authoredAt: '2026-12-14T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 6, startDay: 21,
  title: 'Tin ngắn và thông báo công cộng', en: 'Short news and public announcements',
  goals: [
    'Nghe thông báo để tìm hành động cần làm, rồi kiểm tra thời điểm và phạm vi.',
    'Nối tiêu đề với bản tin và so bản cũ với đính chính. Phân biệt kế hoạch, ước tính và kết quả thực tế.',
    'Tóm tắt một nguồn bằng hai đến ba câu có căn cứ và điền hai chỗ trống theo mạch đoạn đọc.',
  ],
  specs: lessons,
  assessment: assessments,
  vocabulary: gradeThreeVocabulary(6),
  narrationChunks: text => text.split('\n\n').flatMap(splitLecture),
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
