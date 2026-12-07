import {hangulVocabManifest} from '../manifest/hangul.ts';
import type { UnitContent } from '../unit-content.ts';
import {t12Slugs,t12Rows,t12Examples,t12GrammarManifest} from '../manifest/topik1-t12.ts';
import {t11Rows} from '../manifest/topik1-t11.ts';
import {vocabularyPairReviews} from './vocabulary-review.ts';
import {buildTopikUnit,translate as tr} from './lesson-template.ts';
import type {LessonSpec,AssessmentSpec,ChoiceSpec} from './lesson-template.ts';

/** Explicit retrieval sets: maintain late T11 words, then recycle each prior day's twelve words twice. */
const reviewWords:readonly (readonly string[])[]=[
 ['yeyakhada','chwisohada','yaksokhada','sajincheop','gieok','gyeongheom','iyagi','gesipan','sosik','hugi','daetgeul','dosirak'],
 ['yeyakhada','chwisohada','yaksokhada','sajincheop','gieok','gyeongheom','iyagi','gesipan','sosik','hugi','daetgeul','dosirak'],
 ['gajok','bumonim','abeoji','eomeoni','adeul','ttal','hyeong','oppa','nuna','eonni','namdongsaeng','yeodongsaeng'],
 ['gajok','bumonim','abeoji','eomeoni','adeul','ttal','hyeong','oppa','nuna','eonni','namdongsaeng','yeodongsaeng'],
 ['harabeoji','halmeoni','dongsaeng','hyeongje','jamae','nammae','imo','samchon','gomo','joka','sachon','chincheok'],
 ['harabeoji','halmeoni','dongsaeng','hyeongje','jamae','nammae','imo','samchon','gomo','joka','sachon','chincheok'],
 ['bubu','nampyeon','anae','agi','ai','janyeo','daek','seongham','saengsin','yeonse','gyesida','malsseum'],
 ['bubu','nampyeon','anae','agi','ai','janyeo','daek','seongham','saengsin','yeonse','gyesida','malsseum'],
];
const reviewKeys:readonly (readonly [number,number])[]=[[0,1],[2,0],[1,2],[0,1],[2,0],[1,2],[0,1],[2,0]];
const review=(slug:typeof t12Slugs[number])=>{const i=t12Slugs.indexOf(slug);return vocabularyPairReviews([...hangulVocabManifest,...t11Rows,...t12Rows],reviewWords[i]!,reviewKeys[i]!);};
/** Each pair task retrieves all six taught words through genuinely competing options. */
const pairChoices=(slug:typeof t12Slugs[number],keys:readonly [number,number]):readonly ChoiceSpec[]=>{
 const ids=slug==='family'?['gajok','bumonim','abeoji','eomeoni','adeul','ttal']:slug==='siblings'?['hyeong','oppa','nuna','eonni','namdongsaeng','yeodongsaeng']:slug==='subject-focus'?['bubu','nampyeon','anae','agi','ai','janyeo']:undefined;
 const rows=ids?ids.map(id=>[...hangulVocabManifest,...t12Rows].find(row=>row.id===`ko:vocab:${id}`)!):t12Rows.filter(row=>row.lessonSlug===`t12-${slug}`);
 const options=[rows.slice(0,2),rows.slice(2,4),rows.slice(4,6)].map(pair=>pair.map(r=>r.hangul).join(' / ')) as [string,string,string];
 return keys.map(key=>[`Chọn cặp từ có nghĩa “${rows.slice(key*2,key*2+2).map(r=>r.gloss.vi).join(' / ')}”, theo đúng thứ tự.`,options,key,'Đối chiếu cả hai nghĩa và giữ đúng thứ tự của cặp từ.'] as const);
};
const familyCard='민수 씨는 서울에 살아요. 가족은 매년 팔월에 모여요. 지은 씨는 부산에 살아요. 언니는 올해 결혼해요. 가족이 모두 모여요.';
const familyNote='수진 씨는 부산에 살아요. 남동생은 서울에 살아요. 가족은 매년 구월에 모여요. 오빠는 작년에 결혼했어요.';
/** Explicit lesson practice; the template supplies structure, not the teaching sequence.
 * 은/는 vs 이/가: NIKL 교원용 지침서, book_seq275,
 * c_file_name=dd56408d-ba84-49d8-8343-8a9b33bf79c1_0.pdf, PDF p148.
 * 합니다체 and ㄹ deletion: NIKL 초급 한국어 쓰기 교원용 지침서,
 * book_seq295/c_file_name=fbe8dc8b-5b54-46d0-96cb-229db3f23b4f_0.pdf, PDF pp38-39.
 * Do not turn information structure into a universal first/second-mention rule.
 */
