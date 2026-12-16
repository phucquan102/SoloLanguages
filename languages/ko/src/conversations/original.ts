import type { Topic } from './topics.ts';

export interface Sentence {
  readonly topic: Topic;
  readonly text: string;
  readonly meaning: string;
}

type Pair = readonly [text: string, meaning: string];

/** Each substitution is supplied as a matched Korean–Vietnamese phrase in the right grammatical form. */
function scenario(topic: Topic, entries: readonly Pair[], frames: readonly Pair[]): Sentence[] {
  return frames.flatMap(([text, meaning]) => entries.map(([ko, vi]) => ({
    topic, text: text.replace('{}', ko), meaning: meaning.replace('{}', vi),
  })));
}

function individual(topic: Topic, entries: readonly Pair[]): Sentence[] {
  return entries.map(([text, meaning]) => ({ topic, text, meaning }));
}

export const original: readonly Sentence[] = [
  ...individual('basics', [
    ['안녕하세요?', 'Xin chào.'], ['처음 뵙겠습니다.', 'Rất hân hạnh được gặp bạn lần đầu.'],
    ['만나서 반가워요.', 'Rất vui được gặp bạn.'], ['오랜만이에요.', 'Lâu rồi mới gặp bạn.'],
    ['잘 지내셨어요?', 'Dạo này bạn vẫn khỏe chứ ạ?'], ['그동안 어떻게 지내셨어요?', 'Thời gian vừa rồi bạn thế nào ạ?'],
    ['안녕히 가세요.', 'Chào bạn. Dùng khi người kia ra về.'], ['안녕히 계세요.', 'Chào bạn. Dùng khi bạn ra về.'],
    ['또 봐요.', 'Hẹn gặp lại nhé.'], ['좋은 하루 보내세요.', 'Chúc bạn một ngày vui vẻ.'],
    ['들어오세요.', 'Mời vào.'], ['여기 앉으세요.', 'Mời ngồi ở đây.'],
    ['감사합니다.', 'Xin cảm ơn.'], ['정말 고마워요.', 'Cảm ơn bạn nhiều lắm.'],
    ['도와주셔서 감사합니다.', 'Cảm ơn bạn đã giúp tôi.'], ['덕분에 잘 끝났어요.', 'Nhờ bạn mà tôi đã làm xong suôn sẻ.'],
    ['별말씀을요.', 'Có gì đâu ạ.'], ['아니에요, 괜찮아요.', 'Không sao đâu ạ.'],
    ['죄송합니다.', 'Tôi xin lỗi.'], ['늦어서 미안해요.', 'Xin lỗi vì tôi đến muộn.'],
    ['제가 잘못 이해했어요.', 'Tôi đã hiểu nhầm.'], ['괜찮으시면 잠깐 여쭤봐도 될까요?', 'Tôi xin phép hỏi một chút được không ạ?'],
    ['실례합니다.', 'Xin phép làm phiền ạ.'], ['잠시만 기다려 주세요.', 'Xin đợi một chút.'],
    ['제가 먼저 가 볼게요.', 'Tôi xin phép đi trước nhé.'], ['먼저 하세요.', 'Mời bạn làm trước.'],
    ['잘 모르겠어요.', 'Tôi không rõ lắm.'], ['이해했어요.', 'Tôi hiểu rồi.'],
    ['그게 무슨 뜻이에요?', 'Điều đó có nghĩa là gì?'], ['한 번만 더 말해 주세요.', 'Bạn nói lại một lần nữa được không?'],
    ['조금만 천천히 말씀해 주세요.', 'Xin nói chậm hơn một chút ạ.'], ['제가 맞게 들었나요?', 'Tôi nghe đúng chứ ạ?'],
    ['다른 말로 설명해 주실 수 있나요?', 'Bạn có thể giải thích bằng cách khác không ạ?'], ['네, 그렇게 할게요.', 'Vâng, tôi sẽ làm như vậy.'],
    ['생각해 보고 말씀드릴게요.', 'Tôi sẽ suy nghĩ rồi báo lại ạ.'], ['편하게 말씀하세요.', 'Bạn cứ nói thoải mái ạ.'],
  ]),
  ...scenario('basics', [
    ['이 표현', 'cách nói này'], ['마지막 단어', 'từ cuối cùng'], ['이 문장', 'câu này'], ['이 부분', 'phần này'],
    ['저기 적힌 말', 'dòng chữ đằng kia'], ['아까 하신 말씀', 'điều bạn vừa nói'], ['그 안내', 'hướng dẫn đó'], ['이 인사말', 'lời chào này'],
  ], [
    ['{}의 뜻을 알려 주실래요?', 'Bạn có thể cho tôi biết {} nghĩa là gì không?'],
    ['{}에 대해 잘 이해하지 못했어요.', 'Tôi chưa hiểu rõ nội dung của {}.'],
    ['{}부터 다시 설명해 주세요.', 'Vui lòng giải thích lại từ {}.'],
  ]),
  ...individual('people', [
    ['성함이 어떻게 되세요?', 'Cho tôi hỏi tên bạn là gì ạ?'], ['저는 베트남에서 왔어요.', 'Tôi đến từ Việt Nam.'],
    ['저는 한국어를 배우고 있어요.', 'Tôi đang học tiếng Hàn.'], ['어디에서 오셨어요?', 'Bạn đến từ đâu ạ?'],
    ['한국에 온 지 얼마나 됐어요?', 'Bạn đến Hàn Quốc được bao lâu rồi?'], ['가족은 몇 명이에요?', 'Gia đình bạn có mấy người?'],
    ['부모님은 베트남에 계세요.', 'Bố mẹ tôi đang ở Việt Nam.'], ['가족에게 안부 전해 주세요.', 'Cho tôi gửi lời hỏi thăm gia đình bạn.'],
    ['생일 축하해요!', 'Chúc mừng sinh nhật!'], ['좋은 소식이네요. 축하해요!', 'Tin vui quá. Chúc mừng bạn!'],
    ['오늘 초대해 줘서 고마워요.', 'Cảm ơn bạn đã mời tôi hôm nay.'], ['우리 앞으로도 연락해요.', 'Sau này mình vẫn giữ liên lạc nhé.'],
  ]),
  ...scenario('people', [
    ['회사 동료', 'đồng nghiệp'], ['학교 친구', 'bạn học'], ['같은 반 친구', 'bạn cùng lớp'], ['옆집 이웃', 'hàng xóm nhà bên'],
    ['제 동생', 'em tôi'], ['제 사촌', 'anh chị em họ của tôi'], ['같이 사는 친구', 'bạn ở cùng'], ['한국어 선생님', 'giáo viên tiếng Hàn'],
    ['오래된 친구', 'bạn lâu năm'], ['같은 동아리 회원', 'thành viên cùng câu lạc bộ'],
  ], [
    ['이분은 {}입니다.', 'Đây là {}.'],
    ['오늘은 {}하고 같이 왔어요.', 'Hôm nay tôi đến cùng {}.'],
    ['시간이 되면 {}도 소개해 드릴게요.', 'Nếu có thời gian, tôi sẽ giới thiệu cả {} nữa ạ.'],
    ['어제 {}하고 오랜만에 이야기를 나눴어요.', 'Hôm qua tôi trò chuyện với {} sau một thời gian dài.'],
  ]),
  ...scenario('routine', [
    ['샤워를 하', 'tắm'], ['아침을 먹', 'ăn sáng'], ['빨래를 하', 'giặt đồ'], ['설거지를 하', 'rửa bát'], ['쓰레기를 버리', 'đổ rác'],
    ['숙제를 하', 'làm bài tập'], ['장을 보', 'đi chợ'], ['산책을 하', 'đi dạo'], ['방을 청소하', 'dọn phòng'], ['커피를 마시', 'uống cà phê'],
  ], [
    ['{}고 나서 전화할게요.', 'Tôi sẽ gọi sau khi {} xong.'],
    ['지금 {}고 있어요.', 'Bây giờ tôi đang {}.'],
    ['오늘은 {}고 나갈 거예요.', 'Hôm nay tôi sẽ {} rồi ra ngoài.'],
  ]),
  ...scenario('routine', [
    ['일어나자마자', 'ngay khi thức dậy'], ['출근하기 전에', 'trước khi đi làm'], ['수업이 끝나면', 'khi tan học'],
    ['집에 도착하면', 'khi về đến nhà'], ['아침을 먹고 나서', 'sau khi ăn sáng'], ['자기 전에', 'trước khi đi ngủ'],
    ['점심시간이 끝나기 전에', 'trước khi hết giờ nghỉ trưa'], ['쉬는 날에는', 'vào ngày nghỉ'], ['퇴근하고 나서', 'sau khi tan làm'], ['저녁을 먹기 전에', 'trước khi ăn tối'],
  ], [
    ['{} 휴대 전화를 확인해요.', 'Tôi thường xem điện thoại {}.'],
    ['{} 잠깐 밖에 나가요.', 'Tôi ra ngoài một lát {}.'],
    ['{} 오늘 할 일을 정리해요.', 'Tôi sắp xếp việc cần làm trong ngày {}.'],
    ['{} 물을 한 잔 마셔요.', 'Tôi uống một cốc nước {}.'],
  ]),
  ...individual('food', [
    ['여기 두 명이에요.', 'Bên tôi có hai người.'], ['메뉴판 좀 주세요.', 'Cho tôi xin thực đơn.'],
    ['어떤 메뉴가 가장 인기 있어요?', 'Món nào được gọi nhiều nhất ạ?'], ['이거 많이 매워요?', 'Món này có cay lắm không?'],
    ['덜 맵게 해 주실 수 있어요?', 'Bạn có thể làm bớt cay được không?'], ['이 음식에 땅콩이 들어가요?', 'Món này có đậu phộng không?'],
    ['저는 새우 알레르기가 있어요.', 'Tôi bị dị ứng với tôm.'], ['고기 없이 주문할 수 있어요?', 'Tôi có thể gọi món không có thịt không?'],
    ['물 좀 더 주시겠어요?', 'Cho tôi thêm nước được không ạ?'], ['계산서 부탁드립니다.', 'Cho tôi xin hóa đơn tính tiền ạ.'],
    ['따로 계산해 주세요.', 'Vui lòng tính riêng.'], ['남은 음식은 포장해 주세요.', 'Vui lòng gói phần thức ăn còn lại cho tôi.'],
  ]),
  ...scenario('food', [
    ['김치찌개를', 'canh kimchi'], ['비빔밥을', 'cơm trộn'], ['냉면을', 'mì lạnh'], ['콩국수를', 'mì nước đậu nành'],
    ['된장찌개를', 'canh tương đậu'], ['떡볶이를', 'bánh gạo cay'], ['닭갈비를', 'gà xào cay'], ['칼국수를', 'mì sợi cắt'],
    ['채소 비빔밥을', 'cơm trộn rau'], ['만둣국을', 'canh bánh xếp'],
  ], [
    ['오늘은 {} 먹어 볼까요?', 'Hôm nay mình thử ăn {} nhé?'],
    ['{} 주문했는데 아직 안 나왔어요.', 'Tôi đã gọi {} nhưng món chưa được mang ra.'],
    ['{} 포장할 수 있나요?', 'Có thể gói {} mang đi không ạ?'],
    ['{} 하나 더 주문할게요.', 'Cho tôi gọi thêm một phần {}.'],
  ]),
  ...scenario('food', [
    ['라테', 'latte'], ['아메리카노', 'Americano'], ['녹차', 'trà xanh'], ['유자차', 'trà thanh yên'], ['밀크티', 'trà sữa'],
    ['레몬차', 'trà chanh'], ['생강차', 'trà gừng'], ['핫초코', 'sô cô la nóng'], ['보리차', 'trà lúa mạch'], ['우유', 'sữa'],
  ], [
    ['따뜻한 {} 한 잔 주세요.', 'Cho tôi một cốc {} ấm.'],
    ['{} 한 잔은 포장해 주세요.', 'Cho tôi một cốc {} mang đi.'],
  ]),
  ...individual('shopping', [
    ['이거 얼마예요?', 'Cái này bao nhiêu tiền?'], ['조금 깎아 주실 수 있어요?', 'Bạn có thể bớt giá một chút không?'],
    ['카드로 결제할게요.', 'Tôi thanh toán bằng thẻ.'], ['영수증도 주세요.', 'Cho tôi xin cả hóa đơn.'],
    ['교환하려면 언제까지 와야 해요?', 'Tôi cần tới trước ngày nào để đổi hàng?'], ['이 제품은 환불이 되나요?', 'Sản phẩm này có được hoàn tiền không?'],
    ['입어 봐도 될까요?', 'Tôi mặc thử được không?'], ['봉투는 필요 없어요.', 'Tôi không cần túi ạ.'],
  ]),
  ...scenario('shopping', [
    ['이 셔츠', 'chiếc áo sơ mi này'], ['이 재킷', 'chiếc áo khoác này'], ['이 바지', 'chiếc quần này'], ['이 치마', 'chiếc váy này'],
    ['이 코트', 'chiếc áo măng tô này'], ['이 모자', 'chiếc mũ này'], ['이 운동화', 'đôi giày thể thao này'], ['이 구두', 'đôi giày da này'],
    ['이 장갑', 'đôi găng tay này'], ['이 니트', 'chiếc áo len này'],
  ], [
    ['{}보다 조금 큰 사이즈가 있나요?', 'Có cỡ nào lớn hơn {} một chút không?'],
    ['{}의 다른 색도 있어요?', '{} có màu khác không?'],
    ['{} 대신 이걸로 바꿀 수 있어요?', 'Tôi có thể đổi {} lấy cái này không?'],
    ['{} 할인은 끝났어요?', '{} hết giảm giá rồi à?'],
  ]),
  ...scenario('shopping', [
    ['세제', 'nước giặt'], ['치약', 'kem đánh răng'], ['휴지', 'giấy vệ sinh'], ['샴푸', 'dầu gội'],
    ['충전기', 'bộ sạc'], ['건전지', 'pin'], ['물티슈', 'khăn ướt'], ['우산', 'ô'], ['수건', 'khăn tắm'], ['휴대 전화 거치대', 'giá đỡ điện thoại'],
  ], [
    ['{} 코너가 어디에 있어요?', '{} được bày ở đâu ạ?'],
    ['요즘 {} 가격이 어떻게 돼요?', 'Dạo này {} giá bao nhiêu ạ?'],
  ]),
  ...individual('transport', [
    ['여기서 가장 가까운 지하철역이 어디예요?', 'Ga tàu điện ngầm gần đây nhất ở đâu ạ?'], ['이 버스가 시청에 가나요?', 'Xe buýt này có đi tới tòa thị chính không?'],
    ['어디에서 갈아타야 해요?', 'Tôi phải chuyển tuyến ở đâu?'], ['여기에서 내려 주세요.', 'Cho tôi xuống ở đây.'],
    ['걸어서 얼마나 걸려요?', 'Đi bộ mất bao lâu?'], ['횡단보도를 건너서 오른쪽으로 가세요.', 'Qua vạch sang đường rồi rẽ phải.'],
  ]),
  ...scenario('transport', [
    ['버스 정류장', 'trạm xe buýt'], ['시청', 'tòa thị chính'], ['기차역', 'ga tàu hỏa'], ['지하철역', 'ga tàu điện ngầm'],
    ['고속버스 터미널', 'bến xe khách'], ['공항', 'sân bay'], ['병원', 'bệnh viện'], ['주민 센터', 'trung tâm cộng đồng'],
    ['전시장', 'khu triển lãm'], ['주차장', 'bãi đỗ xe'],
  ], [
    ['여기서 {}까지 어떻게 가요?', 'Từ đây tới {} đi thế nào ạ?'],
    ['이쪽으로 가면 {}에 갈 수 있어요?', 'Đi hướng này có tới {} được không?'],
    ['{}까지 택시로 얼마나 걸려요?', 'Đi taxi tới {} mất bao lâu?'],
    ['{} 근처에 내릴 수 있을까요?', 'Tôi có thể xuống gần {} được không ạ?'],
    ['{} 앞에서 만나면 어때요?', 'Gặp nhau trước {} thì sao?'],
    ['{}까지 가는 길을 지도에서 보여 주실 수 있어요?', 'Bạn có thể chỉ đường tới {} trên bản đồ không?'],
  ]),
  ...individual('travel', [
    ['예약한 방이 있어요.', 'Tôi có đặt phòng trước.' ], ['체크인은 몇 시부터예요?', 'Mấy giờ bắt đầu nhận phòng?'],
    ['체크아웃 시간을 조금 늦출 수 있을까요?', 'Tôi có thể trả phòng muộn hơn một chút không?'],
    ['체크인 전까지 짐을 맡길 수 있어요?', 'Tôi có thể gửi hành lý đến giờ nhận phòng không?'],
    ['여권을 보여 드리면 되나요?', 'Tôi chỉ cần đưa hộ chiếu cho bạn xem phải không ạ?'],
    ['아침 식사는 어디에서 먹어요?', 'Bữa sáng được phục vụ ở đâu?'],
    ['기내에 가져갈 수 있나요?', 'Tôi có thể mang theo lên khoang máy bay không?'],
    ['이 표는 왕복이에요?', 'Vé này là vé khứ hồi à?'],
  ]),
  ...scenario('travel', [
    ['여권을', 'hộ chiếu'], ['체크인 안내를', 'hướng dẫn nhận phòng'], ['예약 내역을', 'thông tin đặt chỗ'],
    ['탑승권을', 'thẻ lên máy bay'], ['입장권을', 'vé vào cửa'], ['호텔 주소를', 'địa chỉ khách sạn'],
    ['출발 시간을', 'giờ khởi hành'], ['예약 번호를', 'mã đặt chỗ'], ['객실 번호를', 'số phòng'], ['관광 안내도를', 'bản đồ du lịch'],
  ], [
    ['먼저 {} 확인해 볼게요.', 'Tôi sẽ kiểm tra {} trước.'],
    ['{} 어디에서 확인할 수 있어요?', 'Tôi có thể kiểm tra {} ở đâu?'],
    ['{} 다시 보여 주시겠어요?', 'Bạn có thể cho tôi xem lại {} không ạ?'],
  ]),
  ...scenario('travel', [
    ['객실에 수건을 더 가져다주는 것', 'mang thêm khăn tắm lên phòng'], ['짐을 잠시 맡아 주는 것', 'giữ hành lý một lúc'], ['공항까지 택시를 불러 주는 것', 'gọi taxi ra sân bay'],
    ['조용한 방으로 바꾸는 것', 'đổi sang phòng yên tĩnh hơn'], ['객실 냉방을 확인하는 것', 'kiểm tra điều hòa phòng'], ['예약 날짜를 바꾸는 것', 'đổi ngày đặt'],
    ['숙박 기간을 하루 연장하는 것', 'kéo dài kỳ lưu trú thêm một ngày'], ['늦게 체크인하는 것', 'nhận phòng muộn'],
    ['짐을 객실까지 옮기는 것', 'chuyển hành lý lên phòng'], ['체크아웃 뒤에 짐을 찾는 것', 'lấy hành lý sau khi trả phòng'],
  ], [
    ['{}도 가능할까요?', 'Có thể {} không ạ?'],
    ['{}도 미리 요청해야 해요?', 'Tôi có cần yêu cầu trước nếu muốn {} không?'],
    ['{}에 비용이 들어요?', 'Có mất phí khi {} không ạ?'],
  ]),
  ...scenario('appointments', [
    ['오늘 점심시간', 'giờ ăn trưa hôm nay'], ['오늘 퇴근 후', 'sau giờ tan làm hôm nay'], ['내일 오전', 'sáng mai'], ['내일 점심 무렵', 'gần trưa mai'],
    ['금요일 저녁', 'tối thứ Sáu'], ['토요일 오후', 'chiều thứ Bảy'], ['일요일 아침', 'sáng Chủ nhật'], ['다음 주 월요일', 'thứ Hai tuần sau'],
    ['다음 주 목요일', 'thứ Năm tuần sau'], ['이번 주말', 'cuối tuần này'],
  ], [
    ['{}에 만날 수 있어요?', 'Bạn gặp được vào {} không?'],
    ['{}에 약속을 잡아도 될까요?', 'Mình hẹn vào {} được không?'],
    ['{}에 만나도록 약속을 바꿔도 될까요?', 'Mình dời cuộc hẹn cũ sang {} được không?'],
    ['아마 {}쯤이면 시간이 날 것 같아요.', 'Có lẽ tầm {} tôi sẽ rảnh.'],
  ]),
  ...scenario('appointments', [
    ['카페 앞에서', 'trước quán cà phê'], ['역 개찰구 앞에서', 'trước cổng soát vé ở ga'], ['건물 로비에서', 'ở sảnh tòa nhà'], ['회의실 앞에서', 'trước phòng họp'],
    ['도서관 입구에서', 'ở lối vào thư viện'], ['은행 맞은편에서', 'phía đối diện ngân hàng'], ['시장 남문에서', 'ở cổng nam của chợ'], ['지하철 삼 번 출구에서', 'ở lối ra số ba của ga tàu điện ngầm'],
    ['학교 정문에서', 'ở cổng chính của trường'], ['공원 분수 옆에서', 'bên cạnh đài phun nước trong công viên'],
  ], [
    ['그러면 {} 기다릴게요.', 'Vậy tôi sẽ đợi {}.'],
    ['{} 보기로 한 거 맞죠?', 'Mình đã hẹn gặp {} đúng không?'],
  ]),
  ...scenario('school', [
    ['첫 번째 문법', 'mẫu ngữ pháp đầu tiên'], ['마지막 예문', 'ví dụ cuối cùng'], ['오늘 숙제', 'bài tập hôm nay'],
    ['발표 순서', 'thứ tự thuyết trình'], ['과제 제출 방법', 'cách nộp bài tập'], ['수업 자료', 'tài liệu buổi học'],
    ['시험 범위', 'phạm vi kiểm tra'], ['듣기 문제', 'câu hỏi nghe'], ['받침 발음', 'cách phát âm phụ âm cuối'], ['글쓰기 평가 기준', 'tiêu chí đánh giá bài viết'],
  ], [
    ['{}에 대해 질문해도 될까요?', 'Tôi có thể hỏi về {} không ạ?'],
    ['{}부터 확인하고 시작해요.', 'Mình kiểm tra {} trước rồi bắt đầu nhé.'],
    ['{}에 관한 내용을 다시 설명해 주실래요?', 'Bạn có thể giải thích lại phần về {} không ạ?'],
    ['{}에 대한 설명은 어디에서 볼 수 있어요?', 'Tôi có thể xem giải thích về {} ở đâu?'],
  ]),
  ...scenario('school', [
    ['새 단어를 외우', 'học thuộc từ mới'], ['교재를 읽', 'đọc giáo trình'], ['수업 내용을 복습하', 'ôn nội dung buổi học'],
    ['예문을 정리하', 'sắp xếp lại các ví dụ'], ['발음 연습을 하', 'luyện phát âm'], ['과제를 마치', 'làm xong bài tập'],
    ['듣기 파일을 듣', 'nghe tệp âm thanh'], ['답을 확인하', 'kiểm tra đáp án'], ['한 문장씩 따라 읽', 'đọc theo từng câu'], ['글을 고쳐 쓰', 'viết lại bài đã sửa'],
  ], [
    ['오늘은 {}고 나서 쉴 거예요.', 'Hôm nay tôi định nghỉ sau khi {}.'],
    ['{}기 전에 질문이 있어요.', 'Tôi có câu hỏi trước khi {}.'],
  ]),
  ...scenario('work', [
    ['회의 자료를', 'tài liệu họp'], ['견적서를', 'báo giá'], ['일정표를', 'lịch làm việc'], ['신청서를', 'đơn đăng ký'],
    ['업무 일지를', 'nhật ký công việc'], ['수정본을', 'bản đã sửa'], ['보고서 초안을', 'bản nháp báo cáo'],
    ['회의록을', 'biên bản cuộc họp'], ['계약서 사본을', 'bản sao hợp đồng'], ['결제 내역을', 'lịch sử thanh toán'],
  ], [
    ['{} 메일로 보내 드리겠습니다.', 'Tôi sẽ gửi {} qua email ạ.'],
    ['오후 회의 전에 {} 확인해 주시겠어요?', 'Bạn xem giúp {} trước cuộc họp chiều được không?'],
    ['{} 검토한 뒤에 의견을 나누면 좋겠습니다.', 'Tôi nghĩ nên xem lại {} rồi trao đổi ý kiến.'],
    ['어제 보내 드린 {} 받으셨나요?', 'Bạn đã nhận được {} tôi gửi hôm qua chưa ạ?'],
  ]),
  ...scenario('work', [
    ['회의 시작 시간', 'giờ bắt đầu họp'], ['마감일', 'hạn chót'], ['담당자 연락처', 'số liên lạc của người phụ trách'],
    ['자료 제출 기한', 'hạn nộp tài liệu'], ['작업 우선순위', 'thứ tự ưu tiên công việc'], ['다음 단계', 'bước tiếp theo'],
    ['미팅 장소', 'địa điểm cuộc hẹn'], ['출장 일정', 'lịch công tác'], ['이번 주 근무 시간', 'giờ làm việc tuần này'], ['고객 요청 사항', 'các yêu cầu của khách'],
  ], [
    ['{}도 회의에서 확인하면 될까요?', 'Mình xác nhận luôn {} trong cuộc họp được không ạ?'],
    ['{}부터 확인한 다음에 일을 시작합시다.', 'Mình kiểm tra {} trước rồi bắt đầu làm việc nhé.'],
  ]),
  ...scenario('home', [
    ['주방', 'bếp'], ['현관', 'lối vào nhà'], ['거실', 'phòng khách'], ['욕실', 'phòng tắm'], ['세탁실', 'phòng giặt'],
    ['베란다', 'ban công'], ['복도', 'hành lang'], ['지하 창고', 'kho dưới tầng hầm'], ['공용 계단', 'cầu thang chung'], ['주차 구역', 'khu đỗ xe'],
  ], [
    ['{} 쪽 전등이 켜지지 않아요.', 'Đèn phía {} không sáng.'],
    ['{} 청소는 제가 할게요.', 'Tôi sẽ dọn {}.'],
    ['{}에 놓인 물건은 누구 거예요?', 'Đồ để ở {} là của ai?'],
    ['{} 사용 규칙을 알려 주실래요?', 'Bạn có thể cho tôi biết quy định sử dụng {} không ạ?'],
  ]),
  ...scenario('home', [
    ['보증금', 'tiền đặt cọc'], ['월세', 'tiền thuê hằng tháng'], ['관리비', 'phí quản lý'],
    ['주차료', 'tiền đỗ xe'], ['전기 요금', 'tiền điện'], ['수도 요금', 'tiền nước'], ['인터넷 요금', 'phí internet'],
    ['이사 날짜', 'ngày chuyển nhà'], ['계약 종료일', 'ngày kết thúc hợp đồng'], ['수리 비용', 'chi phí sửa chữa'],
  ], [
    ['계약 전에 {}부터 확인하고 싶어요.', 'Tôi muốn kiểm tra {} trước khi ký hợp đồng.'],
    ['{}에 대한 안내를 받을 수 있을까요?', 'Tôi có thể xin thông tin về {} không ạ?'],
  ]),
  ...individual('phone', [
    ['여보세요, 지금 통화 괜찮으세요?', 'A lô, bây giờ bạn có tiện nói chuyện không?'],
    ['잘 안 들려요.', 'Tôi nghe không rõ.'], ['전화가 끊겼어요.', 'Cuộc gọi bị ngắt rồi.'],
    ['다시 전화할게요.', 'Tôi sẽ gọi lại.'], ['그분이 자리에 계세요?', 'Người đó có ở chỗ làm không ạ?'],
    ['지금 전화를 받을 수 없어요.', 'Bây giờ tôi không thể nghe máy.'], ['잠시 연결해 드릴게요.', 'Tôi sẽ nối máy cho bạn, xin đợi chút ạ.'],
    ['나중에 문자로 알려 주세요.', 'Lát nữa báo tôi qua tin nhắn nhé.'],
  ]),
  ...scenario('phone', [
    ['주소를', 'địa chỉ'], ['사진을', 'ảnh'], ['약속 장소를', 'địa điểm hẹn'], ['예약 번호를', 'mã đặt chỗ'], ['새 전화번호를', 'số điện thoại mới'],
    ['입금 계좌를', 'số tài khoản nhận tiền'], ['확인 문자를', 'tin nhắn xác nhận'], ['메뉴 사진을', 'ảnh thực đơn'], ['파일을', 'tệp'], ['링크를', 'đường dẫn'],
  ], [
    ['{} 문자로 보내 주실래요?', 'Bạn nhắn {} cho tôi được không?'],
    ['{} 다시 보내 드릴까요?', 'Tôi có cần gửi lại {} cho bạn không ạ?'],
    ['{} 메시지로 받았어요.', 'Tôi đã nhận {} qua tin nhắn.'],
    ['나중에 {} 확인하고 연락할게요.', 'Lát nữa tôi sẽ xem {} rồi liên lạc.'],
    ['{} 받으면 짧게 답장해 주세요.', 'Khi nhận được {} thì nhắn lại cho tôi một câu nhé.'],
  ]),
  ...individual('health', [
    ['목이 따끔거려요.', 'Tôi bị rát họng.'], ['어제부터 열이 나요.', 'Tôi bị sốt từ hôm qua.'],
    ['속이 메스꺼워요.', 'Tôi thấy buồn nôn.'], ['발목을 삐었어요.', 'Tôi bị trẹo mắt cá chân.'],
    ['이 약은 하루에 몇 번 먹어요?', 'Thuốc này uống mấy lần mỗi ngày?'],
    ['식사 전과 식사 후 중 언제 먹어요?', 'Tôi uống trước hay sau khi ăn ạ?'],
    ['복용 중인 약이 있어요.', 'Tôi đang dùng thuốc khác.'], ['예약 없이 진료를 받을 수 있어요?', 'Tôi có thể khám mà không đặt trước không?'],
  ]),
  ...scenario('health', [
    ['두통', 'đau đầu'], ['기침', 'ho'], ['발열', 'sốt'], ['어지러움', 'chóng mặt'], ['콧물', 'sổ mũi'],
    ['목 통증', 'đau họng'], ['허리 통증', 'đau lưng'], ['손목 통증', 'đau cổ tay'], ['메스꺼움', 'buồn nôn'], ['재채기', 'hắt hơi'],
  ], [
    ['{} 때문에 병원에 왔어요.', 'Tôi đến bệnh viện vì bị {}.'],
    ['어제부터 {} 증상이 있어요.', 'Tôi có triệu chứng {} từ hôm qua.'],
    ['{} 증상이 심해지면 어디로 연락하면 돼요?', 'Nếu {} nặng hơn thì tôi cần liên hệ ở đâu?'],
    ['{} 증상도 예약할 때 말씀드려야 하나요?', 'Khi đặt lịch tôi có cần báo thêm triệu chứng {} không ạ?'],
  ]),
  ...scenario('services', [
    ['계좌를 만들', 'mở tài khoản'], ['해외로 송금하', 'chuyển tiền ra nước ngoài'], ['돈을 환전하', 'đổi tiền'],
    ['등기 우편을 보내', 'gửi thư bảo đảm'], ['해외로 소포를 보내', 'gửi bưu kiện ra nước ngoài'], ['은행 카드를 재발급받', 'xin cấp lại thẻ ngân hàng'],
    ['통장 내역을 출력하', 'in giao dịch tài khoản'], ['우표를 사', 'mua tem'], ['소포를 받으러 가', 'đi lấy bưu kiện'], ['주소를 변경하', 'đổi địa chỉ'],
  ], [
    ['{}기 전에 준비해야 할 게 있어요?', 'Tôi cần chuẩn bị gì trước khi {}?'],
    ['오늘 {}고 싶은데 몇 시까지 가면 될까요?', 'Hôm nay tôi muốn {}. Tôi tới trước mấy giờ thì được ạ?'],
    ['{}기 어려우면 어디에 문의하면 되나요?', 'Nếu gặp khó khi {} thì tôi cần hỏi ở đâu ạ?'],
  ]),
  ...scenario('services', [
    ['이 소포', 'bưu kiện này'], ['반품 상자', 'kiện hàng gửi trả'], ['이 서류', 'giấy tờ này'], ['이 편지', 'bức thư này'], ['이 선물', 'món quà này'],
    ['작은 상자', 'chiếc hộp nhỏ'], ['옷이 든 봉투', 'túi đựng quần áo'], ['책이 든 상자', 'hộp sách'], ['이 엽서', 'bưu thiếp này'], ['이 계약서', 'hợp đồng này'],
  ], [
    ['{} 보내면 언제 도착할까요?', 'Gửi {} thì khi nào đồ sẽ tới ạ?'],
    ['{}의 배송비가 얼마예요?', 'Phí vận chuyển {} là bao nhiêu?'],
    ['{} 보내기 전에 다시 포장해야 하나요?', 'Tôi có cần đóng gói lại {} trước khi gửi không?'],
  ]),
  ...scenario('leisure', [
    ['영화를 보', 'xem phim'], ['자전거를 타', 'đạp xe'], ['전시를 보', 'xem triển lãm'], ['농구를 하', 'chơi bóng rổ'], ['공원을 산책하', 'đi dạo trong công viên'],
    ['보드게임을 하', 'chơi board game'], ['노래를 부르', 'hát'], ['사진을 찍', 'chụp ảnh'], ['박물관에 가', 'đi bảo tàng'], ['등산을 하', 'leo núi'],
  ], [
    ['시간 되면 같이 {}고 올래요?', 'Nếu rảnh, bạn muốn đi {} cùng tôi không?'],
    ['저는 주말에 보통 {}고 쉬어요.', 'Cuối tuần tôi thường {} rồi nghỉ ngơi.'],
    ['요즘 {}고 나면 기분이 좋아요.', 'Dạo này sau khi {} tôi thấy tâm trạng tốt hơn.'],
    ['쉬는 날에 {}고 싶어요.', 'Ngày nghỉ tôi muốn {}.'],
  ]),
  ...scenario('leisure', [
    ['영화관', 'rạp chiếu phim'], ['야외 공연장', 'sân khấu ngoài trời'], ['수영장', 'hồ bơi'], ['체육관', 'nhà thể thao'],
    ['공방', 'xưởng thủ công'], ['미술관', 'bảo tàng mỹ thuật'], ['게임 카페', 'quán cà phê trò chơi'], ['노래방', 'quán karaoke'],
    ['농구장', 'sân bóng rổ'], ['산책로', 'đường đi dạo'],
  ], [
    ['이번에 새로 생긴 {}에 가 봤어요?', 'Bạn đã thử đến {} mới mở chưa?'],
    ['토요일에 {}에 같이 가요.', 'Thứ Bảy mình đi {} cùng nhau nhé.'],
  ]),
  ...individual('problems', [
    ['길을 잃어버렸어요.', 'Tôi bị lạc đường.'], ['도와주실 수 있어요?', 'Bạn có thể giúp tôi không?'],
    ['충전기를 빌릴 수 있어요?', 'Tôi có thể mượn bộ sạc không?'], ['엘리베이터가 작동하지 않아요.', 'Thang máy không hoạt động.'],
    ['지갑을 어디에 뒀는지 모르겠어요.', 'Tôi không nhớ đã để ví ở đâu.' ], ['이 기계를 어떻게 써요?', 'Tôi dùng cái máy này thế nào?'],
    ['인터넷 연결이 자꾸 끊겨요.', 'Kết nối internet cứ bị ngắt.'], ['제가 잘못 누른 것 같아요.', 'Hình như tôi bấm nhầm.'],
  ]),
  ...scenario('problems', [
    ['출입문 비밀번호', 'mật khẩu cửa ra vào'], ['인터넷 연결', 'kết nối internet'], ['객실 잠금 장치', 'khóa phòng'],
    ['카드 결제', 'thanh toán bằng thẻ'], ['승차권 발급', 'việc in vé lên xe'], ['짐 보관함', 'tủ gửi hành lý'],
    ['전기 콘센트', 'ổ cắm điện'], ['난방 조절기', 'bộ chỉnh nhiệt'], ['정수기', 'máy lọc nước'], ['사물함 열쇠', 'chìa khóa tủ đồ'],
  ], [
    ['{}에 문제가 생겼어요.', '{} gặp trục trặc rồi.'],
    ['{}부터 점검해 주실 수 있어요?', 'Bạn kiểm tra {} trước giúp tôi được không?'],
    ['{} 문제는 어디에 문의하면 되나요?', 'Tôi nên hỏi ở đâu về trục trặc với {}?'],
    ['아까도 같은 {} 문제가 있었어요.', 'Lúc nãy cũng xảy ra trục trặc tương tự với {}.'],
  ]),
  ...scenario('problems', [
    ['가방을', 'túi xách'], ['지갑을', 'ví'], ['여권을', 'hộ chiếu'], ['교통 카드를', 'thẻ giao thông'], ['열쇠를', 'chìa khóa'],
    ['안경을', 'kính'], ['휴대 전화를', 'điện thoại'], ['우산을', 'ô'], ['이어폰을', 'tai nghe'], ['모자를', 'mũ'],
  ], [
    ['이 근처에서 {} 잃어버렸어요.', 'Tôi làm mất {} ở gần đây.'],
    ['혹시 {} 보셨어요?', 'Bạn có thấy {} không ạ?'],
    ['누가 {} 맡겨 놓고 갔나요?', 'Có ai gửi lại {} ở đây không ạ?'],
  ]),
];
