import { buildTopikUnit } from '../topik1/lesson-template.ts';
import type { ChoiceSpec, LessonSpec, TypedSpec } from '../topik1/lesson-template.ts';
import { study } from '../topik2/capstone-kit.ts';
import { splitLecture } from '../topik2/lesson-kit.ts';
import { choice, gradeThreeVocabulary, prepareGradeThreeAssessments, writing } from './lesson-kit.ts';

// This unit owns its lessons, practice, assessments, and the scheduled days, quests and tests built from them.
const unitId = 'ko:unit:topik3-3';
const prefix = 's3u3';

const exchangeRequest = study('request-exchange', 'Viết yêu cầu đổi hàng', 'Write a request for an exchange', 'writing',
  'Trình bày lý do, nêu rõ vật cần đổi và viết yêu cầu lịch sự.',
  'Bắt đầu bằng món đã mua và vấn đề cụ thể. Sau đó nói muốn đổi sang cỡ, màu hoặc mẫu nào. Trong email, dùng dạng xin xác nhận nếu cửa hàng còn phải kiểm hàng.',
  [['신발이 작아서 한 치수 큰 것으로 교환하고 싶습니다', 'Giày chật nên tôi muốn đổi sang cỡ lớn hơn một cỡ.'],
    ['구매처에 교환 가능 여부를 확인했습니다', 'Tôi đã hỏi nơi mua xem có đổi được không.'],
    ['교환에 필요한 증빙 서류를 알려 주십시오', 'Vui lòng cho biết giấy tờ chứng minh cần có để đổi hàng.'],
    ['주문 내역을 첨부했습니다', 'Tôi đã đính kèm thông tin đơn hàng.']],
  [['교환할 색이 정해졌습니까?', 'Anh chị đã chọn màu để đổi chưa ạ?'], ['검은색으로 바꿀 수 있는지 확인해 주세요.', 'Xin kiểm tra xem có đổi sang màu đen được không.']],
  ['신발이 작아서 교환했어요', '신발이 작아서 교환하고 싶습니다', 'Câu xin đổi nói việc muốn thực hiện. Dạng quá khứ nói rằng việc đổi đã xong.'],
  [['Người gửi muốn đổi cỡ giày theo hướng nào?', 'Lớn hơn một cỡ', 'Nhỏ hơn một cỡ', 'Giữ cỡ giày cũ', '한 치수 큰 것으로 đặt đích đổi sang cỡ lớn hơn.'],
    ['Thông tin nào đã được đính kèm?', 'Thông tin đơn hàng', 'Phiếu xác nhận đã đổi', 'Ảnh mẫu màu mới', '주문 내역 là thông tin đơn đã đặt.']]);

const defectReport = study('report-defect', 'Báo lỗi sản phẩm và xin xử lý', 'Report a defect and ask for help', 'writing',
  'Mô tả hiện tượng kiểm chứng được và đề nghị cách xử lý phù hợp.',
  'Nêu lúc phát hiện và dấu hiệu nhìn thấy hoặc thao tác gặp lỗi. Dựa vào thông tin cửa hàng để chọn xin đổi, sửa hoặc xin hướng dẫn. Viết rõ yêu cầu cuối cùng ở cùng văn phong với phần mở thư.',
  [['포장을 열어 보니 손잡이가 깨져 있었습니다', 'Mở gói ra tôi thấy tay cầm đã vỡ.'],
    ['상품을 받았는데 충전기가 빠져 있었습니다', 'Khi nhận hàng, tôi thấy thiếu bộ sạc.'],
    ['파손된 부분을 찍은 사진의 첨부가 필요합니다', 'Cần đính kèm ảnh chụp phần bị vỡ.'],
    ['새 제품으로 교환해 주십시오', 'Vui lòng đổi giúp tôi sang sản phẩm mới.']],
  [['어떤 문제가 있었습니까?', 'Đã xảy ra vấn đề gì ạ?'], ['받자마자 확인했는데 화면이 켜지지 않았습니다.', 'Tôi kiểm tra ngay lúc nhận nhưng màn hình không bật.']],
  ['상품이 마음에 들지 않습니다', '상품을 받았는데 충전기가 빠져 있었습니다', 'Nêu rõ món bị thiếu để người xử lý biết cần kiểm tra thông tin nào.'],
  [['Vấn đề ở ví dụ đầu là gì?', 'Tay cầm đã vỡ', 'Màn hình không bật', 'Túi đóng hàng bị ướt', '손잡이 đi với 깨져 있었습니다.'],
    ['Người viết xin kết quả nào trong câu cuối?', 'Đổi sang sản phẩm mới', 'Hoàn tiền qua chuyển khoản', 'Báo ngày mua sản phẩm', '새 제품으로 교환 chỉ đích đổi sang hàng mới.']]);

const followup = study('write-service-followup', 'Viết email theo dõi yêu cầu', 'Follow up on a service request', 'writing',
  'Dùng ngày đã gửi và việc đang chờ để viết câu hỏi trạng thái.',
  'Nhắc lại việc đã làm để nhân viên tra đúng hồ sơ. Phân biệt đã gửi yêu cầu, đã tiếp nhận và đã xử lý xong. Kết thúc bằng một câu hỏi trạng thái hoặc đề nghị phản hồi cụ thể.',
  [['지난 화요일에 반품을 신청했습니다', 'Tôi đã đăng ký trả hàng thứ Ba tuần trước.'],
    ['아직 수거 일정에 대한 안내를 받지 못했습니다', 'Tôi vẫn chưa nhận hướng dẫn về lịch đến lấy hàng.'],
    ['처리 상황을 알려 주시기 바랍니다', 'Xin cho tôi biết tình trạng xử lý.'],
    ['필요한 서류가 있으면 말씀해 주십시오', 'Vui lòng báo cho tôi nếu cần giấy tờ.']],
  [['이미 상품을 가져갔습니까?', 'Họ đã lấy hàng đi chưa ạ?'], ['아니요, 수거 날짜를 기다리고 있습니다.', 'Chưa, tôi đang chờ ngày lấy hàng.']],
  ['환불이 끝났습니다', '환불이 끝났는지 확인해 주십시오', 'Dùng câu hỏi gián tiếp khi muốn xác nhận thông tin chưa biết.'],
  [['Người gửi đã làm gì hôm thứ Ba?', 'Đăng ký trả hàng', 'Nhận lại tiền', 'Gửi ảnh hàng mới', '신청했습니다 cho biết đã nộp yêu cầu.'],
    ['Câu thứ ba hỏi thông tin gì?', 'Tình trạng xử lý', 'Danh sách hàng giảm giá', 'Giá giao hàng', '처리 상황 là tiến độ xử lý yêu cầu.']]);

