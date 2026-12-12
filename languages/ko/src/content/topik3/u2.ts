import { buildTopikUnit } from '../topik1/lesson-template.ts';
import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

// Unit 'ko:unit:topik3-2' owns these lessons, practice and assessments. Its days, quests and tests follow unit 1.
const unitId = 'ko:unit:topik3-2';
const prefix = 's3u2';

const timedRequest = study('write-deadline', 'Nhờ trả lời đúng hạn', 'Ask for a reply by a deadline', 'writing',
  'Viết một câu nêu rõ người nhận cần làm gì và trả lời trước mốc nào.',
  'Đọc câu trước và sau chỗ trống để xác định cần trả lời về việc gì. Viết yêu cầu và mốc chậm nhất trong cùng một câu. Trong email gửi cả nhóm, giữ đuôi câu trang trọng, nhìn lại xem giờ được hỏi và hạn trả lời có phải là hai mốc khác nhau hay không.',
  [['가능한 날짜를 알려 주십시오', 'Vui lòng cho biết ngày phù hợp.'], ['수요일까지 회신해 주십시오', 'Xin phản hồi chậm nhất thứ Tư.'], ['오전 중에 의견을 보내 주십시오', 'Vui lòng gửi ý kiến trong buổi sáng.'], ['회신을 받은 뒤 시간을 정하겠습니다', 'Chúng tôi sẽ chốt giờ sau khi nhận phản hồi.']],
  [['답장에 무엇을 쓰면 됩니까?', 'Tôi cần ghi gì trong thư trả lời?'], ['참석할 수 있는 날짜를 쓰시면 됩니다.', 'Anh chị có thể ghi ngày mình tham dự được.']],
  ['가능한 날짜를 알려 줘', '가능한 날짜를 알려 주십시오', 'Lời nhờ trong thông báo gửi cả nhóm cần dùng văn phong trang trọng phù hợp.'],
  [['Câu nào đặt hạn gửi thư vào thứ Tư?', '수요일까지 회신해 주십시오', '화요일부터 회신을 받겠습니다', '수요일에 모이기로 했습니다', 'Từ chỉ giới hạn đến hết mốc đi với thứ Tư.'],
    ['Khi nào người viết sẽ chốt giờ?', 'Sau khi nhận phản hồi', 'Trước khi mọi người gửi ý kiến', 'Ngay khi bắt đầu buổi sáng', 'Câu cuối đặt việc chốt giờ sau khi nhận thư.']]);

const writtenUpdate = study('write-confirmation', 'Xác nhận lịch mới', 'Confirm an updated schedule', 'writing',
  'Viết câu xác nhận lịch mới hoặc nhờ báo lại khả năng tham gia.',
  'Một email sửa lịch cần nêu phần thay đổi, rồi mới yêu cầu phản hồi về phương án mới. Xác định trong đoạn lịch đã được chốt hay vẫn đang được bàn. Dùng từ chỉ giới hạn đúng cho hạn trả lời và giữ cùng văn phong trong toàn email.',
  [['회의는 금요일로 옮겼습니다', 'Cuộc họp đã chuyển sang thứ Sáu.'], ['장소는 그대로입니다', 'Địa điểm giữ nguyên.'], ['새 일정에 참석할 수 있는지 확인해 주십시오', 'Vui lòng kiểm tra xem mình có tham gia được theo lịch mới hay không.'], ['목요일까지 답장해 주시면 감사하겠습니다', 'Xin cảm ơn nếu anh chị phản hồi chậm nhất thứ Năm.']],
  [['아직 의견을 받고 있습니까?', 'Vẫn đang nhận ý kiến ạ?'], ['아니요, 어제 일정을 확정했습니다.', 'Dạ, chúng tôi đã chốt lịch hôm qua rồi.']],
  ['회의를 금요일로 옮기자고 했습니다', '회의를 금요일로 옮겼습니다', 'Lời đề nghị chuyển ngày và thông báo việc đã chuyển ngày cho người nhận hai trạng thái khác nhau.'],
  [['Chi tiết nào vẫn giữ như lịch cũ?', 'Địa điểm tổ chức', 'Ngày tổ chức', 'Hạn gửi ý kiến', 'Câu hai xác nhận địa điểm giữ nguyên.'],
    ['Câu cuối yêu cầu hành động gì?', 'Trả lời chậm nhất thứ Năm', 'Đến họp vào thứ Năm', 'Chốt địa điểm trước buổi họp', 'Hạn thứ Năm đi với hành động gửi thư trả lời.']]);

