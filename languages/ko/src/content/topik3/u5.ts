import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

const unitId = 'ko:unit:topik3-5';
const prefix = 's3u5';

// The lesson specs and assessments below define the practices, quests, tests, and days of this chặng.
const lessons: readonly LessonSpec[] = [
  study('hear-interruption', 'Nghe việc đang làm thì có chuyện xen vào', 'Listen for an interruption', 'listening',
    'Tìm hành động đang diễn ra và điều xảy ra giữa chừng.',
    'Nghe vế đầu để biết việc đang làm. Vế sau nói việc xen vào. Đừng hiểu là người nói đã làm xong việc đầu.',
    [['안내문 두 장이 달라서 혼선이 생겼어요', 'Hai tờ hướng dẫn khác nhau nên có sự nhầm lẫn.'],
      ['시간을 잘못 적는 착오가 있었어요', 'Đã có nhầm lẫn khi ghi giờ.'],
      ['참가자에게 전화를 하다가 배터리가 다 됐어요', 'Tôi đang gọi cho người tham gia thì điện thoại hết pin.'],
      ['전화를 마친 뒤에 새 안내문을 보냈어요', 'Tôi gửi thông báo mới sau khi gọi xong.']],
    [['어떻게 전화가 끊겼어요?', 'Sao cuộc gọi bị ngắt vậy?'], ['통화하다가 배터리가 다 됐어요.', 'Tôi đang gọi thì hết pin.']],
    ['전화를 마친 뒤에 배터리가 다 됐어요', '전화를 하다가 배터리가 다 됐어요', 'Câu đầu đặt sự cố sau khi gọi xong. Câu sau đặt sự cố trong lúc gọi.'],
    [['Trong câu thứ ba, điện thoại hết pin vào lúc nào?', 'Trong lúc gọi người tham gia', 'Trước khi định gọi', 'Sau khi gọi xong', '하다가 đánh dấu thời điểm đang gọi.'],
      ['Câu cuối cho biết người nói làm gì sau cuộc gọi?', 'Gửi thông báo mới', 'Sửa pin điện thoại', 'Ghi lại giờ gọi', '마친 뒤에 đặt việc gửi sau lúc gọi xong.']]),

  study('read-timeline', 'Đọc dòng thời gian của một sự cố', 'Read a timeline of events', 'reading',
    'Sắp đúng mốc xảy ra, lúc phát hiện và lúc xử lý.',
    'Tìm các cụm sau khi, đến lúc và mới biết. Một sự cố có thể đã xảy ra từ trước khi người viết nhận ra. Gắn từng mốc với một hành động cụ thể.',
    [['카드 분실 사실은 점심시간에 알았습니다', 'Tôi phát hiện mất thẻ vào giờ ăn trưa.'],
      ['오전에는 사무실에서 카드를 사용했습니다', 'Buổi sáng tôi đã dùng thẻ ở văn phòng.'],
      ['카드가 없다는 것을 알고 나서 분실 신고를 했습니다', 'Sau khi biết không còn thẻ, tôi đã báo mất.'],
      ['파일 복구는 오후에 끝났습니다', 'Việc khôi phục tệp hoàn tất vào buổi chiều.']],
    [['카드가 없는 것을 언제 알았습니까?', 'Anh phát hiện không có thẻ lúc nào?'], ['점심시간에 가방을 확인하고 알았습니다.', 'Tôi biết lúc kiểm tra túi vào giờ trưa.']],
    ['카드를 점심시간에 잃어버렸습니다', '카드가 없다는 사실을 점심시간에 알았습니다', 'Văn bản cho biết giờ phát hiện. Chưa có căn cứ kết luận thẻ biến mất đúng lúc ấy.'],
    [['Lúc nào người viết biết không còn thẻ?', 'Giờ ăn trưa', 'Buổi sáng lúc sử dụng thẻ', 'Buổi chiều lúc khôi phục xong tệp', '알았습니다 đi với mốc giờ trưa.'],
      ['Người viết báo mất vào lúc nào?', 'Sau khi phát hiện không có thẻ', 'Trước khi kiểm tra túi', 'Trước khi dùng thẻ buổi sáng', '알고 나서 đặt bước báo mất sau lúc biết.']]),

  study('hear-unexpected-cause', 'Nghe nguyên nhân gây kết quả ngoài ý muốn', 'Listen for an unexpected cause', 'listening',
    'Tách lý do dẫn tới trục trặc khỏi bước xử lý sau đó.',
    'Mẫu này thường nối nguyên nhân với kết quả bất ngờ hoặc bất lợi. Tìm cả hai vế rồi mới chọn đáp án. Sau đó nghe xem người nói có kể cách xử lý không.',
    [['이름 누락이 확인됐어요', 'Đã xác nhận một cái tên bị bỏ sót.'],
      ['수정본을 담당자에게 보냈어요', 'Tôi đã gửi bản chỉnh sửa cho người phụ trách.'],
      ['주소를 잘못 적는 바람에 자료가 돌아왔어요', 'Do ghi nhầm địa chỉ nên tài liệu bị gửi trả lại.'],
      ['주소를 다시 확인한 뒤에 자료를 보냈어요', 'Tôi đã gửi tài liệu sau khi kiểm tra lại địa chỉ.']],
    [['자료가 왜 돌아왔어요?', 'Vì sao tài liệu bị gửi trả lại?'], ['주소를 잘못 적었어요. 지금 다시 확인하고 있어요.', 'Tôi ghi nhầm địa chỉ. Giờ tôi đang kiểm tra lại.']],
    ['자료가 돌아오는 바람에 주소를 잘못 적었어요', '주소를 잘못 적는 바람에 자료가 돌아왔어요', 'Ghi sai địa chỉ là nguyên nhân có trước. Tài liệu bị trả lại là kết quả.'],
    [['Vì sao tài liệu bị trả lại trong câu thứ ba?', 'Địa chỉ được ghi sai', 'Người phụ trách đã nghỉ', 'Một tên bị sót trong danh sách', 'Vế trước 바람에 nói địa chỉ bị ghi sai.'],
      ['Ở câu cuối, trước khi gửi lại người nói làm gì?', 'Kiểm tra lại địa chỉ', 'Đổi người phụ trách', 'In lại danh sách người tham gia', '다시 확인한 뒤에 cho biết đã kiểm tra lại trước khi gửi.']]),

  { ...study('read-problem-response', 'Đọc bản ghi xử lý sai sót', 'Read an incident report', 'reading',
    'So sánh sự việc đã xử lý với kế hoạch tránh lặp lại.',
    'Dấu hiệu từ nay hoặc từ tuần sau có thể dẫn vào kế hoạch. So từng mốc trước khi suy ra tình trạng hiện tại.',
    [['경위를 설명했습니다', 'Tôi đã giải thích diễn biến dẫn tới sự việc.'],
      ['잘못 보낸 알림을 어제 바로잡았습니다', 'Hôm qua chúng tôi đã đính chính thông báo gửi nhầm.'],
      ['같은 실수의 재발을 막으려고 다음 주부터 발송 전에 확인하기로 했습니다', 'Để lỗi tương tự không tái diễn, chúng tôi quyết định từ tuần sau sẽ kiểm tra trước khi gửi.'],
      ['새 절차의 효과는 아직 알 수 없습니다', 'Hiện chưa biết hiệu quả của quy trình mới.']],
    [['새로운 확인 절차를 이미 쓰고 있습니까?', 'Anh chị đã áp dụng quy trình kiểm tra mới chưa?'], ['아니요, 다음 주부터 시작합니다.', 'Chưa. Chúng tôi bắt đầu từ tuần sau.']],
    ['이미 새 절차를 적용했습니다', '다음 주부터 새 절차를 적용하기로 했습니다', 'Đã quyết định và đã áp dụng là hai mốc khác nhau.'],
    [['Việc nào đã hoàn thành từ hôm qua?', 'Đính chính thông báo gửi nhầm', 'Áp dụng quy trình kiểm tra mới', 'Đo hiệu quả của quy trình mới', '바로잡았습니다 đi với 어제.'],
      ['Chưa thể kết luận điều gì?', 'Quy trình mới có hiệu quả hay không', 'Thông báo đã được đính chính hay chưa', 'Ai đã giải thích sự việc', '아직 알 수 없습니다 giới hạn kết luận về hiệu quả.']]),
    lecture: [
      'So sánh sự việc đã xử lý với kế hoạch tránh lặp lại. Dấu hiệu từ nay hoặc từ tuần sau có thể dẫn vào kế hoạch. So từng mốc trước khi suy ra tình trạng hiện tại. Đã quyết định và đã áp dụng là hai mốc khác nhau. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.',
      'Mỗi lần luyện chỉ đổi một chi tiết, chẳng hạn người thực hiện hoặc mốc thời gian, để tự kiểm xem kết luận có cần đổi theo không. Bây giờ nghe từng câu mẫu. Sau đó nhìn mục tiêu ở đầu bài và kiểm lại xem câu trả lời của mình đã đủ ý hay chưa.',
    ].join(' '),
  },

  { ...study('write-missing-event', 'Viết câu kể sự việc xen vào', 'Write an interrupted event', 'writing',
    'Viết hai vế theo thứ tự đang làm rồi có việc xen vào.',
    'Mở câu bằng việc đang làm. Sau đó nêu điều xen vào. Nếu đề đã có dấu chấm, chỉ điền nội dung còn thiếu.',
    [['인쇄하다가 종이가 떨어졌습니다', 'Tôi đang in thì hết giấy.'],
      ['표를 고치다가 이름 누락을 발견했습니다', 'Tôi đang sửa bảng thì phát hiện một cái tên bị bỏ sót.'],
      ['발표 연습을 하다가 갑자기 마이크가 꺼졌습니다', 'Tôi đang tập thuyết trình thì mic đột nhiên tắt.'],
      ['마이크를 바꾼 뒤에 연습을 계속했습니다', 'Tôi tiếp tục luyện tập sau khi đổi mic.']],
    [['연습은 왜 멈췄습니까?', 'Vì sao buổi tập dừng lại?'], ['연습하다가 마이크가 꺼졌습니다.', 'Đang tập thì mic tắt.']],
    ['마이크가 꺼진 뒤에 발표 연습을 시작했습니다', '발표 연습을 하다가 마이크가 꺼졌습니다', 'Nếu mic tắt giữa lúc tập, hãy mở đầu bằng việc đang tập.'],
    [['Việc nào đang diễn ra khi hết giấy?', 'Đang in', 'Sửa một bảng', 'Thay mic', 'Vế đầu là việc đang in.'],
      ['Sau lúc đổi mic, việc tập ra sao?', 'Được tiếp tục', 'Mới bắt đầu lần đầu', 'Bị hủy hoàn toàn', '계속했습니다 cho biết hành động tiếp tục.']]),
  types: [
    writing('Nghe và gõ lại câu kể đang in thì hết giấy.', '인쇄하다가 종이가 떨어졌습니다', '인쇄하다가 cho biết việc in đang diễn ra.'),
    writing('Điền câu “Đang sửa bảng thì tôi thấy một lỗi khác”. Dùng 표를 고치다, 다른 오류를 발견하다 và -다가.',
      '표를 고치다가 다른 오류를 발견했습니다', 'Việc sửa bảng xảy ra trước và còn đang diễn ra lúc thấy lỗi.',
      '오후에 표를 다시 확인했습니다. (㉠). 그래서 틀린 곳을 두 군데 고쳤습니다.', ['표를 고치다가 또 다른 오류를 발견했습니다']),
  ] },

  { ...study('write-consequence', 'Viết kết quả và cách đã xử lý', 'Write the consequence and response', 'writing',
    'Tách sự cố gây hậu quả khỏi việc đã làm để xử lý.',
    'Kể nguyên nhân và hậu quả ngoài ý muốn. Sang câu sau, dùng từ nối nên hoặc vì vậy nếu cần chuyển sang việc khắc phục. Giữ nhất quán về thời và văn phong.',
    [['다른 파일을 보냈습니다', 'Tôi đã gửi nhầm tệp.'],
      ['그래서 수정본을 다시 첨부했습니다', 'Vì vậy tôi đã đính kèm lại bản chỉnh sửa.'],
      ['보내기 전에 파일 이름을 확인했습니다', 'Tôi kiểm tra tên tệp trước khi gửi.'],
      ['이번에는 받은 사람도 파일을 열 수 있었습니다', 'Lần này người nhận cũng mở được tệp.']],
    [['자료를 왜 다시 보냈습니까?', 'Vì sao anh gửi lại tài liệu?'], ['다른 파일을 첨부했기 때문입니다.', 'Vì tôi đã đính kèm nhầm tệp.']],
    ['자료를 다시 보내는 바람에 다른 파일을 첨부했습니다', '다른 파일을 첨부하는 바람에 자료를 다시 보내야 했습니다', 'Gửi lại là việc phải làm sau khi đính kèm nhầm.'],
    [['Vì sao phải gửi một bản khác?', 'Gửi nhầm tệp', 'Quên mất người nhận là ai', 'Người nhận không còn cần tài liệu', 'Câu đầu nói đã gửi một tệp khác với tệp cần gửi.'],
      ['Người gửi kiểm tra gì trước khi gửi?', 'Tên tệp', 'Thời gian lưu', 'Dung lượng tệp', '파일 이름 là tên tệp.']]),
  types: [
    writing('Nghe và gõ câu nói đã kiểm tra tên tệp trước khi gửi.', '보내기 전에 파일 이름을 확인했습니다', '전에 đặt bước kiểm tra trước lúc gửi.'),
    writing('Điền lời kể đã đính kèm lại tệp đúng. Dùng 올바른 파일, 다시 và 첨부하다.',
      '올바른 파일을 다시 첨부했습니다', 'Câu sau xác nhận tệp mới mở được. Ở chỗ trống cần hành động đã thực hiện.',
      '처음에는 다른 파일을 보냈습니다. 그래서 (㉠). 이번에는 받은 사람이 파일을 열 수 있었습니다.', ['올바른 파일을 다시 첨부해 보냈습니다']),
  ] },

  study('read-evidence', 'Suy ra bước xử lý từ dữ kiện', 'Infer the response from evidence', 'reading',
    'Phân biệt điều được chứng minh với điều người đọc chỉ đoán.',
    'Gạch mốc trước và sau. Tìm từ báo phạm vi như một phần, chỉ hoặc vẫn chưa. Nếu đoạn có hai trường hợp thành công, chỉ kết luận về hai trường hợp đó.',
    [['일부는 문자를 못 받았다', 'Một số người chưa nhận được tin nhắn.'],
      ['담당자는 그 사람들에게만 알림을 다시 보냈다', 'Người phụ trách chỉ gửi lại thông báo cho những người đó.'],
      ['오후에 두 사람이 문자를 받았다고 답했다', 'Buổi chiều có hai người trả lời rằng đã nhận tin.'],
      ['문제가 생긴 경위는 아직 모른다', 'Vẫn chưa biết diễn biến dẫn đến vấn đề.']],
    [['모든 신청자가 문자를 받았습니까?', 'Tất cả người đăng ký đã nhận tin chưa?'], ['아직 두 사람의 답장만 받았습니다.', 'Chúng tôi mới nhận phản hồi của hai người.']],
    ['신청자 모두가 문자를 받았다', '두 사람은 문자를 받았다고 답했다', 'Chỉ có phản hồi của hai người. Đoạn chưa xác nhận kết quả của cả nhóm.'],
    [['Tin nhắn được gửi lại cho ai?', 'Chỉ những người chưa nhận được', 'Tất cả người đăng ký', 'Chỉ người trả lời nhanh nhất', '그 사람들에게만 chỉ nhóm đã nhắc tới ở câu trước.'],
      ['Câu cuối cho biết điều gì?', 'Vẫn chưa rõ diễn biến dẫn đến vấn đề', 'Không thể gửi lại tin cho ai', 'Mọi người đã phản hồi', '아직 모른다 cho biết điều chưa rõ là diễn biến dẫn đến sự cố.']]),

  { ...study('write-experience', 'Viết đoạn kể từ sự cố đến kết quả', 'Write a short experience narrative', 'writing',
    'Kể một việc theo ba bước: đang làm gì, chuyện gì xảy ra, cuối cùng ra sao.',
    'Đọc mẫu rồi che bản dịch. Khi tự viết, gắn mỗi câu với một mốc. Nếu kết quả chỉ là kế hoạch hoặc còn chưa rõ, giữ đúng trạng thái đó trong câu kết.',
    [['사진 누락을 발견했다', 'Tôi phát hiện thiếu ảnh.'],
      ['원본을 찾아 사진을 다시 넣었다', 'Tôi tìm bản gốc và thêm lại ảnh.'],
      ['결국 시작하기 전에 자료를 고칠 수 있었다', 'Cuối cùng tôi sửa được tài liệu trước giờ bắt đầu.'],
      ['재발을 막으려고 목록을 확인하기로 했다', 'Tôi quyết định kiểm tra danh sách để lỗi không lặp lại.']],
    [['언제 자료를 다 고쳤습니까?', 'Anh sửa xong tài liệu khi nào?'], ['다행히 발표가 시작되기 전에 고쳤습니다.', 'May là tôi sửa xong trước khi thuyết trình bắt đầu.']],
    ['다음부터 사진을 확인했다', '다음부터 사진을 확인하기로 했다', 'Câu sau thể hiện quyết định cho lần tới.'],
    [['Vấn đề được phát hiện là gì?', 'Tài liệu thiếu ảnh', 'Ảnh cũ bị mờ', 'Danh sách bị đổi thứ tự', 'Câu đầu dùng danh từ chỉ điều bị bỏ sót.'],
      ['Việc nào được quyết định để tránh lặp lại lỗi?', 'Kiểm tra danh sách', 'Thêm lại ảnh vào tài liệu lần này', 'Sửa xong trước giờ thuyết trình lần này', 'Câu cuối nêu hành động dự định để ngăn sai sót tái diễn.']]),
  types: [
    writing('Nghe và gõ lại câu nói đã tìm bản gốc rồi thêm lại ảnh.', '원본을 찾아 사진을 다시 넣었다', 'Cụm 원본을 찾아 nói bước tìm lại bản gốc.'),
    writing('Điền kết quả “Cuối cùng tôi gửi được tài liệu trước hạn”. Dùng 결국, 마감 전에 và 보내다. Giữ văn phong -다.',
      '결국 마감 전에 자료를 보낼 수 있었다', 'Chỗ trống kể kết quả đã đạt được, rồi câu sau mới nêu quyết định cho lần tới.',
      '처음에는 파일을 열 수 없었다. 다른 컴퓨터에서 파일을 다시 저장했다. (㉠). 다음부터는 파일을 미리 열어 보기로 했다.', ['결국 자료를 마감 전에 보낼 수 있었다']),
  ] },
];

