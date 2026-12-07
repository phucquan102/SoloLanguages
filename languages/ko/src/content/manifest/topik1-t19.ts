/** Original practical-literacy consolidation. Sources: KRdict/NIKL, checked2026-12-02.
 * 연락처14014 [열락처]; 필요하다46945 [피료하다]. All cards are fictional classroom data.
 * Four vocabulary lessons are followed by two days of retrieval; no new words in the tail.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
const unitId='ko:unit:t19';
export const t19Slugs=['notices','postal-details','descriptions','study-words','notice-reading','form-reading','description-reading','final-review'] as const;
type Slug=typeof t19Slugs[number];
export const t19Examples:Record<Slug,readonly (readonly [string,string])[]>={
 notices:[['안내와 공지를 읽어요','Tôi đọc hướng dẫn và thông báo chung.'],['도서관은 월요일에 휴무예요','Thư viện nghỉ vào thứ hai.'],['시간 변경은 오후 세 시예요. 수업 취소는 금요일이에요','Giờ sau thay đổi là ba giờ chiều. Lớp bị hủy là vào thứ sáu.'],['이용 시간과 예약을 확인해요','Tôi kiểm tra giờ sử dụng và việc đặt trước.'],['문의를 하고 접수를 해요','Tôi hỏi thông tin rồi làm việc tiếp nhận/đăng ký.']],
 'postal-details':[['우편 주소를 써요','Tôi viết địa chỉ bưu chính.'],['택배 배달 시간을 확인해요','Tôi kiểm tra giờ giao hàng chuyển phát.'],['우편번호와 연락처를 써요','Tôi viết mã bưu chính và thông tin liên lạc.'],['통장과 계좌를 확인해요','Tôi kiểm tra sổ ngân hàng và tài khoản.'],['신분증을 가져갈 거예요','Tôi dự định mang giấy tờ tùy thân đi.']],
 descriptions:[['이 가방은 작아요','Chiếc túi này nhỏ.'],['이 길은 길어요. 저 길은 짧아요','Đường này dài. Đường kia ngắn.'],['이 가방은 무거워요. 저 가방은 가벼워요','Túi này nặng. Túi kia nhẹ.'],['사과가 적어요. 두 가방은 비슷해요','Có ít táo. Hai chiếc túi giống nhau ở một mức độ.'],['이 방은 넓어요. 저 방은 좁아요','Phòng này rộng. Phòng kia hẹp.']],
 'study-words':[['문제와 보기를 읽어요','Tôi đọc câu hỏi và mẫu/phương án trong bài.'],['대답을 듣고 정답을 써요','Tôi nghe câu trả lời rồi viết đáp án đúng.'],['내용과 설명을 읽어요','Tôi đọc nội dung và phần giải thích.'],['결과를 봐요','Tôi xem kết quả.'],['준비가 필요해요','Cần chuẩn bị.']],
 'notice-reading':[['금요일 수업은 취소예요','Buổi học thứ sáu bị hủy.'],['수업 시간 변경을 확인해요','Tôi kiểm tra việc thay đổi giờ học.'],['도서관은 월요일에 휴무예요','Thư viện nghỉ vào thứ hai.'],['예약과 문의를 확인해요','Tôi kiểm tra việc đặt trước và hỏi thông tin.']],
 'form-reading':[['주소와 우편번호를 확인해요','Tôi kiểm tra địa chỉ và mã bưu chính.'],['연락처를 써요','Tôi viết thông tin liên lạc.'],['통장과 신분증을 가져갈 거예요','Tôi dự định mang sổ ngân hàng và giấy tờ tùy thân đi.'],['택배 배달은 오후 세 시예요','Lượt giao hàng chuyển phát là lúc ba giờ chiều.']],
 'description-reading':[['민수 씨의 가방은 무거워요','Túi của Minsu nặng.'],['지은 씨의 방은 넓어요','Phòng của Jieun rộng.'],['수진 씨의 가방은 가벼워요','Túi của Sujin nhẹ.'],['이 길은 짧아서 걸어요','Vì đường này ngắn nên tôi đi bộ.']],
 'final-review':[['문제와 보기를 읽고 대답을 써요','Tôi đọc câu hỏi và mẫu/phương án rồi viết câu trả lời.'],['내용을 읽고 정답을 골라요','Tôi đọc nội dung rồi chọn đáp án đúng.'],['결과와 설명을 확인해요','Tôi kiểm tra kết quả và phần giải thích.'],['다음 시험 준비가 필요해요','Cần chuẩn bị cho bài kiểm tra tiếp theo.'],['컴퓨터를 사용할 수 있지만 운전할 수 없어요','Tôi có thể dùng máy tính nhưng không thể lái xe.']],
};
export const t19OwnForms=[
 ['작다','작아요','작았어요','작습니다','작습니까',2],['길다','길어요','길었어요','깁니다','깁니까',2],['짧다','짧아요','짧았어요','짧습니다','짧습니까',2],['무겁다','무거워요','무거웠어요','무겁습니다','무겁습니까',2],['가볍다','가벼워요','가벼웠어요','가볍습니다','가볍습니까',2],['적다','적어요','적었어요','적습니다','적습니까',2],['비슷하다','비슷해요','비슷했어요','비슷합니다','비슷합니까',2],['넓다','넓어요','넓었어요','넓습니다','넓습니까',2],['좁다','좁아요','좁았어요','좁습니다','좁습니까',2],['필요하다','필요해요','필요했어요','필요합니다','필요합니까',3],
].map(([lemma,polite,past,formal,formalQuestion,at])=>({lemma:lemma as string,polite:polite as string,past:past as string,formal:formal as string,formalQuestion:formalQuestion as string,at:at as number}));
export const t19ReasonForms=[['작다','작아서'],['길다','길어서'],['짧다','짧아서'],['무겁다','무거워서'],['가볍다','가벼워서'],['적다','적어서'],['비슷하다','비슷해서'],['넓다','넓어서'],['좁다','좁아서'],['필요하다','필요해서']].map(([lemma,form])=>({lemma:lemma!,form:form!,at:lemma==='필요하다'?3:2}));
export const t19FutureForms=[{lemma:'확인하다',form:'확인할',at:1}];
export const t19Directions=[{lemma:'고르다',forms:['고르세요','고르십시오'],at:3}];
type Word=readonly [rr:string,ko:string,vi:string,model:number,pronunciation?:string];
const words:Partial<Record<Slug,readonly Word[]>>={
 notices:[['annae','안내','hướng dẫn, thông tin chỉ dẫn',0],['gongji','공지','thông báo chung',0],['hyumu','휴무','nghỉ làm, ngừng phục vụ',1],['byeongyeong','변경','sự thay đổi',2],['chwiso','취소','sự hủy bỏ',2],['iyong','이용','việc sử dụng',3],['yeyak','예약','việc đặt trước',3],['munui','문의','việc hỏi thông tin',4,'무늬'],['jeopsu','접수','việc tiếp nhận hồ sơ/đăng ký',4,'접쑤']],
 'postal-details':[['upyeon','우편','bưu chính, thư tín',0],['juso','주소','địa chỉ',0],['taekbae','택배','dịch vụ chuyển phát',1,'택빼'],['baedal','배달','việc giao hàng',1],['upyeonbeonho','우편번호','mã bưu chính',2],['yeollakcheo','연락처','thông tin liên lạc',2,'열락처'],['tongjang','통장','sổ ngân hàng',3],['gyejwa','계좌','tài khoản ngân hàng',3],['sinbunjeung','신분증','giấy tờ tùy thân',4,'신분쯩']],
 descriptions:[['jakda','작다','nhỏ',0,'작따'],['gilda','길다','dài',1],['jjalda','짧다','ngắn',1,'짤따'],['mugeopda','무겁다','nặng',2,'무겁따'],['gabyeopda','가볍다','nhẹ',2,'가볍따'],['jeokda-quantity','적다','ít (số lượng)',3,'적따'],['biseutada','비슷하다','tương tự, gần giống',3,'비스타다'],['neolda','넓다','rộng',4,'널따'],['jopda','좁다','hẹp',4,'좁따']],
 'study-words':[['munje','문제','câu hỏi, bài cần giải',0],['bogi','보기','mẫu/phương án trong bài tập',0],['daedap','대답','câu trả lời, lời đáp',1],['jeongdap','정답','đáp án đúng',1],['naeyong','내용','nội dung',2],['seolmyeong','설명','lời giải thích',2],['gyeolgwa','결과','kết quả',3],['junbi','준비','việc chuẩn bị',4],['piryohada','필요하다','cần thiết, cần',4,'피료하다']],
};
const native=new Set(['작다','길다','짧다','무겁다','가볍다','적다','넓다','좁다','보기','비슷하다']);
export const t19Rows:readonly Topik1VocabRow[]=t19Slugs.flatMap(slug=>(words[slug]??[]).map(([rr,hangul,meaning,model,pronunciation])=>{
 const [ko,vi]=t19Examples[slug][model]!;const own=t19OwnForms.find(f=>f.lemma===hangul);
 return {id:`ko:vocab:${rr}`,unitId,lessonSlug:`t19-${slug}`,hangul,romanization:rr==='jeokda-quantity'?'jeokda':rr,pos:own?'adjective':'noun',origin:native.has(hangul)?'native':own?'mixed':'sino',gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(own?{surfaceForms:[own.polite,own.past,...t19ReasonForms.filter(f=>f.lemma===hangul).map(f=>f.form)]}:{})};
}));
const patterns=['Đọc nhãn thông báo: 휴무, 변경, 취소 không cùng nghĩa.','Đọc các trường: 주소, 우편번호, 연락처; phân biệt 통장 và 계좌.','Mô tả kích thước, độ dài, độ nặng và số lượng bằng câu chủ đề/đánh giá.','N이/가 필요해요; 문제/보기/정답/대답 và kết quả, giải thích.','Ôn đọc thông báo: đúng đối tượng bị hủy/thay đổi, không tự suy toàn cơ sở đóng cửa.','Ôn thông tin liên hệ, giao hàng và đồ vật sẽ mang theo theo đúng tên.','Ôn mô tả: đúng người, đúng vật và đúng thuộc tính, không đổi nặng thành lớn.','Ôn đọc yêu cầu, chọn câu đúng, lý do và kế hoạch trong ngữ cảnh.'];
export const t19GrammarManifest:readonly GrammarRow[]=t19Slugs.map((slug,i)=>({id:`ko:grammar:t19-${slug}`,unitId,lessonSlug:`t19-${slug}`,pattern:patterns[i]!,forms:i===7?['있지만']:[],gloss:{vi:'Đọc thông tin sinh hoạt và vận dụng kiến thức cấp1.'}}));
