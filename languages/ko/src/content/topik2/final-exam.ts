import type { ExamSettings, Question } from '@solo/content-schema';
import { questionKit, vi } from '../topik1/kit.ts';
import { levelTwoVocabulary } from './lesson-kit.ts';

type Item = readonly [prompt: string, correct: string, wrongA: string, wrongB: string, wrongC: string, explanation: string];
type Scene = readonly [text: string, ...items: Item[]];

const listening: readonly Scene[] = [
  ['이 옷은 좀 큰데 작은 것도 있어요?',
    ['Chọn lời đáp phù hợp nhất.', '네, 이 옷보다 작은 것도 있어요.', '네, 어제 이 옷을 샀어요.', '아니요, 이 옷은 비싸요.', '아니요, 저는 큰 옷을 입어요.', 'Người hỏi muốn biết cửa hàng có cỡ nhỏ hơn hay không.']],
  ['내일 영화 보러 같이 갈래요?',
    ['Chọn lời đáp phù hợp nhất.', '좋아요. 몇 시에 만날까요?', '네, 어제 잘 봤어요.', '아니요, 영화가 끝났어요.', '고마워요. 어제 받았어요.', 'Đây là lời rủ cho ngày mai, nên phản hồi và hỏi giờ hẹn phù hợp.']],
  ['이 근처에 약국이 어디에 있어요?',
    ['Chọn lời đáp phù hợp nhất.', '은행 옆에 있어요.', '아침부터 아팠어요.', '오늘 약을 먹었어요.', '버스를 타고 왔어요.', 'Lời đáp phải chỉ vị trí của hiệu thuốc.']],
  ['문을 열어도 돼요?',
    ['Chọn lời đáp phù hợp nhất.', '네, 열어도 돼요.', '네, 문을 닫았어요.', '아니요, 문이 커요.', '네, 문이 두 개 있어요.', 'Người nói đang xin phép mở cửa.']],
  ['미안해요. 약속 시간에 조금 늦을 것 같아요.',
    ['Chọn lời đáp phù hợp nhất.', '괜찮아요. 앞에서 기다릴게요.', '좋아요. 벌써 집에 왔어요.', '아니요. 그 가게는 싸요.', '고마워요. 먼저 먹었어요.', 'Người kia báo đến trễ. Lời đáp cho biết sẽ chờ ở phía trước.']],
  ['주말에는 보통 무엇을 해요?',
    ['Chọn lời đáp phù hợp nhất.', '집에서 책을 읽거나 산책해요.', '지난주에는 화요일이었어요.', '지금은 가게에 없어요.', '주말까지 일을 끝냈어요.', 'Câu hỏi về thói quen cuối tuần.']],
  ['이번 역은 시청입니다. 시청에 가실 분은 이번 역에서 내리세요.',
    ['Người nói đang ở tình huống nào?', '지하철', '식당', '은행', '도서관', 'Tín hiệu chính là thông báo ga tiếp theo và yêu cầu xuống tàu.']],
  ['이 소포를 보내고 싶어요. 받는 사람의 주소를 어디에 써요?',
    ['Người nói nhiều khả năng đang ở đâu?', '우체국', '병원', '시장', '학교', 'Người nói muốn gửi bưu kiện và hỏi chỗ ghi địa chỉ.']],
  ['지갑을 잃어버렸어요. 검은색이고 안에 카드가 두 장 있어요.',
    ['Người nói đang làm gì?', 'Báo mất ví và mô tả để tìm', 'Nhờ mua thêm hai thẻ', 'Hỏi giá một chiếc ví', 'Đổi một chiếc ví màu đen', 'Người nói báo mất và đưa dấu hiệu nhận biết.']],
  ['점심에는 식당에 사람이 많아요. 우리 점심을 조금 일찍 먹을까요?',
    ['Người nói đề nghị điều gì?', 'Ăn trưa sớm hơn một chút', 'Gọi đồ ăn về nhà', 'Đợi tới bữa tối', 'Đổi nhà hàng', 'Lời đề nghị là ăn sớm vì giờ trưa nhà hàng đông.']],
  ['민지 씨, 오늘은 제가 아이를 데리러 갈게요. 일이 일찍 끝났어요.',
    ['Người nói nhận làm gì?', 'Đi đón trẻ', 'Đợi Minji ở chỗ làm', 'Đưa trẻ tới lớp buổi sáng', 'Nhờ Minji đón trẻ', 'Đuôi 갈게요 thể hiện người nói nhận việc đón.']],
  ['내일 면접이 있어서 걱정이에요. 오늘 저녁에 같이 연습해 줄 수 있어요?',
    ['Người nói muốn được giúp việc gì?', 'Cùng luyện phỏng vấn vào tối nay', 'Tìm địa điểm phỏng vấn ngày mai', 'Xin đổi giờ phỏng vấn', 'Đưa đến nơi phỏng vấn', 'Lời nhờ nằm ở câu thứ hai.']],
  ['새 영화가 재미있는 것 같아요. 아직 못 봤는데 친구들이 모두 좋다고 해요.',
    ['Chọn câu đúng với lời nói.', 'Người nói dựa vào nhận xét của bạn bè.', 'Người nói đã xem phim nhiều lần.', 'Các bạn chưa ai xem phim.', 'Người nói thấy phim chán.', 'Người nói chưa xem, ý kiến dựa trên lời bạn bè.']],
  ['손님, 지금 주문하신 국은 시간이 좀 걸립니다. 십 분 정도 기다리시겠어요?',
    ['Người nói muốn biết điều gì?', 'Khách có thể chờ khoảng mười phút không', 'Khách muốn gọi thêm món gì', 'Khách đã thanh toán chưa', 'Khách có muốn đặt chỗ ngày mai không', 'Người phục vụ xin xác nhận khách có thể chờ món súp.']],
  ['여러분, 산에 올라가기 전에 물을 준비하세요. 위에는 물을 파는 곳이 없어요.',
    ['Vì sao cần chuẩn bị nước từ trước?', 'Trên núi không có nơi bán nước', 'Nước trên núi rất đắt', 'Chuyến đi bắt đầu muộn', 'Ở dưới núi không được uống nước', 'Câu sau cho biết không thể mua nước ở phía trên.']],
  ['토요일 아침에 체육관에서 만날까요? 오전에는 수업이 있어요. 오후라면 갈 수 있어요. 그럼 오후 네 시에 거기에서 만나요.',
    ['Cuối cùng họ hẹn khi nào?', '토요일 오후 네 시', '토요일 오전 네 시', '일요일 오후 네 시', '토요일 오전 아홉 시', 'Lời cuối chốt thứ Bảy lúc bốn giờ chiều.'],
    ['Thông tin nào vẫn giữ như đề nghị đầu?', 'Địa điểm gặp', 'Buổi gặp', 'Giờ học', 'Hoạt động trước buổi gặp', '거기에서 giữ nhà tập thể thao, còn buổi đổi sang chiều.']],
  ['저녁에 김밥을 가져갈게요. 저는 음료수를 가져갈까요? 음료수는 이미 있어요. 과일을 가져와 주세요.',
    ['Lời cuối nhờ mang gì?', '과일', '음료수', '김밥', '물', 'Câu cuối chuyển lời nhờ sang trái cây.'],
    ['Vì sao không cần mang nước uống?', 'Đã có đồ uống', 'Không có chỗ mua đồ uống', 'Đồ uống quá đắt', 'Mọi người đã uống xong', '이미 있어요 nghĩa là đã có sẵn.']],
  ['오늘은 바람이 세서 배가 출발하지 않습니다. 내일 표가 필요하시면 오늘 받은 표를 가지고 창구로 오세요.',
    ['Thông báo chính nói gì?', 'Hủy chuyến tàu hôm nay và chỉ cách hỏi vé ngày mai', 'Lùi giờ chuyến tàu một tiếng', 'Yêu cầu mua vé trực tuyến', 'Đổi điểm đến của chuyến tàu hôm nay', 'Tàu hôm nay không chạy. Khách cần vé ngày mai được hướng dẫn tới quầy.'],
    ['Khách tới quầy cần mang theo gì?', 'Vé nhận hôm nay', 'Đồ ăn cho chuyến đi', 'Vé xe buýt ngày mai', 'Tiền đã đổi ở ngân hàng', '오늘 받은 표 là chiếc vé đã nhận hôm nay.']],
  ['어제 신발을 샀는데 걸어 보니까 작아요. 더 큰 걸로 바꾸고 싶어요. 이 색은 큰 것이 없고 흰색만 있어요. 그럼 흰색으로 주세요.',
    ['Hai người đang giải quyết việc gì?', 'Đổi sang đôi giày lớn hơn', 'Trả lại tiền cho đôi giày', 'Sửa một đôi giày bị hỏng', 'Đặt mua lại đôi cũ', 'Người mua nói giày nhỏ và muốn đổi cỡ.'],
    ['Người mua cuối cùng chọn màu nào?', '흰색', '검은색', '노란색', '파란색', 'Người mua đồng ý lấy màu trắng vì cỡ lớn chỉ còn màu này.']],
  ['책을 오늘까지 돌려줘야 하는데 못 가요. 내일 가져가도 돼요? 내일은 도서관이 쉬어요. 책은 문 옆 상자에 넣을 수 있어요. 그럼 오늘 저녁에 상자에 넣을게요.',
    ['Người mượn quyết định làm gì?', 'Bỏ sách vào hộp tối nay', 'Đem sách tới quầy ngày mai', 'Xin giữ sách một tuần', 'Nhờ người đối thoại trả hộ', 'Lời cuối chốt dùng hộp trả sách ngay tối nay.'],
    ['Vì sao ngày mai không trả ở quầy được?', 'Thư viện nghỉ', 'Quầy chỉ mở buổi sáng', 'Hộp trả sách đã đầy', 'Hạn trả đã được gia hạn', '내일은 도서관이 쉬어요 xác nhận ngày mai nghỉ.']],
  ['지연 씨는 요즘 걸어서 회사에 가요. 예전에는 버스를 탔지만 아침에 사람이 많았어요. 걸으면 시간이 십 분 더 걸리지만 운동이 돼서 좋아요.',
    ['Vì sao Jiyun thích phương án mới?', 'Đi bộ giúp vận động', 'Đi bộ nhanh hơn xe buýt', 'Xe buýt không còn chạy', 'Đường tới công ty ngắn hơn trước', 'Người nói chấp nhận tốn thêm giờ vì đi bộ có lợi cho vận động.'],
    ['So với trước đây, thời gian đi làm thay đổi thế nào?', 'Mất thêm mười phút', 'Tiết kiệm mười phút', 'Vẫn như cũ', 'Tăng đúng gấp đôi', '십 분 더 chỉ thời lượng tăng thêm.']],
  ['안녕하세요. 모임에 신청한 유나입니다. 이번 주는 일 때문에 갈 수 없어요. 다음 주에 자리가 있으면 신청하고 싶어요. 네, 아직 자리가 있어요. 이름과 전화번호를 알려 주세요.',
    ['Yuna muốn thực hiện việc gì?', 'Chuyển sang buổi tuần sau nếu còn chỗ', 'Hủy cả hai tuần', 'Hỏi điểm tổ chức hôm nay', 'Đăng ký cho một người bạn', 'Yuna bận tuần này và muốn đăng ký tuần tới nếu còn chỗ.'],
    ['Yuna cần cung cấp gì tiếp theo?', 'Tên và số điện thoại', 'Ngày sinh và địa chỉ nhà', 'Tên nơi làm việc và lịch rảnh', 'Tên bạn và địa chỉ buổi gặp', 'Người tiếp nhận hỏi tên và số điện thoại.']],
  ['오늘 시장에 가서 딸기를 사고 싶었어요. 그런데 딸기가 너무 비싸서 사과를 샀어요. 집에 와서 사과를 깎았는데 아주 달았어요.',
    ['Người nói đã làm gì ở chợ?', 'Mua táo vì dâu đắt', 'Mua dâu vì táo đắt', 'Mua cả táo và dâu', 'Xem giá rồi về tay không', 'Ý định mua dâu thay đổi sau khi thấy giá.']],
];