type Item = ChoiceSpec | TypedSpec;
type Scene = readonly [korean: string, vietnamese: string];
const listen = ([ko, vi]: Scene, decision: Parameters<typeof choice>[0]) => choice(decision, ko, vi);

const changedExit: Scene = [
  '친구와 버스를 타러 가다가 정류장이 바뀌었다는 문자를 받았어요. 원래는 시장 앞에서 탈 예정이었는데 오늘은 공사 때문에 도서관 앞에 서요. 친구는 이미 시장에 도착했더라고요. 제가 새 정류장 사진을 보내 주어서 둘 다 같은 버스를 탈 수 있었어요.',
  'Tôi đang đi bắt xe buýt với bạn thì nhận tin trạm đã đổi. Lúc đầu định lên trước chợ, nhưng hôm nay xe dừng trước thư viện vì có công trình. Bạn tôi đã tới chợ rồi. Tôi gửi ảnh trạm mới nên cả hai vẫn lên được cùng một xe.',
];
const lockerNote = '오전 아홉 시에 지수가 사물함에 우산을 넣었다. 열한 시에 우산을 꺼내려 했으나 번호가 비슷한 옆 사물함을 열려고 했다. 번호를 다시 확인한 뒤 자기 사물함을 열었다. 우산은 처음 넣어 둔 자리에 그대로 있었다.';
const day17: readonly Item[] = [
  listen(changedExit, ['Người nói nhận được tin nhắn vào lúc nào?', ['Đang trên đường đi bắt xe', 'Sau khi cả hai đã lên xe', 'Trong lúc làm việc ở công trường', 'Trước khi định đi xe cùng bạn'], '타러 가다가 đặt lúc nhận tin trên đường đi bắt xe.']),
  listen(changedExit, ['버스가 오늘 정차하는 곳을 고르십시오.', ['도서관 앞', '시장 앞', '공사장 입구', '시장 뒤편'], 'Trạm cũ ở trước chợ. Trạm hôm nay là trước thư viện.']),
  listen(changedExit, ['Ảnh nơi đón xe giúp hai người làm được gì?', ['Lên cùng một chuyến xe', 'Quay lại trạm trước chợ', 'Không cần thông báo cho nhau', 'Đổi tuyến xe buýt'], 'Câu cuối nói họ đã lên được cùng một chuyến xe.']),
  writing('Viết “Tôi đang đi tới thư viện thì nhận được điện thoại”. Dùng 도서관에 가다, 전화를 받다 và -다가. Viết trang trọng.',
    '도서관에 가다가 전화를 받았습니다', 'Đặt việc đi tới thư viện trước -다가, rồi nêu cuộc gọi.', undefined, ['도서관으로 가다가 전화를 받았습니다']),
  choice(['Theo bản ghi, Jisu định lấy ô lúc mấy giờ?', ['11 giờ', '9 giờ', 'Khi gửi lại ảnh', 'Sau khi trời tạnh'], 'Mốc 11 giờ đi cùng ý định lấy ô.'], lockerNote),
  choice(['내용과 같은 것을 고르십시오.', ['지수는 자기 사물함 번호를 다시 확인했다', '지수는 오전 열한 시에 우산을 넣어 두었다', '지수는 우산을 옆 사물함에 넣었다', '지수는 사물함에 우산이 없다는 것을 확인했다'], 'Jisu kiểm tra lại số tủ rồi mở đúng tủ.'], lockerNote),
  writing('Điền “sau khi kiểm tra lại số tủ”. Dùng 번호, 다시, 확인하다 và -(으)ㄴ 뒤에.',
    '번호를 다시 확인한 뒤에', 'Chỗ trống là một cụm thời gian đứng trước sự việc mở tủ.', '지수는 (㉠) 자기 사물함을 열었습니다.', ['다시 번호를 확인한 뒤에', '사물함 번호를 다시 확인한 뒤에']),
  choice(['Vì sao Jisu định mở tủ bên cạnh?', ['Số tủ bên cạnh gần giống số tủ của Jisu', 'Jisu nhớ đã gửi ô nhờ bạn', 'Tủ của Jisu đã bị khóa', 'Tủ bên cạnh vừa được cấp mới'], 'Câu thứ hai nêu 번호가 비슷한 để giải thích việc mở nhầm.'], lockerNote),
  choice(['Chi tiết nào giúp kết luận chiếc ô không bị thất lạc?', ['Ô vẫn ở chỗ Jisu đã đặt lúc đầu', 'Jisu đến lúc 11 giờ', 'Hai tủ có số gần giống nhau', 'Jisu mở cửa tủ bên cạnh'], 'Câu cuối xác nhận vị trí thật của chiếc ô.'], lockerNote),
  writing('Viết “Sau khi xem lại tin nhắn, tôi biết địa điểm đã đổi”. Dùng 문자를 다시 확인하다, 장소가 바뀌다 và -고 나서.',
    '문자를 다시 확인하고 나서 장소가 바뀌었다는 것을 알았습니다', 'Việc đổi nơi đã xảy ra trước lúc người viết nhận ra qua tin nhắn.', undefined, ['문자를 다시 확인하고 나서 장소가 바뀐 것을 알았습니다']),
];

