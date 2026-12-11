import type { DailyWriting, Decision, Scene } from './capstone-kit.ts';
import { translate } from './lesson-kit.ts';

const hear = (source: string, vietnamese: string, questions: readonly Decision[]): Scene => [source, 'audio', questions, vietnamese];
const read = (source: string, questions: readonly Decision[]): Scene => [source, 'reading', questions];

export const inferenceChecks = [
  hear('이 방은 조금 좁은 것 같아요. 책상은 커요. 그래도 방이 조용해서 여기에서 공부할 거예요.', 'Người nói thấy phòng có vẻ hơi chật. Bàn lớn. Phòng yên tĩnh nên người ấy dự định học ở đây.', [
    ['Độ rộng căn phòng được nói như thế nào?','Có vẻ hơi chật','Đã đo là rộng','Đã rộng hơn trước','Người nói đưa ra nhận xét dè dặt.'],
    ['Đồ nào được mô tả là lớn?','Bàn','Cửa','Túi','Câu thứ hai nói về bàn.'],
    ['Vì sao người nói chọn học ở đây?','Phòng yên tĩnh','Bàn nhỏ','Phòng sáng hơn','Lý do được nối với việc học.'],
    ['Điều nào thuộc về tương lai?','Học ở đây','Phòng chật','Bàn lớn','Việc học mới là dự định.'],
    ['Có thể kết luận gì về kích cỡ phòng so với trước?','Chưa có dữ kiện để so','Phòng chắc đã nhỏ hơn','Phòng chắc đã lớn hơn','Không có một mốc trước đó để so.'],
  ]),
  read('교실 기록: 일 층 교실은 밝아요. 이 층 교실은 조금 더운 것 같아요. 지은 씨는 일 층에서 공부해요. 두 교실의 온도는 아직 확인하지 않았어요.', [
    ['Jieun học ở đâu?','일 층 교실','이 층 교실','도서관','Câu thứ ba nêu nơi học.'],
    ['Nguồn khẳng định gì về ánh sáng ở tầng một?','Sáng','Nóng','Chật','Đoạn dùng tính từ nói ánh sáng ở tầng một.'],
    ['Nhiệt độ tầng hai được trình bày như thế nào?','Có vẻ hơi nóng','Đã đo là thấp','Đã mát hơn trước','Cụm suy đoán làm nhận xét còn dè dặt.'],
    ['Điều gì vẫn cần kiểm tra?','Nhiệt độ hai lớp','Tên người học','Tầng Jieun đang học','Câu cuối nói chưa kiểm nhiệt độ.'],
    ['Câu nào tóm tắt đúng cách người viết trình bày?','Một nhận xét về nhiệt độ và một dữ kiện về ánh sáng','Hai lần đo nhiệt độ','Hai kế hoạch học ở tầng khác nhau','Phân biệt trực tiếp và phỏng đoán.'],
  ]),
  hear('수진 씨를 봤어요. 선물을 만드는 것 같아요. 민수 씨는 책을 읽고 있어요. 내일은 두 사람이 같이 공부할 거예요.', 'Đã thấy Sujin và đoán cô ấy đang làm quà. Minsu đang đọc sách. Ngày mai hai người dự định học cùng.', [
    ['Người nói suy đoán về ai?','수진 씨','민수 씨','선생님','Câu về làm quà thuộc Sujin.'],
    ['Điều gì được nói là đang diễn ra rõ ràng?','Minsu đang đọc sách','Sujin đã làm xong quà','Hai người đang học cùng','Mẫu đang thực hiện gắn với việc đọc.'],
    ['Hai người sẽ làm gì ngày mai?','같이 공부해요','같이 책을 사요','같이 선물을 만들어요','Lịch ngày mai là học cùng.'],
    ['Thông tin nào về món quà chưa được xác nhận?','Món quà đã làm xong','Sujin được nhắc đến','Có người phỏng đoán việc làm quà','Suy đoán về hiện tại chưa chứng minh hoàn tất.'],
    ['Chọn trình tự thông tin được nghe.','Thấy Sujin rồi nghe nói đến kế hoạch ngày mai','Kế hoạch ngày mai rồi mới thấy Sujin','Hai người đã học xong rồi mới làm quà','Lời kể bắt đầu ở việc đã thấy.'],
  ]),
  read('민수 씨는 아침에 버스 정류장에 갔어요. 지금 밖에서 버스를 기다리는 것 같아요. 지은 씨는 벌써 학교에 왔어요. 수업은 아직 시작하지 않았어요.', [
    ['Ai đã tới trường?','지은 씨','민수 씨','두 사람','Câu thứ ba xác nhận Jieun đã đến.'],
    ['Minsu đã đến đâu vào buổi sáng?','버스 정류장','학교 교실','친구 집','Câu đầu nêu nơi Minsu đã đến.'],
    ['Việc đợi xe được nói ra sao?','Phỏng đoán đang chờ','Xác nhận xe đã đến','Lịch chờ từ tối mai','Mẫu suy đoán ở thì hiện tại.'],
    ['Thông tin nào được phủ định?','Lớp đã bắt đầu','Jieun đã tới trường','Minsu đã tới điểm chờ','Câu cuối nói lớp chưa bắt đầu.'],
    ['Điều nào chưa thể kết luận?','Minsu đã lên xe','Jieun đã tới trường','Lớp chưa bắt đầu','Chờ xe và lên xe là hai việc khác nhau.'],
  ]),
  hear('책을 읽어요? 아니요, 지금 보고서를 쓰고 있어요. 지은 씨는 옆에서 자료를 보는 것 같아요. 보고서는 오후에 제출할 거예요.', 'Người được hỏi đang viết báo cáo, hình như Jieun đang xem tài liệu ở cạnh. Báo cáo dự định nộp chiều.', [
    ['Người trả lời đang làm gì?','보고서를 써요','책을 읽어요','보고서를 제출했어요','Lời đáp sửa giả thiết đang đọc sách.'],
    ['Việc xem tài liệu được nói với sắc thái nào?','Một suy đoán','Một yêu cầu','Một việc đã xong','Giữ cách dùng cụm suy đoán.'],
    ['Khi nào dự định nộp báo cáo?','오후','아침','저녁','Mốc được nói là buổi chiều.'],
    ['Câu nào diễn đạt đúng ý giữa hai người?','Người được hỏi viết, Jieun có vẻ đang xem tài liệu','Jieun đã nộp, người kia đọc sách','Cả hai chắc chắn đang đọc sách','Lời thoại phân vai và mức chắc chắn khác nhau.'],
    ['Điều nào chưa xảy ra theo thông tin nguồn?','Nộp báo cáo','Đặt câu hỏi','Bắt đầu viết báo cáo','Phần nộp là kế hoạch.'],
  ]),
  read('방에 사람이 있는 것 같아요. 밖에서도 소리가 들려요. 하지만 문은 닫혀 있어요. 민수 씨는 아직 방 안을 확인하지 않았어요.', [
    ['Dấu hiệu nào được nêu?','Có thể nghe âm thanh ở ngoài','Đã nhìn thấy người','Cửa đã mở','Âm thanh được quan sát, nhìn thấy người thì không.'],
    ['Về số người trong phòng có thể kết luận gì?','Chưa xác nhận có bao nhiêu người','Có đúng hai người','Không có người','Nguồn chưa cho số lượng.'],
    ['Cửa được mô tả ra sao?','Đang đóng','Đang mở','Không có cửa','Câu thứ ba cho biết tình trạng cửa.'],
    ['Minsu chưa làm việc gì?','Kiểm tra bên trong phòng','Nghe âm thanh','Đóng cửa phòng','Câu cuối nói chưa kiểm bên trong.'],
    ['Câu nào tóm tắt đúng căn cứ về người trong phòng?','Có dấu hiệu khiến người nói nghĩ trong phòng có người','Đã kiểm tra và biết chính xác ai ở trong','Đã xác nhận phòng trống','Giữ sự dè dặt của lời đoán.'],
  ]),
  hear('이 모자가 비싼 것 같아요. 가격표는 아직 보지 않았어요. 옆에 있는 모자는 만 원이에요. 먼저 가격을 확인할게요.', 'Chiếc mũ này có vẻ đắt. Người nói chưa xem giá của nó. Mũ bên cạnh giá mười nghìn won. Người ấy sẽ kiểm giá trước.', [
    ['Giá nào đã được nêu?','Giá mũ bên cạnh','Giá chiếc mũ đang đoán','Giá của cả hai','Mười nghìn thuộc chiếc bên cạnh.'],
    ['Người nói đã xem giá chiếc đang nhận xét chưa?','Chưa','Rồi','Đã trả tiền','Câu thứ hai nói chưa xem.'],
    ['Sẽ làm gì trước?','Xác nhận giá','Đổi mũ','Mua hai chiếc','Người nói nhận việc kiểm tra giá.'],
    ['Từ nhận xét hiện tại, điều nào chưa suy ra được?','Giá cụ thể chiếc mũ này','Loại đồ được nói tới','Người nói sẽ kiểm giá','Cảm giác đắt không cho con số.'],
    ['Mức nào đúng về chiếc được nhận xét?','Có vẻ đắt','Đã xác nhận đắt hơn chiếc kia','Đã giảm giá','Giữ cách nói suy đoán.'],
  ]),
  read('토요일 아침에는 공원이 조용했어요. 오후에는 밖이 시끄러워요. 사람이 많은 것 같아요. 공원 안은 아직 가 보지 않았어요.', [
    ['Thông tin về buổi sáng là gì?','Công viên yên tĩnh','Công viên đông hơn','Công viên nghỉ','Câu đầu nói trạng thái vào buổi sáng.'],
    ['Chiều đó, người viết nghe thấy thay đổi nào ở ngoài?','Có tiếng ồn ở ngoài','Ngoài trời lạnh dần','Xung quanh vắng vẻ','Nguồn xác nhận tiếng ồn.'],
    ['Câu nào giữ chính xác mức độ về số người?','Có vẻ có nhiều người ở công viên','Đã đếm nên biết số người tăng','Chắc chắn không ai đến','Nhận xét về người được diễn đạt dưới dạng suy đoán.'],
    ['Người viết đã đi vào trong chưa?','Chưa thử vào','Đã vào chiều nay','Đã vào cả sáng và chiều','Câu cuối nói vẫn chưa vào.'],
    ['Chi tiết nào dùng để đối chiếu trước và sau?','Âm thanh ở hai thời điểm','Giá vé','Số ghế đã đếm','Có hai mô tả về âm thanh.'],
  ]),
  read('공부 계획: 월요일에 민수 씨는 수업 전에 자료를 읽었어요. 지금은 집에서 복습하는 것 같아요. 화요일에는 도서관에서 친구와 공부할 거예요. 자료는 이미 집에 있어요.', [
    ['Việc nào được kể rõ là đã làm?','Đọc tài liệu trước lớp','Đã học cùng bạn thứ ba','Đã tới thư viện thứ ba','Mốc thứ hai gắn với quá khứ đã đọc.'],
    ['Điều gì chỉ là suy đoán lúc này?','Đang ôn ở nhà','Tài liệu đã ở nhà','Đã đọc trước lớp','Câu giữa nêu phỏng đoán về việc ôn.'],
    ['Thứ ba định học với ai?','친구','선생님','가족','Câu kế hoạch nêu bạn bè.'],
    ['Địa điểm nào thuộc kế hoạch thứ ba?','도서관','집','학교','Thư viện thuộc kế hoạch, nhà thuộc hiện tại.'],
    ['Lựa chọn nào tăng mức độ chắc chắn vô căn cứ?','Xác nhận Minsu đang ôn ở nhà','Nêu tài liệu đã ở nhà','Nêu thứ ba định học với bạn','Nguồn chỉ đoán việc đang ôn.'],
  ]),
  read('가방 두 개를 봤어요. 첫 번째 가방은 가벼워요. 두 번째 가방은 튼튼한 것 같아요. 가격은 두 개 다 확인하지 않았어요. 내일 다시 볼 거예요.', [
    ['Thuộc tính được khẳng định của túi đầu là gì?','Nhẹ','Chắc','Đắt','Câu thứ hai nói trọng lượng.'],
    ['Túi thứ hai được nhận xét thế nào?','Có vẻ chắc','Chắc chắn nhẹ hơn','Giá thấp hơn','Mẫu suy đoán dùng cho độ chắc.'],
    ['Chưa xác định thông tin nào của cả hai?','Giá','Số túi','Đồ vật là túi','Nguồn nói chưa xem giá.'],
    ['Kế hoạch ngày mai là gì?','다시 봐요','두 개 다 사요','가격을 정해요','Người viết dự định xem lại.'],
    ['Câu nào đi quá dữ kiện?','Túi thứ hai đã được thử độ bền','Đã xem hai chiếc túi','Chưa biết giá','Không có dữ kiện đã thử độ bền.'],
  ]),
] satisfies readonly Scene[];

