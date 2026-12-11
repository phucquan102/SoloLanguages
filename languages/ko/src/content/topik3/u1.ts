import { vocabIdsInText } from '../authoring-checks.ts';
import { topik3VocabManifest } from '../manifest/topik3.ts';
import { buildTopikUnit } from '../topik1/lesson-template.ts';
import type { AssessmentSpec, ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { levelTwoVocabulary, splitLecture } from '../topik2/lesson-kit.ts';

// Unit 'ko:unit:topik3-1' owns the lessons and practice below. The builder creates its days, quests, tests and assessments.
const unitId = 'ko:unit:topik3-1';
const prefix = 's3u1';

const writing = (prompt: string, answer: string, explanation: string, passage?: string, alternatives?: readonly string[]): TypedSpec =>
  [prompt, answer, explanation, undefined, passage, undefined, alternatives];

const openingWriting = study('write-notice', 'Điền câu vào email thông báo', 'Complete a notice email', 'writing',
  'Đọc phần mở đầu và kết thư để xác định câu còn thiếu.',
  'Trong email tổ chức, xác định người gửi, người nhận và lý do viết. Câu thiếu thường có một chức năng chính, chẳng hạn thông báo thay đổi hoặc yêu cầu phản hồi. Giữ cùng văn phong trang trọng trong từng email.',
  [['장소가 바뀌었습니다', 'Địa điểm đã thay đổi.'], ['금요일까지 알려 주십시오', 'Vui lòng báo lại chậm nhất thứ Sáu.'], ['신청서는 이메일로 보내 주십시오', 'Vui lòng gửi đơn qua email.'], ['참가비는 따로 받지 않습니다', 'Chúng tôi không thu phí tham gia riêng.']],
  [['참석할 수 있습니까?', 'Anh chị có thể tham dự không?'], ['네, 참석할 수 있습니다.', 'Vâng, tôi có thể tham dự.']],
  ['장소가 바뀌었어', '장소가 바뀌었습니다', 'Trong thông báo chính thức, giữ mức độ trang trọng phù hợp với câu mở đầu và kết thư.'],
  [['Câu về đơn đăng ký yêu cầu điều gì?', 'Gửi đơn qua email', 'Đến quầy lấy đơn', 'Báo giờ qua email', 'Đơn là vật cần gửi, email là phương thức.'],
   ['Câu nào báo thay đổi đã xảy ra?', '장소가 바뀌었습니다', '참석할 수 있습니다', '신청서를 보냅니다', 'Dạng quá khứ cho biết đổi địa điểm đã xảy ra.']]);

const transferWriting = study('write-reply', 'Viết câu nhờ hồi đáp', 'Write a request for a reply', 'writing',
  'Điền lời nhờ phản hồi phù hợp với điều kiện và thời hạn.',
  'Đọc câu trước để biết người nhận cần báo điều gì. Câu sau thường nêu hạn hoặc lý do cần câu trả lời. Dùng cách yêu cầu lịch sự và giữ nguyên sự kiện của nguồn.',
  [['회신을 부탁드립니다', 'Xin anh chị phản hồi.'], ['가능한 시간을 알려 주십시오', 'Vui lòng cho biết khung giờ phù hợp.'], ['장소는 다시 안내하겠습니다', 'Chúng tôi sẽ thông báo lại địa điểm.'], ['궁금한 점은 담당자에게 문의하십시오', 'Vui lòng hỏi người phụ trách nếu có thắc mắc.']],
  [['누구에게 물어봐야 합니까?', 'Cần hỏi ai?'], ['담당자에게 문의하면 됩니다.', 'Có thể hỏi người phụ trách.']],
  ['장소를 이미 정했습니다', '장소는 다시 안내하겠습니다', 'Thông báo sẽ cập nhật địa điểm chưa cho biết địa điểm đã được xác nhận.'],
  [['Câu nào xin người nhận trả lời?', '회신을 부탁드립니다', '장소는 다시 안내하겠습니다', '참가비는 받지 않습니다', 'Câu đầu yêu cầu gửi phản hồi.'],
   ['Lời nhắc về khung giờ cần người nhận báo gì?', 'Giờ họ có thể tham gia', 'Giờ phòng đóng cửa', 'Giờ gửi thông báo cũ', '가능한 시간 là khung giờ người nhận có thể sắp xếp.']]);

const lessons: readonly LessonSpec[] = [
  study('report-updates', 'Truyền lại tin tức của người khác', 'Report someone else’s news', 'grammar',
    'Phân biệt tin người khác nói với nhận xét của chính mình.',
    'Khi kể lại một câu khẳng định, giữ ai là nguồn tin trước rồi mới giữ nội dung. Với động từ hiện tại, chọn đuôi theo thân từ. Đi đổi thành dạng không có phụ âm cuối, còn đọc có phụ âm cuối nên dùng kiểu dài hơn.',
    [['동문이 온다고 해요', 'Nghe nói một người từng học cùng trường sẽ đến.'], ['친구가 근황을 전한다고 해요', 'Bạn nói sẽ kể tình hình gần đây.'], ['운영진이 시간을 정한다고 해요', 'Nghe nói ban điều hành sẽ chốt giờ.'], ['참석자가 안내를 읽는다고 해요', 'Nghe nói người tham dự sẽ đọc hướng dẫn.']],
    [['운영진이 직접 정해요?', 'Ban điều hành trực tiếp chốt à?'], ['네, 운영진이 정한다고 들었어요.', 'Vâng, tôi nghe nói ban điều hành chốt.']],
    ['책을 읽다고 해요', '책을 읽는다고 해요', 'Với động từ đọc ở hiện tại, dùng dạng có phần nối trước lời tường thuật.'],
    [['Trong các câu mẫu, ai chốt giờ?', '운영진', '참석자', '동문', 'Câu ba cho biết ban điều hành là chủ thể của việc chốt giờ.'],
     ['Câu về việc đọc có sắc thái gì?', 'Truyền lại thông tin về việc đọc', 'Yêu cầu người nghe đọc tiếp', 'Xác nhận người đọc đã đọc xong', 'Lời tường thuật giữ nội dung đọc ở hiện tại.']]),
  study('report-details', 'Tường thuật trạng thái và danh từ', 'Report states and identity', 'grammar',
    'Chọn đuôi tường thuật theo tính từ hoặc danh từ.',
    'Với tính từ hiện tại, dùng thân từ nối đuôi tường thuật. Với danh từ đi cùng dạng là, thân kết thúc bằng phụ âm có thêm nguyên âm nối. Khi đọc lời báo về phí hoặc người phụ trách, kiểm loại vị ngữ trước khi chia.',
    [['참가비가 비싸다고 해요', 'Nghe nói phí tham gia cao.'], ['접수처가 멀다고 해요', 'Nghe nói nơi nhận hồ sơ ở xa.'], ['지은 씨가 담당자라고 해요', 'Nghe nói Jieun là người phụ trách.'], ['이 메일은 담당자의 회신이라고 해요', 'Nghe nói email này là thư phản hồi của người phụ trách.']],
    [['누가 담당자예요?', 'Ai là người phụ trách?'], ['지은 씨가 담당자라고 들었어요.', 'Tôi nghe nói Jieun là người phụ trách.']],
    ['참가비가 비싸는다고 해요', '참가비가 비싸다고 해요', 'Tính từ chỉ trạng thái dùng kiểu tường thuật của tính từ ngay cả khi kết thúc bằng nguyên âm.'],
    [['Đoạn mẫu tường thuật gì về phí?', 'Phí tham gia cao', 'Phí tham gia chưa công bố', 'Đã giảm phí tham gia', 'Tính từ trong câu đầu mô tả giá cao.'],
     ['Vị ngữ ở câu về Jieun thuộc loại nào?', 'Danh từ chỉ vai trò', 'Động từ chỉ hành động', 'Tính từ chỉ khoảng cách', 'Người phụ trách là vai trò được tường thuật.']]),
  study('report-timeline', 'Giữ thời và mốc trong lời tường thuật', 'Keep the timeline in reported speech', 'grammar',
    'Giữ riêng thời điểm của nội dung được kể và thời điểm nghe tin.',
    'Hậu tố quá khứ nằm trong phần nội dung khi sự việc đã xảy ra. Đuôi của động từ nghe hoặc nói cho biết lúc việc truyền tin xảy ra. Với lời báo về dự định, giữ dấu hiệu tương lai trong nội dung và kiểm mốc theo góc nhìn được nêu trong đoạn.',
    [['어제 왔다고 해요', 'Nghe nói người đó đã tới hôm qua.'], ['이미 보냈다고 들었어요', 'Tôi đã nghe nói người đó gửi rồi.'], ['다음 주에 만날 거라고 해요', 'Nghe nói sẽ gặp vào tuần sau.'], ['내일 보낸다고 들었어요', 'Tôi nghe nói ngày mai sẽ gửi.']],
    [['운영진이 벌써 정했어요?', 'Ban điều hành chốt chưa?'], ['네, 어제 정했다고 들었어요.', 'Vâng, tôi nghe nói họ chốt hôm qua rồi.']],
    ['이미 보낸다고 들었어요', '이미 보냈다고 들었어요', 'Khi ý cần truyền là đã gửi rồi, giữ dấu quá khứ trong nội dung.'],
    [['Việc nào mới là dự định được kể lại?', 'Gặp vào tuần sau', 'Đến vào hôm qua', 'Đã gửi một thứ gì đó', 'Câu thứ ba đặt sự kiện ở tuần sau.'],
     ['Câu mẫu thứ nhất đặt việc đến vào mốc nào?', '어제', '내일', '다음 주', 'Câu đầu đặt mốc hôm qua bên trong nội dung tường thuật.']]),
  study('read-source', 'Phân biệt nguồn tin và suy đoán', 'Separate the source and inference', 'reading',
    'Đọc một bản ghi và chỉ ra điều ai đó nói, điều đã xác nhận và điều còn đoán.',
    'Khoanh tên nguồn tin rồi nối với nội dung mà người đó nói. Những câu có vẻ và những câu đã kiểm tra có mức chắc chắn khác nhau. Nếu phần ghi chép giới hạn bằng cụm chưa xác nhận, giữ giới hạn ấy trong đáp án.',
    [['동문에게 들었어요', 'Tôi nghe từ một cựu học viên.'], ['담당자가 시간을 확인했다고 해요', 'Nghe nói người phụ trách đã xác nhận giờ.'], ['장소는 아직 모르는 것 같아요', 'Có vẻ vẫn chưa biết địa điểm.'], ['참석자는 아직 정하지 않았어요', 'Vẫn chưa chốt người tham dự.']],
    [['장소도 확인했어요?', 'Bạn cũng đã xác nhận địa điểm à?'], ['아니요, 시간만 확인했어요.', 'Tôi mới xác nhận giờ.']],
    ['Giờ đã xác nhận nên nơi cũng đã xác nhận', 'Giữ riêng điều đã kiểm ở lời đáp', 'Câu đáp nêu giờ bằng từ chỉ giới hạn, vì thế địa điểm vẫn cần kiểm riêng.'],
    [['Chi tiết nào người phụ trách được nói là đã kiểm?', 'Giờ', 'Địa điểm', 'Số người', 'Câu hai gắn việc xác nhận với giờ.'],
     ['Câu về địa điểm ở ví dụ thể hiện gì?', 'Một suy đoán về thông tin còn thiếu', 'Một quyết định về địa điểm mới', 'Một đề nghị đổi nơi gặp', 'Mẫu có vẻ chỉ mức độ suy đoán của người ghi.']]),
  study('listen-purpose', 'Nghe mục đích của người truyền tin', 'Hear the purpose of a message', 'listening',
    'Nối lý do người nói liên hệ với điều họ muốn người nghe làm.',
    'Một người có thể nhắc lại lời của ban điều hành rồi mới đưa yêu cầu của mình. Hãy ghi hai dòng ngắn: tin được truyền và việc cần làm. Khi có dạng nói gọn, mở rộng trong đầu để nhận ra lời dẫn gián tiếp.',
    [['담당자가 잠깐 바쁘대요', 'Nghe nói người phụ trách đang bận một lát.'], ['운영진이 다시 모인대요', 'Nghe nói ban điều hành sẽ họp lại.'], ['회신은 내일까지 기다린대요', 'Nghe nói họ chờ phản hồi đến ngày mai.'], ['시간을 확인하고 연락해 주세요', 'Hãy kiểm tra giờ rồi liên hệ lại.']],
    [['참가비는 변함이 없대요.', 'Nghe nói phí tham gia vẫn vậy.'], ['알겠어요. 다른 참석자에게도 전할게요.', 'Tôi hiểu rồi. Tôi sẽ báo cho những người tham dự khác nữa.']],
    ['운영진이 다시 모여요', '운영진이 다시 모인대요', 'Dạng rút gọn ở câu thứ hai vẫn báo đây là lời được nghe hoặc truyền lại.'],
    [['Câu về hạn phản hồi cho biết điều gì?', 'Họ đợi đến ngày mai', 'Họ đã hết hạn hôm qua', 'Họ sẽ trả lời sáng nay', '까지 chỉ mốc cuối của thời gian chờ.'],
     ['Lời yêu cầu sau cùng có trình tự nào?', 'Kiểm tra giờ rồi liên hệ', 'Liên hệ rồi chờ chốt ngày', 'Gửi phí rồi hỏi địa điểm', 'Hai hành động được nối theo thứ tự.']]),
  study('read-correction', 'Đọc thông báo sửa lịch', 'Read an updated announcement', 'reading',
    'Xác định mục nào đổi, mục nào giữ, và hành động mới cần thực hiện.',
    'Khi có thông báo cập nhật, đọc cả thông tin mới lẫn câu nói điều vẫn giữ. So từng phương án theo ba mục thời gian, nơi và việc cần làm. Nếu yêu cầu nhấn phần mới, loại lựa chọn chép một dữ kiện đúng nhưng cũ.',
    [['장소만 변경되었습니다', 'Chỉ địa điểm đã thay đổi.'], ['시작 시간은 그대로입니다', 'Giờ bắt đầu vẫn giữ nguyên.'], ['이 층 접수처에 오십시오', 'Vui lòng đến quầy tiếp nhận ở tầng hai.'], ['참석자는 신분증을 가져오십시오', 'Người tham dự vui lòng mang giấy tờ tùy thân.']],
    [['시작 시간도 달라졌습니까?', 'Giờ bắt đầu cũng thay đổi ạ?'], ['아니요, 아홉 시에 시작합니다.', 'Dạ, vẫn bắt đầu lúc chín giờ.']],
    ['Cả giờ lẫn nơi đã đổi', 'Chỉ địa điểm đã đổi', 'Từ chỉ giới hạn giúp nhận ra mục đổi. Đọc tiếp để biết mục nào vẫn giữ nguyên.'],
    [['Mục nào được giữ nguyên?', 'Giờ bắt đầu', 'Địa điểm đón', 'Nơi tiếp nhận', 'Nguồn nêu giờ bắt đầu vẫn như trước.'],
     ['Người tham dự cần mang gì?', 'Giấy tờ tùy thân', 'Giấy mời gửi bằng thư', 'Phiếu nộp phí mới', 'Câu cuối nhắc giấy tờ tùy thân.']]),
  {
    ...openingWriting,
    table: {
      caption: 'Ba tín hiệu trong một email thông báo',
      columns: ['Tín hiệu', 'Chức năng'],
      rows: [
        ['안내합니다', '목적 알리기'],
        ['변경되었습니다', '바뀐 내용 전하기'],
        ['알려 주십시오', '답장 요청하기'],
      ],
    },
    types: [
      writing('Viết bằng Hangul lời nhờ báo lại chậm nhất thứ Sáu, dùng đuôi trang trọng.', '금요일까지 알려 주십시오', '까지 đặt hạn báo lại và 주십시오 giữ mức độ trang trọng.'),
      writing('Điền trọn câu thông báo phòng đã đổi. Dùng phòng học làm chủ ngữ và đuôi trang trọng.',
        '강의실이 바뀌었습니다', 'Câu trước báo về lớp. Câu sau đưa địa điểm mới nên chỗ trống thông báo phòng đã thay đổi.',
        '다음 주 수업에 대해 안내합니다. (㉠) 이제 사 층에서 수업합니다.',
        ['강의실이 변경되었습니다', '강의실이 달라졌습니다']),
    ],
  },
  {
    ...transferWriting,
    types: [
      writing('Viết bằng Hangul lời nhờ cho biết khung giờ phù hợp, dùng đuôi trang trọng.', '가능한 시간을 알려 주십시오', '가능한 시간을 nêu thông tin cần biết.'),
      writing('Điền trọn câu đề nghị báo lại giờ có thể tham dự. Dùng đuôi trang trọng.',
        '참석할 수 있는 시간을 알려 주십시오', 'Yêu cầu cần nêu rõ nội dung cần trả lời là khung giờ tham dự được.',
        '다음 달 간담회 일정을 정하려고 합니다. (㉠) 답장을 받은 후 시간을 정하겠습니다.',
        ['참석할 수 있는 시간을 알려 주시기 바랍니다', '참석 가능한 시간을 알려 주십시오', '참석 가능한 시간을 알려 주시기 바랍니다']),
    ],
  },
];

const patterns = [
  'V-ㄴ다고 / -는다고 하다: 가다 → 간다고, 읽다 → 읽는다고, 살다 → 산다고.',
  'A-다고 하다 / N(이)라고 하다: 비싸다고, 담당자라고, 회신이라고.',
  '-았/었다고 하다 / V-(으)ㄹ 거라고 하다.',
  '-다고 들었어요 / -다고 확인했어요 / -는 것 같아요.',
  'V-ㄴ/는대요 / A-대요 / N(이)래요: 지은 씨가 담당자래요.',
  'N만 변경되었습니다 / N은 그대로입니다.',
  'N이/가 변경되었습니다 / V-아/어 주십시오.',
  'V-아/어 주시기 바랍니다 / N까지 회신을 부탁드립니다.',
];

type Options = readonly [answer: string, ...distractors: [string, string, string]];
type Decision = readonly [prompt: string, options: Options, why: string];

function choice([prompt, [answer, ...wrong], why]: Decision, source?: string, fallback?: string): ChoiceSpec {
  return [prompt, [answer, ...wrong], 0, why, fallback === undefined ? source : undefined,
    fallback === undefined || source === undefined ? undefined : { speak: source, fallback: `Đọc thay nghe: ${fallback}` }];
}
const atMeeting = '동문 모임은 토요일 오후에 열립니다. 운영진은 어제 모임 장소를 학교로 정했다고 합니다. 참가비는 아직 정하지 않았습니다.';
const atMeetingVi = 'Buổi họp cựu học viên diễn ra chiều thứ Bảy. Ban điều hành nói hôm qua đã chốt địa điểm ở trường. Phí tham gia vẫn chưa chốt.';
const firstNotice = '동아리 안내입니다. 신청서는 일 층 접수처에 내십시오. 참가비는 다음 주에 안내할 예정입니다. 문의 사항은 담당자에게 이메일로 보내 주십시오.';

const dayOne: readonly (ChoiceSpec | TypedSpec)[] = [
  choice(['Buổi gặp sẽ diễn ra ở đâu?', ['학교', '기차역', '공원', '식당'], 'Ban điều hành đã chọn trường làm nơi gặp.'], atMeeting, atMeetingVi),
  choice(['Thông tin nào vẫn cần chờ?', ['참가비', '모임 날짜', '모임 장소', '모임 시간대'], 'Câu cuối nói phí vẫn chưa được chốt.'], atMeeting, atMeetingVi),
  choice(['Chọn câu truyền đạt đúng việc cựu học viên đang đợi ở cổng.', ['동문이 입구에서 기다린다고 해요', '동문이 입구에서 기다렸다고 해요', '동문이 입구에서 기다리라고 해요', '동문이 입구에 없다고 해요'], 'Giữ động từ hiện tại và hình thức tường thuật câu kể.']),
  writing('Viết bằng Hangul theo dạng tường thuật đuôi -요: “Nghe nói ban điều hành chốt địa điểm”. Dùng 운영진 làm chủ ngữ, 정하다 cho việc chốt và giữ hiện tại.', '운영진이 장소를 정한다고 해요', '정하다 là động từ hiện tại có thân không phụ âm cuối.'),
  choice(['Cần nộp đơn ở đâu?', ['일 층 접수처', '이 층 교실', '담당자 이메일', '온라인 게시판'], 'Đơn nộp tại quầy tầng một. Email dùng để hỏi.'], firstNotice),
  choice(['Mục đích của câu cuối là gì?', ['Chỉ cách gửi thắc mắc', 'Báo phí đã được chốt', 'Hướng dẫn lấy lại đơn', 'Hẹn trả lời vào tuần sau'], 'Câu cuối đưa kênh liên hệ với người phụ trách.'], firstNotice),
  writing('Viết bằng Hangul theo dạng tường thuật đuôi -요: “Nghe nói quầy tiếp nhận nhỏ”. Dùng 접수처 làm chủ ngữ.', '접수처가 작다고 해요', '작다 là tính từ, nối thẳng đuôi tường thuật.'),
  choice(['Chọn lời tường thuật đúng cho thông tin “Sujin là người phụ trách”.', ['수진 씨가 담당자라고 해요', '수진 씨가 담당자이라고 해요', '수진 씨가 담당자였다고 해요', '수진 씨가 참석자라고 해요'], 'Danh từ 담당자 kết thúc bằng nguyên âm nên dùng 라고.']),
  choice(['Lời nào giữ nghĩa “email ấy là thư phản hồi”?', ['그 메일이 회신이라고 해요', '그 메일을 회신으로 보냈대요', '그 메일에 회신이 필요하대요', '그 메일을 읽지 않았다고 해요'], '회신 kết thúc bằng phụ âm, làm vị ngữ trong lời tường thuật.']),
  writing('Viết bằng Hangul: “Tôi nghe nói người tham dự đang đọc thông báo”. Dùng 참석자 làm chủ ngữ của phần được nghe, 공지 làm đối tượng, và đuôi 들었어요.', '참석자가 공지를 읽는다고 들었어요', 'Dạng đọc ở hiện tại dùng 읽는다고, còn đã nghe dùng 들었어요.'),
];

const report = '운영진이 어제 참가비를 확인했다고 합니다. 담당자는 오늘 회신을 보낼 예정입니다. 참석자 명단은 아직 확정되지 않았습니다.';
const reportVi = 'Nghe nói hôm qua ban điều hành đã xác nhận phí. Người phụ trách định gửi thư phản hồi hôm nay. Danh sách người tham dự chưa chốt.';
const note = '민지는 동문의 근황을 직접 듣지 못했다. 지은이 지난주에 그 동문을 만났다고 했다. 지은은 동문이 이사한 것 같다고 했지만 주소는 모른다고 했다.';

const dayTwo: readonly (ChoiceSpec | TypedSpec)[] = [
  choice(['Việc nào được thuật lại là đã xảy ra?', ['Xác nhận phí tham gia', 'Gửi thư phản hồi', 'Chốt danh sách tham dự', 'Thay người phụ trách'], 'Câu thứ nhất đặt xác nhận phí ở hôm qua.'], report, reportVi),
  choice(['Tình trạng danh sách được nói thế nào?', ['Chưa chốt danh sách', 'Đã gửi danh sách', 'Đã hủy mọi lượt tham dự', 'Đang nhận lệ phí bổ sung'], 'Câu cuối phủ định việc đã chốt.'], report, reportVi),
  choice(['Đuôi nào giữ ý người khác nói “đã gửi đơn từ hôm qua”?', ['보냈다고 합니다', '보낸다고 합니다', '보낼 거라고 합니다', '보내라고 합니다'], 'Phần được dẫn cần mang dấu quá khứ.']),
  writing('Viết bằng Hangul: “Tôi nghe nói hôm qua người phụ trách đã đổi giờ”. Bắt đầu bằng 어제, dùng 담당자 làm chủ ngữ bên trong lời kể và đuôi 들었어요.', '어제 담당자가 시간을 바꿨다고 들었어요', '바꿨다고 cho biết việc đổi giờ đã xảy ra.', undefined,
    ['어제 담당자가 시간을 바꾸었다고 들었어요']),
  choice(['Ai nói mình gặp người từng học cùng trường?', ['지은', '민지', '운영진', '담당자'], 'Người kể đã gặp là Jieun.'], note),
  choice(['Chọn kết luận đúng phạm vi thông tin.', ['Chi tiết chuyển nhà là suy đoán của Jieun.', 'Minji biết chuyện nhờ gặp trực tiếp.', 'Địa chỉ đã được Jieun xác nhận.', 'Người kia tự báo địa chỉ cho cả hai.'], 'Suy đoán về chuyển nhà đi với mẫu 것 같다고.'], note),
  writing('Viết bằng Hangul: “Nghe nói ban điều hành sẽ họp tuần sau”. Bắt đầu bằng 다음 주에, dùng 운영진 và mô tả dự định bằng mẫu 모일 거라고 해요.', '다음 주에 운영진이 모일 거라고 해요', 'Dạng tương lai nằm trong nội dung được truyền lại.'),
  choice(['Chọn điều người viết có căn cứ để nói.', ['Jieun đã nói mình gặp người đó tuần trước.', 'Jieun đã đưa địa chỉ mới cho Minji.', 'Minji đã nói chuyện trực tiếp với người đó.', 'Người đó đã gửi thư báo địa chỉ mới.'], 'Bản ghi dẫn lời Jieun về cuộc gặp.'], note),
  choice(['Theo đoạn nghe, hành động nào là dự định cho hôm nay?', ['Gửi thư phản hồi', 'Xác nhận mức phí', 'Chốt số người tham dự', 'Thay đổi địa điểm'], 'Người phụ trách sẽ gửi phản hồi trong hôm nay.'], report, reportVi),
  writing('Viết bằng Hangul: “Chúng tôi vẫn chưa nhận được thư phản hồi”. Bỏ chủ ngữ, bắt đầu bằng 아직, dùng hồi đáp 회신, viết đuôi trang trọng.', '아직 회신을 받지 못했습니다', 'Dạng phủ định nói việc nhận chưa xảy ra.', undefined, ['아직 회신을 받지 않았습니다']),
];

const call = '담당자가 접수처를 바꿨대요. 시작 시간은 그대로래요. 다른 참석자에게도 새 접수처를 알려 주세요.';
const callVi = 'Nghe nói người phụ trách đã đổi quầy tiếp nhận. Giờ bắt đầu vẫn như cũ. Xin báo quầy mới cho những người tham dự khác.';
const update = '강연 안내입니다. 시작 시간은 오후 두 시로 같습니다. 접수처만 삼 층에서 일 층으로 옮겼습니다. 참석자는 강연 전에 일 층으로 와 주십시오.';
const delivery = '동문 사진을 전시하려고 합니다. (㉠) 금요일까지 받은 사진으로 전시 목록을 만들겠습니다.';
const reunionMemo = '다음 달 동문 모임을 준비 중입니다. 참석하지 못하는 분도 요즘 근황을 이메일로 보내 주십시오. 운영진은 회신을 정리해 모임에서 소개하겠습니다.';

const dayThree: readonly (ChoiceSpec | TypedSpec)[] = [
  choice(['Người nói muốn người nghe làm gì?', ['Báo chỗ tiếp nhận mới cho người khác', 'Đổi giờ bắt đầu buổi gặp', 'Đến kiểm tra phí tham gia', 'Lấy danh sách ở quầy cũ'], 'Lời yêu cầu nằm ở câu cuối sau khi người nói báo thay đổi.'], call, callVi),
  choice(['Chọn dữ kiện vẫn đúng sau lời đính chính.', ['원래 시간에 시작합니다', '접수처는 그대로입니다', '시작 시간이 늦어졌습니다', '모임 날짜를 바꿨습니다'], 'Dạng 그대로래요 giữ mốc giờ.'], call, callVi),
  choice(['Chọn dạng rút gọn của “운영진이 기다린다고 해요”.', ['운영진이 기다린대요', '운영진이 기다렸대요', '운영진이 기다리래요', '운영진이 기다리냬요'], 'Câu kể với động từ hiện tại rút gọn thành 기다린대요.']),
  writing('Viết bằng Hangul theo dạng rút gọn: “Nghe nói người phụ trách đã liên hệ”. Dùng 담당자 làm chủ ngữ và 연락하다.', '담당자가 연락했대요', 'Giữ quá khứ ở 연락했 trước đuôi rút gọn.'),
  choice(['Người tới nghe cần đi đâu trước giờ bắt đầu?', ['일 층 접수처', '이 층 접수처', '삼 층 접수처', '삼 층 강연장'], 'Thông báo đổi quầy từ tầng ba xuống tầng một.'], update),
  choice(['Thông báo này chủ yếu để làm gì?', ['Báo đổi quầy và hướng dẫn điểm đến mới', 'Báo thay cả giờ lẫn địa điểm nghe', 'Yêu cầu đăng ký một buổi nghe khác', 'Giải thích vì sao buổi nói chuyện bị hủy'], 'Giờ giữ nguyên, còn mục cần chú ý là quầy.'], update),
  writing('Điền trọn câu yêu cầu gửi ảnh. Dùng 사진 làm đối tượng và đuôi trang trọng. Hạn đã có ở câu sau.', '사진을 보내 주십시오', 'Câu sau nói danh sách làm từ ảnh nhận được, nên chỗ thiếu là lời nhờ gửi ảnh.', delivery,
    ['사진을 보내 주시기 바랍니다', '사진을 보내 주시면 감사하겠습니다']),
  choice(['Người không đến buổi họp được đề nghị làm gì?', ['Gửi tin về tình hình gần đây qua email', 'Chọn ngày khác cho buổi họp', 'Nộp đơn tham gia cho ban điều hành', 'Đến nơi tổ chức rồi báo lý do vắng'], 'Email đề nghị cả người vắng mặt gửi tin về tình hình của mình.'], reunionMemo),
  choice(['Trong lời nghe, ai được báo là đã thay đổi quầy?', ['담당자', '동문', '신청자', '운영진'], 'Người phụ trách là chủ ngữ của hành động đã đổi.'], call, callVi),
  writing('Viết bằng Hangul: “Phí tham gia vẫn như cũ”. Dùng 참가비 làm chủ đề và đuôi trang trọng.', '참가비는 그대로입니다', 'Cụm 그대로 giữ thông tin ở trạng thái cũ.', undefined, ['참가비는 변함이 없습니다']),
];

const reminder = '운영진은 독서 모임을 다음 주 토요일로 옮겼대요. 담당자가 먼저 참석자 수를 확인한다고 했어요. 장소는 예전과 같은 도서관입니다.';
const reminderVi = 'Nghe nói ban điều hành đã chuyển buổi đọc sách sang thứ Bảy tuần sau. Người phụ trách nói sẽ kiểm số người trước. Địa điểm vẫn là thư viện.';
const bulletin = '동문 행사 안내. 참가비를 이미 낸 분은 다시 내실 필요가 없습니다. 접수처는 일 층에서 이 층으로 옮겼습니다. 시간은 오전 열한 시로 같습니다.';
const updateNews = '담당자가 해외에 있는 동문의 근황을 정리하고 있습니다. 이메일로 회신을 보내 주시면 다음 달 소식에 넣겠습니다. 주소와 전화번호는 보내지 않아도 됩니다.';
const reschedule = '금요일로 예정했던 동아리 모임이 열리지 않습니다. 다음 주에 새 일정을 안내하겠습니다. (㉠) 신청서는 보관해 주시기 바랍니다.';
const roomChoice = '다음 주 글쓰기 교실을 준비하고 있습니다. (㉠) 예상 인원을 알아야 교실을 정할 수 있습니다.';
const delayedNotice = '담당자가 오늘 새 일정을 보내기로 했습니다. (㉠) 그래서 일정은 내일 오전에 다시 확인할 수 있습니다.';
const deskCall = '다음 주부터 강연 접수처에서는 현금만 받는대요. 카드로 내고 싶은 분은 이번 주 금요일까지 인터넷으로 결제해 주세요. 참가비는 이전과 같습니다.';
const deskCallVi = 'Nghe nói từ tuần sau quầy tiếp nhận buổi nói chuyện chỉ nhận tiền mặt. Người muốn trả thẻ vui lòng thanh toán qua mạng chậm nhất thứ Sáu tuần này. Phí như cũ.';

const checkpoint: readonly (ChoiceSpec | TypedSpec)[] = [
  choice(['Chi tiết nào đã được đổi trong lời nghe?', ['Ngày họp đọc sách', 'Địa điểm họp đọc sách', 'Người phụ trách', 'Thứ tự kiểm tra danh sách'], 'Ban điều hành chuyển buổi đọc sách sang thứ Bảy tuần sau.'], reminder, reminderVi),
  choice(['Chọn câu giữ đúng thời của tin đã nghe.', ['독서 모임을 옮겼다고 들었어요', '독서 모임을 옮길 거라고 들었어요', '독서 모임을 열지 않는다고 들었어요', '독서 모임을 옮기라고 들었어요'], '옮겼다고 giữ việc đổi ngày đã xảy ra.'], reminder, reminderVi),
  writing('Viết bằng Hangul: “Nghe nói người phụ trách đã xem danh sách”. Dùng 담당자 làm chủ ngữ, 명단 làm đối tượng, và đuôi 해요.', '담당자가 명단을 봤다고 해요', '봤다고 cho biết đã xem.', undefined, ['담당자가 명단을 보았다고 해요']),
  choice(['Việc gì được người phụ trách nói là sẽ kiểm tra trước?', ['Số người tham dự', 'Phí dự buổi đọc sách', 'Địa chỉ thư viện', 'Giờ đóng cửa thư viện'], 'Câu hai nêu số người là mục cần kiểm tra.'], reminder, reminderVi),
  choice(['Buổi sinh hoạt có thay đổi gì?', ['Quầy chuyển lên tầng hai', 'Giờ lùi sang buổi chiều', 'Đổi mức phí theo tầng', 'Chuyển từ tầng hai về tầng một'], 'Thông báo ghi rõ tầng cũ rồi tầng mới.'], bulletin),
  choice(['Người đã nộp phí trước cần làm gì theo thông báo?', ['Tới quầy mới và không nộp lại', 'Ở quầy cũ và nộp lại', 'Tới quầy mới và nộp lại', 'Chờ sang giờ chiều để nộp lại'], 'Hai quy định là đổi quầy và miễn đóng lại.'], bulletin),
  writing('Viết một câu tiếng Hàn trang trọng báo rằng chỉ quầy tiếp nhận thay đổi. Dùng 접수처만 và dạng quá khứ.', '접수처만 변경되었습니다', '만 đặt giới hạn ở nơi tiếp nhận.', undefined, ['접수처만 바뀌었습니다']),
  choice(['Phương án nào ghép đúng giờ và nơi tiếp nhận?', ['오전 열한 시 · 이 층', '오전 열한 시 · 일 층', '오후 열한 시 · 이 층', '오전 아홉 시 · 이 층'], 'Ghép giờ vẫn giữ với quầy tầng hai.'], bulletin),
  choice(['Người gửi email cần thông tin chính nào?', ['Tình hình gần đây của cựu học viên ở nước ngoài', 'Số điện thoại mới của người phụ trách', 'Phí tham gia buổi gặp tháng sau', 'Địa chỉ quầy nhận hồ sơ ở nước ngoài'], 'Câu đầu nêu mục đích thu thập tình hình gần đây.'], updateNews),
  choice(['Phản hồi được dùng vào việc gì?', ['Đưa vào bản tin tháng sau', 'Đổi nội dung đăng ký đã nộp', 'Xác định giờ buổi sinh hoạt', 'Lập danh sách thu phí tham gia'], 'Câu điều kiện nêu thư trả lời sẽ được đưa vào tin tháng sau.'], updateNews),
  writing('Điền trọn câu báo người nhận chưa cần nộp lại đơn. Dùng 신청서 làm chủ đề và đuôi trang trọng.',
    '신청서는 다시 내지 않아도 됩니다', 'Việc giữ đơn cũ phù hợp với việc chưa cần nộp lại.', reschedule,
    ['신청서는 다시 제출하지 않아도 됩니다', '신청서는 다시 제출할 필요가 없습니다']),
  choice(['Câu nào nối tự nhiên hai mốc trong thông báo?', ['그러나 확인할 내용이 남아서 오늘은 보내기 어렵습니다', '일정을 모두 확인한 뒤 오늘 아침에 이미 보냈습니다', '새 일정은 정했지만 내일 확인할 수 없습니다', '오늘 보낼 안내는 새 일정과 관계가 없습니다'], 'Chỗ trống nêu lý do chưa thể gửi hôm nay để giải thích mốc ngày mai.'], delayedNotice),
  writing('Điền lời đề nghị báo người nhận có tham gia được hay không. Dùng 참석 여부 và đuôi trang trọng.',
    '참석 여부를 알려 주십시오', 'Câu này yêu cầu thông tin cần để dự kiến số người.', roomChoice,
    ['참석 여부를 알려 주시기 바랍니다', '참석 여부를 알려 주시면 감사하겠습니다']),
  choice(['Người nghe muốn trả bằng thẻ cần làm gì?', ['Thanh toán qua mạng trước hoặc vào thứ Sáu', 'Tới quầy và thanh toán bằng thẻ tuần sau', 'Chờ nhân viên liên hệ sau thứ Sáu', 'Đợi phí được công bố lại tuần sau'], 'Trả thẻ dùng kênh trực tuyến trước khi quầy chuyển sang nhận tiền mặt.'], deskCall, deskCallVi),
  choice(['Chi tiết nào còn giữ như cũ?', ['Mức phí', 'Cách trả thẻ tại quầy', 'Hạn trả qua mạng', 'Địa điểm đăng ký trực tiếp'], 'Câu cuối nói mức phí giữ nguyên.'], deskCall, deskCallVi),
  writing('Viết bằng Hangul: “Nghe nói phí tham gia đã giảm”. Dùng 참가비 làm chủ ngữ và đuôi 합니다 để tường thuật.', '참가비가 줄었다고 합니다', '줄었다고 đặt việc giảm ở quá khứ.', undefined, ['참가비가 내려갔다고 합니다']),
  choice(['Bản tin nào phản ánh đúng việc chưa có lịch mới?', ['모임을 미루고 새 일정을 나중에 알립니다', '모임을 금요일에 열고 다음 주에 신청을 받습니다', '모임이 끝난 후 새 신청서를 보냅니다', '모임 장소를 정하고 금요일에 문을 닫습니다'], 'Nguồn nói hoãn buổi thứ Sáu và sẽ công bố lịch khác.'], reschedule),
  choice(['Vì sao email triển khai lớp viết đề nghị trả lời?', ['Để biết số người rồi chốt phòng', 'Để xác nhận người phụ trách đã được chọn', 'Để thông báo phí mới cho các bên', 'Để nhận lại đơn sau khi lớp đã xong'], 'Mục đích được cho ở câu cuối của email.'], roomChoice),
  writing('Viết qua lời tường thuật bằng Hangul: “Tôi nghe nói Jieun đã gửi thư phản hồi”. Dùng 지은 씨 làm chủ ngữ của lời được nghe và đuôi 들었어요.', '지은 씨가 회신을 보냈다고 들었어요', 'Nội dung xảy ra rồi nên dùng 보냈다고.'),
  choice(['Theo email về cựu học viên, điều nào chưa cần cung cấp?', ['Địa chỉ và số điện thoại', 'Tình hình gần đây và nội dung bản tin', 'Nơi sống gần đây và việc đang làm', 'Thông tin cần gửi cho người phụ trách'], 'Câu cuối cho phép bỏ địa chỉ và số điện thoại.'], updateNews),
];

const assessments = [dayOne, dayTwo, dayThree, checkpoint].flatMap((items, day) => {
  const isCheckpoint = day === 3;
  if (items.length !== (isCheckpoint ? 20 : 10)) throw new Error('Unexpected grade 3 assessment length');
  return items.map((question, position): AssessmentSpec => {
    const category = position < 4 ? 'lesson-a' : position < (isCheckpoint ? 8 : 7) ? 'lesson-b' : 'review';
    if (typeof question[2] !== 'number') return [day + 1, category, question];
    const [prompt, authoredOptions, , explanation, passage, stimulus] = question as ChoiceSpec;
    const [answer, ...options] = authoredOptions;
    const correct = (position * 3 + day + Math.floor(position / 4)) % authoredOptions.length;
    options.splice(correct, 0, answer);
    const [first, second, third, ...rest] = options;
    return [day + 1, category, [prompt, [first!, second!, third!, ...rest], correct, explanation, passage, stimulus]];
  });
});

const idsByNoun = new Map(topik3VocabManifest.map(row => [row.hangul, row.id]));
const ownIds = new Set(idsByNoun.values());

function vocabulary(text: string): string[] {
  const quotedNouns = [...text.matchAll(/([가-힣]+?)(?:이라고|라고)(?![가-힣])/gu)];
  const quotedIds = quotedNouns.flatMap(([, noun]) => {
    const id = idsByNoun.get(noun ?? '');
    return id ? [id] : [];
  });
  return [...new Set([...levelTwoVocabulary(text, 16), ...vocabIdsInText(text).filter(id => ownIds.has(id)), ...quotedIds])];
}
const content = buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u1.ts',
  authoredAt: '2026-12-11T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 1, startDay: 1,
  title: 'Truyền tin và thông báo học tập', en: 'Reported news and course notices',
  goals: [
    'Truyền lại một câu kể về hành động, trạng thái hoặc vai trò, giữ đúng nguồn và thời.',
    'Theo dõi người nói, mục đích và chi tiết mới trong lời nghe hoặc thông báo.',
    'Điền câu báo thay đổi và lời nhờ phản hồi phù hợp với email trang trọng.',
  ],
  specs: lessons,
  assessment: assessments,
  vocabulary,
  narrationChunks: splitLecture,
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
export default content;
