import type { Lesson, LessonBlock, Question, Unit } from '@solo/content-schema';
import type { UnitContent } from '../unit-content.ts';
import { assertSchedule } from '../schedule.ts';
import type { ScheduleRow } from '../schedule.ts';
import { t5Rows, t5GrammarManifest } from '../manifest/topik1-t5.ts';
import { topik1VocabManifest } from '../manifest/topik1.ts';
import { vocabIdsInText } from '../authoring-checks.ts';
import { dialogue, finishUnit, hangul, introducedBy, item, mistake, narration, objective, POLITE, TYPE_SENTENCE, questionKit, rule, say, sentence, tip, vi } from './kit.ts';
const FILE='languages/ko/src/content/topik1/u5.ts',UNIT='ko:unit:t5',STAGE='ko:stage:topik1';
const {meta,choice,typed}=questionKit(FILE,'2026-11-27T00:00:00.000Z');
type C=readonly [string,readonly [string,string,string],number,string];
type T=readonly [string,string,string];
interface Spec {slug:string;title:string;skill:string;goal:string;rule:string;lecture:string;examples:readonly (readonly [string,string])[];chat:readonly (readonly [string,string])[];mistakes:readonly (readonly [string,string,string])[];choices:readonly C[];types:readonly T[];review:readonly [T,T]}
const tr=(text:string)=>`Viết bằng chữ Hangul ${POLITE}: “${text}”`;
const specs:readonly Spec[]=[
 {
 slug:'hours',title:'Giờ tròn và cách hỏi mấy giờ',skill:'grammar',goal:'Hỏi 몇 시예요? và đọc giờ từ một đến mười hai bằng số thuần Hàn.',
 rule:'Đọc giờ trên đồng hồ: số thuần Hàn + 시. Dùng 한 시, 두 시, 세 시, 네 시; từ năm đến mười hai giữ dạng 다섯, 여섯, 일곱, 여덟, 아홉, 열, 열한, 열두. 지금 là bây giờ. Hỏi 지금 몇 시예요? 정각 là đúng giờ tròn, không có phút lẻ; 시각 là thời điểm trên đồng hồ. Bài này dùng đồng hồ 12 giờ; cách đọc giờ 24 tiếng có ngữ cảnh riêng, không coi nó luôn sai.',
 lecture:'Bạn đã dùng số thuần Hàn trước đơn vị đếm. Giờ trên mặt đồng hồ cũng dùng bộ số này. Bốn số đầu rút gọn giống bài đếm người và đồ vật. Hãy nhìn kim giờ, nói số rồi thêm đơn vị giờ, không dùng số tiền để đọc mặt đồng hồ trong bài này. Khi hỏi bây giờ là mấy giờ, đặt từ hỏi số lượng trước đơn vị. Nếu kim phút ở đúng mười hai, có thể nói thêm đúng giờ tròn. Từ chỉ thời điểm và từ chỉ khoảng thời gian đã học có nghĩa khác nhau. Ở đây ta đọc một thời điểm, chưa hỏi một việc kéo dài bao lâu.',
 examples:[['한 시예요','Là một giờ.'],['지금 두 시예요','Bây giờ là hai giờ.'],['세 시 정각이에요','Đúng ba giờ.'],['이 시각은 네 시예요','Thời điểm này là bốn giờ.'],['열한 시예요 / 열두 시예요','Là mười một giờ. / Là mười hai giờ.']],
 chat:[['지금 몇 시예요?','Bây giờ là mấy giờ?'],['다섯 시예요','Là năm giờ.']],
 mistakes:[['하나 시','한 시','Ngay trước 시, 하나 đổi thành 한 như trước các đơn vị đếm đã học. Trong mẫu đọc đồng hồ 12 giờ, dùng số thuần Hàn.'],['열둘 시','열두 시','Số 12 có 둘 ở cuối; trước 시 đổi thành 두 và giữ phần 열. Viết 열두 thành một từ, tách với 시.']],
 choices:[['Trong bài đọc đồng hồ 12 giờ, chọn 1:00.',['한 시','일 시','하나 시'],0,'하나 rút thành 한 trước 시.'],['정각 nghĩa là gì?',['mấy giờ','đúng giờ tròn','phút'],1,'정각 nhấn mạnh đúng giờ, không có phút lẻ.'],['Điền giờ trong 이 시각은 ___ (12 giờ).',['열둘 시예요','십이 시예요','열두 시예요'],2,'12 dùng 열두 trước 시 trong mẫu này.'],['지금 몇 시예요 hỏi điều gì về 시각?',['Bây giờ mấy giờ?','Có bao nhiêu người?','Đây là gì?'],0,'지금 là bây giờ; 몇 시 hỏi giờ trên đồng hồ.']],
 types:[[tr('Bây giờ là sáu giờ.'),'지금 여섯 시예요','Giờ dùng 여섯; 시 có dạng rút gọn 예요.'],[tr('Đúng bảy giờ.'),'일곱 시 정각이에요','정각 có patchim nên gắn 이에요.'],[tr('Là chín giờ.'),'아홉 시예요','9 giờ dùng 아홉 시.'],[tr('Thời điểm này là mười giờ.'),'이 시각은 열 시예요','시각 là thời điểm; giờ dùng 열.']],
 review:[[tr('Có bốn đồng nghiệp.'),'동료 네 명이에요','Ôn 넷 → 네 trước 명.'],[tr('Tôi 22 tuổi.'),'저는 스물두 살이에요','Giữ 스물, chỉ rút 둘 thành 두.']],
 },
 {
 slug:'minutes',title:'Giờ, phút, giây và giờ rưỡi',skill:'grammar',goal:'Kết hợp giờ thuần Hàn với phút Hán-Hàn; dùng 반 đúng nghĩa ba mươi phút.',
 rule:'Giờ: số thuần Hàn + 시. Phút và giây: số Hán-Hàn + 분/초. Ví dụ 두 시 십오 분 là 2:15. 반 nghĩa là nửa; sau giờ, 두 시 반 = 두 시 삼십 분 (2:30). Không dùng 반 cho 15 hoặc 45 phút. 분 và 반 có patchim nên gắn 이에요; 초 không có patchim nên dạng rút gọn là 예요. Ở bài này 분 mang nghĩa phút, không phải từ kính ngữ chỉ người.',
 lecture:'Trong một thời điểm có giờ và phút, ta dùng hai bộ số khác nhau. Đọc phần giờ bằng số thuần Hàn trước, rồi chuyển sang bộ số Hán Hàn để đọc phút. Đừng chuyển cả câu sang một bộ chỉ vì thấy các chữ số giống nhau. Ba mươi phút có thêm cách nói ngắn là rưỡi, đặt ngay sau đơn vị giờ. Hai cách nói này có cùng nghĩa. Rưỡi không có nghĩa là mọi phút lẻ. Nếu cần đọc giây, tiếp tục dùng số Hán Hàn. Khi viết, để khoảng cách giữa con số bằng chữ và đơn vị, nhưng ghép liền các phần tạo thành một số.',
 examples:[['두 시 십오 분이에요','Là hai giờ mười lăm phút.'],['여섯 시 반이에요','Là sáu giờ rưỡi.'],['여섯 시 삼십 분이에요','Là sáu giờ ba mươi phút.'],['칠 초예요','Là bảy giây.'],['아홉 시 오 분이에요','Là chín giờ năm phút.']],
 chat:[['몇 시예요?','Mấy giờ?'],['네 시 사십오 분이에요','Là bốn giờ bốn mươi lăm phút.']],
 mistakes:[['두 시 열다섯 분','두 시 십오 분','Phần phút dùng số Hán-Hàn 십오. Số thuần Hàn dùng cho phần giờ trong mẫu đồng hồ 12 giờ đang luyện.'],['두 시 반 분','두 시 반','반 đã chỉ nửa giờ khi đứng sau 시. Không thêm 분 sau 반; cũng có thể nói 두 시 삼십 분.']],
 choices:[['Chọn 3:20.',['삼 시 스무 분','세 시 이십 분','세 시 스물 분'],1,'세 cho giờ, 이십 cho phút.'],['반 sau giờ tương đương bao nhiêu phút?',['십오 분','사십오 분','삼십 분'],2,'반 là rưỡi, tương đương 30 phút.'],['Chọn cách đọc 8 giây với 초.',['팔 초','여덟 초','팔 분'],0,'Giây dùng số Hán-Hàn 팔.'],['분 và 초 trong bài lần lượt là gì?',['giờ và phút','phút và giây','người và giờ'],1,'Ở ngữ cảnh đồng hồ, 분 là phút và 초 là giây.']],
 types:[[tr('Là năm giờ hai mươi lăm phút.'),'다섯 시 이십오 분이에요','Giờ thuần Hàn; phút Hán-Hàn.'],[tr('Là tám giờ rưỡi.'),'여덟 시 반이에요','반 thay cho 삼십 분.'],[tr('Là chín giây.'),'구 초예요','Giây dùng 구, không dùng 아홉.'],[tr('Là mười giờ ba mươi phút.'),'열 시 삼십 분이에요','Viết đúng số phút được yêu cầu, chưa dùng dạng rưỡi.']],
 review:[[tr('Đúng mười một giờ.'),'열한 시 정각이에요','Ôn 정각 và dạng 열한 trước 시.'],[tr('Tuổi của tôi là 31.'),'제 나이는 서른한 살이에요','서른하나 rút phần cuối thành 한.']],
 },
 {
 slug:'dayparts',title:'Buổi trong ngày và AM/PM',skill:'vocabulary',goal:'Phân biệt 오전/오후 với các buổi 아침, 점심, 저녁, 밤, 낮, 새벽.',
 rule:'오전 chỉ AM, từ nửa đêm đến trước trưa; 오후 chỉ PM, từ trưa đến trước nửa đêm. Ví dụ 오전 아홉 시 = 9 giờ sáng; 오후 두 시 = 2 giờ chiều. 아침, 점심, 저녁 cũng có thể là bữa sáng/trưa/tối. 낮 là ban ngày, 밤 là ban đêm, 새벽 là rạng sáng. Các buổi không có ranh giới giờ tuyệt đối; giờ trong ví dụ là tình huống minh họa. Bài này tránh cách ghi 12 AM/PM dễ nhầm.',
 lecture:'Một con số trên mặt đồng hồ mười hai giờ có thể xuất hiện hai lần trong ngày. Ta thêm chỉ dẫn trước hoặc sau trưa để người nghe biết thời điểm nào. Nhóm chỉ dẫn này có phạm vi rõ, còn các từ sáng, trưa, tối hay rạng sáng phụ thuộc ngữ cảnh và thói quen sinh hoạt. Đừng học rằng một buổi chỉ bắt đầu ở đúng một giờ duy nhất. Có những từ cũng chỉ bữa ăn; lúc đọc câu phải xem người nói đang nói thời điểm hay đồ ăn. Hãy so hai giờ chiều với hai giờ sáng, rồi thử đọc những mốc giờ minh họa bên dưới.',
 examples:[['오전 아홉 시예요','Là chín giờ sáng.'],['오후 두 시예요','Là hai giờ chiều.'],['아침 여섯 시예요 / 새벽 다섯 시예요','Là sáu giờ sáng. / Là năm giờ rạng sáng.'],['낮 열두 시예요 / 점심 열두 시예요','Là mười hai giờ ban ngày. / Là mười hai giờ trưa.'],['저녁 일곱 시예요 / 밤 열 시예요','Là bảy giờ tối. / Là mười giờ đêm.']],
 chat:[['몇 시예요?','Mấy giờ?'],['오후 네 시예요','Là bốn giờ chiều.']],
 mistakes:[['오전 두 시','오후 두 시','Nếu tình huống ghi 14:00 thì dùng 오후 두 시. 오전 두 시 là 02:00 và vẫn là một thời điểm đúng trong ngữ cảnh khác.'],['밤 두 시 오후','오후 두 시','Với tình huống 14:00, đặt 오후 trước phần giờ; 밤 chỉ ban đêm nên không phù hợp với mốc hai giờ chiều.']],
 choices:[['Chọn 09:00.',['오후 아홉 시','밤 아홉 시','오전 아홉 시'],2,'09:00 thuộc 오전; 21:00 mới là 오후 아홉 시.'],['Nhóm nào lần lượt là sáng, trưa, tối?',['아침 점심 저녁','저녁 아침 점심','점심 저녁 아침'],0,'Ba từ này cũng có thể chỉ ba bữa ăn.'],['새벽, 낮, 밤 lần lượt là gì?',['ban ngày, đêm, rạng sáng','rạng sáng, ban ngày, đêm','đêm, sáng, trưa'],1,'새벽 là rạng sáng, 낮 là ban ngày, 밤 là ban đêm.'],['Chọn 14:00 với 오후.',['오전 두 시','오후 두 시','오후 네 시'],1,'14 giờ đổi thành 오후 두 시 trong cách đọc 12 giờ.']],
 types:[[tr('Là tám giờ sáng (dùng AM).'),'오전 여덟 시예요','AM dùng 오전.'],[tr('Là ba giờ chiều (dùng PM).'),'오후 세 시예요','PM dùng 오후 và 3 giờ dùng 세.'],['Gõ lần lượt ba buổi: sáng, trưa, tối.','아침 점심 저녁','Ba từ theo đúng thứ tự được yêu cầu.'],['Gõ lần lượt: rạng sáng, ban ngày, ban đêm.','새벽 낮 밤','Giữ đúng thứ tự và chính tả từng từ.']],
 review:[[tr('Là hai giờ bốn mươi phút.'),'두 시 사십 분이에요','Phút dùng 사십, không dùng 마흔.'],[tr('Là sáu giây.'),'육 초예요','Ôn giây dùng bộ Hán-Hàn.']],
 },
 {
 slug:'weekdays-a',title:'Thứ Hai đến thứ Năm',skill:'vocabulary',goal:'Hỏi 무슨 요일이에요? và nhận biết bốn ngày đầu của tuần.',
 rule:'Hỏi thứ trong tuần bằng 무슨 요일이에요? 무슨 đứng trước danh từ để hỏi “nào, gì”; ở đây hỏi thứ trong tuần. 월요일 thứ Hai, 화요일 thứ Ba, 수요일 thứ Tư, 목요일 thứ Năm. 요일 là thứ trong tuần; khác với 월 trong câu hỏi tháng và 일 trong ngày tháng. Không suy từ âm đầu để tự đoán nghĩa trong ngữ cảnh khác. Mỗi tên thứ là một từ, gắn 이에요 vì đều kết thúc bằng phụ âm ㄹ.',
 lecture:'Ta đã học ngày tháng bằng số. Thứ trong tuần là một thông tin khác, nên câu hỏi cũng khác. Khi cần biết thứ, dùng câu hỏi thứ trong tuần thay vì hỏi tháng mấy hoặc ngày mấy. Bốn ngày đầu có phần cuối giống nhau; hãy nghe kỹ phần đầu để phân biệt. Viết tên thứ thành một từ và nối đuôi lịch sự vào cuối. Hãy xem một tờ lịch, chỉ từng cột rồi đọc tên thứ. Sau đó che nhãn và đọc ngược hai cột để kiểm tra rằng bạn nhớ tên ngày, không chỉ nhớ một chuỗi âm thanh theo thứ tự.',
 examples:[['월요일이에요','Là thứ Hai.'],['화요일이에요','Là thứ Ba.'],['수요일이에요','Là thứ Tư.'],['목요일이에요','Là thứ Năm.'],['무슨 요일이에요?','Là thứ mấy?']],
 chat:[['무슨 요일이에요?','Là thứ mấy?'],['수요일이에요','Là thứ Tư.']],
 mistakes:[['몇 요일이에요','무슨 요일이에요','Hỏi thứ dùng mẫu 무슨 요일이에요. 몇 dùng khi hỏi con số như 몇 시; không ghép nó với 요일 trong mẫu này.'],['목요일예요','목요일이에요','목요일 kết thúc bằng phụ âm ㄹ nên giữ 이 trong 이에요. Dạng 예요 dùng sau nguyên âm, không bỏ 이 sau phụ âm.']],
 choices:[['Hỏi thứ trong tuần, chọn câu phù hợp.',['무슨 요일이에요','몇 월이에요','몇 시예요'],0,'요일 là thứ trong tuần.'],['Chọn thứ Ba.',['월요일','목요일','화요일'],2,'화요일 là thứ Ba, 월요일 là thứ Hai.'],['Trong 월요일, 수요일, 목요일, từ nào là thứ Tư?',['목요일','수요일','월요일'],1,'수요일 là thứ Tư.'],['Chọn dãy thứ Hai, thứ Ba, thứ Năm.',['월요일 목요일 화요일','월요일 화요일 목요일','화요일 월요일 목요일'],1,'Giữ đúng các thứ được yêu cầu; không tự thêm thứ Tư.']],
 types:[[tr('Là thứ Năm.'),'목요일이에요','목요일 có patchim nên dùng 이에요.'],[tr('Là thứ Hai.'),'월요일이에요','Tên thứ viết liền.'],[tr('Là thứ Ba.'),'화요일이에요','화요일 là thứ Ba.'],['Gõ câu hỏi thứ mấy (câu lịch sự kết thúc bằng -요), để có thể nhận câu trả lời 수요일이에요.','무슨 요일이에요','Hỏi thứ bằng 무슨 요일이에요.']],
 review:[[tr('Là bốn giờ mười phút.'),'네 시 십 분이에요','넷 rút thành 네; phút dùng 십.'],[tr('Thời điểm này là đúng một giờ.'),'이 시각은 한 시 정각이에요','Ôn 하나 → 한 và 정각.']],
 },
 {
 slug:'weekdays-b',title:'Cuối tuần và ngày thường',skill:'vocabulary',goal:'Nhận biết 금요일, 토요일, 일요일 và phân biệt 주말 với 평일 trong lịch mẫu.',
 rule:'금요일 là thứ Sáu, 토요일 là thứ Bảy, 일요일 là Chủ nhật. Trong lịch mẫu của khóa, 주말 gồm thứ Bảy và Chủ nhật; 평일 là thứ Hai đến thứ Sáu. Không suy ra rằng ai cũng nghỉ vào cuối tuần: lịch làm việc của từng người có thể khác. Tên thứ và hai từ 주말/평일 đều có patchim, nên dùng 이에요 khi trả lời “là...”. Hỏi thứ vẫn là 무슨 요일이에요?',
 lecture:'Ta hoàn thiện bảy thứ trong tuần bằng ba tên ngày còn lại. Nghe phần đầu của mỗi tên để phân biệt thứ Sáu, thứ Bảy và Chủ nhật. Hai từ ngày thường và cuối tuần giúp đọc lịch nhanh hơn, nhưng không thay thế tên một ngày cụ thể. Trong lịch mẫu, cuối tuần là thứ Bảy và Chủ nhật. Điều đó không nói rằng mọi người đều không có việc vào những ngày này. Khi đề hỏi thứ, trả lời tên thứ; khi đề hỏi nhóm ngày, trả lời ngày thường hoặc cuối tuần. Hãy thử xếp các thẻ ngày vào hai nhóm rồi tự giải thích vì sao chọn như vậy.',
 examples:[['금요일이에요','Là thứ Sáu.'],['토요일이에요','Là thứ Bảy.'],['일요일이에요','Là Chủ nhật.'],['토요일은 주말이에요','Thứ Bảy là cuối tuần.'],['월요일은 평일이에요','Thứ Hai là ngày thường.']],
 chat:[['무슨 요일이에요?','Là thứ mấy?'],['금요일이에요','Là thứ Sáu.']],
 mistakes:[['일요일은 평일이에요','일요일은 주말이에요','Trong lịch mẫu, Chủ nhật thuộc cuối tuần. Đây là phân nhóm lịch; không dùng câu này để đoán lịch làm việc của mọi người.'],['토요일예요','토요일이에요','토요일 kết thúc bằng phụ âm ㄹ nên gắn 이에요. Đuôi 예요 rút gọn dùng sau nguyên âm, không bỏ 이 sau phụ âm.']],
 choices:[['Chọn thứ Sáu.',['토요일','금요일','일요일'],1,'금요일 là thứ Sáu.'],['Trong lịch mẫu, cặp nào thuộc 주말?',['월요일 화요일','목요일 금요일','토요일 일요일'],2,'Thứ Bảy và Chủ nhật là 주말.'],['월요일 và 수요일 thuộc nhóm nào?',['평일','주말','일요일'],0,'Thứ Hai và thứ Tư thuộc ngày thường trong lịch mẫu.'],['Chọn dãy thứ Sáu, thứ Bảy, Chủ nhật.',['금요일 토요일 일요일','일요일 토요일 금요일','금요일 일요일 토요일'],0,'Giữ thứ tự từ thứ Sáu đến Chủ nhật.']],
 types:[[tr('Là Chủ nhật.'),'일요일이에요','일요일 là Chủ nhật.'],[tr('Thứ Sáu là ngày thường.'),'금요일은 평일이에요','금요일 có patchim nên chủ đề dùng 은.'],[tr('Chủ nhật là cuối tuần.'),'일요일은 주말이에요','주말 là cuối tuần trong lịch mẫu.'],[tr('Là thứ Bảy.'),'토요일이에요','토요일 có patchim nên dùng 이에요.']],
 review:[[tr('Là bảy giờ năm phút.'),'일곱 시 오 분이에요','Hai bộ số khác nhau cho giờ và phút.'],[tr('Là mười giờ sáng (dùng AM).'),'오전 열 시예요','오전 đứng trước giờ.']],
 },
 {
 slug:'relative-days',title:'Hôm nay, ngày mai và khi nào',skill:'vocabulary',goal:'Đọc các ngày tương đối theo một mốc cho sẵn và hỏi 약속이 언제예요?',
 rule:'오늘 hôm nay; 내일 ngày mai; 모레 ngày kia; 어제 hôm qua; 그저께 hôm kia. 언제 nghĩa là khi nào: 약속이 언제예요? — 내일이에요. Các từ ngày tương đối phải tính từ cùng một mốc “hôm nay” của người nói. Để chưa dùng thì quá khứ chưa học, ví dụ hôm qua/hôm kia bên dưới là nhãn lịch, không phải câu kể dùng hiện tại thay cho quá khứ. Bài này thường trả lời cuộc hẹn tương lai bằng danh từ + 이에요/예요.',
 lecture:'Những từ hôm nay, ngày mai và hôm qua không chỉ cố định một ngày trên mọi tờ lịch. Muốn hiểu chúng, trước hết xác định ngày mà người nói gọi là hôm nay. Đặt ngày mai ở ngay sau mốc đó, ngày kia ở sau hai ngày; làm tương tự theo chiều ngược lại cho hôm qua và hôm kia. Trong bài này, bảng lịch đã nêu rõ mốc, nên bạn không cần xem ngày thật trên máy. Khi hỏi một cuộc hẹn vào lúc nào, dùng từ hỏi khi nào. Trả lời ngắn bằng ngày mai hoặc ngày kia rồi thêm đuôi lịch sự. Phần kể việc đã xảy ra sẽ học ở bài quá khứ sau này.',
 examples:[['오늘은 금요일이에요','Hôm nay là thứ Sáu.'],['내일 토요일 / 모레 일요일','Ngày mai: thứ Bảy. / Ngày kia: Chủ nhật.'],['어제 목요일 / 그저께 수요일','Hôm qua: thứ Năm. / Hôm kia: thứ Tư.'],['약속이 내일이에요','Cuộc hẹn vào ngày mai.'],['약속이 모레예요','Cuộc hẹn vào ngày kia.']],
 chat:[['약속이 언제예요?','Cuộc hẹn khi nào?'],['내일이에요','Vào ngày mai.']],
 mistakes:[['모래','모레','Ngày kia viết 모레. 모래 là một từ khác nghĩa, không phải chính tả của ngày kia; giữ nguyên nguyên âm ㅔ trong từ vừa học.'],['그저께 내일','그저께 어제','Nếu liệt kê hai ngày ngay trước hôm nay theo thứ tự thời gian, đó là hôm kia rồi hôm qua. 내일 nằm sau hôm nay, không thuộc nhóm này.']],
 choices:[['Trong 오늘, 내일, 어제, từ nào chỉ hôm nay?',['내일','어제','오늘'],2,'오늘 là hôm nay, làm mốc cho các từ còn lại.'],['Chọn thứ tự hôm kia, hôm qua, hôm nay.',['그저께 어제 오늘','어제 그저께 오늘','오늘 어제 그저께'],0,'Đi từ trước hai ngày đến mốc hôm nay.'],['언제 hỏi thông tin gì?',['số người','thời gian: khi nào','quốc tịch'],1,'언제 hỏi khi nào, như ngày hoặc giờ của cuộc hẹn.'],['Chọn thứ tự hôm nay, ngày mai, ngày kia.',['오늘 모레 내일','내일 오늘 모레','오늘 내일 모레'],2,'Ngày mai ngay sau hôm nay; ngày kia sau hai ngày.']],
 types:[[tr('Cuộc hẹn vào ngày kia.'),'약속이 모레예요','모레 không có patchim nên dạng rút gọn là 예요.'],['Gõ lần lượt: hôm kia, hôm qua, hôm nay.','그저께 어제 오늘','Cùng một mốc và đi theo chiều thời gian.'],['Gõ lần lượt: ngày mai, ngày kia.','내일 모레','내일 trước 모레.'],['Hỏi cuộc hẹn khi nào (câu lịch sự kết thúc bằng -요).','약속이 언제예요','Đặt 언제 sau chủ ngữ 약속이.']],
 review:[[tr('Là ba giờ rưỡi chiều (dùng PM).'),'오후 세 시 반이에요','오후 chỉ PM và 반 là rưỡi.'],[tr('Là thứ Tư.'),'수요일이에요','Ôn tên thứ giữa tuần.']],
 },
 {
 slug:'time-particle',title:'Đặt lịch với tiểu từ thời gian 에',skill:'grammar',goal:'Nói có hẹn hoặc có giờ học vào một mốc thời gian, giữ đúng 에 và thứ tự câu.',
 rule:'Mốc thời gian + 에 + 약속이/수업이 있어요: 월요일에 수업이 있어요; 두 시에 약속이 있어요. 에 gắn liền vào mốc thời gian. 이번 주 là tuần này, 다음 주 là tuần sau, 다음 달 là tháng sau. Trong nghĩa mốc diễn ra sự việc, 오늘/내일/어제/모레/그저께/지금/언제 thường không gắn 에: 내일 약속이 있어요. Đừng suy rộng rằng 에 bị cấm trong mọi cách dùng khác của các từ này. Bài này mới luyện 에 chỉ thời gian; nghĩa nơi chốn sẽ học sau.',
 lecture:'Bạn đã nói có một cuộc hẹn hoặc có giờ học. Bây giờ thêm thời gian để câu giúp người nghe sắp xếp lịch. Đặt mốc thời gian trước, gắn tiểu từ thời gian vào ngay sau mốc, rồi nói sự việc. Với một giờ cụ thể, tiểu từ đứng sau đơn vị giờ hoặc phút cuối cùng. Tuần này và tuần sau là hai mốc khác nhau, cần nhìn rõ từ đứng trước tuần. Có một nhóm từ như hôm nay và ngày mai thường không thêm tiểu từ thời gian trong mẫu này. Hãy tập từng cặp câu, một câu dùng thứ hoặc giờ, một câu dùng ngày mai, để nhớ cách dùng theo ngữ cảnh.',
 examples:[['월요일에 수업이 있어요','Thứ Hai có giờ học.'],['두 시에 약속이 있어요','Có hẹn lúc hai giờ.'],['이번 주에 수업이 있어요','Tuần này có giờ học.'],['다음 주에 약속이 있어요','Tuần sau có hẹn.'],['다음 달에 수업이 있어요','Tháng sau có giờ học.']],
 chat:[['언제 약속이 있어요?','Khi nào có hẹn?'],['내일 약속이 있어요','Ngày mai có hẹn.']],
 mistakes:[['월요일 수업이 있어요','월요일에 수업이 있어요','Bài này luyện mốc thời gian có 에, nên cần ghi đủ tiểu từ sau tên thứ. Trong hội thoại có thể lược bớt, nhưng đó không phải mục tiêu câu luyện.'],['내일에 약속이 있어요','내일 약속이 있어요','Khi 내일 chỉ ngày diễn ra sự việc, mẫu thông dụng không thêm 에. Giới hạn nhận xét ở đúng nghĩa thời gian đang học.']],
 choices:[['Điền tiểu từ thời gian: 화요일___ 수업이 있어요.',['이','에','의'],1,'에 chỉ mốc thời gian của giờ học.'],['Chọn tuần sau.',['이번 주','다음 달','다음 주'],2,'다음 주 là tuần sau, 다음 달 là tháng sau.'],['Chọn câu thông dụng cho “ngày mai có hẹn”.',['내일 약속이 있어요','내일에 약속이 있어요','내일 약속이 없어요'],0,'Mẫu mốc thời gian với 내일 thường không thêm 에.'],['이번 주 và 다음 달 lần lượt là gì?',['tuần sau, tháng này','tuần này, tháng sau','tháng này, tuần sau'],1,'이번 là này, 다음 là tiếp theo; 주 là tuần, 달 là tháng.']],
 types:[[tr('Tuần này có hẹn.'),'이번 주에 약속이 있어요','Gắn 에 sau 주.'],[tr('Tháng sau có giờ học.'),'다음 달에 수업이 있어요','Gắn 에 sau 달.'],[tr('Tuần sau có hẹn.'),'다음 주에 약속이 있어요','다음 주 là tuần sau.'],[tr('Thứ Năm có giờ học.'),'목요일에 수업이 있어요','Gắn 에 vào tên thứ.']],
 review:[[tr('Cuộc hẹn vào ngày mai.'),'약속이 내일이에요','Đây là mẫu danh từ + copula, khác với 내일 약속이 있어요.'],[tr('Là năm giờ hai phút.'),'다섯 시 이 분이에요','Phút dùng bộ Hán-Hàn.']],
 },
 {
 slug:'schedule',title:'Đọc và viết lịch cá nhân',skill:'writing',goal:'Đọc lịch có ngày, giờ; viết lịch học hoặc cuộc hẹn với 매일/매주.',
 rule:'일정 là lịch trình, 계획 là kế hoạch, 달력 là tờ/quyển lịch. 매일 nghĩa là mỗi ngày, 매주 là mỗi tuần. 매일 수업이 있어요: ngày nào cũng có giờ học, không thêm 에 vào 매일 trong nghĩa tần suất này. 매주 월요일에 수업이 있어요: mỗi thứ Hai có giờ học. Có thể đặt cả thứ và giờ: 화요일 오전 아홉 시에 약속이 있어요. 휴일 là ngày nghỉ; đừng tự suy ra mọi cuối tuần đều là ngày nghỉ của người nói.',
 lecture:'Bài cuối ghép tên ngày, giờ và một sự việc thành lịch cá nhân. Trước tiên nhận ra tờ lịch và các dòng lịch trình; sau đó đọc xem một dòng nói mỗi ngày, mỗi tuần hay chỉ một lần. Từ chỉ mỗi ngày đứng trước sự việc, còn mỗi tuần có thể đi cùng một thứ cụ thể. Nếu một dòng có cả thứ và giờ, đọc từ mốc lớn đến mốc nhỏ rồi gắn tiểu từ sau phần thời gian cuối. Khi viết lại, giữ đúng ngày và giờ, không chép nguyên mọi dòng. Một ngày được ghi là ngày nghỉ chỉ nói về lịch đã cho, không cho phép suy đoán lịch của người khác.',
 examples:[['이것은 일정이에요','Đây là lịch trình.'],['제 계획이에요 / 이것은 달력이에요','Là kế hoạch của tôi. / Đây là tờ lịch.'],['매일 수업이 있어요','Ngày nào cũng có giờ học.'],['매주 월요일에 수업이 있어요','Mỗi thứ Hai có giờ học.'],['오늘은 휴일이에요','Hôm nay là ngày nghỉ.']],
 chat:[['언제 약속이 있어요?','Khi nào có hẹn?'],['화요일 오전 아홉 시에 약속이 있어요','Thứ Ba có hẹn lúc chín giờ sáng.']],
 mistakes:[['매일에 수업이 있어요','매일 수업이 있어요','매일 mang nghĩa mỗi ngày và làm trạng ngữ trong câu này, không thêm 에. Sau tên thứ trong 매주 월요일에 thì vẫn dùng 에.'],['월요일 매주에 수업이 있어요','매주 월요일에 수업이 있어요','Đặt 매주 trước tên thứ và gắn 에 sau tên thứ. Không gắn 에 vào 매주 trong mẫu tần suất này.']],
 choices:[['일정, 계획, 달력 lần lượt chỉ gì?',['tờ lịch, kế hoạch, lịch trình','lịch trình, tờ lịch, kế hoạch','lịch trình, kế hoạch, tờ lịch'],2,'Phân biệt nội dung lịch trình, kế hoạch và vật là tờ lịch.'],['Chọn mỗi ngày.',['매일','매주','휴일'],0,'매일 là mỗi ngày; 매주 mỗi tuần; 휴일 ngày nghỉ.'],['Chọn lịch mỗi thứ Tư.',['매일 수요일에 수업이 있어요','매주 수요일에 수업이 있어요','수요일 매주에 수업이 있어요'],1,'매주 đứng trước 수요일; 에 sau tên thứ.'],['Đọc 달력 rồi ghi 일정 vào 계획: 휴일 là ngày gì?',['ngày nghỉ','ngày mai','ngày thường'],0,'휴일 nghĩa là ngày nghỉ, cần căn cứ lịch cụ thể.']],
 types:[[tr('Mỗi ngày có hẹn.'),'매일 약속이 있어요','매일 không thêm 에 trong mẫu tần suất.'],[tr('Mỗi thứ Sáu có giờ học.'),'매주 금요일에 수업이 있어요','매주 đứng trước tên thứ có 에.'],[tr('Ngày mai là ngày nghỉ.'),'내일은 휴일이에요','Nói ngày mai là ngày nghỉ của lịch đã cho.'],[tr('Đây là kế hoạch của tôi.'),'이것은 제 계획이에요','제 đứng trước 계획.']],
 review:[[tr('Thứ Bảy có hẹn lúc hai giờ chiều.'),'토요일 오후 두 시에 약속이 있어요','Tên thứ đứng trước giờ; 에 sau 시.'],['Gõ theo thứ tự: hôm kia, hôm qua, ngày mai, ngày kia.','그저께 어제 내일 모레','Xác định cùng một mốc hôm nay.']],
 },
];