type TransferFacts = readonly [
  source: string, channel: 'audio' | 'reading', translation: string,
  purpose: Decision, detail: Decision, change: Decision, next: Decision, evidence: Decision,
];

function transferScene([source, channel, translation, ...questions]: TransferFacts): Scene {
  return [source, channel, questions, translation];
}

export const transferChecks: readonly Scene[] = ([
  ['수영장 안내입니다. 토요일도 수영장은 엽니다. 오전에는 수업이 있어서 오후부터 이용할 수 있습니다. 모자는 꼭 가져오세요.', 'reading', '',
    ['Thông báo này giúp người đọc làm gì?', 'Lên kế hoạch đi bơi thứ Bảy', 'Đăng ký lớp buổi sáng', 'Mua đồ bơi tại quầy', 'Thông báo nêu giờ khách có thể sử dụng hồ và món cần mang.'],
    ['Khách có thể vào hồ khi nào?', 'Chiều thứ Bảy', 'Sáng thứ Bảy', 'Chỉ từ Chủ nhật', 'Hồ dành buổi sáng cho lớp học.'],
    ['Vì sao buổi sáng khách chưa vào được?', 'Có lớp học', 'Hồ đóng cả ngày', 'Quầy bán vé chưa mở', 'Lớp học chiếm khung giờ buổi sáng.'],
    ['Người đi bơi cần chuẩn bị gì?', 'Mũ', 'Đơn đăng ký', 'Vé đã mua trước', 'Câu cuối yêu cầu mang mũ.'],
    ['Nhận xét nào có căn cứ?', 'Hồ vẫn mở thứ Bảy', 'Hồ nghỉ thứ Bảy', 'Khách chỉ đi bơi buổi sáng', 'Việc có lớp buổi sáng giới hạn giờ sử dụng của khách.']],
  ['이번 주 한국어 모임은 카페에서 하지 않아요. 카페가 쉬어서 학교 앞 식당에서 만나요. 금요일 저녁 일곱 시는 그대로예요.', 'audio', 'Buổi gặp tiếng Hàn tuần này ở quán ăn trước trường vì quán cà phê nghỉ. Vẫn hẹn bảy giờ tối thứ Sáu.',
    ['Người nói báo chuyện gì?', 'Đổi nơi họp nhóm', 'Đổi giờ họp nhóm', 'Hủy buổi gặp tuần này', 'Địa điểm thay đổi, giờ giữ nguyên.'],
    ['Nhóm gặp ở đâu?', 'Nhà hàng trước trường', 'Quán cà phê trước trường', 'Phòng học trong trường', 'Nguồn nêu nhà hàng trước trường.'],
    ['Vì sao đổi địa điểm?', 'Quán cà phê nghỉ', 'Trường có lớp tối', 'Nhà hàng mở muộn', 'Quán cà phê nghỉ là lý do được nói rõ.'],
    ['Người đến cần giữ mốc nào?', 'Tối thứ Sáu lúc bảy giờ', 'Tối thứ Bảy lúc bảy giờ', 'Sáng thứ Sáu lúc bảy giờ', 'Lịch giờ không thay đổi.'],
    ['Điều nào chưa được nêu?', 'Nhóm sẽ ăn món gì', 'Nhóm gặp ngày nào', 'Vì sao không gặp ở quán cà phê', 'Nguồn cho biết nơi gặp, không nói món ăn.']],
  ['새 책상은 다음 주 월요일에 도착합니다. 받은 후에 상자를 열고 책상에 문제가 없는지 확인하세요. 문제가 있으면 사진을 보내 주세요.', 'reading', '',
    ['Tin nhắn chủ yếu hướng dẫn gì?', 'Cách kiểm tra bàn khi nhận', 'Cách lắp bàn trước khi gửi', 'Cách mua thêm một chiếc bàn', 'Nội dung nói việc cần làm sau khi giao bàn.'],
    ['Ngày dự kiến giao là ngày nào?', 'Thứ Hai tuần sau', 'Thứ Hai tuần này', 'Thứ Sáu tuần sau', 'Câu đầu có 다음 주 월요일.'],
    ['Làm gì sau khi nhận và mở hộp?', 'Kiểm tra bàn', 'Bỏ hộp ngay', 'Chụp hộp trước khi mở', 'Nguồn yêu cầu kiểm tra bàn sau mở hộp.'],
    ['Khi bàn có vấn đề, cần làm gì?', 'Gửi ảnh', 'Mang bàn tới cửa hàng', 'Mua bàn khác', 'Gửi ảnh là việc được yêu cầu khi có vấn đề.'],
    ['Thông tin nào cần hỏi thêm nếu bàn có vấn đề?', 'Gửi ảnh đến đâu', 'Cần gửi thứ gì', 'Bàn dự kiến tới khi nào', 'Nguồn yêu cầu gửi ảnh nhưng chưa nêu địa chỉ nhận.']],
  ['오늘 오후에 비가 올 것 같아요. 그래서 공원에서 자전거를 타지 않고 집에서 영화를 보려고 해요. 자전거는 내일 날씨를 보고 탈 거예요.', 'audio', 'Có vẻ chiều nay có mưa. Tôi định xem phim ở nhà thay vì đạp xe ở công viên. Ngày mai tôi sẽ xem thời tiết rồi tính đi xe.',
    ['Người nói định làm gì chiều nay?', 'Xem phim ở nhà', 'Đạp xe ở công viên', 'Ra rạp xem phim', 'Kế hoạch mới là xem phim tại nhà.'],
    ['Điều gì dẫn đến kế hoạch mới?', 'Có vẻ trời sẽ mưa', 'Xe đạp bị hỏng', 'Công viên đóng cửa', 'Dự đoán mưa đứng trước lời giải thích vì thế.'],
    ['Điều nào chỉ là dự đoán?', 'Chiều nay có mưa', 'Kế hoạch xem phim tại nhà', 'Sẽ xem thời tiết ngày mai', '것 같아요 biểu thị dự đoán.'],
    ['Khi nào cân nhắc đạp xe?', 'Sau khi xem thời tiết ngày mai', 'Ngay trước giờ chiếu chiều nay', 'Khi công viên mở sáng nay', 'Câu cuối nói xem thời tiết ngày mai trước.'],
    ['Nhận xét nào giữ đúng ý?', 'Chưa chắc ngày mai đi xe', 'Ngày mai chắc chắn mưa', 'Người nói đã đạp xe hôm nay', 'Việc đạp xe còn tùy thời tiết.']],
  ['우리 가게는 옷을 바꾸어 드립니다. 옷을 산 후 일주일 안에 가져오세요. 세일 옷은 바꿀 수 없습니다.', 'reading', '',
    ['Thông báo nói về việc gì?', 'Đổi quần áo đã mua', 'Mua quần áo giảm giá', 'Đặt trước quần áo', 'Hai câu đầu nêu việc đổi và thời hạn.'],
    ['Giới hạn thời gian đổi là gì?', 'Trong một tuần từ khi mua', 'Đúng ngày mua', 'Sau một tuần từ khi mua', '일주일 안에 nối với mốc mua món đồ.'],
    ['Món nào nằm ngoài quy định đổi chung?', 'Quần áo giảm giá', 'Tất cả quần áo mới', 'Quần áo mua tuần này', 'Câu cuối ghi ngoại lệ với hàng giảm giá.'],
    ['Ai có thể tới hỏi đổi theo thông báo?', 'Người mua áo thường hai ngày trước', 'Người mua áo giảm giá hôm qua', 'Người mua áo thường cách đây một tháng', 'Áo thường và mới mua hai ngày đáp ứng hai điều kiện được nêu.'],
    ['Điều gì chưa được giải thích?', 'Có cần đem theo hóa đơn không', 'Áo giảm giá có được đổi không', 'Thời hạn đổi là bao lâu', 'Không có câu nào nhắc hóa đơn.']],
  ['주문하신 케이크가 준비됐습니다. 요금은 이미 내셨습니다. 오늘은 가게가 다섯 시에 문을 닫으니 그 전에 받으러 오세요.', 'audio', 'Bánh đã đặt đã sẵn. Quý khách đã trả tiền. Hôm nay cửa hàng đóng lúc năm giờ, hãy đến lấy trước giờ đó.',
    ['Người nói gọi để làm gì?', 'Báo bánh sẵn sàng để lấy', 'Nhắc đặt bánh mới', 'Báo không bán được bánh', 'Đơn có sẵn và người nhận được yêu cầu tới lấy.'],
    ['Trạng thái thanh toán ra sao?', 'Đã trả tiền', 'Chưa trả tiền', 'Mới trả một phần', '이미 내셨습니다 báo việc đã hoàn thành.'],
    ['Mốc nào là giờ đóng cửa?', 'Năm giờ', 'Bốn giờ', 'Sáu giờ', 'Nguồn nêu 다섯 시.'],
    ['Theo lời nhắn, giờ tới nào phù hợp?', 'Bốn giờ cùng ngày', 'Sáu giờ cùng ngày', 'Năm giờ rưỡi cùng ngày', 'Bốn giờ trước giờ đóng cửa.'],
    ['Người nhận chưa được cho biết điều gì?', 'Giá của chiếc bánh', 'Bánh đã xong chưa', 'Hôm nay mấy giờ đóng cửa', 'Lời nhắn nhắc đã thanh toán nhưng không nêu giá.']],
  ['지하철 안내입니다. 오늘 밤에는 이 역에서 공항에 가는 지하철이 일찍 끝납니다. 밤 열 시 이후에는 역 앞에서 버스를 타세요.', 'audio', 'Tối nay tàu từ ga này đến sân bay kết thúc sớm. Sau mười giờ đêm hãy đi xe buýt trước ga.',
    ['Mục đích chính là gì?', 'Báo phương án đi sân bay vào tối muộn', 'Báo giờ sân bay đóng cửa', 'Chỉ cách mua vé tàu', 'Thông báo đưa phương án thay thế cho giờ tàu kết thúc sớm.'],
    ['Phương tiện nào kết thúc sớm?', 'Tàu điện tới sân bay', 'Xe buýt tới sân bay', 'Tất cả xe buýt trước ga', 'Thông báo nói riêng về tàu từ ga này tới sân bay.'],
    ['Tính từ mốc nào cần đi xe buýt?', 'Sau mười giờ đêm', 'Trước mười giờ sáng', 'Sau chín giờ đêm', '밤 열 시 이후에는 nêu giới hạn giờ.'],
    ['Chờ xe buýt ở đâu?', 'Trước ga', 'Bên trong sân bay', 'Trên sân ga', 'Nguồn nêu 역 앞.'],
    ['Nhận xét nào đúng phạm vi?', 'Lời nhắc áp dụng tối nay', 'Lịch mới áp dụng mỗi tối', 'Cả ngày không có tàu tới sân bay', '오늘 밤 giới hạn thời điểm.']],
  ['사진 교실 신청은 금요일까지 받습니다. 수업은 일요일 오전에 있습니다. 카메라가 없는 분도 신청할 수 있습니다. 교실에서 카메라를 빌려 드립니다.', 'reading', '',
    ['Thông báo chủ yếu nói gì?', 'Cách tham gia lớp chụp ảnh', 'Mua máy ảnh được giảm giá', 'Đổi ngày sang thứ Sáu', 'Thông báo có hạn đăng ký, lịch lớp và hỗ trợ máy ảnh.'],
    ['Khi nào có lớp?', 'Sáng Chủ nhật', 'Sáng thứ Sáu', 'Chiều Chủ nhật', 'Giờ học được nêu ở câu thứ hai.'],
    ['Người không có máy ảnh thì sao?', 'Vẫn đăng ký được', 'Phải mua máy trước', 'Chỉ có thể đứng xem', 'Câu ba cho phép đăng ký.'],
    ['Người muốn học cần làm gì trước thời hạn?', 'Đăng ký chậm nhất thứ Sáu', 'Đến lớp sáng thứ Sáu', 'Mượn máy trước Chủ nhật tại nhà', 'Thứ Sáu là hạn nhận đăng ký.'],
    ['Nguồn xác nhận hỗ trợ nào?', 'Cho mượn máy tại lớp', 'Tặng máy cho người học', 'Cho mượn sách về nhà', '빌려 드립니다 là cho mượn.']],
  ['수진 씨는 보통 점심에 회사에서 먹습니다. 오늘 점심에는 회사 식당이 쉬어서 동료와 밖에서 먹었습니다. 내일은 다시 회사에서 먹을 겁니다.', 'reading', '',
    ['Đoạn chủ yếu kể gì?', 'Bữa trưa hôm nay khác thường ngày', 'Sujin đổi nơi làm việc', 'Đồng nghiệp mời ăn tối ngày mai', 'Đoạn đối chiếu lệ thường với hôm nay và ngày mai.'],
    ['Hôm nay Sujin ăn với ai?', 'Đồng nghiệp', 'Gia đình', 'Một mình', '동료와 nêu người ăn cùng.'],
    ['Vì sao hôm nay ăn bên ngoài?', 'Nhà ăn công ty nghỉ', 'Sujin nghỉ làm', 'Công ty ở quá xa', 'Câu giữa nói lý do nhà ăn nghỉ.'],
    ['Ngày mai Sujin dự định làm gì?', 'Ăn lại tại công ty', 'Ăn với đồng nghiệp ở ngoài', 'Mang cơm đến nhà bạn', '다시 đánh dấu trở lại lệ thường.'],
    ['Câu nào giữ đúng thời điểm?', 'Hôm nay đã ăn ngoài, mai dự định ăn ở công ty', 'Hôm qua ăn ngoài, hôm nay ở công ty', 'Hôm nay và mai đều ăn ngoài', 'Câu giữa là việc đã làm, câu cuối là kế hoạch.']],
  ['공연은 오후 두 시에 시작합니다. 공연장에는 한 시 반부터 들어갈 수 있습니다. 공연을 시작하면 바로 들어갈 수 없습니다. 늦은 분은 밖에서 잠깐 기다려 주세요.', 'reading', '',
    ['Thông báo hướng dẫn việc gì?', 'Vào nơi biểu diễn đúng giờ', 'Mua vé cho suất buổi sáng', 'Đổi vé để xem lần tới', 'Các câu đều xoay quanh giờ vào và việc đến trễ.'],
    ['Có thể vào từ lúc mấy giờ?', 'Một giờ rưỡi chiều', 'Hai giờ chiều', 'Một giờ chiều', '한 시 반부터 chỉ lúc bắt đầu được vào.'],
    ['Hai giờ chiều là mốc của việc gì?', 'Buổi biểu diễn bắt đầu', 'Mở cửa vào lần đầu', 'Ngừng bán vé', 'Câu đầu mô tả giờ diễn.'],
    ['Người đến trễ được yêu cầu làm gì?', 'Chờ một lát bên ngoài', 'Đi vào ngay', 'Mua vé khác', 'Câu cuối yêu cầu chờ.'],
    ['Nếu tới lúc một giờ bốn mươi lăm thì sao?', 'Có thể vào trước giờ diễn', 'Phải đợi tới khi diễn xong', 'Đã trễ giờ bắt đầu', 'Giờ đó sau mốc vào và trước mốc bắt đầu.']],
] satisfies readonly TransferFacts[]).map(transferScene);

