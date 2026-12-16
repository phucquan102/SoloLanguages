import type { LessonSpec, ChoiceSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, lectureWithReview, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

const unitId = 'ko:unit:topik3-11';
const prefix = 's3u11';

// Lesson specs define practice. The schedule builds the days, quests and tests from the lessons and assessments.
const lessons: readonly LessonSpec[] = [
  study('hear-the-issue', 'Nghe để xác định điểm đang tranh luận', 'Listen for the issue under discussion', 'listening',
    'Phân biệt chủ đề chung với điều cụ thể mà hai bên cần quyết định.',
    'Ghi đề tài bằng một cụm danh từ. Sau đó viết câu hỏi mà hai người đang trả lời. Cụm 다들 동의합니다 có thể đánh dấu ý đã thống nhất, còn 다만 dẫn vào điểm còn phải bàn.',
    [['쟁점은 운영 시간이에요', 'Điểm còn tranh luận là giờ hoạt động.'], ['이 제안에는 전제가 있어요', 'Đề xuất này có một tiền đề.'],
      ['두 사람은 공간이 필요하다는 데 동의합니다', 'Hai người đồng ý rằng cần có một không gian chung.'], ['저녁에도 열지는 아직 정하지 않았습니다', 'Việc có mở vào buổi tối vẫn chưa được quyết định.']],
    [['공간을 만드는 것에는 다들 동의하죠?', 'Mọi người đều đồng ý với việc bố trí không gian, đúng không ạ?'], ['네, 다만 몇 시까지 열지 더 이야기해야 해요.', 'Vâng, nhưng cần bàn thêm xem mở đến mấy giờ.']],
    ['Hai bên đang tranh cãi có nên bỏ không gian chung', 'Hai bên đã đồng ý cần không gian và còn bàn về giờ mở', 'Lời đáp xác nhận điểm chung trước khi nêu điều còn bỏ ngỏ.'],
    [['Hai người đã thống nhất điều gì?', 'Cần có không gian chung', 'Phải đóng cửa trước giờ tối', 'Nên để từng nhóm tự chọn giờ', '동의합니다 đi với việc cần có không gian.'],
      ['Việc nào còn cần quyết định?', 'Có mở vào buổi tối hay không', 'Có tiếp tục bàn về địa điểm hay không', 'Ai là người đầu tiên đề xuất', '저녁에도 열지는 đặt ra câu hỏi còn mở.']]),

  study('read-test-the-evidence', 'Đọc căn cứ và kiểm tra kết luận', 'Test whether the evidence supports the claim', 'reading',
    'Đối chiếu điều tác giả khẳng định với điều dữ liệu thực sự cho biết.',
    'Gạch chân tên nhóm, điều được hỏi và mốc thời gian. Đọc kết luận một lần nữa để phát hiện khi phạm vi bị mở rộng hoặc ý định bị viết thành kết quả đã xảy ra.',
    [['타당성을 따져 보았다', 'Đã xem xét tính hợp lý.'], ['효과 입증이 필요하다', 'Cần chứng minh hiệu quả.'],
      ['이 조사에서는 참여 의향을 물었다', 'Khảo sát này hỏi về ý định tham gia.'], ['실제로 참여한 인원은 조사하지 않았다', 'Khảo sát không đo số người đã tham gia thực tế.']],
    [['설문에서 신청한 사람 수도 알 수 있어요?', 'Có thể biết số người đã đăng ký từ khảo sát không ạ?'], ['이 자료는 사람들이 어떻게 답했는지만 보여 줘요.', 'Dữ liệu này chỉ cho thấy mọi người đã trả lời ra sao.']],
    ['Nhiều người đã tham gia thực tế', 'Dữ liệu ghi ý định tham gia của người trả lời', '의향 nói về dự định. Số người tham gia cần một dữ liệu khác.'],
    [['Khảo sát hỏi điều gì?', 'Ý định tham gia của người trả lời', 'Số người dự đủ các buổi', 'Giờ từng người tham dự', '참여 의향을 물었다 xác định đúng điều được hỏi.'],
      ['Dữ liệu nào cần thêm để nói về việc tham dự?', 'Số người thực tế có mặt', 'Danh sách câu hỏi của buổi khảo sát', 'Thời gian soạn mẫu phiếu', 'Câu cuối xác nhận rằng chưa đo số người thực sự tham gia.']]),

  study('hear-a-rebuttal', 'Nghe để nhận ra lời phản bác và đề xuất', 'Listen for a rebuttal and a revised proposal', 'listening',
    'Phân biệt ý người nói công nhận, trở ngại họ nêu và giải pháp họ đề nghị.',
    'Nghe hết vế sau 하지만 hoặc 그렇지만. Người phản bác có thể chấp nhận mục tiêu chung, rồi nêu một nhóm bị bỏ sót và cách điều chỉnh.',
    [['설득력을 높여야 해요', 'Cần tăng sức thuyết phục.'], ['반박도 들어 봐야 합니다', 'Cần nghe cả lời phản bác.'],
      ['온라인 신청이 편리한 것은 사실이에요', 'Đăng ký trực tuyến đúng là thuận tiện.'], ['하지만 현장 신청도 받을 필요가 있어요', 'Tuy vậy cũng cần nhận đăng ký trực tiếp.']],
    [['인터넷으로만 신청을 받으면 어떤가요?', 'Nếu chỉ nhận đăng ký qua mạng thì sao ạ?'], ['인터넷을 쓰기 어려운 분에게도 기회를 줘야죠.', 'Cần tạo cơ hội cả cho người gặp khó khăn khi dùng mạng.']],
    ['Người nói yêu cầu bỏ đăng ký qua mạng', 'Người nói muốn bổ sung cách đăng ký trực tiếp', 'Từ 도 mở thêm một kênh và giữ cách đăng ký hiện tại.'],
    [['Người nói đã công nhận lợi ích nào?', 'Đăng ký trực tuyến thuận tiện', 'Đăng ký trực tiếp nhanh hơn trong mọi trường hợp', 'Ai cũng dùng mạng dễ dàng', '것은 사실이에요 xác nhận một lợi ích.'],
      ['Người nói đề xuất thay đổi gì?', 'Nhận thêm đăng ký trực tiếp', 'Dừng nhận đăng ký qua mạng', 'Chỉ cho người dùng mạng lần đầu đăng ký', '현장 신청도 là nhận thêm đăng ký tại chỗ.']]),

  study('read-a-conditional-proposal', 'Đọc điều kiện và phạm vi áp dụng', 'Read conditions and exceptions in a proposal', 'reading',
    'Xác định đề xuất có tác dụng khi nào và ai được áp dụng theo cách khác.',
    'Đánh dấu câu có -을 경우, -에 한해 hoặc 예외. Đặt điều kiện ngay cạnh quy định để nhìn được nhóm áp dụng và nhóm được xử lý riêng.',
    [['실효성을 살펴보았다', 'Đã xem xét hiệu quả thực tế.'], ['예외도 두기로 했다', 'Đã quyết định có ngoại lệ.'],
      ['일반 자료는 일주일 동안 빌릴 수 있다', 'Có thể mượn tài liệu thông thường một tuần.'], ['수요가 많은 자료에 한해 대출 기간을 줄인다', 'Chỉ rút ngắn thời hạn mượn với tài liệu có nhu cầu cao.']],
    [['반납 기간이 모두 짧아지나요?', 'Thời hạn trả có rút ngắn cho tất cả tài liệu không ạ?'], ['아니요, 빌리려는 사람이 많은 자료만 해당돼요.', 'Chỉ áp dụng cho tài liệu có nhiều người muốn mượn.']],
    ['Quy định mới rút ngắn thời hạn cho tất cả tài liệu', 'Thời hạn ngắn chỉ áp dụng với tài liệu có nhu cầu cao', '한해 giới hạn đối tượng áp dụng theo cụm ngay trước.'],
    [['Thời hạn mượn tài liệu thông thường là bao lâu?', 'Một tuần', 'Một tháng', 'Đến hết ngày', 'Câu ba nêu 일주일 동안 cho tài liệu thông thường.'],
      ['Tài liệu nào áp dụng thời hạn ngắn hơn?', 'Tài liệu có nhu cầu cao', 'Tài liệu mới về trong ngày', 'Tài liệu do một người yêu cầu', 'Câu cuối cho thấy phạm vi qua 수요가 많은 자료에 한해.']]),

  { ...study('write-an-outline', 'Tách yêu cầu đề và lập dàn ý', 'Turn the writing tasks into an outline', 'writing',
    'Chuyển ba yêu cầu của một đề viết thành ý chính và ý triển khai.',
    'Gắn một nhãn ngắn cho từng yêu cầu, chẳng hạn lợi ích, trở ngại, cách làm. Mỗi ý lớn cần một lý do, cơ chế hoặc ví dụ cụ thể trước khi bạn bắt đầu viết.',
    [['쟁점을 먼저 정리했다', 'Trước hết đã làm rõ điểm cần bàn.'], ['논의의 전제를 밝혀야 한다', 'Cần nêu rõ tiền đề của cuộc thảo luận.'],
      ['첫째, 공동 공간의 필요성을 설명한다', 'Thứ nhất, giải thích sự cần thiết của không gian chung.'], ['둘째, 운영상의 어려움과 대안을 다룬다', 'Thứ hai, đề cập khó khăn khi vận hành và phương án giải quyết.']],
    [['문제가 생기는 이유도 넣을까요?', 'Có nên đưa cả nguyên nhân phát sinh vấn đề vào không ạ?'], ['네, 그래야 해결책이 문제와 잘 이어져요.', 'Có, như vậy giải pháp mới gắn với vấn đề.']],
    ['Đề hỏi về khó khăn nhưng dàn ý chỉ liệt kê lợi ích', 'Dành một ý cho lợi ích và một ý cho trở ngại gắn với cách xử lý', 'Đánh dấu từ khóa trong từng yêu cầu trước khi viết câu mở.'],
    [['Ý thứ nhất giải thích điều gì?', 'Vì sao cần không gian chung', 'Ai giữ chìa khóa vào buổi tối', 'Ví dụ nào cần bỏ khi sửa bài', '필요성을 설명한다 là giải thích sự cần thiết.'],
      ['Ý thứ hai cần có cả hai phần nào?', 'Khó khăn khi vận hành và phương án xử lý', 'Giờ mở cửa và loại chỗ ngồi', 'Hai lý do để chọn cùng một cách', '어려움과 대안 đặt khó khăn cạnh phương án xử lý.']]),
    types: [
      writing('Nghe và gõ câu nói trước hết đã làm rõ điểm cần bàn.', '쟁점을 먼저 정리했다', '먼저 đánh dấu bước đầu tiên.'),
      writing('Điền “Cần nêu rõ tiền đề của cuộc thảo luận”. Dùng 논의, 전제, 밝히다 và -아/어야 한다.',
        '논의의 전제를 밝혀야 한다', 'Đặt điều kiện trước khi đánh giá đề xuất.', '결론에 동의하는지 묻기 전에 (㉠).', ['논의의 전제부터 밝혀야 한다']),
    ],
  },

  { ...study('write-support-and-limit', 'Triển khai một lý do và nêu giới hạn', 'Support a point and qualify it', 'writing',
    'Viết một đoạn đi từ nhận định đến ví dụ, rồi giới hạn điều có thể kết luận.',
    'Nêu nhận định trước và đưa một ví dụ có đúng người, cách làm hoặc kết quả. Sau ví dụ, thêm điều kiện hoặc giới hạn nếu cần. Dùng 사례 có liên quan trực tiếp, kể cả khi còn nhiều ví dụ khác.',
    [['입증에는 자료가 필요하다', 'Chứng minh cần có dữ liệu.'], ['주장의 타당성을 검토한다', 'Xem xét tính hợp lý của lập luận.'],
      ['예를 들어 주말에도 상담을 받을 수 있다', 'Ví dụ, người dùng có thể nhận tư vấn vào cuối tuần.'], ['다만 상담 시간을 미리 알려야 한다', 'Tuy vậy cần báo trước giờ tư vấn.']],
    [['매일 상담할 수 있다고 써도 될까요?', 'Có thể viết là ngày nào cũng được tư vấn không ạ?'], ['아니요, 제시된 사례는 주말에 관한 것이에요.', 'Ví dụ được nêu chỉ liên quan đến cuối tuần.']],
    ['Dùng ví dụ cuối tuần để kết luận tất cả các ngày', 'Giữ phạm vi cuối tuần và thêm điều kiện biết trước giờ', 'Ví dụ chỉ hỗ trợ nhận định trong phạm vi đã nêu.'],
    [['Ví dụ cho biết có thể nhận tư vấn vào lúc nào?', 'Vào cuối tuần', 'Vào mọi buổi sáng', 'Chỉ vào ngày lễ', '주말에도 gắn trực tiếp với việc nhận tư vấn.'],
      ['Điều kiện cần để dùng dịch vụ là gì?', 'Cần thông báo giờ tư vấn trước', 'Cần chứng minh mọi ngày đều có người trực', 'Cần giảm giờ của một dịch vụ khác', '다만 dẫn điều kiện ở câu cuối.']]),
    types: [
      writing('Nghe và gõ câu nói cần dữ liệu để chứng minh.', '입증에는 자료가 필요하다', 'Cụm 입증에는 giới thiệu việc cần dữ liệu.'),
      writing('Điền “Tuy vậy cần báo trước giờ tư vấn”. Dùng 다만, 상담 시간, 미리 và 알리다, văn phong -다.',
        '다만 상담 시간을 미리 알려야 한다', 'Giờ cần được báo trước để người dùng sắp xếp.', '주말에도 상담을 받을 수 있다. (㉠).',
        ['다만 상담 시간은 미리 알려야 한다']),
    ],
  },

  study('read-the-argument-structure', 'Đọc bố cục của một đoạn lập luận', 'Read how an argument is organized', 'reading',
    'Tìm câu chủ đề, điểm nhượng bộ, điều còn vướng và cách xử lý.',
    'Thử tóm tắt vai trò của mỗi câu bằng vài từ. Khi gặp 물론, xem tác giả công nhận điểm nào. Vế sau 그러나 thường cho thấy vì sao đề xuất cần điều chỉnh.',
    [['주장의 설득력을 살폈다', 'Đã xem sức thuyết phục của lập luận.'], ['그 반박에는 이유가 있다', 'Lời phản bác ấy có lý do.'],
      ['물론 예약제는 이용 순서를 정하기 쉽다', 'Chế độ đặt chỗ quả thực giúp dễ sắp xếp lượt sử dụng.'], ['그러나 예약이 어려운 사람을 위한 방법도 필요하다', 'Tuy vậy cũng cần có cách cho người gặp khó khăn khi đặt chỗ.']],
    [['예약제를 없애자는 글인가요?', 'Đoạn viết đề nghị bỏ chế độ đặt chỗ ạ?'], ['아니요, 그 방식을 보완하자는 글이에요.', 'Ý của đoạn là bổ sung để cách đó tốt hơn.']],
    ['Tác giả phản đối mọi hình thức đặt trước', 'Tác giả công nhận lợi ích và đề nghị bổ sung cách tiếp cận', 'Đọc cả câu có 물론 và câu có 그러나 để thấy đề xuất điều chỉnh.'],
    [['Câu có 물론 công nhận điều gì?', 'Đặt trước giúp sắp xếp thứ tự dễ dàng', 'Đặt trước đã giải quyết mọi bất tiện', 'Cần cho mọi người cùng một khung giờ', 'Câu ba chỉ khẳng định lợi ích về thứ tự sử dụng.'],
      ['Tác giả hướng về đề xuất nào?', 'Bổ sung cách cho người khó đặt trước', 'Chỉ ưu tiên người đã đặt qua mạng', 'Bỏ mọi khung giờ sử dụng', '그러나 nêu trở ngại. 도 cần đọc là bổ sung thêm.']]),

  { ...study('write-a-full-argument', 'Viết bài lập luận 600–700 ký tự', 'Write a complete 600–700-character argument', 'writing',
    'Viết đủ ba yêu cầu của đề và tự rà nội dung, bố cục, ngôn ngữ.',
    'Viết mở bài nêu vấn đề. Dành các đoạn thân bài cho tác dụng, trở ngại và cách làm. Ở câu cuối, tổng hợp ý kiến trong phạm vi đã trình bày và rà lại cách kết thúc câu.',
    [['필요성을 먼저 설명한다', 'Trước hết giải thích sự cần thiết.'], ['예외를 열어 둘 수 있다', 'Có thể chừa chỗ cho ngoại lệ.'],
      ['반납 기록으로 이용 상태를 확인한다', 'Kiểm tra tình trạng sử dụng qua nhật ký trả đồ.'], ['시범 운영으로 실효성을 검토한다', 'Đánh giá hiệu quả thực tế qua vận hành thử.']],
    [['한 번에 모든 곳에서 시작할까요?', 'Có nên bắt đầu ở tất cả các nơi cùng lúc không ạ?'], ['작은 규모로 운영해 본 뒤 넓히는 편이 좋겠어요.', 'Nên thử ở quy mô nhỏ trước rồi mở rộng.']],
    ['Kết luận cứ áp dụng rộng rãi là mọi vấn đề sẽ biến mất', 'Thử ở quy mô nhỏ rồi căn cứ kết quả để quyết định mở rộng', 'Câu kết cần nối với giải pháp và tránh hứa quá phạm vi lập luận.'],
    [['Dữ liệu nào được dùng để kiểm tra tình trạng sử dụng?', 'Nhật ký trả đồ', 'Lời chào của người tham gia', 'Danh sách giá của mọi cửa hàng', '반납 기록으로 xác định dữ liệu được dùng.'],
      ['Làm gì để kiểm tra hiệu quả trong thực tế?', 'Vận hành thử', 'Mở rộng ngay trước khi quan sát', 'Bỏ quy định sau một ngày', '시범 운영으로 xác định cách đánh giá.']]),
    types: [
      writing('Nghe và gõ câu nói trước hết giải thích sự cần thiết.', '필요성을 먼저 설명한다', 'Câu xác định nhiệm vụ đầu tiên của phần triển khai.'),
      writing('Điền “Đánh giá hiệu quả thực tế qua vận hành thử”. Dùng 시범 운영, 실효성 và 검토하다 bằng đuôi -다.',
        '시범 운영으로 실효성을 검토한다', 'Dùng -으로 để nêu cách đánh giá trước khi mở rộng.',
        '제도를 다른 곳으로 확대하기 전에 (㉠).', ['시범 운영을 통해 실효성을 검토한다']),
    ],
  },
];

type Item = ChoiceSpec | TypedSpec;
type Scene = readonly [transcript: string, gloss: string];
const listen = ([ko, vi]: Scene, decision: Parameters<typeof choice>[0]) => choice(decision, ko, vi);

const marketMeeting: Scene = [
  '시장 입구에 쉴 곳이 필요하다는 데에는 주민과 상인 모두 동의했습니다. 오늘 회의의 쟁점은 의자를 어디에 놓을지였습니다. 주민 대표는 버스 정류장 가까이에 두자고 했습니다. 상인 대표는 손님이 다니는 길을 막지 않는다는 전제 아래 그 위치를 검토할 수 있다고 말했습니다.',
  'Cư dân và tiểu thương đều đồng ý cần chỗ nghỉ ở lối vào chợ. Cuộc họp bàn về vị trí đặt ghế. Đại diện cư dân đề nghị đặt gần trạm xe buýt. Đại diện tiểu thương có thể cân nhắc vị trí đó với điều kiện lối đi của khách vẫn thông thoáng.',
];
const closingHours = '한 도서관은 밤 열 시까지 문을 열자는 제안의 타당성을 검토했다. 한 달간 평일 저녁 이용자에게 연장 운영을 원하는지 물었다. 응답자 중 절반 이상이 원한다고 답했다. 다만 이 조사만으로는 시간을 늘렸을 때 실제 방문객이 늘어난다는 점을 입증하기 어렵다.';
const day41: readonly Item[] = [
  listen(marketMeeting, ['회의에서 주로 논의한 것은 무엇입니까?', ['의자를 놓을 위치', '시장을 여는 요일', '버스 정류장의 이전', '새 상인의 모집 기준'], '의자를 어디에 놓을지 là quyết định đang được bàn.']),
  listen(marketMeeting, ['Điểm nào hai bên đã thống nhất?', ['Lối vào chợ cần chỗ nghỉ', 'Ghế chỉ được đặt gần trạm xe buýt', 'Phải chuyển lối đi của khách', 'Cần dời cả khu vực bán hàng'], 'Câu đầu nói cả cư dân và tiểu thương đồng ý cần chỗ nghỉ.']),
  listen(marketMeeting, ['Đại diện tiểu thương đặt điều kiện gì?', ['Ghế không chắn lối khách đi', 'Ghế phải nằm trong cửa hàng', 'Chỗ nghỉ chỉ dành cho người đi xe buýt', 'Mọi người góp tiền trước khi chọn vị trí'], '길을 막지 않는다는 전제 nêu điều kiện để cân nhắc vị trí.']),
  writing('Viết “Đại diện cư dân đã đề xuất một vị trí gần trạm xe buýt”. Dùng 주민 대표, 정류장, 가까운 위치 và 제안하다, đuôi -다.',
    '주민 대표는 정류장과 가까운 위치를 제안했다', 'Người đề xuất là đại diện cư dân. Giữ ý gần trạm.',
    undefined, ['주민 대표는 정류장에 가까운 위치를 제안했다']),
  choice(['Ai được hỏi trong khảo sát?', ['Người dùng thư viện buổi tối các ngày trong tuần', 'Mọi người có thẻ thư viện trong thành phố', 'Khách chỉ đến vào dịp cuối tuần', 'Nhân viên đang phụ trách ca sáng'], '평일 저녁 이용자 xác định nhóm đã được hỏi.'], closingHours),
  choice(['조사 결과를 바르게 설명한 것을 고르십시오.', ['응답자의 절반 이상이 운영 시간 연장을 원했다', '밤 열 시 이후에 찾는 사람이 절반을 넘었다', '조사에 참여한 사람은 모두 연장을 반대했다', '연장 운영을 시작한 뒤 실제 방문객이 늘었다'], 'Dữ liệu ghi tỷ lệ người muốn kéo dài giờ mở cửa.'], closingHours),
  writing('Viết “Họ đã hỏi có muốn kéo dài giờ hoạt động hay không”. Dùng 연장 운영 và 원하다 với câu hỏi gián tiếp, đuôi -다.',
    '연장 운영을 원하는지 물었다', 'Đuôi -는지 biến câu hỏi có muốn hay không thành nội dung của động từ hỏi.',
    undefined, ['연장 운영을 원하는지 질문했다']),
  choice(['Điều gì cần thêm dữ liệu để kết luận?', ['Sau khi mở lâu hơn, lượt đến có thực sự tăng hay không', 'Có quá nửa số người trả lời muốn kéo dài giờ hay không', 'Bài khảo sát hỏi về việc giữ thư viện mở đến mấy giờ', 'Người được hỏi có sử dụng thư viện vào ngày thường không'], 'Câu cuối phân biệt ý muốn được ghi và lượng khách sau thay đổi.'], closingHours),
  choice(['Mục đích của đoạn văn là gì?', ['Trình bày kết quả khảo sát và giới hạn của kết luận về đề xuất', 'Thông báo lịch mới đã được áp dụng cho toàn thành phố', 'Mời đăng ký nhận thẻ thư viện trước tháng sau', 'Chứng minh ca tối luôn đông hơn ca sáng'], 'Đoạn nêu đề xuất, kết quả hỏi ý kiến và điều dữ liệu chưa chứng minh.'], closingHours),
  writing('Điền “Số khách thực tế vẫn chưa được thống kê”. Dùng 실제 방문객 수, 아직 và 집계되다, đuôi -다.',
    '실제 방문객 수는 아직 집계되지 않았다', 'Phân biệt lượt đăng ký với lượt có mặt.',
    '연장 운영 신청은 받았지만 (㉠).', ['아직 실제 방문객 수는 집계되지 않았다']),
];

const gymAccess: Scene = [
  '이번 회의의 쟁점은 체육관 예약 시간을 모두 인터넷으로 배정할지였습니다. 한 주민은 신청이 간단해진다는 점에서 그 제안에 설득력이 있다고 말했습니다. 다른 주민은 모두 인터넷을 쓸 수 있다는 전제가 맞지 않는다며 반박했습니다. 그는 인터넷 신청을 받되 일부 시간은 현장에서도 신청할 수 있게 하자고 했습니다.',
  'Cuộc họp bàn việc có chia toàn bộ khung giờ đặt nhà thi đấu qua mạng hay không. Một cư dân thấy cách đó thuyết phục vì đơn giản hóa đăng ký. Người khác phản bác tiền đề rằng ai cũng dùng được mạng và đề nghị vẫn nhận trực tuyến nhưng dành một phần khung giờ để đăng ký tại chỗ.',
];
const bookReturn = '도서관은 반납함을 외부에 두는 방안의 타당성을 검토했다. 이용객은 문을 닫은 뒤에도 책을 반납할 수 있게 된다. 다만 책이 젖어 훼손되지 않도록 비를 막을 곳에 상자를 둔다. 큰 책은 상자에 들어가지 않아 예외로 두고 데스크에서 받는다. 실효성은 한 달간 이용 건수와 훼손 기록으로 평가할 계획이다.';
const day42: readonly Item[] = [
  listen(gymAccess, ['Vì sao ý kiến thứ nhất ủng hộ đăng ký qua mạng?', ['Thủ tục đăng ký sẽ đơn giản hơn', 'Người đến tại chỗ không còn cần hẹn giờ', 'Nhà thi đấu có thể tăng số sân', 'Mọi khung giờ đã được chia sẵn'], '신청이 간단해진다는 점 là lý do được nói rõ.']),
  listen(gymAccess, ['두 번째 주민이 문제로 본 전제는 무엇입니까?', ['모든 이용자가 인터넷을 쓸 수 있다', '현장 접수는 비용이 많이 든다', '모든 이용자가 같은 시간대를 원한다', '인터넷 신청 결과가 바로 나온다'], 'Phản bác nhắm vào tiền đề về khả năng sử dụng mạng.']),
  listen(gymAccess, ['Đề xuất điều chỉnh là gì?', ['Vẫn nhận qua mạng và dành một phần khung giờ đăng ký tại chỗ', 'Dành toàn bộ khung giờ cho người tới trực tiếp', 'Bỏ yêu cầu đặt chỗ cho mọi khung giờ', 'Chỉ nhận qua mạng và kéo dài giờ đăng ký'], '받되 giữ cách hiện tại và câu sau giới hạn phần bổ sung.']),
  writing('Viết “Một số khung giờ có thể đăng ký tại chỗ”. Dùng 일부 시간대, 현장 và 신청하다 ở dạng chỉ khả năng, đuôi -다.',
    '일부 시간대는 현장에서 신청할 수 있다', '일부 giữ phạm vi một phần khung giờ.',
    undefined, ['일부 시간대는 현장에서도 신청할 수 있다']),
  choice(['Vì sao đặt thùng trả sách ở ngoài?', ['Để người dùng trả sách cả sau giờ đóng cửa', 'Để thay toàn bộ quầy hướng dẫn', 'Để đổi sách đã hỏng lấy sách mới', 'Để chuyển sách lớn sang kho khác'], 'Câu hai nêu lợi ích chính là trả sau giờ đóng cửa.'], bookReturn),
  choice(['반납함을 놓을 장소의 조건은 무엇입니까?', ['상자에 비가 들지 않도록 할 수 있는 곳', '직원이 이미 책을 점검한 곳', '이용객이 큰 책을 고를 수 있는 곳', '도서관 문이 열린 시간에만 갈 수 있는 곳'], 'Vị trí phải che được mưa để sách không bị ướt.'], bookReturn),
  writing('Điền “Riêng sách lớn sẽ được nhận ở quầy”. Dùng 큰 책, 데스크 và 받다 với văn phong -다.',
    '큰 책은 데스크에서 받는다', '은 đặt sách lớn thành nhóm được xử lý riêng.',
    '일반 책은 건물 밖에서도 반납할 수 있다. 다만 (㉠).', ['큰 책만 데스크에서 받는다']),
  choice(['Loại nào được xử lý như ngoại lệ?', ['Sách lớn không vừa thùng', 'Sách trả trong giờ thư viện mở', 'Mọi cuốn đã mượn hơn một tuần', 'Sách từng bị người đọc làm ướt'], 'Câu bốn nêu rõ sách lớn không vừa thùng.'], bookReturn),
  choice(['Dùng thông tin gì để đánh giá cách làm?', ['Lượt sử dụng thùng và ghi nhận sách hư hại sau một tháng', 'Độ dài giờ mở cửa trước khi có thùng', 'Số cuốn người dùng muốn mua ở thư viện', 'Tên người trực ở quầy mỗi buổi'], 'Câu cuối nêu hai chỉ số cụ thể để đánh giá.'], bookReturn),
  writing('Điền “Chúng tôi sẽ đánh giá hiệu quả thực tế sau một tháng”. Dùng 한 달 뒤, 실효성 và 평가하다, đuôi -겠습니다.',
    '한 달 뒤에 실효성을 평가하겠습니다', 'Báo một việc sẽ làm tại mốc một tháng.',
    '이번 주부터 새 회수함을 운영합니다. (㉠).', ['한 달 뒤 실효성을 평가하겠습니다']),
];

const kidsStudio: Scene = [
  '아이들이 쓸 수 있는 공방을 늘리자는 제안에 반박도 있었습니다. 장비를 더 사면 이용할 기회가 늘어난다는 주장에는 설득력이 있습니다. 다만 장비를 안전하게 쓰려면 처음 온 사람을 도울 직원이 있어야 합니다. 그래서 저는 장비를 사기 전에 안내할 인력을 확보할 수 있는지 먼저 살펴봐야 한다고 생각합니다.',
  'Có ý kiến phản bác đề xuất mở rộng xưởng cho trẻ. Lập luận mua thêm thiết bị để tăng cơ hội sử dụng có sức thuyết phục. Tuy vậy cần nhân viên hướng dẫn người mới để sử dụng an toàn. Người nói muốn xem có thể bố trí người hướng dẫn trước khi mua thiết bị hay không.',
];
const borrowingPolicy = '주민 센터는 공간 운영의 실효성을 높이기 위해 예약 취소 절차를 바꾸기로 했다. 이전에는 직접 가서 취소해야 했다. 이 때문에 쓰지 않는 시간을 제때 돌려놓기 어려웠다. 이제는 전화로도 취소할 수 있게 한다. 단, 시작 시간이 지나서 취소한 경우는 예외로 두고 다음 주 예약을 한 번 제한한다.';
const day43: readonly Item[] = [
  listen(kidsStudio, ['말하는 사람이 인정한 장점은 무엇입니까?', ['장비를 늘리면 이용 기회가 많아진다', '직원을 더 두면 장비가 곧바로 싸진다', '처음 온 어린이는 안내 없이도 장비를 쓸 수 있다', '같은 장비를 쓰면 모두 안전하게 작업한다'], 'Người nói công nhận mua thêm thiết bị có thể tăng cơ hội sử dụng.']),
  listen(kidsStudio, ['Người nói đặt bước nào trước quyết định mua thiết bị?', ['Kiểm tra có bố trí được nhân viên hướng dẫn hay không', 'Tăng phí để mọi người dùng ít thiết bị hơn', 'Chuyển toàn bộ thiết bị sang phòng khác', 'Mở xưởng trước khi tìm người hướng dẫn'], '사기 전에 đánh dấu rõ việc cần kiểm tra trước.']),
  writing('Điền “Trước hết cần xem xét tính hợp lý của đề xuất”. Dùng 먼저, 제안의 타당성 và 검토하다 với -아/어야 한다.',
    '먼저 제안의 타당성을 검토해야 한다', 'Từ 먼저 xác định bước đánh giá trước khi quyết định.',
    '자료만으로는 효과의 입증이 어렵다. 따라서 (㉠).', ['제안의 타당성을 먼저 검토해야 한다']),
  choice(['Bước hủy trước đây có trở ngại gì?', ['Phải đến trực tiếp mới hủy được', 'Phải gọi hai lần sau giờ bắt đầu', 'Hệ thống tự hủy mọi lượt đặt trước', 'Không có khung giờ nào có thể trả lại'], 'Câu hai nêu yêu cầu đến nơi trực tiếp để hủy.'], borrowingPolicy),
  choice(['변경하는 절차의 내용으로 맞는 것을 고르십시오.', ['전화를 이용한 예약 취소가 가능해진다', '예약 신청은 앞으로 현장에서만 가능하다', '이용 시작 전에는 예약을 취소할 수 없다', '방을 쓰지 않으면 자동으로 예약이 취소된다'], '전화로도 취소 bổ sung cách hủy bằng điện thoại.'], borrowingPolicy),
  writing('Điền “Vì vậy có thể hủy lượt đặt mà không cần đến trung tâm”. Dùng 그래서, 센터에 가다, -지 않고도 và 예약을 취소하다 ở dạng có thể.',
    '그래서 센터에 가지 않고도 예약을 취소할 수 있다', 'Câu diễn đạt tác dụng của kênh hủy qua điện thoại.',
    '앞으로는 전화로도 취소 요청을 받는다. (㉠).', ['그래서 센터에 가지 않고도 예약 취소가 가능하다']),
  choice(['Trường hợp nào bị hạn chế một lượt đặt tuần tới?', ['Hủy sau giờ bắt đầu đã đặt', 'Hủy trước giờ bắt đầu qua điện thoại', 'Đến tại chỗ lúc đặt lịch lần đầu', 'Dùng đúng giờ và hoàn thành buổi học'], 'Câu cuối nêu 예외 khi giờ bắt đầu đã qua.'], borrowingPolicy),
  choice(['Kết luận nào đúng theo đoạn?', ['Cách hủy được mở thêm. Việc hạn chế chỉ áp dụng với trường hợp hủy muộn nêu trong đoạn.', 'Mọi lượt hủy đều bị hạn chế cùng mức.', 'Trung tâm đã chứng minh số lượt dùng phòng tăng gấp đôi.', 'Không cần đến trung tâm để sử dụng phòng sau khi đặt.'], 'Tách thay đổi chung và điều kiện xử lý riêng. Đoạn không nêu kết quả đo được.'], borrowingPolicy),
  writing('Điền “Tiền đề này cần được xác nhận trước”. Dùng 이 전제, 먼저 và 확인하다 với -아/어야 한다.',
    '이 전제는 먼저 확인해야 한다', 'Câu nhắc kiểm tra điều kiện trước khi kết luận có thể áp dụng rộng.',
    '이 방식은 모든 층에서 전화를 받을 수 있다는 조건에서만 가능하다. 아직 다른 층의 상황을 모르므로 (㉠).',
    ['먼저 이 전제를 확인해야 한다']),
  choice(['Đề yêu cầu nêu ích lợi, trở ngại và cách khắc phục khi chia sẻ dụng cụ. Dàn ý nào đủ cả ba?', ['Giảm chi phí mua → khó theo dõi giờ trả → ghi hạn trả và gửi nhắc', 'Giới thiệu món đắt → kể món rẻ → kết luận đồ cũ dễ bán', 'Nêu cách đặt chỗ → mô tả giao diện → giải thích cách đổi mật khẩu', 'Kể hai món dụng cụ → so màu → chọn hãng sản xuất'], 'Dàn ý đầu có điểm lợi, vấn đề và biện pháp gắn đúng vấn đề.']),
];

const campusMentors: Scene = [
  '학교에서는 신입생에게 선배를 한 명씩 연결해 주는 제도를 논의하고 있습니다. 많은 학생이 처음에 수업 장소나 신청 절차를 몰라 어려움을 겪는다는 것이 그 근거입니다. 그러나 선배가 모든 질문에 답할 수 있다는 전제는 현실적이지 않습니다. 저는 자주 나오는 질문은 안내문에 정리하고, 개인적인 어려움이 있는 학생에게 선배를 연결하는 방안이 더 적절하다고 생각합니다.',
  'Trường đang bàn việc ghép mỗi sinh viên mới với một anh chị khóa trên. Lý do là nhiều sinh viên mới gặp khó khăn vì chưa biết địa điểm học hoặc thủ tục đăng ký. Người nói thấy giả định anh chị có thể trả lời mọi câu hỏi thiếu thực tế. Họ đề nghị đưa câu hỏi phổ biến vào bản hướng dẫn và kết nối riêng những bạn có khó khăn cá nhân.',
];
const foodContainers: Scene = [
  '행사에서 쓸 일회용 그릇을 줄이자는 데에는 이견이 없었습니다. 쟁점은 다회용 그릇을 빌리는 비용을 누가 낼지였습니다. 주최 측이 비용을 모두 내야 한다는 의견도 있었지만, 그 방식의 실효성을 보려면 대여비와 세척비를 함께 따져야 합니다. 그래서 이번에는 한 행사에서만 써 보고 실제로 든 비용을 기록하기로 했습니다.',
  'Mọi bên đều nhất trí giảm bát đĩa dùng một lần tại sự kiện. Điểm còn bàn là ai trả phí thuê đồ dùng lại. Có ý kiến để ban tổ chức trả hết, nhưng muốn đánh giá hiệu quả thực tế thì cần xét cả phí thuê và rửa. Lần này họ quyết định chỉ thử ở một sự kiện rồi ghi chi phí thực tế.',
];
const nightCourse = '지역 센터는 저녁 수업을 원하는 사람이 많다는 의견을 받았다. 제안의 타당성을 보려고 지난달 저녁 설명회의 신청 인원을 확인했다. 그러나 그 설명회는 한 번만 열렸고, 정기 수업에 계속 참여하려는 사람을 따로 조사하지 않았다. 설명회의 신청 인원만으로는 정기 수업 수요의 입증이 어렵다. 센터는 네 주 동안 참여할 수 있는지를 별도로 물은 뒤 수업 횟수를 정하려고 한다.';
const repairCost = '공유 창고는 모든 대여자에게 같은 수리비를 받는 방안을 내놓았다. 비용을 고르게 나누면 관리가 쉽다는 점은 설득력이 있다. 하지만 거의 빌리지 않는 사람도 같은 금액을 내야 한다는 반박이 나왔다. 담당자는 기본 관리비는 같게 두되, 수리가 잦은 물건에는 이용 횟수에 따라 요금을 더 내는 예외를 제안했다. 어느 쪽이 나은지 보려면 실제 수리비와 이용 기록이 필요하다.';
const checkpoint: readonly Item[] = [
  listen(campusMentors, ['무엇을 근거로 새 제도가 논의되고 있습니까?', ['신입생이 장소나 신청 방법을 몰라 불편해한다', '선배들이 안내문을 읽을 시간이 부족하다', '기존 안내문을 신청하지 못한 선배가 많다', '수업 장소가 정해질 때마다 선배가 바뀐다'], 'Câu hai nêu khó khăn thực tế của sinh viên mới làm căn cứ.']),
  listen(campusMentors, ['Người nói thấy tiền đề nào thiếu thực tế?', ['Anh chị khóa trên có thể trả lời mọi câu hỏi', 'Có thể đưa câu hỏi thường gặp vào hướng dẫn', 'Sinh viên mới có thể gặp khó với thủ tục', 'Những khó khăn cá nhân cần người hỗ trợ'], 'Người nói trực tiếp bác khả năng một người trả lời mọi câu hỏi.']),
  listen(campusMentors, ['말하는 사람의 제안으로 맞는 것을 고르십시오.', ['공통 질문은 문서로 안내하고 개인에게는 선배를 연결한다', '학생마다 정리한 안내문을 선배 한 명에게 모두 보낸다', '수업 신청을 취소한 학생에게만 장소를 알려 준다', '신입생 스스로 모든 질문의 답을 찾아오게 한다'], 'Đề xuất chia câu hỏi phổ biến và khó khăn cá nhân thành hai cách hỗ trợ.']),
  writing('Điền “Hỏi đáp phổ biến sẽ được đưa vào bản hướng dẫn”. Dùng 자주 나오는 질문, 안내문 và 정리하다, đuôi -다.',
    '자주 나오는 질문은 안내문에 정리한다', 'Câu đưa cách xử lý chung để dành hỗ trợ cá nhân cho tình huống riêng.',
    '(㉠). 개인적인 사정이 있는 학생에게는 직접 상담을 제공한다.', ['자주 나오는 질문을 안내문에 정리한다']),
  choice(['Đã xác nhận được dữ liệu nào?', ['Số người đăng ký buổi giới thiệu buổi tối tháng trước', 'Số người có thể học đều bốn tuần', 'Số người đã dự đầy đủ một khóa tối', 'Số buổi mọi khóa sẽ mở vào tháng sau'], 'Đoạn nêu chỉ đã kiểm tra số người đăng ký buổi giới thiệu.'], nightCourse),
  choice(['글쓴이가 근거의 한계로 지적한 것은 무엇입니까?', ['한 번 열린 설명회만으로 지속적인 수요를 알기 어렵다', '설명회가 끝난 뒤 신청 인원이 모두 줄어들었다', '정기 수업에 원하는 내용이 포함되지 않았다', '저녁에 열린 수업의 결과를 여러 해 비교하지 않았다'], 'Một buổi giới thiệu duy nhất chưa cho biết khả năng theo lớp thường xuyên.'], nightCourse),
  writing('Điền “Cần kiểm tra khả năng tham gia trong bốn tuần”. Dùng 네 주 동안, 참여 가능 여부 và 확인하다 với -아/어야 한다.',
    '네 주 동안의 참여 가능 여부를 확인해야 한다', 'Kiểm tra khả năng theo đều bốn tuần, phù hợp với bước tiếp theo.',
    '한 번만 오는 행사와 달리 수업은 여러 번 이어진다. 따라서 (㉠).',
    ['네 주 동안 참여가 가능한지 확인해야 한다']),
  choice(['Trung tâm dự định dựa vào điều gì để chọn số buổi?', ['Khả năng tham gia trong bốn tuần', 'Số lần họp bàn về giờ mở cửa tháng trước', 'Số học viên đã học ca tối suốt một năm', 'Địa điểm tổ chức lần giới thiệu đầu tiên'], 'Câu kết định hỏi khả năng tham dự dài hơn trước khi chọn số buổi.'], nightCourse),
  choice(['Câu cuối có vai trò gì trong lập luận?', ['Đề xuất bước thu thập thêm thông tin để ra quyết định', 'Tuyên bố đề xuất lớp buổi tối đã bị hủy', 'Lặp lại hoàn toàn kết quả của chính buổi giới thiệu', 'Chuyển sang một đề tài khác về tuyển giáo viên'], 'Câu cuối trả lời vấn đề mà câu trước nêu là căn cứ chưa đủ.'], nightCourse),
  listen(foodContainers, ['Điểm nào đã được các bên đồng ý?', ['Giảm đồ đựng dùng một lần tại sự kiện', 'Ban tổ chức luôn trả toàn bộ phí thuê', 'Bỏ chi phí rửa khỏi phần đánh giá', 'Thử phương án tại mọi sự kiện năm nay'], '이견이 없었습니다 đánh dấu ý đã thống nhất.']),
  listen(foodContainers, ['비용을 알아볼 때 무엇을 함께 비교해야 합니까?', ['그릇 대여비와 세척비', '그릇 구입비와 행사 참가비', '행사장 임대료와 홍보비', '음식값과 이동 비용'], 'Người nói nêu cần xem cả tiền thuê và tiền rửa.']),
  writing('Điền “Chỉ thử tại một sự kiện trước”. Dùng 우선, 한 행사에서만 và 써 보다, văn phong -다.',
    '우선 한 행사에서만 써 본다', '한 행사에서만 giới hạn quy mô thử.',
    '다회용 그릇을 바로 모든 행사에 쓰기에는 아직 비용을 모른다. (㉠). 나중에 비용을 비교한다.',
    ['우선 한 행사에서만 사용해 본다']),
  listen(foodContainers, ['Việc nào sẽ tạo căn cứ cho quyết định về chi phí?', ['Ghi lại chi phí thực tế trong một lần thử', 'Chia phí đều trước khi biết mức phí', 'Chọn loại bát quen thuộc nhất', 'So tổng khách của các sự kiện trước'], '실제로 든 비용을 기록하기로 했다 nói đúng bước thu thập căn cứ.']),
  choice(['Tác giả công nhận điểm nào của cách thu cùng mức?', ['Dễ quản lý do chia đều chi phí', 'Rẻ nhất cho mọi người ít dùng', 'Giảm số lần phải sửa đồ', 'Cho biết chính xác ai làm hỏng món đồ'], 'Câu hai nêu điểm mạnh được công nhận.'], repairCost),
  writing('Điền một câu nhượng bộ “Cách này quả thực dễ quản lý”. Dùng 물론, 이 방식, 관리하다 và 쉽다, văn phong -다.',
    '물론 이 방식은 관리하기 쉽다', '물론 thừa nhận ưu điểm trước khi nêu khó khăn.',
    '매달 같은 요금을 받는다. (㉠). 그러나 이용 횟수가 적은 사람에게는 부담이 될 수 있다.',
    ['물론 이 방식은 관리가 쉽다']),
  choice(['어떤 반박이 나왔습니까?', ['거의 빌리지 않는 사람도 같은 수리비를 내야 한다', '수리비가 요금에 전혀 반영되지 않는다', '자주 이용하는 사람이 기본 관리비를 더 낸다', '공유 창고를 이용하는 사람의 수가 갑자기 줄었다'], 'Phản bác nói người hầu như không mượn vẫn phải đóng cùng mức.'], repairCost),
  choice(['Cách tính phí bổ sung nào được đề xuất?', ['Tính theo số lượt dùng đối với đồ thường phải sửa', 'Thu cùng một khoản mới mỗi lần với mọi món đồ', 'Bỏ luôn phí quản lý cơ bản cho tất cả', 'Tính phí dựa trên số người sống gần kho'], 'Đề xuất vẫn giữ phí cơ bản và giới hạn phần phụ trội theo loại đồ và lượt dùng.'], repairCost),
  choice(['Cần dữ liệu gì để đánh giá hai cách thu phí?', ['Chi phí sửa thực tế và lượt sử dụng', 'Danh sách nơi ở của từng người dùng', 'Chi phí thuê kho ở thành phố khác', 'Số món đồ từng được đề nghị mua mới'], 'Câu cuối nêu trực tiếp hai loại dữ liệu cần dùng.'], repairCost),
  writing('Điền “Chỉ từ việc được quan tâm chưa thể biết mức sử dụng thực tế”. Dùng 관심만으로는, 실제 이용 정도, 알다 và mẫu chỉ bất khả, đuôi -다.',
    '관심만으로는 실제 이용 정도를 알 수 없다', 'Kết luận giới hạn ở điều căn cứ chưa thể cho biết.',
    '안내 글을 본 사람은 많았다. 하지만 (㉠).', ['관심만으로는 실제 이용 정도를 알기 어렵다']),
  writing('Điền “Vì vậy cần thu thập cả ý kiến của những người gặp khó khi đặt chỗ”. Dùng 따라서, 예약이 어려운 사람, 의견, 모으다 với -아/어야 한다.',
    '따라서 예약이 어려운 사람의 의견도 모아야 한다', '도 giữ ý bổ sung nhóm có thể bị bỏ sót.',
    '예약을 마친 사람만 조사하면 이용에 어려움을 겪는 사례를 파악하기 어렵다. (㉠).',
    ['따라서 예약이 어려운 사람들의 의견도 모아야 한다']),
];

const patterns = [
  'N이 쟁점이다 / -다는 전제 아래. Tìm điểm phải quyết định và điều kiện đặt ra.',
  'V-는지 물었다 / V-다는 점을 입증하다. Đối chiếu câu hỏi khảo sát với kết luận.',
  'A/V-기는 하지만 / N도. Công nhận một điểm và nêu phần cần bổ sung.',
  'N에 한해 / N은 예외로 두다. Đặt điều kiện cạnh quy định.',
  'N의 필요성 → 문제 → 대안. Lập ý theo từng yêu cầu.',
  '예를 들어 / 다만. Dùng ví dụ có liên quan và giữ giới hạn của nó.',
  '물론 / 그러나 / 따라서. Theo dõi vai trò của từng câu trong lập luận.',
  'V-(으)려면 / V-는 편이 좋다. Gắn giải pháp với điều kiện và lý do.',
];

const narration = [
  'Trước hết, xác định chuyện hai bên đang bàn. Nghe phần họ đã đồng ý, rồi tìm đúng điểm còn phải quyết định.',
  'Câu tóm tắt phải giữ đúng mốc và nguồn. Khi gặp một câu mới, hãy dừng một nhịp và tìm thông tin làm căn cứ.',
  'Khi nghe một lời phản bác, ghi riêng lợi ích được công nhận và vấn đề còn vướng. Sau đó nghe xem người nói muốn giữ hay điều chỉnh cách làm.',
  'Đặt điều kiện cạnh quy định. Nếu bài đọc nêu một ngoại lệ, hãy ghi cụ thể ai hoặc vật gì thuộc trường hợp ấy.',
  'Đọc từng yêu cầu của đề và viết một ý chính cho mỗi yêu cầu. Thêm một lý do hoặc ví dụ dưới từng ý trước khi viết thành đoạn.',
  'Viết câu nêu nhận định rồi đưa một ví dụ trả lời đúng câu hỏi vì sao. Nếu ví dụ chỉ đúng trong một trường hợp, hãy nói rõ phạm vi.',
  'Đọc câu chuyển ý và gọi tên việc nó đang làm. Tách ý được công nhận ra khỏi trở ngại và cách tác giả đề nghị xử lý.',
  'Sau khi viết, rà bài theo ba lượt. Kiểm tra đã trả lời đủ ý, đọc lại thứ tự các đoạn, rồi xem đuôi câu và cách dùng từ.',
];

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u11.ts', authoredAt: '2026-12-16T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 11, startDay: 41,
  title: 'Lập luận theo yêu cầu', en: 'Develop an argument to answer a prompt',
  goals: [
    'Nghe điểm tranh luận, tiền đề và lời phản bác. Phân biệt điều đã thống nhất với điều còn phải quyết định.',
    'Đọc để đối chiếu nhận định với căn cứ, điều kiện và ngoại lệ.',
    'Tách yêu cầu đề, lập dàn ý và viết bài lập luận 600–700 ký tự có tiêu chí tự rà.',
  ],
  specs: lessons.map((lesson, i) => ({
    ...lesson, lectureIntro: 'Nghe mẫu rồi đọc theo.', lecture: lectureWithReview(narration[i]!),
  })),
  assessment: prepareGradeThreeAssessments(41, [day41, day42, day43, checkpoint]),
  vocabulary: gradeThreeVocabulary(11),
  narrationChunks: text => text.split('\n\n').flatMap(splitLecture),
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