const lessons: readonly LessonSpec[] = [
  study('report-questions', 'Thuật lại câu hỏi', 'Report a scheduling question', 'grammar',
    'Xác định người nhận câu hỏi rồi giữ đúng nội dung được hỏi.',
    'Khi thuật lại câu hỏi, giữ từ hỏi nếu câu gốc hỏi ngày, nơi hoặc thời gian. Với câu hỏi có hay không, giữ đủ đối tượng và điều người nói muốn xác nhận. Mẫu câu kết thúc bằng động từ hỏi giúp người nghe nhận ra đây là thông tin chưa có câu trả lời.',
    [['후보가 몇 곳이냐고 물었어요', 'Tôi hỏi có mấy địa điểm được cân nhắc.'], ['조율이 끝났냐고 물었어요', 'Tôi hỏi việc điều phối đã xong chưa.'], ['설문에 답했냐고 물었어요', 'Tôi hỏi người kia đã trả lời khảo sát chưa.'], ['후보는 어디냐고 물었어요', 'Tôi hỏi những địa điểm nào đang được cân nhắc.']],
    [['언제 모이냐고 물었어요?', 'Bạn đã hỏi khi nào cả nhóm gặp nhau à?'], ['네, 날짜를 먼저 물었어요.', 'Vâng, tôi hỏi ngày trước.']],
    ['언제 모인다고 물었어요', '언제 모이냐고 물었어요', 'Với câu hỏi thời điểm, giữ từ hỏi và dạng dẫn câu hỏi.'],
    [['Câu nào hỏi số lượng địa điểm?', '후보가 몇 곳이냐고 물었어요', '후보는 어디냐고 물었어요', '후보가 두 곳이라고 했어요', '몇 곳 hỏi có mấy địa điểm.'],
      ['Câu về việc điều phối hỏi điều gì?', 'Việc điều phối đã xong chưa', 'Có bao nhiêu người điều phối', 'Ai sẽ trả lời khảo sát', 'Câu hỏi giữ chữ chỉ kết thúc công việc.']]),
  study('relay-suggestions', 'Truyền lại lời rủ và đề nghị', 'Relay an invitation or a suggestion', 'grammar',
    'Phân biệt phương án người nói nêu ra với quyết định đã chốt.',
    'Mẫu tường thuật lời rủ giữ nghĩa cùng làm hoặc đưa ra phương án cho nhóm. Khi trả lời câu hỏi về lịch cuối cùng, cần tìm dấu hiệu đã đồng ý hoặc đã chốt ở phần sau. Từ chỉ hoãn có nghĩa dời sang lúc sau, và ngày mới vẫn cần được xác nhận riêng.',
    [['변경안을 같이 보자고 했어요', 'Có người đề nghị cùng xem phương án thay đổi.'], ['대관부터 알아보자고 했어요', 'Có người đề nghị tìm hiểu việc thuê địa điểm trước.'], ['행사의 연기를 논의하자고 했어요', 'Có người đề nghị bàn về việc hoãn sự kiện.'], ['변경안은 아직 정하지 않았어요', 'Phương án thay đổi vẫn chưa chốt.']],
    [['먼저 강당을 둘러보자고 했어요.', 'Có người đề nghị xem qua hội trường trước.'], ['그럼 입구에서 만나면 되겠네요.', 'Vậy gặp nhau ở lối vào là được nhỉ.']],
    ['변경안이 결정됐어요', '변경안을 검토하자고 했어요', 'Lời rủ xem xét chỉ đưa ra việc cần bàn. Một quyết định cần dấu hiệu đã chốt riêng.'],
    [['Theo ví dụ, việc nào được đề nghị làm trước?', 'Tìm hiểu việc thuê địa điểm', 'Chọn ngày tổ chức cuối cùng', 'Gửi thư thông báo đã hủy', 'Câu hai đặt việc tìm hiểu thuê địa điểm lên trước.'],
      ['Có thể kết luận gì về phương án thay đổi?', 'Phương án vẫn chưa chốt', 'Mọi người đồng ý với phương án mới', 'Phương án đã gửi cho người tham dự', 'Câu cuối xác nhận chưa có phương án cuối cùng.']]),
  study('relay-instructions', 'Truyền lại chỉ dẫn cho đúng người', 'Relay instructions to the right person', 'grammar',
    'Giữ người nhận lời chỉ dẫn và hành động họ phải làm.',
    'Với lời yêu cầu thực hiện một hành động, chọn dạng thích hợp theo phụ âm cuối của thân động từ. Với yêu cầu đừng làm, giữ dấu hiệu phủ định. Trong một đoạn có nhiều người, đánh dấu ai nói với ai để tránh gán hành động cho người truyền tin.',
    [['민수에게 먼저 가라고 했어요', 'Có người bảo Minsu đi trước.'], ['안내를 읽으라고 했어요', 'Có người bảo đọc hướng dẫn.'], ['수진에게 기다리라고 했어요', 'Có người bảo Sujin chờ.'], ['혼자 들어가지 말라고 했어요', 'Có người dặn đừng tự vào một mình.']],
    [['누가 열쇠를 가져와야 해요?', 'Ai phải mang chìa khóa đến?'], ['담당자가 지은 씨에게 가져오라고 했어요.', 'Người phụ trách bảo Jieun mang đến.']],
    ['서류를 읽라고 했어요', '서류를 읽으라고 했어요', 'Thân của động từ đọc có phụ âm cuối nên cần dạng nối có nguyên âm.'],
    [['Ai nhận lời chỉ dẫn đi trước trong câu mẫu?', '민수', '수진', '지은', 'Câu đầu gắn người nhận Minsu với việc đi trước.'],
      ['Việc nào bị nhắc không được làm?', 'Tự đi vào một mình', 'Đọc thông báo trước', 'Chờ ở ngoài cổng', 'Dạng phủ định nằm ở câu thứ tư.']]),
  study('relay-requests', 'Giữ đúng người được giúp', 'Keep the beneficiary in a request', 'grammar',
    'Xác định người được giúp trong từng lời nhờ.',
    'Hãy tìm người được hưởng lợi trong lời nhờ gốc. Khi người nói nhờ người nghe đưa hoặc làm gì cho chính mình, lời kể lại dùng dạng nhờ cho người nói gốc. Khi người nói yêu cầu giúp một người khác, giữ người thứ ba trong câu. Hai mẫu có thể yêu cầu cùng hành động nhưng khác người nhận.',
    [['친구가 우산을 빌려 달라고 했어요', 'Bạn nhờ cho mượn ô.'], ['지은 씨가 자료를 보내 달라고 했어요', 'Jieun nhờ gửi tài liệu cho mình.'], ['민수에게 지도를 주라고 했어요', 'Có người dặn đưa bản đồ cho Minsu.'], ['친구에게 길을 알려 주라고 했어요', 'Có người bảo chỉ đường cho bạn.']],
    [['지은 씨가 무엇을 부탁했어요?', 'Jieun nhờ việc gì?'], ['자기에게 사진을 보내 달라고 했어요.', 'Jieun nhờ gửi ảnh cho chính cô ấy.']],
    ['지은 씨가 제게 자료를 보내 주라고 했어요', '지은 씨가 제게 자료를 보내 달라고 했어요', 'Jieun nhờ người nghe gửi tài liệu cho cô ấy. Lời kể cần giữ cô ấy là người nhận tài liệu.'],
    [['Ai là người muốn nhận tài liệu ở câu thứ hai?', 'Jieun', 'Minsu', 'Người phụ trách', 'Người yêu cầu là Jieun và câu dùng dạng nhờ gửi cho chính người yêu cầu.'],
      ['Ở ví dụ về bản đồ, ai là người nhận?', '민수', '지은', '선생님', '민수에게 đánh dấu người được đưa bản đồ.']]),
  study('listen-final-plan', 'Nghe và ghi lịch cuối cùng', 'Listen for the final arrangement', 'listening',
    'Tách lịch cũ, phương án đề nghị và lịch đã được xác nhận.',
    'Khi có hai hay ba khung giờ, ghi chúng theo thứ tự xuất hiện. Đánh dấu mốc nào chỉ được nêu để bàn. Tin xác nhận thường nằm sau câu từ chối hoặc lời đề nghị mới. Chỉ giữ thông tin địa điểm và người phụ trách nào chưa bị đổi.',
    [['오전 회의는 취소됐어요', 'Cuộc họp buổi sáng đã bị hủy.'], ['두 시로 옮기자고 했어요', 'Có người đề nghị chuyển sang hai giờ.'], ['회의는 세 시로 확정됐어요', 'Cuộc họp đã chốt lúc ba giờ.'], ['자료는 수진 씨가 준비해요', 'Sujin chuẩn bị tài liệu.']],
    [['두 시로 정해졌어요?', 'Đã chốt hai giờ rồi à?'], ['아니요, 회의실이 비는 네 시로 정했어요.', 'Chưa, đã chốt bốn giờ vì lúc đó phòng họp trống.']],
    ['Hai giờ là giờ đã chốt', 'Hai giờ là phương án ở câu mẫu thứ hai', 'Tìm dấu hiệu đã xác nhận trước khi chọn khung giờ cuối.'],
    [['Trong các câu mẫu, giờ họp cuối là mấy giờ?', '세 시', '두 시', '아홉 시', 'Câu thứ ba xác nhận ba giờ. Hội thoại bên dưới dùng một tình huống luyện khác.'],
      ['Ai chuẩn bị tài liệu theo câu cuối của nhóm mẫu?', '수진 씨', '민수 씨', '담당자', 'Câu cuối nêu đích danh Sujin.']]),
  study('read-schedule-options', 'Đọc lịch và lọc phương án', 'Compare schedules and constraints', 'reading',
    'Ghép điều kiện về giờ, phòng và người tham gia để chọn lịch khả thi.',
    'Tách điều bắt buộc khỏi đề nghị. Gạch các khung giờ không đáp ứng dù chúng phù hợp về địa điểm. Nếu văn bản nói cần kiểm tra lại, ghi phương án là tạm thời. Kiểm cả người nhận nhiệm vụ và mốc phản hồi trước khi chọn.',
    [['화요일에는 강당을 빌릴 수 있어요', 'Thứ Ba có thể thuê hội trường.'], ['팀장은 수요일에만 시간이 돼요', 'Trưởng nhóm chỉ rảnh thứ Tư.'], ['수요일에는 작은 방을 쓸 수 있어요', 'Thứ Tư có thể dùng phòng nhỏ.'], ['방의 크기는 다시 확인해야 해요', 'Cần kiểm lại kích thước phòng.']],
    [['어느 날 팀장이 올 수 있어요?', 'Ngày nào trưởng nhóm có thể tới?'], ['오늘은 어렵고, 내일은 올 수 있어요.', 'Hôm nay khó, ngày mai có thể đến.']],
    ['Đã chốt phòng nhỏ', 'Có thể dùng phòng nhỏ, còn cần kiểm kích thước', 'Một phương án khả thi về ngày vẫn còn điều kiện về phòng cần kiểm tra.'],
    [['Nếu cần trưởng nhóm có mặt, phương án nào còn xem xét được?', 'Phòng nhỏ thứ Tư', 'Hội trường thứ Ba', 'Hội trường cả hai ngày', 'Người và phòng cùng phù hợp vào thứ Tư.'],
      ['Còn dữ kiện nào phải xác nhận?', 'Kích thước của phòng', 'Ngày trưởng nhóm rảnh', 'Khả năng thuê phòng thứ Ba', 'Câu cuối yêu cầu kiểm kích thước.']]),
  {
    ...timedRequest,
    types: [
      writing('Viết bằng Hangul câu xin phản hồi chậm nhất thứ Tư, dùng đuôi trang trọng.', '수요일까지 회신해 주십시오', '까지 đánh dấu hạn cuối gửi phản hồi.'),
      writing('Điền trọn một câu nhờ báo số người tham dự chậm nhất thứ Năm. Dùng 참석 인원 và văn phong trang trọng.',
        '목요일까지 참석 인원을 알려 주십시오',
        'Số người giúp đặt đủ chỗ. Thứ Năm là hạn báo lại, thứ Sáu là ngày đặt phòng.',
        '다음 달 모임의 자리를 준비하고 있습니다. (㉠) 금요일에는 인원에 맞는 방을 예약하겠습니다.',
        ['목요일까지 참석 인원을 알려 주시기 바랍니다', '목요일까지 참석 인원을 알려 주시면 감사하겠습니다', '참석 인원을 목요일까지 알려 주십시오']),
    ],
  },
  {
    ...writtenUpdate,
    types: [
      writing('Viết bằng Hangul câu thông báo địa điểm vẫn giữ nguyên, dùng đuôi trang trọng.', '장소는 그대로입니다', '그대로 xác nhận địa điểm không đổi.'),
      writing('Điền trọn câu nhờ xác nhận có tham gia được theo lịch mới và hồi đáp chậm nhất thứ Ba. Dùng 참석 여부 hoặc dạng câu hỏi gián tiếp, viết theo văn phong trang trọng.',
        '새 일정에 참석하실 수 있는지 화요일까지 알려 주십시오',
        'Lịch họp mới đã được chốt. Chỗ trống xin xác nhận có thể tham dự lịch đó, với hạn rõ ràng.',
        '정기 회의를 다음 주 목요일로 옮겼습니다. (㉠) 답장을 바탕으로 좌석을 준비하겠습니다.',
        ['화요일까지 새 일정에 참석할 수 있는지 알려 주십시오', '새 일정에 참석할 수 있는지 화요일까지 알려 주십시오', '화요일까지 참석 여부를 알려 주십시오', '화요일까지 새 일정에 참석할 수 있는지 알려 주시기 바랍니다']),
    ],
  },
];