export const mixedChecks: readonly Scene[] = [
  hear('오늘 저녁에 탁구를 칠까요? 오늘은 가족이 와서 어려워요. 내일 저녁에는 괜찮아요. 그럼 내일 일곱 시에 체육관에서 만나요.', 'Rủ chơi bóng bàn tối nay. Người kia bận đón gia đình, rảnh tối mai. Hai người chốt bảy giờ tối mai tại nhà thể thao.', [
    ['Lời đầu thực hiện việc gì?', 'Rủ chơi bóng bàn', 'Hỏi giá thuê sân', 'Báo đã thi đấu xong', 'Câu đầu đề nghị cùng chơi.'],
    ['Vì sao không chọn hôm nay?', 'Người kia có gia đình tới', 'Nhà tập đóng cửa', 'Họ chưa có vợt', 'Câu đáp nêu gia đình tới.'],
    ['Hai người chốt ngày nào?', 'Ngày mai', 'Hôm nay', 'Ngày kia', 'Họ đi theo phương án mới ở câu cuối.'],
    ['Nơi nào được chốt?', 'Nhà thể thao', 'Nhà người nói', 'Ga tàu', '체육관 nêu nơi gặp.'],
    ['Tóm tắt nào giữ lịch cuối?', 'Chơi bóng bàn lúc bảy giờ tối mai', 'Chơi bóng bàn lúc bảy giờ tối nay', 'Không còn dự định chơi bóng bàn', 'Giữ cả ngày và giờ trong lời chốt.'],
  ]),
  read('빨간 티셔츠는 만 원입니다. 파란 티셔츠는 만 이천 원입니다. 흰 티셔츠는 다 팔렸습니다. 민아 씨는 파란색을 좋아하지만 만 원만 있습니다.', [
    ['Món nào đã bán hết?', 'Áo trắng', 'Áo đỏ', 'Áo xanh', 'Câu thứ ba nói đã bán hết.'],
    ['Màu nào Mina thích?', 'Xanh', 'Đỏ', 'Trắng', 'Câu cuối nêu sở thích.'],
    ['Áo xanh giá bao nhiêu?', 'Mười hai nghìn won', 'Mười nghìn won', 'Hai nghìn won', 'Giá ở câu thứ hai.'],
    ['Với số tiền hiện có, Mina có thể mua mẫu nào trong số áo còn hàng?', 'Áo đỏ', 'Áo xanh', 'Cả áo xanh lẫn áo đỏ', 'Áo đỏ còn hàng và giá bằng số tiền có.'],
    ['Nguồn xác nhận việc nào?', 'Mina có mười nghìn won', 'Mina đã mua áo đỏ', 'Mina sẽ lấy thêm tiền', 'Chưa có quyết định mua trong đoạn.'],
  ]),
  hear('새 컴퓨터가 오후에 도착합니다. 먼저 상자를 열어서 컴퓨터를 꺼내세요. 책상 위에 올려 놓은 후에 선을 연결하세요. 혼자 하기 어려우면 저한테 전화하세요.', 'Máy tính mới tới buổi chiều. Mở hộp lấy máy, đặt lên bàn rồi nối dây. Nếu khó làm một mình, hãy gọi cho tôi.', [
    ['Người nói đưa hướng dẫn về việc gì?', 'Chuẩn bị máy tính mới sau khi nhận', 'Trả lại máy tính cho người gửi', 'Mua thêm một bàn mới', 'Câu nói đi từ nhận máy đến kết nối.'],
    ['Máy đến vào buổi nào?', 'Buổi chiều', 'Buổi sáng', 'Buổi tối', '오후 là buổi chiều.'],
    ['Bước đầu tiên sau khi nhận là gì?', 'Mở hộp và lấy máy', 'Gọi điện cho cửa hàng', 'Nối dây trước', '먼저 đánh dấu bước mở hộp và lấy máy.'],
    ['Khi nào nối dây?', 'Sau khi đặt máy lên bàn', 'Trước khi lấy máy ra', 'Sau khi gọi điện', '후에 đặt việc nối dây sau khi đặt máy.'],
    ['Trường hợp nào cần gọi người nói?', 'Khi thấy khó làm một mình', 'Ngay khi mở hộp', 'Khi đã hoàn thành mọi bước', 'Điều kiện gọi là không dễ tự làm.'],
  ]),
  read('우리 운동 모임은 토요일 오전 공원에서 만납니다. 이번 주에는 비가 오면 학교 체육관에서 만납니다. 시간은 아홉 시로 같습니다. 운동화를 가지고 오세요.', [
    ['Thông báo chủ yếu để làm gì?', 'Hướng dẫn dự buổi tập khi thời tiết thay đổi', 'Báo đổi giờ tập sang buổi chiều', 'Thông báo ngừng tập từ tuần này', 'Giờ cố định, địa điểm có điều kiện và có lời nhắc chuẩn bị.'],
    ['Ngày tập là ngày nào?', 'Thứ Bảy', 'Thứ Sáu', 'Chủ nhật', '토요일 chỉ ngày tập.'],
    ['Nếu mưa, nhóm gặp ở đâu?', 'Nhà thể thao của trường', 'Ở công viên như bình thường', 'Ở nhà một thành viên', 'Điều kiện 비가 오면 đi với địa điểm mới.'],
    ['Mốc nào không đổi?', 'Chín giờ sáng', 'Bảy giờ sáng', 'Chín giờ tối', 'Đoạn nêu buổi sáng và giữ giờ chín.'],
    ['Cần mang gì?', 'Giày thể thao', 'Vé xe buýt', 'Quần áo đi mưa', '운동화를 가지고 오세요 là lời nhắc mang giày.'],
  ]),
  hear('어제 가방을 버스에 두고 내렸어요. 오늘 아침에 회사에 전화했는데 갈색 가방은 아직 없다고 해요. 오후에 다시 확인해 볼게요.', 'Hôm qua tôi quên túi trên xe buýt. Sáng nay gọi công ty xe, họ nói chưa có túi nâu. Tôi sẽ kiểm tra lại vào chiều.', [
    ['Người nói kể về việc gì?', 'Tìm chiếc túi để quên', 'Đặt mua một chiếc túi', 'Đổi tuyến xe buýt', 'Chiếc túi bị để lại trên xe và người nói đang tìm.'],
    ['Túi có màu gì?', 'Nâu', 'Đen', 'Xanh', '갈색 chỉ màu nâu.'],
    ['Người nói đã làm gì sáng nay?', 'Gọi cho công ty', 'Mua túi mới', 'Đến tận quầy tìm đồ', '전화했는데 đánh dấu cuộc gọi đã xảy ra.'],
    ['Việc nào còn là kế hoạch?', 'Kiểm tra lại buổi chiều', 'Xuống khỏi xe buýt', 'Gọi điện buổi sáng', 'Câu cuối là ý định thực hiện sau.'],
    ['Chiếc túi đã được tìm thấy chưa?', 'Chưa có xác nhận tìm thấy', 'Đã nhận lại sáng nay', 'Chắc chắn đang ở công ty', 'Lời đáp mới cho biết chưa thấy túi màu nâu.'],
  ]),
  read('도서관에서 이번 달에 책을 많이 읽은 사람에게 선물을 줍니다. 공책이나 연필 중에서 하나를 고를 수 있습니다. 선물은 이 층에서 금요일까지 받을 수 있습니다.', [
    ['Đoạn thông báo về việc gì?', 'Nhận quà của thư viện', 'Trả sách từ tháng trước', 'Mua sách trên tầng hai', 'Nguồn nói người nhận, quà và cách lấy.'],
    ['Ai được nhận quà theo thông báo?', 'Người đọc nhiều sách tháng này', 'Bất kỳ ai đến tầng hai', 'Người mua sách tháng trước', 'Câu đầu quy định đối tượng.'],
    ['Được chọn quà như thế nào?', 'Chọn một trong vở và bút chì', 'Lấy cả vở lẫn bút chì', 'Chỉ có thể lấy sách', '중에서 하나 giới hạn lấy một món.'],
    ['Nơi nào nhận quà?', 'Tầng hai', 'Tầng ba', 'Ngoài thư viện', '이 층 chỉ tầng hai.'],
    ['Hạn nhận quà là khi nào?', 'Chậm nhất thứ Sáu', 'Cả ngày thứ Bảy', 'Bắt đầu thứ Sáu', '금요일까지 đặt hạn cuối vào thứ Sáu.'],
  ]),
];