const lessons: readonly LessonSpec[] = [
  study('exchange-conditions', 'Nhận ra điều kiện đổi trả', 'Understand conditions for returns', 'grammar',
    'Tách điều kiện chung khỏi trường hợp ngoại lệ trong thông báo của cửa hàng.',
    'Tìm cụm nêu trường hợp áp dụng rồi khoanh nhóm được giới hạn. Nếu câu sau báo ngoại lệ, đọc tiếp để xem nhóm nào được xử lý theo cách riêng.',
    [['상품을 사용하지 않은 경우에는 교환할 수 있습니다', 'Có thể đổi nếu sản phẩm chưa được sử dụng.'],
      ['미개봉 상품에 한해 환불이 가능합니다', 'Chỉ sản phẩm chưa mở gói mới được hoàn tiền.'],
      ['상품에 하자가 있는 경우에는 고객 센터에 문의하십시오', 'Nếu sản phẩm có lỗi, vui lòng liên hệ bộ phận chăm sóc khách hàng.'],
      ['접수할 때 개봉 여부를 확인합니다', 'Khi tiếp nhận, chúng tôi kiểm tra xem sản phẩm đã mở gói hay chưa.']],
    [['포장을 열었는데 제품에 문제가 있어요.', 'Tôi đã mở gói và thấy sản phẩm gặp vấn đề.'], ['그런 경우에는 사진과 함께 문의해 주세요.', 'Với trường hợp đó, vui lòng gửi ảnh kèm nội dung hỏi.']],
    ['Đã mở gói thì luôn bị từ chối', 'Quy tắc chung hạn chế hàng đã mở gói. Trường hợp có lỗi cần hỏi riêng.', 'Một nguyên tắc chung có thể đi kèm ngoại lệ. Đọc tiếp phần quy định về hàng lỗi.'],
    [['Nhóm nào được hoàn tiền theo câu thứ hai?', 'Hàng chưa mở gói', 'Mọi mặt hàng chưa sử dụng', 'Chỉ sản phẩm bị lỗi', '미개봉 chỉ hàng chưa mở gói, còn 에 한해 giới hạn đúng nhóm đó.'],
      ['Câu thứ ba yêu cầu làm gì nếu phát hiện lỗi?', 'Hỏi bộ phận chăm sóc khách hàng', 'Gửi hàng trả ngay', 'Tự mang sang cửa hàng khác', '문의하십시오 yêu cầu liên hệ để hỏi cách xử lý.']]),

  study('read-return-policy', 'Đọc chính sách đổi trả theo từng trường hợp', 'Read return policies by case', 'reading',
    'Đối chiếu lý do, hạn và giấy tờ để chọn cách xử lý đúng.',
    'Tìm mốc tính hạn, sau đó ghép từng lý do với điều kiện đi kèm. Giữ riêng quy định cho hàng bị lỗi.',
    [['단순 변심으로 인한 반품은 수령일을 기준으로 사흘 이내에 신청해야 합니다', 'Nếu đổi ý, phải đăng ký trả trong vòng ba ngày tính từ ngày nhận.'],
      ['영수증이나 주문 내역이 필요합니다', 'Cần biên lai hoặc thông tin đơn hàng.'],
      ['불량품은 먼저 고객 센터에 문의해 주십시오', 'Với hàng lỗi, vui lòng liên hệ bộ phận chăm sóc khách hàng trước.'],
      ['매장에서 산 물건은 구매한 매장에 가져오십시오', 'Hàng mua tại cửa hàng cần mang về chính nơi đã mua.']],
    [['영수증을 잃어버렸는데 어떻게 해야 합니까?', 'Tôi làm mất biên lai rồi, phải làm sao ạ?'], ['이 안내에서는 주문 내역도 사용할 수 있습니다.', 'Theo thông báo này, anh chị cũng có thể dùng thông tin đơn hàng.']],
    ['Hạn ba ngày tính từ ngày đặt hàng', 'Hạn ba ngày tính từ ngày nhận hàng', 'Cụm chỉ mốc tính trong câu đi với ngày nhận hàng.'],
    [['Giấy tờ nào được dùng thay biên lai?', 'Thông tin đơn hàng', 'Phiếu giới thiệu sản phẩm', 'Thẻ thành viên của người khác', '이나 nối hai loại giấy tờ có thể dùng.'],
      ['Bước đầu tiên khi hàng bị lỗi là gì?', 'Hỏi bộ phận chăm sóc khách hàng', 'Mang thẳng ra bưu điện', 'Mua hàng thay thế', '먼저 đặt việc liên hệ lên trước.']]),

  study('hear-service-steps', 'Nghe hướng dẫn theo thứ tự', 'Listen for the order of service steps', 'listening',
    'Nghe để xác định việc cần làm trước, việc đến sau và bước có thể chờ.',
    'Nghe từ nối báo bước đầu và bước tiếp theo, rồi ghi lại hai việc theo thứ tự. Khi nghe thông tin chưa xảy ra, tìm xem người nói đang chờ khâu nào.',
    [['먼저 주문 번호를 확인하십시오', 'Trước tiên hãy kiểm tra mã đơn hàng.'],
      ['반품을 신청하고 나서 상품을 포장하십시오', 'Đăng ký trả hàng xong rồi hãy đóng gói.'],
      ['수거가 끝난 뒤 다음 처리 절차를 알려 드리겠습니다', 'Sau khi lấy hàng xong, chúng tôi sẽ báo bước xử lý tiếp theo.'],
      ['기사 방문 날짜는 아직 정해지지 않았습니다', 'Ngày nhân viên đến lấy hàng vẫn chưa được chốt.']],
    [['상품을 지금 보내면 되나요?', 'Gửi hàng ngay bây giờ được không ạ?'], ['먼저 신청서를 보내신 뒤에 수거 안내를 기다려 주세요.', 'Vui lòng gửi đơn trước rồi chờ hướng dẫn lấy hàng.']],
    ['Đóng gói rồi mới đăng ký theo câu mẫu', 'Đăng ký xong rồi mới đóng gói', 'Việc đứng trước cụm nối xảy ra trước. Câu mẫu đặt đăng ký trước đóng gói.'],
    [['Việc nào cần làm sau khi đăng ký trả hàng?', 'Đóng gói sản phẩm', 'Kiểm tra giá mua', 'Chốt ngày nhân viên đến', 'Việc đóng gói theo sau 신청하고 나서.'],
      ['Thông tin nào còn chưa chốt?', 'Ngày nhân viên đến lấy hàng', 'Mã đơn hàng của khách', 'Việc có phải đăng ký hay không', 'Ngày đến lấy hàng đi với 아직 정해지지 않았습니다.']]),

  study('choose-service-option', 'Chọn phương án thay thế khi nghe tư vấn', 'Identify a substitute offered by customer service', 'listening',
    'Phân biệt phương án được hỏi ban đầu với phương án còn thực hiện được.',
    'Khi nghe lời tư vấn, ghi lại phương án nào hết hàng. Sau đó nghe phương án thay thế và các điều kiện đi kèm, chẳng hạn mức phí hay thời điểm giao.',
    [['같은 색은 재고가 없습니다', 'Cùng màu thì hiện không có hàng.'],
      ['파란색 대신 회색으로 바꿔 드릴 수 있습니다', 'Thay cho màu xanh dương, chúng tôi có thể đổi sang màu xám.'],
      ['회색으로 바꾸시면 배송비가 들지 않습니다', 'Nếu đổi sang màu xám, anh chị không mất phí giao hàng.'],
      ['환불을 원하시면 먼저 주문 내역을 확인해 주십시오', 'Nếu muốn hoàn tiền, vui lòng kiểm tra đơn hàng trước.']],
    [['제가 처음 고른 크기로 바꿀 수 있어요?', 'Tôi đổi sang cỡ đã chọn lúc đầu được không?'], ['그 크기는 없어서 한 치수 큰 것으로 바꿔 드릴 수 있어요.', 'Cỡ đó hết rồi nên chúng tôi có thể đổi sang cỡ lớn hơn một cỡ.']],
    ['Màu xanh dương là màu dùng thay thế', 'Màu xám là màu có thể dùng thay thế', 'Màu đứng trước từ nối là lựa chọn được thay. Màu sau từ nối là phương án có thể dùng.'],
    [['Màu nào có thể đổi sang mà không mất phí?', 'Màu xám', 'Màu xanh dương', 'Màu chọn lúc đầu', 'Câu thứ ba gắn miễn phí với đổi sang màu xám.'],
      ['Nếu muốn hoàn tiền, bước đầu là gì?', 'Kiểm tra thông tin đơn', 'Đặt lại màu xanh dương', 'Đợi nhân viên giao màu xám', '먼저 đi với động từ kiểm tra đơn.']]),

  { ...exchangeRequest, types: [
    writing('Viết “Vui lòng cho biết giấy tờ chứng minh cần có để đổi hàng”. Dùng đuôi trang trọng.',
      '교환에 필요한 증빙 서류를 알려 주십시오', 'Câu yêu cầu nhân viên liệt kê giấy tờ cần để đổi hàng.',
      undefined, ['교환에 필요한 증빙 서류를 알려 주시기 바랍니다']),
    writing('Điền một câu xin kiểm tra có đổi sang cỡ 250 được không. Dùng 250 사이즈 hoặc 250사이즈 và văn phong trang trọng.',
      '250 사이즈로 교환할 수 있는지 확인해 주십시오', 'Phần trước nêu giày chật. Câu sau cam kết mang giấy tờ nếu cửa hàng xác nhận đổi được.',
      '주문한 신발이 작아서 연락드립니다. (㉠) 가능하다고 답해 주시면 주문 내역을 가지고 방문하겠습니다.',
      ['250사이즈로 교환할 수 있는지 확인해 주십시오', '250 사이즈로 교환할 수 있는지 확인해 주시면 감사하겠습니다']),
  ] },

  { ...defectReport, types: [
    writing('Viết “Khi nhận hàng, tôi thấy thiếu bộ sạc”. Dùng thì quá khứ và đuôi trang trọng.',
      '상품을 받았는데 충전기가 빠져 있었습니다', '았는데 đặt bối cảnh nhận hàng trước khi nêu thứ bị thiếu.'),
    writing('Điền một câu xin đổi sang sản phẩm mới. Dùng 새 제품으로, 교환하다 và đuôi trang trọng.',
      '새 제품으로 교환해 주시면 감사하겠습니다', 'Sau khi nêu lỗi, người gửi đề nghị đổi và sẽ làm theo hướng dẫn về cách gửi lại.',
      '어제 받은 주전자의 손잡이가 깨져 있었습니다. 파손된 곳을 찍은 사진도 함께 보냅니다. (㉠) 상품을 보내야 한다면 접수 방법을 알려 주십시오.',
      ['새 제품으로 교환해 주십시오', '새 제품으로 교환해 주시기 바랍니다']),
  ] },

  study('compare-service-notices', 'So sánh hai thông báo dịch vụ', 'Compare service announcements', 'reading',
    'Ghép cách mua và lý do đổi trả với nơi tiếp nhận, hạn và phí.',
    'Đọc tiêu đề hoặc câu đầu để biết kênh mua nào được nhắc tới. Ghi nơi tiếp nhận và phí của từng kênh rồi đối chiếu với tình huống.',
    [['온라인 주문은 앱에서만 교환을 신청할 수 있습니다. 상품 사진 첨부도 필요합니다', 'Đơn mua trực tuyến chỉ đăng ký đổi được trong ứng dụng và cần kèm ảnh sản phẩm.'],
      ['매장 구매 상품은 구매처가 적힌 증빙 자료를 가져오십시오', 'Với hàng mua tại cửa hàng, hãy mang giấy tờ chứng minh có ghi tên nơi mua.'],
      ['단순 변심의 경우에는 손님이 반품 배송비를 부담합니다', 'Nếu đổi ý, khách chịu phí gửi trả.'],
      ['물건이 잘못 배송된 경우에는 추가 비용이 없습니다', 'Nếu giao nhầm hàng thì không có phí thêm.']],
    [['앱에서 샀는데 매장에서 바로 바꿀 수 있습니까?', 'Tôi mua trên app, đổi trực tiếp ở cửa hàng được không?'], ['먼저 앱에서 교환을 신청하셔야 합니다.', 'Anh chị cần đăng ký đổi trên app trước.']],
    ['Mua trên app thì cứ mang biên lai đến cửa hàng', 'Đơn trực tuyến cần đăng ký đổi trong app', 'Kênh mua xác định cách tiếp nhận theo thông báo.'],
    [['Điều nào phải mang theo nếu đã mua tại cửa hàng?', 'Giấy tờ có ghi tên nơi mua', 'Ảnh trên trang giới thiệu', 'Số điện thoại của bưu tá', '구매처가 적힌 증빙 자료 chỉ giấy tờ có ghi tên nơi mua.'],
      ['Trường hợp nào được nêu là không mất thêm phí?', 'Cửa hàng giao nhầm hàng', 'Khách đổi ý', 'Khách muốn thêm một món', 'Câu cuối nêu riêng trường hợp giao nhầm.']]),

  { ...followup, types: [
    writing('Viết “Xin cho tôi biết tình trạng xử lý” theo văn phong trang trọng.',
      '처리 상황을 알려 주시기 바랍니다', 'Câu hỏi tiến độ không khẳng định kết quả xử lý.',
      undefined, ['처리 상황을 알려 주십시오', '처리 상황을 알려 주시면 감사하겠습니다']),
    writing('Điền trọn một câu xin cho biết ngày đến lấy hàng. Dùng 수거 날짜 và văn phong trang trọng.',
      '수거 날짜를 알려 주십시오', 'Email xác nhận đã đăng ký, hiện cần lịch đến lấy hàng để sắp xếp có mặt.',
      '지난주에 반품을 신청했지만 아직 수거 안내를 받지 못했습니다. (㉠) 그날은 집에 있을 수 있도록 일정을 조정하겠습니다.',
      ['수거 날짜를 알려 주시면 감사하겠습니다', '수거 날짜를 알려 주시기 바랍니다']),
  ] },
];

