import type {UnitContent} from '../unit-content.ts';
import {t9Examples, t9GrammarManifest} from '../manifest/topik1-t9.ts';
import {buildTopikUnit, translate as tr} from './lesson-template.ts';
import type {AssessmentSpec, LessonSpec} from './lesson-template.ts';

// Source declarations: unit, lessons, practice, assessments, days, tests, quests.
const ask = (text:string) => `Viết câu hỏi bằng chữ Hangul (câu lịch sự kết thúc bằng -요), đủ tiểu từ theo mẫu: “${text}”`;
const order = (text:string) => `Viết bằng chữ Hangul (câu lịch sự kết thúc bằng -요), dùng mẫu xin món trực tiếp, bỏ tiểu từ tân ngữ: “${text}”`;
const shop = '백화점 신발 가격표\n구두 한 켤레: 사만 원 / 운동화: 삼만 원\n슬리퍼: 오천 원 / 부츠: 오만 원 / 샌들: 이만 원\n계산대: 카드 · 현금 · 상품권\n오늘은 할인이 있어요. 잔돈이 없어요.';
const receipt = '가게 영수증\n운동화 한 켤레: 이만 원 / 양말 한 켤레: 삼천 원\n현금: 삼만 원 / 거스름돈: 칠천 원';
const lunch = '식당 메뉴판\n점심: 비빔밥 팔천 원 / 김치찌개 구천 원 / 김밥 삼천 원 / 국수 오천 원\n저녁 음식: 불고기 · 냉면 · 만두 · 떡볶이 · 라면';
const cafe = '카페 메뉴\n홍차: 사천 원 / 탄산수: 이천 원 / 두유: 삼천 원\n요구르트: 천 원 / 레모네이드: 오천 원';
const deli = '식당 메뉴판\n우동: 칠천 원 / 햄버거: 육천 원 / 피자: 만 원\n샐러드: 오천 원 / 샌드위치: 사천 원';
const groceries = '시장 가격표\n돼지고기: 만 원 / 소고기: 이만 원 / 닭고기: 오천 원\n생선: 사천 원 / 새우: 이천 원 / 버섯: 천 원\n양파 · 당근: 한 개에 오백 원 / 오렌지 · 레몬: 한 개에 천오백 원';