type Item = ChoiceSpec | TypedSpec;
type ListeningScene = readonly [transcript: string, translation: string];
const listen = ([transcript, translation]: ListeningScene, decision: Parameters<typeof choice>[0]) =>
  choice(decision, transcript, translation);

const venueCall: ListeningScene = [
  '수진 씨에게 장소 후보가 몇 곳이냐고 물었어요. 수진 씨는 두 곳이라고 했어요. 둘 다 대관이 가능하지만 가격은 아직 모른대요.',
  'Người nói hỏi Sujin có mấy nơi đang cân nhắc. Sujin đáp có hai nơi. Cả hai đều cho thuê được, còn giá vẫn chưa biết.',
];
const postponement = '운영진이 금요일 행사의 연기를 제안했습니다. 시간 조율을 위해 설문을 먼저 보내기로 했습니다. 변경안은 설문 결과를 확인한 뒤 정할 예정입니다.';
const firstDay: readonly Item[] = [
  listen(venueCall, ['Người nói đã hỏi Sujin thông tin gì?', ['Số địa điểm đang được cân nhắc', 'Giá thuê của phòng lớn nhất', 'Ngày quyết định phương án cuối', 'Nơi phải nộp đơn thuê phòng'], 'Lời hỏi ở đầu đoạn đi với số lượng địa điểm.']),
  listen(venueCall, ['Chọn thông tin đúng về hai địa điểm.', ['두 곳 모두 빌릴 수 있습니다', '두 곳의 가격이 이미 나왔습니다', '두 곳 중 한 곳만 빌릴 수 있습니다', '두 곳 중 더 싼 곳을 골랐습니다'], 'Cả hai cho thuê được. Đoạn nói chưa biết giá.']),
  choice(['Chọn câu kể lại câu hỏi “Bạn đã xem phòng chưa?”.', ['방을 봤냐고 물었어요', '방을 보자고 했어요', '방을 봤다고 말했어요', '방을 보라고 했어요'], 'Người nói hỏi việc xem phòng đã xảy ra chưa.']),
  writing('Viết câu “Tôi hỏi họ định gửi phiếu khảo sát khi nào”. Bắt đầu bằng 언제, dùng 설문을 보내다 và đuôi 물었어요.',
    '언제 설문을 보낼 거냐고 물었어요', '언제 giữ câu hỏi thời điểm, còn 거냐고 giữ việc gửi ở tương lai.',
    undefined, ['언제 설문을 보낼 것이냐고 물었어요']),
  choice(['Bước nào đã được quyết định làm trước?', ['Gửi khảo sát để điều phối thời gian', 'Công bố thời gian mới của sự kiện', 'Mở đặt chỗ cho ngày thứ Sáu', 'Công bố kết quả khảo sát trước'], 'Văn bản nói đã quyết định gửi khảo sát trước khi chốt lịch.'], postponement),
  choice(['Trạng thái của phương án thay đổi là gì?', ['Còn chờ kết quả khảo sát', 'Đã được tất cả đồng ý', 'Đã được công bố sáng nay', 'Đã xác nhận dời sang thứ Bảy'], 'Phương án dự kiến chốt sau khi xem kết quả.'], postponement),
  writing('Viết “Minsu đề nghị hoãn cuộc họp”. Dùng 민수 씨 làm chủ ngữ, 회의를 미루다 và đuôi 했어요.',
    '민수 씨가 회의를 미루자고 했어요', 'Đuôi 자고 truyền lại lời đề nghị.'),
  listen(['지은 씨는 모임을 금요일 저녁에 하자고 했어요. 하지만 참석자 두 명이 그날 일을 해요. 그래서 다른 날도 생각해 볼 거예요.',
    'Jieun đề nghị gặp tối thứ Sáu. Hai người tham dự phải làm việc hôm đó. Vì vậy nhóm sẽ cân nhắc ngày khác.'],
    ['Chọn câu giữ đúng trạng thái của tối thứ Sáu.', ['Mới là thời gian Jieun đề nghị', 'Đã được tất cả chấp nhận', 'Đã bị hủy vì chỗ gặp đóng cửa', 'Chắc chắn là lịch của cả nhóm'], 'Câu đầu chỉ báo đề nghị, hai câu sau cho biết còn cân nhắc.']),
  choice(['Chọn câu giữ đúng ý “họ đề nghị cùng kiểm phòng khác”.', ['다른 방도 확인해 보자고 했어요', '다른 방을 이미 확인했다고 했어요', '다른 방을 확인했냐고 물었어요', '다른 방만 쓰라고 했어요'], 'Cụm 자고 했어요 báo lời rủ cùng kiểm.']),
  writing('Viết “Tôi hỏi có cần điều phối thời gian không”. Dùng 시간 조율이 필요하다 và đuôi 물었어요.',
    '시간 조율이 필요하냐고 물었어요', 'Dạng dẫn câu hỏi giữ ý có cần điều phối hay không.'),
];