type Item = ChoiceSpec | TypedSpec;
type ListeningScene = readonly [transcript: string, translation: string];
const listen = ([transcript, translation]: ListeningScene, decision: Parameters<typeof choice>[0]) =>
  choice(decision, transcript, translation);

const ticketCall: ListeningScene = [
  '예매한 입장권은 관람일 전날까지 취소할 수 있습니다. 다만 관람일에 행사 자체가 취소되면 사용 여부와 관계없이 입장료를 돌려드립니다. 예매 문자에 있는 번호를 알려 주시면 확인해 드리겠습니다.',
  'Có thể hủy vé đặt trước đến hết ngày trước ngày xem. Nếu chính sự kiện bị hủy vào ngày xem, tiền vé được trả lại bất kể đã dùng vé hay chưa. Cung cấp mã trong tin nhắn đặt vé để nhân viên kiểm tra.',
];
const beddingPolicy = '침구류 교환 안내입니다. 제품을 받은 날부터 일주일 이내에 신청해 주십시오. 주문과 다른 제품을 받은 경우에는 개봉 여부와 관계없이 교환할 수 있습니다. 교환 신청 화면에 상품 사진을 올려 주십시오. 제품에 하자가 있다면 먼저 고객 센터에 연락해 주십시오.';
const dailyNine: readonly Item[] = [
  listen(ticketCall, ['Thông tin nào đúng về việc khách tự hủy vé?', ['관람일 전날까지 취소할 수 있습니다', '관람이 시작된 뒤에도 취소할 수 있습니다', '입장한 뒤에만 취소할 수 있습니다', '관람일에 직접 방문해야 취소할 수 있습니다'], '전날까지 là hạn áp dụng khi khách chủ động hủy.']),
  listen(ticketCall, ['Thông tin nào cần báo để nhân viên tra vé?', ['Mã trong tin nhắn đặt vé', 'Số ghế của người bên cạnh', 'Số tiền đã trả', 'Mã của sự kiện khác'], 'Đoạn cuối nhắc mã có trong tin nhắn đặt vé.']),
  choice(['Chọn cách diễn đạt “chỉ áp dụng cho đơn thanh toán bằng thẻ”.', ['카드로 결제한 주문에 한해 적용됩니다', '카드로 결제한 주문은 적용되지 않습니다', '결제 방법과 관계없이 적용됩니다', '카드로 결제하기 전에 적용됩니다'], '에 한해 giới hạn phạm vi đúng vào đơn thanh toán bằng thẻ.']),
  writing('Viết “Chỉ hàng chưa sử dụng mới đổi được”. Dùng 사용하지 않은 상품에 한해 và văn phong trang trọng.',
    '사용하지 않은 상품에 한해 교환이 가능합니다', 'Cụm 에 한해 giới hạn đổi hàng vào nhóm chưa sử dụng.',
    undefined, ['사용하지 않은 상품에 한해 교환할 수 있습니다']),
  choice(['Thông báo này tính thời hạn từ mốc nào?', ['Ngày khách nhận sản phẩm', 'Ngày khách gửi ảnh', 'Ngày cửa hàng duyệt yêu cầu', 'Ngày khách đặt hàng'], '받은 날부터 bắt đầu đếm từ ngày khách nhận.'], beddingPolicy),
  choice(['Ai có thể đổi hàng dù đã mở gói theo thông báo?', ['주문과 다른 제품을 받은 사람', '색이 마음에 들지 않는 사람', '영수증을 잃어버린 사람', '같은 제품을 두 번 주문한 사람'], 'Điều kiện ngoại lệ là nhận sản phẩm khác đơn đã đặt.'], beddingPolicy),
  writing('Điền câu xin khách tải ảnh sản phẩm lên. Dùng 상품 사진, 올리다 và văn phong trang trọng.',
    '상품 사진을 올려 주십시오', 'Nhân viên cần ảnh trước khi kiểm tra sản phẩm bị giao nhầm.',
    '받으신 제품이 주문 내용과 다른 경우에는 교환 화면으로 들어가 주십시오. (㉠) 사진을 확인한 후 교환 방법을 안내해 드리겠습니다.',
    ['상품 사진을 올려 주시기 바랍니다']),
  choice(['Kết luận nào phù hợp nhất với toàn bộ thông báo?', ['Cần đối chiếu ngày nhận, lý do đổi và ảnh sản phẩm', 'Khách chỉ cần đợi cửa hàng tự phát hiện lỗi', 'Đã có ảnh thì thời hạn luôn được bỏ qua', 'Đã mở gói thì mọi lý do đều xử lý như nhau'], 'Thông báo có hạn, điều kiện ngoại lệ và yêu cầu ảnh.'], beddingPolicy),
  choice(['Chọn câu xác định đúng nơi xử lý trong thông báo “주문한 곳에서 반품을 신청해 주십시오”.',
    ['Nộp yêu cầu tại nơi đã đặt hàng', 'Mang hàng đến mọi chi nhánh', 'Nộp yêu cầu tại bưu điện', 'Gọi bất kỳ cửa hàng nào để đăng ký'], '주문한 곳에서 chỉ nơi đã thực hiện đơn hàng.']),
  writing('Viết “Nếu nhận nhầm màu, vui lòng liên hệ cửa hàng”. Dùng 다른 색을 받은 경우 và 매장에 문의하다.',
    '다른 색을 받은 경우에는 매장에 문의해 주십시오', 'Dạng 경우 nối tình huống nhận nhầm màu với việc cần làm.',
    undefined, ['다른 색을 받은 경우 매장에 문의해 주십시오']),
];