const specs:readonly LessonSpec[] = [
  {
    slug:'menu',title:'Đọc thực đơn món Hàn',en:'Reading a Korean menu',skill:'reading',
    goal:'Nhận biết tên món và xác định món có trên thực đơn của một quán.',
    rule:'메뉴 có thể chỉ thực đơn hoặc món trong thực đơn. 메뉴판 là bảng hay quyển thực đơn. 메뉴판에 N이/가 있어요 cho biết có món N trên thực đơn; 오늘의 메뉴 là thực đơn hôm nay.',
    lecture:'Ở cửa quán bạn thấy tên các món xếp thành từng dòng. Hãy tìm tên món ở đầu dòng trước khi đọc giá. Cơm trộn và cơm cuộn đều có chữ chỉ cơm, nhưng đó là hai món khác nhau. Mì sợi và canh kim chi cũng có tên riêng. Nếu muốn biết quán có món nào, hãy dùng mẫu hỏi có hay không đã học. Người trả lời có thể nhắc lại tên món để tránh nhầm. Thử hỏi về một món cụ thể rồi đối chiếu câu trả lời với bảng của quán.',
    examples:t9Examples.menu,chat:[['김밥이 있어요?','Quán có cơm cuộn không?'],['네 김밥이 있어요','Vâng, có cơm cuộn.']],
    mistakes:[['김밥을 있어요','김밥이 있어요','Món có trên thực đơn là chủ ngữ của 있어요 nên dùng 이 sau 김밥.'],['메뉴판에서 국수가 있어요','메뉴판에 국수가 있어요','Khi nói một món có trên thực đơn, dùng 에 để nêu nơi món được ghi.']],
    choices:[
      ['Món nào là cơm trộn?',['비빔밥','김밥','국수'],0,'비빔밥 là cơm trộn, 김밥 là cơm cuộn.'],
      ['Chọn thứ bạn cầm để xem danh sách món.',['음식','메뉴판','김치찌개'],1,'메뉴판 là tờ, bảng hoặc quyển thực đơn.'],
      ['오늘의 메뉴 mang nghĩa gì?',['giá ngày mai','giờ mở cửa','thực đơn hôm nay'],2,'오늘의 bổ nghĩa cho 메뉴.'],
      ['김치찌개 và 국수 lần lượt là gì?',['canh kim chi và mì sợi','mì sợi và cơm cuộn','cơm trộn và canh kim chi'],0,'Tên thứ nhất chỉ món canh, tên thứ hai chỉ món mì.'],
    ],
    types:[[tr('Trên thực đơn có cơm cuộn.'),'메뉴판에 김밥이 있어요','메뉴판에 nêu nơi có tên món.'],[tr('Món ăn này là cơm trộn.'),'이 음식은 비빔밥이에요','Kết thúc bằng copula sau 비빔밥.'],[tr('Đó là thực đơn hôm nay.'),'그것은 오늘의 메뉴예요','오늘의 đứng trước 메뉴.'],[order('Cho tôi canh kim chi.'),'김치찌개 주세요','Tên món đứng trước 주세요.']],
    review:[[tr('Theo bảng giày, mặt hàng nào giá năm mươi nghìn won? Viết tên món và đuôi “là”.'),'부츠예요','Giá 오만 원 ghi cho bốt.',undefined,shop],[tr('Theo biên lai, khách được trả lại bao nhiêu? Chỉ viết số bằng chữ, đơn vị và đuôi lịch sự.'),'칠천 원이에요','Ba mươi nghìn trừ hai mươi ba nghìn còn bảy nghìn.',undefined,receipt]],
  },
  {
    slug:'want-food',title:'Nói món mình muốn ăn',en:'Saying what you want to eat',skill:'grammar',
    goal:'Nêu mong muốn của mình bằng gốc động từ + 고 싶어요.',
    rule:'Bỏ 다 của động từ, gắn 고 vào gốc rồi viết cách trước 싶어요. 먹다 → 먹고 싶어요. Dùng mẫu này để nói mong muốn của mình hoặc hỏi mong muốn của người nghe. Câu chỉ nêu mong muốn; để đặt món trực tiếp, dùng N 주세요.',
    lecture:'Khi bạn đang xem thực đơn với một người bạn, bạn có thể nói món mình muốn ăn trước khi gọi nhân viên. Động từ ăn nối với một phần diễn tả mong muốn. Không chia động từ ăn sang dạng lịch sự trước rồi mới nối. Đuôi lịch sự nằm ở cuối cụm chỉ mong muốn. Nếu cả hai hiểu đang nói về ai thì có thể lược chủ đề. Trong các câu dịch có yêu cầu nêu tôi, giữ chủ đề ở đầu câu. Đọc lại câu và so với lời xin món trực tiếp đã gặp ở quầy hàng.',
    examples:t9Examples['want-food'],chat:[['만두를 먹고 싶어요?','Bạn muốn ăn mandu không?'],['네 만두를 먹고 싶어요','Có, tôi muốn ăn mandu.']],
    mistakes:[['먹어요고 싶어요','먹고 싶어요','Gắn 고 vào gốc 먹 rồi mới kết thúc cụm với dạng lịch sự 싶어요.'],['불고기를 싶어요','불고기를 먹고 싶어요','Nêu hành động muốn làm với món ăn. Trong câu này động từ cần có là 먹다, dạng nối 먹고.']],
    choices:[
      ['Tôi muốn ăn mì lạnh. Chọn đúng câu.',['냉면을 먹어요','냉면을 먹고 싶어요','라면을 먹고 싶어요'],1,'냉면 là mì lạnh, 먹고 싶어요 nói mong muốn.'],
      ['Món nào là bánh gạo xào sốt?',['불고기','만두','떡볶이'],2,'떡볶이 là bánh gạo xào với sốt.'],
      ['Cụm 불고기를 먹고 싶어요 cho biết gì?',['Người nói muốn ăn bulgogi.','Người nói bán bulgogi.','Người nghe đang nấu bulgogi.'],0,'Dạng 고 싶어요 nêu mong muốn của người nói.'],
      ['Chọn cặp mì ăn liền rồi bánh mandu.',['냉면 라면','라면 만두','만두 불고기'],1,'라면 là mì ăn liền; 만두 là bánh có nhân.'],
    ],
    types:[[tr('Tôi muốn ăn mì lạnh. Giữ chủ đề tôi.'),'저는 냉면을 먹고 싶어요','먹고 đứng trước 싶어요.'],[tr('Tôi muốn ăn mandu. Giữ chủ đề tôi.'),'저는 만두를 먹고 싶어요','Gắn 를 sau 만두.'],[ask('Bạn muốn ăn bánh gạo xào sốt không? Bỏ chủ đề.'),'떡볶이를 먹고 싶어요','Câu hỏi hướng đến mong muốn của người nghe.','question'],[tr('Tôi muốn ăn mì ăn liền. Giữ chủ đề tôi.'),'저는 라면을 먹고 싶어요','라면 có patchim, dùng 을.']],
    review:[[tr('Theo bảng giày, mua một đôi giày tây cần bao nhiêu tiền? Chỉ viết tiền bằng chữ và đuôi lịch sự.'),'사만 원이에요','Giày tây ở dòng 구두.',undefined,shop],[order('Cho tôi một đôi xăng đan kia.'),'저 샌들 한 켤레 주세요','Dùng đơn vị đôi sau tên giày.']],
  },
  {
    slug:'want-drink',title:'Hỏi bạn muốn uống gì',en:'Asking about drinks',skill:'grammar',
    goal:'Dùng 마시고 싶어요 để hỏi và trả lời về đồ uống.',
    rule:'마시다 bỏ 다 còn 마시. Gắn 고 cho 마시고 싶어요. Hỏi lựa chọn bằng 뭐 마시고 싶어요? Có thể hỏi về một món nhất định bằng N을/를 마시고 싶어요? Đáp bằng thứ mình muốn uống.',
    lecture:'Hai người ngồi ở quán, một người đọc tên đồ uống, người kia chọn. Nếu chưa biết họ thích món nào, hỏi mở họ muốn uống gì. Nếu chỉ muốn kiểm tra một lựa chọn, nêu món đó trong câu hỏi. Khi trả lời câu hỏi mở, hãy nêu tên đồ uống thay vì chỉ nói vâng. Lưu ý dạng nối của động từ uống giữ nguyên gốc như khi tra từ điển, dù dạng lịch sự độc lập của nó có sự rút gọn. Đọc từng cặp hỏi đáp và đổi đồ uống để luyện phản xạ.',
    examples:t9Examples['want-drink'],chat:[['뭐 마시고 싶어요?','Bạn muốn uống gì?'],['두유를 마시고 싶어요','Tôi muốn uống sữa đậu nành.']],
    mistakes:[['마셔요고 싶어요','마시고 싶어요','Sau gốc 마시, nối 고 trực tiếp. Không đặt đuôi câu lịch sự trước 고.'],['홍차를 먹고 싶어요','홍차를 마시고 싶어요','Khi bài hỏi muốn uống trà, dùng động từ chỉ việc uống là 마시다 để diễn đạt đúng mục tiêu.']],
    choices:[
      ['Đồ uống nào là sữa đậu nành?',['요구르트','홍차','두유'],2,'두유 là sữa làm từ đậu nành.'],
      ['Chọn câu hỏi mở người kia muốn uống gì.',['뭐 마시고 싶어요?','뭐 먹고 싶어요?','홍차가 있어요?'],0,'뭐 hỏi tên đồ uống, 마시고 싶어요 hỏi mong muốn.'],
      ['Chọn tên nước có ga rồi đến nước chanh pha.',['홍차 두유','탄산수 레모네이드','레모네이드 요구르트'],1,'Chọn đúng loại đồ uống và thứ tự.'],
      ['요구르트를 마시고 싶어요 là mong muốn nào?',['uống trà đen','uống sữa đậu nành','uống sữa chua'],2,'요구르트 trong tình huống này là sữa chua uống.'],
    ],
    types:[[tr('Tôi muốn uống trà đen. Giữ chủ đề tôi.'),'저는 홍차를 마시고 싶어요','마시다 giữ nguyên gốc 마시 khi nối 고.'],[ask('Bạn muốn uống nước có ga không? Bỏ chủ đề.'),'탄산수를 마시고 싶어요','Đặt tên đồ uống trước động từ.','question'],[tr('Tôi muốn uống nước chanh pha. Giữ chủ đề tôi.'),'저는 레모네이드를 마시고 싶어요','레모네이드 kết thúc bằng nguyên âm, thêm 를.'],[tr('Tôi muốn uống sữa đậu nành. Bỏ chủ đề.'),'두유를 마시고 싶어요','Dùng đúng động từ uống.']],
    review:[[tr('Theo thực đơn, món trưa nào giá tám nghìn won? Viết tên món và đuôi “là”.'),'비빔밥이에요','Tra hàng có giá 팔천 원.',undefined,lunch],[tr('Theo biên lai, khách đã đưa bao nhiêu tiền mặt? Chỉ viết tiền bằng chữ và đuôi lịch sự.'),'삼만 원이에요','Đọc dòng 현금, phân biệt với số tiền thối lại.',undefined,receipt]],
  },
  {
    slug:'short-negative',title:'Nói không ăn, không uống với 안',en:'Short negation',skill:'grammar',
    goal:'Đặt phó từ 안 trước động từ đơn để phủ định hành động.',
    rule:'N을/를 안 먹어요 = không ăn N; N을/를 안 마셔요 = không uống N. Viết phó từ 안 cách động từ. Ở đây 안 không phải danh từ chỉ bên trong như trong 상자 안에. Chỉ luyện động từ đơn ăn và uống ở bài này.',
    lecture:'Một người có thể không ăn một món, nhưng điều đó chưa cho biết họ đánh giá món dở hay họ không thể ăn nó. Câu đang học chỉ phủ định hành động. Tên món và tiểu từ tân ngữ vẫn giữ nguyên. Chèn một từ ngắn ngay trước động từ đã chia và ngắt chữ giữa chúng khi viết. Hãy đối chiếu câu nói ăn salad với câu nói không ăn pizza. Khi nghe, chú ý tiếng ngắn ngay trước động từ vì bỏ sót tiếng đó sẽ đảo ngược ý nghĩa của cả câu.',
    examples:t9Examples['short-negative'],chat:[['피자를 먹어요?','Bạn ăn pizza không?'],['아니요 피자를 안 먹어요','Không, tôi không ăn pizza.']],
    mistakes:[['우동을 먹어요 안','우동을 안 먹어요','Phó từ phủ định đứng trước động từ đã chia trong mẫu ngắn này.'],['샐러드를 안 마셔요','샐러드를 안 먹어요','Với món salad trong thực đơn này, động từ thích hợp để phủ định việc ăn là 먹어요.']],
    choices:[
      ['Tôi không ăn bánh mì kẹp. Chọn câu đúng.',['샌드위치를 안 먹어요','샌드위치를 먹어요','샐러드를 안 먹어요'],0,'안 phủ định đúng hành động ăn và tên món là 샌드위치.'],
      ['우동 và 샐러드 lần lượt là gì?',['pizza và salad','mì udon và salad','bánh mì và mì udon'],1,'우동 là mì udon; 샐러드 là salad.'],
      ['Chọn câu phủ định việc uống nước có ga.',['탄산수를 마셔요','탄산수를 먹고 싶어요','탄산수를 안 마셔요'],2,'Đặt 안 trước 마셔요.'],
      ['Đâu là tên pizza rồi đến hamburger?',['피자 햄버거','우동 피자','햄버거 샌드위치'],0,'Giữ đúng thứ tự hai món ăn.'],
    ],
    types:[[tr('Tôi không ăn hamburger. Giữ chủ đề tôi, dùng phủ định ngắn.'),'저는 햄버거를 안 먹어요','안 đứng ngay trước 먹어요.'],[tr('Bạn tôi không ăn pizza. Dùng phủ định ngắn.'),'친구는 피자를 안 먹어요','Dùng 안 trước động từ ăn.'],[tr('Tôi không uống nước chanh pha. Giữ chủ đề tôi, dùng phủ định ngắn.'),'저는 레모네이드를 안 마셔요','Phủ định việc uống bằng 안 마셔요.'],[tr('Tôi không ăn mì udon. Bỏ chủ đề, dùng phủ định ngắn.'),'우동을 안 먹어요','우동 có patchim nên gắn 을.']],
    review:[[tr('Theo thực đơn đồ uống, món giá một nghìn won là gì? Viết tên món và đuôi “là”.'),'요구르트예요','Tìm dòng ghi 천 원.',undefined,cafe],[tr('Theo thực đơn, món trưa nào giá chín nghìn won? Viết tên món và đuôi “là”.'),'김치찌개예요','Đọc đúng hàng của canh kim chi.',undefined,lunch]],
  },
  {
    slug:'long-negative',title:'Phủ định bằng 지 않아요',en:'Long negation',skill:'grammar',
    goal:'Đổi giữa hai mẫu phủ định và viết đúng phần nối sau gốc động từ.',
    rule:'먹다 → 먹지 않아요; 마시다 → 마시지 않아요. Viết 지 liền gốc động từ, rồi tách trước 않아요. Khi nói không ăn hoặc không uống, hai mẫu 안 먹어요 / 먹지 않아요 và 안 마셔요 / 마시지 않아요 đều dùng được. Đề ghi rõ mẫu cần luyện.',
    lecture:'Bạn đã biết đưa từ phủ định ra trước động từ. Tiếng Hàn còn có cách phủ định đặt phần phủ định phía sau. Hãy bắt đầu bằng gốc từ điển, thêm phần nối rồi kết thúc bằng từ phủ định lịch sự. Không cần thêm một tiếng phủ định ở đầu nữa. Khi so sánh hai câu, kiểm tra xem chúng có cùng người, cùng món và cùng hành động hay không. Một câu nói bạn không ăn tôm khác với câu nói bạn không muốn ăn tôm. Bài này chỉ yêu cầu phủ định hành động.',
    examples:t9Examples['long-negative'],chat:[['생선을 먹어요?','Bạn có ăn cá không?'],['아니요 생선을 먹지 않아요','Không, tôi không ăn cá.']],
    mistakes:[['돼지고기를 먹어요지 않아요','돼지고기를 먹지 않아요','Phần nối 지 gắn vào gốc 먹, không gắn vào dạng lịch sự đã có đuôi 요.'],['두유를 마셔지 않아요','두유를 마시지 않아요','Lấy nguyên dạng 마시다 để tìm gốc 마시, rồi nối 지 và tách trước 않아요.']],
    choices:[
      ['Chọn câu phủ định dài cho thịt bò.',['소고기를 먹어요','소고기를 먹지 않아요','돼지고기를 먹지 않아요'],1,'Đúng cả tên nguyên liệu 소고기 lẫn dạng phủ định dài.'],
      ['새우 và 버섯 lần lượt là gì?',['cá và tôm','nấm và cá','tôm và nấm'],2,'새우 là tôm, 버섯 là nấm.'],
      ['Câu nào có nghĩa giống 생선을 안 먹어요?',['생선을 먹지 않아요','닭고기를 먹지 않아요','생선을 먹어요'],0,'Hai dạng phủ định có cùng nghĩa trong tình huống này.'],
      ['Đâu là cặp thịt lợn rồi thịt gà?',['소고기 생선','돼지고기 닭고기','닭고기 돼지고기'],1,'돼지고기 là thịt lợn và 닭고기 là thịt gà.'],
    ],
    types:[[tr('Tôi không ăn tôm. Giữ chủ đề tôi, dùng phủ định dài.'),'저는 새우를 먹지 않아요','Gắn 지 vào gốc 먹.'],[tr('Bạn tôi không ăn nấm. Dùng phủ định dài.'),'친구는 버섯을 먹지 않아요','버섯 có patchim, gắn 을.'],[tr('Tôi không uống trà đen. Giữ chủ đề tôi, dùng phủ định dài.'),'저는 홍차를 마시지 않아요','Dùng 마시지 trước 않아요.'],[tr('Tôi không ăn thịt bò. Bỏ chủ đề, dùng phủ định dài.'),'소고기를 먹지 않아요','Giữ động từ ở dạng nối 먹지.']],
    review:[[tr('Theo thực đơn, món năm nghìn won là gì? Viết tên món và đuôi “là”.'),'샐러드예요','Tìm mục giá 오천 원 trong thực đơn.',undefined,deli],[tr('Theo bảng đồ uống, món nào giá hai nghìn won? Viết tên món và đuôi “là”.'),'탄산수예요','Tra đơn giá cạnh tên nước có ga.',undefined,cafe]],
  },
  {
    slug:'taste',title:'Nói món ngon, dở hoặc cay',en:'Describing taste',skill:'grammar',
    goal:'Phân biệt nhận xét về hương vị với hành động ăn; nhận ra 매워요 là dạng của 맵다.',
    rule:'맛 là vị. 맛있다 → 맛있어요 (ngon), 맛없다 → 맛없어요 (dở). Mỗi tính từ viết thành một từ. 맵다 → 매워요 nghĩa là cay; gốc có ㅂ đổi dạng trước đuôi nguyên âm ở từ này. Cay và ngon diễn tả hai đặc điểm khác nhau.',
    lecture:'Hai người có thể cùng thấy một món cay nhưng có ý kiến khác nhau về chuyện món ấy ngon hay dở. Khi nghe, hãy tách nhận xét về độ cay ra khỏi nhận xét chung về hương vị. Từ chỉ vị cũng có thể đi với tiểu từ để thành một cụm, trong khi hai tính từ ngon và dở được viết liền. Riêng từ chỉ cay có dạng lịch sự khác với cách ghép đều đặn đã học. Ở đây bạn chỉ cần nhận ra dạng nghe được và nguyên dạng tương ứng; không cần tự suy ra cách chia của mọi từ có cùng phụ âm cuối.',
    examples:t9Examples.taste,chat:[['이 카레는 매워요?','Món cà ri này cay không?'],['네 매워요','Có, cay.']],
    mistakes:[['고추가 맵어요','고추가 매워요','Dạng lịch sự của tính từ 맵다 là 매워요. Ghi nhớ cặp này để nhận diện khi nghe.'],['이 카레를 맛있어요','이 카레가 맛있어요','카레 là món mang đặc điểm ngon, nên đánh dấu chủ ngữ bằng 가 trong câu này.']],
    choices:[
      ['Bạn nghe 매워요. Từ tra trong từ điển là gì?',['맛없다','맛있다','맵다'],2,'매워요 là dạng lịch sự của 맵다.'],
      ['이 카레는 맛없어요 có nghĩa gì?',['Cà ri này dở.','Cà ri này ngon.','Cà ri này đắt.'],0,'맛없어요 nhận xét món không ngon.'],
      ['Từ nào trong 고추의 맛 có nghĩa là hương vị?',['고추','맛','카레'],1,'맛 là vị; 고추 là ớt.'],
      ['Bạn nhận xét về 맛 của món cá. Chọn lời khen ngon.',['생선이 매워요','생선이 맛없어요','생선이 맛있어요'],2,'맛있어요 dùng để khen ngon.'],
    ],
    types:[[tr('Món cà ri này ngon. Nêu món làm chủ đề.'),'이 카레는 맛있어요','맛있어요 là một tính từ.'],[tr('Món ăn đó dở. Nêu món làm chủ đề.'),'그 음식은 맛없어요','맛없어요 diễn tả món không ngon.'],[tr('Ớt này ngon. Dùng tiểu từ chủ ngữ.'),'이 고추가 맛있어요','고추 kết thúc bằng nguyên âm, gắn 가.'],[tr('Mì lạnh ngon. Dùng tiểu từ chủ ngữ.'),'냉면이 맛있어요','냉면 có patchim, thêm 이.']],
    review:[[tr('Theo bảng chợ, nguyên liệu có giá cao nhất là gì? Trả lời bằng tên và đuôi “là”.'),'소고기예요','Trong sáu mức giá, 이만 원 là cao nhất.',undefined,groceries],[tr('Tôi không ăn bánh mì kẹp. Bỏ chủ đề, dùng phủ định ngắn.'),'샌드위치를 안 먹어요','Ôn vị trí của 안 trước động từ.']],
  },
  {
    slug:'portions',title:'Gọi theo suất, bát và đĩa',en:'Ordering portions',skill:'grammar',
    goal:'Dùng số Hán-Hàn với 인분 và số thuần Hàn với 그릇, 접시.',
    rule:'인분 đếm suất theo người: 일 인분, 이 인분. 그릇 đếm bát; 접시 đếm đĩa: 한 그릇, 두 접시. Đặt tên món trước số và đơn vị, rồi thêm 주세요. 국 là canh, 찌개 là canh hầm, 반찬 là món ăn kèm.',
    lecture:'Thực khách có thể gọi hai suất thịt để chia nhau, một bát mì riêng và một đĩa bánh để giữa bàn. Tiếng Hàn chọn số theo đơn vị đang đếm. Khi tính phần theo người, dùng hệ số đã học để đọc tiền. Với bát và đĩa, chuyển về hệ số dùng khi đếm đồ vật. Khi nghe, hãy nhận ra đơn vị trước rồi đối chiếu lại số. Một người gọi hai suất chưa chắc bàn có hai khách. Trả lời câu hỏi theo số suất trên phiếu gọi món, đừng tự suy ra thêm số người.',
    examples:t9Examples.portions,chat:[['불고기 몇 인분이에요?','Bulgogi mấy suất ạ?'],['삼 인분 주세요','Cho tôi ba suất.']],
    mistakes:[['불고기 두 인분 주세요','불고기 이 인분 주세요','Khi đếm suất với 인분 trong mẫu chuẩn, hai dùng số Hán-Hàn 이.'],['국수 이 그릇 주세요','국수 두 그릇 주세요','Khi gọi hai bát mì, dùng dạng định từ thuần Hàn 두 trước 그릇.']],
    choices:[
      ['Chọn lời gọi hai đĩa mandu.',['만두 두 접시 주세요','찌개 이 인분 주세요','만두 한 접시 주세요'],0,'Hai đĩa là 두 접시.'],
      ['Món ăn kèm với cơm gọi là gì?',['국','반찬','찌개'],1,'반찬 chỉ món ăn kèm dùng với cơm.'],
      ['Muốn gọi ba suất thịt bò, điền số vào 소고기 ___ 인분 주세요.',['셋','세','삼'],2,'인분 đi với số Hán-Hàn 삼.'],
      ['국 한 그릇 là lượng nào?',['một bát canh','một đĩa rau','một suất thịt'],0,'그릇 đếm số bát và 국 là canh.'],
    ],
    types:[[order('Cho tôi hai bát mì sợi.'),'국수 두 그릇 주세요','Hai trước 그릇 là 두.'],[order('Cho tôi ba đĩa mandu.'),'만두 세 접시 주세요','Ba trước 접시 là 세.'],[order('Cho tôi một suất bulgogi.'),'불고기 일 인분 주세요','Một suất theo người là 일 인분.'],[order('Cho tôi món ăn kèm đó.'),'그 반찬 주세요','Dùng 그 trước 반찬.']],
    review:[[tr('Theo bảng chợ, loại hải sản giá hai nghìn won là gì? Viết tên và đuôi “là”.'),'새우예요','Tra mức giá 이천 원.',undefined,groceries],[tr('Cà ri đó dở. Dùng tiểu từ chủ ngữ.'),'그 카레가 맛없어요','Dùng 맛없어요 cho nhận xét dở.']],
  },
  {
    slug:'table',title:'Xin đồ dùng tại bàn ăn',en:'At the restaurant table',skill:'speaking',
    goal:'Đọc nội dung một bàn gọi, xin thìa, đũa, khăn ăn, cốc hoặc đĩa riêng.',
    rule:'Dùng N 주세요 để xin đồ; N이/가 없어요 để báo đang thiếu món gì. 앞접시 là đĩa nhỏ riêng để lấy thức ăn từ món chung. 물컵 là cốc uống nước; xin cốc bằng 물컵 주세요, còn xin nước bằng 물 주세요.',
    lecture:'Nhân viên mang ra một đĩa thức ăn chung cho cả bàn. Bạn đã có thìa nhưng còn thiếu đũa và cần một đĩa riêng để lấy thức ăn. Hãy xin đúng đồ dùng, có thể nêu hai thứ trong một lượt lời bằng tiểu từ nối đã học. Nếu chỉ muốn một cốc rỗng, gọi tên cái cốc. Nếu muốn nước uống, gọi tên đồ uống. Trong đoạn hội thoại, nghe xem người nói đang báo thiếu đồ hay đang trực tiếp yêu cầu nhân viên mang đồ lên; hai cách nói giúp xử lý cùng một tình huống nhưng có nghĩa khác nhau.',
    examples:t9Examples.table,chat:[['물컵이 있어요?','Có cốc uống nước không ạ?'],['네 여기 있어요','Vâng, ở đây ạ.']],
    mistakes:[['물 주세요','물컵 주세요','Khi cần một chiếc cốc để dùng, hãy xin 물컵. Nếu gọi 물, người nghe hiểu bạn muốn nước.'],['앞접시 둘 개 주세요','앞접시 두 개 주세요','Với hai chiếc đĩa riêng, số hai đứng trước đơn vị 개 ở dạng 두.']],
    choices:[
      ['Muốn xin thìa, chọn tên đúng.',['젓가락','숟가락','냅킨'],1,'숟가락 là thìa; 젓가락 là đũa.'],
      ['Trên bàn ở quán, 앞접시 dùng để làm gì?',['để đựng hóa đơn','để rót nước uống','để lấy phần ăn riêng'],2,'Đó là đĩa nhỏ riêng của thực khách.'],
      ['Chọn lời xin khăn giấy ăn.',['냅킨 주세요','젓가락 주세요','물컵 주세요'],0,'냅킨 là khăn giấy dùng trong bữa ăn.'],
      ['Điểm khác nhau giữa 물컵 và 물 là gì?',['cốc và đĩa','cốc uống nước và nước','đĩa và nước'],1,'Từ ghép 물컵 chỉ cái cốc.'],
    ],
    types:[[order('Cho tôi xin đũa.'),'젓가락 주세요','Nêu đúng dụng cụ rồi thêm 주세요.'],[order('Cho tôi xin một chiếc đĩa nhỏ dùng riêng.'),'앞접시 한 개 주세요','한 개 diễn tả một chiếc.'],[tr('Không có thìa. Dùng tiểu từ chủ ngữ.'),'숟가락이 없어요','숟가락 kết thúc bằng patchim, dùng 이.'],[order('Cho tôi xin khăn giấy ăn và cốc uống nước, theo thứ tự đó, dùng 하고.'),'냅킨하고 물컵 주세요','Gắn 하고 vào đồ dùng thứ nhất.']],
    review:[[order('Cho tôi hai suất thịt gà.'),'닭고기 이 인분 주세요','Hai suất tính bằng 이 인분.'],[tr('Canh này ngon. Dùng tiểu từ chủ ngữ.'),'이 국이 맛있어요','국 là món canh; ngon dùng 맛있어요.']],
  },
];
const tableOrder = '메모\n민수: 국수 한 그릇 / 만두 한 접시\n지은: 불고기 이 인분 / 홍차 한 잔\n수진: 국 한 그릇 / 반찬';
const tasting = '오늘의 메뉴: 카레 · 국수 · 찌개\n민수: 카레가 맛있어요. 이 고추는 매워요.\n지은: 오늘은 국수가 맛없어요. 찌개는 맛이 좋아요.';
const assessment:readonly AssessmentSpec[] = [
  [33,'lesson-a',[tr('Trên thực đơn có mì sợi.'),'메뉴판에 국수가 있어요','국수 kết thúc bằng nguyên âm nên gắn 가.']],
  [33,'lesson-a',[tr('Món ăn này là canh kim chi.'),'이 음식은 김치찌개예요','Giới thiệu món bằng cụm 이 음식은.']],
  [33,'lesson-a',['Bạn thấy 김밥 삼천 원 trên bảng. Món đó là gì?',['cơm cuộn','cơm trộn','mì sợi'],0,'김밥 là cơm cuộn rong biển.']],
  [33,'lesson-a',['Từ nào chỉ món ăn nói chung?',['메뉴판','음식','국수'],1,'음식 là từ chung chỉ thức ăn.']],
  [33,'lesson-b',[tr('Tôi muốn ăn bánh gạo xào sốt hôm nay. Giữ chủ đề tôi.'),'저는 오늘 떡볶이를 먹고 싶어요','Nêu thời gian trước tân ngữ rồi đến 먹고 싶어요.']],
  [33,'lesson-b',[ask('Bạn muốn ăn bulgogi không? Bỏ chủ đề.'),'불고기를 먹고 싶어요','Câu hỏi về mong muốn của người nghe.','question']],
  [33,'lesson-b',['Người nói muốn ăn cơm trộn chứ chưa đặt món. Chọn câu khớp.',['비빔밥 주세요','비빔밥을 먹어요','비빔밥을 먹고 싶어요'],2,'Dùng 고 싶어요 để diễn đạt mong muốn.']],
  [33,'review',['Ôn T8: '+tr('Theo bảng giày, nơi nào nhận thẻ? Viết “Là…” với tên quầy.'),'계산대예요','Ba phương thức thanh toán được liệt kê tại quầy.',undefined,shop]],
  [33,'review',['Ôn T8: '+tr('Hôm nay tôi không có tiền lẻ. Giữ chủ đề tôi.'),'저는 오늘 잔돈이 없어요','잔돈 là tiền lẻ.']],
  [33,'review',['Ôn T8: '+order('Cho tôi hai đôi dép lê đó.'),'그 슬리퍼 두 켤레 주세요','Trước 켤레, số hai dùng 두.']],
  [34,'lesson-a',[tr('Tôi muốn uống sữa chua hôm nay. Giữ chủ đề tôi.'),'저는 오늘 요구르트를 마시고 싶어요','Động từ nối là 마시고.']],
  [34,'lesson-a',[ask('Bạn muốn uống trà đen không? Bỏ chủ đề.'),'홍차를 마시고 싶어요','Hỏi người nghe lúc này muốn uống gì.','question']],
  [34,'lesson-a',['Khách nói 저는 두유를 마시고 싶어요. Họ muốn uống gì?',['trà đen','sữa đậu nành','nước có ga'],1,'두유 là sữa đậu nành.']],
  [34,'lesson-a',['Chọn đồ uống tương ứng với 레모네이드.',['sữa chua','trà xanh','nước chanh pha'],2,'Tên này chỉ nước chanh pha.']],
  [34,'lesson-b',[tr('Tôi không ăn salad. Giữ chủ đề tôi, dùng phủ định ngắn.'),'저는 샐러드를 안 먹어요','안 đặt trước 먹어요.']],
  [34,'lesson-b',[tr('Bạn tôi không uống sữa đậu nành. Dùng phủ định ngắn.'),'친구는 두유를 안 마셔요','안 phủ định việc uống.']],
  [34,'lesson-b',['샌드위치를 안 먹어요 nhắc đến hành động nào?',['không ăn bánh mì kẹp','muốn ăn bánh mì kẹp','không mua bánh mì kẹp'],0,'안 먹어요 là không ăn, không liên quan đến việc mua.']],
  [34,'review',['Ôn ngày 33: '+order('Cho tôi cơm cuộn và mì sợi, theo thứ tự đó, dùng 하고.'),'김밥하고 국수 주세요','Nối hai tên món rồi dùng lời yêu cầu.']],
  [34,'review',['Ôn ngày 33: '+tr('Bây giờ tôi muốn ăn canh kim chi. Giữ chủ đề tôi.'),'저는 지금 김치찌개를 먹고 싶어요','Giữ mốc 지금 trước tên món.']],
  [34,'review',['Ôn T8: '+tr('Theo bảng giày, xăng đan giá bao nhiêu? Viết số tiền bằng chữ và đuôi lịch sự.'),'이만 원이에요','샌들 có giá hai vạn won.',undefined,shop]],
  [35,'lesson-a',[tr('Tôi không ăn thịt gà. Giữ chủ đề tôi, dùng phủ định dài.'),'저는 닭고기를 먹지 않아요','먹다 → 먹지 않아요.']],
  [35,'lesson-a',[tr('Tôi không uống nước có ga. Bỏ chủ đề, dùng phủ định dài.'),'탄산수를 마시지 않아요','마시지 giữ gốc 마시.']],
  [35,'lesson-a',['Chọn câu “tôi không ăn thịt lợn”, có chủ đề và phủ định dài.',['저는 돼지고기를 안 먹어요','저는 소고기를 먹지 않아요','저는 돼지고기를 먹지 않아요'],2,'Món là 돼지고기; đuôi được yêu cầu là 지 않아요.']],
  [35,'lesson-a',['Chọn hai món hải sản: cá rồi đến tôm.',['생선 새우','새우 버섯','소고기 생선'],0,'생선 chỉ cá làm thực phẩm, 새우 là tôm.']],
  [35,'lesson-b',[tr('Bánh gạo xào sốt này ngon. Dùng tiểu từ chủ ngữ.'),'이 떡볶이가 맛있어요','떡볶이 kết thúc bằng nguyên âm.']],
  [35,'lesson-b',[tr('Mì udon kia dở. Nêu món làm chủ đề.'),'저 우동은 맛없어요','Dùng 맛없어요 để miêu tả món dở.']],
  [35,'lesson-b',['Nhân viên nói 김치찌개가 매워요. Bạn biết điều gì?',['Canh dở.','Canh cay.','Canh rẻ.'],1,'매워요 mô tả độ cay, không nhận xét ngon hay dở.']],
  [35,'review',['Ôn ngày 34: '+tr('Theo bảng đồ uống, trà đen giá bao nhiêu? Viết số tiền bằng chữ và đuôi lịch sự.'),'사천 원이에요','Giá của 홍차 là bốn nghìn won.',undefined,cafe]],
  [35,'review',['Ôn ngày 34: '+tr('Theo thực đơn, món nào giá bảy nghìn won? Viết tên món và đuôi “là”.'),'우동이에요','우동 nằm ở dòng 칠천 원.',undefined,deli]],
  [35,'review',['Ôn ngày 33: '+tr('Theo thực đơn, món trưa nào giá ba nghìn won? Viết tên món và đuôi “là”.'),'김밥이에요','Đọc giá của cơm cuộn.',undefined,lunch]],
  [36,'lesson-a',[order('Cho tôi ba suất bulgogi.'),'불고기 삼 인분 주세요','Dùng 삼 trước 인분.']],
  [36,'lesson-a',[order('Cho tôi một đĩa tôm.'),'새우 한 접시 주세요','Gọi một đĩa bằng 한 접시.']],
  [36,'lesson-a',['국 두 그릇 và 만두 두 접시 nghĩa là gì?',['hai bát canh và hai đĩa mandu','hai suất canh và hai bát mandu','hai đĩa canh và hai suất mandu'],0,'Phân biệt bát 그릇 với đĩa 접시.']],
  [36,'lesson-a',['Phiếu gọi nói 소고기 삼 인분. Bàn đã gọi gì?',['ba người ăn mì','ba suất thịt bò','ba đĩa nấm'],1,'인분 chỉ suất theo người.']],
  [36,'lesson-b',[order('Cho tôi xin một cốc uống nước, nói rõ một cái.'),'물컵 한 개 주세요','Dùng 개 để đếm cái cốc.']],
  [36,'lesson-b',[tr('Không có đũa. Dùng tiểu từ chủ ngữ.'),'젓가락이 없어요','젓가락 có patchim nên dùng 이.']],
  [36,'lesson-b',['Bạn cần đĩa để lấy thức ăn từ đĩa chung. Nói câu nào?',['냅킨 주세요','물컵 주세요','앞접시 주세요'],2,'앞접시 là đĩa nhỏ của riêng thực khách.']],
  [36,'lesson-b',['Phiếu ghi 숟가락, 젓가락, 냅킨. Mục cuối là gì?',['khăn ăn','cái thìa','đôi đũa'],0,'냅킨 là khăn dùng khi ăn.']],
  [36,'review',['Ôn ngày 33: '+tr('Tôi muốn ăn cơm cuộn ở nhà. Giữ chủ đề tôi.'),'저는 집에서 김밥을 먹고 싶어요','Nơi ăn đứng trước tên món.']],
  [36,'review',['Ôn ngày 33: '+tr('Theo phiếu gọi món, ai gọi mì sợi và mandu? Viết tên và hậu tố lịch sự rồi thêm đuôi “là”.'),'민수 씨예요','Hai món cùng nằm trên dòng của Minsu.',undefined,tableOrder]],
  [36,'review',['Ôn ngày 33: '+ask('Bạn muốn ăn mì ăn liền ở nhà không? Bỏ chủ đề.'),'집에서 라면을 먹고 싶어요','Nêu nơi ăn trước tân ngữ.','question']],
  [36,'review',['Ôn ngày 34: '+tr('Hôm nay tôi không ăn bánh mì kẹp. Giữ chủ đề tôi và dùng phủ định ngắn.'),'저는 오늘 샌드위치를 안 먹어요','Giữ thời gian và vị trí của 안.']],
  [36,'review',['Ôn ngày 34: '+tr('Theo thực đơn, hamburger giá bao nhiêu? Viết số tiền bằng chữ và đuôi lịch sự.'),'육천 원이에요','Tra tên 햄버거 thay vì mục 샌드위치.',undefined,deli]],
  [36,'review',['Ôn ngày 34: '+ask('Bạn muốn uống nước chanh pha không? Bỏ chủ đề.'),'레모네이드를 마시고 싶어요','Động từ uống kết hợp với 고 싶어요.','question']],
  [36,'review',['Ôn ngày 35: '+tr('Tôi không ăn cá ở nhà. Giữ chủ đề tôi, dùng phủ định dài.'),'저는 집에서 생선을 먹지 않아요','Sau 먹 là 지 않아요.']],
  [36,'review',['Ôn ngày 35: '+tr('Theo lời thực khách, món nào Jieun nhận xét là không ngon hôm nay? Viết tên món và đuôi “là”.'),'국수예요','Đọc nhận xét 맛없어요 của Jieun.',undefined,tasting]],
  [36,'review',['Ôn ngày 35: '+tr('Theo bảng chợ, một quả chanh vàng giá bao nhiêu? Viết số tiền bằng chữ và đuôi lịch sự.'),'천오백 원이에요','Chanh vàng và cam cùng có giá 천오백 원 một quả.',undefined,groceries]],
  [36,'review',['Ôn T8: '+order('Cho tôi ba đôi tất kia.'),'저 양말 세 켤레 주세요','세 là dạng trước đơn vị đếm đôi.']],
  [36,'review',['Ôn T8: '+tr('Tôi có phiếu mua hàng và thẻ, theo thứ tự đó, dùng 하고 và chủ đề tôi.'),'저는 상품권하고 카드가 있어요','Nối hai phương tiện thanh toán bằng 하고.']],
  [36,'review',['Ôn T8: '+tr('Tiền trả lại là tám nghìn won. Nêu tiền trả lại làm chủ đề, viết số bằng chữ.'),'거스름돈은 팔천 원이에요','Giữ nguyên danh từ chỉ tiền thối lại.']],
];

export const {unit,rawLessons,lessons,schedule,assessments,tests,quests,days} = buildTopikUnit({
  file:'languages/ko/src/content/topik1/u9.ts', id:'ko:unit:t9', order:9, startDay:33,
  title:'Ăn uống và gọi món', en:'Dining and ordering food', icon:'🍲', authoredAt:'2026-11-29T00:00:00.000Z',
  goals:['Đọc thực đơn và hỏi người nghe muốn ăn, uống gì.','Nói không ăn hoặc không uống bằng hai mẫu phủ định.','Nhận diện vị cay, gọi đúng số suất và xin đồ cần dùng tại bàn.'],
  specs, grammar:t9GrammarManifest, assessment,
});
export default {unit,lessons,quests,assessments,days,tests} satisfies UnitContent;