const groupRecording: ListeningScene = [
  '운영진이 민수 씨에게 마이크를 가져오라고 했어요. 지은 씨는 저한테 연습 자료를 보내 달라고 했어요. 마이크는 오후에 쓰지만 자료는 오전에 필요하대요.',
  'Ban điều hành bảo Minsu mang micro. Jieun nhờ người nói gửi tài liệu tập cho Jieun. Micro dùng buổi chiều, tài liệu cần buổi sáng.',
];
const libraryRoles = '도서관 행사 준비 기록입니다. 담당자가 수진 씨에게 의자를 놓으라고 했습니다. 동문에게는 발표 순서를 확인해 달라고 부탁했습니다. 발표 자료는 아직 받지 못했습니다.';
const secondDay: readonly Item[] = [
  listen(groupRecording, ['Ai được giao mang micro?', ['민수 씨', '지은 씨', '말하는 사람', '운영진'], 'Ban điều hành nói với Minsu về việc mang micro.']),
  listen(groupRecording, ['Theo lời nhờ trong đoạn, tài liệu cần được gửi cho ai?', ['지은 씨', '민수 씨', '운영진', '말하는 사람'], 'Jieun là người nhờ gửi tài liệu cho chính mình.']),
  choice(['Chọn lời tường thuật đúng của lời dặn “đừng mở cửa sổ”.', ['창문을 열지 말라고 했어요', '창문을 열자고 했어요', '창문을 열라고 했어요', '창문을 열었냐고 물었어요'], 'Dạng 지 말라고 giữ nội dung dặn đừng làm.']),
  writing('Viết “Người phụ trách bảo tôi đóng cửa”. Dùng 담당자 làm người nói, 저에게 làm người nhận lời dặn và 문을 닫다.',
    '담당자가 저에게 문을 닫으라고 했어요', 'Sau thân 닫 có phụ âm cuối, dùng 으라고.'),
  choice(['Sujin được giao việc gì?', ['Xếp ghế cho sự kiện', 'Kiểm thứ tự thuyết trình', 'Gửi tài liệu trình bày', 'Xác nhận lại địa điểm'], 'Câu đầu về phân công gắn Sujin với việc xếp ghế.'], libraryRoles),
  choice(['Việc gì còn chưa xong theo bản ghi?', ['Nhận tài liệu trình bày', 'Giao Sujin nhiệm vụ', 'Viết bản ghi chuẩn bị', 'Nhờ kiểm thứ tự thuyết trình'], 'Câu cuối nói vẫn chưa nhận tài liệu.'], libraryRoles),
  writing('Viết “Sujin nhờ tôi cho cô ấy mượn một cái bút”. Dùng 수진 씨, 저한테, 펜을 빌려 달라고 부탁하다 và đuôi -어요.',
    '수진 씨가 저한테 펜을 빌려 달라고 부탁했어요', '달라고 giữ Sujin là người xin mượn bút.'),
  choice(['Ai hưởng lợi trong lời nhờ của Minsu?', ['Một học viên mới cần bản đồ', 'Minsu cần một bản đồ', 'Người nghe muốn mượn bản đồ', 'Người phụ trách xin được chỉ đường'],
    'Người được trao bản đồ là học viên mới được nêu trong đoạn.'],
  '민수 씨가 안내를 맡은 저에게 새 학생에게 지도를 건네주라고 했습니다. 민수 씨는 이미 지도가 있습니다.'),
  listen(['담당자가 변경안을 먼저 읽으라고 했어요. 다음으로 설문에 답해 달라고 했어요. 응답은 내일 아침까지 받는다고 합니다.',
    'Người phụ trách bảo đọc phương án thay đổi trước, rồi nhờ trả lời khảo sát. Họ nhận phản hồi chậm nhất sáng mai.'],
  ['Người nghe phải làm hai việc theo thứ tự nào?', ['Đọc phương án thay đổi rồi trả lời khảo sát', 'Trả lời khảo sát rồi tìm phương án đổi lịch', 'Hỏi hạn mới rồi mới mở tài liệu', 'Gửi phương án riêng rồi đợi phản hồi'], '먼저 và 다음으로 đánh dấu thứ tự.']),
  writing('Viết “Giáo viên bảo tôi đưa tài liệu cho Jieun”. Dùng 선생님, 저한테, 지은 씨에게 và 자료를 주다, kết thúc bằng 했어요.',
    '선생님이 저한테 지은 씨에게 자료를 주라고 했어요',
    'Jieun là người được đưa tài liệu. Giáo viên là người đưa ra chỉ dẫn.',
    undefined, ['선생님이 저한테 자료를 지은 씨에게 주라고 했어요']),
];