const write = (meaning: string, korean: string, explanation: string) => [translate(meaning), korean, explanation] as const;

export const inferenceWriting = [
  [
    write('Quán cà phê có vẻ hơi nhỏ. Dùng quán cà phê làm chủ ngữ.', '카페가 조금 작은 것 같아요', '작다 có thân kết thúc bằng phụ âm, thêm đuôi định ngữ rồi dùng mẫu phỏng đoán.'),
    write('Đường này có vẻ dài. Dùng đường này làm chủ ngữ.', '이 길이 긴 것 같아요', 'Với 길다 bỏ phụ âm cuối trước đuôi định ngữ.'),
    write('Ngoài trời có vẻ nóng. Dùng bên ngoài làm chủ ngữ.', '밖이 더운 것 같아요', '더운 là dạng định ngữ của 덥다.'),
  ],
  [
    write('Minji hình như đang xem phim. Dùng Minji làm chủ đề.', '민지 씨는 영화를 보는 것 같아요', 'Động từ hiện tại dùng đuôi 는.'),
    write('Em tôi hình như đang viết thư. Dùng em làm chủ ngữ.', '동생이 편지를 쓰는 것 같아요', 'Giữ mẫu 쓰는 것 같아요 vì đây là suy đoán về việc đang viết.'),
    write('Cô giáo hình như đang làm bánh. Dùng giáo viên làm chủ đề.', '선생님은 빵을 만드는 것 같아요', '만들다 bỏ ㄹ khi kết hợp với 는.'),
  ],
  [
    write('Có vẻ thư viện có nhiều người. Viết ở thư viện, rồi người làm chủ ngữ.', '도서관에 사람이 많은 것 같아요', '많은 mô tả số người theo suy đoán.'),
    write('Hình như không có nước trong hộp. Viết trong hộp, rồi nước làm chủ ngữ.', '상자 안에 물이 없는 것 같아요', '없다 dùng dạng 없는 trong cụm này.'),
    write('Tôi vẫn chưa kiểm tra chỗ ngồi. Bỏ chủ ngữ, dùng 자리.', '아직 자리를 확인하지 않았어요', '아직 và phủ định diễn đạt việc chưa làm.'),
  ],
] satisfies readonly DailyWriting[];