const native=/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉)?$/u;
const endings=['이에요','예요','은','는','이','가','의','에'];
const refs=(text:string):string[]=>{
 const tokens:string[]=text.match(/[가-힣]+/gu)??[];
 return [...new Set([...vocabIdsInText(text).filter((id)=>id!=='ko:vocab:gae'),...topik1VocabManifest.filter((row)=>tokens.some((token)=>token===row.hangul||endings.some((tail)=>token===row.hangul+tail)||(row.pos==='numeral'&&native.test(token)&&token.includes(row.hangul)))).map(({id})=>id)])];
};
const C=(key:string,q:C):Question=>choice({key,prompt:q[0],options:q[1].map((x)=>/[가-힣]/u.test(x)?x:vi(x)),correctIndex:q[2],explanation:q[3],vocabIds:refs(q[0]+' '+q[1].join(' '))});
const T=(key:string,q:T,listen=false):Question=>typed({key,prompt:listen?TYPE_SENTENCE:q[0],answers:listen?[q[1]]:q[1].includes(' 시 반')?[q[1],q[1].replace(' 시 반',' 시 삼십 분')]:q[1].includes(' 시 삼십 분')?[q[1],q[1].replace(' 시 삼십 분',' 시 반')]:[q[1]],mode:'hangul',explanation:q[2],vocabIds:refs(q[0]+' '+q[1]),
 ...(/^(?:Gõ câu hỏi|Hỏi cuộc hẹn)/u.test(q[0])?{speechAct:'question' as const}:{}),
 ...(listen?{listen:{speak:q[1],fallback:q[0].replace(POLITE,'(câu lịch sự)')}}:{}),
});
export const unit:Unit={id:UNIT,stageId:STAGE,order:5,titles:{vi:'Giờ và lịch cá nhân',en:'Time and personal schedules'},canDo:[vi('Đọc giờ, phút, giây và phân biệt AM/PM.'),vi('Hỏi thứ và hiểu ngày tương đối theo một mốc rõ ràng.'),vi('Đặt lịch học, cuộc hẹn bằng thời gian + 에; dùng 매일 và 매주.')],...meta({declaration:'unit',item:'t5'})};
// Short inventories revisit T4 words on different days while requiring a new sentence, not a copied answer.
const stockA='잡지 두 권 / 만화책 세 권 / 소설 네 권 / 교과서 다섯 권 / 수첩 한 권\n물 한 병 / 커피 두 잔 / 주스 세 잔 / 콜라 네 병 / 생수 다섯 병 / 음료';
const stockB='잡지 세 권 / 만화책 네 권 / 소설 다섯 권 / 교과서 두 권 / 수첩 여섯 권\n물 두 병 / 커피 세 잔 / 주스 네 잔 / 콜라 다섯 병 / 생수 한 병 / 음료';
const daypartTable='새벽 다섯 시 / 아침 여섯 시 / 오전 아홉 시\n낮 열두 시 / 점심 열두 시 / 오후 두 시 / 저녁 일곱 시 / 밤 열 시\n월요일 / 화요일 / 수요일 / 목요일';
const readings:Readonly<Record<number,{passage:string;q:T}>>={
 0:{passage:stockA,q:[tr('Là hai quyển tạp chí và ba quyển truyện tranh; viết hai câu theo bảng.'),'잡지 두 권이에요 만화책 세 권이에요','Giữ số lượng từng hàng; thêm đuôi lịch sự sau 권.']},
 1:{passage:'손님 여섯 명 / 직원 두 명 / 이웃 네 명 / 동료 한 명 / 어른 다섯 명\n제 나이는 스무 살이에요 우리는 동갑이에요',q:[tr('Có bốn người hàng xóm; dùng hàng xóm làm chủ đề.'),'이웃은 네 명이에요','Dữ liệu bảng nêu bốn người; 명 đếm người.']},
 2:{passage:stockB,q:[tr('Là năm quyển tiểu thuyết và hai quyển sách giáo khoa; viết hai câu theo bảng.'),'소설 다섯 권이에요 교과서 두 권이에요','Không đổi đơn vị sách thành đơn vị ly/chai.']},
 4:{passage:daypartTable+'\n무슨 요일이에요?\n시각: 네 시 정각 / 십 분 / 반 / 오 초',q:[tr('Thời điểm này là đúng bốn giờ.'),'이 시각은 네 시 정각이에요','정각 là đúng giờ tròn; các hàng khác ôn phút, rưỡi và giây.']},
 6:{passage:daypartTable+'\n무슨 요일이에요? 약속이 언제예요?\n오늘 금요일 / 내일 토요일 / 모레 일요일 / 어제 목요일 / 그저께 수요일\n주말: 토요일 일요일 / 평일: 월요일 화요일 수요일 목요일 금요일',q:[tr('Ngày mai là thứ Bảy, ngày kia là Chủ nhật; viết hai câu theo bảng.'),'내일은 토요일이에요 모레는 일요일이에요','Mốc hôm nay trong bảng là thứ Sáu, không dùng ngày hiện tại của thiết bị.']},
};
export const rawLessons:readonly Lesson[]=specs.map((spec,index)=>{
 const slug=`t5-${spec.slug}`,own=introducedBy(UNIT,slug);
 const demo=(text:string)=>text.replace(/[^가-힣\s]/gu,' ').replace(/\s+/gu,' ').trim();
 const chunks=spec.lecture.match(/.{1,380}(?:\s|$)/gu)??[spec.lecture];
 const segments=[say(`${spec.title.replace(/[가-힣]+/gu,'').trim()}. Nghe mẫu, đọc theo rồi thử viết lại.`),hangul(`${demo(spec.examples[0]![0])}, ${demo(spec.examples[0]![0])}`),...chunks.flatMap((text,i)=>[say(text.trim()),hangul(demo(spec.examples[i+1]![0]))]),say('Đọc lại các ví dụ, làm phần chọn rồi tự gõ. Nếu chưa nhớ một từ, nghe lại giọng đọc, che mẫu rồi thử viết trước khi xem đáp án.'),hangul(demo(spec.examples[4]![0]))];
 const blocks:LessonBlock[]=spec.examples.map(([text,translation])=>sentence({text,translation,speak:text.split(' / ').map(x=>(x.match(/[가-힣]+/gu)??[]).join(' ')).join(' | '),vocabIds:refs(text).filter((id)=>own.includes(id))}));
 const reading=readings[index];
 const reviews=spec.review.map((q,i)=>{
  if(i!==0||!reading) return T(`${slug}-review-${i+1}`,q);
  return {...T(`${slug}-review-${i+1}`,reading.q),passage:reading.passage,vocabIds:refs(reading.passage+' '+reading.q[1])};
 });
 return {id:`ko:lesson:${slug}`,stageId:STAGE,unitId:UNIT,order:index+1,skill:spec.skill,titles:{vi:spec.title,en:['Hours on the clock','Minutes, seconds and half past','AM, PM and parts of the day','Weekdays Monday to Thursday','Weekends and weekdays','Relative days and when','Scheduling with the time particle','Reading and writing a personal schedule'][index]!},vocabIds:own,
 blocks:[narration({segments}),objective({text:spec.goal}),rule({text:spec.rule,pattern:t5GrammarManifest[index]!.pattern}),...blocks,dialogue({lines:spec.chat.map(([ko,text],i)=>({who:i===0?'A':'B',ko,vi:text})),vocabIds:refs(spec.chat.map(x=>x[0]).join(' ')).filter(id=>own.includes(id))}),...spec.mistakes.map(([wrong,right,text])=>mistake({wrong,right,text})),tip({variant:'pattern',text:spec.rule}),tip({variant:'strategy',text:'Hôm nay làm hai việc:\n• Che mẫu, tự đọc và viết lại ba ví dụ, rồi mở mẫu đối chiếu ngày và giờ.\n• Làm lại câu sai sau 10 phút, nói rõ bộ số hoặc tiểu từ cần dùng.'})],
 questions:[...spec.choices.map((q,i)=>C(`${slug}-pick-${i+1}`,q)),...spec.types.map((q,i)=>T(`${slug}-type-${i+1}`,q,i===0)),...reviews],...meta({declaration:'lessons',item:slug})};
});
export const schedule:readonly ScheduleRow[]=[17,18,19,20].map((day,i)=>({day,mainLessons:specs.slice(i*2,i*2+2).map(({slug})=>`t5-${slug}`),sideQuests:[],test:{slug:`t5-day${day}`,kind:day===20?'unit':'daily',warmUp:false,reviewVocabIds:[]}}));
assertSchedule(schedule,17);
// New test items: none reuse a practice prompt or its accepted answer.
const assessment:readonly (readonly [number,'lesson-a'|'lesson-b'|'review',T|C])[]=[
 [17,'lesson-a',[tr('Bây giờ là bảy giờ.'),'지금 일곱 시예요','7 giờ dùng 일곱 시.']],
 [17,'lesson-a',[tr('Bây giờ là đúng mười hai giờ.'),'지금 열두 시 정각이에요','12 trước 시 dùng 열두; 정각 là đúng giờ tròn.']],
 [17,'lesson-a',['Đồng hồ 12 giờ chỉ 10:00, chọn câu phù hợp.',['지금 열 시예요','지금 십 시예요','지금 하나 시예요'],0,'Giờ dùng số thuần Hàn trong mẫu này.']],
 [17,'lesson-a',['Đồng hồ 12 giờ chỉ 8:00, chọn cụm phù hợp.',['팔 시','여덟 시','여덟 분'],1,'8 giờ đọc 여덟 시.']],
 [17,'lesson-b',[tr('Là ba giờ bốn mươi lăm phút.'),'세 시 사십오 분이에요','3 giờ dùng 세; 45 phút dùng 사십오.']],
 [17,'lesson-b',[tr('Là tám giờ mười phút.'),'여덟 시 십 분이에요','Giờ thuần Hàn, phút Hán-Hàn.']],
 [17,'lesson-b',['Chọn cụm chỉ 4:30, dùng rưỡi.',['네 시 십오 분','사 시 반','네 시 반'],2,'반 ở sau giờ nghĩa là 30 phút.']],
 [17,'review',[`Ôn T4: ${tr('Là năm quyển truyện tranh.')}`,'만화책 다섯 권이에요','권 đếm sách đóng quyển.']],
 [17,'review',[`Ôn T4: ${tr('Là hai chai cô la.')}`,'콜라 두 병이에요','병 đếm chai và 둘 rút thành 두.']],
 [17,'review',[`Ôn T3: ${tr('Giá là 45.000 won.')}`,'가격은 사만 오천 원이에요','Tiền dùng số Hán-Hàn.']],
 [18,'lesson-a',[tr('Là sáu giờ rưỡi sáng (AM).'),'오전 여섯 시 반이에요','오전 chỉ AM; 반 là rưỡi.']],
 [18,'lesson-a',['Chọn 18:15 trong cách đọc 12 giờ.',['오전 여섯 시 십오 분','오후 여섯 시 십오 분','오후 여섯 시 오십 분'],1,'18:15 là sáu giờ mười lăm phút chiều.']],
 [18,'lesson-a',['Gõ lần lượt buổi tối và ban đêm.','저녁 밤','저녁 là buổi tối, 밤 là ban đêm.']],
 [18,'lesson-a',['Chọn rạng sáng, ban ngày, buổi trưa theo thứ tự.',['낮 새벽 점심','새벽 점심 낮','새벽 낮 점심'],2,'Giữ đúng ba thời điểm được yêu cầu.']],
 [18,'lesson-b',[tr('Thứ Ba không phải thứ Năm.'),'화요일은 목요일이 아니에요','Dùng 이 아니에요 sau 목요일 có patchim.']],
 [18,'lesson-b',['Gõ tên thứ Hai rồi thứ Tư.','월요일 수요일','Hai tên thứ theo đúng thứ tự.']],
 [18,'lesson-b',['Chọn câu hỏi thứ; dùng câu bắt đầu bằng 지금.',['지금 무슨 요일이에요','지금 몇 월이에요','지금 몇 시예요'],0,'무슨 요일 hỏi thứ, không hỏi tháng hay giờ.']],
 [18,'review',[`Ôn ngày 17: ${tr('Bây giờ là đúng tám giờ.')}`,'지금 여덟 시 정각이에요','정각 là đúng giờ tròn.']],
 [18,'review',[`Ôn ngày 17: ${tr('Là mười hai giây.')}`,'십이 초예요','초 dùng số Hán-Hàn 십이.']],
 [18,'review',[`Ôn T4: ${tr('Là bốn ly nước ép.')}`,'주스 네 잔이에요','넷 rút thành 네 trước 잔.']],
 [19,'lesson-a',[tr('Thứ Bảy là cuối tuần.'),'토요일은 주말이에요','Trong lịch mẫu, thứ Bảy thuộc 주말.']],
 [19,'lesson-a',[tr('Chủ nhật không phải ngày thường.'),'일요일은 평일이 아니에요','Trong lịch mẫu Chủ nhật là cuối tuần.']],
 [19,'lesson-a',['Gõ tên thứ Sáu rồi Chủ nhật.','금요일 일요일','금요일 là thứ Sáu; 일요일 là Chủ nhật.']],
 [19,'lesson-a',['Thứ Bảy và Chủ nhật thuộc nhóm nào trong lịch mẫu?',['평일이에요','주말이에요','월요일이에요'],1,'Nhóm cuối tuần là 주말.']],
 [19,'lesson-b',[tr('Cuộc hẹn vào hôm nay.'),'약속이 오늘이에요','오늘 là mốc hôm nay của người nói.']],
 [19,'lesson-b',[`Lấy hôm nay là thứ Bảy. ${tr('Ngày mai là Chủ nhật.')}`,'내일은 일요일이에요','Ngày ngay sau thứ Bảy là Chủ nhật.']],
 [19,'lesson-b',['Chọn hôm qua rồi ngày kia.',['그저께 모레','어제 내일','어제 모레'],2,'어제 ở trước một ngày; 모레 ở sau hai ngày.']],
 [19,'review',[`Ôn ngày 18: ${tr('Là bốn giờ sáng (AM).')}`,'오전 네 시예요','4 giờ dùng 네.']],
 [19,'review',[`Ôn ngày 18: ${tr('Thứ Hai không phải thứ Tư.')}`,'월요일은 수요일이 아니에요','Tên thứ có patchim, dùng 은 và 이 아니에요.']],
 [19,'review',[`Ôn ngày 17: ${tr('Là mười một giờ hai mươi phút.')}`,'열한 시 이십 분이에요','11 giờ dùng 열한; 20 phút dùng 이십.']],
 [20,'lesson-a',[tr('Tháng này có hẹn.'),'이번 달에 약속이 있어요','이번 달 là tháng này, 에 đứng sau 달.']],
 [20,'lesson-a',[tr('Tuần sau có giờ học.'),'다음 주에 수업이 있어요','Tuần sau là 다음 주.']],
 [20,'lesson-a',['Chọn câu “hôm nay có giờ học” theo mẫu thông dụng.',['오늘 수업이 있어요','오늘에 수업이 있어요','오늘 수업이 없어요'],0,'오늘 chỉ mốc sự việc trong mẫu này không thêm 에.']],
 [20,'lesson-a',['Chọn câu “thứ Tư có hẹn”, viết đủ tiểu từ thời gian.',['수요일 약속이 있어요','수요일이 약속이 있어요','수요일에 약속이 있어요'],2,'에 gắn sau mốc thời gian 수요일.']],
 [20,'lesson-b',[tr('Mỗi thứ Ba có hẹn.'),'매주 화요일에 약속이 있어요','매주 đứng trước 화요일에.']],
 [20,'lesson-b',[tr('Hôm nay là ngày nghỉ.'),'오늘은 휴일이에요','Dùng chủ đề 오늘은, nói rõ lịch hôm nay.']],
 [20,'lesson-b',[tr('Là lịch trình của tôi.'),'제 일정이에요','제 đứng trước 일정.']],
 [20,'lesson-b',['Vật dùng xem ngày tháng trên tường được gọi là gì?',['일정이에요','달력이에요','계획이에요'],1,'달력 là tờ hoặc quyển lịch; 일정 là lịch trình.']],
 [20,'review',[`Ôn ngày 17: ${tr('Bây giờ là đúng chín giờ.')}`,'지금 아홉 시 정각이에요','Giờ dùng 아홉, 정각 chỉ giờ tròn.']],
 [20,'review',[`Ôn ngày 17: ${tr('Là sáu giờ bốn mươi phút.')}`,'여섯 시 사십 분이에요','40 phút dùng 사십.']],
 [20,'review',['Ôn ngày 17: gõ số Hán-Hàn và đơn vị cho 18 giây.','십팔 초','Giây dùng 십팔.']],
 [20,'review',[`Ôn ngày 18: ${tr('Là chín giờ rưỡi tối (PM).')}`,'오후 아홉 시 반이에요','PM dùng 오후; rưỡi dùng 반.']],
 [20,'review',['Ôn ngày 18: gõ thứ Ba rồi thứ Tư.','화요일 수요일','Đọc đúng thứ tự hai ngày.']],
 [20,'review',[`Ôn ngày 18: ${tr('Thứ Năm không phải thứ Hai.')}`,'목요일은 월요일이 아니에요','Phân biệt tên các thứ.']],
 [20,'review',[`Ôn ngày 19: ${tr('Thứ Sáu không phải Chủ nhật.')}`,'금요일은 일요일이 아니에요','금요일 và 일요일 là hai thứ khác nhau.']],
 [20,'review',[`Ôn ngày 19: ${tr('Cuộc hẹn không phải ngày kia.')}`,'약속은 모레가 아니에요','모레 không có patchim nên dùng 가 trước 아니에요.']],
 [20,'review',['Ôn ngày 19: gõ thứ Bảy rồi thứ Sáu.','토요일 금요일','Giữ thứ tự yêu cầu thay vì thứ tự lịch.']],
 [20,'review',[`Ôn T4: ${tr('Là sáu quyển sách giáo khoa.')}`,'교과서 여섯 권이에요','Đếm sách đóng quyển dùng 권.']],
 [20,'review',[`Ôn T4: ${tr('Có bảy người hàng xóm.')}`,'이웃 일곱 명이에요','Đếm người dùng 명.']],
 [20,'review',[`Ôn T4: ${tr('Là chín chai nước uống.')}`,'생수 아홉 병이에요','Đếm chai dùng 병.']],
];
const items=assessment.map(([day,category,q],i)=>item({day,category,question:q.length===4?C(`t5-day${day}-assessment-${i+1}`,q):T(`t5-day${day}-assessment-${i+1}`,q)}));
const lessonMeta=Object.fromEntries(specs.map(({slug,goal})=>[`t5-${slug}`,{icon:'시',reason:vi(goal)}]));
export const {lessons,assessments,tests,quests,days}=finishUnit({unitId:UNIT,stageId:STAGE,meta,rawLessons,particleLessons:['t5-time-particle'],schedule,items,lessonMeta,checkpointTitles:{vi:'Checkpoint T5: Giờ và lịch',en:'T5 checkpoint: Time and schedules'}});
export default {unit,lessons,quests,assessments,days,tests} satisfies UnitContent;