const pickupCall: ListeningScene = [
  '의자 수거를 신청하셨지요? 지금은 방문 날짜만 정하면 됩니다. 방문 전날 저녁에 문자를 보내 드릴 예정입니다. 문자를 받으시면 의자에 반품 표시를 해 두세요.',
  'Anh chị đã đăng ký lấy ghế trả rồi phải không? Giờ chỉ cần chốt ngày tới lấy. Chúng tôi sẽ gửi tin nhắn vào tối hôm trước. Nhận được tin nhắn rồi thì đánh dấu đây là ghế cần trả.',
];
const lampMessage = '기다리시던 흰색 탁상등은 다음 달에 들어올 예정입니다. 기다리기 어려우시면 검은색 제품으로 바로 교환해 드릴 수 있습니다. 검은색으로 교환하는 경우에는 배송비가 없습니다. 환불 절차를 진행하려면 결제 내역을 먼저 보내 주십시오. 제품에 하자가 있다면 개봉 여부와 관계없이 불량품으로 접수할 수 있습니다.';
const dailyTen: readonly Item[] = [
  listen(pickupCall, ['Người gọi cần chốt thông tin gì lúc này?', ['Ngày đến lấy ghế', 'Giá bán chiếc ghế', 'Màu ghế thay thế', 'Mã sản phẩm của ghế mới'], '지금은 방문 날짜만 정하면 됩니다 giới hạn việc còn lại vào việc chốt ngày.']),
  listen(pickupCall, ['Sau khi nhận tin nhắn, khách phải làm gì?', ['의자에 반품 표시를 합니다', '방문 날짜를 처음으로 신청합니다', '기사에게 의자 값을 보냅니다', '반품 표시를 떼어 냅니다'], 'Câu cuối yêu cầu đánh dấu hàng trả sau khi có tin nhắn.']),
  choice(['Câu nào sắp xếp đúng “kiểm tra đơn xong rồi mới viết đơn trả hàng”?',
    ['주문 내역을 확인하고 나서 반품 신청서를 작성합니다', '반품 신청서를 작성한 뒤에 주문 내역을 확인합니다', '주문 내역을 확인하기 전에 반품 신청서를 작성합니다', '주문 내역을 확인하는 대신 반품 신청서를 작성합니다'], 'Vế trước -고 나서 xảy ra trước.']),
  writing('Viết “Sau khi nhận hướng dẫn, tôi sẽ đóng gói sản phẩm”. Dùng 안내, 상품을 포장하다 và đuôi -겠습니다.',
    '안내를 받은 뒤에 상품을 포장하겠습니다', 'Dạng 받은 뒤에 đặt việc nhận hướng dẫn trước khi đóng gói.',
    undefined, ['안내를 받은 뒤 상품을 포장하겠습니다', '안내를 받고 나서 상품을 포장하겠습니다']),
  choice(['Nếu khách muốn đổi ngay, cửa hàng có thể đổi sang gì?', ['검은색 탁상등', '흰색 탁상등', '흰색 천장등', '검은색 전구'], 'Câu hai nói có thể đổi ngay sang sản phẩm màu đen.'], lampMessage),
  choice(['Điều kiện miễn phí giao hàng gắn với lựa chọn nào?', ['Đổi sang màu đen', 'Đặt thêm đèn trắng', 'Xin hoàn tiền', 'Chờ sang tháng sau'], 'Câu ba giới hạn miễn phí khi đổi sang màu đen.'], lampMessage),
  writing('Điền câu xin gửi thông tin thanh toán nếu muốn được hoàn tiền. Dùng 환불을 원하시면, 결제 내역 và văn phong trang trọng.',
    '환불을 원하시면 결제 내역을 보내 주십시오', 'Thông báo đặt yêu cầu gửi thông tin thanh toán làm điều kiện để chuyển qua bước xác minh.',
    '교환할 수 있는 제품이 없어 환불 절차를 안내드립니다. (㉠) 보내 주신 내역을 확인한 후에 처리하겠습니다.',
    ['환불을 원하시면 결제 내역을 보내 주시기 바랍니다']),
  listen(['지금 바로 기사에게 연락하실 필요는 없습니다. 반품 번호가 문자로 온 뒤에 기사 방문을 예약해 주세요.',
    'Hiện chưa cần gọi ngay cho nhân viên lấy hàng. Sau khi có mã trả hàng qua tin nhắn, hãy đặt lịch nhân viên đến.'],
    ['Khi nào mới cần đặt lịch nhân viên đến?', ['Sau khi mã trả hàng được nhắn tới', 'Trước khi nộp yêu cầu', 'Trong lúc gọi cho bộ phận bán hàng', 'Ngay khi hàng được giao'], 'Mốc cần chờ là lúc nhận mã trả hàng.']),
  choice(['Chọn thông tin đúng về đèn trắng.', ['다음 달에 들어올 예정입니다', '이미 무료로 배송했습니다', '지금 매장에서 바꿀 수 있습니다', '이번 달에 생산이 중단됩니다'], '다음 달 và 예정입니다 cho biết dự kiến hàng về tháng sau.'], lampMessage),
  writing('Viết “Chúng tôi có thể đổi sang màu nâu thay màu xanh”. Dùng 초록색 대신, 갈색으로 và văn phong trang trọng.',
    '초록색 대신 갈색으로 바꿔 드릴 수 있습니다', '대신 đứng sau lựa chọn bị thay. 갈색으로 là màu đổi sang.',
    undefined, ['초록색 대신 갈색으로 교환해 드릴 수 있습니다']),
];

