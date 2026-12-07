import type {UnitContent} from '../unit-content.ts';
import {topik1VocabManifest} from '../manifest/topik1.ts';
import {hangulVocabManifest} from '../manifest/hangul.ts';
import {t15Slugs,t15Rows,t15Examples,t15OwnForms,t15RequestForms,t15GrammarManifest} from '../manifest/topik1-t15.ts';
import {vocabularyPairPractice,vocabularyPairReviews} from './vocabulary-review.ts';
import {buildTopikUnit,translate as tr} from './lesson-template.ts';
import type {LessonSpec,AssessmentSpec} from './lesson-template.ts';
const available=[...hangulVocabManifest,...topik1VocabManifest];
const reviewWords:readonly (readonly string[])[]=[
 ['ilsi','ganeunghada','gwaenchanta','donghohoe','hoewon','hoebi','chamgahada','mojip','sincheonghada','sincheongseo','chodaehada','chodaejang'],
 ['ilsi','ganeunghada','gwaenchanta','donghohoe','hoewon','hoebi','chamgahada','mojip','sincheonghada','sincheongseo','chodaehada','chodaejang'],
 ['beoseu','jihacheol','taeksi','bihaenggi','jajeongeo','gicha','geollida','eolmana','chulbal','dochak','sigan','bun'],
 ['beoseu','jihacheol','taeksi','bihaenggi','jajeongeo','gicha','geollida','eolmana','chulbal','dochak','sigan','bun'],
 ['jeongnyujang','gonghang','chulgu','noseon','yeok','ipgu','oreunjjok','oenjjok','ttokbaro','gil','jjuk','dolda'],
 ['jeongnyujang','gonghang','chulgu','noseon','yeok','ipgu','oreunjjok','oenjjok','ttokbaro','gil','jjuk','dolda'],
 ['tada','anda','doragada','meomchuda','gidarida','naerida','geonneoda','hoengdanbodo','sinhodeung','geonneopyeon','jikjinhada','gyocharo'],
 ['tada','anda','doragada','meomchuda','gidarida','naerida','geonneoda','hoengdanbodo','sinhodeung','geonneopyeon','jikjinhada','gyocharo'],
];
const reviewKeys:readonly (readonly [number,number])[]=[[0,1],[2,0],[1,2],[0,1],[2,0],[1,2],[0,1],[2,0]];
const review=(slug:typeof t15Slugs[number])=>{const i=t15Slugs.indexOf(slug);return vocabularyPairReviews(available,reviewWords[i]!,reviewKeys[i]!);};
const pairWords:Record<typeof t15Slugs[number],readonly string[]>={
 transport:['beoseu','jihacheol','taeksi','gicha','bihaenggi','jajeongeo'],
 'travel-time':['geollida','eolmana','chulbal','dochak','sigan','bun'],
 stations:['yeok','jeongnyujang','gonghang','chulgu','ipgu','noseon'],
 directions:['oreunjjok','oenjjok','ttokbaro','gil','jjuk','dolda'],
 'polite-requests':['tada','anda','gidarida','naerida','doragada','meomchuda'],
 crossings:['geonneoda','hoengdanbodo','sinhodeung','geonneopyeon','jikjinhada','gyocharo'],
 transfers:['hwanseunghada','garatada','seunggangjang','jiyeon','dochakada','chulbalhada'],
 'route-reading':['banghyang','geori','sageori','samgeori','motungi','yakdo'],
};
const pairs=(slug:typeof t15Slugs[number],keys:readonly [number,number])=>vocabularyPairPractice(available,pairWords[slug],keys);
const clockCard='출발: 오전 아홉 시. 도착: 오전 아홉 시 이십 분. 집에서 학교까지 버스로 가요.';
const delayCard='기차 지연: 십 분. 역에서 공항까지: 삼십 분. 도착 시간: 오전 열 시 이십 분.';
const transferCard='민수 씨: 이 역에서 환승해요. 지은 씨: 공항에서 버스를 갈아타요. 기차 출발: 오후 두 시. 기차 도착: 오후 두 시 삼십 분.';
const routeCard='역 → 도서관: 오른쪽으로 삼백 미터. 역 → 학교: 왼쪽으로 이백 미터.';
const secondRoute='공항 → 역: 버스로 삼십 분. 역 → 도서관: 왼쪽으로 사백 미터. 역 → 학교: 오른쪽으로 이 킬로미터.';
const secondTransfer='민수 씨: 학교 앞 버스 정류장에서 갈아타요. 지은 씨: 이 역에서 환승해요. 기차 출발: 오전 열한 시. 기차 도착: 오전 열한 시 이십오 분.';
/** Explicit classroom routes and original lesson practice; these are not live directions or schedules. */
const specs:readonly LessonSpec[]=[
 {
 slug:'transport',title:'Đi bằng phương tiện gì?',en:'Means of transport',skill:'grammar',goal:'Dùng (으)로 để nói phương tiện, tách khỏi nơi đến 에.',
 rule:'N(으)로 chỉ phương tiện trong mẫu này: 버스로, 택시로, 비행기로, 자전거로. Có phụ âm cuối khác ㄹ dùng 으로; không có phụ âm cuối hoặc có ㄹ dùng 로, vì vậy 지하철로, không viết 지하철으로. Nơi đến vẫn có thể dùng 에: 버스로 학교에 가요. 집으로 가요 dùng (으)로 chỉ hướng về nhà, sẽ luyện thêm ở bài hướng đi; không coi mọi 에 và 로 luôn đổi được cho nhau.',
 lecture:'Khi nói một chuyến đi, hãy xác định bạn dùng phương tiện gì và đến đâu. Hai thông tin có thể cùng xuất hiện nhưng có chức năng khác nhau. Phần nói phương tiện dùng một mẫu riêng; phần nói nơi đến giữ mẫu đã học. Với tàu điện ngầm, dù từ có phụ âm cuối, bạn vẫn chọn dạng ngắn được nêu trong bảng. Đừng chỉ đếm có hay không có phụ âm cuối mà bỏ qua trường hợp ấy. Tàu hỏa là từ đã học, được dùng lại trong câu có nghĩa. Khi đổi xe buýt thành taxi, cần kiểm tra từ chỉ phương tiện và giữ nguyên nơi đến nếu đề không thay nơi. Những tuyến đi trong bài là dữ kiện luyện tập, không cần đoán khoảng cách thật giữa các thành phố. Che mẫu rồi viết một câu về trường, một câu về công ty, mỗi câu giữ đúng phương tiện đã cho.',
 examples:t15Examples.transport,chat:[['지하철로 가요?','Bạn đi bằng tàu điện ngầm à?'],['아니요, 버스로 가요','Không, tôi đi bằng xe buýt.']],
 mistakes:[['지하철으로 가요','지하철로 가요','지하철 có phụ âm cuối ㄹ nên dùng 로 trong mẫu phương tiện, không thêm 으.'],['버스에 학교에 가요','버스로 학교에 가요','Khi ý cần nói phương tiện xe buýt, dùng 버스로; 학교에 là cụm nơi đến, hai cụm không cùng chức năng.']],
 choices:[...pairs('transport',[0,2]),['Chọn câu nói đến trường bằng tàu điện ngầm.',['지하철로 학교에 가요','지하철으로 학교에 가요','택시로 학교에 가요'],0,'Giữ đúng phương tiện và ngoại lệ ㄹ.'],['Trong 버스로 학교에 가요, 버스로 cho biết gì?',['Điểm đến của chuyến đi','Phương tiện của chuyến đi','Giờ xuất phát của chuyến đi'],1,'Xe buýt là phương tiện, không phải giờ hay đích.']],
 types:[[tr('Tôi đến trường bằng xe buýt. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 버스로 학교에 가요','Phương tiện dùng 로.'],[tr('Tôi đến công ty bằng tàu điện ngầm. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 지하철로 회사에 가요','Gốc ㄹ đi với 로.'],[tr('Tôi đến Hàn Quốc bằng máy bay. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 비행기로 한국에 가요','Không nhầm máy bay với tàu hỏa.'],[tr('Tôi đến công viên bằng xe đạp. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 자전거로 공원에 가요','Giữ phương tiện xe đạp.']],review:review('transport'),
 },
 {
 slug:'travel-time',title:'Từ đâu đến đâu mất bao lâu?',en:'Travel time and endpoints',skill:'grammar',goal:'Đọc điểm đầu/điểm cuối và dùng 걸리다 cho thời lượng, không nhầm với giờ đồng hồ.',
 rule:'N에서 N까지 chỉ điểm đầu và điểm cuối của chặng: 역에서 학교까지. Thời lượng + 걸려요: 십오 분 걸려요, 한 시간 걸려요. 얼마나 걸려요? hỏi mất bao lâu, khác giờ đến là mấy giờ. 출발/도착 là xuất phát/đến nơi; 시간 ở cụm 출발 시간 là giờ, nhưng 한 시간 là một giờ thời lượng. Giờ dùng số thuần Hàn, phút dùng số Hán-Hàn theo mẫu đã học.',
 lecture:'Một giờ đồng hồ và một khoảng thời gian là hai loại dữ kiện khác nhau. Nếu tàu xuất phát lúc chín giờ và đến lúc chín giờ hai mươi, thời lượng của chặng là hai mươi phút, không phải chín giờ hai mươi. Trước khi tính, hãy giữ cùng buổi sáng hoặc chiều và đọc đủ phút. Phần đầu và phần cuối của tuyến đi phải được gắn đúng địa điểm, không đổi hai nơi chỉ vì cùng có tiểu từ. Động từ mất thời gian trong bài có dạng chia được cho rõ, dùng khi mô tả thời lượng. Câu hỏi bao lâu cần câu trả lời về khoảng thời gian. Hãy thử che một mốc trong bảng, đọc mốc còn lại rồi kiểm lại cả hai trước khi trả lời. Không tự suy thời lượng thật của một tuyến ngoài dữ kiện được nêu.',
 table:{caption:'Giờ và thời lượng là hai loại thông tin',columns:['Mẫu','Mẫu câu'],rows:[['출발 시간','오전 아홉 시'],['도착 시간','오전 아홉 시 이십 분'],['걸리다','이십 분 걸려요']]},
 examples:t15Examples['travel-time'],chat:[['집에서 학교까지 얼마나 걸려요?','Từ nhà đến trường mất bao lâu?'],['십 분 걸려요','Mất mười phút.']],
 mistakes:[['오전 아홉 시 이십 분 걸려요','이십 분 걸려요','Nếu dữ kiện là xuất phát9:00, đến9:20 cùng buổi sáng, thời lượng là20 phút; không chép giờ đến thành thời lượng.'],['역까지 학교에서 가요','역에서 학교까지 가요','Khi đề cho đi từ ga đến trường, ga là điểm đầu với 에서, trường là điểm cuối với 까지.']],
 choices:[...pairs('travel-time',[0,1]),['Trong 역에서 학교까지, điểm xuất phát là đâu?',['학교','역','회사'],1,'에서 đánh dấu đầu chặng trong mẫu này.'],['Xuất phát chín giờ, đến chín giờ hai mươi cùng buổi sáng: câu trả lời thời lượng nào đúng?',['오전 아홉 시예요','아홉 시간 걸려요','이십 분 걸려요'],2,'Đọc chênh lệch, không chép giờ đến.']],
 types:[[tr('Từ ga đến trường mất mười lăm phút. Giữ hai nơi trước thời lượng, viết số Hán-Hàn cho phút.'),'역에서 학교까지 십오 분 걸려요','Giữ đúng đầu/cuối và phút.'],[tr('Từ nhà đến công ty mất một giờ. Giữ hai nơi trước thời lượng, dùng số thuần Hàn cho một giờ.'),'집에서 회사까지 한 시간 걸려요','Một giờ là thời lượng, không phải giờ đến.'],[tr('Hỏi từ nhà đến trường mất bao lâu. Hai nơi trước từ hỏi, dùng 얼마나.'),'집에서 학교까지 얼마나 걸려요','Hỏi thời lượng bằng 얼마나.','question'],[tr('Theo thẻ giờ, chuyến đi mất bao lâu? Chỉ viết thời lượng và 걸리다, dùng số Hán-Hàn.'),'이십 분 걸려요','Cùng buổi sáng, chênh20 phút.',undefined,clockCard]],review:review('travel-time'),
 },
 {
 slug:'stations',title:'Ga, trạm và lối ra',en:'Stations and exits',skill:'vocabulary',goal:'Phân biệt ga, trạm dừng, sân bay, lối ra và tuyến xe.',
 rule:'정류장 là trạm dừng xe, 공항 là sân bay, 출구 là lối ra, 노선 là tuyến. 역 và 입구 đã học, dùng lại để đọc biển. Trên biển đánh số, số Hán-Hàn + 번 + 출구: 일 번 출구. Khi nói đi theo tuyến, dùng 노선으로 vì 노선 có phụ âm cuối khác ㄹ.',
 lecture:'Tên một nơi và chức năng của một lối đi không phải cùng thông tin. Bạn có thể ở một nhà ga nhưng cần tìm đúng cửa ra, hoặc đang ở trạm xe buýt chứ chưa ở sân bay. Đọc từ chỉ loại địa điểm trước khi đọc số. Số trên biển cửa ra dùng nhóm số đã học, còn từ chỉ thứ tự đánh số nằm sau số. Không đổi lối vào thành lối ra nếu chỉ nhớ một phần chung của hai từ. Một tuyến là đường xe chạy, không phải chính chiếc xe. Khi câu nói dùng tuyến nào để đến sân bay, hãy giữ từ tuyến và tiểu từ phương thức đã học. Vẽ hai ô cho nơi hiện tại và nơi cần đến, rồi đặt lối vào hoặc lối ra đúng theo đề. Không cần đoán biển thật ở một ga ngoài ví dụ.',
 examples:t15Examples.stations,chat:[['버스 정류장은 어디에 있어요?','Trạm xe buýt ở đâu?'],['학교 앞에 있어요','Ở trước trường.']],
 mistakes:[['입구','출구','Nếu đề hỏi lối ra thì tìm 출구; 입구 là lối vào, không chọn chỉ vì hai từ có chung phần 구.'],['노선로 가요','노선으로 가요','노선 có phụ âm cuối ㄴ, không phải ㄹ, nên dùng 으로 trong mẫu đi theo tuyến.']],
 choices:[...pairs('stations',[1,2]),['Chọn cụm chỉ lối ra số hai.',['이 번 입구','이 번 출구','일 번 출구'],1,'Giữ đúng số và chức năng lối ra.'],['Muốn tìm nơi dừng xe buýt, cần tìm từ nào?',['공항','노선','정류장'],2,'정류장 là trạm dừng, không phải sân bay hay tuyến.']],
 types:[[tr('Lối ra số một ở đây. Viết đủ tiểu từ chủ ngữ; số Hán-Hàn trước từ đánh số rồi lối ra.'),'일 번 출구가 여기에 있어요','Giữ số một và lối ra.'],[tr('Trạm xe buýt ở trước trường. Dùng cả cụm trạm xe buýt làm chủ đề.'),'버스 정류장은 학교 앞에 있어요','Không đổi thành ga tàu.'],[tr('Tôi đến sân bay bằng taxi. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 택시로 공항에 가요','Giữ sân bay và taxi.'],[tr('Tôi đi theo tuyến này đến sân bay. Giữ tôi làm chủ đề, tuyến trước nơi đến.'),'저는 이 노선으로 공항에 가요','노선 dùng 으로.']],review:review('stations'),
 },
 {
 slug:'directions',title:'Phải, trái và đi thẳng',en:'Directions',skill:'vocabulary',goal:'Chọn đúng bên và dùng (으)로 cho hướng đi, giữ khác biệt rẽ với quay về.',
 rule:'오른쪽/왼쪽 là phải/trái, có patchim nên dùng 오른쪽으로/왼쪽으로. 길 có ㄹ nên dùng 길로. 똑바로/쭉 가요 nói đi thẳng trong ngữ cảnh này. 돌다→돌아요 là rẽ/quay, chưa tự là quay về nhà. (으)로 ở đây là hướng hoặc đường đi; 에 vẫn dùng cho nơi đến trong mẫu trước.',
 lecture:'Khi đọc hướng, hãy giữ nguyên điểm nhìn mà đề đã nêu. Nếu dữ kiện chỉ cho bên phải, không tự đổi sang trái vì tưởng tượng mình quay mặt theo hướng khác. Hai từ chỉ bên phải và bên trái đi với dạng nối phù hợp với chữ cuối. Từ đường có trường hợp riêng đã gặp ở tàu điện ngầm: dùng phần nối ngắn. Đi thẳng không có nghĩa là rẽ tại một góc. Một câu rẽ cũng chưa tự cho biết quay về nơi xuất phát. Hãy đọc hướng, hành động rồi mới thêm nơi đến nếu đề có yêu cầu. Những mô tả trong bài được cho bằng chữ để bạn không phải đoán hướng của một tấm bản đồ không có mốc. Viết lại một câu sang phải, sau đó đổi duy nhất từ chỉ bên và kiểm tra xem bạn còn giữ đúng hành động không.',
 examples:t15Examples.directions,chat:[['오른쪽으로 가요?','Bạn đi sang phải à?'],['아니요, 왼쪽으로 가요','Không, tôi đi sang trái.']],
 mistakes:[['오른쪽로 가요','오른쪽으로 가요','오른쪽 có phụ âm cuối ㄱ nên dùng 으로, không dùng 로 trực tiếp ở mẫu này.'],['길으로 가요','길로 가요','길 kết thúc bằng ㄹ nên dùng 로; không coi mọi gốc có phụ âm cuối đều thêm 으.']],
 choices:[...pairs('directions',[0,2]),['Chọn câu nói rẽ trái, không phải đi sang phải.',['왼쪽으로 돌아요','오른쪽으로 돌아요','왼쪽으로 가요'],0,'Giữ cả bên trái và động từ rẽ.'],['똑바로 가요 trong chỉ dẫn đang học có nghĩa nào?',['Quay về nhà','Đi thẳng','Rẽ sang phải'],1,'Đọc theo ngữ cảnh hướng đi của bài.']],
 types:[[tr('Tôi đi về bên phải. Giữ tôi làm chủ đề.'),'저는 오른쪽으로 가요','Dùng 으로 sau 오른쪽.'],[tr('Tôi rẽ trái. Giữ tôi làm chủ đề.'),'저는 왼쪽으로 돌아요','Dùng 돌다 để giữ hành động rẽ.'],[tr('Tôi đi thẳng theo đường này. Giữ tôi làm chủ đề, dùng 똑바로 sau cụm đường này.'),'저는 이 길로 똑바로 가요','길 có ㄹ nên dùng 로.'],[tr('Tôi cứ đi thẳng theo đường này. Giữ tôi làm chủ đề, dùng 쭉 sau cụm đường này.'),'저는 이 길로 쭉 가요','Giữ từ chỉ hướng đang luyện.']],review:review('directions'),
 },
 {
 slug:'polite-requests',title:'Lời yêu cầu và câu mô tả',en:'Requests versus honorific statements',skill:'grammar',goal:'Đưa lời yêu cầu (으)세요, tách khỏi mô tả người được tôn kính.',
 rule:'Gốc nguyên âm + 세요: 타세요, 가세요. Gốc phụ âm + 으세요: 앉으세요, 읽으세요; 걷다→걸으세요, 돌다→도세요, 쓰다→쓰세요 là các mẫu cần nhớ. Dạng 셔요 như 타셔요/앉으셔요 cũng đúng. Đuôi này còn xuất hiện trong mô tả kính ngữ: 선생님께서 버스를 타세요. Lời yêu cầu trang trọng 타십시오 khác câu mô tả 타십니다. Có đuôi lịch sự chưa có nghĩa lời yêu cầu luôn đủ mềm trong mọi quan hệ.',
 lecture:'Đừng chỉ nhìn phần cuối câu rồi quyết định người nói đang yêu cầu hay kể một việc. Nếu người chỉ đường bảo bạn lên xe, đó là lời yêu cầu. Nếu họ kể thầy cô lên xe, đó là mô tả một người được tôn kính. Hai câu có thể có cùng một phần kết nhưng cách đổi sang văn phong trang trọng khác nhau. Bài này cho rõ ý định trong từng câu tự viết để bạn chọn đúng. Với xuống xe, động từ đã học ở bài tuyết rơi được dùng trong ngữ cảnh mới là xuống khỏi phương tiện; không dịch thành tuyết rơi. Hãy giữ đúng nơi thực hiện hành động và nơi đến. Những lời yêu cầu trực tiếp có thể cần cách nói mềm hơn trong tình huống khác; ở đây ta luyện nhận diện dạng và ý định, không coi một đuôi câu là phù hợp với mọi người nghe.',
 table:{caption:'Mẫu yêu cầu cần nhớ',columns:['Từ điển','Dạng câu'],rows:t15RequestForms.filter(f=>['가다','앉다','읽다','쓰다','걷다','돌다'].includes(f.lemma)).map(f=>[f.lemma,f.polite])},
 examples:t15Examples['polite-requests'],chat:[['여기에서 기다리세요','Hãy đợi ở đây.'],['네, 여기에서 기다려요','Vâng, tôi đợi ở đây.']],
 mistakes:[['버스를 타십니다','버스를 타십시오','Nếu ý định là yêu cầu lên xe ở văn phong trang trọng, dùng 타십시오; 타십니다 chỉ mô tả người được tôn kính.'],['여기에 앉세요','여기에 앉으세요','앉 có phụ âm cuối nên thêm 으세요; không bỏ nguyên âm nối trong dạng đang học.']],
 choices:[...pairs('polite-requests',[0,2]),['Chọn lời yêu cầu đi bộ theo đường này, giữ dạng riêng của 걷다.',['이 길로 걸으세요','이 길로 걷으세요','이 길로 걸어요'],0,'Dùng 걸으세요 để yêu cầu.'],['Chọn lời yêu cầu dừng ở đây, không phải câu mô tả.',['여기에서 멈춰요','여기에서 멈추세요','집에 돌아가세요'],1,'Giữ hành động dừng và ý định yêu cầu.']],
 types:[[tr('Hãy lên xe buýt. Không thêm chủ ngữ.'),'버스를 타세요','Đây là lời yêu cầu, không phải mô tả.','request'],[tr('Hãy ngồi ở đây. Nơi trước hành động, không thêm chủ ngữ.'),'여기에 앉으세요','앉 có phụ âm cuối nên dùng 앉으세요 trong mẫu yêu cầu.','request'],[tr('Hãy đợi ở đây. Nơi trước hành động, dùng 에서, không thêm chủ ngữ.'),'여기에서 기다리세요','Giữ nơi thực hiện hành động.','request'],[tr('Thầy/cô lên xe buýt. Dùng chủ ngữ kính trọng và dạng kính ngữ của 타다; mô tả hành động, không yêu cầu.'),'선생님께서 버스를 타세요','Giữ ý mô tả, không đổi thành lời yêu cầu.','statement']],review:review('polite-requests'),
 },
 {
 slug:'crossings',title:'Đọc chỉ dẫn tại giao lộ',en:'Crossings and junctions',skill:'vocabulary',goal:'Đọc vị trí vạch sang đường, đèn tín hiệu và chỉ dẫn đi thẳng.',
 rule:'건너다→건너세요 là qua/băng qua theo mẫu yêu cầu. 횡단보도 là vạch sang đường; 신호등 là đèn tín hiệu; 건너편 là phía bên kia; 교차로 là giao lộ. 직진하다→직진하세요 là đi thẳng. Địa điểm thực hiện dùng 에서, không tự đổi thành hướng (으)로. Các chỉ dẫn là ví dụ ngôn ngữ, không phải tình trạng giao thông đang diễn ra.',
 lecture:'Trong một chỉ dẫn, nơi bạn thực hiện hành động khác với phía bạn đi về. Nếu đề nói đi thẳng tại giao lộ, hãy giữ địa điểm ấy với phần nối đã học cho nơi hành động. Phía bên kia đường là một quan hệ vị trí; nó không tự cho biết bạn phải rẽ trái hay phải. Đèn tín hiệu và vạch sang đường là hai thứ khác nhau trong cùng một bối cảnh. Đọc đúng từ trước khi chọn hành động, không suy thêm trạng thái đèn từ việc chỉ thấy từ đèn tín hiệu. Khi câu yêu cầu băng qua vạch sang đường, giữ đối tượng với tiểu từ tân ngữ. Khi câu chỉ tả trường ở phía bên kia, không biến nó thành lời yêu cầu. Hãy tìm phần nào là nơi, phần nào là đối tượng và phần nào là động từ, rồi mới ghép lại cả câu.',
 examples:t15Examples.crossings,chat:[['학교는 어디에 있어요?','Trường ở đâu?'],['길 건너편에 있어요','Ở phía bên kia đường.']],
 mistakes:[['신호등을 횡단보도 앞에 있어요','신호등은 횡단보도 앞에 있어요','Đề mô tả vị trí của đèn tín hiệu làm chủ đề; không dùng 을 như thể đèn là đối tượng của một hành động.'],['횡단보도에 건너세요','횡단보도를 건너세요','Với mẫu băng qua vạch sang đường, dùng 를 cho đối tượng được băng qua, không đổi thành nơi đến.']],
 choices:[...pairs('crossings',[1,2]),['Chọn lời yêu cầu đi thẳng tại giao lộ.',['교차로에서 직진하세요','교차로에서 멈추세요','횡단보도를 건너세요'],0,'Giữ nơi và hành động đi thẳng.'],['학교는 길 건너편에 있어요 cho biết gì?',['Trường ở cùng phía được chỉ','Trường ở phía bên kia đường','Người nói yêu cầu lên xe'],1,'Đây là mô tả vị trí, không phải yêu cầu.']],
 types:[[tr('Hãy qua vạch sang đường. Không thêm chủ ngữ, giữ tiểu từ đối tượng.'),'횡단보도를 건너세요','Dùng 건너세요 để yêu cầu.','request'],[tr('Hãy đi thẳng tại giao lộ. Nơi trước hành động, không thêm chủ ngữ.'),'교차로에서 직진하세요','Giữ giao lộ là nơi hành động.','request'],[tr('Trường ở phía bên kia đường. Lấy trường làm chủ đề.'),'학교는 길 건너편에 있어요','Giữ mẫu mô tả vị trí.'],[tr('Đèn tín hiệu ở trước vạch sang đường. Lấy đèn tín hiệu làm chủ đề.'),'신호등은 횡단보도 앞에 있어요','Không đổi đèn tín hiệu thành vạch sang đường.']],review:review('crossings'),
 },
 {
 slug:'transfers',title:'Đổi tuyến và đọc thông báo tàu',en:'Transfers and train notices',skill:'vocabulary',goal:'Phân biệt đổi tuyến, sân chờ, xuất phát, đến và thông báo chậm tàu.',
 rule:'환승하다→환승해요 và 갈아타다→갈아타요 đều dùng cho chuyển/đổi phương tiện theo ngữ cảnh; đề có thể yêu cầu riêng động từ đang luyện. 승강장 là sân chờ, 지연 là sự chậm trễ. 출발하다/도착하다 là động từ tương ứng xuất phát/đến nơi, khác các danh từ 출발/도착 đã học. Không suy một thông báo chậm tàu đồng nghĩa đã hủy chuyến.',
 lecture:'Một nhà ga có thể có nhiều thông tin cùng xuất hiện. Hãy đọc riêng nơi đổi tuyến, nơi chờ và giờ xuất phát. Chuyển phương tiện không phải chỉ đứng chờ ở sân chờ. Hai động từ đổi xe trong bài có thể gần nghĩa trong nhiều tình huống, nhưng câu tự viết cho biết khi cần dùng một mẫu cụ thể. Danh từ xuất phát và đến nơi có thể đứng trong nhãn bảng, còn câu đầy đủ dùng động từ thích hợp. Khi thấy thông báo chậm tàu, chỉ khẳng định có thông báo chậm nếu không có dữ kiện khác; không tự chuyển thành hủy. Bài đọc nêu thời gian rõ để bạn không cần tra lịch thật. Hãy tìm đúng người và địa điểm trước khi viết câu về đổi tuyến. Sau đó đọc hai mốc cùng buổi để tính thời lượng, kiểm tra rằng bạn chưa nhầm giờ đến với số phút đi đường.',
 examples:t15Examples.transfers,chat:[['이 역에서 환승해요?','Bạn chuyển tuyến ở ga này à?'],['네, 여기에서 갈아타요','Vâng, tôi đổi tàu ở đây.']],
 mistakes:[['기차가 도착해요','기차가 출발해요','Nếu dữ kiện nói tàu xuất phát thì dùng 출발하다; 도착하다 là đến nơi, không phải cùng một hành động.'],['정류장에 갈아타요','정류장에서 갈아타요','Khi trạm là nơi đổi xe trong mẫu này, dùng 에서; 에 chỉ nơi đến trong mẫu khác, không thay chức năng tùy ý.']],
 choices:[...pairs('transfers',[0,2]),['Chọn câu nói đổi tàu điện ngầm, dùng 갈아타다.',['지하철을 기다려요','지하철을 갈아타요','지하철이 출발해요'],1,'Giữ hành động đổi tàu.'],['Theo thông báo, tàu chậm bao nhiêu phút?',['삼십 분','이십 분','십 분'],2,'Đọc nhãn 지연; không lấy thời lượng cả tuyến hoặc phút trên giờ đến.',delayCard]],
 types:[[tr('Tàu hỏa đến nơi lúc mười giờ mười phút sáng. Lấy tàu làm chủ đề, thời gian sau chủ đề, dùng động từ đến nơi của bài.'),'기차는 오전 열 시 십 분에 도착해요','Đọc đủ giờ và phút, giữ động từ đến nơi.'],[tr('Tôi chuyển tuyến ở ga này. Giữ tôi làm chủ đề, dùng 환승하다.'),'저는 이 역에서 환승해요','Giữ ga là nơi chuyển tuyến.'],[tr('Tàu hỏa xuất phát lúc mười giờ sáng. Lấy tàu làm chủ đề, đặt thời gian sau chủ đề.'),'기차는 오전 열 시에 출발해요','출발하다 là xuất phát.'],[tr('Theo thẻ, Jieun đổi xe buýt ở đâu? Viết tên 지은 với 씨 làm chủ đề, nơi trước đối tượng và dùng 갈아타다.'),'지은 씨는 공항에서 버스를 갈아타요','Đọc đúng người và nơi.',undefined,transferCard]],review:review('transfers'),
 },
 {
 slug:'route-reading',title:'Đọc sơ đồ đường và khoảng cách',en:'Reading routes and distances',skill:'reading',goal:'Giữ đúng điểm đầu, đích, hướng, đơn vị khoảng cách và ý định yêu cầu.',
 rule:'지도 là bản đồ đã học; 약도 là sơ đồ chỉ đường. 방향 là hướng, 거리 là khoảng cách, 모퉁이 là góc, 사거리/삼거리 là ngã tư/ngã ba. N에서 N까지의 거리 là khoảng cách từ nơi này đến nơi kia. 미터/킬로미터 là mét/kilômét; một 킬로미터 bằng 천 미터. Không lấy con số phút làm khoảng cách hoặc đổi đơn vị mà giữ nguyên số.',
 lecture:'Một sơ đồ bằng chữ vẫn cần đọc theo mốc. Trước hết xác định dòng đang bắt đầu từ đâu và kết thúc ở đâu. Hướng và con số ở dòng trường không tự áp dụng cho dòng thư viện dù cả hai cùng xuất phát từ ga. Khoảng cách khác thời lượng, nên không dùng số phút ở dòng chuyến xe để trả lời câu hỏi mét. Hai đơn vị trong bài có độ lớn khác nhau: một kilômét bằng một nghìn mét. Khi đổi đơn vị, phải đổi cả con số. Ngã ba và ngã tư cũng không phải hai tên cho một hình giao lộ giống nhau. Nếu đề yêu cầu viết lời chỉ dẫn, giữ dạng yêu cầu ở cuối câu thay vì chuyển thành mô tả một người đang đi. Đọc lại điểm đầu, đích, hướng và số đo theo đúng thứ tự trước khi nộp. Mỗi tuyến trong bài chỉ là dữ kiện luyện đọc.',
 examples:t15Examples['route-reading'],chat:[['거리는 이 킬로미터예요?','Khoảng cách là hai kilômét à?'],['네, 이 킬로미터예요','Vâng, hai kilômét.']],
 mistakes:[['이 킬로미터는 이백 미터예요','이 킬로미터는 이천 미터예요','Một kilômét bằng một nghìn mét, nên hai kilômét là hai nghìn mét, không phải hai trăm.'],['역에서 학교까지의 거리','역에서 도서관까지의 거리','Nếu câu hỏi về thư viện thì giữ đúng đích 도서관, không chép dòng trường chỉ vì cùng điểm đầu là ga.']],
 choices:[...pairs('route-reading',[0,2]),['Một 킬로미터 bằng bao nhiêu 미터?',['일 미터','백 미터','천 미터'],2,'Đổi cả số và đơn vị.'],['Đổi 이 킬로미터 sang mét, chọn đúng cụm.',['이백 미터','이천 미터','이십 미터'],1,'Hai kilômét bằng hai nghìn mét.']],
 types:[[tr('Hãy đi sang phải tại ngã tư. Nơi trước hướng, không thêm chủ ngữ.'),'사거리에서 오른쪽으로 가세요','Giữ ngã tư và bên phải.','request'],[tr('Ngã ba ở trước ga. Lấy ngã ba làm chủ đề.'),'삼거리는 역 앞에 있어요','Không đổi ngã ba thành ngã tư.'],[tr('Theo sơ đồ đầu, khoảng cách từ ga đến thư viện là bao nhiêu? Giữ điểm đầu rồi đích, thêm 의 sau 까지, lấy 거리 làm chủ đề và viết số Hán-Hàn.'),'역에서 도서관까지의 거리는 삼백 미터예요','Đọc dòng thư viện, không lấy dòng trường.',undefined,routeCard],[tr('Theo sơ đồ đầu, hãy viết lời yêu cầu đi từ ga đến trường: điểm đầu rồi đích, hướng, khoảng cách, 가다. Viết số Hán-Hàn và không thêm chủ ngữ.'),'역에서 학교까지 왼쪽으로 이백 미터 가세요','Giữ đúng dòng trường và ý yêu cầu.','request',routeCard]],review:review('route-reading'),
 },
];
const assessment:readonly AssessmentSpec[]=[
 [57,'lesson-a',[tr('Tôi đến ga bằng taxi. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 택시로 역에 가요','Giữ taxi và nơi đến là ga.']],
 [57,'lesson-a',[tr('Tôi đến Busan bằng tàu hỏa. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 기차로 부산에 가요','Tàu hỏa là từ cũ được dùng lại.']],
 [57,'lesson-a',['Chọn câu nói tôi đến công ty bằng xe buýt.',['저는 버스로 회사에 가요','저는 버스에 회사에 가요','저는 지하철로 회사에 가요'],0,'Giữ phương tiện xe buýt bằng 로.']],
 [57,'lesson-a',['Chọn câu nói đến trường bằng xe đạp, không thêm chủ ngữ.',['자전거으로 학교에 가요','자전거로 학교에 가요','비행기로 학교에 가요'],1,'자전거 có gốc nguyên âm nên dùng 로.']],
 [57,'lesson-b',[tr('Từ nhà đến trường mất mười phút. Hai nơi trước thời lượng, số phút Hán-Hàn.'),'집에서 학교까지 십 분 걸려요','Giữ nơi đầu, đích và thời lượng.']],
 [57,'lesson-b',[tr('Từ ga đến công viên mất ba mươi phút. Hai nơi trước thời lượng, số phút Hán-Hàn.'),'역에서 공원까지 삼십 분 걸려요','Không đổi công viên thành trường.']],
 [57,'lesson-b',['Xuất phát9:00, đến9:15 cùng buổi sáng. Chọn thời lượng.',['오전 아홉 시예요','한 시간 걸려요','십오 분 걸려요'],2,'Chênh lệch là15 phút.']],
 [57,'review',['Ôn T14: '+tr('Xin lỗi. Ngày mai tôi không có thời gian. Viết hai câu, lấy ngày mai làm chủ đề câu sau, không thêm tôi.'),'미안해요 내일은 시간이 없어요','Giữ lời xin lỗi và mốc ngày mai.']],
 [57,'review',['Ôn T14: '+tr('Tôi viết đơn đăng ký. Giữ tôi làm chủ đề.'),'저는 신청서를 써요','Viết đơn chưa tự xác nhận đã tham gia.']],
 [57,'review',['Ôn T14: '+tr('Tôi mời bạn hôm nay. Giữ tôi làm chủ đề, thời gian sau chủ đề.'),'저는 오늘 친구를 초대해요','Giữ động từ mời.']],
 [58,'lesson-a',[tr('Lối ra số hai ở trong ga. Lấy cả cụm lối ra số hai làm chủ đề, dùng số Hán-Hàn.'),'이 번 출구는 역 안에 있어요','Giữ số hai, lối ra và bên trong ga.']],
 [58,'lesson-a',[tr('Tôi đến sân bay bằng xe buýt. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 버스로 공항에 가요','Không lấy trạm xe làm sân bay.']],
 [58,'lesson-a',['Chọn câu trạm xe buýt ở trước ga, lấy trạm làm chủ đề.',['버스 정류장은 학교 앞에 있어요','버스 정류장은 역 앞에 있어요','버스 정류장은 역 뒤에 있어요'],1,'Giữ ga và phía trước.']],
 [58,'lesson-a',['Muốn tìm lối ra, cần đọc từ nào?',['노선','입구','출구'],2,'출구 chỉ lối ra.']],
 [58,'lesson-b',[tr('Tôi rẽ phải. Giữ tôi làm chủ đề.'),'저는 오른쪽으로 돌아요','Giữ bên phải và hành động rẽ.']],
 [58,'lesson-b',[tr('Tôi đi về bên trái. Giữ tôi làm chủ đề.'),'저는 왼쪽으로 가요','Giữ bên trái và động từ đi.']],
 [58,'lesson-b',['Chọn câu đi thẳng theo đường này, dùng 똑바로, không thêm chủ ngữ.',['이 길로 똑바로 가요','이 길으로 똑바로 가요','이 길로 왼쪽으로 가요'],0,'길 dùng 로; giữ hướng thẳng.']],
 [58,'review',['Ôn ngày 57: '+tr('Tôi đến ga bằng xe buýt. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 버스로 역에 가요','Ôn phương tiện và nơi đến.']],
 [58,'review',['Ôn ngày 57: '+tr('Từ ga đến công ty mất hai mươi lăm phút. Hai nơi trước thời lượng, số phút Hán-Hàn.'),'역에서 회사까지 이십오 분 걸려요','Giữ đủ hai điểm và25 phút.']],
 [58,'review',['Ôn T14: '+tr('Xin lỗi. Thứ bảy tôi không có thời gian. Viết hai câu, lấy thứ bảy làm chủ đề câu sau, không thêm tôi.'),'미안해요 토요일은 시간이 없어요','Ôn từ chối với ngày khác.']],
 [59,'lesson-a',[tr('Hãy xuống ở ga này. Nơi trước hành động, không thêm chủ ngữ, dùng mẫu yêu cầu của bài.'),'이 역에서 내리세요','내리다 trong ngữ cảnh này là xuống tàu/xe.','request']],
 [59,'lesson-a',[tr('Hãy quay về nhà. Nơi đến trước hành động, không thêm chủ ngữ.'),'집에 돌아가세요','Giữ nghĩa quay về.','request']],
 [59,'lesson-a',['Chọn lời yêu cầu đọc sách theo mẫu đang học.',['책을 읽으세요','책을 읽세요','책을 읽어요'],0,'읽다 có phụ âm cuối nên dùng 읽으세요.']],
 [59,'lesson-a',['Chọn lời yêu cầu trang trọng lên xe buýt, không phải mô tả.',['버스를 타십니다','버스를 타십시오','버스를 타세요'],1,'타십시오 là dạng yêu cầu trang trọng; 타세요 là dạng lịch sự đang luyện.']],
 [59,'lesson-b',[tr('Hãy dừng ở trước vạch sang đường. Nơi trước hành động, không thêm chủ ngữ.'),'횡단보도 앞에서 멈추세요','Giữ vị trí trước vạch và yêu cầu dừng.','request']],
 [59,'lesson-b',[tr('Công viên ở phía bên kia đường. Lấy công viên làm chủ đề.'),'공원은 길 건너편에 있어요','Đây là mô tả vị trí.']],
 [59,'lesson-b',['Chọn câu đèn tín hiệu ở trước trường, lấy đèn làm chủ đề.',['신호등은 횡단보도 앞에 있어요','신호등은 학교 뒤에 있어요','신호등은 학교 앞에 있어요'],2,'Giữ đúng mốc trường và phía trước.']],
 [59,'review',['Ôn ngày 58: '+tr('Lối ra số một ở trong sân bay. Lấy cả cụm lối ra số một làm chủ đề, số Hán-Hàn.'),'일 번 출구는 공항 안에 있어요','Ôn số cửa và địa điểm.']],
 [59,'review',['Ôn ngày 58: '+tr('Tôi đi sang trái từ ga. Giữ tôi làm chủ đề, điểm đầu trước hướng.'),'저는 역에서 왼쪽으로 가요','Giữ điểm đầu và bên trái.']],
 [59,'review',['Ôn ngày 57: '+tr('Từ nhà đến ga mất ba mươi lăm phút. Hai nơi trước thời lượng, số Hán-Hàn.'),'집에서 역까지 삼십오 분 걸려요','Ôn thời lượng, không đổi thành giờ đến.']],
 [60,'lesson-a',[tr('Tôi chuyển tuyến ở sân bay. Giữ tôi làm chủ đề, dùng 환승하다.'),'저는 공항에서 환승해요','Giữ địa điểm chuyển tuyến.']],
 [60,'lesson-a',[tr('Tàu hỏa đến lúc hai giờ ba mươi chiều. Lấy tàu làm chủ đề, thời gian sau chủ đề.'),'기차는 오후 두 시 삼십 분에 도착해요','Giữ chiều, giờ và phút.']],
 [60,'lesson-a',['Chọn câu sân chờ ở bên trong ga, lấy sân chờ làm chủ đề.',['승강장은 역 안에 있어요','승강장은 공항 앞에 있어요','정류장은 역 안에 있어요'],0,'Giữ sân chờ và bên trong ga.']],
 [60,'lesson-a',['Theo thẻ thứ hai, chọn câu đúng về giờ tàu đến, lấy tàu làm chủ đề.',['기차는 오전 열한 시에 도착해요','기차는 오전 열한 시 이십오 분에 도착해요','기차는 오후 열한 시 이십오 분에 도착해요'],1,'Giữ cả buổi và phút.',secondTransfer]],
 [60,'lesson-b',[tr('Theo sơ đồ thứ hai, khoảng cách từ ga đến trường là bao nhiêu? Giữ điểm đầu rồi đích, 의 sau 까지, 거리 làm chủ đề và số Hán-Hàn.'),'역에서 학교까지의 거리는 이 킬로미터예요','Không lấy dòng thư viện hoặc thời lượng xe buýt.',undefined,secondRoute]],
 [60,'lesson-b',[tr('Theo sơ đồ thứ hai, viết lời yêu cầu đi từ ga đến thư viện: điểm đầu rồi đích, hướng, khoảng cách, 가다; số Hán-Hàn và không thêm chủ ngữ.'),'역에서 도서관까지 왼쪽으로 사백 미터 가세요','Giữ đúng đích và dữ kiện của dòng thư viện.','request',secondRoute]],
 [60,'lesson-b',['Theo sơ đồ thứ hai, chọn câu đầy đủ về chuyến xe từ sân bay đến ga và thời lượng.',['공항에서 역까지 택시로 삼십 분 걸려요','공항에서 역까지 버스로 이십 분 걸려요','공항에서 역까지 버스로 삼십 분 걸려요'],2,'Giữ đầu/cuối, xe buýt và30 phút.',secondRoute]],
 [60,'lesson-b',['Theo sơ đồ thứ hai, chỉ đọc hướng từ ga đến trường. Chọn lời yêu cầu, chưa cần ghi khoảng cách.',['역에서 학교까지 오른쪽으로 가세요','역에서 학교까지 왼쪽으로 가세요','역에서 도서관까지 오른쪽으로 가세요'],0,'Không lấy đích hoặc hướng của dòng khác.',secondRoute]],
 [60,'review',['Ôn ngày 57: '+tr('Tôi đến công ty bằng taxi. Giữ tôi làm chủ đề, phương tiện trước nơi đến.'),'저는 택시로 회사에 가요','Ôn taxi trong ngữ cảnh khác.']],
 [60,'review',['Ôn ngày 57: '+tr('Từ sân bay đến ga mất hai giờ. Hai nơi trước thời lượng, số giờ thuần Hàn.'),'공항에서 역까지 두 시간 걸려요','Giữ hai giờ thời lượng.']],
 [60,'review',['Ôn ngày 57: '+tr('Hỏi từ ga đến sân bay mất bao lâu. Hai nơi trước 얼마나, không thêm chủ ngữ.'),'역에서 공항까지 얼마나 걸려요','Hỏi thời lượng, không phải hỏi giờ đến.','question']],
 [60,'review',['Ôn ngày 58: '+tr('Lối vào sân bay ở đây. Lấy cả cụm lối vào sân bay làm chủ đề.'),'공항 입구는 여기에 있어요','Không đổi lối vào thành lối ra.']],
 [60,'review',['Ôn ngày 58: '+tr('Tôi rẽ trái từ ga. Giữ tôi làm chủ đề, điểm đầu trước hướng.'),'저는 역에서 왼쪽으로 돌아요','Giữ rẽ thay vì chỉ đi.']],
 [60,'review',['Ôn ngày 58: '+tr('Tôi đi thẳng theo đường này từ ga. Giữ tôi làm chủ đề, điểm đầu rồi đường này rồi 똑바로.'),'저는 역에서 이 길로 똑바로 가요','Giữ mốc xuất phát.']],
 [60,'review',['Ôn ngày 59: '+tr('Hãy đợi ở trước ga. Nơi trước hành động, không thêm chủ ngữ.'),'역 앞에서 기다리세요','Ôn yêu cầu giữ đúng vị trí.','request']],
 [60,'review',['Ôn ngày 59: '+tr('Trường ở phía bên kia giao lộ. Lấy trường làm chủ đề.'),'학교는 교차로 건너편에 있어요','Ôn vị trí với mốc khác.']],
 [60,'review',['Ôn ngày 59: '+tr('Hãy đi thẳng tại giao lộ này. Nơi trước hành động, không thêm chủ ngữ.'),'이 교차로에서 직진하세요','Giữ yêu cầu, không chuyển thành mô tả.','request']],
 [60,'review',['Ôn T14: '+tr('Mình cùng chơi tennis ngày mai nhé? Đặt ngày mai trước từ cùng nhau rồi đối tượng.'),'내일 같이 테니스를 할까요','Ôn lời rủ, không phải lời yêu cầu.','question']],
 [60,'review',['Ôn T14: '+tr('Tôi đã mời bạn hôm qua. Giữ tôi làm chủ đề, thời gian sau chủ đề.'),'저는 어제 친구를 초대했어요','Ôn quá khứ mời.']],
 [60,'review',['Ôn T14: '+tr('Tôi viết thiệp mời. Giữ tôi làm chủ đề.'),'저는 초대장을 써요','Giữ đúng loại giấy.']],
];
export const {unit,rawLessons,lessons,schedule,assessments,tests,quests,days}=buildTopikUnit({
 file:'languages/ko/src/content/topik1/u15.ts',id:'ko:unit:t15',order:15,startDay:57,title:'Đi lại và hỏi đường',en:'Transport and directions',icon:'🚏',authoredAt:'2026-12-02T00:00:00.000Z',
 schedule:[
  {day:57,mainLessons:['t15-transport','t15-travel-time'],sideQuests:[],test:{slug:'t15-day57',kind:'daily',warmUp:false,reviewVocabIds:[]}},
  {day:58,mainLessons:['t15-stations','t15-directions'],sideQuests:[],test:{slug:'t15-day58',kind:'daily',warmUp:false,reviewVocabIds:[]}},
  {day:59,mainLessons:['t15-polite-requests','t15-crossings'],sideQuests:[],test:{slug:'t15-day59',kind:'daily',warmUp:false,reviewVocabIds:[]}},
  {day:60,mainLessons:['t15-transfers','t15-route-reading'],sideQuests:[],test:{slug:'t15-day60',kind:'unit',warmUp:false,reviewVocabIds:[]}},
 ],
 goals:['Nói phương tiện, điểm đầu/cuối và thời lượng.','Đọc và viết lời yêu cầu, giữ khác mô tả kính ngữ.','Đọc ga, đổi tuyến và sơ đồ với đúng nơi, hướng và khoảng cách.'],specs,grammar:t15GrammarManifest,assessment,
 aliases:[...t15RequestForms.map(f=>[f.polite,f.alternative] as const),['같이','함께']],
});
export default {unit,lessons,quests,assessments,days,tests} satisfies UnitContent;
