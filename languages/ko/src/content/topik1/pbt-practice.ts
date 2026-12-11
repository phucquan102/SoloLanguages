/** Original practice with text and authored vector illustrations, not an official/past TOPIK paper.
 * Format reference: https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview (2026-12-02).
 * Thirty listening/forty reading questions. Own 2–4 point weights total100 per section.
 */
import {describeExamItem} from '../exam-standard.ts';
import {bookPositions,waterCounts,bagPositions} from './exam-scenes.ts';
import type {Question,ExamSettings} from '@solo/content-schema';
import {questionKit,vi} from './kit.ts';
import {sentenceVocabulary} from './lesson-template.ts';
const {choice}=questionKit('languages/ko/src/content/topik1/pbt-practice.ts','2026-12-02T00:00:00.000Z');
const practice:Question[]=[];
function add(section:'L'|'R',prompt:string,answer:string,wrong:readonly [string,string,string],explanation:string,passage?:string,listen?:{speak:string;fallback:string},images?:typeof bookPositions){
 const index=practice.filter(q=>q.id.includes(`-pbt-${section.toLowerCase()}`)).length+1,key=`t20-day77-pbt-${section.toLowerCase()}${String(index).padStart(2,'0')}`,correctIndex=practice.length%4;
 const base=[answer,...wrong],options=[...base.slice(4-correctIndex),...base.slice(0,4-correctIndex)];
 const raw=choice({key,prompt,options,correctIndex,explanation,vocabIds:sentenceVocabulary([prompt,...options,passage??'',listen?.speak??''].join(' '),20),...(listen?{listen}:{})});
 practice.push({...raw,id:raw.id.replace('ko:question:','ko:assessment:'),category:section==='L'?'lesson-a':'lesson-b',...(passage?{passage}:{}),...(images?{optionImages:[...images.slice(4-correctIndex),...images.slice(0,4-correctIndex)]}:{})});
}
const days=['월요일','화요일','수요일','목요일','금요일','토요일','일요일','오늘','내일'];
const times=['오후 두 시','오전 열 시','오후 네 시','오전 아홉 시','오후 세 시','오전 열한 시','오후 다섯 시','오후 여섯 시','오전 여덟 시','오후 일곱 시'];
const places=['도서관','학교','공원','은행','우체국','집','식당','회사','공항'];
const other=(list:readonly string[],answer:string):[string,string,string]=>list.filter(value=>value!==answer).slice(0,3) as [string,string,string];
/** Each row is an authored scene; repeated audio for its three questions permits grouped listening practice. */
const scenes:readonly (readonly [string,string,string,string,string,string,string,string,string,string?,string?])[]=[
 ['수진','토요일','thứ bảy',times[5]!,'mười một giờ sáng','집','nhà','책을 읽을 거예요','đọc sách'],
 ['민수','일요일','chủ nhật',times[6]!,'năm giờ chiều','식당','nhà hàng','친구하고 밥을 먹을 거예요','ăn cơm với bạn'],
 ['지은','오늘','hôm nay',times[7]!,'sáu giờ chiều','집','nhà','쉴 거예요','nghỉ','피곤해요','mệt'],
 ['수진','내일','ngày mai',times[8]!,'tám giờ sáng','학교','trường','한국어를 공부할 거예요','học tiếng Hàn','학교가 멀어요','trường xa'],
 ['민수','오늘','hôm nay',times[9]!,'bảy giờ tối','집','nhà','쉴 거예요','nghỉ','졸려요','buồn ngủ'],
];
// Short responses, practical details and intent before the longer grouped scenes.
const short=(prompt:string,answer:string,wrong:readonly [string,string,string],explanation:string,speak:string,fallback:string)=>add('L',prompt,answer,wrong,explanation,undefined,{speak,fallback:'Nếu không có âm thanh: '+fallback});
add('L','Nghe rồi chọn tranh đúng vị trí sách.','책상 위',['책상 아래','의자 위','의자 아래'],'Sách ở trên bàn, không ở dưới hoặc trên ghế.',undefined,{speak:'책상 위에 책이 있어요',fallback:'Nếu không có âm thanh: sách nằm trên bàn. Chọn hình tương ứng.'},bookPositions);
add('L','Nghe lời mua rồi chọn tranh đúng số lượng và vật chứa.','물 두 병',['물 세 병','물 두 잔','물 세 잔'],'Hai chai khác hai cốc hoặc ba chai.',undefined,{speak:'물 두 병 주세요',fallback:'Nếu không có âm thanh: người mua xin hai chai nước. Chọn hình tương ứng.'},waterCounts);
add('L','Nghe rồi chọn tranh đúng vị trí chiếc túi.','의자 옆',['의자 아래','책상 위','의자 위'],'Túi ở cạnh ghế, không phải trên hoặc dưới ghế.',undefined,{speak:'가방이 의자 옆에 있어요',fallback:'Nếu không có âm thanh: túi nằm cạnh ghế. Chọn hình tương ứng.'},bagPositions);
short('Nghe câu hỏi rồi chọn câu trả lời đúng loại thông tin.','삼천 원이에요',['사과 세 개예요','내일 오전이에요','책상 위에 있어요'],'Câu hỏi về giá cần số tiền, không phải lượng, thời điểm hay vị trí.','이것은 얼마예요','Người kia hỏi vật này giá bao nhiêu.');
short('Nghe lời rủ rồi chọn lời đáp phù hợp.','좋아요 같이 봐요',['한 개에 삼천 원이에요','도서관은 오전 아홉 시에 문을 열어요','책은 책상 위에 있어요'],'Chấp nhận lời rủ cùng xem phim; các câu kia trả lời dữ kiện khác.','같이 영화를 볼까요','Người kia rủ bạn cùng xem phim. Chọn lời đáp phù hợp.');
short('Nghe câu hỏi rồi chọn lời đáp về thời gian có thể dành ra.','네 오늘 시간이 있어요',['지금 열한 시예요','책이 두 권 있어요','가방이 작아요'],'Câu hỏi có thời gian rảnh không khác câu hỏi mấy giờ.','오늘 시간이 있어요?','Người kia hỏi hôm nay bạn có thời gian rảnh không.');
short('Nghe mô tả. Sách ở đâu so với bàn?','책상 위',['책상 아래','의자 옆','문 앞'],'Giữ vị trí trên bàn.','책이 책상 위에 있어요','Người nói cho biết sách ở trên bàn.');
short('Nghe thời tiết. Hôm nay thế nào?','추워요',['더워요','따뜻해요','시원해요'],'Không đổi lạnh sang nóng, ấm hoặc mát.','오늘은 추워요','Người nói cho biết hôm nay lạnh.');
short('Nghe kế hoạch. Người nói định mang đồ vật nào đến?','신분증',['우산','운동화','수건'],'Đúng đồ vật được nhắc, không suy giấy tờ khác.','내일 신분증을 가져올 거예요','Người nói dự định ngày mai mang giấy tờ tùy thân đến.');
short('Nghe lời nhờ rồi chọn hành động được yêu cầu.','문을 닫아요',['문을 열어요','책을 읽어요','버스를 타요'],'Nhờ đóng cửa khác mở cửa.','문을 닫아 주세요','Người nói nhờ đóng cửa giúp.');
short('Nghe lịch làm việc. Người nói nghỉ vào ngày nào?','일요일',['토요일','월요일','금요일'],'Ngày làm thứ bảy không phải ngày nghỉ.','토요일에는 일해요 일요일에는 쉬어요','Người nói làm việc thứ bảy và nghỉ chủ nhật.');
short('Nghe câu chuyện. Người nói đã làm gì hôm qua?','영화를 봤어요',['책을 읽었어요','친구를 만날 거예요','집에서 쉴 거예요'],'Chọn việc xem phim đã xảy ra hôm qua.','어제 영화를 봤어요','Người nói kể hôm qua đã xem phim.');
short('Nghe mong muốn. Người nói muốn làm gì?','한국에 가고 싶어요',['한국에 갔어요','한국에서 일해요','학교에서 공부해요'],'Mong muốn đi Hàn Quốc khác việc đã đi hoặc đang làm.','한국에 가고 싶어요','Người nói muốn đi Hàn Quốc.');
short('Nghe lý do. Tại sao người nói đi xe buýt?','학교가 멀어서',['배고파서','학교가 가까워서','집이 작아서'],'Lý do trực tiếp là trường xa.','학교가 멀어서 버스로 가요','Người nói đi xe buýt vì trường xa.');
short('Nghe thông báo. Giờ lớp sau thay đổi là lúc nào?','오전 열한 시',['오전 열 시','오후 열한 시','오전 아홉 시'],'Giữ mốc mới và buổi sáng.','수업 시간 변경이에요 오전 열한 시예요 오전 열 시가 아니에요','Giờ lớp đổi từ mười giờ sáng sang mười một giờ sáng.');
for(const [offset,scene] of scenes.entries()){
 const i=offset+5;
 const [name,day,dayVi,time,timeVi,place,placeVi,action,actionVi,reason,reasonVi]=scene;
 const speak=`${name} 씨는 ${reason?`${reason} 그래서 `:''}${day} ${time}에 ${place}에서 ${action}`;
 const fallback=`Nếu không có âm thanh: người được nhắc ${reasonVi?'có lý do là '+reasonVi+', ':''}dự định ${actionVi} ở ${placeVi}, ${timeVi} ${dayVi}. Dựa vào thông tin này để trả lời.`;
 const audio={speak,fallback},prefix=`Nghe tình huống ${i+1}. `;
 add('L',prefix+'Kế hoạch diễn ra vào ngày/thời điểm nào?',day,other(days,day),'Giữ mốc ngày trong lời nghe, không chỉ lấy giờ.',undefined,audio);
 add('L',prefix+'Giờ của kế hoạch là lúc nào?',time,other(times,time),'Giữ cả buổi và giờ, không lấy một giờ gần giống.',undefined,audio);
 if(reason)add('L',prefix+'Lý do người nói nêu là gì?',reason,other(['피곤해요','배고파요','졸려요','학교가 멀어요'],reason),'Chọn lý do được nêu, không suy một trạng thái khác.',undefined,audio);
 else add('L',prefix+'Chọn nội dung chính của kế hoạch.',`${place}에서 ${action}`,[`${other(places,place)[0]}에서 ${action}`,`${place}에서 집에 갈 거예요`,`${other(places,place)[1]}에서 쉴 거예요`],'Giữ đồng thời nơi và việc của đúng tình huống.',undefined,audio);
}
const blanks:readonly (readonly [string,string,readonly [string,string,string],string])[]=[
 ['Điền đúng mẫu giới thiệu: 저는 베트남 사람(   ).','이에요',['예요','을','에서'],'사람 có patchim nên dùng 이에요.'],
 ['Điền nơi thực hiện: 도서관(   ) 한국어를 공부해요.','에서',['에','를','이'],'공부하다 diễn ra ở nơi với 에서 trong mẫu này.'],
 ['Kể việc đã hoàn thành hôm qua: 어제 친구를 (   ).','만났어요',['만날 거예요','만나요','만나고 싶어요'],'Giữ quá khứ, không đổi thành kế hoạch hoặc mong muốn.'],
 ['Vì trường gần nên đi bộ: 학교가 가까워서 (   ).','걸어요',['멀어요','커요','적어요'],'Phần sau là hành động đi bộ theo ý câu hỏi.'],
 ['Điền dạng khả năng: 문을 (   ) 수 있어요.','열',['열을','열어','열어요'],'Gốc ㄹ giữ 열 trước 수.'],
 ['Điền đúng kế hoạch: 내일 책을 돌려줄 (   ).','거예요',['거에요','거입니다','갔어요'],'Viết 거예요; kiểu trang trọng tương ứng dùng 것입니다.'],
 ['Điền tiểu từ: 시험 준비(   ) 필요해요.','가',['를','에','에서'],'Thứ cần là chủ ngữ của 필요해요.'],
 ['Điền từ nối kết quả: 몸이 아파요. (   ) 집에서 쉬어요.','그래서',['언제','어디','누구'],'Vì vậy nối nguyên nhân với kết quả.'],
];
for(const [prompt,answer,wrong,explanation] of blanks)add('R',prompt,answer,wrong,explanation);
const n1='학교 공지: 월요일 한국어 수업 취소. 수요일 시험 시간 변경: 오전 열 시 → 오전 열한 시.';
add('R','Theo thông báo A, lớp tiếng Hàn bị hủy vào ngày nào?','월요일',['화요일','수요일','목요일'],'Giữ đúng hoạt động và ngày bị hủy.',n1);
add('R','Theo thông báo A, giờ kiểm tra sau thay đổi là lúc nào?','오전 열한 시',['오전 열 시','오후 열한 시','오후 열 시'],'Mốc sau mũi tên là giờ mới.',n1);
const n2='도서관은 화요일에 휴무예요. 수요일에는 오전 아홉 시에 문을 열고 오후 여섯 시에 문을 닫아요.';
add('R','Theo thông báo B, thư viện nghỉ vào ngày nào?','화요일',['월요일','수요일','금요일'],'Ngày nghỉ khác ngày mở cửa.',n2);
add('R','Theo thông báo B, thư viện đóng cửa thứ tư lúc nào?','오후 여섯 시',['오전 아홉 시','오후 아홉 시','오전 여섯 시'],'Lấy giờ đóng, không lấy giờ mở.',n2);
const n3='예약 문의: 회사 전화. 접수: 목요일 오후 두 시부터 네 시까지.';
add('R','Theo thông báo C, hỏi về đặt trước qua đâu?','회사 전화',['학교 전화','은행 전화','도서관 전화'],'Đọc đúng nhãn liên hệ.',n3);
add('R','Theo thông báo C, tiếp nhận kết thúc lúc nào?','오후 네 시',['오후 두 시','오전 네 시','오후 다섯 시'],'Giữ mốc cuối trong khoảng giờ chiều.',n3);
const n4='택배 배달: 금요일 오전 아홉 시. 우편 주소: 부산. 연락처: 학교 전화.';
add('R','Theo thẻ rút gọn D, giao hàng vào ngày nào?','금요일',['목요일','토요일','일요일'],'Giữ ngày của lượt giao hàng.',n4);
add('R','Theo thẻ D, thành phố ở nhãn địa chỉ là đâu?','부산',['서울','학교','회사'],'Đây là thẻ luyện rút gọn, chỉ lấy tên thành phố ở nhãn.',n4);
const a1='민수 씨는 컴퓨터를 사용할 수 있어요. 지은 씨는 한국어를 읽을 수 없어요. 수진 씨는 자전거를 고칠 수 있어요.';
add('R','Theo hồ sơ A, ai được xác nhận có thể dùng máy tính?','민수 씨',['지은 씨','수진 씨','선생님'],'Giữ người được dòng hồ sơ xác nhận.',a1);
add('R','Theo hồ sơ A, Jieun không thể làm gì?','한국어를 읽을 수 없어요',['컴퓨터를 사용할 수 없어요','자전거를 고칠 수 없어요','한국어를 읽고 싶어요'],'Giữ hành động và phủ định khả năng.',a1);
add('R','Theo hồ sơ A, chọn câu KHÔNG đúng.','지은 씨는 한국어를 읽을 수 있어요',['민수 씨는 컴퓨터를 사용할 수 있어요','지은 씨는 한국어를 읽을 수 없어요','수진 씨는 자전거를 고칠 수 있어요'],'Dòng Jieun phủ định khả năng đọc, không khẳng định.',a1);
const a2='민수 씨의 가방은 무거워요. 지은 씨의 가방은 가벼워요. 수진 씨의 가방은 작아요.';
add('R','Theo hồ sơ B, túi của ai nặng?','민수 씨',['지은 씨','수진 씨','어머니'],'Giữ người và thuộc tính sức nặng.',a2);
add('R','Theo hồ sơ B, túi Jieun thế nào?','가벼워요',['작아요','무거워요','짧아요'],'Nhẹ khác nhỏ và ngắn.',a2);
add('R','Theo hồ sơ B, chọn câu KHÔNG đúng.','민수 씨의 가방은 가벼워요',['지은 씨의 가방은 가벼워요','수진 씨의 가방은 작아요','민수 씨의 가방은 무거워요'],'Túi Minsu được nêu là nặng.',a2);
const a3='민수 씨는 내년에 이사를 할 거예요. 지은 씨는 연휴에 여행할 거예요. 수진 씨는 내일 편지를 보낼 거예요.';
add('R','Theo kế hoạch C, ai dự định chuyển nhà năm sau?','민수 씨',['지은 씨','수진 씨','아버지'],'Không lấy lịch của Jieun hoặc Sujin.',a3);
add('R','Theo kế hoạch C, Jieun định làm gì trong kỳ nghỉ liền ngày?','여행할 거예요',['이사를 할 거예요','편지를 보낼 거예요','집에서 쉴 거예요'],'Giữ việc được kế hoạch nêu.',a3);
add('R','Theo kế hoạch C, Sujin định làm gì ngày mai?','편지를 보낼 거예요',['책을 돌려줄 거예요','시간을 정할 거예요','옷을 가져올 거예요'],'Gửi thư khác trả sách, định thời gian hoặc mang đồ.',a3);
const a4='민수 씨는 문제와 보기를 읽어요. 지은 씨는 내용을 읽고 정답을 골라요. 수진 씨는 결과와 설명을 확인해요.';
add('R','Theo thẻ học tập D, Minsu đọc những gì?','문제와 보기',['내용과 설명','결과와 정답','준비와 대답'],'Giữ hai mục trong dòng Minsu.',a4);
add('R','Theo thẻ D, ai kiểm tra kết quả và giải thích?','수진 씨',['민수 씨','지은 씨','선생님'],'Giữ đúng người kiểm tra.',a4);
add('R','Theo thẻ D, sau khi đọc nội dung Jieun làm gì?','정답을 골라요',['문제를 써요','대답을 들어요','준비를 해요'],'Giữ trình tự trong dòng Jieun.',a4);
const p1='민수 씨는 토요일에 도서관에서 한국어를 공부했어요. 일요일에는 집에서 쉬었어요. 내일 월요일에는 공원에서 친구를 만날 거예요.';
add('R','Theo nhật ký, Minsu đã học vào ngày nào?','토요일',['일요일','월요일','금요일'],'Giữ ngày của việc đã học.',p1);
add('R','Theo nhật ký, Minsu đã học ở đâu?','도서관',['학교','집','공원'],'Không lấy nơi nghỉ hoặc nơi hẹn làm nơi học.',p1);
add('R','Theo nhật ký, chủ nhật Minsu làm gì?','집에서 쉬었어요',['도서관에서 공부했어요','공원에서 친구를 만났어요','회사에서 일했어요'],'Giữ hành động và quá khứ của chủ nhật.',p1);
add('R','Theo nhật ký, chọn đúng kế hoạch vào thứ Hai.','공원에서 친구를 만날 거예요',['도서관에서 친구를 만났어요','집에서 쉴 거예요','학교에서 한국어를 공부할 거예요'],'Không biến kế hoạch thành việc đã làm.',p1);
const p2='지은 씨는 학교가 멀어서 버스로 가요. 오전 아홉 시에 집에서 출발해요. 학교까지 이십 분 걸려요. 수업은 오전 아홉 시 삼십 분에 있어요.';
add('R','Theo đoạn, lý do Jieun đi xe buýt là gì?','학교가 멀어요',['학교가 가까워요','배고파요','졸려요'],'Lý do được nêu là trường xa.',p2);
add('R','Theo đoạn, chặng từ nhà đến trường mất bao lâu?','이십 분',['아홉 시간','삼십 분','십 분'],'Giữ thời lượng, không chép giờ đồng hồ.',p2);
add('R','Nếu đi đúng thời lượng trong đoạn, Jieun đến trường lúc nào?','오전 아홉 시 이십 분',['오전 아홉 시 삼십 분','오전 아홉 시','오후 아홉 시 이십 분'],'Chín giờ cộng hai mươi phút là 9:20 sáng.',p2);
add('R','Nếu đến đúng thời lượng đã cho, còn bao nhiêu phút đến giờ học?','십 분',['이십 분','삼십 분','한 시간'],'Từ 9:20 đến 9:30 là 10 phút.',p2);
const p3='도서관 공지: 월요일 휴무. 화요일 한국어 수업 시간 변경: 오후 두 시 → 오후 세 시. 지은 씨는 예약을 확인할 거예요.';
add('R','Theo thông báo cuối, ngày nào thư viện nghỉ?','월요일',['화요일','수요일','일요일'],'Không nhầm ngày đổi giờ với ngày nghỉ.',p3);
add('R','Theo thông báo cuối, lớp tiếng Hàn thứ ba có giờ mới là lúc nào?','오후 세 시',['오후 두 시','오전 세 시','오전 두 시'],'Chọn mốc sau thay đổi.',p3);
add('R','Theo thông báo cuối, Jieun dự định làm gì?','예약을 확인할 거예요',['접수를 확인할 거예요','주소를 쓸 거예요','내용을 설명할 거예요'],'Chỉ kế hoạch kiểm tra đặt trước được nêu.',p3);
add('R','Theo thông báo cuối, chọn câu KHÔNG đúng.','화요일 한국어 수업은 오후 두 시예요',['월요일은 도서관이 휴무예요','화요일 한국어 수업은 오후 세 시예요','지은 씨는 예약을 확인할 거예요'],'Hai giờ là mốc cũ, không phải giờ lớp sau thay đổi.',p3);
if(practice.length!==70)throw new Error(`PBT practice needs70 questions, got${practice.length}`);
export const assessments=practice.map((q,i)=>({...q,extensions:{...q.extensions,'ko:exam-item':describeExamItem(i)}}));
export const exam:ExamSettings={
 instructions:vi('Đề luyện tự soạn theo khung TOPIK I PBT:30 nghe/40 đọc,40/60 phút, mỗi phần100 điểm. Có câu nghe chọn tranh tự soạn, đáp lời và rút thông tin; hướng dẫn tiếng Việt. Trọng số2–4 điểm/câu do khóa học phân bổ; mốc ôn80/200. Có thể nghe lại và chuyển phần sớm. Đề chưa chuẩn hóa độ khó; kết quả không quy đổi thành chứng chỉ hoặc dự đoán điểm thi.'),
 sections:[{title:vi('Nghe'),durationSeconds:2400,questionIds:practice.slice(0,30).map(q=>q.id)},{title:vi('Đọc'),durationSeconds:3600,questionIds:practice.slice(30).map(q=>q.id)}],
 weights:Object.fromEntries(practice.map((q,i)=>[q.id,i<5?2:i<15?3:i<30?4:i<50?2:3])),passPoints:80,
};