const complaintCall: ListeningScene = [
  '책장을 주문했는데 조립에 필요한 나사가 빠져 있었습니다. 책장 자체는 괜찮으니 전체를 교환할 필요는 없습니다. 빠진 나사만 보내 주실 수 있을까요?',
  'Tôi đặt kệ sách nhưng thiếu ốc cần để lắp. Bản thân cái kệ vẫn tốt nên không cần đổi cả bộ. Cửa hàng gửi giúp riêng ốc bị thiếu được không?',
];
const deliveredLamp = '주문한 전등이 오늘 도착했습니다. 포장을 열어 보니 유리 덮개에 금이 가 있었습니다. 상자에는 찍힌 자국이 없었습니다. 증빙 자료로 상품 사진을 첨부했으니 교환 가능 여부를 알려 주시기 바랍니다. 구매처 확인에 추가 자료가 필요하거나 별도 절차가 있으면 말씀해 주십시오.';
const dailyEleven: readonly Item[] = [
  listen(complaintCall, ['Vấn đề khách nêu là gì?', ['Thiếu ốc để lắp kệ', 'Kệ có vết nứt', 'Kệ sai màu', 'Khách chưa nhận được kệ'], '나사가 빠져 있었습니다 nêu thứ bị thiếu ngay câu đầu.']),
  listen(complaintCall, ['Khách đề nghị gửi gì?', ['Chỉ gửi ốc bị thiếu', 'Một kệ sách mới nguyên bộ', 'Một hộp đóng gói mới', 'Phiếu giảm giá sửa chữa'], '만 giới hạn yêu cầu vào phần ốc bị thiếu.']),
  choice(['Chọn cách mô tả cụ thể “khi mở hộp, tôi thấy một góc bị lõm”.',
    ['상자를 열어 보니 한쪽 모서리가 찌그러져 있었습니다', '상자를 열었지만 제품은 마음에 들었습니다', '상자가 커서 새 상품을 보내고 싶습니다', '상자를 열지 않았는데 제품을 바꿨습니다'], 'Câu đúng nêu việc mở hộp và dấu hiệu quan sát được.']),
  writing('Viết “Chỉ cần gửi giúp dây cáp bị thiếu là được”. Dùng 빠진 케이블만, 보내 주다 và đuôi trang trọng.',
    '빠진 케이블만 보내 주시면 됩니다', '만 giữ phạm vi yêu cầu vào dây cáp bị thiếu.'),
  choice(['Người viết phát hiện dấu hiệu gì?', ['Nắp kính của đèn bị nứt', 'Hộp có vết lõm', 'Đèn thiếu bóng', 'Đèn sai màu đã đặt'], '금이 가 있었습니다 là tình trạng có vết nứt.'], deliveredLamp),
  choice(['Người viết đã gửi gì kèm thư?', ['Ảnh sản phẩm', 'Mã trả hàng đã cấp', 'Hộp gốc', 'Hóa đơn của món khác'], '상품 사진을 첨부했습니다 cho biết người gửi đã kèm ảnh.'], deliveredLamp),
  writing('Điền một câu xin cửa hàng gửi nắp mới. Dùng 새 뚜껑 và 보내 주다, viết trang trọng.',
    '새 뚜껑을 보내 주시면 감사하겠습니다', 'Nồi vẫn dùng được. Yêu cầu chỉ xin nắp mới phù hợp với câu sau nói giữ lại thân nồi.',
    '주문한 냄비를 열어 보니 뚜껑에 금이 가 있었습니다. (㉠) 냄비 본체는 그대로 쓰려고 합니다.',
    ['새 뚜껑을 보내 주십시오', '새 뚜껑을 보내 주시기 바랍니다']),
  choice(['Chọn mục đích chính của email về đèn.', ['교환이 가능한지 문의하려고', '반품 배송비를 미리 보내려고', '상품을 잘 받았다고 알리려고', '상자에 난 자국을 확인하려고'], 'Câu cuối xin xác nhận có đổi được hay không.'], deliveredLamp),
  choice(['Trong “덮개에 금이 가 있는데 사용해도 됩니까?”, người hỏi muốn xác nhận gì?',
    ['Có được dùng khi nắp đang nứt không', 'Cần mua nắp vào ngày nào', 'Cửa hàng đã đổi nắp chưa', 'Vì sao nhân viên giao trễ'], '-아도 되다 trong câu hỏi dùng để xin phép.']),
  writing('Viết “Vui lòng đính kèm ảnh chỗ bị vỡ”. Dùng 파손된 부분의 사진 và 첨부하다 với đuôi trang trọng.',
    '파손된 부분의 사진을 첨부해 주십시오', 'Cụm 파손된 부분 mô tả phần cần chụp để đối chiếu yêu cầu.',
    undefined, ['파손된 부분의 사진을 첨부해 주시기 바랍니다']),
];