const reading: readonly Scene[] = [
  ['아침에 일어나서 이를 닦습니다. 비누와 수건도 여기에서 씁니다.',
    ['Đoạn đang mô tả nơi nào?', '화장실', '교실', '우체국', '정류장', 'Đánh răng, xà phòng và khăn là các dấu hiệu về phòng tắm.']],
  ['수아 씨는 월요일마다 요리를 배웁니다. 요즘 집에서도 새로운 음식을 만들어 봅니다.',
    ['Đoạn chủ yếu nói về điều gì?', '수아 씨의 요리 공부', '수아 씨의 출근 시간', '수아 씨의 여행 준비', '수아 씨의 집 위치', 'Hai câu đều kể việc học và thử nấu ăn.']],
  ['내일 비가 오면 야외에서 축구를 하기 어렵습니다. 그래서 운동할 수 있는 실내 장소를 알아봅시다.',
    ['Việc nào được đề xuất?', 'Tìm chỗ tập trong nhà', 'Hủy mọi hoạt động ngày mai', 'Chơi bóng ngoài trời khi mưa', 'Đổi kế hoạch sang tuần sau', 'Câu hai đưa ra phương án trong nhà khi có mưa.']],
  ['저는 사진을 찍기 (    ) 휴대 전화로 날씨를 먼저 확인합니다.',
    ['Chọn phần điền hợp nghĩa với “kiểm tra thời tiết trước”.', '전에', '위해서', '때문에', '동안', 'V-기 전에 diễn đạt việc trước hành động chụp ảnh.']],
  ['어제는 늦게 자서 아침에 아주 (    ). 그래서 버스에서 잠을 잤습니다.',
    ['Chọn phần điền phù hợp.', '졸렸습니다', '배고팠습니다', '반가웠습니다', '조용했습니다', 'Ngủ muộn và ngủ trên xe cùng giải thích trạng thái buồn ngủ.']],
  ['요즘 날씨가 따뜻해졌습니다. (    ) 두꺼운 옷을 입지 않고 나갑니다.',
    ['Chọn từ nối hợp lý.', '그래서', '하지만', '또는', '그런데', 'Trời ấm dần là lý do người nói không mặc áo dày.']],
  ['저는 보통 학교 (    ) 걸어갑니다. 비가 오는 날에는 버스를 탑니다.',
    ['Chọn cách ghi đích đến.', '까지', '에서', '부터', '마다', '학교까지 chỉ đích của việc đi bộ.']],
  ['물건이 너무 많아서 혼자 (    ). 같이 옮겨 주세요.',
    ['Chọn phần điền phù hợp nhất.', '옮기기 어렵습니다', '옮겨도 됩니다', '옮기기로 했습니다', '옮기고 있습니다', 'Lời nhờ cho thấy người nói khó chuyển một mình.']],
  ['빵집 안내: 우유 한 병과 빵 한 개를 같이 사시면 천 원을 빼 드립니다. 할인은 오늘 오후 네 시까지입니다.',
    ['Ai đáp ứng điều kiện được giảm giá?', 'Người mua một chai sữa và một bánh lúc ba giờ chiều', 'Người mua hai bánh lúc ba giờ chiều', 'Người mua một chai sữa lúc ba giờ chiều', 'Người mua sữa và bánh lúc năm giờ chiều', 'Phải mua cùng hai món và trước hạn bốn giờ.'],
    ['Chi tiết nào được xác nhận?', 'Mức giảm là một nghìn won', 'Sữa tự nó giảm một nghìn won', 'Bánh nào cũng mua một tặng một', 'Chương trình kéo dài qua ngày mai', '천 원을 빼 드립니다 cho biết mức giảm.']],
  ['공원 안내: 반려동물과 들어올 수 있습니다. 꽃이 있는 곳에는 들어가지 마세요. 쓰레기는 가져가 주세요.',
    ['Hành động nào phù hợp với nội quy?', 'Dắt thú nuôi vào và tránh khu có hoa', 'Đi vào luống hoa cùng thú nuôi', 'Để rác ngay khi ra khỏi công viên', 'Đến chơi nhưng để thú nuôi chạy vào luống hoa', 'Được mang thú nuôi vào, cần tránh khu trồng hoa và mang rác đi.'],
    ['Quy định nào áp dụng cho rác?', 'Người đến phải mang rác đi', 'Có thể để rác cạnh hoa', 'Có thể để rác ở cổng', 'Chỉ rác thực phẩm mới cần mang đi', 'Câu cuối yêu cầu mang rác đi.']],
  ['병원 진료 시간: 평일 오전 아홉 시부터 오후 여섯 시까지. 점심시간은 열두 시부터 한 시까지. 토요일은 오전만 진료합니다.',
    ['Lúc nào có thể khám theo lịch?', 'Chiều thứ Tư lúc hai giờ', 'Trưa thứ Tư lúc mười hai giờ rưỡi', 'Chiều thứ Bảy lúc hai giờ', 'Sáng thứ Sáu lúc tám giờ', 'Hai giờ chiều ngày thường nằm trong giờ làm việc và ngoài giờ trưa.'],
    ['Lịch thứ Bảy khác ngày thường ở điểm gì?', 'Chỉ khám buổi sáng', 'Chỉ khám sau giờ trưa', 'Bắt đầu từ hai giờ chiều', 'Không khám cả ngày', '토요일은 오전만 giới hạn buổi sáng.']],
  ['선생님, 오늘 수업에는 못 갈 것 같습니다. 열이 나서 병원에 갑니다. 다음 수업 전에 오늘 공부할 내용을 보내 주실 수 있을까요?',
    ['Người viết muốn thầy cô làm gì?', 'Gửi nội dung học hôm nay', 'Dời lớp hôm nay sang ngày mai', 'Đi cùng tới bệnh viện', 'Cho nghỉ luôn buổi sau', 'Câu cuối là lời nhờ gửi nội dung.'],
    ['Vì sao người viết sẽ vắng mặt?', 'Bị sốt và đi bệnh viện', 'Phải đưa bạn đi bệnh viện', 'Chưa nhận được nội dung lớp', 'Quên giờ bắt đầu', '열이 나서 nêu lý do.']],
  ['우리 집 앞 버스는 아침에 빨리 오지만 저녁에는 오래 기다려야 합니다. 그래서 갈 때는 버스를 타고 집에 올 때는 지하철을 탑니다.',
    ['Người này chọn phương tiện theo điều gì?', 'Thời gian chờ ở hai buổi', 'Giá vé ở hai buổi', 'Thời tiết trong tuần', 'Lịch mở cửa nhà ga', 'Đoạn đối chiếu xe buýt đến nhanh buổi sáng với phải đợi lâu buổi tối.'],
    ['Câu nào đúng?', 'Khi về nhà người này đi tàu điện.', 'Buổi tối xe buýt đến ngay.', 'Lúc đi người này đi tàu điện.', 'Chiều về người này thường đi bộ.', '집에 올 때 gắn với 지하철.']],
  ['이번 달에는 책을 많이 읽으려고 휴대 전화를 가방에 넣어 둡니다. 처음에는 불편했지만 지금은 버스를 탈 때마다 책을 읽습니다.',
    ['Ý chính của đoạn là gì?', 'Người viết đổi thói quen để đọc nhiều hơn', 'Người viết cất điện thoại vì nó hỏng', 'Người viết chỉ đọc sách trong thư viện', 'Người viết bỏ đi xe buýt để có thời gian', 'Để đọc nhiều, người viết cất điện thoại và đọc mỗi lần lên xe buýt.'],
    ['Cảm giác ban đầu ra sao?', 'Bất tiện', 'Buồn ngủ', 'Lo bị muộn', 'Rất phấn khởi', '처음에는 불편했지만 nêu cảm giác ban đầu.']],
  ['음식을 만든 후 바로 먹지 않을 때는 작은 통에 넣어 냉장고에 두세요. 먹기 전에 다시 데우면 됩니다.',
    ['Trình tự nào phù hợp với hướng dẫn?', 'Cho vào hộp, cất tủ lạnh, hâm trước khi ăn', 'Hâm đồ ăn, cất tủ lạnh, ăn ngay', 'Cất tủ lạnh, hâm nóng, cho vào hộp để lâu', 'Cho vào hộp, ăn, rồi hâm', 'Nguồn đặt cất lạnh trước, hâm lại ngay trước khi ăn.'],
    ['Hướng dẫn nói về trường hợp nào?', 'Đã nấu nhưng chưa ăn ngay', 'Chưa mua nguyên liệu', 'Đã ăn hết đồ vừa nấu', 'Đang chọn mua tủ lạnh', '바로 먹지 않을 때는 xác định điều kiện áp dụng.']],
  ['저는 바다를 좋아합니다. 어렸을 때는 가족과 자주 바다에 갔습니다. 요즘은 멀리 갈 시간이 없어서 바다 사진을 보며 쉽니다.',
    ['Chọn câu đúng với đoạn.', 'Hồi bé người viết thường đi biển cùng gia đình.', 'Người viết không thích biển hồi nhỏ.', 'Gần đây người viết đi biển mỗi tuần.', 'Người viết không còn ảnh biển.', 'Câu thứ hai kể về những chuyến đi khi còn nhỏ.'],
    ['Vì sao gần đây người viết xem ảnh biển để thư giãn?', 'Không có thời gian đi xa', 'Gia đình đã chuyển tới biển', 'Không thể tìm được ảnh mới', 'Đang chuẩn bị mở lớp chụp ảnh', 'Câu cuối nêu lý do thiếu thời gian đi xa.']],
  ['저는 지난달부터 이웃과 인사를 합니다. 처음에는 이름도 몰랐지만 이제는 가끔 같이 차를 마십니다. 집에 혼자 있을 때보다 덜 외롭습니다.',
    ['Đoạn nói về thay đổi nào?', 'Người viết gần gũi hàng xóm hơn', 'Người viết đổi sang nhà mới', 'Người viết bỏ thói quen uống trà', 'Hàng xóm chuyển đi tháng trước', 'Từ chỗ chưa biết tên, nay thỉnh thoảng hai người uống trà cùng nhau.'],
    ['Hiện nay người viết cảm thấy thế nào?', 'Ít cô đơn hơn', 'Cô đơn hơn', 'Ngại chào hơn', 'Muốn ở một mình hơn', '덜 외롭습니다 nghĩa là ít cô đơn hơn.']],
  ['강아지는 평소에 저녁을 잘 먹습니다. 그런데 어제부터 아무것도 안 먹고 계속 누워 있습니다. 오늘 아침에 동물 병원에 가려고 합니다.',
    ['Vì sao người viết định đi bệnh viện thú y?', 'Chó bỏ ăn và nằm suốt', 'Chó ăn quá nhiều tối qua', 'Chó cần mua thức ăn mới', 'Chó muốn ra ngoài nhiều hơn', 'Đoạn nêu hai biểu hiện khác thường từ hôm qua.'],
    ['Điều nào đã xảy ra?', 'Chó không ăn từ hôm qua', 'Chó đã đi khám sáng nay', 'Người viết đã mua thuốc', 'Chó đã ăn lại tối qua', 'Đi khám mới là dự định ở câu cuối.']],
  ['가게까지 걸어서 십 분 걸립니다. 우산이 없는데 지금 밖에 비가 옵니다. 비가 그치면 가게에 가서 우유를 사려고 합니다.',
    ['Người viết định đi khi nào?', 'Sau khi tạnh mưa', 'Ngay bây giờ', 'Trước lúc mưa bắt đầu', 'Ngay sau khi mua ô', '비가 그치면 là điều kiện để ra ngoài.'],
    ['Chọn nhận xét đúng phạm vi.', 'Mua sữa mới là dự định.', 'Người viết vừa mua sữa.', 'Đi bộ mất mười phút vì mưa.', 'Người viết quyết định mua ô.', '사려고 합니다 diễn đạt ý định.']],
  ['수진 씨, 세탁기가 금요일에 도착할 예정입니다. 오전에 받기 어려우시면 목요일까지 전화해 주세요. 오후에 가져다 드릴 수 있습니다.',
    ['Lời nhắn chủ yếu giúp Sujin làm gì?', 'Sắp xếp giờ nhận máy giặt', 'Yêu cầu trả lại máy giặt', 'Xác nhận đã thanh toán', 'Đăng ký sửa máy cuối tuần', 'Lời nhắn nêu lịch giao và cách đổi buổi nhận nếu cần.'],
    ['Sujin bận sáng thứ Sáu. Nên làm gì?', 'Gọi chậm nhất thứ Năm để đổi sang chiều', 'Gọi vào tối thứ Sáu để nhận sáng thứ Bảy', 'Chờ đến sáng thứ Sáu ở cửa hàng', 'Ra cửa hàng đổi máy vào thứ Năm', '목요일까지 전화해 주세요 đặt hạn báo trước và phương án giao chiều.']],
  ['가. 그래서 선생님에게 공부하는 방법을 물어봤습니다. 나. 한국어 발음이 어려웠습니다. 다. 선생님은 소리를 듣고 따라 해 보라고 했습니다.',
    ['Chọn thứ tự hợp lý.', '나 → 가 → 다', '가 → 다 → 나', '다 → 나 → 가', '나 → 다 → 가', 'Vấn đề phát âm dẫn tới câu hỏi, sau đó giáo viên đưa lời khuyên.']],
  ['가. 편지를 받고 아주 기뻤습니다. 나. 지난주에 친구에게 편지를 보냈습니다. 다. 오늘 그 친구의 답장이 왔습니다.',
    ['Chọn thứ tự hợp lý.', '나 → 다 → 가', '가 → 나 → 다', '다 → 가 → 나', '다 → 나 → 가', 'Gửi thư trước, nhận thư trả lời rồi vui.']],
  ['가. 먼저 벽에 있는 가격을 보았습니다. 나. 시장에 가서 사과를 사려고 했습니다. 다. 생각보다 싸서 두 봉지를 샀습니다.',
    ['Chọn thứ tự hợp lý.', '나 → 가 → 다', '가 → 나 → 다', '다 → 가 → 나', '다 → 나 → 가', 'Ý định mua táo đi trước việc xem giá, sau đó mới mua hai túi.']],
  ['회의를 시작하기 전에 물을 가져오세요. 회의실에서는 물을 마셔도 되지만 다른 음료는 복도에서 마셔 주세요.',
    ['Chọn câu đúng.', 'Có thể uống nước trong phòng họp.', 'Đồ uống nào cũng được dùng trong phòng họp.', 'Chỉ uống nước ở hành lang.', 'Đợi họp bắt đầu rồi mới mang nước tới.', 'Nước được phép trong phòng, các thức uống khác dùng ngoài hành lang.']],
  ['제가 사는 곳에는 밤에 문을 여는 가게가 거의 없습니다. 전에는 필요한 것을 밤에 인터넷으로 주문했습니다. 요즘은 집에 오기 전에 가게에 들릅니다. 미리 사면 다음 날까지 기다리지 않아도 돼서 좋습니다.',
    ['Vì sao người viết đổi thói quen mua đồ?', 'Mua trước giúp khỏi chờ tới hôm sau', 'Mua ở cửa hàng luôn rẻ hơn', 'Gần nhà có nhiều cửa hàng mở tối', 'Không còn đặt hàng được qua mạng', 'Lợi ích được nói ở câu cuối là không phải chờ.'],
    ['Gần đây người viết thường làm gì?', 'Ghé cửa hàng trước khi về', 'Đặt hàng vào ban đêm nhiều hơn', 'Đợi sáng hôm sau rồi mới đi mua', 'Mua ở cửa hàng mở khuya gần nhà', '요즘은 đánh dấu thói quen hiện tại.']],
  ['저희 부부는 주말마다 같은 길로 산책했습니다. 이번에는 아이가 새로운 공원에 가 보고 싶다고 했습니다. 지도에서 집과 가까운 공원을 고른 후 함께 걸어갔습니다. 다음 주에는 다른 길로 가 보기로 했습니다.',
    ['Vì sao lần này gia đình đổi chỗ đi dạo?', 'Con muốn thử đến công viên mới', 'Lối cũ đã bị chặn', 'Công viên mới xa nhà hơn', 'Gia đình định đi mua bản đồ', 'Mong muốn của người con là lý do thay đổi.'],
    ['Việc nào đã được chốt cho tuần sau?', 'Thử một đường đi khác', 'Mua xe để đi công viên', 'Đi lại cùng đường cũ', 'Ở nhà để tránh đi bộ', '기로 했습니다 cho biết quyết định đã chốt.']],
];