const missedPickup: Scene = [
  '휴대 전화에 있던 사진의 복구를 수리점에 맡겼어요. 그런데 신청서에 전화번호를 잘못 쓰는 바람에 연락을 받지 못했어요. 수리가 늦어진 줄 알았는데 직접 가 보니 사진은 이미 되살려 놓은 상태였어요. 직원에게 바른 번호를 알려 주고 휴대 전화를 찾아왔어요.',
  'Tôi nhờ tiệm sửa khôi phục ảnh trong điện thoại. Vì ghi nhầm số trên phiếu nên tôi không nhận được liên lạc. Tôi tưởng việc sửa bị chậm, nhưng tới nơi mới biết ảnh đã được khôi phục. Tôi cho nhân viên số đúng rồi lấy điện thoại về.',
];
const scheduleRecord = '동아리는 월요일에 발표 순서가 적힌 표를 보냈다. 팀 이름을 적는 과정에 착오가 있어 두 팀이 같은 시간에 준비하는 혼선이 생겼다. 화요일에는 수정본을 발송하고 이름이 빠진 팀에 따로 연락했다. 다음 달부터는 표를 보내기 전에 팀 대표들이 순서를 확인하기로 했다.';
const day18: readonly Item[] = [
  listen(missedPickup, ['Tại sao người nói không nhận được liên lạc?', ['Ghi sai số điện thoại trên đơn', 'Tiệm chưa sửa xong đồ', 'Nhân viên gọi cho một tiệm khác', 'Người nói đã đổi sang tiệm khác'], '바람에 nối việc ghi sai số với việc không nhận được liên lạc.']),
  listen(missedPickup, ['가게에 직접 갔을 때 확인한 사실을 고르십시오.', ['휴대 전화에 있던 사진은 이미 복구된 상태였다', '신청서가 접수되지 않았다', '수리점이 문을 닫았다', '수리점에서 연락처를 이미 고쳤다'], 'Cụm 이미 되살려 놓은 상태 cho biết ảnh đã được khôi phục từ trước.']),
  listen(missedPickup, ['Việc nào diễn ra lúc tới lấy đồ?', ['Báo lại số điện thoại đúng', 'Gửi lại đơn qua bưu điện', 'Yêu cầu sửa đồ lần nữa', 'Dời ngày lấy đồ sang tuần sau'], 'Câu cuối nói đã báo số đúng và lấy đồ về.']),
  writing('Viết “Do ghi sai số điện thoại nên tôi không nhận được liên lạc”. Dùng 전화번호, 잘못 쓰다, 연락 và -는 바람에.',
    '전화번호를 잘못 쓰는 바람에 연락을 받지 못했습니다', 'Số bị ghi sai là nguyên nhân. Việc không nhận liên lạc là kết quả.', undefined, ['전화번호를 잘못 쓰는 바람에 연락을 못 받았습니다']),
  choice(['Vì sao hai đội cùng chuẩn bị vào một giờ?', ['Bản lịch bị thiếu tên của một đội', 'Hai đội được gửi bản chỉnh sửa cùng lúc', 'Đại diện các đội đã đổi giờ trình bày', 'Thông báo yêu cầu hai đội tập chung'], 'Câu hai nối tên bị sót với việc trùng giờ chuẩn bị.'], scheduleRecord),
  choice(['화요일에 한 일을 고르십시오.', ['수정한 표를 보내고 빠진 팀에 따로 연락했다', '처음으로 발표 순서를 정했다', '팀 대표들이 발송 전에 표를 검사했다', '내달 발표를 모두 취소했다'], 'Câu ba nêu hai hành động đã xảy ra vào thứ Ba.'], scheduleRecord),
  writing('Điền câu nói đã liên lạc riêng với đội bị sót. Dùng 빠진 팀, 따로 và 연락하다, giữ văn phong -다.',
    '빠진 팀에 따로 연락했다', 'Chỗ trống là bước xử lý đã làm sau khi phát hiện đội bị bỏ sót.', '한 팀이 표에서 빠진 것을 발견했다. 그래서 (㉠). 그 팀도 새 시간을 확인했다.', ['빠진 팀에게 따로 연락했다']),
  choice(['Ai sẽ kiểm tra thứ tự từ tháng sau?', ['Đại diện các đội', 'Chỉ đội bị bỏ sót', 'Hai người mở đầu sự kiện', 'Người đã gửi bản lịch vào thứ Ba'], 'Câu cuối gắn việc kiểm tra trước lúc gửi với các đại diện.'], scheduleRecord),
  choice(['Việc kiểm tra lịch trước khi gửi đang ở trạng thái nào?', ['Đã thống nhất, sẽ làm từ tháng sau', 'Đã làm trước lần gửi đầu tuần này', 'Đã xong khi kiểm tra bản chỉnh sửa', 'Chưa ai đề cập tới'], '다음 달부터 và -기로 했다 đặt việc thực hiện trong tương lai.'], scheduleRecord),
  writing('Viết “Từ tháng sau chúng tôi quyết định kiểm tra bảng trước khi gửi”. Dùng 다음 달부터 và -기로 했다, văn phong -다.',
    '다음 달부터 표를 보내기 전에 확인하기로 했다', 'Đã quyết định, còn việc kiểm tra bắt đầu từ tháng sau.', undefined, ['다음 달부터는 표를 보내기 전에 확인하기로 했다']),
];