const standCall: ListeningScene = [
  '주문하신 흰색 선풍기는 이번 주에 다시 들어오지 않습니다. 회색 선풍기는 내일 보내 드릴 수 있어요. 환불을 원하시면 주문 화면에서 환불을 신청해 주세요. 신청이 확인되면 결제하신 카드로 돈을 돌려드립니다.',
  'Quạt màu trắng anh chị đặt sẽ chưa về lại trong tuần này. Quạt xám có thể gửi ngày mai. Nếu muốn hoàn tiền, vui lòng nộp yêu cầu trên màn hình đơn hàng. Sau khi xác nhận yêu cầu, tiền được hoàn vào thẻ dùng để thanh toán.',
];
const storesNotice = '온라인에서 구입한 상품은 주문 내역에서 교환을 신청할 수 있습니다. 매장에서 산 상품은 구매한 매장에서만 교환합니다. 온라인 주문과 다른 상품이 배송된 경우에는 수거 비용이 없습니다. 고객의 단순 변심으로 수거하는 경우에는 비용이 발생합니다. 신청할 때 개봉 여부를 적고 구매처를 확인할 수 있는 증빙 자료를 준비하십시오. 불량품 신청에는 제품 사진 첨부가 필요합니다.';
const statusNote = '지난 월요일에 반품 신청을 접수했습니다. 제품은 어제 수거했습니다. 다음 처리 절차는 상품 확인입니다. 담당자가 제품에 하자가 있는지 확인한 뒤 환불 여부를 문자로 알려 드릴 예정입니다.';
const deliveryIssue = '지난주 주문한 책이 오늘 도착했습니다. 확인해 보니 제목은 맞지만 주문한 개정판과 다른 판이 왔습니다. (㉠) 필요하시면 받은 책의 표지 사진도 보내 드리겠습니다.';
const pickupProblem: ListeningScene = [
  '반품 신청 내용을 확인했는데 상자 수가 적혀 있지 않습니다. 상자가 몇 개인지 먼저 알려 주세요. 그 내용을 받으면 기사 방문 날짜를 문자로 안내해 드리겠습니다. 내일까지는 물건을 보내지 않으셔도 됩니다.',
  'Chúng tôi đã kiểm tra yêu cầu trả hàng nhưng chưa thấy ghi số thùng. Vui lòng cho biết trước có mấy thùng. Nhận được thông tin đó, chúng tôi sẽ nhắn ngày nhân viên tới lấy. Đến hết ngày mai anh chị chưa cần gửi đồ.',
];
const feeComparison = '가 매장에서는 구매한 제품을 다른 색으로 바로 교환할 수 있습니다. 나 매장에서는 원하는 색이 없으면 무료로 주문해 줍니다. 다만 나 매장의 주문 상품은 다음 주에 받을 수 있습니다. 이번 주 행사에 쓸 제품이라면 지금 재고를 확인하는 것이 좋습니다.';

