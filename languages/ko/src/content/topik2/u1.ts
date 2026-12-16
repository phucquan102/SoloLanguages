/** Original bridge into grade2: ongoing actions and sequencing; not copied textbook exercises. */
import type {UnitContent} from '../unit-content.ts';
import {topik1VocabManifest} from '../manifest/topik1.ts';
import {topik2VocabManifest} from '../manifest/topik2.ts';
import {vocabularyPairReviews,vocabularyPairPractice} from '../topik1/vocabulary-review.ts';
import {buildLevelTwoUnit,translate as tr} from './lesson-kit.ts';
import type {LessonSpec,ChoiceSpec,AssessmentSpec} from './lesson-kit.ts';
const words=topik2VocabManifest.filter(r=>r.unitId==='ko:unit:topik2-1'),core=words.filter(r=>r.hangul!=='손');
const old=topik1VocabManifest.filter(r=>r.unitId==='ko:unit:t22');
const pair=(i:number)=>vocabularyPairReviews([...topik1VocabManifest,...words],(i<2?old:core).map(r=>r.id.split(':').at(-1)!),[i%3,(i+1)%3]);
const hear=(p:string,o:readonly[string,string,string],c:number,e:string,speak:string,fallback:string):ChoiceSpec=>[p,o,c,e,undefined,{speak,fallback}];
const timeline='민수 씨는 오전 아홉 시에 손을 씻어요. 손을 씻은 후에 책상을 닦아요. 책을 읽기 전에 준비물을 확인해요. 지금은 책을 읽고 있어요.';
const tasks='지은 씨는 걸레로 책상을 닦고 있어요. 수진 씨는 세탁기로 빨래하고 있어요. 민수 씨는 청소기를 사용하고 있어요. 준비물은 걸레와 청소기예요.';
const practice:readonly LessonSpec[]=[
 {slug:'housework',title:'Dọn gọn và chọn đúng dụng cụ',en:'Housework and equipment',skill:'vocabulary',goal:'Nói việc dọn gọn, lau và dụng cụ cần chuẩn bị bằng kiến thức cấp1.',
 rule:'정리하다 là dọn/sắp xếp; 닦다 là lau/chùi, không đổi thành giặt. 청소기 là máy hút bụi, 세탁기 là máy giặt, 걸레 là giẻ lau, 준비물 là vật cần chuẩn bị. Dùng N(으)로 cho công cụ: 걸레로, 세탁기로. 닦다→닦아요, không đổi ㄲ thành ㄱ trong chữ viết; cách đọc từ điển là [닥따]. 정리하다 đọc [정니하다].',
 lecture:'Cấp hai bắt đầu từ một nhiệm vụ quen thuộc nhưng yêu cầu giữ nhiều thông tin hơn. Khi đọc danh sách dọn nhà, hãy tách việc cần làm, đồ vật được làm sạch và dụng cụ dùng cho việc đó. Dọn sách cho gọn khác lau mặt bàn; giặt bằng máy giặt khác dùng máy hút bụi. Những từ mới không thay quy tắc tiểu từ đã học. Đối tượng vẫn đứng với tiểu từ tân ngữ, công cụ dùng tiểu từ chỉ phương tiện. Với động từ lau, chữ viết giữ phụ âm kép của gốc khi chia. Đừng viết lại theo âm nghe gần giống bằng tiếng Việt. Nghe từng câu mẫu, chỉ ra dụng cụ rồi che mẫu và viết lại. Sau khi làm bài, nói bằng tiếng Việt vì sao đổi dụng cụ hoặc đổi động từ làm câu có nghĩa khác.',
 examples:[['책을 정리해요','Tôi sắp xếp sách.'],['걸레로 책상을 닦아요','Tôi lau bàn bằng giẻ.'],['청소기와 세탁기가 있어요','Có máy hút bụi và máy giặt.'],['준비물은 걸레예요','Vật cần chuẩn bị là giẻ lau.'],['손을 씻어요','Tôi rửa tay.']],chat:[['준비물이 뭐예요?','Vật dụng cần chuẩn bị là gì?'],['걸레예요','Là giẻ lau.']],
 mistakes:[["책상을 정리해요 → lau mặt bàn", "책상을 닦아요 → lau mặt bàn", "Sắp xếp khác lau; chọn đúng việc đề yêu cầu."], ["닦다 → 닥아요", "닦다 → 닦아요", "Khi chia 닦다 thành 닦아요, giữ ㄲ trong chữ viết; không viết lại gốc theo âm cuối nghe gần giống."]],
 choices:[...vocabularyPairPractice(words,core.slice(0,6).map(r=>r.id.split(':').at(-1)!),[0,1]),['Dụng cụ nào dùng để giặt quần áo?',['청소기','세탁기','걸레'],1,'세탁기 là máy giặt.'],['Chọn câu lau bàn bằng giẻ.',['걸레로 책상을 닦고 손을 씻어요','세탁기로 책상을 정리하고 손을 씻어요','걸레를 읽고 손을 씻어요'],0,'Giữ đúng công cụ, đối tượng và việc lau.']],
 types:[[tr('Hôm nay tôi sắp xếp sách. Giữ tôi làm chủ đề, hôm nay rồi sách.'),'저는 오늘 책을 정리해요','Giữ việc sắp xếp.'],[tr('Tôi dùng máy hút bụi. Giữ tôi làm chủ đề rồi đồ vật.'),'저는 청소기를 사용해요','Máy hút bụi là tân ngữ.'],[tr('Tôi giặt bằng máy giặt. Giữ tôi làm chủ đề rồi công cụ.'),'저는 세탁기로 빨래해요','Công cụ dùng 로.'],[tr('Tôi rửa tay rồi kiểm tra vật dụng. Không thêm tôi; dùng 고 nối hai việc theo thứ tự.'),'손을 씻고 준비물을 확인해요','Dùng danh từ đúng vai.']],review:pair(0)},
 {slug:'sequence-words',title:'Đọc thứ tự và bảng giờ',en:'Reading order and timetables',skill:'vocabulary',goal:'Dùng 먼저 và 나중에 để sắp việc, giữ rõ thời điểm bắt đầu và việc hoàn tất.',
 rule:'순서 là thứ tự; 먼저 làm trước; 나중 là lúc sau, trong câu này dùng 나중에. 시간표 là bảng giờ. 시작 là sự bắt đầu, 마무리 là việc kết thúc/hoàn tất. 먼저 A, 나중에 B cho biết thứ tự, chưa tự nói B đã xong. Các từ danh từ không tự chia như động từ.',
 lecture:'Một bảng giờ có thể ghi thời điểm bắt đầu nhưng chưa ghi thời điểm mọi việc hoàn tất. Đọc đúng nhãn trước khi trả lời số giờ. Khi thấy từ chỉ trước tiên và lúc sau, hãy đặt các việc lên một dòng thời gian. Điều đứng trước trên trang chưa chắc xảy ra trước nếu câu đang kể lại. Với danh từ chỉ thứ tự hay bảng giờ, dùng tiểu từ theo vai trong câu thay vì tự thêm đuôi động từ. Trong bài này, việc hoàn tất là một danh từ; có thể nói việc hoàn tất cũng cần thiết mà không biến nó thành giờ bắt đầu. Sau khi nghe, tự nói hai việc cần làm theo thứ tự. Giữ đủ người, đối tượng và mốc giờ của đề, rồi đối chiếu xem mình có tự thêm thông tin chưa được cho hay không.',
 examples:[['먼저 순서를 확인해요','Trước tiên tôi kiểm tra thứ tự.'],...core.slice(8).map(r=>[r.example.ko,r.example.vi] as const)],chat:[['먼저 뭐 해요?','Trước tiên bạn làm gì?'],['먼저 준비물을 확인해요','Trước tiên tôi kiểm tra vật dụng cần chuẩn bị.']],
 mistakes:[["먼저 → sau", "먼저 → trước tiên", "먼저 chỉ việc trước tiên; không đảo thành việc làm sau chỉ vì câu có cùng hai hoạt động."], ["시작 → hoàn tất", "시작 → bắt đầu", "시작 chỉ sự bắt đầu; không dùng giờ bắt đầu làm giờ hoàn tất khi bảng chưa cho dữ kiện đó."]],
 choices:[...vocabularyPairPractice(words,core.slice(6).map(r=>r.id.split(':').at(-1)!),[1,2]),['Chọn câu làm việc rồi nghỉ sau.',['먼저 쉬어요. 나중에 일해요','먼저 일해요. 나중에 쉬어요','어제 쉬었어요'],1,'Giữ làm trước, nghỉ sau.'],['Thẻ ghi giờ bắt đầu là chín giờ. Dữ kiện nào chưa được cho?',['시작 시간','수업 시간표','마무리 시간'],2,'Giờ bắt đầu chưa cho biết giờ hoàn tất.']],
 types:[[tr('Tôi kiểm tra thứ tự hôm nay. Giữ tôi làm chủ đề, hôm nay rồi đối tượng.'),'저는 오늘 순서를 확인해요','Nghe đúng đối tượng.'],[tr('Trước tiên tôi đọc thời khóa biểu. Không thêm chủ ngữ.'),'먼저 시간표를 읽어요','Giữ trước tiên.'],[tr('Tôi sắp xếp sách sau. Giữ tôi làm chủ đề, sau rồi đồ vật.'),'저는 나중에 책을 정리해요','나중 đi với 에 trong cụm chỉ thời điểm sau: 나중에.'],[tr('Giờ bắt đầu bài kiểm tra là mười giờ sáng. Dùng bài kiểm tra và bắt đầu làm chủ đề, không thêm giờ kết thúc.'),'시험 시작은 오전 열 시예요','Không đổi bắt đầu thành hoàn tất.']],review:pair(1)},
 {slug:'ongoing',title:'Nói việc đang diễn ra',en:'Describing ongoing actions',skill:'grammar',goal:'Dùng V-고 있어요 để nói hành động đang tiếp diễn, giữ khác thói quen và quá khứ.',
 rule:'Thân động từ + 고 있어요: 읽다→읽고 있어요, 정리하다→정리하고 있어요, 닦다→닦고 있어요. Không gắn nguyên âm 아/어 trước 고. 듣다 giữ ㄷ trước 고: 듣고 있어요. Bài này luyện hành động đang diễn ra; không coi mọi câu -고 있다 đều có duy nhất nghĩa này, và không áp cho mọi tính từ. Viết cách 고 và 있어요.',
 lecture:'Hôm nay làm một việc và ngay lúc này đang làm một việc là hai thông tin khác nhau. Câu hiện tại thường có thể nói thói quen; mẫu mới giúp nhấn hành động đang tiếp diễn trong tình huống cụ thể. Hãy xác định ai đang làm và đối tượng là gì. Không lấy dữ kiện của người này gán cho người khác khi đoạn có ba người. Cách nối dùng gốc động từ rồi phần nối bắt đầu bằng phụ âm, vì vậy động từ nghe giữ phụ âm cuối của gốc. Không mang dạng chia trước nguyên âm của bài khác vào đây. Với câu gõ kiểm khoảng cách, giữ hai từ trong cụm đang làm đúng mẫu. Sau khi làm bài, thử đổi câu sang kể hôm qua rồi giải thích bằng tiếng Việt ý nghĩa đã thay đổi như thế nào.',
 examples:[['지금 책을 읽고 있어요','Bây giờ tôi đang đọc sách.'],['방을 정리하고 있어요','Tôi đang dọn phòng.'],['책상을 닦고 있어요','Tôi đang lau bàn.'],['한국어를 듣고 있어요','Tôi đang nghe tiếng Hàn.']],chat:[['지금 뭐 해요?','Bây giờ bạn đang làm gì?'],['설거지하고 있어요','Tôi đang rửa bát.']],
 mistakes:[["한국어를 들고 있어요", "한국어를 듣고 있어요", "Ở đây cần động từ nghe; 듣다 giữ ㄷ trước 고."], ["읽고있어요", "읽고 있어요", "Viết 고 và 있어요 cách nhau trong mẫu tiếp diễn; câu kiểm khoảng cách yêu cầu giữ đúng hai từ này."]],
 choices:[['Chọn câu nói đang lau bàn.',['책상을 닦았어요','책상을 닦고 있어요','책상을 닦으려고 해요'],1,'Đang làm khác đã làm và định làm.'],['Dạng đang nghe đúng là gì?',['들고 있어요','듣어고 있어요','듣고 있어요'],2,'Giữ ㄷ trước 고.'],['Theo thẻ công việc, Sujin đang làm gì?',['세탁기로 빨래하고 있어요','청소기를 사용하고 있어요','걸레로 책상을 닦고 있어요'],0,'Giữ đúng người.',tasks],['Câu nào chỉ kể việc đã làm?',['책을 읽고 있어요','책을 읽었어요','책을 읽으려고 해요'],1,'Không lấy quá khứ làm tiếp diễn.']],
 types:[[tr('Tôi đang đọc lời nhắn bây giờ. Giữ tôi làm chủ đề, bây giờ rồi đối tượng.'),'저는 지금 메시지를 읽고 있어요','Giữ tiếp diễn.'],[tr('Tôi đang sắp xếp phòng. Giữ tôi làm chủ đề rồi phòng.'),'저는 방을 정리하고 있어요','Dùng gốc 정리하.'],['Gõ đúng khoảng cách: viết “tôi đang nghe nhạc”, tôi làm chủ đề rồi nhạc.','저는 음악을 듣고 있어요','Tách 고 và 있어요.',undefined,undefined,'hangul-strict-spacing'],[tr('Minsu đang lau bàn. Minsu làm chủ đề rồi bàn.'),'민수 씨는 책상을 닦고 있어요','Giữ người và việc.']],review:pair(2)},
 {slug:'before-after',title:'Nói trước và sau một việc',en:'Sequencing before and after',skill:'grammar',goal:'Dùng V-기 전에 và V-(으)ㄴ 후에 mà không đảo thứ tự hai hành động.',
 rule:'V-기 전에: trước khi V; V-(으)ㄴ 후에: sau khi V. 공부하기 전에 손을 씻어요: rửa tay trước khi học. 먹은 후에 읽어요: ăn xong rồi đọc. Nguyên âm + ㄴ: 정리한 후에; phụ âm + 은: 읽은 후에; ㄹ rụng trước ㄴ: 만든 후에; 듣다→들은 후에. 듣기 전에 giữ ㄷ trước 기. Đây là thứ tự tương đối, không tự khẳng định cả hai việc đều đã xảy ra.',
 lecture:'Đừng chỉ nhớ từ trước và sau riêng lẻ. Hãy xem hành động nào nằm trong phần trước khi hoặc sau khi, rồi đặt cả hai hành động lên một dòng thời gian. Câu rửa tay trước khi ăn đặt việc rửa tay trước, dù động từ ăn xuất hiện ở đầu câu. Câu ăn xong rồi đọc đặt việc ăn trước. Mẫu sau khi cần cách ghép theo âm cuối của gốc động từ. Gốc kết thúc bằng âm lờ bỏ âm ấy ở đây; động từ nghe đổi phụ âm khi nối trước nguyên âm. Mẫu trước khi bắt đầu bằng phụ âm nên giữ gốc nghe. Trong câu viết, giữ khoảng cách giữa động từ và danh từ phụ thuộc. Sau khi hoàn thành, tự vẽ hai mũi tên cho hai câu rồi kiểm xem thứ tự mình viết có khớp lời Việt hay không.',
 examples:[['밥을 먹기 전에 손을 씻어요','Tôi rửa tay trước khi ăn cơm.'],['책을 읽은 후에 편지를 써요','Tôi viết thư sau khi đọc sách.'],['방을 정리한 후에 쉬어요','Tôi nghỉ sau khi dọn phòng.'],['음악을 듣기 전에 준비물을 확인해요','Tôi kiểm tra vật dụng trước khi nghe nhạc.']],chat:[['언제 손을 씻어요?','Bạn rửa tay khi nào?'],['밥을 먹기 전에 씻어요','Tôi rửa trước khi ăn cơm.']],
 mistakes:[["먹기 전에 씻어요 → ăn rồi rửa", "먹기 전에 씻어요 → rửa rồi ăn", "Không lấy vị trí từ trên trang làm thứ tự hành động."], ["만들다 → 만들은 후에", "만들다 → 만든 후에", "Thân 만들 bỏ ㄹ trước ㄴ trong mẫu 만든 후에; không giữ cả ㄹ rồi thêm 은 như thân có phụ âm khác."]],
 choices:[['Chọn câu dọn phòng xong mới nghỉ.',['방을 정리하기 전에 쉬어요','방을 정리한 후에 쉬어요','방을 정리하고 싶어요'],1,'Nghỉ sau việc dọn.'],['Chọn dạng sau khi nghe.',['들은 후에','듣은 후에','들기 후에'],0,'듣다 đổi ㄷ trước nguyên âm.'],['Theo dòng thời gian, Minsu làm gì trước việc lau bàn?',['책을 읽어요','편지를 써요','손을 씻어요'],2,'Rửa tay trước lau bàn.',timeline],['Chọn câu chưa khẳng định đã đọc xong.',['책을 읽었어요','책을 읽기 전에 쉬어요','책을 읽은 후에 편지를 썼어요'],1,'Câu nói nghỉ trước khi đọc không xác nhận đọc xong.']],
 types:[[tr('Tôi kiểm tra bảng giờ trước khi đến trường. Giữ tôi làm chủ đề, đến trường trước mẫu trước khi rồi đối tượng kiểm tra.'),'저는 학교에 가기 전에 시간표를 확인해요','Giữ kiểm tra trước, đi sau.'],[tr('Tôi viết lời nhắn sau khi ăn cơm. Giữ tôi làm chủ đề, ăn cơm trong mẫu sau khi rồi việc viết.'),'저는 밥을 먹은 후에 메시지를 써요','Viết sau ăn.'],[tr('Tôi nghỉ sau khi làm quà. Giữ tôi làm chủ đề, quà rồi mẫu sau khi.'),'저는 선물을 만든 후에 쉬어요','Bỏ ㄹ trước ㄴ.'],[tr('Tôi rửa tay trước khi đọc sách. Giữ tôi làm chủ đề; đọc sách trong mẫu trước khi rồi rửa tay.'),'저는 책을 읽기 전에 손을 씻어요','Không đảo hai việc.']],review:pair(3)},
 {slug:'listen-actions',title:'Nghe việc của từng người',en:'Listening for each person’s action',skill:'listening',goal:'Giữ đúng người, công cụ và hành động đang làm trong hội thoại ngắn.',
 rule:'Nghe câu đang làm không chỉ nhận ra một danh từ. Giữ cả người, công cụ và đối tượng. 고 있어요 khác 고 싶어요, đã làm hoặc định làm. Không thêm giờ kết thúc khi người nói chưa nêu.',
 lecture:'Trong một cuộc gọi, người nghe có thể hỏi vì sao bạn chưa đi được và bạn trả lời mình đang làm việc gì. Điều quan trọng là xác định hành động đang diễn ra, không chỉ nhận diện một từ về dọn nhà. Với đoạn nhiều người, ghi từng tên cùng một việc thay vì ghép công cụ của người này với công việc của người khác. Nếu lời nói chỉ có bây giờ, không tự suy ra giờ hoàn thành. Khi câu hỏi yêu cầu chọn lời đáp, hãy xét điều người kia hỏi chứ không chọn câu có nhiều từ giống đoạn nhất. Nghe lại một lần để kiểm người, một lần để kiểm việc. Sau khi nộp, so sánh lời giải và tự nói bằng tiếng Việt dữ kiện nào khiến các phương án còn lại sai.',
 examples:[['민수 씨는 청소기를 사용하고 있어요','Minsu đang dùng máy hút bụi.'],['지은 씨는 걸레로 책상을 닦고 있어요','Jieun đang lau bàn bằng giẻ.'],['수진 씨는 세탁기로 빨래하고 있어요','Sujin đang giặt bằng máy giặt.'],['준비물을 확인하고 있어요','Tôi đang kiểm tra vật dụng cần chuẩn bị.']],chat:[['지금 전화할 수 있어요?','Bây giờ bạn có thể gọi điện không?'],['미안해요, 지금 설거지하고 있어요','Xin lỗi, bây giờ tôi đang rửa bát.']],
 mistakes:[["빨래하고 있어요 → đã giặt xong", "빨래하고 있어요 → đang giặt", "빨래하고 있어요 xác nhận việc giặt đang tiếp diễn; câu này chưa xác nhận người nói đã giặt xong."], ["정리하고 싶어요 → đang dọn", "정리하고 있어요 → đang dọn", "고 싶어요 nói mong muốn; khi đề yêu cầu hành động đang diễn ra thì cần giữ mẫu 고 있어요."]],
 choices:[hear('Nghe rồi chọn hành động đang diễn ra.',['책을 읽었어요','책상을 닦고 있어요','책상을 닦으려고 해요'],1,'Nghe đến cuối: 닦고 있어요 nói đang lau. 닦으려고 해요 nói định lau, còn 책을 읽었어요 nói đã đọc sách.','지금 걸레로 책상을 닦고 있어요','Nếu không có âm thanh: người nói đang lau bàn bằng giẻ. Chọn việc đang diễn ra.'),hear('Nghe câu hỏi rồi chọn lời đáp phù hợp.',['지금 방을 정리하고 있어요','어제 학교에 갔어요','내일 시험이에요'],0,'지금 hỏi việc ở hiện tại. Dọn phòng trả lời đúng việc đang làm. Phương án có 어제 nói về hôm qua, phương án có 내일 nói về ngày mai.','지금 뭐 하고 있어요?','Nếu không có âm thanh: người kia hỏi bạn đang làm gì bây giờ. Chọn lời đáp.'),['Theo thẻ công việc, ai dùng máy hút bụi?',['지은 씨','수진 씨','민수 씨'],2,'Tìm 청소기 (máy hút bụi) rồi đọc chủ thể ngay trước hành động 사용하고 있어요: 민수 씨.',tasks],['Minsu cần rời nhà lúc 10 giờ. Điều gì trong thẻ còn thiếu để biết liệu bạn ấy có dọn xong trước khi đi?',['Danh sách vật dụng','Giờ hoàn tất','Công cụ đang dùng'],1,'Thẻ chỉ nói Minsu đang dùng máy hút bụi. Nếu chưa biết giờ hoàn tất, bạn chưa thể kết luận sẽ xong trước 10 giờ.',tasks]],
 types:[[tr('Jieun đang sắp xếp sách. Jieun làm chủ đề rồi sách.'),'지은 씨는 책을 정리하고 있어요','Nghe đúng người.'],[tr('Sujin đang nghe tiếng Hàn. Sujin làm chủ đề rồi tiếng Hàn.'),'수진 씨는 한국어를 듣고 있어요','Giữ nghe và tiếp diễn.'],[tr('Bây giờ tôi đang rửa bát. Giữ tôi làm chủ đề, bây giờ rồi hành động.'),'저는 지금 설거지하고 있어요','Không thêm giờ kết thúc.'],[tr('Minsu đang đọc bảng giờ. Minsu làm chủ đề rồi đối tượng.'),'민수 씨는 시간표를 읽고 있어요','Giữ bảng giờ.']],review:pair(4)},
 {slug:'read-timeline',title:'Đọc lịch việc và thứ tự thực hiện',en:'Reading a sequence of tasks',skill:'reading',goal:'Tìm việc trước/sau từ đoạn ngắn, không chép câu mẫu hoặc đảo mốc giờ.',
 rule:'Đọc từng quan hệ trước/sau rồi mới chọn thứ tự. Giữ thời điểm bắt đầu riêng với lúc hoàn tất. Một việc đang làm chưa tự có giờ kết thúc; không suy người đã xong chỉ từ kế hoạch.',
 lecture:'Đoạn đọc có thể kể ba hay bốn việc nhưng câu hỏi chỉ yêu cầu một quan hệ giữa hai việc. Hãy gạch đúng hai hành động cần đối chiếu. Với câu trước khi, việc nằm sau ở mặt chữ có thể xảy ra trước. Với câu sau khi, kiểm việc đã đặt làm mốc và việc xảy ra sau mốc ấy. Khi đoạn dùng chủ đề tên người, đừng đổi sang người khác chỉ vì tên ấy xuất hiện ở câu hỏi kế tiếp. Giữ nguyên giờ bắt đầu, không biến nó thành giờ kết thúc. Sau khi tìm đáp án, nói bằng tiếng Việt câu nào trong đoạn làm căn cứ. Nếu phải tự thêm một việc, một giờ hoặc một kết quả để phương án đúng thì dữ kiện đó chưa đủ để chọn.',
 examples:[['먼저 순서를 확인해요','Trước tiên tôi kiểm tra thứ tự.'],['책을 읽기 전에 손을 씻어요','Tôi rửa tay trước khi đọc sách.'],['손을 씻은 후에 책상을 닦아요','Tôi lau bàn sau khi rửa tay.'],['나중에 마무리를 해요','Tôi làm phần hoàn tất sau.']],chat:[['준비물을 언제 확인해요?','Bạn kiểm tra vật dụng khi nào?'],['책을 읽기 전에 확인해요','Tôi kiểm tra trước khi đọc sách.']],
 mistakes:[["읽기 전에 확인해요 → đọc trước", "읽기 전에 확인해요 → kiểm tra trước", "Trong 읽기 전에 확인해요, việc kiểm tra xảy ra trước đọc; không lấy thứ tự động từ trên trang làm thứ tự thực hiện."], ["읽은 후에 확인해요 → kiểm tra trước đọc", "읽기 전에 확인해요 → kiểm tra trước đọc", "Mẫu sau khi đặt việc kiểm tra sau đọc, trái với yêu cầu kiểm tra trước khi bắt đầu đọc."]],
 choices:[['Theo dòng thời gian, Minsu đang làm gì?',['책을 읽고 있어요','책상을 닦고 있어요','손을 씻고 있어요'],0,'Đọc câu bây giờ.',timeline],['Theo dòng thời gian, trước khi đọc, người này kiểm tra gì?',['연락처','준비물','주소'],1,'Giữ đối tượng được nêu.',timeline],['Theo dòng thời gian, câu nào KHÔNG đúng?',['민수 씨는 지금 책을 읽고 있어요','민수 씨는 손을 씻은 후에 책상을 닦아요','민수 씨는 책을 읽은 후에 준비물을 확인해요'],2,'Thẻ ghi kiểm tra trước khi đọc.',timeline],['Bảng chỉ cho giờ bắt đầu, điều nào không nên tự thêm?',['마무리 시간','시작 시간','시간표'],0,'Không tự thêm giờ kết thúc.']],
 types:[[tr('Minsu rửa tay trước khi sắp xếp sách. Minsu làm chủ đề; sắp xếp sách trong mẫu trước khi.'),'민수 씨는 책을 정리하기 전에 손을 씻어요','Giữ hai việc đúng thứ tự.'],[tr('Jieun gọi điện sau khi đọc sách. Jieun làm chủ đề, đọc sách trong mẫu sau khi rồi gọi.'),'지은 씨는 책을 읽은 후에 전화해요','Giữ gọi sau đọc.'],[tr('Trước tiên tôi kiểm tra vật dụng cần chuẩn bị. Giữ tôi làm chủ đề, trước tiên rồi đối tượng.'),'저는 먼저 준비물을 확인해요','Giữ đối tượng.'],[tr('Tôi nghỉ ở nhà sau. Giữ tôi làm chủ đề, sau rồi nơi.'),'저는 나중에 집에서 쉬어요','Giữ mốc sau.']],review:pair(5)},
 {slug:'read-housework',title:'Đối chiếu người, việc và dụng cụ',en:'Matching people, tasks and tools',skill:'reading',goal:'Đọc đoạn nhiều nhân vật, phân biệt điều được nói và điều chưa được xác nhận.',
 rule:'Đừng trộn dữ kiện giữa các dòng nhân vật. 준비물 trả lời cần gì, 고 있어요 trả lời đang làm gì, 마무리 시간 trả lời khi nào hoàn tất. Nếu đoạn không cho giờ, không tự tạo giờ từ việc đang làm.',
 lecture:'Một đoạn mô tả ba người đòi hỏi giữ các cặp thông tin đi cùng nhau. Tên người và động từ là một cặp, hành động và dụng cụ là một cặp khác. Có thể bắt gặp cùng từ bàn trong nhiều câu nhưng nhiệm vụ của mỗi người vẫn khác nhau. Đọc yêu cầu trước để biết cần tìm câu đúng hay câu không đúng. Trong câu phủ định, một phương án chỉ thay người cũng có thể làm cả phát biểu sai. Khi viết lại, giữ đúng chủ thể được đề nêu và đủ tiểu từ để không đổi vai của đồ vật. Sau khi làm, tự lập ba dòng tên người và việc đang làm. Đối chiếu mỗi dòng với đoạn thay vì chỉ kiểm xem từ vựng trong phương án có quen hay không.',
 examples:[['지은 씨는 책상을 닦고 있어요','Jieun đang lau bàn.'],['수진 씨는 빨래하고 있어요','Sujin đang giặt đồ.'],['민수 씨는 청소기를 사용해요','Minsu dùng máy hút bụi.'],['마무리 시간을 확인해요','Tôi kiểm tra giờ hoàn tất.']],chat:[['누가 빨래하고 있어요?','Ai đang giặt đồ?'],['수진 씨가 빨래하고 있어요','Sujin đang giặt đồ.']],
 mistakes:[["수진 씨 → máy hút bụi", "민수 씨 → máy hút bụi", "Trong thẻ, Minsu dùng máy hút bụi còn Sujin giặt đồ; không ghép công cụ của Minsu vào dòng Sujin."], ["마무리 시간 → việc đang làm", "마무리 시간 → giờ hoàn tất", "Giờ hoàn tất trả lời khi nào làm xong; nó không phải tên công việc đang được thực hiện."]],
 choices:[['Theo thẻ công việc, Jieun dùng gì?',['세탁기','청소기','걸레'],2,'Jieun dùng giẻ.',tasks],['Theo thẻ công việc, câu nào KHÔNG đúng?',['수진 씨는 청소기를 사용하고 있어요','민수 씨는 청소기를 사용하고 있어요','지은 씨는 책상을 닦고 있어요'],0,'Sujin đang giặt bằng máy giặt.',tasks],['Theo thẻ công việc, vật dụng cần chuẩn bị gồm gì?',['세탁기와 책','걸레와 청소기','책과 연필'],1,'Giữ cặp dụng cụ được ghi.',tasks],['Đang giặt cho biết chắc điều gì?',['마무리를 했어요','내일 빨래할 거예요','지금 빨래하고 있어요'],2,'Chỉ khẳng định việc đang diễn ra.']],
 types:[[tr('Jieun lau bàn bằng giẻ. Jieun làm chủ đề, công cụ rồi bàn.'),'지은 씨는 걸레로 책상을 닦아요','Giữ người và dụng cụ.'],[tr('Sujin giặt bằng máy giặt. Sujin làm chủ đề rồi công cụ.'),'수진 씨는 세탁기로 빨래해요','Giữ công cụ máy giặt.'],[tr('Minsu dọn phòng sau khi đọc sách. Minsu làm chủ đề; đọc sách trong mẫu sau khi.'),'민수 씨는 책을 읽은 후에 방을 정리해요','Dọn phòng sau đọc.'],[tr('Vật cần chuẩn bị là máy hút bụi. Giữ vật cần chuẩn bị làm chủ đề.'),'준비물은 청소기예요','Không nhầm dụng cụ.']],review:pair(6)},
 {slug:'consolidation',title:'Vận dụng: đang làm, trước và sau',en:'Applying ongoing actions and sequences',skill:'writing',goal:'Viết câu giữ đúng người, thời điểm, công cụ và thứ tự, rồi kiểm bằng đoạn mới.',
 rule:'Trước khi viết, xác định sự việc đang xảy ra hay quan hệ trước/sau. Giữ đủ vai người và đối tượng. 듣고/듣기 giữ ㄷ; 들은 đổi ㄷ trước nguyên âm. 만든 rụng ㄹ. Không tự lấy kế hoạch làm bằng chứng đã hoàn thành.',
 lecture:'Ở cuối chặng, hãy tự kiểm nội dung trước khi kiểm chữ. Ai thực hiện việc gì, với dụng cụ nào, vào lúc nào và trước hay sau việc nào. Một câu đúng cách chia nhưng đảo thứ tự vẫn không trả lời đúng đề. Khi nghe, gõ đúng lời đã phát; khi tự viết, đọc các ràng buộc của đề và giữ đủ thông tin. Đừng chép một tên hay một giờ trong đoạn nếu đề hỏi cả hành động. Với động từ nghe, kiểm phụ âm đầu của phần nối để chọn đúng gốc. Với mẫu sau khi của động từ làm, nhớ cách rút phụ âm cuối. Sau khi chấm, phân loại lỗi của mình thành nghĩa, thứ tự, tiểu từ, cách chia hoặc khoảng cách. Chọn một ví dụ mới để sửa đúng loại lỗi ấy rồi thử lại sau một khoảng nghỉ.',
 examples:[['지금 준비물을 확인하고 있어요','Bây giờ tôi đang kiểm tra vật dụng.'],['책상을 닦기 전에 걸레를 준비해요','Tôi chuẩn bị giẻ trước khi lau bàn.'],['편지를 쓴 후에 쉬어요','Tôi nghỉ sau khi viết thư.'],['선물을 만든 후에 보내요','Tôi gửi quà sau khi làm xong.']],chat:[['지금 뭐 하고 있어요?','Bây giờ bạn đang làm gì?'],['시간표를 확인하고 있어요','Tôi đang kiểm tra bảng giờ.']],
 mistakes:[["들은 전에", "듣기 전에", "Mẫu trước khi dùng 기, không dùng dạng bổ nghĩa của mẫu sau khi."], ["만들은 후에", "만든 후에", "Thân 만들 bỏ ㄹ trước ㄴ trong mẫu sau khi; không thêm 은 vào thân còn nguyên ㄹ."]],
 choices:[['Chọn câu nghe rồi mới viết.',['한국어를 듣기 전에 써요','한국어를 들은 후에 써요','한국어를 쓰고 싶어요'],1,'Việc nghe xảy ra trước viết.'],hear('Nghe rồi chọn đúng trình tự.',['손을 씻고 책을 읽어요','책을 읽고 손을 씻어요','책을 읽고 싶어요'],0,'Giữ rửa trước đọc.','책을 읽기 전에 손을 씻어요','Nếu không có âm thanh: người nói rửa tay trước khi đọc sách. Chọn đúng thứ tự.'),['Chọn câu đang làm, không chỉ ý định.',['방을 정리하려고 해요','방을 정리했어요','방을 정리하고 있어요'],2,'Giữ tiếp diễn.'],['Chọn dạng sau khi làm quà.',['선물을 만들은 후에','선물을 만든 후에','선물을 만들기 후에'],1,'ㄹ rụng trước ㄴ.']],
 types:[[tr('Sujin đang kiểm tra vật dụng. Sujin làm chủ đề rồi đối tượng.'),'수진 씨는 준비물을 확인하고 있어요','Giữ tiếp diễn.'],[tr('Tôi gọi điện trước khi ăn cơm. Giữ tôi làm chủ đề, ăn cơm trong mẫu trước khi rồi gọi.'),'저는 밥을 먹기 전에 전화해요','Giữ gọi trước ăn.'],[tr('Tôi sắp xếp sách sau khi nghe tiếng Hàn. Giữ tôi làm chủ đề; nghe tiếng Hàn trong mẫu sau khi.'),'저는 한국어를 들은 후에 책을 정리해요','듣다 đổi ㄷ thành ㄹ trước nguyên âm: 들은 후에.'],[tr('Trước tiên tôi đọc bảng giờ, sau đó dọn phòng. Không thêm tôi; dùng 먼저, nối 고, 나중에 rồi nơi làm tân ngữ.'),'먼저 시간표를 읽고 나중에 방을 정리해요','Giữ hai mốc và việc.']],review:pair(7)},
];
const assessment:AssessmentSpec[]=[];
const add=(day:number,category:AssessmentSpec[1],rows:readonly AssessmentSpec[2][])=>rows.forEach(q=>assessment.push([day,category,q]));
add(1,'lesson-a',[
 [tr('Minsu sắp xếp sách hôm nay. Minsu làm chủ đề, hôm nay rồi sách.'),'민수 씨는 오늘 책을 정리해요','Giữ đúng người và hành động.'],
 ['Chọn câu dùng máy giặt, không dùng máy hút bụi.',['세탁기를 사용해요','청소기를 사용해요','걸레를 사용해요'],0,'Phân biệt công cụ.'],
 [tr('Tôi lau bàn ở nhà. Giữ tôi làm chủ đề, nơi rồi bàn.'),'저는 집에서 책상을 닦아요','Giữ lau bàn.'],
 ['Chọn đúng vật dụng cần chuẩn bị cho việc lau bàn trong thẻ: cần giẻ lau.',['준비물은 책이에요','준비물은 걸레 하나예요','준비물은 세탁기예요'],1,'Giữ giẻ lau.'],
]);
add(1,'lesson-b',[
 [tr('Tôi đọc bảng giờ hôm nay. Giữ tôi làm chủ đề, hôm nay rồi đối tượng.'),'저는 오늘 시간표를 읽어요','Giữ bảng giờ.'],
 ['Chọn thứ tự học trước, gọi điện sau.',['먼저 전화해요. 나중에 공부해요','어제 공부했어요','먼저 공부해요. 나중에 전화해요'],2,'Giữ đúng trước/sau.'],
 [tr('Giờ bắt đầu lớp học là hai giờ chiều. Giữ lớp học và bắt đầu làm chủ đề.'),'수업 시작은 오후 두 시예요','Giữ bắt đầu.'],
]);
add(1,'review',[
 ['Ôn cấp1: chọn từ chỉ người nhận kính trọng.',['께','께서','를'],0,'께 khác 께서.'],
 [tr('Tôi định gửi quà cho bạn ngày mai. Giữ tôi làm chủ đề, ngày mai, người nhận 한테 rồi quà.'),'저는 내일 친구한테 선물을 보내려고 해요','Ôn ý định.'],
 ['Ôn cấp1: chọn lời rủ cùng viết thư.',['같이 편지를 씁니다','같이 편지를 씁시다','같이 편지를 썼어요'],1,'Rủ khác câu kể.'],
]);
add(2,'lesson-a',[
 [tr('Minsu đang đọc lời nhắn. Minsu làm chủ đề rồi lời nhắn.'),'민수 씨는 메시지를 읽고 있어요','Giữ tiếp diễn.'],
 ['Chọn câu đang giặt đồ, không phải đã giặt.',['빨래했어요','빨래하려고 해요','빨래하고 있어요'],2,'Giữ tiếp diễn.'],
 [tr('Jieun đang nghe nhạc. Jieun làm chủ đề rồi nhạc.'),'지은 씨는 음악을 듣고 있어요','Giữ ㄷ.'],
 ['Thẻ ghi Sujin đang dọn phòng. Câu nào đúng?',['수진 씨는 방을 정리하고 있어요','수진 씨는 방을 정리했어요','수진 씨는 방을 정리하려고 해요'],0,'Đang làm khác đã/định làm.'],
]);
add(2,'lesson-b',[
 [tr('Tôi kiểm tra vật dụng trước khi học. Giữ tôi làm chủ đề, học trong mẫu trước khi rồi vật dụng.'),'저는 공부하기 전에 준비물을 확인해요','Kiểm trước học.'],
 ['Chọn dạng sau khi đọc thư.',['편지를 읽기 전에','편지를 읽은 후에','편지를 읽으려고'],1,'Giữ sau khi.'],
 [tr('Tôi gọi điện sau khi sắp xếp phòng. Giữ tôi làm chủ đề, dọn phòng trong mẫu sau khi rồi gọi.'),'저는 방을 정리한 후에 전화해요','Giữ trình tự.'],
]);
add(2,'review',[
 ['Ôn ngày1: thẻ ghi việc hoàn tất. Chọn đúng nhãn.',['준비물','시작','마무리'],2,'Giữ nhãn hoàn tất.'],
 [tr('Minsu kiểm tra thứ tự. Minsu làm chủ đề rồi đối tượng.'),'민수 씨는 순서를 확인해요','Ôn thứ tự.'],
 ['Ôn ngày1: chọn câu giặt bằng máy giặt.',['세탁기로 빨래해요','청소기로 빨래해요','걸레로 빨래해요'],0,'Ôn dụng cụ.'],
]);
add(3,'lesson-a',[
 hear('Nghe rồi chọn đúng người và việc.',['민수 씨가 책을 읽고 있어요','지은 씨가 책을 정리하고 있어요','수진 씨가 책상을 닦고 있어요'],1,'Giữ Jieun và dọn sách.','지은 씨가 지금 책을 정리하고 있어요','Nếu không có âm thanh: Jieun đang sắp xếp sách. Chọn câu cùng người và việc.'),
 [tr('Sujin đang dùng máy hút bụi ở nhà. Sujin làm chủ đề, nơi rồi công cụ.'),'수진 씨는 집에서 청소기를 사용하고 있어요','Giữ công cụ.'],
 ['Thẻ: Minsu đang rửa tay. Chọn câu KHÔNG đúng.',['민수 씨는 손을 씻고 있어요','민수 씨가 손을 씻고 있어요','민수 씨는 설거지하고 있어요'],2,'Không đổi rửa tay thành rửa bát.'],
 [tr('Jieun đang kiểm tra bảng giờ. Jieun làm chủ đề rồi bảng giờ.'),'지은 씨는 시간표를 확인하고 있어요','Giữ đối tượng.'],
]);
add(3,'lesson-b',[
 ['Thẻ: rửa tay trước khi lau bàn. Việc nào trước?',['먼저 손을 씻어요','먼저 책상을 닦아요','먼저 책을 정리해요'],0,'Giữ thứ tự.'],
 [tr('Sujin viết thư sau khi ăn cơm. Sujin làm chủ đề; ăn cơm trong mẫu sau khi.'),'수진 씨는 밥을 먹은 후에 편지를 써요','Giữ viết sau ăn.'],
 ['Thẻ: Minsu đọc sau khi nghe. Chọn câu đúng.',['민수 씨는 듣기 전에 읽어요','민수 씨는 들은 후에 읽어요','민수 씨는 읽고 싶어요'],1,'Giữ nghe trước đọc.'],
]);
add(3,'review',[
 ['Ôn ngày2: chọn câu định làm, chưa phải đang làm.',['책을 읽고 있어요','책을 읽었어요','책을 읽으려고 해요'],2,'Ôn ý định khác tiếp diễn.'],
 [tr('Tôi nghỉ sau khi đọc lời nhắn. Giữ tôi làm chủ đề; đọc lời nhắn trong mẫu sau khi.'),'저는 메시지를 읽은 후에 쉬어요','Ôn trình tự.'],
 ['Ôn ngày1: thẻ liệt kê vật dụng là giẻ và máy giặt. Chọn câu đúng nhãn.',['준비물은 걸레와 세탁기예요','시간표는 걸레와 세탁기예요','순서는 걸레와 세탁기예요'],0,'Ôn nhãn vật dụng.'],
]);
add(4,'lesson-a',[
 [tr('Minsu đang giặt bằng máy giặt. Minsu làm chủ đề rồi công cụ.'),'민수 씨는 세탁기로 빨래하고 있어요','Giữ người và công cụ.'],
 ['Thẻ: Jieun lau, Sujin giặt. Ai giặt?',['민수 씨','수진 씨','지은 씨'],1,'Giữ đúng người.'],
 [tr('Tôi kiểm tra thứ tự trước khi lau bàn. Giữ tôi làm chủ đề; lau bàn trong mẫu trước khi.'),'저는 책상을 닦기 전에 순서를 확인해요','Giữ kiểm tra trước.'],
 ['Thẻ: Minsu đang dùng máy hút bụi. Câu nào KHÔNG đúng?',['민수 씨는 청소기를 사용하고 있어요','민수 씨가 청소기를 사용하고 있어요','민수 씨는 세탁기를 사용하고 있어요'],2,'Không đổi công cụ.'],
]);
add(4,'lesson-b',[
 [tr('Jieun gọi điện trước khi đọc thư. Jieun làm chủ đề; đọc thư trong mẫu trước khi.'),'지은 씨는 편지를 읽기 전에 전화해요','Giữ gọi trước đọc.'],
 ['Thẻ: Sujin dọn sách rồi nghe nhạc. Chọn đúng trình tự.',['수진 씨는 책을 정리한 후에 음악을 들어요','수진 씨는 책을 정리하기 전에 음악을 들어요','수진 씨는 음악을 듣고 있어요'],0,'Giữ dọn trước nghe.'],
 [tr('Minsu nghỉ sau khi làm túi. Minsu làm chủ đề; làm túi trong mẫu sau khi.'),'민수 씨는 가방을 만든 후에 쉬어요','Giữ 만든.'],
 ['Thẻ chỉ nói đang dọn phòng. Dữ kiện nào chưa rõ?',['Người đang làm việc','Thời điểm làm xong việc dọn','Căn phòng đang được dọn'],1,'Chưa có giờ hoàn tất.'],
]);
add(4,'review',[
 [tr('Jieun lau bàn ở nhà. Jieun làm chủ đề, nơi rồi đối tượng.'),'지은 씨는 집에서 책상을 닦아요','Ôn việc lau.'],
 ['Ôn ngày1: chọn cặp máy hút bụi / giẻ lau.',['세탁기 / 걸레','청소기 / 세탁기','청소기 / 걸레'],2,'Ôn đúng thứ tự cặp.'],
 [tr('Trước tiên Minsu kiểm tra bảng giờ. Minsu làm chủ đề, trước tiên rồi đối tượng.'),'민수 씨는 먼저 시간표를 확인해요','Ôn bảng giờ.'],
 ['Ôn ngày1: bắt đầu chín giờ, hoàn tất mười giờ. Chọn câu đúng.',['시작은 아홉 시예요. 마무리는 열 시예요','시작은 열 시예요. 마무리는 아홉 시예요','시작은 열한 시예요. 마무리는 열 시예요'],0,'Không đảo hai nhãn.'],
 [tr('Sujin đang đọc sách ở nhà. Sujin làm chủ đề, nơi rồi đối tượng.'),'수진 씨는 집에서 책을 읽고 있어요','Ôn tiếp diễn.'],
 ['Ôn ngày2: điền đang nghe: 한국어를 (   ) 있어요.',['들고','듣고','듣어고'],1,'Giữ ㄷ trước 고.'],
 [tr('Jieun nghỉ sau khi nghe nhạc. Jieun làm chủ đề; nghe nhạc trong mẫu sau khi.'),'지은 씨는 음악을 들은 후에 쉬어요','Ôn 들은.'],
 ['Ôn ngày2: chọn rửa trước ăn.',['밥을 먹은 후에 손을 씻어요','밥을 먹고 싶어요','밥을 먹기 전에 손을 씻어요'],2,'Không đảo thứ tự.'],
 [tr('Tôi định đọc thư ngày mai. Giữ tôi làm chủ đề, ngày mai rồi đối tượng.'),'저는 내일 편지를 읽으려고 해요','Ôn cấp1 ý định.'],
 ['Ôn cấp1: chọn dạng không thực hiện được việc gọi.',['전화를 못 해요','전화를 안 해요','전화를 했어요'],0,'Không thể khác không làm.'],
 [tr('Tôi gửi lời nhắn cho thầy cô. Giữ tôi làm chủ đề, người nhận 께 rồi đối tượng.'),'저는 선생님께 메시지를 보내요','Ôn vai người nhận.'],
 ['Ôn cấp1: chọn lời nhờ đọc nội dung giúp.',['내용을 읽었어요','내용을 읽어 주세요','내용을 읽고 싶어요'],1,'Giữ lời nhờ.'],
]);
export const {unit,lessons,quests,assessments,days,tests,schedule}=buildLevelTwoUnit(1,'Sinh hoạt: đang làm và thứ tự','Everyday actions and sequences',['Mô tả việc đang làm cùng người và công cụ.','Giữ đúng thứ tự với trước khi/sau khi.','Đọc đoạn nhiều người và bảng giờ ngắn.'],practice,assessment);
export default {unit,lessons,quests,assessments,days,tests} satisfies UnitContent;