const wrongRoom: Scene = [
  '연습실에 가다가 같은 반 친구를 만났어요. 친구가 우리가 예약한 방은 삼 층이 아니라 이 층이라고 했어요. 저는 어제 받은 안내만 보고 삼 층으로 가던 중이었어요. 같이 예약 화면을 다시 확인하고 이 층으로 갔어요.',
  'Đang đi tới phòng tập thì tôi gặp bạn cùng lớp. Bạn bảo phòng đã đặt ở tầng hai chứ không phải tầng ba. Tôi chỉ xem hướng dẫn nhận hôm qua nên đang đi tới tầng ba. Chúng tôi cùng kiểm tra màn hình đặt phòng rồi xuống tầng hai.',
];
const saveDraft = '공모전에 사진을 올리던 중 인터넷 연결이 끊겼다. 사진 파일 분실을 걱정했지만 원본은 컴퓨터에 남아 있었다. 연결 복구가 끝나자 사진을 바로 올렸다. 사이트에만 입력했던 소개 글은 다시 썼고 마감 전에 제출할 수 있었다. 다시 같은 일이 생기지 않도록 이제는 소개 글을 먼저 컴퓨터에 저장해 둔다.';
const day19: readonly Item[] = [
  listen(wrongRoom, ['Khi gặp bạn cùng lớp, người nói đang làm gì?', ['Đang đi lên tầng ba theo hướng dẫn nhận hôm qua', 'Đang đặt phòng tầng hai trên điện thoại', 'Đang rời phòng tập sau buổi luyện', 'Đang nhờ bạn báo lịch mới cho cả lớp'], 'Vế 가던 중 nêu người nói đang đi tầng ba lúc gặp bạn.']),
  listen(wrongRoom, ['두 사람이 예약 정보를 확인한 방법을 고르십시오.', ['예약 화면을 다시 봤다', '삼 층에 있던 직원에게 물었다', '친구가 어제 받은 안내만 읽었다', '새 연습실을 예약했다'], 'Họ cùng xem lại 화면, tức màn hình đặt phòng.']),
  choice(['Câu nào nói “Đang gửi ảnh thì mạng bị ngắt”?', ['사진을 올리다가 인터넷 연결이 끊겼다', '인터넷 연결이 끊긴 뒤에 사진을 올렸다', '사진을 다 올리고 나서 연결이 끊겼다', '인터넷 연결이 돌아오자 사진을 올렸다'], '올리다가 đặt việc ngắt mạng giữa quá trình tải ảnh.']),
  writing('Điền “mạng bị ngắt” với 인터넷 연결, 끊기다 và văn phong -다.', '인터넷 연결이 끊겼다',
    'Vế đầu chỉ việc đang làm. Phần cần điền là sự cố làm gián đoạn.', '사진을 올리다가 (㉠). 몇 분 동안 사이트에 접속할 수 없었다.', ['인터넷 연결이 갑자기 끊겼다']),
  choice(['Điều gì phải làm lại sau khi có mạng?', ['Viết lại phần giới thiệu', 'Chụp lại toàn bộ ảnh', 'Đăng ký một tài khoản mới', 'Đổi thời hạn dự thi'], 'Ảnh còn trên máy. Lời giới thiệu chỉ được nhập trên trang nên phải viết lại.'], saveDraft),
  choice(['글쓴이의 경험과 같은 것을 고르십시오.', ['마감 전에 제출을 끝냈다', '사진을 다시 찍어야 했다', '소개 글을 미리 컴퓨터에 저장해 두었다', '인터넷이 돌아오기 전에 사진을 올렸다'], 'Câu bốn xác nhận đã nộp xong trước hạn.'], saveDraft),
  writing('Điền câu chốt “Cuối cùng tôi nộp được trước hạn”. Dùng 결국, 마감 전에, 제출하다 và văn phong -다.',
    '결국 마감 전에 제출할 수 있었다', 'Kết thúc bằng kết quả đã thực hiện được.', '원고에 빠진 부분을 다시 쓰느라 시간이 걸렸다. 그래도 (㉠).', ['결국 마감 전에 제출을 끝낼 수 있었다']),
  choice(['Sau sự cố, người viết đổi thói quen nào?', ['Lưu bản giới thiệu vào máy trước', 'Luôn chụp thêm một bộ ảnh mới', 'Chỉ nộp bài khi đã hết hạn', 'Gõ phần giới thiệu trực tiếp trên trang'], '그 뒤로는 chuyển sang cách làm thường xuyên sau trải nghiệm.'], saveDraft),
  choice(['Chọn thứ tự khớp với đoạn đọc.', ['Mất mạng → tải ảnh sau khi có mạng → viết lại giới thiệu và nộp', 'Mất mạng → chụp lại cả bộ ảnh → nộp trễ', 'Viết lại giới thiệu → mất mạng → đổi hạn nộp', 'Lưu giới thiệu vào máy → mất mạng → dùng bản lưu để nộp'], 'Các mốc 돌아온 뒤 và 마감 전에 xác định trình tự khắc phục.'], saveDraft),
  writing('Viết “Sau đó tôi lưu bản giới thiệu vào máy trước”. Dùng 그 뒤로는, 소개 글 và 먼저 저장해 두다. Viết thói quen hiện tại với -다.',
    '그 뒤로는 소개 글을 먼저 컴퓨터에 저장해 둔다', '그 뒤로는 đánh dấu thay đổi được duy trì sau sự cố.', undefined, ['그 뒤로는 소개 글을 컴퓨터에 먼저 저장해 둔다']),
];