const checkpoint: readonly Item[] = [
  listen(standCall, ['Phương án nào nhân viên có thể thực hiện vào ngày mai?', ['Gửi quạt màu xám', 'Gửi lại quạt trắng', 'Hẹn nhân viên đến lấy quạt trắng', 'Nhận tiền bằng tiền mặt tại quầy'], 'Câu hai nêu thời điểm có thể gửi quạt màu xám.']),
  listen(standCall, ['Nếu chọn hoàn tiền, khách cần làm gì trước?', ['주문 화면에서 환불을 신청합니다', '다른 카드로 다시 결제합니다', '회색 선풍기를 먼저 받아 봅니다', '이번 주까지 흰색 제품을 기다립니다'], '신청해 주세요 là yêu cầu trước bước xác minh hoàn tiền.']),
  writing('Viết “Chúng tôi sẽ hoàn tiền vào thẻ đã dùng để thanh toán”. Dùng 결제하신 카드로, 환불하다 và văn phong trang trọng.',
    '결제하신 카드로 환불해 드리겠습니다', '카드로 cho biết kênh nhận lại tiền, còn -겠습니다 báo việc sẽ làm.'),
  listen(standCall, ['Điều nào chưa được cam kết trong cuộc gọi?', ['Quạt trắng sẽ về lại trong tuần này', 'Khách có thể xin hoàn tiền trên màn hình đơn', 'Có thể gửi quạt xám vào ngày mai', 'Hoàn tiền về thẻ cũ sau xác minh'], 'Câu đầu nói quạt trắng không về lại trong tuần này.']),
  choice(['Khách mua trực tiếp phải đổi ở đâu?', ['구매한 매장', '모든 매장', '온라인 주문 화면', '택배 회사 사무실'], '매장에서만 giới hạn địa điểm đổi vào đúng cửa hàng đã mua.'], storesNotice),
  choice(['Trường hợp nào được miễn phí đến lấy hàng?', ['Đơn trực tuyến được giao nhầm sản phẩm', 'Khách mua ở quầy và muốn đổi màu', 'Khách có đơn trực tuyến nhưng đổi ý', 'Khách muốn đặt thêm một sản phẩm'], 'Câu ba miễn phí khi giao sai hàng của đơn trực tuyến.'], storesNotice),
  writing('Viết “Nếu đổi ý, khách chịu phí lấy hàng”. Dùng 단순 변심의 경우, 손님이, 수거 비용 và 부담하다 ở đuôi trang trọng.',
    '단순 변심의 경우 손님이 수거 비용을 부담합니다', 'Câu cần gắn đúng lý do đổi ý với người chịu phí.',
    undefined, ['단순 변심의 경우에는 손님이 수거 비용을 부담합니다']),
  choice(['Điều nào phù hợp với hai kênh mua trong thông báo?', ['Hai kênh mua có nơi nộp yêu cầu đổi khác nhau', 'Mua ở đâu cũng nộp yêu cầu tại xưởng', 'Đơn trực tuyến phải đem biên lai đến quầy', 'Khách đổi ý luôn được miễn phí lấy hàng'], 'Hai câu đầu phân ra nơi nộp theo kênh mua.'], storesNotice),
  writing('Điền câu xin kiểm tra đã có kết quả xử lý hay chưa. Dùng 처리 결과, 나왔는지 và văn phong trang trọng.',
    '처리 결과가 나왔는지 확인해 주십시오', 'Phần sau cho biết người viết cần kết quả để quyết định mua sản phẩm thay thế.',
    '일주일 전에 반품을 신청했습니다. 제품이 수거되었다는 문자는 어제 받았습니다. (㉠) 결과에 따라 다른 제품을 주문할지 결정하겠습니다.',
    ['처리 결과가 나왔는지 확인해 주시기 바랍니다', '처리 결과가 나왔는지 확인해 주시면 감사하겠습니다']),
  choice(['Theo tin báo trạng thái, việc mới hoàn tất hôm qua là gì?', ['Đến lấy sản phẩm', 'Tiếp nhận yêu cầu trả hàng', 'Ra quyết định hoàn tiền', 'Báo kết quả qua tin nhắn'], '제품은 어제 수거했습니다 nêu việc đã hoàn thành ngày hôm qua.'], statusNote),
  choice(['Sau khi kiểm tra hàng, nhân viên còn phải làm gì?', ['환불 여부를 알려 줍니다', '반품 신청을 처음부터 받습니다', '제품을 처음으로 수거합니다', '상품을 새로 주문합니다'], '확인한 뒤에 đặt việc báo có hoàn tiền hay không ở sau kiểm tra hàng.'], statusNote),
  writing('Điền câu xin đổi sang đúng phiên bản mới đã đặt. Dùng 주문한 개정판으로 và văn phong trang trọng.',
    '주문한 개정판으로 교환해 주십시오', 'Người mua nhận nhầm phiên bản và cần đúng bản sửa đổi đã đặt.',
    deliveryIssue, ['주문한 개정판으로 교환해 주시면 감사하겠습니다', '주문한 개정판으로 교환해 주시기 바랍니다']),
  listen(pickupProblem, ['Thông tin nào còn thiếu trong yêu cầu trả hàng?', ['Số thùng hàng', 'Tên hãng giao hàng', 'Màu hàng thay thế', 'Mức phí gửi trả'], '상자 수 chỉ số lượng thùng.']),
  listen(pickupProblem, ['Việc báo ngày đến lấy hàng diễn ra sau bước nào?', ['Nhận được số thùng', 'Hoàn tiền cho khách', 'Đã lấy hàng khỏi nhà', 'Khách nhận sản phẩm thay thế'], '그 내용을 받으면 chỉ sau khi nhận lại thông tin vừa xin.']),
  writing('Viết “Tôi sẽ gửi số thùng trước”. Dùng 상자 수, 먼저 và 보내다 với đuôi trang trọng.',
    '상자 수를 먼저 보내겠습니다', '상자 수를 là tân ngữ của 보내다. 먼저 đặt việc gửi thông tin lên trước.'),
  choice(['Nếu cần màu đang hết và chấp nhận chờ tuần sau, nơi nào có thể đặt giúp miễn phí?', ['나 매장', '가 매장', '두 매장 모두', '안내에 나온 어느 매장도 아닙니다'], 'Thông tin của cửa hàng 나 nêu có thể đặt miễn phí và nhận tuần sau.'], feeComparison),
  choice(['Nếu phải dùng trong tuần này, nên xác minh việc gì trước?', ['Màu cần dùng hiện có còn hàng không', 'Tuần sau có miễn phí đặt hàng không', 'Cửa hàng có mở thêm chi nhánh không', 'Có thể trả hàng từ năm ngoái không'], 'Câu cuối khuyên kiểm tra hàng đang có sẵn.'], feeComparison),
  choice(['Câu “필요하시면 받은 책의 표지 사진도 보내 드리겠습니다” có chức năng gì?', ['Đề nghị cung cấp thêm bằng chứng khi cần', 'Xác nhận cửa hàng đã đổi sách', 'Hỏi cửa hàng có bán bìa riêng không', 'Báo rằng ảnh đã được gửi hôm qua'], '필요하시면 đặt việc gửi thêm ảnh vào điều kiện nếu cần.'], deliveryIssue),
  writing('Điền câu xin xác nhận có sửa được hay không. Dùng 수리가 가능한지 và văn phong trang trọng.',
    '수리가 가능한지 확인해 주십시오', 'Câu trước mô tả lỗi. Kết quả xác nhận sẽ quyết định việc người gửi có mang thiết bị đến hay không.',
    '전원이 들어오지만 화면에 아무것도 나오지 않습니다. (㉠) 가능하다면 내일 기기를 가지고 방문하겠습니다.',
    ['수리가 가능한지 확인해 주시면 감사하겠습니다', '수리가 가능한지 확인해 주시기 바랍니다']),
  listen(pickupProblem, ['Theo lời cuối, khách cần lưu ý điều gì?', ['내일까지 물건을 보내지 않아도 됩니다', '오늘 안에 물건을 먼저 보내야 합니다', '문자를 받기 전에 기사에게 전화해야 합니다', '방문 날짜는 이미 결정되었습니다'], '보내지 않으셔도 됩니다 nêu chưa cần gửi đến hết ngày mai.']),
];