const practiceRoom: ListeningScene = [
  '처음에는 목요일 저녁에 연습하자고 했어요. 그런데 그날 연습실을 빌릴 수 없어요. 금요일 저녁 일곱 시로 정했어요. 연습실은 원래 쓰던 곳이에요.',
  'Lúc đầu có đề nghị tập tối thứ Năm, nhưng ngày đó không thuê được phòng tập. Đã chốt bảy giờ tối thứ Sáu, tại phòng tập vẫn dùng.',
];
const roomOptions = '장소 후보는 두 곳입니다. 강당 대관은 토요일 오전에만 가능합니다. 작은 회의실은 토요일 오후에 쓸 수 있습니다. 발표자는 오후에만 올 수 있고 모임에는 열 명만 참석합니다. 작은 회의실에는 열두 명까지 들어갈 수 있습니다.';
const surveyReply = '지난 설문의 날짜로는 진행하기 어렵습니다. 변경안을 다시 보냅니다. (㉠) 회신을 모아 시간 조율을 마치겠습니다.';
const thirdDay: readonly Item[] = [
  listen(practiceRoom, ['Sau khi chốt, buổi tập diễn ra khi nào?', ['금요일 저녁 일곱 시', '목요일 저녁 일곱 시', '금요일 아침 일곱 시', '토요일 저녁 일곱 시'], 'Câu ba chốt bảy giờ tối thứ Sáu.']),
  listen(practiceRoom, ['Vì sao nhóm bỏ phương án ban đầu?', ['Thứ Năm không thuê được phòng tập', 'Các thành viên chỉ rảnh buổi sáng', 'Nhóm cần đổi sang phòng lớn hơn', 'Bảy giờ tối trùng giờ đóng cửa'], 'Lý do nêu ở câu sau phương án ban đầu.']),
  choice(['Chọn câu đúng ý “chưa chốt giờ” khi cả nhóm còn bàn.', ['아직 시간을 정하지 않았습니다', '이미 시간을 확인했습니다', '회의 시간을 공개했습니다', '새 시간에 모이기로 했습니다'], '아직 kết hợp phủ định cho biết chưa có giờ cuối.']),
  writing('Viết “Họ đã chốt chuyển cuộc họp sang sáng thứ Bảy”. Dùng 회의, 토요일 오전 và 옮기기로 했어요.',
    '회의를 토요일 오전으로 옮기기로 했어요', '으로 chỉ đích của việc chuyển lịch, còn 기로 했어요 đánh dấu quyết định.'),
  choice(['Theo điều kiện của người trình bày, phòng nào dùng được?', ['Phòng họp nhỏ chiều thứ Bảy', 'Hội trường sáng thứ Bảy', 'Hội trường chiều thứ Bảy', 'Phòng họp nhỏ sáng thứ Bảy'], 'Buổi chiều phù hợp với người trình bày và phòng nhỏ đủ cho nhóm.'], roomOptions),
  choice(['Thông tin nào giúp xác nhận phòng nhỏ đủ chỗ?', ['Có 10 người, phòng chứa tối đa 12', 'Có hai phương án địa điểm', 'Có hội trường vào buổi sáng', 'Người trình bày chỉ rảnh buổi chiều'], 'Ghép số người thực tế và sức chứa.'], roomOptions),
  writing('Điền câu nhờ cho biết khung giờ phù hợp chậm nhất Chủ nhật. Dùng 가능한 시간 và văn phong trang trọng.',
    '일요일까지 가능한 시간을 알려 주십시오', 'Chỗ trống xin thông tin giờ có thể tham gia để điều phối.',
    surveyReply, ['가능한 시간을 일요일까지 알려 주십시오', '일요일까지 가능한 시간을 알려 주시기 바랍니다']),
  choice(['Chọn câu đúng về mục đích của email khảo sát lại.', ['Tìm giờ thay thế phù hợp với mọi người', 'Xác nhận đã hoàn tất điều phối giờ', 'Báo đã chọn địa điểm duy nhất', 'Thông báo thời điểm đã được chốt'], 'Câu cuối cho biết cần tổng hợp thư trước khi điều phối xong.'], surveyReply),
  listen(['운영진이 행사 연기를 검토한 것은 맞아요. 하지만 강당 대관 문제가 해결됐어요. 처음 안내한 월요일에 행사를 열기로 했어요.',
    'Ban điều hành từng xem xét hoãn. Vấn đề thuê hội trường đã được giải quyết. Sự kiện sẽ diễn ra vào thứ Hai như thông báo đầu.'],
  ['Kết quả cuối cùng của việc bàn hoãn là gì?', ['Vẫn tổ chức thứ Hai như lịch cũ', 'Chuyển sự kiện sang tuần sau', 'Chỉ giữ ngày khi thuê được phòng khác', 'Tiếp tục chờ quyết định về địa điểm'], 'Lời cuối xác nhận vẫn tổ chức thứ Hai.']),
  writing('Viết “Hai phương án đều dùng được”. Dùng 두 변경안, 모두 và 가능하다, viết đuôi trang trọng.',
    '두 변경안 모두 가능합니다', '모두 áp dụng cho cả hai phương án.', undefined, ['두 변경안이 모두 가능합니다']),
];