const depotVisit: Scene = [
  '지난 토요일에 전시관에 가다가 안내판을 잘못 보고 버스에서 한 정거장 먼저 내렸어요. 길을 묻고서야 전시관에 가려면 버스를 한 번 더 타야 한다는 걸 알았어요. 다음 차를 타고 도착했는데 표를 받는 시간보다 오 분 늦었더라고요. 다행히 다음 회차에 자리가 남아 있어서 전시를 볼 수 있었어요.',
  'Thứ Bảy vừa rồi, đang đi tới phòng triển lãm thì tôi đọc nhầm biển và xuống xe sớm một trạm. Hỏi đường xong tôi mới biết phải bắt thêm một chuyến. Khi tới nơi, tôi trễ giờ nhận vé năm phút. May là lượt sau còn chỗ nên tôi vẫn xem được triển lãm.',
];
const borrowedCamera = '동아리는 행사 사진을 찍으려고 카메라를 빌렸다. 행사 중에 저장 공간이 부족해서 더 이상 사진을 찍을 수 없었다. 담당자는 먼저 다른 기기로 이미 찍은 사진을 옮겼다. 그 뒤 카메라의 저장 공간을 정리해 남은 순서를 찍었다. 다음 행사부터는 시작 전에 여유 공간을 확인하기로 했다.';
const documentPair = '모임에서는 두 차례 자료를 돌려 보냈다. 첫 번째에는 파일 이름만 확인하고 보냈는데 다른 모임의 자료가 들어 있었다. 이 일로 파일 이름만 확인해서는 (㉠). 두 번째에는 수정본을 발송하기 전에 파일을 열어 내용을 살펴보았다. 그 결과 (㉡). 이후에는 보내기 전에 내용을 확인하는 절차를 두기로 했다.';
const canceledRehearsal: Scene = [
  '발표를 준비하던 중에 연습실에 들어갈 수 없다는 연락을 받았습니다. 문이 고장 난 줄 알았는데 예약 날짜를 하루 뒤로 입력하는 착오 때문에 혼선이 생긴 것이었습니다. 근처 다른 방은 저녁에만 비어 있었습니다. 그래서 오후에는 각자 원고를 고치고 저녁에 다른 방에서 연습했습니다.',
  'Đang chuẩn bị thuyết trình thì chúng tôi nhận tin không vào được phòng tập. Cứ tưởng cửa hỏng, nhưng mọi chuyện rối lên vì ngày đặt bị nhập sang hôm sau. Phòng khác gần đó chỉ trống buổi tối. Chiều mỗi người tự sửa bài, rồi tối cả nhóm tập ở phòng khác.',
];
const keyReport = '공방에서는 아침 행사에 필요한 열쇠를 전날 준비했다. 그런데 행사 당일 담당자가 열쇠가 든 가방을 집에 두고 왔다. 직원들은 열쇠 분실에 대비해 보관해 둔 예비 열쇠를 써서 행사를 제시간에 시작했다. 행사가 끝난 뒤 운영진은 경위를 살펴보고 재발을 막기 위해 열쇠를 공방 안의 정해진 곳에 보관하기로 했다. 새 방식은 다음 주부터 적용할 예정이다.';