export const transferWriting = [
  [
    write('Trong lớp không được chụp ảnh. Bỏ chủ ngữ.', '교실에서 사진을 찍으면 안 돼요', 'Đặt nơi thực hiện với 에서 rồi dùng mẫu cấm.'),
    write('Chớ đóng cửa sổ vào buổi sáng. Dùng buổi sáng làm chủ đề.', '아침에는 창문을 닫지 마세요', 'Đuôi 지 마세요 diễn đạt lời nhắc đừng làm.'),
    write('Hôm nay chỉ tiếp nhận ở tầng ba. Dùng 층 và 받아요, bỏ chủ ngữ.', '오늘은 삼 층에서만 받아요', '에서만 giới hạn địa điểm tiếp nhận.'),
  ],
  [
    write('Ăn trưa xong thì đọc thư. Bỏ chủ ngữ, dùng mẫu 고 나서.', '점심을 먹고 나서 편지를 읽어요', 'Việc đọc thư thực hiện sau khi ăn.'),
    write('Vé rẻ nhưng chỗ ngồi hơi chật. Dùng vé và chỗ ngồi làm chủ ngữ.', '표가 싸지만 자리가 조금 좁아요', '지만 nối hai đặc điểm tương phản.'),
    write('Trước khi đi du lịch, tôi kiểm tra thời gian. Bỏ chủ ngữ, dùng 기 전에.', '여행하기 전에 시간을 확인해요', 'Kiểm tra thời gian xảy ra trước chuyến đi.'),
  ],
  [
    write('Chỉ đổi ngày, số điện thoại chưa đổi. Nối hai vế bằng 고.', '날짜만 바뀌고 전화번호는 바뀌지 않았어요', '만 giới hạn mục đã thay đổi.'),
    write('Hôm qua tôi đã nhận được tin nhắn. Bỏ chủ ngữ, dùng 메시지.', '어제 메시지를 받았어요', 'Đuôi quá khứ cho biết việc nhận đã hoàn thành.'),
    write('Nếu bận vào buổi trưa thì hãy đến vào buổi tối. Bỏ chủ ngữ, dùng 저녁.', '점심에 바쁘면 저녁에 오세요', 'Dạng 면 chỉ điều kiện cho thời điểm đến.'),
  ],
] satisfies readonly DailyWriting[];