const teamHandoff: ListeningScene = [
  '수진 씨가 장소를 아직 못 정했냐고 물었어요. 저는 강당 대관이 안 돼서 장소 후보를 다시 보고 있다고 했어요. 수진 씨는 금요일까지 변경안을 보내 달라고 했어요. 참가비는 바꾸지 않기로 했어요.',
  'Sujin hỏi chỗ tổ chức vẫn chưa chốt ư. Người kể nói đang xem lại các địa điểm vì không thuê được hội trường. Sujin nhờ gửi phương án đổi chậm nhất thứ Sáu. Nhóm quyết định giữ nguyên phí.',
];
const volunteerRoster = '토요일 행사 준비를 안내합니다. 오전에는 두 사람이 물건을 옮겨야 합니다. 지은 씨는 오전에 참여할 수 없어서 오후 접수처를 맡습니다. 민수 씨는 오전에만 참여하므로 물건을 옮깁니다. 아직 오전에 한 사람이 더 필요합니다.';
const rehearsalNotice = '시간 조율 결과를 안내합니다. 연습을 화요일에서 금요일로 옮깁니다. 장소는 예전과 같은 연습실입니다. (㉠) 참석이 어려운 사람에게는 담당자가 따로 연락하겠습니다.';
const replyEmail = '모임 참가 신청을 해 주셔서 감사합니다. 행사 연기로 다음 주 수요일에 모일 예정입니다. 새 일정에 참석할 수 있는지 확인하고 (㉠). 회신을 받은 뒤 명단을 다시 만들겠습니다.';
const photoGroup: ListeningScene = [
  '신청자가 저한테 사진을 대신 보내 달라고 했어요. 그런데 담당자는 사진을 받는 사람에게 직접 연락하라고 했어요. 그래서 제가 사진을 보내기 전에 받는 사람에게 연락할 거예요.',
  'Người đăng ký nhờ người kể gửi ảnh hộ. Người phụ trách dặn liên hệ trực tiếp với người nhận ảnh. Người kể sẽ liên hệ với người nhận trước khi gửi ảnh.',
];
const voteRecord = '행사 변경안을 정하기 위해 설문을 했습니다. 첫 번째 안은 토요일 오전, 두 번째 안은 일요일 오후입니다. 설문에서는 첫 번째 안의 응답이 더 많았습니다. 하지만 토요일에는 행사장 대관이 불가능하여 운영진이 다음 주에 다른 방법을 논의합니다.';
const newTuesday = '정기 회의는 목요일에 열릴 예정이었습니다. 다만 목요일에는 발표자가 참여할 수 없어 화요일로 옮겼습니다. (㉠) 예정대로 작은 방에서 모입니다.';