const checkpoint: readonly Item[] = [
  listen(depotVisit, ['전시관에 가던 중에 무슨 일이 있었습니까?', ['안내판을 잘못 읽어 버스에서 일찍 내렸습니다', '표를 받기 전에 전시를 먼저 봤습니다', '다음 회차가 취소됐다는 연락을 받았습니다', '버스가 전시관 앞을 지나갔습니다'], 'Người kể đọc sai biển nên xuống sớm một trạm.']),
  listen(depotVisit, ['Khi nào người kể biết cần bắt thêm xe buýt?', ['Sau khi hỏi đường', 'Trước khi xuống xe lần đầu', 'Sau khi xem triển lãm', 'Khi biết lượt sau hết chỗ'], '길을 묻고서야 báo đến lúc hỏi đường mới biết.']),
  writing('Viết “Vì hiểu nhầm giờ nhận vé nên tôi tới trễ”. Dùng 표를 받는 시간, 착각하다, 늦게 도착하다 và -는 바람에.',
    '표를 받는 시간을 착각하는 바람에 늦게 도착했습니다', 'Vế nguyên nhân là hiểu sai giờ nhận vé, vế sau kể kết quả tới muộn.', undefined, ['표를 받는 시간을 착각하는 바람에 늦게 도착했어요']),
  listen(depotVisit, ['Vì sao cuối cùng người kể vẫn xem được triển lãm?', ['Lượt sau vẫn còn chỗ', 'Giờ nhận vé của lượt đầu được dời lại', 'Người kể tới trước giờ nhận vé', 'Hướng dẫn trên xe được sửa sau đó'], 'Câu cuối giải thích lượt sau còn chỗ.']),
  choice(['행사 중에 사진을 더 찍을 수 없었던 이유를 고르십시오.', ['카메라에 남은 저장 공간이 부족했기 때문이다', '빌린 카메라를 행사 전에 돌려줬기 때문이다', '사진을 옮길 다른 기기가 없었기 때문이다', '담당자가 남은 순서를 먼저 찍었기 때문이다'], 'Câu hai cho biết không đủ dung lượng để chụp thêm.'], borrowedCamera),
  choice(['Người phụ trách làm gì trước khi dọn dung lượng máy ảnh?', ['Chuyển ảnh đã chụp sang thiết bị khác', 'Chụp ngay phần còn lại', 'Trả máy ảnh ngay trong sự kiện', 'Kiểm tra dung lượng trước khi bắt đầu sự kiện'], '먼저 đặt việc chuyển ảnh trước động tác dọn dung lượng.'], borrowedCamera),
  writing('Điền câu nói đã chuyển ảnh sang thiết bị khác trước. Dùng 먼저, 사진 và 다른 기기로 옮기다, văn phong -다.',
    '먼저 사진을 다른 기기로 옮겼다', 'Bước chuyển ảnh đã xảy ra trước khi dọn bộ nhớ.', '저장 공간이 거의 남지 않았다. (㉠). 그 뒤 카메라의 저장 공간을 정리했다.', ['먼저 이미 찍은 사진을 다른 기기로 옮겼다']),
  choice(['Việc kiểm tra dung lượng trước lúc bắt đầu được nhắc tới ở vai trò nào?', ['Thay đổi dự định áp dụng từ sự kiện sau', 'Việc đã làm trước sự kiện vừa rồi', 'Nguyên nhân khiến máy không chụp được', 'Việc đã làm ngay sau khi chuyển ảnh'], '다음 행사부터 và -기로 했다 chỉ quyết định cho sự kiện sau.'], borrowedCamera),
  writing('Điền ㉠. Chỉ điền sau 확인해서는. Nêu rằng không biết được trong tệp có nội dung gì. Dùng 어떤 내용, 들어 있다, 알 수 없다, văn phong -다.',
    '어떤 내용이 들어 있는지 알 수 없었다', 'Chỗ ㉠ rút ra giới hạn của việc chỉ kiểm tra tên tệp.', documentPair,
    ['파일에 어떤 내용이 들어 있는지 알 수 없었다', '어떤 내용이 들어 있는지 알 수 없다는 것을 알게 되었다']),
  choice(['Ở lần gửi thứ hai, bước kiểm tra thay đổi thế nào?', ['Mở tệp xem bên trong trước khi gửi', 'Kiểm tra kỹ hơn tên tệp rồi gửi ngay', 'Nhờ nhóm khác đổi tên tệp', 'Mở tệp sau khi đã gửi'], '발송 전에 nêu bước mở và kiểm tra nội dung diễn ra trước khi gửi.'], documentPair),
  choice(['Thông tin nào được xác nhận trong đoạn?', ['Lần gửi đầu chứa tài liệu của nhóm khác', 'Cả hai lần gửi đều đúng nội dung', 'Họ kiểm tra nội dung từ trước lần gửi đầu', 'Họ quyết định chỉ cần xem tên tệp'], 'Câu thứ hai nói nội dung tệp đầu thuộc nhóm khác.'], documentPair),
  writing('Điền ㉡ bằng một kết quả có thể suy ra. Nêu rằng lần thứ hai có thể gửi đúng tài liệu. Dùng 올바른 자료, 보내다 và -을 수 있었다.',
    '올바른 자료를 보낼 수 있었다', 'Câu trước đổi sang kiểm tra nội dung. Chỗ này hoàn thành mạch kết quả của cách kiểm tra mới.', documentPair,
    ['이번에는 올바른 자료를 보낼 수 있었다']),
  listen(canceledRehearsal, ['Nguyên nhân thật sự khiến nhóm không vào được phòng tập là gì?', ['Nhập ngày đặt phòng muộn hơn một ngày', 'Cửa phòng tập bị hỏng', 'Nhóm đổi sang một phòng không còn trống', 'Mọi người tới phòng không đúng giờ'], '실제로는 phân biệt ngày đặt sai với điều nhóm tưởng về cánh cửa.']),
  listen(canceledRehearsal, ['오후에 사람들은 무엇을 했습니까?', ['각자 발표 원고를 고쳤습니다', '다른 방에서 같이 연습했습니다', '고장 난 문을 고쳤습니다', '다음 날 예약을 취소했습니다'], '각자 원고를 고치고 thuộc buổi chiều. Tập cùng ở phòng khác diễn ra buổi tối.']),
  writing('Viết “Đang chuẩn bị thuyết trình thì tôi nhận được liên lạc”. Dùng 발표를 준비하다, 연락을 받다 và -다가, viết trang trọng.',
    '발표를 준비하다가 연락을 받았습니다', 'Đặt việc đang chuẩn bị trước điều xen vào.'),
  choice(['Yếu tố nào giúp sự kiện ở xưởng bắt đầu đúng giờ?', ['Nhân viên khác mang chìa dự phòng', 'Người phụ trách tìm thấy chìa trong túi', 'Ban điều hành dời giờ bắt đầu', 'Nhân viên đi lấy túi ở nhà'], 'Câu ba nói chìa dự phòng cho phép sự kiện bắt đầu đúng giờ.'], keyReport),
  choice(['새로운 보관 방식은 언제부터 적용할 예정입니까?', ['다음 주부터', '행사 전날부터', '행사 당일 아침부터', '지금 바로'], 'Câu cuối đặt thời điểm áp dụng vào tuần tới.'], keyReport),
  choice(['Tóm tắt nào khớp với cả sự cố và cách xử lý?', ['Quên túi có chìa ở nhà → dùng chìa dự phòng → thống nhất để chìa tại xưởng', 'Mất chìa dự phòng → lùi giờ sự kiện → cho nhân viên mang chìa về nhà', 'Không chuẩn bị chìa hôm trước → đổi địa điểm → dùng khóa mới ngay', 'Để chìa ở xưởng → quên mang chìa dự phòng → hủy sự kiện'], 'Ba bước nằm ở câu hai đến câu bốn. Câu cuối mới nói khi nào áp dụng.'], keyReport),
  writing('Điền quyết định “Từ lần sau sẽ để chìa khóa ở nơi đã định”. Dùng 다음부터, 열쇠, 정해진 곳 và 보관하다 với -기로 했다.',
    '다음부터 열쇠를 정해진 곳에 보관하기로 했다', 'Đoạn kết cần một quyết định cho lần tới, không phải hành động đã làm.',
    '열쇠가 든 가방을 찾느라 시간이 걸렸다. 같은 일이 생기지 않도록 (㉠). 모두가 그 장소를 알 수 있게 안내도 붙일 예정이다.',
    ['다음부터는 열쇠를 정해진 곳에 보관하기로 했다']),
  listen(canceledRehearsal, ['저녁에는 어디에서 연습했습니까?', ['근처의 다른 방', '처음 예약한 방', '각자의 집', '발표를 하는 장소'], '저녁에 다른 방에서 nói rõ giờ và nơi họ tập.']),
];

