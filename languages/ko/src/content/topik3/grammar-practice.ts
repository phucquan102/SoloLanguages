import type { GrammarPractice, Lesson, LessonGuide } from '@solo/content-schema';
import { laterVariantGrammar, remainingLessonGrammar, variantGrammar } from './grammar-followup.ts';

type Exercise = readonly [prompt: string, answer: string];
type Note = readonly [form: string, rule: string, example: string, meaning: string, apply: Exercise, review: Exercise];
interface GrammarEntry {
  readonly teach: string;
  readonly revisit: string;
  readonly note: Note;
}

const lessonId = (slug: string) => `ko:lesson:s3u${slug}`;
const entry = (teach: string, revisit: string, note: Note): GrammarEntry => ({
  teach: lessonId(teach), revisit: lessonId(revisit), note,
});

export const grammarEntries: readonly GrammarEntry[] = [
  entry('1-report-updates', '9-write-report-reaction', [
    'V-ㄴ/는다고 하다', 'Bỏ 다. Thân không có 받침 hoặc kết thúc bằng ㄹ dùng -ㄴ다고 sau khi bỏ ㄹ. Thân có 받침 khác dùng -는다고.',
    '친구가 부산에 산다고 해요.', 'Bạn tôi nói rằng mình sống ở Busan.',
    ['Đổi “매일 운동해요.” thành lời kể gián tiếp. Người nói là Jieun.', '지은 씨가 매일 운동한다고 해요. Thân 운동하 không có phụ âm cuối.'],
    ['Kể lại lời của Minsu “저녁에 밥을 먹어요.”', '민수 씨가 저녁에 밥을 먹는다고 했어요. Thân 먹 có 받침 ㄱ.'],
  ]),
  entry('1-report-details', '2-report-questions', [
    'A-다고 하다 / N(이)라고 하다', 'Tính từ gắn -다고. Danh từ có 받침 gắn -이라고, danh từ không có 받침 gắn -라고.',
    '지은 씨가 방이 작다고 했어요.', 'Jieun nói phòng nhỏ.',
    ['Kể lại “저는 학생이에요.” của Minsu.', '민수 씨가 학생이라고 했어요. 학생 kết thúc bằng 받침 ㅇ.'],
    ['Ở câu “제 직업은 의사예요.”, hãy chuyển riêng phần vị ngữ sang lời tường thuật.', '의사라고 했어요. 의사 không có 받침.'],
  ]),
  entry('1-report-timeline', '10-read-action-sequence', [
    '-았/었다고 하다 / -(으)ㄹ 거라고 하다', 'Giữ quá khứ hoặc dự định trong mệnh đề được kể. Thì của 하다 cho biết khi nào lời nói xảy ra.',
    '어제 지은 씨가 다음 주에 떠날 거라고 했어요.', 'Hôm qua Jieun nói tuần sau sẽ đi.',
    ['Kể lại trong cùng ngày câu của Jieun “어제 책을 읽었어요.”', '지은 씨가 어제 책을 읽었다고 했어요. 읽었다고 giữ việc đã xảy ra, và mốc 어제 chưa thay đổi.'],
    ['Kể lại trong cùng ngày câu của Minsu “내일 전화를 할 거예요.”', '민수 씨가 내일 전화를 할 거라고 했어요. Dự định nằm trong 할 거라고.'],
  ]),
  entry('1-read-source', '10-hear-cause-clue', [
    '-다고 들었다 / -는 것을 확인했다 / -(으)ㄴ·는 것 같다', 'Tách tin do người khác cung cấp, sự việc đã xác minh và suy đoán của người nói.',
    '길이 막힌다고 들었지만 아직 확인하지 못했어요.', 'Tôi nghe nói đường tắc nhưng chưa xác minh.',
    ['“직접 확인하지 않았지만 길이 막히는 것 같아요.” Người nói đã kiểm tra hay đang phỏng đoán?', 'Đang phỏng đoán. 막히는 것 같아요 không xác nhận đường chắc chắn tắc.'],
    ['“문이 잠겨 있는 것을 확인했어요.” Có thể nói người này chỉ nghe người khác kể không?', 'Không. 확인했어요 nói người này đã xác minh trạng thái cửa đang khóa.'],
  ]),
  entry('1-listen-purpose', '9-hear-event-impression', [
    '-ㄴ/는대요 / -대요 / -(이)래요', 'Trong hội thoại, rút gọn lời dẫn câu kể. Sau danh từ, chọn -(이)래요 theo 받침.',
    '친구가 오늘 바쁘대요.', 'Bạn tôi nói hôm nay bận.',
    ['Rút gọn “민수 씨가 직접 간다고 해요.”', '민수 씨가 직접 간대요. 간다고 해요 → 간대요.'],
    ['Rút gọn “지은 씨가 이번 행사의 담당자라고 해요.”', '지은 씨가 이번 행사의 담당자래요. 담당자 kết thúc bằng nguyên âm.'],
  ]),
  entry('1-read-correction', '12-listen-revise-a-detail', [
    'N만 변경되다 / N은 그대로이다', '만 giới hạn đúng mục thay đổi. Chủ đề với 은/는 tạo đối chiếu cho phần giữ nguyên.',
    '교실만 바뀌었고 수업 시간은 그대로예요.', 'Chỉ đổi phòng học, giờ học giữ nguyên.',
    ['“날짜만 변경되었고 장소는 그대로입니다.” Ban tổ chức có đổi địa điểm không?', 'Không. 날짜만 là chỉ ngày, còn 장소는 그대로입니다 nói địa điểm giữ nguyên.'],
    ['Viết một câu báo đổi giờ hẹn, giữ nguyên ngày.', '약속 시간만 바뀌었고 날짜는 그대로입니다. Chỉ giờ được đổi.'],
  ]),
  entry('1-write-notice', '12-review-writing-51', [
    'V-아/어 주십시오 / V-아/어 주시기 바랍니다', 'Dùng cho chỉ dẫn hoặc yêu cầu trang trọng. Chỉ rõ hành động và mốc chót nếu có.',
    '참석 여부를 금요일까지 알려 주시기 바랍니다.', 'Vui lòng báo có tham dự hay không chậm nhất thứ Sáu.',
    ['Dùng 주십시오 để yêu cầu gửi đơn qua email.', '신청서를 이메일로 보내 주십시오. 신청서 là thứ cần gửi.'],
    ['Yêu cầu khách xác nhận giờ hẹn chậm nhất thứ Ba, dùng 주시기 바랍니다.', '화요일까지 예약 시간을 확인해 주시기 바랍니다. 까지 đánh dấu hạn chót.'],
  ]),
  entry('2-report-questions', '11-read-test-the-evidence', [
    'V-(느)냐고 / A-(으)냐고 / N(이)냐고 묻다', 'Giữ nội dung câu hỏi, đổi đuôi hỏi thành đuôi dẫn. -냐고 cũng thường gặp trong hội thoại.',
    '친구가 어디에 가느냐고 물었어요.', 'Bạn hỏi tôi đi đâu.',
    ['Dẫn câu hỏi “학생이에요?”', '학생이냐고 물었어요. Danh từ 학생 có 받침.'],
    ['Dẫn câu hỏi “방이 넓어요?” bằng dạng có -으냐고.', '방이 넓으냐고 물었어요. 넓다 là tính từ có 받침.'],
  ]),
  entry('2-relay-suggestions', '6-write-short-brief', [
    'V-자고 하다 / N(으)로 정하다', 'Dẫn lời rủ cùng làm bằng -자고. (으)로 정하다 chỉ phương án đã được chốt.',
    '친구가 같이 운동하자고 했어요.', 'Bạn rủ tôi cùng tập thể dục.',
    ['Dẫn lời “내일 같이 점심을 먹어요.” theo nghĩa rủ ăn cùng.', '내일 같이 점심을 먹자고 했어요. Đây là đề nghị cùng làm.'],
    ['“오후에 만나자고 했지만 결국 오전으로 정했어요.” Cuộc gặp được chốt vào khi nào?', 'Buổi sáng. 오후에 là đề nghị, 오전으로 정했어요 là kết quả.'],
  ]),
  entry('2-relay-instructions', '6-hear-notice', [
    'V-(으)라고 하다 / V-지 말라고 하다', 'Dẫn yêu cầu khẳng định bằng -(으)라고. Dẫn lời cấm với -지 말라고. Thân có ㄹ dùng -라고.',
    '선생님이 문을 열라고 하셨어요.', 'Giáo viên bảo mở cửa.',
    ['Dẫn lời “여기에서 사진을 찍지 마세요.”', '여기에서 사진을 찍지 말라고 했어요. Giữ yêu cầu phủ định.'],
    ['Dẫn lời quản lý “여기에 앉으세요.”', '관리자가 여기에 앉으라고 했어요. 앉- có 받침 khác ㄹ nên dùng -으라고.'],
  ]),
  entry('2-relay-requests', '3-request-exchange', [
    'V-아/어 달라고 하다 / V-아/어 주라고 하다', '달라고 chuyển lời nhờ làm cho người nhờ. 주라고 dùng khi người nói dặn người khác làm cho một bên khác.',
    '민수 씨가 자기 우산을 가져다 달라고 했어요.', 'Minsu nhờ mang ô cho mình.',
    ['Dẫn lời Jieun “저를 도와주세요.”', '지은 씨가 도와 달라고 했어요. Jieun là người cần được giúp.'],
    ['Dẫn lời mẹ bảo bạn “동생을 도와줘.”', '어머니가 동생을 도와주라고 하셨어요. Em là người được giúp, mẹ là người dặn.'],
  ]),
  entry('2-write-confirmation', '11-read-test-the-evidence', [
    'V-는지 / V-(으)ㄹ 수 있는지 / N 여부', 'Dùng trong câu hỏi gián tiếp hoặc yêu cầu xác nhận, ví dụ có tham dự được hay không.',
    '언제 출발할 수 있는지 알려 주세요.', 'Hãy cho tôi biết khi nào có thể xuất phát.',
    ['Nhờ người nhận báo có thể sử dụng phòng học hay không.', '교실을 사용할 수 있는지 알려 주세요. Khả năng sử dụng nằm trong mệnh đề 있는지.'],
    ['“신청 여부를 알려 주세요.” Người gửi hỏi cách đăng ký hay có đăng ký không?', 'Hỏi có đăng ký hay không. 여부 nêu hai khả năng có và không.'],
  ]),
  entry('3-exchange-conditions', '11-read-a-conditional-proposal', [
    'V-(으)ㄴ/는 경우에는 / N에 한해', '경우에는 đặt điều kiện. N에 한해 giới hạn đối tượng được áp dụng.',
    '영수증이 있는 경우에는 교환할 수 있습니다.', 'Có hóa đơn thì có thể đổi hàng.',
    ['Dùng 에 한해 để nói “Chỉ hội viên mới được vào”.', '회원에 한해 입장할 수 있습니다. 회원 là phạm vi được phép.'],
    ['“미개봉 상품에 한해 환불됩니다.” Sản phẩm đã mở nhưng chưa dùng có được hoàn không?', 'Không theo quy định này. 미개봉 yêu cầu còn nguyên niêm phong.'],
  ]),
  entry('3-read-return-policy', '6-read-public-notice', [
    'N을/를 기준으로 / N부터·까지 / N 이내에', 'Tách mốc căn cứ, mốc bắt đầu hoặc kết thúc và giới hạn thời lượng.',
    '구매일부터 일주일 이내에 교환을 신청하세요.', 'Hãy xin đổi hàng trong vòng một tuần từ ngày mua.',
    ['Nếu thời hạn là “수령일부터 사흘 이내에”, tính từ lúc đặt hay lúc nhận?', 'Tính từ ngày nhận. 수령일부터 là từ ngày nhận, 사흘 이내 là trong vòng ba ngày.'],
    ['“다음 주 수요일까지 제출하세요.” Mốc thứ Tư là bắt đầu hay hạn chót?', 'Hạn chót. 까지 đánh dấu điểm kết thúc.'],
  ]),
  entry('3-hear-service-steps', '5-read-timeline', [
    'V-고 나서 / V-(으)ㄴ 뒤에', 'Hoàn thành hành động đứng trước rồi mới thực hiện hành động sau.',
    '신청서를 낸 뒤에 확인 문자를 기다리세요.', 'Sau khi nộp đơn, hãy chờ tin nhắn xác nhận.',
    ['Diễn đạt “sau khi đọc hướng dẫn, hãy ký tên” bằng -고 나서.', '안내문을 읽고 나서 서명하세요. Đọc xong rồi mới ký.'],
    ['“비용을 낸 뒤에 물건을 받았어요.” Việc nào làm trước?', 'Trả phí trước. 낸 뒤에 là sau khi trả.'],
  ]),
  entry('3-choose-service-option', '12-listen-revise-a-detail', [
    'N 대신(에) / V-는 대신(에)', 'Chỉ lựa chọn thay cho phương án cũ. Với động từ có thể diễn đạt việc thay thế hoặc sự đánh đổi theo ngữ cảnh.',
    '버스 대신에 지하철을 탔어요.', 'Tôi đi tàu điện ngầm thay xe buýt.',
    ['Dùng 대신 để nói chọn gọi điện thay cho gửi email.', '이메일을 보내는 대신 전화를 했어요. Việc gọi điện là phương án thực hiện.'],
    ['“현금 대신 카드로 결제했습니다.” Phương thức đã dùng là gì?', 'Thẻ. 현금 대신 loại tiền mặt khỏi lựa chọn thực tế.'],
  ]),
  entry('3-report-defect', '10-write-message-gaps', [
    '-았/었는데 / V-아/어 주시면 감사하겠습니다', 'Nêu bối cảnh đã xảy ra rồi chuyển sang lời nhờ có điều kiện, phù hợp email lịch sự.',
    '어제 주문했는데 아직 받지 못했습니다. 확인해 주시면 감사하겠습니다.', 'Tôi đã đặt hôm qua nhưng chưa nhận. Mong anh chị kiểm tra giúp.',
    ['Sau khi nói hàng bị hỏng, nhờ người bán gửi ảnh mẫu bằng lời nhờ lịch sự.', '예시 사진을 보내 주시면 감사하겠습니다. Yêu cầu hành động rõ bằng 보내 주시면.'],
    ['Nối “신청서를 냈습니다” với “아직 연락이 없습니다” bằng -았/었는데.', '신청서를 냈는데 아직 연락이 없습니다. 냈는데 nêu bối cảnh trước tình trạng chưa có liên hệ.'],
  ]),
  entry('4-explain-cause', '10-write-explanation-gaps', [
    'A/V-기 때문에 / N 때문에', 'Dùng -기 때문에 sau thân động từ hoặc tính từ. Danh từ đi thẳng với 때문에.',
    '비가 많이 오기 때문에 밖에 나가지 않았어요.', 'Vì mưa nhiều nên tôi không ra ngoài.',
    ['Dùng danh từ 소음 để giải thích vì sao không ngủ được.', '소음 때문에 잠을 못 잤어요. 소음 là danh từ nên không thêm 기.'],
    ['Diễn đạt vì phòng lạnh nên đã đóng cửa sổ, dùng -기 때문에.', '방이 추웠기 때문에 창문을 닫았어요. 추웠기 때문에 giữ nguyên nhân ở quá khứ.'],
  ]),
  entry('4-read-advice', '11-write-a-full-argument', [
    'V-도록 하세요 / V-는 것이 좋다 / V-는 편이 좋다', '도록 하세요 hướng dẫn làm một việc. 두 mẫu 좋다 diễn đạt điều nên làm trong tình huống này.',
    '매일 같은 시간에 자는 것이 좋아요.', 'Nên ngủ vào cùng một giờ mỗi ngày.',
    ['Dùng -도록 하세요 để hướng dẫn uống đủ nước.', '물을 충분히 마시도록 하세요. 마시다 bỏ 다 rồi thêm -도록.'],
    ['Viết lời khuyên “nên hỏi trước” bằng -는 편이 좋다.', '미리 물어보는 편이 좋아요. Đây là phương án nên làm.'],
  ]),
  entry('4-hear-routine', '5-write-experience', [
    'V-곤 하다 / V-(으)ㄴ 지', '곤 하다 diễn đạt thói quen lặp lại. (으)ㄴ 지 đếm quãng thời gian từ lúc sự kiện bắt đầu hoặc xảy ra.',
    '어릴 때 주말마다 공원에 가곤 했어요.', 'Hồi nhỏ tôi thường đi công viên mỗi cuối tuần.',
    ['Dùng -(으)ㄴ 지 để nói “Tôi học tiếng Hàn được một năm rồi”.', '한국어를 공부한 지 일 년이 됐어요. 공부한 지 là mốc tính từ lúc bắt đầu học.'],
    ['“예전에는 저녁마다 걸어 다니곤 했어요.” Đây là một lần hay thói quen?', 'Thói quen. 저녁마다 và 곤 했어요 cho biết việc lặp lại trước đây.'],
  ]),
  entry('4-read-before-after', '5-write-missing-event', [
    'V-고 나니', 'Sau khi làm hoặc trải qua việc trước, người nói nhận thấy kết quả hay trạng thái ở sau.',
    '잠을 자고 나니 머리가 맑아졌어요.', 'Ngủ dậy tôi thấy đầu óc tỉnh táo hơn.',
    ['Nối “물 한 잔을 마셨어요” và “목이 덜 아파요” bằng -고 나니.', '물 한 잔을 마시고 나니 목이 덜 아파요. Vế sau là thay đổi nhận thấy.'],
    ['“직접 읽고 나니 뜻이 분명해졌어요.” Hiểu rõ trước hay sau khi đọc?', 'Sau khi đọc. 읽고 나니 đặt việc đọc trước điều nhận ra.'],
  ]),
  entry('4-write-purpose-advice', '12-final-writing-54', [
    'V-(으)려면 / V-기 위해(서)', '려면 đặt điều kiện để đạt mục tiêu. 기 위해(서) nêu mục đích của hành động.',
    '아침에 일찍 일어나려면 밤에 일찍 자야 해요.', 'Muốn dậy sớm thì cần ngủ sớm.',
    ['Nói “Tôi ghi giờ hẹn vào sổ để không quên” bằng -기 위해서.', '약속 시간을 잊지 않기 위해서 수첩에 적어요. Việc ghi sổ phục vụ mục đích không quên.'],
    ['Dùng -(으)려면 nói muốn tìm đường thì cần kiểm tra bản đồ trước.', '길을 찾으려면 먼저 지도를 확인해야 해요. Vế sau là điều cần làm.'],
  ]),
  entry('5-hear-interruption', '9-read-event-order', [
    'V-다가 / V-(으)ㄹ 뻔하다', '다가 dẫn sự việc xen vào khi hành động đang diễn ra. (으)ㄹ 뻔하다 chỉ việc suýt xảy ra.',
    '집에 가다가 친구를 만났어요.', 'Đang trên đường về thì tôi gặp bạn.',
    ['Nối “계단을 내려갔어요” và “넘어질 뻔했어요” để nói suýt ngã khi đang xuống cầu thang.', '계단을 내려가다가 넘어질 뻔했어요. Cuối câu cho biết chưa ngã.'],
    ['“책을 읽다가 전화가 왔어요.” Điện thoại đến sau khi đọc xong à?', 'Không có dữ kiện đọc xong. 읽다가 cho biết điện thoại xen trong lúc đọc.'],
  ]),
  entry('5-hear-unexpected-cause', '10-hear-cause-clue', [
    'V-는 바람에 / V-느라고', '는 바람에 thường nói biến cố gây hậu quả bất lợi. 느라고 trong các ví dụ này nói một người mải làm việc trước nên không làm được việc sau.',
    '버스가 늦게 오는 바람에 수업에 늦었어요.', 'Vì xe buýt đến muộn nên tôi đến lớp muộn.',
    ['Nói “Mải viết báo cáo nên tôi không trả lời điện thoại được”.', '보고서를 쓰느라고 전화를 못 받았어요. Hai hành động cùng liên quan đến người nói.'],
    ['Dùng mẫu thích hợp để nối “갑자기 비가 왔어요” với “경기가 취소됐어요”.', '갑자기 비가 오는 바람에 경기가 취소됐어요. Cơn mưa bất ngờ dẫn đến việc hủy trận.'],
  ]),
  entry('5-read-problem-response', '10-read-action-sequence', [
    'V-기로 하다 / V-게 되다', '기로 하다 nêu quyết định. 게 되다 thường nêu thay đổi hoặc kết quả do hoàn cảnh.',
    '회의에서 다음 달부터 시간을 바꾸기로 했어요.', 'Cuộc họp đã quyết định đổi giờ từ tháng sau.',
    ['Nói “Do chuyển nhà nên tôi bắt đầu đi làm bằng tàu điện ngầm” với -게 되다.', '이사해서 지하철로 출근하게 됐어요. Đây là thay đổi do hoàn cảnh.'],
    ['“다음 주부터 함께 공부하기로 했어요.” Hai người đã học cùng hay đã quyết định sẽ học cùng?', 'Đã quyết định sẽ học cùng. 다음 주부터 là thời điểm bắt đầu.'],
  ]),
  entry('6-hear-short-report', '9-write-report-reaction', [
    'N에 따르면 / -(으)ㄹ 예정이다', '에 따르면 nêu nguồn. 예정이다 nêu kế hoạch, chưa xác nhận đã làm.',
    '안내문에 따르면 공사는 다음 주에 시작될 예정입니다.', 'Theo thông báo, dự kiến công trình bắt đầu tuần sau.',
    ['Dẫn nguồn “시청 발표” rồi nói thư viện sẽ mở lại vào tháng sau.', '시청 발표에 따르면 도서관은 다음 달에 다시 문을 열 예정입니다. Giữ rõ nguồn và kế hoạch.'],
    ['“조사 결과에 따르면 …” Phần mở đầu đang nêu lý do hay nguồn thông tin?', 'Nêu nguồn là kết quả khảo sát. Chưa cho biết nguyên nhân.'],
  ]),
  entry('6-read-headline', '10-read-action-sequence', [
    'N을/를 검토 중이다 / V-(으)ㄹ 예정이다 / V-기 시작했다', 'Tách đang xem xét, dự kiến và đã bắt đầu thay vì suy cả ba đều đã thực hiện.',
    '운영 시간을 늘리는 방안을 검토 중입니다.', 'Đang xem xét phương án kéo dài giờ hoạt động.',
    ['Một bản tin ghi “공사가 시작됐다”. Có còn ở giai đoạn dự kiến không?', 'Không. 시작됐다 cho biết công việc đã bắt đầu.'],
    ['Viết “đang xem xét kế hoạch chuyển địa điểm”.', '장소를 옮기는 방안을 검토 중입니다. Chưa khẳng định đã quyết định chuyển.'],
  ]),
  entry('7-write-position', '11-write-an-outline', [
    'V-는 것이 좋다고 생각한다 / 그 이유는 -기 때문이다', 'Câu đầu nêu quan điểm. Câu sau đưa lý do hỗ trợ quan điểm đó, giữ văn phong -다 nhất quán.',
    '저는 혼자 복습하는 것이 좋다고 생각합니다. 그 이유는 제 속도에 맞출 수 있기 때문입니다.', 'Tôi nghĩ nên tự ôn vì có thể học theo tốc độ của mình.',
    ['Nêu quan điểm nên đi xe buýt vì có thể tiết kiệm chi phí, dùng văn phong -다.', '버스를 타는 것이 좋다고 생각한다. 그 이유는 비용을 아낄 수 있기 때문이다.'],
    ['“그 이유는 질문을 바로 할 수 있기 때문이다.” Câu này là lập trường hay lý do?', 'Lý do. Lập trường cần nêu trước, ví dụ quan điểm nên học nhóm.'],
  ]),
  entry('7-read-counterpoint', '11-hear-a-rebuttal', [
    'A/V-기는 하지만 / 반면에', '기는 하지만 thừa nhận vế trước rồi nêu mặt còn lại. 반면에 đặt hai mặt hoặc hai đối tượng cạnh nhau để đối chiếu.',
    '온라인 수업은 편리하기는 하지만 집중하기 어려울 때도 있어요.', 'Học online tiện nhưng có lúc khó tập trung.',
    ['Thừa nhận căn hộ rộng, rồi nói chi phí cao.', '집이 넓기는 하지만 비용이 많이 들어요. Vế sau nêu điểm bất lợi.'],
    ['“주말은 한가한 반면에 평일은 바빠요.” Phần đối chiếu dựa trên điều gì?', 'So mức bận theo thời điểm. Cuối tuần rảnh, ngày thường bận.'],
  ]),
  entry('7-read-evidence-limit', '12-read-data-and-scope', [
    'N만으로는 알 수 없다 / V-기는 어렵다', 'Chỉ dữ kiện này chưa đủ để biết hoặc kết luận điều được hỏi.',
    '이 수치만으로는 이유를 알 수 없습니다.', 'Chỉ từ con số này thì chưa biết lý do.',
    ['Dùng -기는 어렵다 để nói mẫu ít nên khó khái quát.', '표본이 적어서 일반화하기는 어렵습니다. Không phủ nhận kết quả trong mẫu.'],
    ['“방문자 수만으로는 만족도를 알 수 없다.” Có thể kết luận khách không hài lòng không?', 'Không. Câu chỉ nói số khách chưa đủ để biết mức hài lòng.'],
  ]),
  entry('8-read-compare-rates', '12-final-writing-53', [
    'N보다 … 퍼센트포인트 높다/낮다 / N에서 N(으)로', 'So hai tỷ lệ bằng điểm phần trăm. 에서–(으)로 diễn đạt mức đầu và mức cuối.',
    '이용률이 40%에서 55%로 올랐다.', 'Tỷ lệ sử dụng tăng từ 40% lên 55%.',
    ['A là 63%, B là 50%. Viết một câu so sánh, dùng điểm phần trăm.', 'A의 비율은 B보다 13퍼센트포인트 높다. Lấy 63 trừ 50.'],
    ['Năm trước 70%, năm nay 58%. Dùng 에서–(으)로 để mô tả.', '비율이 70%에서 58%로 낮아졌다. 70 là mức đầu, 58 là mức cuối.'],
  ]),
  entry('8-hear-change', '10-write-solution-report', [
    '증가하다 / 줄어들다 / 그대로이다 / -는 데 비해', 'Giữ đúng hướng biến động. -는 데 비해 đặt biến động của hai nhóm cạnh nhau.',
    '참여율이 높아지는 데 비해 만족도는 그대로이다.', 'Tỷ lệ tham gia tăng, trong khi mức hài lòng không đổi.',
    ['Viết “số người tham gia tăng nhưng số buổi giảm” bằng -는 데 비해.', '참가자 수가 늘어나는 데 비해 행사 횟수는 줄어든다. Phân biệt số người và số lần.'],
    ['Nếu số lượt tăng 20 → 25, tỷ lệ tăng so với ban đầu là bao nhiêu?', '25%. Tăng 5 lượt và lấy 5 chia 20 để tính tỷ lệ tăng.'],
  ]),
  entry('8-hear-survey-scope', '12-read-data-and-scope', [
    'N명 / N회 / N건 / N에 한정되다', '명 đếm người, 회 đếm lần, 건 đếm vụ hoặc trường hợp. N에 한정되다 cho biết giới hạn.',
    '조사 대상은 대학생에 한정됩니다.', 'Đối tượng khảo sát giới hạn ở sinh viên đại học.',
    ['Báo cáo ghi “신청 40건, 참가 32명”. Có chắc 40 người đã tham gia không?', 'Không. 40건 là số đơn, 32명 là số người tham gia.'],
    ['“응답은 지난달 방문객에 한정된다.” Có đại diện tất cả khách trong năm không?', 'Không. Phạm vi chỉ gồm khách tháng trước.'],
  ]),
  entry('9-read-custom-context', '12-read-references-and-order', [
    '이 N / 그 N / 이런 N và 먼저 → 그다음', 'Xác định đối tượng đang được nhắc lại, rồi kiểm thứ tự hành động theo từ nối.',
    '입구에서 명찰을 받습니다. 그 명찰을 달고 행사장에 들어갑니다.', 'Nhận thẻ tên ở lối vào. Đeo thẻ ấy rồi vào nơi tổ chức.',
    ['Trong mẫu, 그 명찰 chỉ vật nào?', 'Chiếc thẻ tên vừa nhận ở lối vào. 그 nối với 명찰 ở câu trước.'],
    ['“먼저 신청서를 쓰세요. 그다음 안내 데스크에 내세요.” Phải làm gì trước?', 'Điền đơn trước, sau đó nộp tại quầy hướng dẫn.'],
  ]),
  entry('9-hear-event-impression', '11-write-support-and-limit', [
    '-더라고요 / -던 / -았/었던', '더라고요 kể điều người nói trực tiếp nhận thấy. -던 gợi trải nghiệm hồi tưởng đang diễn ra hoặc lặp lại. -았/었던 thường nhìn lại việc đã xảy ra trong quá khứ.',
    '직접 가 보니 생각보다 사람이 많더라고요.', 'Tôi đến tận nơi và thấy đông người hơn dự tính.',
    ['Kể nhận xét trực tiếp “풍경이 정말 아름다웠어요” bằng -더라고요.', '직접 보니 풍경이 정말 아름답더라고요. Người nói dựa vào điều tự thấy ở nơi đó.'],
    ['“어릴 때 자주 가던 공원” mô tả một lần đi đã kết thúc hay một nơi thường lui tới?', 'Một nơi thường lui tới trong hồi tưởng. 자주 và 가던 cùng gợi thói quen cũ.'],
  ]),
  entry('10-hear-report-purpose', '12-review-writing-51', [
    'V-아/어 주실 수 있나요? / V-겠습니다 / N 때문에 연락드리다', 'Tách lý do liên hệ, lời nhờ người nhận và cam kết của người gửi.',
    '소음 때문에 연락드렸습니다. 확인해 주실 수 있나요?', 'Tôi liên hệ vì tiếng ồn. Anh chị có thể kiểm tra giúp không?',
    ['Viết “Tôi sẽ gửi lại bản sao” với -겠습니다.', '사본을 다시 보내겠습니다. Đây là việc người gửi cam kết làm.'],
    ['“접수 번호를 알려 주실 수 있나요?” Ai được yêu cầu làm gì?', 'Người nhận được nhờ cho biết mã tiếp nhận.'],
  ]),
  entry('10-write-explanation-gaps', '12-review-writing-52', [
    '이 때문에 / 그 결과 / 따라서 / 즉', '이 때문에 và 그 결과 nối nguyên nhân với hệ quả. 따라서 chuyển sang kết luận. 즉 diễn giải lại nội dung.',
    '버스가 줄었다. 그 결과 대기 시간이 길어졌다.', 'Xe buýt giảm. Kết quả là thời gian chờ dài hơn.',
    ['Điền từ dẫn đến kết luận “자료가 부족하다. ___ 일반화하기 어렵다”.', '따라서. Câu sau nêu kết luận rút ra vì thiếu dữ liệu.'],
    ['Chọn 즉 hay 그 결과 để diễn giải lại “무료로 이용할 수 있다. ___ 비용을 내지 않아도 된다”.', '즉. Câu sau giải thích lại nội dung miễn phí.'],
  ]),
  entry('10-read-compare-solutions', '12-final-writing-54', [
    'A/V-지만 / 다만 / V-(으)ㄹ수록', '지만 nối hai mặt trái chiều. 다만 bổ sung giới hạn. -(으)ㄹ수록 chỉ hai mức thay đổi theo nhau.',
    '이용자가 많을수록 대기 시간이 길어집니다.', 'Càng nhiều người dùng thì thời gian chờ càng dài.',
    ['Dùng -(으)ㄹ수록 nói “Càng đọc nhiều thì càng dễ hiểu”.', '많이 읽을수록 이해하기 쉬워요. Mức dễ hiểu thay đổi theo lượng đọc.'],
    ['“이 방법은 편리하다. 다만 비용이 많이 든다.” Vế sau làm gì?', 'Bổ sung điểm hạn chế là chi phí. Vế sau không phủ nhận rằng phương án tiện.'],
  ]),
  entry('11-hear-the-issue', '12-final-writing-54', [
    '-다는 전제 아래 / -다는 점을 입증하다', '전제 아래 giới hạn giả định của lập luận. 입증하다 có nghĩa đưa căn cứ chứng minh, mạnh hơn nêu nghi vấn.',
    '공간을 무료로 쓸 수 있다는 전제 아래 계획을 세웠습니다.', 'Kế hoạch dựa trên giả định có thể dùng không gian miễn phí.',
    ['Nếu chưa xác minh quyền sử dụng miễn phí, có thể nói câu mẫu chứng minh đã được dùng miễn phí không?', 'Không. 전제 아래 chỉ nêu giả định làm cơ sở.'],
    ['“조사 결과만으로 효과가 있다는 점을 입증하기 어렵다.” Tác giả phủ nhận hiệu quả hay nói thiếu chứng cứ?', 'Thiếu chứng cứ để khẳng định hiệu quả. Chưa kết luận chắc chắn là vô hiệu.'],
  ]),
  entry('11-write-support-and-limit', '12-final-writing-54', [
    '예를 들어 / 실제로 / 물론 … 그러나 …', '예를 들어 giới thiệu ví dụ. 실제로 dẫn trường hợp hoặc dữ kiện thực tế. 물론 thừa nhận một điểm trước khi 그러나 chuyển sang vế đối lập.',
    '물론 비용이 들지만, 장기적으로 시간을 아낄 수 있다.', 'Tất nhiên tốn chi phí, nhưng về lâu dài có thể tiết kiệm thời gian.',
    ['Chọn từ đưa ví dụ cụ thể vào sau nhận định “작은 실천도 도움이 된다”.', '예를 들어. Sau đó nêu một việc nhỏ cụ thể có liên quan.'],
    ['“물론 접근성은 좋아졌다. 그러나 비용은 여전히 부담이다.” Tác giả thừa nhận điểm nào?', 'Thừa nhận khả năng tiếp cận đã cải thiện. Chi phí vẫn là giới hạn.'],
  ]),
  entry('2-read-schedule-options', '11-read-a-conditional-proposal', [
    'N에만 / V-아/어야 하다', '만 đi sau trợ từ chỉ thời điểm trong 에만. -아/어야 하다 diễn đạt điều cần thực hiện.',
    '이 방은 금요일에만 쓸 수 있고 미리 예약해야 합니다.', 'Chỉ dùng được phòng này vào thứ Sáu và cần đặt trước.',
    ['Nếu cần dùng phòng vào thứ Năm, điều kiện nào trong câu mẫu làm phương án này không dùng được?', '금요일에만 chỉ giới hạn vào thứ Sáu, kể cả khi đã đặt trước.'],
    ['Viết “Chỉ mở vào sáng thứ Bảy và khách phải đăng ký trước”.', '토요일 오전에만 문을 열고 방문객은 미리 신청해야 합니다. Có cả giới hạn giờ và yêu cầu đăng ký.'],
  ]),
  entry('4-write-cause-result', '10-write-explanation-gaps', [
    'A/V-아/어서 và -았/었기 때문에', 'Ở nghĩa nguyên nhân trong các ví dụ này, -아/어서 nối nguyên nhân với hệ quả tự nhiên. -았/었기 때문에 có thể đánh dấu rõ nguyên nhân ở quá khứ.',
    '길이 미끄러워서 천천히 걸었어요.', 'Đường trơn nên tôi đi chậm.',
    ['Nối “어제 손을 다쳤어요” với “지금 글씨를 쓰기 힘들어요” bằng -았/었기 때문에.', '어제 손을 다쳤기 때문에 지금 글씨를 쓰기 힘들어요. Tai nạn hôm qua, hậu quả hiện tại.'],
    ['Dùng -아/어서 nối “피곤하다” và “일찍 잠들었다”.', '피곤해서 일찍 잠들었어요. Việc ngủ sớm là hệ quả của mệt mỏi.'],
  ]),
  entry('5-read-evidence', '10-read-evidence-boundary', [
    '이미 / 아직 / 일부 / 앞으로', '이미 chỉ việc đã xảy ra. 아직 giữ trạng thái đến hiện tại. 일부 giới hạn ở một phần. 앞으로 nói về sau.',
    '일부 참가자는 이미 도착했지만 나머지는 아직 오지 않았어요.', 'Một số người đã đến nhưng những người còn lại vẫn chưa tới.',
    ['“이미 안내문을 수정했지만 아직 보내지 않았습니다.” Việc nào chưa xong?', 'Chưa gửi. Việc sửa đã xong vì có 이미.'],
    ['“일부 좌석은 이미 찼고 앞으로 신청 인원을 더 받을 예정입니다.” Có phải toàn bộ chỗ đã kín không?', 'Không. 일부 giới hạn ở một phần. Kế hoạch nhận thêm thuộc tương lai.'],
  ]),
  entry('6-hear-notice', '10-read-evidence-boundary', [
    'N(으)로 / N에서만 / N 동안', 'Trong thông báo, -(으)로 có thể nêu nguyên nhân như 공사로. 에서만 giới hạn địa điểm, 동안 giới hạn thời lượng.',
    '공사로 일주일 동안 동쪽 입구에서만 출입할 수 있습니다.', 'Do thi công, suốt một tuần chỉ có thể ra vào qua lối phía đông.',
    ['Trong câu mẫu, đâu là nguyên nhân và đâu là giới hạn thời lượng?', '공사로 là nguyên nhân, 일주일 동안 là trong một tuần.'],
    ['“점검으로 이틀 동안 1층에서만 접수합니다.” Có nhận ở tầng hai trong hai ngày này không?', 'Không. 1층에서만 giới hạn ở tầng một và 이틀 동안 chỉ thời lượng áp dụng.'],
  ]),
  entry('6-write-supporting-fact', '11-read-test-the-evidence', [
    'V-나 보다 / A-(으)ㄴ가 보다', 'Suy đoán dựa trên dấu hiệu quan sát được. Với tính từ dùng -(으)ㄴ가 보다 trong mẫu đang luyện.',
    '창문이 흔들리는 걸 보니 바람이 부나 봐요.', 'Thấy cửa sổ rung nên tôi đoán trời đang có gió.',
    ['Thấy áo khoác của mọi người đều dày, đoán bên ngoài lạnh bằng mẫu tính từ.', '모두 두꺼운 옷을 입은 걸 보니 밖이 추운가 봐요. Dấu hiệu là quần áo dày.'],
    ['“전화를 안 받는 걸 보니 일하나 봐요.” Có chắc người kia đang làm việc không?', 'Chưa chắc. 일하나 봐요 chỉ là suy đoán dựa vào việc không nghe điện thoại.'],
  ]),
  entry('9-write-event-steps', '12-read-references-and-order', [
    'V-아/어 놓다 / V-아/어 두다', 'Làm trước và để lại kết quả cho lúc sau. Dùng tự nhiên với hành động tạo trạng thái có thể duy trì.',
    '손님이 오기 전에 명찰을 준비해 두세요.', 'Chuẩn bị sẵn thẻ tên trước khi khách đến.',
    ['Viết lời nhắn “Hãy mở cửa sổ sẵn” bằng -아/어 놓다.', '창문을 열어 놓으세요. Hành động mở để lại trạng thái cửa đang mở.'],
    ['“안내 자료를 복사해 뒀어요.” Người nói vẫn chưa sao tài liệu hay đã sao sẵn?', 'Đã sao sẵn. 뒀어요 là dạng rút gọn của 두었어요.'],
  ]),
  entry('10-write-message-gaps', '12-review-writing-52', [
    '-아/어야겠다 / -아/어야 하다', '야겠다 diễn đạt người nói nhận thấy mình nên hoặc cần làm. 야 하다 nêu sự cần thiết hoặc yêu cầu chung.',
    '자료가 부족하니 다시 확인해야겠어요.', 'Tài liệu còn thiếu, tôi thấy mình cần kiểm tra lại.',
    ['Nhìn thấy tin nhắn gửi nhầm, nói bạn thấy cần gọi lại ngay bằng -아/어야겠다.', '잘못 보냈으니 바로 전화해야겠어요. Người nói tự nhận ra việc cần làm.'],
    ['“기한 안에 신청해야 합니다.” Đây là việc người nói tự thấy nên làm hay yêu cầu áp dụng cho người đăng ký?', 'Yêu cầu áp dụng cho người đăng ký. 신청해야 합니다 nói sự cần thiết.'],
  ]),
  entry('4-read-compare-evidence', '8-read-data-limits', [
    'N만 / N도 / N보다', '만 giới hạn đối tượng. 도 thêm một đối tượng cùng có đặc điểm. 보다 đặt mốc so sánh.',
    '지난달에는 학생만 참여했고 이번 달에는 교사도 참여했습니다.', 'Tháng trước chỉ sinh viên tham gia, tháng này giáo viên cũng tham gia.',
    ['Dùng 보다 để nói “Nhóm B tập thường xuyên hơn nhóm A”.', 'B 집단은 A 집단보다 더 자주 운동합니다. A là nhóm làm mốc.'],
    ['“오전 이용자도 만족했어요.” Có thể kết luận chỉ người dùng buổi sáng hài lòng không?', 'Không. 도 bổ sung nhóm buổi sáng, không mang nghĩa chỉ như 만.'],
  ]),
  entry('6-read-public-notice', '12-listen-evidence-and-intent', [
    'V-(으)ㄹ 수 있다 / 우선', '-(으)ㄹ 수 있다 nêu khả năng hoặc điều có thể làm. 우선 đánh dấu ưu tiên trước khi thực hiện bước khác.',
    '우선 빈자리를 확인하고 온라인으로 예약할 수 있습니다.', 'Trước hết hãy kiểm tra chỗ trống, sau đó có thể đặt trực tuyến.',
    ['Trong “주말에는 이용할 수 있지만 우선 예약 여부를 확인하세요”, điều có thể làm là gì và bước ưu tiên là gì?', 'Có thể sử dụng cuối tuần. Bước ưu tiên là kiểm tra tình trạng đặt chỗ.'],
    ['Viết “Có thể đăng ký qua email. Trước tiên hãy đọc hướng dẫn.”', '이메일로 신청할 수 있습니다. 우선 안내문을 읽으세요. Hai câu tách khả năng với việc cần làm trước.'],
  ]),
  entry('10-read-action-sequence', '12-review-writing-51', [
    'V-았/었습니다 / V-(으)ㄹ 예정이다', 'Dạng quá khứ trang trọng xác nhận việc đã xảy ra. 예정이다 cho biết việc dự kiến.',
    '점검은 끝났습니다. 시설은 내일 다시 열 예정입니다.', 'Đã kiểm tra xong. Dự kiến ngày mai cơ sở mở lại.',
    ['Dùng hai mẫu để báo đã gửi hướng dẫn và dự kiến đổi lịch vào tuần sau.', '안내문을 보냈습니다. 다음 주에 일정을 변경할 예정입니다. Giữ ranh giới việc đã làm và dự định.'],
    ['“장소가 변경되었습니다. 시간은 내일 공지할 예정입니다.” Thông tin nào đã thay đổi?', 'Địa điểm đã đổi. Giờ cụ thể chưa được công bố, dự kiến công bố ngày mai.'],
  ]),
  entry('3-report-defect', '6-read-updated-source', [
    '피동 -이/-히/-리/-기- / N-되다', 'Khi chú trọng sự vật chịu tác động, học theo cặp động từ cụ thể. 열다 → 열리다, 닫다 → 닫히다. Với danh từ 변경, 변경되다 nêu điều được thay đổi.',
    '직원이 문을 닫았어요. 잠시 뒤 문이 다시 열렸어요.', 'Nhân viên đóng cửa. Một lúc sau cửa lại mở.',
    ['Chuyển trọng tâm từ người mở sang cánh cửa trong “직원이 문을 열었어요”.', '문이 열렸어요. 문 là chủ ngữ và 열리다 diễn đạt sự việc xảy ra với cửa.'],
    ['“입구가 닫혔습니다.” Câu này tự nó cho biết ai đóng lối vào chưa?', 'Chưa. 닫혔습니다 cho biết lối vào bị đóng, không nêu người thực hiện.'],
  ]),
  entry('10-read-compare-solutions', '12-final-writing-54', [
    '사동 / V-게 하다', 'Sai khiến diễn đạt làm cho hoặc để người khác thực hiện một việc. Học động từ theo cặp như 앉다 → 앉히다, hoặc dùng cấu trúc V-게 하다 cho hành động cụ thể.',
    '안내원이 방문객을 의자에 앉혔어요.', 'Nhân viên hướng dẫn cho khách ngồi trên ghế.',
    ['Diễn đạt “Giáo viên cho học sinh đọc hướng dẫn trước” bằng -게 하다.', '선생님이 학생들에게 안내문을 먼저 읽게 했어요. Học sinh là người đọc.'],
    ['“관리자가 직원들에게 시간을 확인하게 했어요.” Ai trực tiếp kiểm tra giờ?', 'Các nhân viên. Quản lý là người yêu cầu họ kiểm tra.'],
  ]),
  ...[...remainingLessonGrammar, ...variantGrammar, ...laterVariantGrammar].map(([teach, revisit, note]) => entry(teach, revisit, note)),
];

const vi = (text: string) => ({ vi: text });
const byLesson = new Map<string, { apply: GrammarPractice[]; review: GrammarPractice[] }>();
for (const { teach, revisit, note: [form, rule, example, meaning, apply, review] } of grammarEntries) {
  const teaching = byLesson.get(teach) ?? { apply: [], review: [] };
  teaching.apply.push({ form, rule: vi(rule), example: { text: example, meaning: vi(meaning) }, prompt: vi(apply[0]), answer: vi(apply[1]) });
  byLesson.set(teach, teaching);
  const reviewing = byLesson.get(revisit) ?? { apply: [], review: [] };
  reviewing.review.push({ form, prompt: vi(review[0]), answer: vi(review[1]) });
  byLesson.set(revisit, reviewing);
}

export function withGradeThreeGrammar(lesson: Lesson, guide?: LessonGuide): Lesson {
  const grammar = byLesson.get(lesson.id);
  if (!grammar) return guide ? { ...lesson, guide } : lesson;
  const objective = lesson.blocks.find(block => block.kind === 'objective');
  return { ...lesson, guide: { ...(guide ?? { purpose: objective?.text ?? lesson.titles ?? vi(lesson.id) }), grammar } };
}