export const mixedWriting = [
  [
    write('Để tôi gọi điện trước nhé. Viết tôi là người nhận làm, dùng 먼저.', '제가 먼저 전화할게요', 'Đuôi ㄹ게요 thể hiện lời nhận làm.'),
    write('Tôi có thể đợi sau tòa nhà. Bỏ chủ ngữ, dùng 기다리다.', '건물 뒤에서 기다릴 수 있어요', '에서 đánh dấu vị trí đợi.'),
    write('Buổi sáng không phải tám giờ mà là chín giờ. Dùng 아니라.', '오전 여덟 시가 아니라 아홉 시예요', '아니라 phủ định giờ cũ trước khi nói giờ mới.'),
  ],
  [
    write('Tôi chỉ xem thông báo, vẫn chưa gọi điện. Bỏ chủ ngữ, dùng 공지문 và nối hai vế bằng 고.', '공지문만 보고 아직 전화하지 않았어요', 'Ý cần giữ là đã xem thông báo, chưa gọi điện.'),
    write('Sau khi mua vé hãy đợi ở lối vào. Bỏ chủ ngữ, dùng 고 나서.', '표를 사고 나서 입구에서 기다리세요', 'Cụm chỉ thứ tự đặt việc chờ sau khi mua vé.'),
    write('Cái túi hình như hơi nặng. Dùng 가방 làm chủ ngữ.', '가방이 조금 무거운 것 같아요', '무거운 là dạng định ngữ của 무겁다.'),
  ],
  [
    write('Tôi đã để ví trên bàn. Bỏ chủ ngữ, dùng 지갑 và 책상 위.', '지갑을 책상 위에 두었어요', '에 chỉ vị trí đặt đồ; 두었어요 diễn tả việc đã làm.'),
    write('Hôm nay chỉ nghỉ vào buổi sáng. Bỏ chủ ngữ.', '오늘은 오전에만 쉬어요', '에만 giới hạn buổi được nghỉ.'),
    write('Chưa xác nhận giá mới. Bỏ chủ ngữ, dùng 새 가격.', '아직 새 가격을 확인하지 않았어요', 'Phủ định ở quá khứ cho biết chưa thực hiện kiểm tra.'),
  ],
] satisfies readonly DailyWriting[];