const file = 'languages/ko/src/content/topik2/final-exam.ts';
const kit = questionKit(file, '2026-12-11T00:00:00.000Z');
const part = (scenes: readonly Scene[], audio: boolean): Question[] => scenes.flatMap(([source, ...items]) =>
  items.map(([prompt, answer, a, b, c, why]) => ({ source, prompt, answer, distractors: [a, b, c], why }))
).map(({ source, prompt, answer, distractors, why }, index) => {
  const key = `s2u16-day64-${audio ? 'l' : 'r'}${String(index + 1).padStart(2, '0')}`;
  const correctIndex = (index * 3 + Math.floor(index / 4) + (audio ? 1 : 2)) % 4;
  const options = [...distractors];
  options.splice(correctIndex, 0, answer);
  const item = kit.choice({
    key, prompt, options: options.map(text => /\p{Script=Latin}/u.test(text) ? vi(text) : text), correctIndex,
    explanation: why, vocabIds: levelTwoVocabulary([source, ...options].join(' '), 16),
    ...(audio ? { listen: { speak: source, fallback: 'Câu này cần phát được âm thanh tiếng Hàn để làm đề.' } } : {}),
  });
  return {
    ...item, ...kit.meta({ declaration: 'finalAssessments', item: key }),
    id: `ko:assessment:${key}`,
    ...(audio ? {} : { passage: source }),
  };
});

