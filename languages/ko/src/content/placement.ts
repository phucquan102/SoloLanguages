import type {ChoiceQuestion} from '@solo/content-schema';
import {authored} from './provenance.ts';

/** Original low-stakes routing screen. Not a validated TOPIK score or speaking/writing assessment. */
const specs:readonly {prompt:string;options:readonly string[];key:number;why:string;passage?:string;speak?:string;fallback?:string}[]=[
 {prompt:'Chọn chữ có âm gần “ư” trong gợi đọc Việt.',options:['으','우','오','아'],key:0,why:'으 gần âm ư; 우 gần u. Đây chỉ là gợi đọc.'},
 {prompt:'Chọn âm tiết có phụ âm đầu ㄱ và nguyên âm ㅏ.',options:['나','가','마','라'],key:1,why:'ㄱ và ㅏ ghép thành 가.'},
 {prompt:'Chọn âm tiết có phụ âm cuối ㄴ.',options:['물','모','문','무'],key:2,why:'문 có ㄴ ở vị trí phụ âm cuối.'},
 {prompt:'Nghe rồi chọn đúng chữ đã nghe.',options:['너무','나비','고무','나무'],key:3,why:'Lời phát là 나무.',speak:'나무',fallback:'Không có âm thanh: dùng nút xem lời thoại để tiếp tục bằng bài đọc.'},
 {prompt:'Chọn câu nói “Tôi là học sinh”.',options:['저는 학생을 가요','저는 학생이에요','저는 학생이 마셔요','저는 학생에 있어요'],key:1,why:'학생이에요 diễn đạt là học sinh; 저는 nêu người nói.'},
 {prompt:'Thư viện ở đâu theo câu này?',passage:'도서관은 학교 옆에 있어요.',options:['Trong trường','Trước trường','Cạnh trường','Sau trường'],key:2,why:'옆에 chỉ vị trí bên cạnh.'},
 {prompt:'Chọn lời đáp đúng câu hỏi về việc đang làm.',passage:'친구: 지금 뭐 해요?',options:['저는 책을 읽어요','저는 어제 책을 읽었어요','저는 내일 학교에 갈 거예요','책 두 권 주세요'],key:0,why:'Câu hỏi hỏi việc lúc này; lời đáp đầu nói đọc sách.'},
 {prompt:'Cửa hàng mở bao lâu theo thông báo?',passage:'가게는 오후 세 시부터 다섯 시까지 열어요.',options:['Một giờ','Ba giờ','Năm giờ','Hai giờ'],key:3,why:'Từ ba đến năm giờ là hai giờ.'},
 {prompt:'Nghe rồi chọn đúng lịch của Jieun.',speak:'지은 씨는 금요일에 부산에 갈 거예요 민수 씨는 토요일에 서울에 갈 거예요',fallback:'Không có âm thanh: dùng nút xem lời thoại để tiếp tục bằng bài đọc.',options:['Thứ Sáu, Busan','Thứ Bảy, Seoul','Thứ Sáu, Seoul','Thứ Bảy, Busan'],key:0,why:'Giữ đúng người Jieun, ngày thứ Sáu và đích Busan.'},
 {prompt:'Minsu muốn đến thư viện lúc 10 giờ sáng. Chọn ngày phù hợp thông báo.',passage:'도서관 안내: 월요일에는 쉬어요. 화요일부터 금요일까지 오전 아홉 시부터 오후 여섯 시까지 열어요. 토요일과 일요일에는 오후 한 시에 열어요.',options:['Thứ Hai','Thứ Ba','Thứ Bảy','Chủ nhật'],key:1,why:'Thứ Ba mở từ 9 giờ; thứ Hai nghỉ, cuối tuần mở từ 13 giờ.'},
 {prompt:'Người nói giải thích điều gì?',passage:'어제 비가 와서 공원에 가지 않았어요.',options:['Nếu mưa thì sẽ đi công viên','Đã đi công viên dù có mưa','Đã không đi công viên vì hôm qua có mưa','Chưa biết hôm qua có mưa hay không'],key:2,why:'Câu nêu lý do đã có mưa và việc không đi trong quá khứ.'},
 {prompt:'Điều nào được xác nhận về Sujin?',passage:'수진 씨는 오늘 한국 음식을 만들려고 해요. 아직 만들지 않았어요.',options:['Đã làm xong món Hàn','Không biết cách làm món Hàn','Đã từ bỏ mọi ý định nấu ăn','Có ý định làm món Hàn hôm nay, vẫn chưa làm'],key:3,why:'Ý định chưa là việc đã hoàn thành; không có thông tin phủ nhận khả năng.'},
];
export const placementQuestions:readonly ChoiceQuestion[]=specs.map((s,i)=>({
 id:`ko:placement:quick-${i+1}`,kind:'choice',prompt:{vi:s.prompt},options:s.options,correctIndex:s.key,explanations:{vi:s.why},
 ...(s.passage?{passage:s.passage}:{}),...(s.speak?{stimulus:{kind:'audio' as const,text:s.speak,lang:'ko-KR',fallback:{prompt:{vi:s.fallback!}}}}:{}),
 ...authored('languages/ko/src/content/placement.ts','placementQuestions',String(i),'2026-12-11T00:00:00.000Z'),
}));