const checkpoint: readonly Item[] = [
  listen(teamHandoff, ['Sujin hỏi về điều nào?', ['Địa điểm đã được chọn hay chưa', 'Mức phí có cần giảm hay không', 'Đã công bố thứ tự trình bày chưa', 'Mọi người biết hạn đăng ký chưa'], 'Câu một là câu hỏi về việc đã chốt địa điểm hay chưa.']),
  listen(teamHandoff, ['Sujin muốn nhận thứ gì và vào lúc nào?', ['Phương án thay đổi chậm nhất thứ Sáu', 'Danh sách tham dự chậm nhất thứ Sáu', 'Thư xác nhận phí trong ngày hôm nay', 'Thông báo địa điểm vào tuần sau'], 'Từ 달라고 và mốc 금요일까지 đặt yêu cầu cụ thể.']),
  writing('Viết “Tôi hỏi họ định gặp ở đâu”. Bắt đầu bằng 어디에서 hoặc 어디서, dùng 만나 và giữ ý định trong câu hỏi gián tiếp.',
    '어디에서 만날 거냐고 물었어요', 'Giữ từ hỏi địa điểm và việc gặp trong tương lai.',
    undefined, ['어디에서 만날 것이냐고 물었어요', '어디서 만날 거냐고 물었어요']),
  choice(['Chọn câu truyền lại đúng lời “Cùng họp qua mạng nhé”.', ['온라인으로 회의하자고 했습니다', '온라인으로 회의하라고 했습니다', '온라인으로 회의했냐고 물었습니다', '온라인으로 회의했다고 말했습니다'], 'Mẫu 자고 truyền lại một lời rủ cùng làm.']),
  choice(['Sau điều chỉnh, ai phụ trách quầy tiếp nhận?', ['지은 씨', '민수 씨', '담당자', '다른 참석자'], 'Jieun không có mặt buổi sáng nên phụ trách quầy vào buổi chiều.'], volunteerRoster),
  choice(['Việc nào vẫn cần người bổ sung?', ['Chuyển đồ buổi sáng', 'Trực quầy tiếp nhận buổi chiều', 'Gửi danh sách vào buổi tối', 'Điều hành cả sự kiện cuối tuần'], 'Câu cuối nói cần thêm một người cho buổi sáng.'], volunteerRoster),
  writing('Viết “Người phụ trách dặn tôi đừng kiểm đồ một mình”. Dùng 담당자, 저에게, 혼자 물건을 확인하다 và đuôi 했어요.',
    '담당자가 저에게 혼자 물건을 확인하지 말라고 했어요', '지 말라고 chuyển lời dặn đừng làm.'),
  choice(['Phương án nào khớp với bản phân công?', ['민수 씨는 아침에 물건을 옮깁니다', '민수 씨는 오후에 접수처를 맡습니다', '지은 씨는 오전과 오후 모두 참여합니다', '오전에 필요한 사람이 모두 정해졌습니다'], 'Minsu chỉ tham gia buổi sáng và phụ trách chuyển đồ.'], volunteerRoster),
  writing('Điền trọn một câu nhờ kiểm tra khả năng tới buổi tập ngày mới và báo lại chậm nhất thứ Tư. Dùng 참석할 수 있는지 và văn phong trang trọng.',
    '수요일까지 참석할 수 있는지 알려 주십시오',
    'Thông báo cần biết có tới được theo lịch mới. Chỗ trống cũng đặt hạn phản hồi.',
    rehearsalNotice, ['참석할 수 있는지 수요일까지 알려 주십시오', '수요일까지 참석할 수 있는지 알려 주시기 바랍니다', '수요일까지 참석할 수 있는지 알려 주시면 감사하겠습니다']),
  choice(['Mục nào giữ nguyên sau khi chuyển lịch tập?', ['Phòng tập', 'Ngày tập', 'Hạn báo lại', 'Người được liên hệ riêng'], 'Câu ba giữ nguyên địa điểm tập.'], rehearsalNotice),
  choice(['Vì sao người tổ chức xin thư trả lời sau khi báo hoãn?', ['Để lập lại danh sách theo lịch mới', 'Để báo trước mức phí còn thiếu', 'Để thu hồi đơn của tất cả mọi người', 'Để xác nhận ai nhận email cũ'], 'Câu cuối nêu mục đích làm lại danh sách.'], replyEmail),
  writing('Điền phần còn thiếu sau từ nối. Yêu cầu phản hồi chậm nhất thứ Hai, dùng 월요일까지 và 회신하다 với đuôi trang trọng.',
    '월요일까지 회신해 주십시오', 'Câu trước đã yêu cầu kiểm khả năng tham dự. Phần điền đặt hạn hồi đáp.',
    replyEmail, ['월요일까지 회신해 주시기 바랍니다', '월요일까지 회신해 주시면 감사하겠습니다']),
  listen(photoGroup, ['Người kể được nhờ làm việc gì?', ['Gửi ảnh thay người đăng ký', 'Xin ảnh của người nhận', 'Sửa danh sách người đăng ký', 'Gọi cho người phụ trách ngay'], 'Ở câu đầu, người đăng ký nhờ người kể gửi ảnh hộ.']),
  listen(photoGroup, ['Người kể định làm gì trước khi gửi ảnh?', ['Liên hệ người nhận ảnh', 'Xin người đăng ký xác nhận địa điểm', 'Gửi lại ảnh cho người phụ trách', 'Lập lại danh sách liên hệ'], 'Chỉ dẫn của người phụ trách và câu cuối đều đặt liên hệ trước.']),
  writing('Viết “Jieun nhờ tôi tìm giúp một phòng trống cho cô ấy”. Dùng 지은 씨, 저한테, 빈 방을 찾아 달라고 và đuôi 했어요.',
    '지은 씨가 저한테 빈 방을 찾아 달라고 했어요', '달라고 cho biết Jieun là người cần giúp tìm phòng.'),
  choice(['Phương án nào được nhiều phản hồi hơn?', ['토요일 오전', '토요일 오후', '일요일 오전', '일요일 오후'], 'Phương án thứ nhất là sáng thứ Bảy và có nhiều phản hồi hơn.'], voteRecord),
  choice(['Vì sao chưa thể chốt phương án được nhiều người chọn?', ['Không thuê được chỗ tổ chức vào thứ Bảy', 'Tất cả người tham dự đều chọn Chủ nhật', 'Ban điều hành đã đóng khảo sát từ lâu', 'Lịch Chủ nhật trùng giờ thuyết trình'], 'Câu cuối nói giới hạn thuê địa điểm vào thứ Bảy.'], voteRecord),
  choice(['Câu nào hợp nhất với mạch thông báo đổi lịch?', ['회의 장소는 바꾸지 않았습니다', '새 장소는 다음에 정하겠습니다', '목요일 회의 장소를 다시 알려 드리겠습니다', '작은 방을 화요일에는 쓸 수 없습니다'], 'Câu tiếp theo giữ phòng nhỏ theo dự kiến, nên chỗ trống xác nhận địa điểm không đổi.'], newTuesday),
  writing('Viết một câu thông báo dời buổi thuyết trình sang chiều Chủ nhật. Dùng 발표, 일요일 오후 và 옮기다 ở quá khứ, đuôi trang trọng.',
    '발표를 일요일 오후로 옮겼습니다', '으로 gắn với thời điểm mới trong câu thông báo.'),
  choice(['Kết luận nào giữ đúng trạng thái cuối của phương án khảo sát?', ['Kết quả khảo sát đã có, lịch còn phải bàn', 'Phương án thứ nhất đã chốt chắc chắn', 'Mọi người được yêu cầu bỏ phiếu lại ngay', 'Ban điều hành dời hẳn sang Chủ nhật'], 'Bản ghi đã có kết quả ưu tiên nhưng còn cần bàn cách tổ chức.'], voteRecord),
];

