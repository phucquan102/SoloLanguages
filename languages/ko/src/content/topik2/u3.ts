/** Original experience reports and arrangements. KRdict73971/78337; see the level-two plan. */
import type {UnitContent} from '../unit-content.ts';
import {topik2VocabManifest} from '../manifest/topik2.ts';
import {vocabularyPairReviews,vocabularyPairPractice} from '../topik1/vocabulary-review.ts';
import {buildLevelTwoUnit,translate as tr} from './lesson-kit.ts';
import type {LessonSpec,ChoiceSpec,AssessmentSpec} from './lesson-kit.ts';
const words=topik2VocabManifest.filter(r=>r.unitId==='ko:unit:topik2-3');
const earlier=topik2VocabManifest.filter(r=>r.unitId==='ko:unit:topik2-2'&&r.hangul!=='문화');
const review=(i:number)=>vocabularyPairReviews(topik2VocabManifest,(i<2?earlier:words).map(r=>r.id.split(':').at(-1)!),[i%3,(i+1)%3]);
const hear=(p:string,o:readonly[string,string,string],c:number,e:string,speak:string,fallback:string):ChoiceSpec=>[p,o,c,e,undefined,{speak,fallback}];
const profiles='민수 씨는 한국 음식을 먹은 적이 있어요. 한국 음식을 만든 적은 없어요. 지은 씨는 부산에 간 적이 없어요. 내일 부산에 가기로 했어요. 수진 씨는 직접 선물을 만든 적이 있어요.';
const changed='지난번 약속은 토요일 오후 두 시. 민수 씨와 지은 씨는 약속을 일요일로 미뤘어요. 일요일 오후 세 시에 도서관에서 만나기로 했어요. 장소는 바꾸지 않았어요.';
const practice:readonly LessonSpec[]=[
 {slug:'experience-time',title:'Lần trước, lần tới và điều chưa làm',en:'Time cues for experiences',skill:'vocabulary',goal:'Giữ mốc lần trước/lần tới, chưa/đã và người tự thực hiện hành động.',
 rule:'지난번 là lần trước, 다음번 là lần tới; cả hai viết liền, trong câu dùng 지난번에/다음번에. 직접 là trực tiếp/tự mình; 아직 đi với phủ định diễn đạt vẫn chưa, còn 벌써 thường nhấn sự việc đã xảy ra sớm hơn dự kiến. 마지막 là cuối cùng, không phải lần trước. 다음번 đọc [다음뻔], 직접 đọc [직쩝].',
 lecture:'Một lời kể trải nghiệm có thể nói việc đã làm hoặc điều vẫn chưa làm. Trước khi dịch, tìm từ chỉ mốc lần trước, lần tới và dấu phủ định. Việc chưa xảy ra lần này không tự có nghĩa người nói chưa từng làm trong cả cuộc đời. Từ chỉ tự mình thực hiện giúp phân biệt người làm thật với người chỉ xem hoặc nghe kể. Khi thấy từ chỉ đã sớm, giữ việc đã xảy ra nhưng đừng tự suy ra giờ chính xác. Với lần cuối của một lịch học, không đổi thành lần trước chỉ vì cả hai đều nói thời gian. Đọc từng câu mẫu rồi tự đặt các sự việc lên dòng thời gian. Sau khi làm bài, nói bằng tiếng Việt thông tin nào đã được xác nhận và thông tin nào chỉ là mốc dự định cho lần tới.',
 examples:[['지난번에 부산에 갔어요. 다음번에 서울에 가요','Lần trước tôi đến Busan. Lần tới tôi đến Seoul.'],...words.slice(2,6).map(r=>[r.example.ko,r.example.vi] as const)],
 chat:[['벌써 도착했어요?','Bạn đã đến rồi à?'],['네, 벌써 도착했어요','Vâng, tôi đã đến rồi.']],
 mistakes:[['마지막 → lần trước','지난번 → lần trước','마지막 chỉ lần/phần cuối; không dùng thay 지난번 khi cần nói lần trước.'],['직접 만들어요 → chỉ xem làm','직접 만들어요 → tự làm','직접 trong câu này nói người ấy tự làm, không chỉ đứng xem người khác thực hiện.']],
 choices:[...vocabularyPairPractice(words,words.slice(0,6).map(r=>r.id.split(':').at(-1)!),[0,1]),['Chọn câu vẫn chưa xuất phát.',['아직 출발하지 않았어요','벌써 출발했어요','다음번에 출발해요'],0,'Giữ chưa xảy ra, không đổi thành đã làm.'],['Chọn mốc buổi học cuối.',['지난번 수업','마지막 수업','다음번 수업'],1,'Cuối cùng khác lần trước và lần tới.']],
 types:[[tr('Lần trước tôi đã đến Seoul. Giữ tôi làm chủ đề, lần trước rồi đích đến.'),'저는 지난번에 서울에 갔어요','Nghe giữ đúng mốc đã xảy ra.'],[tr('Tôi tự làm túi. Giữ tôi làm chủ đề, tự mình rồi đồ vật.'),'저는 직접 가방을 만들어요','Giữ người tự thực hiện.'],[tr('Tôi vẫn chưa đọc lời nhắn. Giữ tôi làm chủ đề, vẫn chưa rồi đồ vật; dùng 안 và quá khứ.'),'저는 아직 메시지를 안 읽었어요','Chưa làm việc này không tự nói chưa từng đọc.'],[tr('Buổi học cuối là thứ tư. Giữ buổi học cuối làm chủ đề.'),'마지막 수업은 수요일이에요','Giữ cuối của lịch học.']],review:review(0)},
 {slug:'arrangements',title:'Quyết định, đổi và dời cuộc hẹn',en:'Making and changing arrangements',skill:'vocabulary',goal:'Phân biệt chốt giờ, thay đổi địa điểm và hoãn sang mốc sau.',
 rule:'결정하다 là quyết định; 바꾸다 là đổi; 변경하다 là điều chỉnh/thay đổi. 미루다 là hoãn/dời lại, không tự là hủy. 만남 là cuộc gặp, 초대 là lời mời. 바꾸다→바꿔요, 미루다→미뤄요; dùng mốc mới + (으)로 khi nói dời sang ngày nào: 내일로 미뤄요. 결정하다 đọc [결쩡하다].',
 lecture:'Đọc tin nhắn đổi hẹn cần biết phần nào thay đổi và phần nào vẫn giữ. Một người có thể đổi giờ mà giữ địa điểm, hoặc dời cuộc gặp sang ngày sau mà chưa hủy cuộc hẹn. Đừng dùng chung một bản dịch cho thay đổi, hoãn và hủy. Câu quyết định một giờ chỉ nói quyết định ấy, chưa xác nhận cuộc gặp đã diễn ra. Với động từ đổi và hoãn, giữ dạng chia nguyên âm đã được chỉ ra, không ghép thêm âm theo chữ từ điển một cách máy móc. Lời mời cũng khác cuộc gặp thực tế: có lời mời chưa chứng minh người nhận đã đến. Sau khi làm, tự lập ba dòng gồm giờ cũ, giờ mới và địa điểm. Kiểm từng dòng với tin nhắn để không lấy một dữ kiện cũ làm thông tin đang áp dụng.',
 examples:[['시간을 결정해요. 약속 시간을 바꿔요','Tôi quyết định giờ. Tôi đổi giờ hẹn.'],...words.slice(8).map(r=>[r.example.ko,r.example.vi] as const)],
 chat:[['약속을 내일로 미뤄요?','Dời cuộc hẹn sang ngày mai à?'],['네, 내일로 미뤄요','Vâng, dời sang ngày mai.']],
 mistakes:[['미뤄요 → hủy hoàn toàn','미뤄요 → hoãn/dời lại','미루다 chỉ hoãn; đừng lấy câu hoãn làm bằng chứng cuộc hẹn bị hủy hoàn toàn.'],['미루다 → 미르어요','미루다 → 미뤄요','Giữ gốc 미루 với nguyên âm 우 rồi rút gọn 우 và 어 thành 워, không tự đổi gốc sang 미르.']],
 choices:[...vocabularyPairPractice(words,words.slice(6).map(r=>r.id.split(':').at(-1)!),[1,2]),['Chọn câu hoãn cuộc gặp sang ngày mai.',['약속을 취소해요','약속을 내일로 미뤄요','약속을 오늘로 바꿔요'],1,'Giữ hoãn sang ngày mai, không đổi thành hủy.'],['Chọn nghĩa lời mời, không phải cuộc gặp đã xảy ra.',['초대','만남','장소'],0,'초대 là lời mời.']],
 types:[[tr('Tôi thay đổi địa điểm hẹn hôm nay. Giữ tôi làm chủ đề, hôm nay rồi địa điểm hẹn.'),'저는 오늘 약속 장소를 변경해요','Nghe giữ phần địa điểm thay đổi.'],[tr('Tôi đổi giờ hẹn. Giữ tôi làm chủ đề rồi giờ hẹn; dùng động từ đổi kiểu hội thoại, dạng rút gọn.'),'저는 약속 시간을 바꿔요','Giữ dạng rút gọn 바꿔요.'],[tr('Tôi dời cuộc hẹn sang thứ sáu. Giữ tôi làm chủ đề, cuộc hẹn rồi mốc mới.'),'저는 약속을 금요일로 미뤄요','Dời lại không đồng nghĩa hủy.'],[tr('Cuộc gặp là mười giờ sáng. Giữ cuộc gặp làm chủ đề.'),'만남은 오전 열 시예요','Giữ mốc cuộc gặp.']],review:review(1)},
 {slug:'experience',title:'Nói đã từng và chưa từng',en:'Talking about past experience',skill:'grammar',goal:'Dùng V-(으)ㄴ 적이 있어요/없어요 và không suy thêm số lần, khả năng hay sở thích.',
 rule:'Nguyên âm + ㄴ 적이, phụ âm + 은 적이; ㄹ rụng trước ㄴ: 가다→간 적이, 먹다→먹은 적이, 만들다→만든 적이. 듣다→들은 적이. 있어요 xác nhận từng có trải nghiệm, 없어요 là chưa từng trong phạm vi nói đến. Không tự cho biết số lần, mức thành thạo hay thích/không thích. 적 là danh từ phụ thuộc: viết cách 간 적이 있어요. Đã từng khác dự định; chưa từng khác không thể. Có thể đối chiếu bằng 있어요→있지만: có từng việc này nhưng chưa từng việc kia.',
 lecture:'Khi kể đã từng làm một việc, bạn chỉ xác nhận có trải nghiệm ấy. Người nghe chưa biết bạn làm mấy lần hoặc làm tốt đến đâu nếu câu không nói thêm. Tương tự, chưa từng làm không đồng nghĩa không thể làm và vẫn có thể lập kế hoạch cho tương lai. Hãy giữ phạm vi thời gian của câu hỏi, chẳng hạn trải nghiệm trước đây hay trong một khoảng được nêu. Cách chia có phần đã học ở mẫu sau khi nhưng chức năng cả cụm khác nhau. Chú ý âm cuối của thân động từ, đặc biệt gốc có âm lờ và nhóm động từ nghe. Trong câu kiểm khoảng cách, giữ danh từ phụ thuộc tách khỏi động từ. Sau khi làm, thử kể một trải nghiệm và một dự định về cùng hoạt động rồi giải thích bằng tiếng Việt vì sao hai câu không xác nhận cùng một việc.',
 examples:[['한국 음식을 먹은 적이 있어요','Tôi đã từng ăn món Hàn.'],['부산에 간 적이 없어요','Tôi chưa từng đến Busan.'],['직접 선물을 만든 적이 있어요','Tôi đã từng tự làm quà.'],['한국어를 들은 적이 있어요','Tôi đã từng nghe tiếng Hàn.']],
 chat:[['부산에 간 적이 있어요?','Bạn đã từng đến Busan chưa?'],['아니요, 간 적이 없어요','Chưa, tôi chưa từng đến.']],
 mistakes:[['만들은 적이 있어요','만든 적이 있어요','Thân 만들 bỏ ㄹ trước ㄴ, không giữ nguyên thân rồi thêm 은 trong mẫu này.'],['간적이 있어요','간 적이 있어요','적 là danh từ phụ thuộc, cần viết cách phần bổ nghĩa đứng trước khi đề kiểm khoảng cách.']],
 choices:[['Chọn câu nói chưa từng đến Hàn Quốc, không phải không thể đi.',['한국에 갈 수 없어요','한국에 간 적이 없어요','한국에 가고 싶어요'],1,'Giữ thiếu trải nghiệm, không đổi khả năng.'],['Chọn dạng đã từng nghe.',['듣은 적이 있어요','들기 적이 있어요','들은 적이 있어요'],2,'듣다 đổi ㄷ trước nguyên âm.'],['Theo hồ sơ trải nghiệm, Minsu chưa từng làm gì?',['한국 음식을 만들었어요','한국 음식을 만든 적이 없어요','한국 음식을 먹은 적이 없어요'],1,'Giữ việc làm món ăn, khác ăn món đó.',profiles],['Một câu chỉ nói từng đến Busan. Điều nào chưa được xác nhận?',['Đã có trải nghiệm đến đó','Địa điểm là Busan','Đã đến đúng ba lần'],2,'Không tự thêm số lần.']],
 types:[[tr('Tôi đã từng đi xe buýt. Giữ tôi làm chủ đề rồi phương tiện, dùng mẫu đã từng.'),'저는 버스를 탄 적이 있어요','Nghe đúng trải nghiệm.'],[tr('Tôi chưa từng làm túi. Giữ tôi làm chủ đề rồi túi, dùng mẫu chưa từng.'),'저는 가방을 만든 적이 없어요','Chưa từng không đổi thành không thể.'],['Gõ đúng khoảng cách: tôi đã từng đến Seoul; tôi làm chủ đề, Seoul rồi mẫu đã từng.','저는 서울에 간 적이 있어요','Tách 간, 적이 và 있어요 đúng mẫu.',undefined,undefined,'hangul-strict-spacing'],[tr('Tôi đã từng đọc sách này. Giữ tôi làm chủ đề, dùng 이 책 làm đối tượng rồi mẫu đã từng.'),'저는 이 책을 읽은 적이 있어요','Giữ đúng đối tượng sách này.']],review:review(2)},
 {slug:'decisions',title:'Chốt sẽ làm và giữ khác việc đã xong',en:'Stating a settled decision',skill:'grammar',goal:'Dùng V-기로 했어요 cho quyết định/điều đã chốt, không coi quá khứ của quyết định là quá khứ của hành động.',
 rule:'Thân động từ + 기로 했어요: 가기로, 만나기로, 읽기로, 전화하기로 했어요. Quyết định đã được chốt, hành động có thể ở tương lai: 내일 만나기로 했어요. Khác -(으)려고 해요 chỉ ý định; không phải mọi quyết định đều là thỏa thuận với người khác. 듣다 giữ ㄷ trước 기: 듣기로. Tách 기로 và 했어요, không viết 기로했어요.',
 lecture:'Một câu có phần kết thúc ở quá khứ có thể kể quyết định đã đưa ra, trong khi hành động được quyết định vẫn chưa xảy ra. Vì vậy, hãy tìm thời gian của cuộc gặp hoặc công việc trước khi kết luận đã làm xong. Người nói có thể tự quyết định hoặc cùng người khác chốt một việc, tùy ngữ cảnh. Không mặc định mọi quyết định đều là một lời hứa giữa hai người. So sánh với ý định đã học: cả hai hướng đến việc làm nhưng mẫu mới nhấn điều đã chọn hoặc chốt. Khi đọc tin đổi hẹn, giữ mốc mới và xem có phần nào được ghi là không đổi. Sau khi làm, tự nói một câu đã chốt sẽ gặp ngày mai và một câu đã gặp hôm qua. Kiểm bản dịch Việt để chắc rằng mình không trộn quá khứ của quyết định với thời gian của hành động.',
 examples:[['내일 친구를 만나기로 했어요','Tôi đã chốt sẽ gặp bạn ngày mai.'],['도서관에서 공부하기로 했어요','Tôi đã quyết định sẽ học ở thư viện.'],['직접 선물을 만들기로 했어요','Tôi đã quyết định tự làm quà.'],['한국어를 듣기로 했어요','Tôi đã quyết định sẽ nghe tiếng Hàn.']],
 chat:[['언제 만나기로 했어요?','Bạn đã chốt gặp khi nào?'],['일요일 오후 세 시에 만나기로 했어요','Đã chốt gặp lúc ba giờ chiều chủ nhật.']],
 mistakes:[['내일 만나기로 했어요 → đã gặp xong','내일 만나기로 했어요 → đã chốt sẽ gặp ngày mai','Phần đã xảy ra là quyết định, không phải cuộc gặp được đặt vào ngày mai.'],['들기로 했어요','듣기로 했어요','듣다 giữ ㄷ trước phụ âm 기, khác cách đổi sang ㄹ khi nối trước nguyên âm.']],
 choices:[['Chọn câu đã chốt sẽ gọi điện ngày mai.',['내일 전화했어요','내일 전화하고 싶어요','내일 전화하기로 했어요'],2,'Giữ quyết định đã chốt, không đổi thành đã gọi.'],['Chọn dạng quyết định sẽ nghe.',['듣기로 했어요','들기로 했어요','듣으기로 했어요'],0,'Giữ ㄷ trước 기.'],['Theo tin đổi hẹn, giờ mới là lúc nào?',['토요일 오후 두 시','일요일 오후 세 시','일요일 오전 세 시'],1,'Giữ ngày và buổi của mốc mới.',changed],['Theo tin đổi hẹn, phần nào được giữ nguyên?',['시간','날짜','장소'],2,'Địa điểm không đổi.',changed]],
 types:[[tr('Tôi đã chốt sẽ đọc thư ngày mai. Giữ tôi làm chủ đề, ngày mai rồi thư, dùng mẫu quyết định đã chốt.'),'저는 내일 편지를 읽기로 했어요','Nghe giữ quyết định.'],[tr('Tôi đã chốt sẽ gặp Sujin ở công viên. Giữ tôi làm chủ đề, nơi rồi người gặp.'),'저는 공원에서 수진 씨를 만나기로 했어요','Giữ nơi và người của cuộc gặp tương lai.'],[tr('Tôi đã quyết định tự làm túi. Giữ tôi làm chủ đề, tự mình rồi đồ vật.'),'저는 직접 가방을 만들기로 했어요','Giữ quyết định, không đổi thành đã làm.'],[tr('Tôi đã chốt sẽ liên lạc vào thứ bảy. Giữ tôi làm chủ đề, ngày rồi động từ.'),'저는 토요일에 연락하기로 했어요','Giữ ngày của kế hoạch đã chốt.']],review:review(3)},
 {slug:'listen-experiences',title:'Nghe trải nghiệm và lời đáp',en:'Listening to experience reports',skill:'listening',goal:'Trả lời đúng việc đã từng/chưa từng, tách hai hoạt động trong cùng một lời kể.',
 rule:'Nghe hoạt động nào có trải nghiệm và hoạt động nào chưa có. Đã từng ăn không chứng minh từng nấu; được mời chưa chứng minh đã đến. Câu hỏi về trải nghiệm cần lời đáp về trải nghiệm, không chỉ mong muốn hoặc khả năng.',
 lecture:'Một lời kể có thể vừa xác nhận một trải nghiệm vừa phủ định trải nghiệm khác. Hãy giữ hai hoạt động riêng thay vì gộp chúng thành một câu có hoặc không chung chung. Người từng ăn món Hàn chưa chắc từng tự làm món ấy. Với câu hỏi đã từng đến một nơi chưa, lời đáp chỉ nói muốn đi vẫn chưa trả lời đúng yêu cầu. Nghe tên người, nơi và động từ trước, sau đó kiểm phần có hay không có trải nghiệm. Đừng tự thêm số lần nếu lời nói chưa nêu. Trong bài gõ, giữ đúng lời được phát thay vì đổi sang câu cùng chủ đề. Sau khi chấm, chỉ ra dữ kiện khiến một phương án sai rồi tự kể lại hai hoạt động bằng tiếng Việt để kiểm xem mình có giữ đúng phạm vi phủ định hay không.',
 examples:[['한국 음식을 먹은 적은 있어요','Tôi có từng ăn món Hàn.'],['한국 음식을 만든 적은 없어요','Tôi chưa từng làm món Hàn.'],['직접 선물을 만든 적이 있어요','Tôi từng tự làm quà.'],['지난번에 박물관에 갔어요','Lần trước tôi đã đến bảo tàng.']],
 chat:[['한국 음식을 만든 적이 있어요?','Bạn từng làm món Hàn chưa?'],['아니요, 먹은 적은 있지만 만든 적은 없어요','Chưa, tôi có từng ăn nhưng chưa từng làm.']],
 mistakes:[['먹은 적이 있어요 → từng tự nấu','먹은 적이 있어요 → từng ăn','Động từ ăn và làm món ăn khác nhau; không suy hoạt động thứ hai từ hoạt động thứ nhất.'],['간 적이 없어요 → không được đi','간 적이 없어요 → chưa từng đi','Thiếu trải nghiệm không phải một quy tắc cấm và cũng không tự phủ định khả năng đi.']],
 choices:[hear('Nghe rồi chọn hoạt động chưa từng làm.',['한국 음식을 먹은 적이 없어요','한국 음식을 만든 적이 없어요','한국 음식을 만들기로 했어요'],1,'Đã từng ăn, chưa từng làm.','한국 음식을 먹은 적은 있지만 만든 적은 없어요','Nếu không có âm thanh: người nói từng ăn món Hàn nhưng chưa từng làm món ấy. Chọn hoạt động chưa có trải nghiệm.'),hear('Nghe câu hỏi rồi chọn lời đáp đúng yêu cầu.',['네, 부산에 간 적이 있어요','부산에 가고 싶어요','부산에 갈 수 있어요'],0,'Trả lời có trải nghiệm đến Busan.','부산에 간 적이 있어요?','Nếu không có âm thanh: người kia hỏi bạn từng đến Busan chưa. Chọn lời đáp về trải nghiệm.'),['Theo hồ sơ, ai tự làm quà rồi?',['민수 씨','지은 씨','수진 씨'],2,'Giữ đúng người và hành động.',profiles],['Theo hồ sơ, Jieun có kế hoạch gì?',['어제 부산에 갔어요','내일 부산에 가기로 했어요','부산에 갈 수 없어요'],1,'Chưa từng đi nhưng đã chốt kế hoạch.',profiles]],
 types:[[tr('Jieun đã từng đến bảo tàng. Jieun làm chủ đề, nơi rồi mẫu đã từng.'),'지은 씨는 박물관에 간 적이 있어요','Nghe giữ đúng người.'],[tr('Minsu chưa từng tự làm quà. Minsu làm chủ đề, tự mình rồi đồ vật.'),'민수 씨는 직접 선물을 만든 적이 없어요','Giữ phủ định đúng hoạt động.'],[tr('Tôi đã từng trải nghiệm văn hóa Hàn Quốc. Giữ tôi làm chủ đề rồi đối tượng.'),'저는 한국 문화를 체험한 적이 있어요','Giữ trải nghiệm đã có.'],[tr('Lần tới tôi sẽ đến Busan. Giữ tôi làm chủ đề, lần tới rồi đích đến, dùng kế hoạch.'),'저는 다음번에 부산에 갈 거예요','Không kể kế hoạch thành trải nghiệm.']],review:review(4)},
 {slug:'read-arrangements',title:'Đọc tin đổi ngày và giờ hẹn',en:'Reading revised arrangements',skill:'reading',goal:'Tìm ngày/giờ mới và thông tin không đổi, không chọn lại mốc cũ.',
 rule:'Tin đổi hẹn có thể chứa cả mốc cũ và mới. 약속을 일요일로 미뤘어요 đặt ngày mới là chủ nhật, không tự hủy hẹn. 장소는 바꾸지 않았어요 giữ địa điểm. Chỉ lấy phần đã thay đổi làm thông tin mới.',
 lecture:'Để đọc tin đổi lịch, lập hai cột thông tin cũ và thông tin đang áp dụng. Một ngày cũ xuất hiện rõ trong tin không có nghĩa nó vẫn là ngày hẹn. Xem động từ nói thay đổi, hoãn hay giữ nguyên trước khi lấy con số. Nếu chỉ đổi ngày và giờ, địa điểm có thể vẫn giữ như cũ. Khi câu hỏi tìm điều không đúng, kiểm cả ngày, buổi và nơi trong từng phát biểu. Không suy đã gặp chỉ vì tin nói đã chốt lịch. Sau khi chọn, tìm câu làm căn cứ và giải thích bằng tiếng Việt vì sao các mốc còn lại không phải đáp án. Với câu tự viết, dùng đúng mẫu quyết định nếu đề yêu cầu, giữ đủ thông tin mới mà không tự thêm một lý do tin nhắn chưa nói.',
 examples:[['약속을 일요일로 미뤘어요','Tôi đã dời cuộc hẹn sang chủ nhật.'],['오후 세 시에 만나기로 했어요','Đã chốt gặp lúc ba giờ chiều.'],['장소는 바꾸지 않았어요','Không đổi địa điểm.'],['아직 만나지 않았어요','Vẫn chưa gặp.']],
 chat:[['장소도 바꿨어요?','Đã đổi cả địa điểm à?'],['아니요, 장소는 바꾸지 않았어요','Không, địa điểm không đổi.']],
 mistakes:[['토요일 오후 두 시 → giờ mới','일요일 오후 세 시 → giờ mới','Trong tin, thứ bảy là mốc cũ; phải đọc phần dời hẹn và quyết định mới rồi mới chọn.'],['미뤘어요 → cuộc hẹn bị hủy','미뤘어요 → cuộc hẹn được dời lại','Hoãn sang một mốc khác không tự đồng nghĩa hủy, trừ khi đoạn nói thêm điều đó.']],
 choices:[['Theo tin đổi hẹn, ngày hẹn mới là ngày nào?',['토요일','일요일','금요일'],1,'Giữ ngày sau khi hoãn.',changed],['Theo tin, câu nào KHÔNG đúng?',['일요일 오후 세 시에 만나기로 했어요','장소는 바꾸지 않았어요','토요일 오후 두 시에 만나기로 했어요'],2,'Không dùng mốc cũ làm lịch hiện tại.',changed],['Theo tin, gặp ở đâu?',['도서관','공원','식당'],0,'Giữ thư viện, không tự đổi nơi.',changed],['Tin chỉ chốt cuộc gặp tương lai. Điều nào chưa được xác nhận?',['Ngày hẹn đang áp dụng','Nơi hẹn được giữ','Cuộc gặp đã diễn ra xong'],2,'Quyết định xong khác cuộc gặp xong.']],
 types:[[tr('Sujin đã chốt sẽ gặp bạn lúc mười một giờ sáng. Sujin làm chủ đề, giờ rồi bạn.'),'수진 씨는 오전 열한 시에 친구를 만나기로 했어요','Giữ đúng mốc mới.'],[tr('Tôi dời cuộc hẹn sang thứ tư. Giữ tôi làm chủ đề, cuộc hẹn rồi mốc mới.'),'저는 약속을 수요일로 미뤄요','Giữ hoãn sang mốc mới.'],[tr('Tôi không đổi địa điểm. Giữ tôi làm chủ đề rồi địa điểm, dùng 지 않아요.'),'저는 장소를 바꾸지 않아요','Giữ địa điểm không đổi.'],[tr('Minsu đã chốt sẽ gọi điện ngày mai. Minsu làm chủ đề, ngày mai rồi hành động.'),'민수 씨는 내일 전화하기로 했어요','Không kể đã gọi xong.']],review:review(5)},
 {slug:'read-experience-plans',title:'Đọc hồ sơ trải nghiệm và dự định',en:'Reading experience profiles and plans',skill:'reading',goal:'Đối chiếu nhiều người, tách thiếu trải nghiệm với kế hoạch và khả năng.',
 rule:'Mỗi dòng hồ sơ giữ người và hoạt động riêng. Người chưa từng đến Busan vẫn có thể chốt sẽ đi ngày mai. Chỉ có trải nghiệm làm quà chưa tự cho biết số lần hoặc mức độ khéo tay. Không lấy dữ kiện của người khác để lấp chỗ trống.',
 lecture:'Đoạn nhiều nhân vật có thể dùng cùng một động từ nhưng khác đối tượng hoặc khác dấu phủ định. Hãy ghi tên người cùng sự việc được xác nhận thay vì chỉ ghi một từ quen. Người chưa từng đi vẫn có thể có kế hoạch cho ngày mai; hai câu ấy không mâu thuẫn. Với người đã từng làm, chưa thể suy số lần hay chất lượng nếu đoạn không nói thêm. Đọc câu hỏi trước để biết đang tìm người, hành động, điều sai hoặc điều chưa biết. Sau khi chọn, kiểm xem dữ kiện của mình đến từ đúng dòng nhân vật hay bị ghép từ hai người. Với câu tự viết, giữ đúng chủ thể và tiểu từ đối tượng. Tự kể lại hồ sơ bằng tiếng Việt rồi đánh dấu câu nào là trải nghiệm, câu nào là kế hoạch để kiểm việc phân biệt ý nghĩa.',
 examples:[['민수 씨는 음식을 먹은 적이 있어요','Minsu đã từng ăn món ăn.'],['지은 씨는 부산에 간 적이 없어요','Jieun chưa từng đến Busan.'],['지은 씨는 내일 부산에 가기로 했어요','Jieun đã chốt sẽ đến Busan ngày mai.'],['수진 씨는 직접 선물을 만들었어요','Sujin đã tự làm quà.']],
 chat:[['지은 씨는 벌써 부산에 갔어요?','Jieun đã đi Busan rồi à?'],['아니요, 내일 가기로 했어요','Chưa, đã chốt sẽ đi ngày mai.']],
 mistakes:[['간 적이 없어요 → không thể có kế hoạch đi','간 적이 없어요 → chưa từng đi','Chưa có trải nghiệm không cấm người ấy lập kế hoạch hoặc đi trong tương lai.'],['만든 적이 있어요 → làm rất giỏi','만든 적이 있어요 → từng làm','Có trải nghiệm chưa tự chứng minh kỹ năng giỏi hoặc số lần thực hiện, cần dữ kiện khác.']],
 choices:[['Theo hồ sơ, Minsu từng làm việc nào?',['한국 음식을 만들었어요','한국 음식을 먹은 적이 있어요','직접 선물을 만들었어요'],1,'Chỉ xác nhận từng ăn món Hàn.',profiles],['Theo hồ sơ, câu nào KHÔNG đúng?',['지은 씨는 부산에 간 적이 없어요','수진 씨는 직접 선물을 만든 적이 있어요','민수 씨는 한국 음식을 만든 적이 있어요'],2,'Minsu chưa từng làm món đó.',profiles],['Theo hồ sơ, thông tin nào chưa có?',['Số lần Sujin đã làm quà','Kế hoạch ngày mai của Jieun','Món ăn Minsu đã từng ăn'],0,'Chưa cho số lần làm quà.',profiles],['Chọn câu có thể cùng đúng với chưa từng đến Seoul.',['내일 서울에 가기로 했어요','어제 서울에 갔어요','지난번에 서울에 갔어요'],0,'Kế hoạch tương lai không phủ nhận thiếu trải nghiệm hiện tại.']],
 types:[[tr('Sujin đã từng đến Seoul. Sujin làm chủ đề, nơi rồi mẫu đã từng.'),'수진 씨는 서울에 간 적이 있어요','Nghe đúng người và nơi.'],[tr('Jieun chưa từng nghe tiếng Hàn. Jieun làm chủ đề rồi đối tượng.'),'지은 씨는 한국어를 들은 적이 없어요','Giữ ㄷ đổi ㄹ và phủ định trải nghiệm.'],[tr('Minsu đã quyết định sẽ tự làm quà ngày mai. Minsu làm chủ đề, ngày mai, tự mình rồi đồ vật.'),'민수 씨는 내일 직접 선물을 만들기로 했어요','Không đổi thành đã làm quà.'],[tr('Tôi đã từng được bạn mời. Giữ tôi làm chủ đề, dùng bạn đi với 한테 rồi lời mời làm đối tượng và nhận trong mẫu đã từng.'),'저는 친구한테 초대를 받은 적이 있어요','Giữ tôi là người nhận lời mời.']],review:review(6)},
 {slug:'consolidation',title:'Vận dụng trải nghiệm và lịch đã chốt',en:'Applying experience and decisions',skill:'writing',goal:'Viết và đọc đúng điều đã từng, chưa từng, đã chốt và điều còn chưa xảy ra.',
 rule:'Trước khi viết, phân loại sự việc: trải nghiệm, thiếu trải nghiệm, ý định hay quyết định đã chốt. Giữ mốc lần trước/lần tới, chưa/đã, người làm và lịch mới. 들은 nhưng 듣기로; 만든 nhưng 만들기로. Quyết định dùng mẫu mới không tự xác nhận kết quả hành động.',
 lecture:'Cuối chặng, hãy kiểm ý nghĩa trước khi kiểm đuôi câu. Một câu chia đúng nhưng biến lịch hẹn tương lai thành cuộc gặp đã xong vẫn trả lời sai yêu cầu. Khi đề yêu cầu trải nghiệm, giữ phần đã từng hoặc chưa từng; không thay bằng khả năng hay mong muốn. Khi đề yêu cầu lịch đã chốt, giữ đủ ngày, giờ và nơi được cho. Nếu tin thay đổi lịch, dùng mốc mới thay vì số đầu tiên nhìn thấy. Với động từ nghe và làm, kiểm phần nối bắt đầu bằng nguyên âm hay phụ âm trước khi chọn gốc. Sau khi chấm, tự phân loại lỗi thành mốc thời gian, phạm vi phủ định, người, cách chia hoặc khoảng cách. Viết một ví dụ khác để sửa đúng loại lỗi đó thay vì chỉ học lại nguyên đáp án vừa làm.',
 examples:[['지난번에 한국 음식을 먹었어요','Lần trước tôi đã ăn món Hàn.'],['직접 음식을 만든 적이 없어요','Tôi chưa từng tự làm món ăn.'],['다음번에 직접 만들기로 했어요','Tôi đã quyết định lần tới sẽ tự làm.'],['아직 만들지 않았어요','Tôi vẫn chưa làm.']],
 chat:[['다음번에 뭐 하기로 했어요?','Lần tới bạn đã quyết định làm gì?'],['직접 음식을 만들기로 했어요','Tôi đã quyết định tự làm món ăn.']],
 mistakes:[['만들은 적이 있어요','만든 적이 있어요','Mẫu trải nghiệm bỏ ㄹ trước ㄴ; không dùng nguyên thân 만들 rồi thêm 은.'],['만든기로 했어요','만들기로 했어요','Mẫu quyết định nối 기로 vào thân 만들, không dùng dạng bổ nghĩa 만든 của trải nghiệm.']],
 choices:[hear('Nghe rồi chọn lịch đã chốt, không kể đã gặp xong.',['어제 공원에서 만났어요','내일 공원에서 만나요','아직 장소를 안 정했어요'],1,'Giữ lịch gặp ngày mai tại công viên.','내일 공원에서 만나기로 했어요','Nếu không có âm thanh: người nói đã chốt sẽ gặp ở công viên ngày mai. Chọn lịch đang áp dụng.'),['Chọn câu từng viết thư, không chỉ đang viết.',['편지를 쓰고 있어요','편지를 쓰기로 했어요','편지를 쓴 적이 있어요'],2,'Giữ trải nghiệm đã có.'],['Chọn dạng đã quyết định sẽ nghe.',['한국어를 듣기로 했어요','한국어를 들기로 했어요','한국어를 듣은 적이 있어요'],0,'Giữ ㄷ trước 기.'],['Chỉ nói đã quyết định đổi giờ. Điều gì chưa thể kết luận?',['Đã có quyết định đổi giờ','Chắc chắn cuộc gặp đã diễn ra xong','Phần liên quan là giờ hẹn'],1,'Chốt kế hoạch không chứng minh hành động đã hoàn tất.']],
 types:[[tr('Minsu đã từng trải nghiệm văn hóa Hàn Quốc. Minsu làm chủ đề rồi đối tượng.'),'민수 씨는 한국 문화를 체험한 적이 있어요','Nghe giữ đúng chủ thể.'],[tr('Tôi đã chốt sẽ tự đọc lời mời lần tới. Giữ tôi làm chủ đề, lần tới, tự mình rồi đối tượng.'),'저는 다음번에 직접 초대를 읽기로 했어요','Giữ quyết định cho lần tới.'],[tr('Tôi vẫn chưa thay đổi giờ hẹn. Giữ tôi làm chủ đề, vẫn chưa rồi giờ hẹn; dùng 지 않았어요.'),'저는 아직 약속 시간을 변경하지 않았어요','Chưa làm khác chưa có quyết định.'],[tr('Tôi đã từng gặp thầy cô ở thư viện. Giữ tôi làm chủ đề, nơi rồi thầy cô làm tân ngữ, dùng mẫu đã từng.'),'저는 도서관에서 선생님을 만난 적이 있어요','Giữ đúng nơi và người đã gặp.']],review:review(7)},
];
const assessment:AssessmentSpec[]=[];
const add=(day:number,category:AssessmentSpec[1],rows:readonly AssessmentSpec[2][])=>rows.forEach(q=>assessment.push([day,category,q]));
add(9,'lesson-a',[
 [tr('Lần trước Jieun đã đến Busan. Jieun làm chủ đề, lần trước rồi đích đến.'),'지은 씨는 지난번에 부산에 갔어요','Giữ mốc và người.'],
 ['Thẻ: vẫn chưa đến. Chọn câu đúng.',['아직 도착하지 않았어요','벌써 도착했어요','지난번에 도착했어요'],0,'Giữ chưa xảy ra.'],
 [tr('Tôi tự viết thư. Giữ tôi làm chủ đề, tự mình rồi thư.'),'저는 직접 편지를 써요','Giữ người tự thực hiện.'],
 ['Thẻ: buổi học cuối là thứ hai. Chọn câu đúng.',['지난번 수업은 월요일이에요','마지막 수업은 월요일이에요','다음번 수업은 월요일이에요'],1,'Không đổi cuối thành trước hoặc tới.'],
]);
add(9,'lesson-b',[
 [tr('Minsu thay đổi địa điểm hẹn. Minsu làm chủ đề rồi địa điểm hẹn.'),'민수 씨는 약속 장소를 변경해요','Giữ đúng người và đối tượng đổi.'],
 ['Thẻ: dời cuộc gặp sang thứ năm. Chọn câu đúng.',['약속을 취소해요','약속을 수요일로 미뤄요','약속을 목요일로 미뤄요'],2,'Giữ hoãn và mốc mới.'],
 [tr('Tôi quyết định địa điểm hôm nay. Giữ tôi làm chủ đề, hôm nay rồi địa điểm.'),'저는 오늘 장소를 결정해요','Giữ phần được quyết định.'],
]);
add(9,'review',[
 ['Ôn chặng2: chọn câu đã thử đi tàu điện ngầm.',['지하철을 타 봤어요','지하철을 타고 싶어요','지하철을 탈 거예요'],0,'Giữ đã thử.'],
 [tr('Nếu có thời gian tôi sẽ nghỉ ở nhà. Không thêm tôi; thời gian trong điều kiện rồi nơi.'),'시간이 있으면 집에서 쉴 거예요','Ôn điều kiện.'],
 ['Ôn chặng2: chọn một chiều / khứ hồi.',['왕복 / 편도','편도 / 왕복','숙소 / 관광지'],1,'Giữ đúng thứ tự hai loại vé.'],
]);
add(10,'lesson-a',[
 [tr('Minsu đã từng tự làm túi. Minsu làm chủ đề, tự mình rồi túi.'),'민수 씨는 직접 가방을 만든 적이 있어요','Giữ trải nghiệm đã có.'],
 ['Thẻ: chưa từng ăn món Hàn. Chọn câu đúng.',['한국 음식을 먹을 수 없어요','한국 음식을 먹고 싶어요','한국 음식을 먹은 적이 없어요'],2,'Không đổi thành khả năng hoặc mong muốn.'],
 [tr('Jieun đã từng đi xe buýt. Jieun làm chủ đề rồi phương tiện.'),'지은 씨는 버스를 탄 적이 있어요','Giữ người và trải nghiệm.'],
 ['Một câu chỉ xác nhận từng đến bảo tàng. Điều nào chưa rõ?',['Số lần đã đến bảo tàng','Có trải nghiệm đến bảo tàng','Địa điểm được kể là bảo tàng'],0,'Không tự thêm số lần.'],
]);
add(10,'lesson-b',[
 [tr('Tôi đã quyết định sẽ nghe nhạc hôm nay. Giữ tôi làm chủ đề, hôm nay rồi nhạc.'),'저는 오늘 음악을 듣기로 했어요','Giữ ㄷ trước 기.'],
 ['Chọn câu đã chốt sẽ ăn cơm cùng nhau.',['같이 밥을 먹었어요','같이 밥을 먹기로 했어요','같이 밥을 먹고 싶어요'],1,'Quyết định khác hành động hoàn tất.'],
 [tr('Sujin đã chốt sẽ gọi điện vào chủ nhật. Sujin làm chủ đề, chủ nhật rồi động từ.'),'수진 씨는 일요일에 전화하기로 했어요','Giữ người và ngày.'],
]);
add(10,'review',[
 ['Ôn ngày9: thẻ chỉ nói hoãn. Chọn điều chưa chắc.',['Cuộc hẹn được dời lại','Ngày giờ có thể được cập nhật','Cuộc hẹn bị hủy hoàn toàn'],2,'Hoãn chưa phải hủy.'],
 [tr('Tôi đổi địa điểm. Giữ tôi làm chủ đề rồi địa điểm, dùng động từ đổi hội thoại dạng rút gọn.'),'저는 장소를 바꿔요','Ôn 바꿔요.'],
 ['Ôn ngày9: chọn mốc lần tới.',['다음번','지난번','마지막'],0,'Giữ mốc lần tới.'],
]);
add(11,'lesson-a',[
 hear('Nghe rồi chọn trải nghiệm của đúng người.',['지은 씨는 직접 음식을 만든 적이 있어요','수진 씨는 직접 음식을 만든 적이 있어요','수진 씨는 직접 음식을 만든 적이 없어요'],1,'Sujin từng tự làm món ăn.','수진 씨는 직접 음식을 만든 적이 있어요 지난번에 만들었어요','Nếu không có âm thanh: Sujin từng tự làm món ăn, lần trước đã làm. Chọn đúng người và trải nghiệm.'),
 [tr('Jieun chưa từng đến Seoul. Jieun làm chủ đề, nơi rồi mẫu chưa từng.'),'지은 씨는 서울에 간 적이 없어요','Giữ phủ định trải nghiệm.'],
 ['Thẻ: đã từng đọc, chưa từng viết. Chọn điều chưa có trải nghiệm.',['책을 읽었어요','편지를 썼어요','편지를 쓴 적이 없어요'],2,'Giữ hoạt động chưa từng viết.'],
 [tr('Tôi đã từng tự làm món Hàn. Giữ tôi làm chủ đề, tự mình rồi món Hàn.'),'저는 직접 한국 음식을 만든 적이 있어요','Không đổi làm thành ăn.'],
]);
add(11,'lesson-b',[
 ['Thẻ: dời từ thứ sáu sang thứ bảy. Ngày mới là gì?',['토요일','금요일','일요일'],0,'Giữ mốc sau khi dời.'],
 [tr('Minsu đã chốt sẽ gặp Jieun ở trường ngày mai. Minsu làm chủ đề, ngày mai, nơi rồi người gặp.'),'민수 씨는 내일 학교에서 지은 씨를 만나기로 했어요','Giữ đủ dữ kiện mới.'],
 ['Thẻ: đổi giờ, vẫn gặp ở thư viện. Chọn thông tin địa điểm giữ nguyên.',['공원에서 만나요','도서관에서 만나요','식당에서 만나요'],1,'Giữ nơi gặp là thư viện.'],
]);
add(11,'review',[
 ['Ôn ngày10: chọn quyết định sẽ viết, không phải đã viết.',['편지를 썼어요','편지를 쓰고 싶어요','편지를 쓰기로 했어요'],2,'Ôn quyết định đã chốt.'],
 [tr('Tôi chưa từng đến bảo tàng. Giữ tôi làm chủ đề rồi nơi.'),'저는 박물관에 간 적이 없어요','Ôn thiếu trải nghiệm.'],
 ['Ôn ngày9: chọn câu đã đến sớm hơn dự kiến.',['벌써 도착했어요','아직 도착하지 않았어요','다음번에 도착해요'],0,'Ôn 벌써 với việc đã xảy ra.'],
]);
add(12,'lesson-a',[
 [tr('Sujin đã từng tự làm túi. Sujin làm chủ đề, tự mình rồi túi.'),'수진 씨는 직접 가방을 만든 적이 있어요','Giữ đúng người.'],
 ['Thẻ: Minsu đã từng đến, Jieun chưa từng đến. Ai thiếu trải nghiệm?',['민수 씨','지은 씨','수진 씨'],1,'Không trộn dữ kiện của hai người.'],
 [tr('Minsu chưa từng đọc sách này. Minsu làm chủ đề, sách này làm đối tượng.'),'민수 씨는 이 책을 읽은 적이 없어요','Giữ đúng đối tượng.'],
 ['Thẻ chỉ nói từng làm quà. Điều nào chưa được cho?',['Có trải nghiệm làm quà','Vật được làm là quà','Người đó đã làm quà mười lần'],2,'Không suy số lần.'],
]);
add(12,'lesson-b',[
 [tr('Tôi đã chốt sẽ gặp bạn ở thư viện thứ bảy. Giữ tôi làm chủ đề, ngày, nơi rồi bạn.'),'저는 토요일에 도서관에서 친구를 만나기로 했어요','Giữ lịch đã chốt.'],
 ['Thẻ: đã quyết định sẽ hoãn hẹn sang ngày mai. Chọn mẫu nói quyết định đã chốt.',['약속을 내일로 미루기로 했어요','약속을 내일로 미뤘어요','약속을 취소했어요'],0,'Quyết định hoãn chưa phải đã đổi lịch xong.'],
 [tr('Jieun đã quyết định sẽ tự làm quà lần tới. Jieun làm chủ đề, lần tới, tự mình rồi quà.'),'지은 씨는 다음번에 직접 선물을 만들기로 했어요','Giữ quyết định tương lai.'],
 ['Thẻ: giờ cũ hai giờ, giờ mới bốn giờ chiều. Giờ đang áp dụng là gì?',['오후 두 시','오후 네 시','오전 네 시'],1,'Giữ mốc mới và buổi chiều.'],
]);
add(12,'review',[
 [tr('Lần trước Sujin đã đến bảo tàng. Sujin làm chủ đề, lần trước rồi nơi.'),'수진 씨는 지난번에 박물관에 갔어요','Ôn mốc lần trước.'],
 ['Ôn ngày9: chọn chưa / đã sớm.',['지난번 / 다음번','직접 / 마지막','아직 / 벌써'],2,'Giữ hai dấu mốc đối chiếu.'],
 [tr('Tôi dời cuộc gặp sang chủ nhật. Giữ tôi làm chủ đề, cuộc gặp dùng 만남 rồi mốc mới.'),'저는 만남을 일요일로 미뤄요','Ôn hoãn khác hủy.'],
 ['Ôn ngày9: chọn thay đổi giờ, không đổi nơi.',['시간을 바꾸고 장소는 바꾸지 않아요','장소를 바꾸고 시간은 바꾸지 않아요','시간과 장소를 바꿔요'],0,'Giữ đúng phần thay đổi.'],
 [tr('Sujin chưa từng đi xe buýt. Sujin làm chủ đề rồi phương tiện.'),'수진 씨는 버스를 탄 적이 없어요','Ôn thiếu trải nghiệm.'],
 ['Ôn ngày10: chọn dạng từng tự làm.',['직접 만들기로 했어요','직접 만든 적이 있어요','직접 만들고 있어요'],1,'Trải nghiệm khác quyết định và tiếp diễn.'],
 [tr('Minsu đã chốt sẽ học ở nhà ngày mai. Minsu làm chủ đề, ngày mai rồi nơi.'),'민수 씨는 내일 집에서 공부하기로 했어요','Ôn quyết định đã chốt.'],
 ['Ôn ngày10: điền quyết định nghe: 한국어를 (   ) 했어요.',['들기로','듣으기로','듣기로'],2,'Giữ ㄷ trước 기.'],
 [tr('Tôi đã thử uống trà hôm qua. Giữ tôi làm chủ đề, hôm qua rồi trà.'),'저는 어제 차를 마셔 봤어요','Ôn chặng2.'],
 ['Ôn chặng1: chọn việc đang diễn ra.',['짐을 정리하고 있어요','짐을 정리했어요','짐을 정리하려고 해요'],0,'Ôn tiếp diễn.'],
 [tr('Nếu có thời gian tôi sẽ đến Seoul. Không thêm tôi, điều kiện rồi đích đến.'),'시간이 있으면 서울에 갈 거예요','Ôn điều kiện.'],
 ['Ôn cấp1: chọn người nhận được kính trọng.',['선생님께서 편지를 보내요','선생님께 편지를 보내요','선생님을 편지께 보내요'],1,'Giữ vai người nhận.'],
]);
export const {unit,lessons,quests,assessments,days,tests,schedule}=buildLevelTwoUnit(3,'Trải nghiệm và lịch hẹn đã chốt','Experiences and settled arrangements',['Kể trải nghiệm mà không suy số lần hoặc khả năng.','Đọc lịch đổi hẹn và giữ mốc mới.','Phân biệt quyết định đã chốt với hành động đã hoàn thành.'],practice,assessment);
export default {unit,lessons,quests,assessments,days,tests} satisfies UnitContent;