const patterns = [
  'V-다가 để nối việc đang diễn ra với điều xen vào.',
  'V-고 나서 và V-(으)ㄴ 뒤에 đặt sự việc sau một mốc đã xảy ra.',
  'V-는 바람에 thường nối nguyên nhân với kết quả bất ngờ hoặc bất lợi.',
  '이미 + quá khứ cho việc đã xảy ra. 앞으로 và -기로 했다 cho quyết định áp dụng về sau.',
  'V-다가 + sự việc xen vào. V-(으)ㄴ 뒤에 + hành động sau khi đã xong.',
  'V-는 바람에 + hậu quả. 그래서 + hành động khắc phục.',
  '일부, -만 và 아직 để giới hạn phạm vi của kết luận.',
  '처음에는 → 그래서 → 결국 để kể theo trình tự. 다음부터 có thể mở sang bài học rút ra.',
];

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u5.ts',
  authoredAt: '2026-12-14T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 5, startDay: 17,
  title: 'Kinh nghiệm, sai sót và thay đổi', en: 'Experiences, mistakes and changes',
  goals: [
    'Nghe và đọc để sắp sự việc theo thời điểm xảy ra, phát hiện và xử lý.',
    'Tách nguyên nhân thật, hệ quả và phần mới dự định. Giữ kết luận trong phạm vi dữ kiện.',
    'Kể lại một trải nghiệm theo trình tự và điền hai câu nối mạch văn kiểu câu 52.',
  ],
  specs: lessons,
  assessment: prepareGradeThreeAssessments(17, [day17, day18, day19, checkpoint]),
  vocabulary: gradeThreeVocabulary(5),
  narrationChunks: splitLecture,
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