const specs:readonly LessonSpec[]=[
 {
 slug:'family',title:'Giới thiệu gia đình',en:'My family',skill:'vocabulary',goal:'Giới thiệu bố mẹ, con trai và con gái bằng mẫu câu đã học.',
 rule:'우리 가족 và 우리 부모님 là những cách nói tự nhiên về gia đình, bố mẹ mình. 우리 trong các cụm này không buộc người nói phải có anh chị em. 아버지/어머니 là bố/mẹ; 아들/딸 là con trai/con gái, không phải anh/em trai hay chị/em gái. Dùng 은/는 để giới thiệu người đang nói đến, 이/가 với mẫu có con: 아들이 있어요.',
 lecture:'Gia đình là chủ đề gần gũi nhưng không phải ai cũng có cấu trúc gia đình giống nhau. Bạn có thể dùng thông tin tưởng tượng, không cần cung cấp thông tin riêng để làm bài. Trước hết phân biệt người làm bố mẹ với người con, rồi chọn từ theo quan hệ, không chọn theo tuổi nhìn trên ảnh. Tiếng Hàn thường dùng từ chúng ta trong các cụm nói về gia đình và bố mẹ của mình. Đây là thói quen diễn đạt, không có nghĩa rằng bố mẹ phải thuộc về nhiều người nói cùng lúc. Với câu giới thiệu nghề nghiệp, giữ người làm chủ đề trước rồi đặt nghề ở cuối. Với câu nói có con, chủ đề người nói và chủ ngữ người con có chức năng khác nhau. Hãy nghe từng câu, chỉ vào đúng người trong một sơ đồ tưởng tượng, rồi che chữ để nói lại. Đổi con trai thành con gái và tự kiểm tra xem tiểu từ sau danh từ có thay đổi không. Khi tự viết, chưa cần thêm kính ngữ mới; phần sau sẽ giải thích cách tôn kính người được nhắc đến.',
 examples:t12Examples.family,chat:[['가족 사진이에요?','Đây là ảnh gia đình à?'],['네, 우리 부모님 사진이에요','Vâng, đây là ảnh bố mẹ tôi.']],
 mistakes:[['저는 아들가 있어요','저는 아들이 있어요','아들 có phụ âm cuối ㄹ nên dùng 이 trong mẫu có con.'],['저는 딸이에요','저는 딸이 있어요','Câu đầu là tôi là con gái; câu sau mới là tôi có con gái. Chọn theo ý định nói.']],
 choices:[...pairChoices('family',[0,2]),['Chọn câu nói “tôi có con trai”.',['저는 아들이에요','저는 아들이 있어요','저는 아버지예요'],1,'있어요 nói có; 이에요 nói là.'],['Nói 우리 부모님 khi giới thiệu bố mẹ mình có bắt buộc người nói có anh chị em không?',['Có, phải có anh trai','Có, phải có chị gái','Không, đây là cách nói quen dùng'],2,'Không suy số anh chị em từ cụm 우리 부모님.']],
 types:[[tr('Đây là ảnh bố mẹ chúng tôi. Dùng từ chúng tôi đứng đầu, không thêm chủ đề.'),'우리 부모님 사진이에요','우리 đứng trước cụm bố mẹ.'],[tr('Bố là nhân viên công ty. Lấy bố làm chủ đề.'),'아버지는 회사원이에요','Dùng từ bố, không dùng từ con trai.'],[tr('Mẹ là y tá. Lấy mẹ làm chủ đề.'),'어머니는 간호사예요','Danh từ không có patchim dùng 예요.'],[tr('Tôi có con gái. Giữ tôi làm chủ đề.'),'저는 딸이 있어요','Phân biệt có con gái với là con gái.']],review:review('family'),
 },
 {
 slug:'siblings',title:'Anh chị: ai đang nói?',en:'Older and younger siblings',skill:'vocabulary',goal:'Chọn 형/오빠/누나/언니 theo giới tính của người nói và tuổi tương đối.',
 rule:'Trong quan hệ anh chị em đang học: người nói nam dùng 형 cho anh trai, 누나 cho chị gái; người nói nữ dùng 오빠 cho anh trai, 언니 cho chị gái. 남동생/여동생 là em trai/em gái, dùng được khi người nói là nam hoặc nữ. Đây là quy tắc theo người gọi, không theo giới tính người đang nghe.',
 lecture:'Cùng một người anh có thể được em trai gọi theo một cách và em gái gọi theo cách khác. Vì vậy bản dịch anh trai chưa đủ dữ kiện để chọn từ tiếng Hàn. Mỗi câu hỏi cần cho biết người đang nói là nam hay nữ, người được nhắc đến là anh hay chị, và lớn tuổi hơn hay nhỏ tuổi hơn trong quan hệ anh chị em. Hãy kiểm tra ba dữ kiện này trước khi chọn. Với em trai và em gái, người nói không cần đổi từ theo giới tính của bản thân. Một người bạn nghe bạn kể không làm thay đổi từ gọi anh chị của bạn. Các từ này còn có cách dùng xã hội ngoài gia đình, nhưng bài hiện tại chỉ xét quan hệ anh chị em để tránh suy đoán từ bối cảnh chưa học. Hãy vẽ hai hàng cho hai người nói, đọc mỗi hàng rồi đổi vai. Khi tự viết câu có anh hoặc chị, kiểm tra patchim trước khi chọn tiểu từ chủ ngữ. Với nữ nói về chị gái, từ chị gái kết thúc bằng nguyên âm nên dùng tiểu từ phù hợp với nguyên âm.',
 table:{caption:'Quan hệ anh chị em: xét người đang nói',columns:['Người nói','Anh trai','Chị gái','Em trai / em gái'],rows:[['남자','형','누나','남동생 / 여동생'],['여자','오빠','언니','남동생 / 여동생']]},
 examples:t12Examples.siblings,chat:[['지은 씨는 오빠가 있어요?','Jieun có anh trai không?'],['네, 오빠하고 언니가 있어요','Có, tôi có anh trai và chị gái.']],
 mistakes:[['형','오빠','Nếu người nói là nữ đang nói về anh trai của mình, dùng 오빠; 형 dùng cho người nói nam trong quan hệ này.'],['누나','언니','Nếu người nói là nữ đang nói về chị gái của mình, dùng 언니. Không đổi theo người nghe.']],
 choices:[...pairChoices('siblings',[1,0]),['Người nói là nam. Chọn cặp từ dùng cho anh trai và chị gái của mình.',['오빠 / 언니','형 / 누나','남동생 / 여동생'],1,'Xét người đang gọi anh chị.'],['Người nói là nữ. Chọn câu nói mình có chị gái.',['저는 누나가 있어요','저는 형이 있어요','저는 언니가 있어요'],2,'Người nói nữ dùng 언니 cho chị gái.']],
 types:[[tr('Tôi là nữ. Tôi có anh trai. Chỉ viết câu thứ hai, giữ tôi làm chủ đề.'),'저는 오빠가 있어요','오빠 theo giới tính người nói.'],[tr('Tôi là nam. Tôi có chị gái. Chỉ viết câu thứ hai, giữ tôi làm chủ đề.'),'저는 누나가 있어요','Người nói nam dùng 누나.'],[tr('Tôi có em trai và em gái. Giữ tôi làm chủ đề, dùng 하고 và đúng thứ tự.'),'저는 남동생하고 여동생이 있어요','Tên gọi em không đổi theo giới tính người nói.'],[tr('Tôi là nữ. Chị gái là bác sĩ. Chỉ viết câu thứ hai, lấy chị gái làm chủ đề.'),'언니는 의사예요','Chọn 언니 trước khi ghép câu nghề nghiệp.']],review:review('siblings'),
 },
 {
 slug:'generations',title:'Ông bà và anh chị em',en:'Generations and sibling groups',skill:'vocabulary',goal:'Phân biệt ông bà, em và các nhóm 형제/자매/남매 theo tình huống.',
 rule:'할아버지/할머니 là ông/bà; 동생 là em, chưa nêu nam hay nữ. Trong bài này, 형제 dùng cho anh em trai, 자매 cho chị em gái, 남매 cho anh chị em gồm nam và nữ. 형제 có thể mang nghĩa rộng hơn ở ngữ cảnh khác; không kết luận chỉ từ một từ nếu câu chưa đủ thông tin.',
 lecture:'Tên nhóm người cho biết quan hệ giữa các thành viên, không phải một chức danh riêng. Khi gặp một nhóm anh chị em, hãy xác định nhóm gồm nam, nữ hay có cả hai rồi mới chọn từ trong phạm vi bài học. Từ chỉ em nói rằng người đó nhỏ tuổi hơn người nói trong quan hệ anh chị em, nhưng chưa nêu giới tính. Bạn không được tự đoán là em trai nếu câu chỉ cho từ em. Hãy đọc câu về từng người, vẽ đường nối giữa những người có quan hệ, rồi thử nói nhóm đó thuộc loại nào. Bài hiện tại dùng nghĩa hẹp của từ anh em trai để luyện phân loại rõ ràng. Khi đọc văn bản khác, vẫn cần ngữ cảnh vì từ này còn được dùng cho anh chị em nói chung. Sau khi làm bài, đổi nhóm từ nam và nữ sang hai người nữ để kiểm tra bạn đã đổi đúng tên nhóm.',
 examples:t12Examples.generations,chat:[['동생이 있어요?','Bạn có em không?'],['네, 남동생이 있어요','Có, tôi có em trai.']],
 mistakes:[['남매','자매','Nếu nhóm gồm hai chị em gái thì dùng 자매 trong nghĩa đang luyện; 남매 chỉ nhóm có cả nam và nữ.'],['남동생','동생','Khi đề chỉ nói em và không cho giới tính, dùng 동생; không tự thêm nam.']],
 choices:[...pairChoices('generations',[2,1]),['Minsu là nam, Jieun là em gái của Minsu. Chọn tên nhóm của hai người.',['형제','자매','남매'],2,'Nhóm có một nam và một nữ.'],['Từ 동생 tự nó cho biết điều gì?',['Là em, chưa xác định giới tính','Chắc chắn là em trai','Chắc chắn là em gái'],0,'Giới tính cần ngữ cảnh hoặc từ cụ thể.']],
 types:[[tr('Đây là ảnh ông và bà. Dùng từ nối danh từ hai âm tiết và đúng thứ tự, không thêm chủ đề.'),'할아버지하고 할머니 사진이에요','Giữ đúng hai thế hệ được nhắc đến.'],[tr('Tôi có em. Không cho biết giới tính. Giữ tôi làm chủ đề.'),'저는 동생이 있어요','Không tự thêm nam hoặc nữ.'],[tr('Jieun và chị gái là chị em gái. Dùng tên 지은, nối 하고, lấy cả nhóm làm chủ đề.'),'지은하고 언니는 자매예요','Nhóm hai nữ dùng 자매 trong phạm vi bài.'],[tr('Minsu và chị gái là chị em gồm nam và nữ. Dùng tên 민수, nối 하고, lấy cả nhóm làm chủ đề.'),'민수하고 누나는 남매예요','Người nam gọi chị là 누나; cả nhóm là 남매.']],review:review('generations'),
 },
 {
 slug:'topic-contrast',title:'Đối chiếu hai người bằng 은/는',en:'Contrasting topics',skill:'grammar',goal:'Giữ hai chủ đề bằng 은/는 khi đối chiếu thông tin về người thân.',
 rule:'은/는 có thể đánh dấu chủ đề và tạo sự đối chiếu: 이모는 선생님이에요. 고모는 의사예요. Chọn 은 sau phụ âm cuối, 는 sau nguyên âm. Không có quy tắc mọi câu đầu tiên đều dùng 이/가 hay mọi câu thứ hai đều dùng 은/는. Bài này nêu rõ hai chủ đề cần đối chiếu để luyện có mục tiêu.',
 lecture:'Bạn đã biết tiểu từ chủ đề khi giới thiệu bản thân. Bây giờ hãy dùng cùng tiểu từ ấy để đặt hai người cạnh nhau và nói thông tin khác nhau về họ. Không cần hiểu đối chiếu là trái ngược hay mâu thuẫn; hai thông tin chỉ cần được đặt cạnh nhau. Tên gọi dì và cô cho biết phía gia đình của mẹ hoặc bố. Từ chỉ chú, cậu hoặc bác trai trong bài có nhiều cách dùng, nên chỉ một từ chưa đủ để suy chính xác mọi quan hệ bên nội và bên ngoại. Từ cháu ở đây là con của anh chị em, không phải cháu của ông bà. Khi dịch, hãy giữ đúng loại quan hệ mà thẻ từ đã ghi. Luyện một cặp câu trước, rồi đổi nghề nghiệp và người thân. Không đổi tiểu từ chủ đề chỉ vì bạn đã gặp người đó ở câu trước.',
 examples:t12Examples['topic-contrast'],chat:[['이모는 선생님이에요?','Dì là giáo viên à?'],['네, 고모는 의사예요','Vâng, còn cô là bác sĩ.']],
 mistakes:[['삼촌는 회사원이에요','삼촌은 회사원이에요','삼촌 có patchim ㄴ nên dùng 은 khi lấy người chú làm chủ đề đối chiếu, không dùng 는.'],['이모이 선생님이에요','이모는 선생님이에요','Đề đang luyện chủ đề đối chiếu; 이모 kết thúc bằng nguyên âm nên chọn 는.']],
 choices:[...pairChoices('topic-contrast',[0,2]),['Đối chiếu dì và cô: chọn cặp dùng đúng tiểu từ chủ đề.',['이모는 선생님이에요. 고모는 의사예요','이모은 선생님이에요. 고모은 의사예요','이모가 선생님이에요. 고모가 의사예요'],0,'Đề yêu cầu hai chủ đề, không chỉ giới thiệu chủ ngữ.'],['삼촌 đứng trước tiểu từ chủ đề nào?',['는','가','은'],2,'Chữ cuối 촌 có phụ âm cuối ㄴ.']],
 types:[[tr('Dì là y tá. Lấy dì làm chủ đề đối chiếu.'),'이모는 간호사예요','이모 kết thúc bằng nguyên âm.'],[tr('Chú là cảnh sát. Dùng 삼촌 và lấy chú làm chủ đề đối chiếu.'),'삼촌은 경찰이에요','삼촌 có patchim nên dùng 은.'],[tr('Cháu là sinh viên đại học. Dùng nghĩa con của anh chị em, lấy cháu làm chủ đề.'),'조카는 대학생이에요','Dùng 조카, không suy sang quan hệ ông bà.'],[tr('Tôi gặp anh chị em họ. Chị gái của tôi gặp họ hàng. Người nói là nữ; viết cả hai câu, lấy tôi và chị làm hai chủ đề đối chiếu.'),'저는 사촌을 만나요 언니는 친척을 만나요','Giữ hai chủ đề và hai đối tượng khác nhau.']],review:review('topic-contrast'),
 },
 {
 slug:'subject-focus',title:'Ai là người làm? 이/가',en:'Answering who',skill:'grammar',goal:'Trả lời 누가 bằng đúng người làm hành động và tiểu từ 이/가.',
 rule:'누가 là dạng dùng để hỏi ai làm chủ ngữ, không viết 누구가. Khi trả lời câu hỏi ai, N이/가 thường đánh dấu thông tin được xác định: 누가 와요? 남편이 와요. Có patchim dùng 이, không có patchim dùng 가. 은/는 vẫn có cách dùng riêng theo ngữ cảnh; bài này yêu cầu rõ mẫu chủ ngữ để luyện phân biệt.',
 lecture:'Đọc câu hỏi trước khi quyết định câu trả lời đang bổ sung thông tin gì. Nếu người nghe đã biết hành động đến nhưng chưa biết ai đến, tên người làm là phần thông tin cần xác định. Dùng tiểu từ chủ ngữ sau người đó theo mẫu đang học. Không nên đổi máy móc tất cả tiểu từ chủ đề thành tiểu từ chủ ngữ, vì hai loại có công việc khác nhau trong cuộc hội thoại. Một câu có thể đúng ngữ pháp nhưng không đáp ứng mẫu mà bài đang yêu cầu. Bài này cho biết rõ khi nào bạn cần trả lời theo mẫu chủ ngữ, để không đánh đố các cách diễn đạt tự nhiên khác. Từ hỏi ai ở vị trí chủ ngữ có dạng rút gọn riêng cần nhớ. Khi nói về vợ, chồng hoặc trẻ nhỏ, kiểm tra chữ cuối của danh từ trước khi chọn tiểu từ. Đừng suy ra chồng hay vợ chỉ từ hành động; hãy đọc dữ kiện đã cho. Cuối cùng, so sánh một câu giới thiệu về vợ với một câu trả lời ai đang đọc, rồi giải thích vì sao trọng tâm thông tin khác nhau.',
 examples:t12Examples['subject-focus'],chat:[['누가 와요?','Ai đến?'],['남편이 와요','Chồng đến.']],
 mistakes:[['누구가 와요?','누가 와요?','누구 kết hợp với 가 thành 누가 trong câu hỏi chủ ngữ này.'],['아내이 읽어요','아내가 읽어요','아내 kết thúc bằng nguyên âm nên dùng 가 khi đánh dấu người vợ làm chủ ngữ của hành động đọc.']],
 choices:[...pairChoices('subject-focus',[1,2]),['Ai đang ngủ? Dữ kiện là em bé. Chọn câu trả lời theo mẫu chủ ngữ 이/가.',['아기는 자요','아기가 자요','아기를 자요'],1,'Đề yêu cầu người làm là chủ ngữ, không phải tân ngữ hay chủ đề.'],['Chọn cách hỏi đúng ai đang đọc sách.',['누구가 책을 읽어요','누구를 책을 읽어요','누가 책을 읽어요'],2,'누가 là dạng hỏi chủ ngữ.']],
 types:[[tr('Ai đến? Chồng đến. Chỉ trả lời câu thứ hai theo mẫu chủ ngữ dùng tiểu từ phù hợp, không thêm tôi.'),'남편이 와요','Người đến là thông tin cần xác định.'],[tr('Ai đọc sách? Vợ đọc sách. Chỉ viết câu trả lời với chủ ngữ 이/가 và tân ngữ đầy đủ.'),'아내가 책을 읽어요','아내 kết thúc bằng nguyên âm.'],[tr('Ai đi học? Đứa trẻ đi học. Chỉ viết câu trả lời với chủ ngữ 이/가 và nơi đến.'),'아이가 학교에 가요','Nơi đến dùng 에.'],[tr('Hai vợ chồng có con cái. Lấy hai vợ chồng làm chủ đề, dùng từ con cái đã học.'),'부부는 자녀가 있어요','부부 là chủ đề; 자녀 là chủ ngữ trong mẫu có.']],review:review('subject-focus'),
 },
 {
 slug:'honorific-place',title:'Ở đâu: người và đồ vật',en:'Honorific people and places',skill:'grammar',goal:'Nhận diện 께서/계세요 và chọn 있어요 cho đồ vật.',
 rule:'께서 là tiểu từ chủ ngữ kính trọng người được nhắc đến; 계시다→계세요 là có mặt/ở đâu của người được tôn kính. Có thể gặp 계셔요 với cùng nghĩa. 댁/성함/생신/연세 là các từ kính ngữ tương ứng nhà/tên/sinh nhật/tuổi. Không dùng 계세요 để tôn kính một cuốn sách, món ăn hay đồ vật. Có thể dùng 이/가 với chủ thể được tôn kính; 께서 không phải bắt buộc trong mọi câu.',
 lecture:'Lịch sự với người nghe và tôn kính người đang được nói đến là hai lựa chọn khác nhau. Một câu kết thúc lịch sự vẫn có thể nói về chính bạn, về một đồ vật hoặc về ông bà. Khi nói ông bà có mặt ở đâu, bạn có thể dùng tiểu từ chủ ngữ kính trọng và động từ riêng cho người được tôn kính. Một cuốn sách dù là sách của thầy cô vẫn là đồ vật, nên không tự chuyển động từ có sang động từ kính người. Bài này học vài cặp từ chỉ nhà, tên, ngày sinh và tuổi để bạn nhận diện trong tình huống hỏi thăm. Khi ghi tên và tuổi của bà vào giấy, người viết vẫn là bạn; không cần tôn kính hành động viết của chính mình. Hãy xác định ai được tôn kính trước, sau đó chọn đúng từ và động từ ở cuối. Các câu luyện có thể yêu cầu riêng tiểu từ kính trọng; ngoài yêu cầu ấy, cách dùng tiểu từ thông thường với người lớn tuổi vẫn có thể đúng.',
 examples:t12Examples['honorific-place'],chat:[['할머니께서 어디에 계세요?','Bà đang ở đâu ạ?'],['할머니께서 댁에 계세요','Bà đang ở nhà ạ.']],
 mistakes:[['책이 계세요','책이 있어요','Sách là đồ vật; không dùng động từ tôn kính người để nói sách có mặt.'],['저는 댁에 계세요','저는 집에 있어요','Không dùng 댁/계세요 để tự tôn kính mình trong câu thông thường.']],
 choices:[...pairChoices('honorific-place',[0,1]),['Chọn câu nói bà đang ở nhà, dùng tiểu từ chủ ngữ và động từ kính trọng.',['할머니께서 댁에 계세요','할머니를 댁에 계세요','할머니께서 댁에 없어요'],0,'께서 đánh dấu chủ thể, 계세요 diễn tả hiện diện của người được tôn kính.'],['Chọn câu nói sách ở trên bàn, không tôn kính đồ vật.',['책이 책상 위에 계세요','책이 책상 위에 있어요','책께서 책상 위에 계세요'],1,'Đồ vật dùng 있어요.']],
 types:[[tr('Bà đang ở nhà. Dùng tiểu từ chủ ngữ kính trọng, từ nhà kính ngữ và động từ kính ngữ.'),'할머니께서 댁에 계세요','Ba thành phần kính ngữ phải chỉ đúng người.'],[tr('Hôm nay là sinh nhật ông. Lấy hôm nay làm chủ đề, dùng 의 và từ sinh nhật kính ngữ.'),'오늘은 할아버지의 생신이에요','Ngày sinh của ông dùng 생신 trong mẫu đang học.'],[tr('Tôi viết tên và tuổi của bà. Giữ tôi làm chủ đề, dùng 의, từ kính ngữ cho tên/tuổi, nối 과 đúng thứ tự.'),'저는 할머니의 성함과 연세를 써요','Người viết là tôi; không tự tôn kính hành động viết.'],[tr('Tôi ghi lời thầy/cô vào vở. Giữ tôi làm chủ đề, nơi ghi trước đối tượng, dùng 의 và từ lời nói kính ngữ.'),'저는 공책에 선생님의 말씀을 써요','말씀 là đối tượng được ghi, không phải động từ của tôi.']],review:review('honorific-place'),
 },
 {
 slug:'honorific-actions',title:'Ăn, ngủ và nói với kính ngữ',en:'Honorific actions',skill:'grammar',goal:'Nhận diện 드세요/주무세요/말씀하세요 và không tự tôn kính người nói.',
 rule:'드시다→드세요 chỉ ăn/uống, 주무시다→주무세요 chỉ ngủ, 말씀하다→말씀하세요 chỉ nói với chủ thể được tôn kính. Các dạng 드셔요/주무셔요/말씀하셔요 cũng dùng được. 진지 là từ kính ngữ chỉ cơm/bữa ăn. 식사하다→식사해요 là dùng bữa, bản thân từ này không bắt buộc chủ thể phải là ông bà. Trong bài này các câu mô tả hành động đang diễn ra, không tự hiểu mọi đuôi 세요 là mệnh lệnh.',
 lecture:'Khi nghe cùng một đuôi lịch sự, bạn còn cần ngữ cảnh để biết đó là lời mời, yêu cầu hay lời mô tả. Các câu trong bài này mô tả ông bà ăn, ngủ hoặc thầy cô nói. Ta nhận diện người được tôn kính và chọn động từ thích hợp. Từ kính ngữ của ăn còn dùng với uống, nên không hiểu nó chỉ đi được với cơm. Với chính người nói, dùng động từ ăn hoặc dùng bữa đã học, thay vì dùng cách tôn kính mình như tôn kính bà. Từ nói có thể có công dụng kính trọng hoặc khiêm nhường tùy cấu trúc; bài này chỉ luyện mẫu có thầy cô làm chủ thể và hình thức tôn kính được cho rõ. Không suy rằng từ đó luôn nâng người nói lên. Hãy đọc hai câu đặt bà và bản thân cạnh nhau, chỉ ra chủ thể của mỗi động từ rồi mới viết. Mốc dạo này nói về khoảng thời gian gần hiện tại, không tự biến câu thành quá khứ. Khi chuyển từ lời mô tả sang lời mời trong tình huống khác, cần đọc ngữ cảnh mới; bài nhận diện hiện tại chưa yêu cầu bạn tạo mọi lời mời.',
 examples:t12Examples['honorific-actions'],chat:[['할아버지께서 뭐를 드세요?','Ông đang dùng gì ạ?'],['할아버지께서 진지를 드세요','Ông đang dùng bữa ạ.']],
 mistakes:[['저는 진지를 드세요','저는 밥을 먹어요','Trong lời kể thông thường về mình, không dùng cách tôn kính ông bà để tự nâng mình.'],['할머니께서 주무시세요','할머니께서 주무세요','주무시다 đã có nghĩa tôn kính; không thêm một 시 nữa trong dạng đang học.']],
 choices:[...pairChoices('honorific-actions',[2,0]),['Chọn câu mô tả ông đang ngủ với động từ kính ngữ.',['할아버지께서 드세요','할아버지께서 주무세요','할아버지께서 말씀하세요'],1,'Ngủ kính ngữ là 주무시다, dạng câu 주무세요.'],['Chọn câu người nói kể mình dùng bữa dạo này, không tự tôn kính.',['요즘 저는 진지를 드세요','요즘 저는 주무세요','요즘 저는 집에서 식사해요'],2,'식사해요 có thể dùng với chính người nói.']],
 types:[[tr('Bà đang dùng bữa. Dùng tiểu từ chủ ngữ kính trọng, từ cơm kính ngữ và động từ ăn kính ngữ.'),'할머니께서 진지를 드세요','Đây là lời mô tả bà dùng bữa.'],[tr('Ông đang ngủ. Dùng tiểu từ chủ ngữ và động từ kính trọng.'),'할아버지께서 주무세요','Dùng dạng 주무세요, không thêm 시.'],[tr('Thầy/cô đang nói. Dùng tiểu từ chủ ngữ kính trọng và dạng 말씀하세요.'),'선생님께서 말씀하세요','Tôn kính thầy cô là người nói trong câu.'],[tr('Dạo này tôi dùng bữa ở nhà. Đặt dạo này trước chủ đề tôi, dùng 식사하다.'),'요즘 저는 집에서 식사해요','Không tự chuyển thành 드세요.']],review:review('honorific-actions'),
 },
 {
 slug:'family-introduction',title:'Đọc giới thiệu gia đình và 합니다체',en:'Family introductions and formal style',skill:'reading',goal:'Đọc quan hệ, nơi sống và lịch tụ họp; nhận diện 합니다체 mà không nhầm với kính ngữ chủ thể.',
 rule:'합니다체 là văn phong trang trọng với người nghe: 소개합니다, 모입니다, 삽니다; câu kể 갑니다, câu hỏi 갑니까. Với gốc không patchim dùng ㅂ니다/ㅂ니까, gốc có patchim dùng 습니다/습니까; gốc ㄹ như 살다 bỏ ㄹ trước ㅂ: 삽니다. Khác với kính ngữ chủ thể: tôi nói 삽니다 vẫn không phải tự tôn kính mình. Bài này nhận diện văn phong qua câu chọn; bài tự viết tiếp tục yêu cầu kết thúc bằng 요.',
 lecture:'Một lời giới thiệu gia đình có thể dùng văn phong lịch sự quen thuộc hoặc văn phong trang trọng. Hai cách đều có thể nói với người nghe một cách lịch sự, còn sự tôn kính người được kể đến là một lựa chọn khác. Vì thế không dùng phần kết trang trọng để suy người làm hành động nhất định là ông bà. Động từ sống có gốc kết thúc bằng phụ âm đặc biệt, nên cần nhớ dạng mẫu đã cho thay vì gắn nguyên một đuôi vào dạng từ điển. Khi đọc thẻ gia đình, tìm người sống ở đâu, mốc tụ họp và người kết hôn trước khi trả lời. Mỗi năm không đồng nghĩa mọi ngày; tất cả không đồng nghĩa chỉ một người; lẫn nhau cần có quan hệ giữa các bên. Một người được nhắc bằng tên ở câu đầu có thể có chị gái được nói tiếp ở câu sau. Khi đề yêu cầu trả lời đủ người, hãy viết rõ quan hệ của chị ấy để câu trả lời đứng riêng vẫn hiểu được. ',
 examples:t12Examples['family-introduction'],chat:[['가족은 어디에 살아요?','Gia đình bạn sống ở đâu?'],['우리 가족은 서울에 살아요','Gia đình tôi sống ở Seoul.']],
 mistakes:[['살습니다','삽니다','Gốc 살 bỏ ㄹ trước ㅂ của dạng trang trọng; không gắn 습니다 nguyên vào 살.'],['갑니다?','갑니까?','Khi đề yêu cầu đúng mẫu câu hỏi 합니다체 đang luyện, dùng 갑니까. Ngữ điệu hỏi với câu trần thuật là việc khác.']],
 choices:[...pairChoices('family-introduction',[0,1]),['함께, 모두, 서로, 매년 lần lượt có nghĩa gì?',['cùng nhau, tất cả, lẫn nhau, mỗi năm','tất cả, cùng nhau, mỗi năm, lẫn nhau','mỗi năm, lẫn nhau, cùng nhau, tất cả'],0,'Giữ đủ bốn nghĩa và đúng thứ tự.'],['Chọn câu hỏi theo văn phong trang trọng đang học.',['어디에 갑니다','어디에 갑니까','어디에 가요'],1,'갑니까 là câu hỏi trang trọng; 가요 là dạng lịch sự quen thuộc.']],
 types:[[tr('Tôi giới thiệu gia đình. Giữ tôi làm chủ đề.'),'저는 가족을 소개해요','Tự viết dùng dạng kết thúc bằng 요.'],[tr('Gia đình tôi sống cùng nhau ở Seoul. Dùng 우리 가족 làm chủ đề, nơi sống trước cùng nhau.'),'우리 가족은 서울에 함께 살아요','Giữ nơi sống, cùng nhau và động từ sống.'],[tr('Chúng tôi tụ họp cùng nhau mỗi năm, rồi trò chuyện với nhau. Viết hai câu: câu đầu lấy chúng tôi làm chủ đề và đặt mỗi năm trước cùng nhau; câu sau không nhắc lại chủ đề, dùng từ lẫn nhau và cụm 이야기를 해요.'),'우리는 매년 함께 모여요 서로 이야기를 해요','Câu sau nói hành động qua lại; không bỏ 서로.'],[tr('Theo thẻ, ai kết hôn năm nay? Viết đầy đủ tên 지은 với 씨, quan hệ chị gái, chủ đề và mốc năm nay.'),'지은 씨의 언니는 올해 결혼해요','Liên kết chị gái ở câu sau với Jieun ở câu trước.',undefined,familyCard]],review:review('family-introduction'),
 },
];
const assessment:readonly AssessmentSpec[]=[
 [45,'lesson-a',[tr('Bố là cảnh sát. Lấy bố làm chủ đề.'),'아버지는 경찰이에요','Giữ đúng bố và nghề nghiệp.']],
 [45,'lesson-a',[tr('Mẹ là đầu bếp. Lấy mẹ làm chủ đề.'),'어머니는 요리사예요','어머니 kết thúc bằng nguyên âm.']],
 [45,'lesson-a',['Chọn câu nói tôi có con trai và con gái, giữ tôi làm chủ đề và dùng 하고 đúng thứ tự.',['저는 아들하고 딸이 있어요','저는 아버지하고 어머니가 있어요','저는 딸하고 아들이 있어요'],0,'Giữ quan hệ cha mẹ–con và đúng thứ tự.']],
 [45,'lesson-a',['Đang chỉ vào bố mẹ mình trong ảnh. Chọn câu giới thiệu đúng hai người.',['우리 가족 모임이에요','우리 부모님이에요','우리 아들이에요'],1,'Giữ đúng hai người là bố mẹ; không đổi thành ảnh hay người con.']],
 [45,'lesson-b',[tr('Tôi là nam. Tôi có anh trai. Chỉ viết câu thứ hai, giữ tôi làm chủ đề.'),'저는 형이 있어요','Người nói nam dùng 형 cho anh trai.']],
 [45,'lesson-b',[tr('Em gái là học sinh. Lấy em gái làm chủ đề.'),'여동생은 학생이에요','Tên em gái không đổi theo giới tính người nói.']],
 [45,'lesson-b',['Người nói nữ kể anh trai của mình là bộ đội. Chọn đúng câu.',['형은 군인이에요','누나는 군인이에요','오빠는 군인이에요'],2,'Người nói nữ dùng 오빠 cho anh trai.']],
 [45,'review',['Ôn T11: '+tr('Hôm qua tôi đã không lái xe và không gọi điện. Viết hai câu phủ định dài: câu đầu giữ tôi làm chủ đề và hôm qua; câu sau chỉ nêu hành động không gọi điện.'),'저는 어제 운전하지 않았어요 전화하지 않았어요','Cả hai hành động đều là phủ định quá khứ.']],
 [45,'review',['Ôn T11: '+tr('Tôi đã không liên lạc hôm qua. Giữ tôi làm chủ đề, dùng phủ định dài.'),'저는 어제 연락하지 않았어요','Giữ động từ liên lạc và phủ định quá khứ.']],
 [45,'review',['Ôn T11: '+tr('Tôi đọc tin hôm nay. Giữ tôi làm chủ đề, dùng hiện tại.'),'저는 오늘 소식을 읽어요','Khác với lời kể quá khứ.']],
 [46,'lesson-a',[tr('Đây là ảnh của bà. Dùng 의, không thêm chủ đề.'),'할머니의 사진이에요','Giữ người sở hữu là bà.']],
 [46,'lesson-a',[tr('Tôi có em gái và em trai. Giữ tôi làm chủ đề, dùng 하고 theo đúng thứ tự.'),'저는 여동생하고 남동생이 있어요','Giữ thứ tự đã cho.']],
 [46,'lesson-a',['Sujin là nữ. Sujin và chị gái cùng đi học. Chọn câu gọi cả nhóm theo nghĩa hẹp đã học.',['수진하고 언니는 남매예요','수진하고 언니는 자매예요','수진하고 언니는 형제예요'],1,'Nhóm chị em gái dùng 자매 trong phạm vi bài.']],
 [46,'lesson-a',['Ông và bà cùng ở nhà. Cặp từ nào gọi đúng hai người theo thứ tự?',['할머니 / 동생','남매 / 형제','할아버지 / 할머니'],2,'Không thay tên thế hệ bằng nhóm anh chị em.']],
 [46,'lesson-b',[tr('Cô là cảnh sát. Dùng nghĩa chị/em gái của bố, lấy cô làm chủ đề đối chiếu.'),'고모는 경찰이에요','고모 là phía bố.']],
 [46,'lesson-b',[tr('Cháu là học sinh. Dùng nghĩa con của anh chị em, lấy cháu làm chủ đề.'),'조카는 학생이에요','조카 không phải cháu trong quan hệ ông bà.']],
 [46,'lesson-b',['Đối chiếu chú và dì với hai nghề khác nhau. Chọn câu dùng đúng 은/는.',['삼촌은 의사예요. 이모는 선생님이에요','삼촌는 의사예요. 이모은 선생님이에요','삼촌이 의사예요. 이모가 선생님이에요'],0,'Câu đang luyện hai chủ đề đối chiếu.']],
 [46,'review',['Ôn ngày 45: '+tr('Gia đình chúng tôi ở nhà. Dùng 우리 가족 làm chủ đề.'),'우리 가족은 집에 있어요','Giữ gia đình là chủ đề.']],
 [46,'review',['Ôn ngày 45: '+tr('Người nói nữ: chị gái có em trai. Chỉ viết câu về chị, lấy chị làm chủ đề.'),'언니는 남동생이 있어요','Chọn chị gái theo người đang nói.']],
 [46,'review',['Ôn T11: '+tr('Tuần trước tôi đã không lái xe, không gọi điện, không liên lạc. Viết ba câu phủ định dài theo thứ tự: câu đầu giữ tôi làm chủ đề và tuần trước; hai câu sau chỉ nêu hành động.'),'저는 지난주에 운전하지 않았어요 전화하지 않았어요 연락하지 않았어요','Ôn ba hành động khác nhau, giữ đủ ba câu phủ định quá khứ.']],
 [47,'lesson-a',[tr('Ai đến? Vợ đến. Chỉ viết câu trả lời theo mẫu chủ ngữ 이/가.'),'아내가 와요','아내 không có patchim.']],
 [47,'lesson-a',[tr('Ai đọc sách? Chồng đọc sách. Chỉ viết câu trả lời với chủ ngữ 이/가 và tân ngữ đầy đủ.'),'남편이 책을 읽어요','남편 có patchim.']],
 [47,'lesson-a',['Dữ kiện: đứa trẻ đang uống nước. Trả lời “ai uống nước?” theo mẫu chủ ngữ 이/가.',['아이는 물을 마셔요','아이가 물을 마셔요','아이를 물을 마셔요'],1,'Chọn chủ ngữ theo yêu cầu, không chọn chủ đề hay tân ngữ.']],
 [47,'lesson-a',['Chọn câu nói hai vợ chồng có em bé, lấy hai vợ chồng làm chủ đề.',['부부는 자녀가 없어요','부부는 아내가 있어요','부부는 아기가 있어요'],2,'Giữ đúng có em bé.']],
 [47,'lesson-b',[tr('Ông đang ở nhà. Dùng tiểu từ chủ ngữ, từ nhà và động từ đều kính trọng.'),'할아버지께서 댁에 계세요','Chủ thể được tôn kính là ông.']],
 [47,'lesson-b',[tr('Tôi viết tên của thầy/cô. Giữ tôi làm chủ đề, dùng 의 và từ tên kính ngữ.'),'저는 선생님의 성함을 써요','Hành động viết vẫn do tôi làm.']],
 [47,'lesson-b',['Chọn câu nói sinh nhật bà vào tháng tám, lấy sinh nhật làm chủ đề và dùng từ kính ngữ.',['할머니의 생신은 팔월이에요','할머니의 성함은 팔월이에요','할머니의 연세는 팔월이에요'],0,'생신 là sinh nhật, không phải tên hay tuổi.']],
 [47,'review',['Ôn ngày 46: '+tr('Dì gặp anh chị em họ. Lấy dì làm chủ đề, dùng nghĩa phía mẹ.'),'이모는 사촌을 만나요','Ôn 이모 và 사촌.']],
 [47,'review',['Ôn ngày 46: '+tr('Chú gặp họ hàng. Dùng 삼촌 làm chủ đề.'),'삼촌은 친척을 만나요','Không suy thêm bên nội/ngoại khi chưa có thông tin.']],
 [47,'review',['Ôn T11: chọn cặp có nghĩa đội và hội thể thao, theo đúng thứ tự.',['팀 / 운동회','동아리 / 행사','엽서 / 간식'],0,'Đọc cả hai từ trong mỗi cặp; không đổi sang câu lạc bộ, sự kiện hay đồ vật.']],
 [48,'lesson-a',[tr('Ông đang dùng bữa. Dùng tiểu từ chủ ngữ kính trọng, từ cơm và động từ ăn đều kính ngữ.'),'할아버지께서 진지를 드세요','Chủ thể là ông, không phải người nói.']],
 [48,'lesson-a',[tr('Bà đang ngủ. Dùng tiểu từ chủ ngữ và động từ kính trọng.'),'할머니께서 주무세요','Dùng một dạng kính ngữ đã học.']],
 [48,'lesson-a',['Chọn câu nói tôi dùng bữa dạo này ở trường, không tự tôn kính.',['요즘 저는 학교에서 식사해요','요즘 저는 학교에서 드세요','요즘 저는 학교에서 주무세요'],0,'Người nói dùng 식사해요 để kể việc mình làm.']],
 [48,'lesson-a',['Chọn câu mô tả thầy/cô đang nói tại trường với kính ngữ chủ thể.',['선생님께서 집에서 말씀하세요','선생님께서 학교에서 말씀하세요','저는 학교에서 말씀하세요'],1,'Giữ đúng người và nơi.']],
 [48,'lesson-b',[tr('Theo ghi chú, gia đình Sujin tụ họp khi nào? Viết đầy đủ tên 수진 với 씨, quan hệ gia đình, chủ đề và mỗi năm rồi tháng.'),'수진 씨의 가족은 매년 구월에 모여요','Phân biệt nơi sống với tháng tụ họp.',undefined,familyNote]],
 [48,'lesson-b',[tr('Theo ghi chú, ai đã kết hôn năm ngoái? Viết đầy đủ tên 수진 với 씨, quan hệ anh trai, chủ đề và mốc năm ngoái.'),'수진 씨의 오빠는 작년에 결혼했어요','Người nói về anh trai là nữ. Giữ quá khứ.',undefined,familyNote]],
 [48,'lesson-b',['Chọn lời nói trang trọng “chúng tôi sống ở Busan”.',['우리는 서울에 삽니다','우리는 부산에 살아요','우리는 부산에 삽니다'],2,'Giữ nơi sống và mẫu 합니다체.']],
 [48,'lesson-b',['Trong lời giới thiệu 가족을 소개합니다, cách kết thúc trang trọng cho biết điều gì?',['Văn phong trang trọng với người nghe','Chủ thể chắc chắn là ông bà','Người nói tự tôn kính mình'],0,'Văn phong người nghe khác kính ngữ chủ thể.']],
 [48,'review',['Ôn ngày 45: '+tr('Mẹ có con gái. Lấy mẹ làm chủ đề.'),'어머니는 딸이 있어요','Giữ quan hệ mẹ và con gái.']],
 [48,'review',['Ôn ngày 45: '+tr('Người nói nam: anh trai đọc sách. Chỉ viết câu về anh, lấy anh làm chủ đề và có tân ngữ đầy đủ.'),'형은 책을 읽어요','Người nói nam dùng 형.']],
 [48,'review',['Ôn ngày 45: '+tr('Người nói nữ: anh trai là nhân viên công ty. Chỉ viết câu về anh, lấy anh làm chủ đề.'),'오빠는 회사원이에요','Người nói nữ dùng 오빠.']],
 [48,'review',['Ôn ngày 46: '+tr('Ông và bà ở nhà. Dùng 하고, lấy cả nhóm làm chủ đề, dùng mẫu thông thường với 있어요.'),'할아버지하고 할머니는 집에 있어요','Ôn từ thế hệ và mẫu thông thường; không bắt buộc kính ngữ khi đề đang luyện mẫu này.']],
 [48,'review',['Ôn ngày 46: '+tr('Cô gặp cháu. Dùng nghĩa phía bố và con của anh chị em, lấy cô làm chủ đề.'),'고모는 조카를 만나요','Giữ đúng quan hệ cô/cháu.']],
 [48,'review',['Ôn ngày 46: '+tr('Tôi đã gặp họ hàng tuần trước. Giữ tôi làm chủ đề.'),'저는 지난주에 친척을 만났어요','Kết hợp từ họ hàng với quá khứ đã học.']],
 [48,'review',['Ôn ngày 47: '+tr('Ai đến trường? Chồng đến trường. Chỉ viết câu trả lời theo mẫu chủ ngữ 이/가.'),'남편이 학교에 와요','Giữ chủ ngữ và nơi đến.']],
 [48,'review',['Ôn ngày 47: '+tr('Ai đọc sách ở nhà? Vợ đọc sách ở nhà. Chỉ viết câu trả lời, chủ ngữ 이/가 rồi nơi rồi tân ngữ.'),'아내가 집에서 책을 읽어요','Giữ nơi thực hiện hành động.']],
 [48,'review',['Ôn ngày 47: '+tr('Tôi ghi lời bà vào vở. Giữ tôi làm chủ đề, nơi ghi trước đối tượng, dùng 의 và từ lời nói kính ngữ.'),'저는 공책에 할머니의 말씀을 써요','Ôn 말씀 ở vị trí đối tượng được ghi.']],
 [48,'review',['Ôn T11: '+tr('Tôi đã không hủy hôm qua. Giữ tôi làm chủ đề, dùng phủ định dài.'),'저는 어제 취소하지 않았어요','Ôn phủ định dài quá khứ.']],
 [48,'review',['Ôn T11: '+tr('Tôi đã viết trải nghiệm của mình hôm qua. Giữ tôi làm chủ đề, dùng 제 trước trải nghiệm.'),'저는 어제 제 경험을 썼어요','Giữ quá khứ viết và sở hữu.']],
 [48,'review',['Ôn T11: '+tr('Tôi đã đọc bài nhận xét hôm qua. Giữ tôi làm chủ đề.'),'저는 어제 후기를 읽었어요','Ôn 후기 và đọc quá khứ.']],
];
export const {unit,rawLessons,lessons,schedule,assessments,tests,quests,days}=buildTopikUnit({
 file:'languages/ko/src/content/topik1/u12.ts',id:'ko:unit:t12',order:12,startDay:45,title:'Gia đình và cách nói kính trọng',en:'Family and respectful speech',icon:'🏡',authoredAt:'2026-12-02T00:00:00.000Z',
 goals:['Giới thiệu gia đình và chọn tên anh chị theo người nói.','Phân biệt chủ đề đối chiếu với chủ ngữ trả lời ai.','Nhận diện kính ngữ chủ thể và văn phong trang trọng, đọc giới thiệu gia đình.'],
 specs,grammar:t12GrammarManifest,assessment,aliases:[['계세요','계셔요'],['드세요','드셔요'],['주무세요','주무셔요'],['말씀하세요','말씀하셔요'],['결혼했어요','결혼하였어요'],['봤어요','보았어요']],
});
export default {unit,lessons,quests,assessments,days,tests} satisfies UnitContent;