const patterns = [
  'V-(느)냐고 / A-(으)냐고 / N(이)냐고 묻다. Trong hội thoại, -냐고 thường dùng trực tiếp.',
  'V-자고 하다: truyền lại lời rủ hoặc đề nghị cùng làm.',
  'V-(으)라고 하다 / V-지 말라고 하다. Thân có ㄹ dùng -라고 như 열라고.',
  'V-아/어 달라고 하다: nhờ cho mình. V-아/어 주라고 하다: dặn làm cho người khác.',
  '-자고 했어요 → -(으)로 정했어요: phân biệt phương án và kết quả.',
  '-에만 / -까지 / -아/어야 하다: lọc theo thời gian, sức chứa và yêu cầu.',
  'N까지 V-아/어 주십시오 / V-아/어 주시면 감사하겠습니다.',
  'V-(으)ㄹ 수 있는지 / 참석 여부를 알려 주시기 바랍니다.',
];

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u2.ts',
  authoredAt: '2026-12-12T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 2, startDay: 5,
  title: 'Sắp lịch, nhờ và đề nghị', en: 'Scheduling, requests and suggestions',
  goals: [
    'Tường thuật lời hỏi, chỉ dẫn, lời nhờ và đề nghị theo đúng vai người nói và người nhận.',
    'Theo dõi lịch cũ, lịch đang bàn và lịch đã chốt trong đoạn nghe và văn bản mới.',
    'Điền câu nhờ phản hồi có hành động và thời hạn trong email trang trọng.',
  ],
  specs: lessons,
  assessment: prepareGradeThreeAssessments(5, [firstDay, secondDay, thirdDay, checkpoint]),
  vocabulary: gradeThreeVocabulary(2),
  narrationChunks: splitLecture,
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