const patterns = [
  '-(으)ㄴ/는 경우에는 và N에 한해 để nêu điều kiện và giới hạn.',
  'N을/를 기준으로, N부터 và N 이내에 để đọc mốc và hạn.',
  'V-고 나서 / V-(으)ㄴ 뒤 để nghe thứ tự thủ tục.',
  'N 대신(에) + N(으)로 để nhận diện lựa chọn thay thế.',
  'V-(으)ㄹ 수 있는지 확인해 주십시오 để xin xác nhận.',
  'V-았/었는데 và V-아/어 주시면 감사하겠습니다 để nêu vấn đề và xin xử lý.',
  'N에서만, N의 경우와 관련 조건 để so sánh cách tiếp nhận và phí.',
  'N을/를 알려 주시기 바랍니다 để xin thông tin về trạng thái.',
];

export default buildTopikUnit({
  file: 'languages/ko/src/content/topik3/u3.ts',
  authoredAt: '2026-12-13T00:00:00.000Z',
  stageId: 'ko:stage:topik3', id: unitId, prefix, order: 3, startDay: 9,
  title: 'Mua hàng, đổi trả và dịch vụ', en: 'Shopping, returns and customer service',
  goals: [
    'Đọc thông báo đổi trả để đối chiếu điều kiện, ngoại lệ, hạn và nơi xử lý.',
    'Nghe để phân biệt phương án thay thế, thứ tự thao tác và trạng thái yêu cầu.',
    'Viết lời yêu cầu đổi hàng, báo thiếu hoặc hỏng, và hỏi tiến độ theo mạch email.',
  ],
  specs: lessons,
  assessment: prepareGradeThreeAssessments(9, [dailyNine, dailyTen, dailyEleven, checkpoint]),
  vocabulary: gradeThreeVocabulary(3),
  narrationChunks: splitLecture,
  grammar: lessons.map((lesson, i) => ({
    id: `ko:grammar:${prefix}-${lesson.slug}`, unitId, lessonSlug: `${prefix}-${lesson.slug}`,
    pattern: patterns[i]!, forms: [], gloss: { vi: lesson.goal },
  })),
});