const heard = part(listening, true);
const read = part(reading, false);
if (heard.length !== 30 || read.length !== 40) throw new Error(`Đề cuối cấp 2 cần 30 nghe và 40 đọc, hiện có ${heard.length}/${read.length}.`);
export const finalAssessments = [...heard, ...read];
export const finalExam: ExamSettings = {
  title: { vi: 'Đề cuối TOPIK cấp 2', en: 'TOPIK level 2 final practice exam' },
  instructions: vi('Đề cuối TOPIK cấp 2 có 30 câu nghe trong 40 phút và 40 câu đọc trong 60 phút. Mỗi phần tối đa 100 điểm. Bạn có thể nghe lại và chuyển phần sớm. Phần đã đóng sẽ không mở lại. Điểm tổng 140 là mốc ôn của ứng dụng. Đề tự soạn theo khung TOPIK I PBT, dùng hướng dẫn tiếng Việt và chưa được hiệu chuẩn trên học viên.'),
  sections: [
    { title: vi('Nghe'), durationSeconds: 2400, questionIds: heard.map(item => item.id) },
    { title: vi('Đọc'), durationSeconds: 3600, questionIds: read.map(item => item.id) },
  ],
  weights: Object.fromEntries(finalAssessments.map((item, i) => [item.id, i < 5 ? 2 : i < 15 ? 3 : i < 30 ? 4 : i < 50 ? 2 : 3])),
  passPoints: 140,
};
