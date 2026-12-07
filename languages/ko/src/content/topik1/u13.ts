import type {UnitContent} from '../unit-content.ts';
import {topik1VocabManifest} from '../manifest/topik1.ts';
import {hangulVocabManifest} from '../manifest/hangul.ts';
import {t13Slugs,t13Rows,t13Examples,t13Forms,t13GrammarManifest} from '../manifest/topik1-t13.ts';
import {vocabularyPairPractice,vocabularyPairReviews} from './vocabulary-review.ts';
import {buildTopikUnit,translate as tr} from './lesson-template.ts';
import type {LessonSpec,AssessmentSpec} from './lesson-template.ts';
const available=[...hangulVocabManifest,...topik1VocabManifest];
const priorWords:readonly (readonly string[])[]=[
 ['deusida','jumusida','malsseumhada','siksahada','jinji','yojeum','sogaehada','gyeolhonhada','moida','salda','hamkke','maenyeon'],
 ['deusida','jumusida','malsseumhada','siksahada','jinji','yojeum','sogaehada','gyeolhonhada','moida','salda','hamkke','maenyeon'],
 ['nalssi','gyejeol','bom','yeoreum','gaeul','gyeoul','chupda','deopda','ttatteutada','siwonhada','baram','bulda'],
 ['nalssi','gyejeol','bom','yeoreum','gaeul','gyeoul','chupda','deopda','ttatteutada','siwonhada','baram','bulda'],
 ['bi','nun','naerida','gureum','makda','usan','bappeuda','apeuda','seulpeuda','gippeuda','keuda','yeppeuda'],
 ['bi','nun','naerida','gureum','makda','usan','bappeuda','apeuda','seulpeuda','gippeuda','keuda','yeppeuda'],
 ['heurida','seupada','geonjohada','jota','nappeuda','gonggi','danpung','beotkkot','nunsaram','pida','ssaida','kkot'],
 ['heurida','seupada','geonjohada','jota','nappeuda','gonggi','danpung','beotkkot','nunsaram','pida','ssaida','kkot'],
];
const keys:readonly (readonly [number,number])[]=[[0,1],[2,0],[1,2],[0,1],[2,0],[1,2],[0,1],[2,0]];
const review=(slug:typeof t13Slugs[number])=>{const i=t13Slugs.indexOf(slug);return vocabularyPairReviews(available,priorWords[i]!,keys[i]!);};
const pairs=(slug:typeof t13Slugs[number],positions:readonly [number,number])=>{
 const ids=slug==='rain-snow'?['bi','nun','naerida','usan','gureum','makda']:slug==='season-scenes'?['kkot','beotkkot','danpung','nunsaram','pida','ssaida']:slug==='weather-clothes'?['geodot','oetu','janggap','mokdori','kkida','dureuda']:t13Rows.filter(r=>r.lessonSlug===`t13-${slug}`).slice(0,6).map(r=>r.id.slice('ko:vocab:'.length));
 return vocabularyPairPractice(available,ids,positions);
};
const forecastCard='서울: 최고 영상 십오 도, 최저 영상 오 도. 부산: 최고 영상 이십 도, 최저 영상 십 도.';
const weatherNote='이 지역: 장마. 내일: 전국에 비. 금요일: 태풍.';
const secondCard='서울: 최고 영상 십 도, 최저 영하 이 도. 부산: 최고 영상 십팔 도, 최저 영상 육 도.';
const secondNote='오늘: 이 지역에 구름. 내일: 전국에 눈. 토요일: 태풍.';
/** Original lesson practice. Teacher references are in the manifest; no textbook exercises are copied.
 * 지만 contrasts two facts here; it is not a cause marker or a mechanical suffix after 요.
 * Degrees are taught as a counting pattern, separately from additive 도 from T11.
 */
const specs:readonly LessonSpec[]=[
 {
 slug:'seasons',title:'Thời tiết và bốn mùa',en:'Weather and seasons',skill:'vocabulary',goal:'Gọi tên bốn mùa và nói hoạt động vào một mùa bằng 에.',
 rule:'날씨 là thời tiết, 계절 là mùa. 봄/여름/가을/겨울 lần lượt là xuân/hè/thu/đông. Thêm 에 sau tên mùa khi nói thời điểm: 가을에 도서관에 가요. Tên mùa không tự cho biết thời tiết chính xác của từng ngày, từng vùng.',
 lecture:'Bạn sẽ gặp tên mùa trong lời kể, lịch hoạt động và bản tin. Hãy tách tên mùa khỏi từ thời tiết: mùa nói về khoảng thời gian trong năm, còn thời tiết có thể thay đổi theo ngày và khu vực. Bốn tên mùa ở đây theo thứ tự xuân, hè, thu, đông trong cách nói về Hàn Quốc. Khi chuyển sang kể một hoạt động vào mùa nào, dùng tiểu từ thời gian đã học sau tên mùa. Trong cùng câu có thể có cả một cụm chỉ mùa và một cụm chỉ nơi đến; chúng không thay thế nhau. Hãy xác định bạn đi khi nào trước rồi đi đâu sau. Đọc theo mẫu, đổi tên mùa nhưng giữ nguyên nơi đến để kiểm tra phần thời gian. Sau đó đổi nơi đến mà giữ mùa. Không cần học một cấu trúc mới chỉ để nói vào mùa thu. Nếu câu chỉ ghi tên mùa, đừng tự thêm nhận xét về nóng hay lạnh khi chưa có thông tin.',
 examples:t13Examples.seasons,chat:[['겨울에 한국에 가요?','Bạn đến Hàn Quốc vào mùa đông à?'],['아니요, 여름에 한국에 가요','Không, tôi đến Hàn Quốc vào mùa hè.']],
 mistakes:[['봄에서 한국에 가요','봄에 한국에 가요','봄 chỉ thời điểm trong câu này nên dùng 에, không dùng 에서 để chỉ nơi hành động diễn ra.'],['날씨','계절','Nếu đề hỏi từ chỉ mùa trong năm thì dùng 계절; 날씨 là tình trạng thời tiết, không phải tên một mùa.']],
 choices:[...pairs('seasons',[0,2]),['Mùa nào nằm sau mùa hè và trước mùa đông trong thứ tự đang học?',['봄','가을','여름'],1,'Thứ tự là 봄, 여름, 가을, 겨울.'],['Từ nào nói về thời tiết thay vì một mùa?',['계절','겨울','날씨'],2,'날씨 là thời tiết; 계절 là mùa.']],
 types:[[tr('Tôi đến Hàn Quốc vào mùa xuân. Không thêm chủ đề, thời điểm trước nơi đến.'),'봄에 한국에 가요','Tên mùa dùng 에 trong cụm thời gian.'],[tr('Tôi đến trường vào mùa hè. Giữ tôi làm chủ đề, thời điểm trước nơi đến.'),'저는 여름에 학교에 가요','Hai cụm 에 có chức năng thời điểm và nơi đến.'],[tr('Tôi đọc sách ở thư viện vào mùa thu. Giữ tôi làm chủ đề, thời điểm trước nơi rồi tân ngữ.'),'저는 가을에 도서관에서 책을 읽어요','Dùng 에 cho mùa, 에서 cho nơi đọc.'],[tr('Tôi gặp bạn vào mùa đông. Giữ tôi làm chủ đề.'),'저는 겨울에 친구를 만나요','Giữ đúng mùa đông và đối tượng gặp.']],review:review('seasons'),
 },
 {
 slug:'hot-cold',title:'Nóng, lạnh và gió',en:'Hot, cold and wind',skill:'grammar',goal:'Dùng 추워요/더워요 và các dạng quá khứ đã cho, phân biệt gió với động từ thổi.',
 rule:'춥다→추워요/추웠어요; 덥다→더워요/더웠어요: ㅂ đổi trước đuôi bắt đầu bằng nguyên âm trong nhóm này. Trước 습니다, giữ gốc 춥/덥, không đổi máy móc mọi ㅂ thành 우. 따뜻하다→따뜻해요 là ấm, 시원하다→시원해요 là mát. 바람이 불어요 nói gió thổi; 불다 có dạng trang trọng 붑니다.',
 lecture:'Khi mô tả thời tiết, người nói thường dùng tính từ làm vị ngữ mà không thêm một động từ là. Hai từ nóng và lạnh trong bài có dạng chia cần nhớ. Đừng gắn nguyên phần lịch sự vào dạng từ điển. Hãy đọc thành cặp hiện tại và quá khứ để thấy phần thay đổi. Quy tắc với phụ âm cuối ở đây chỉ áp dụng cho nhóm đang học và kiểu đuôi tương ứng, không phải mọi từ có cùng chữ cuối. Ấm và mát khác nóng và lạnh, vì vậy không chọn một từ chỉ vì nó có vẻ gần nghĩa trong tiếng Việt. Gió là danh từ, còn thổi là hành động; mẫu câu cần cả chủ ngữ và vị ngữ phù hợp. Các nhận xét theo mùa trong ví dụ là những mô tả thông thường, không bảo đảm mọi ngày trong mùa đều giống nhau. Khi đề có hôm qua, giữ quá khứ; khi đề nói thời tiết hôm nay, dùng dạng hiện tại đã cho. Nghe lại cặp nóng và lạnh trước khi chuyển sang bài mưa tuyết.',
 table:{caption:'Dạng cần nhớ',columns:['Từ điển','Hiện tại','Quá khứ'],rows:t13Forms.filter(f=>f.at===1).map(f=>[f.lemma,f.polite,f.past])},
 examples:t13Examples['hot-cold'],chat:[['오늘 추워요?','Hôm nay trời lạnh không?'],['네, 바람도 불어요','Có, cũng có gió thổi.']],
 mistakes:[['춥어요','추워요','Với đuôi nguyên âm đang luyện, 춥다 chuyển thành 추워요, không giữ nguyên ㅂ rồi gắn 어요.'],['불습니다','붑니다','불다 bỏ ㄹ trước ㅂ của dạng trang trọng nên thành 붑니다; dạng lịch sự quen thuộc là 불어요.']],
 choices:[...pairs('hot-cold',[1,0]),['Chọn cặp dạng hiện tại đúng của 춥다 và 덥다 theo thứ tự.',['춥어요 / 덥어요','추워요 / 더워요','추워요 / 추워요'],1,'Nhóm này đổi ㅂ trước đuôi nguyên âm.'],['Chọn câu nói hôm qua trời lạnh, có mốc hôm qua.',['어제 더웠어요','오늘 추워요','어제 추웠어요'],2,'Giữ đúng cả nghĩa lạnh và quá khứ.']],
 types:[[tr('Hôm nay trời nóng. Lấy hôm nay làm chủ đề.'),'오늘은 더워요','Hiện tại của 덥다 là 더워요.'],[tr('Hôm qua trời lạnh. Lấy hôm qua làm chủ đề.'),'어제는 추웠어요','Không đổi quá khứ thành hiện tại.'],[tr('Mùa xuân trời ấm. Đặt mùa trước, dùng tiểu từ thời gian.'),'봄에 따뜻해요','Ấm khác với nóng.'],[tr('Gió thổi. Viết đủ chủ ngữ và động từ.'),'바람이 불어요','바람 là chủ ngữ; 불다 diễn tả thổi.']],review:review('hot-cold'),
 },
 {
 slug:'rain-snow',title:'Mưa, tuyết và trời quang',en:'Rain, snow and clear skies',skill:'vocabulary',goal:'Nói mưa/tuyết rơi và phân biệt trời có mây với trời quang.',
 rule:'비가 와요 hoặc 비가 내려요 nói mưa; 눈이 와요 hoặc 눈이 내려요 nói tuyết rơi. Khi đề yêu cầu động từ 내리다, dùng 내려요. 맑다→맑아요 nói trời quang; 구름이 있어요 nói có mây. 우산 đã học ở bài trước, được dùng lại đúng ID.',
 lecture:'Mưa và tuyết là danh từ trong các mẫu đang học. Khi ghép câu, chọn đúng tiểu từ chủ ngữ theo chữ cuối của danh từ, rồi chọn động từ theo yêu cầu. Tiếng Hàn có thể dùng động từ đến hoặc rơi để nói các hiện tượng này; không được kết luận rằng chỉ một cách luôn đúng. Nếu đề yêu cầu riêng động từ rơi, bạn cần dùng dạng đã học thay vì đổi sang động từ đến. Một đám mây không tự cho biết chắc chắn có mưa. Trời có mây và trời quang là hai mô tả cần đọc đúng theo dữ kiện. Từ tuyết có một từ đồng âm chỉ mắt trong tiếng Hàn, nhưng bài này đang học hiện tượng thời tiết. Giữ đúng nghĩa của ngữ cảnh. Với từ quang, cách đọc ở dạng từ điển và khi gắn phần nguyên âm có thể khác; hãy nghe mẫu câu thay vì chỉ đọc gợi âm từng chữ. Sau khi nghe, tự viết hai câu: một câu về hiện tượng, một câu về đồ vật dùng trong tình huống đó.',
 examples:t13Examples['rain-snow'],chat:[['눈이 내려요?','Tuyết đang rơi à?'],['아니요, 비가 와요','Không, trời đang mưa.']],
 mistakes:[['눈가 내려요','눈이 내려요','눈 có patchim ㄴ, vì vậy dùng 이 để đánh dấu chủ ngữ trong câu tuyết rơi.'],['맑어요','맑아요','Dạng đang học của 맑다 là 맑아요; nguyên âm của gốc quyết định phần 아요, không gắn 어요 máy móc.']],
 choices:[...pairs('rain-snow',[2,1]),['Chọn câu nói tuyết đang rơi, dùng động từ 내리다.',['눈이 내려요','비가 내려요','구름이 있어요'],0,'Giữ tuyết và động từ rơi.'],['Chọn câu nói trời quang hôm nay, có chủ đề hôm nay.',['오늘은 비가 와요','오늘은 구름이 있어요','오늘은 맑아요'],2,'맑아요 là trời quang.']],
 types:[[tr('Tuyết đang rơi. Dùng động từ rơi và đủ tiểu từ chủ ngữ.'),'눈이 내려요','내리다 chuyển thành 내려요.'],[tr('Mưa đang rơi. Dùng động từ 내리다 và đủ tiểu từ chủ ngữ.'),'비가 내려요','Giữ động từ được yêu cầu.'],[tr('Hôm qua trời đã quang. Lấy hôm qua làm chủ đề.'),'어제는 맑았어요','Giữ quá khứ của 맑다.'],[tr('Có mây. Viết đủ tiểu từ chủ ngữ.'),'구름이 있어요','Không tự suy ra trời mưa.']],review:review('rain-snow'),
 },
 {
 slug:'eu-adjectives',title:'Các tính từ có nguyên âm ư cuối gốc',en:'Adjectives ending in eu',skill:'grammar',goal:'Chia 바쁘다/아프다/슬프다/기쁘다/크다/예쁘다 theo mẫu tường minh.',
 rule:'Trước 아/어, bỏ ㅡ của các gốc đang học. Xem nguyên âm ở âm tiết trước: 바쁘다→바빠요, 아프다→아파요; 슬프다→슬퍼요, 기쁘다→기뻐요, 예쁘다→예뻐요. Nếu không có âm tiết trước như 크다, dùng 커요. Dạng quá khứ tương ứng: 바빴어요, 아팠어요, 슬펐어요, 기뻤어요, 컸어요, 예뻤어요. Không áp dụng cách này để đoán mọi gốc 르.',
 lecture:'Một số tính từ quen thuộc có nguyên âm cuối gốc được bỏ khi gặp phần nguyên âm của đuôi. Để chọn phần tiếp theo, hãy nhìn âm tiết trước đó thay vì chỉ nhìn chữ cuối. Nếu âm tiết trước có nguyên âm thuộc nhóm đã học dùng phần a, ta được dạng như bận và đau trong bảng. Với nhóm còn lại, ta dùng phần eo. Từ lớn chỉ có một âm tiết gốc nên cần nhớ mẫu riêng được cho rõ. Cảm xúc buồn và vui là hai nghĩa khác nhau dù có cùng kiểu thay đổi hình thức. Khi đề hỏi về cảm xúc của tôi và bạn, không đổi người hoặc đổi cảm xúc chỉ để có một câu quen tay. Từ đẹp trong bài được dùng với ảnh và đồ vật để luyện hình thức, không cần nhận xét ngoại hình của người học. Hãy đọc bảng thành cặp hiện tại và quá khứ, che cột bên phải rồi tự viết lại. Khi gặp gốc kết thúc bằng vần rư ở bài sau, không tự coi đó là một ví dụ giống hệt nhóm hiện tại.',
 table:{caption:'Nhóm ㅡ: nhìn nguyên âm trước, rồi kiểm mẫu',columns:['Từ điển','Hiện tại','Quá khứ'],rows:t13Forms.filter(f=>f.at===3).map(f=>[f.lemma,f.polite,f.past])},
 examples:t13Examples['eu-adjectives'],chat:[['오늘 바빠요?','Hôm nay bạn bận à?'],['네, 바빠요','Vâng, tôi bận.']],
 mistakes:[['바쁘어요','바빠요','바쁘다 bỏ ㅡ trước 아요 và dùng nguyên âm của âm tiết 바 để chọn dạng 바빠요 trong bảng.'],['예빠요','예뻐요','Nguyên âm trước ㅡ trong 예쁘다 là ㅖ, vì vậy dùng phần 어 và dạng 예뻐요, không dùng 예빠요.']],
 choices:[...pairs('eu-adjectives',[0,1]),['Chọn cặp dạng hiện tại đúng của 크다 và 예쁘다 theo thứ tự.',['크어요 / 예빠요','커요 / 예뻐요','카요 / 예쁘어요'],1,'Nhớ mẫu một âm tiết 커요 và nguyên âm trước của 예쁘다.'],['Chọn câu nói tôi buồn nhưng chưa thêm từ nối mới.',['저는 기뻐요','우산이 커요','저는 슬퍼요'],2,'Giữ đúng người nói và cảm xúc buồn.']],
 types:[[tr('Hôm nay tôi bận. Giữ tôi làm chủ đề, thời gian sau chủ đề.'),'저는 오늘 바빠요','Đừng gắn 어요 sau toàn bộ 바쁘.'],[tr('Tôi đau đầu. Giữ tôi làm chủ đề, bộ phận đầu làm chủ ngữ.'),'저는 머리가 아파요','머리가 chỉ bộ phận bị đau.'],[tr('Tôi đã vui mừng hôm qua. Giữ tôi làm chủ đề, thời gian sau chủ đề.'),'저는 어제 기뻤어요','Giữ quá khứ của 기쁘다.'],[tr('Bức ảnh đẹp. Lấy bức ảnh làm chủ đề.'),'사진은 예뻐요','예쁘다 dùng 예뻐요.']],review:review('eu-adjectives'),
 },
 {
 slug:'contrast',title:'Hai thông tin đối chiếu với 지만',en:'Contrasting facts',skill:'grammar',goal:'Nối hai thông tin bằng 지만, giữ gốc và nghĩa của hai vế.',
 rule:'Gốc động từ/tính từ + 지만: 흐리지만 따뜻해요, 춥지만 맑아요, 바쁘지만 기뻐요. Không gắn 지만 sau đuôi 요. Vì 지만 bắt đầu bằng phụ âm, giữ 춥/덥 và 바쁘, không viết 추워지만 hoặc 바빠지만. Mẫu này đối chiếu hai thông tin; không tự diễn giải là quan hệ nguyên nhân. 좋다→좋아요, 나쁘다→나빠요; 공기 là không khí.',
 lecture:'Hai thông tin có thể được đặt cạnh nhau dù chúng tạo cảm giác trái với điều bạn chờ đợi. Trời âm u nhưng ấm là một ví dụ: có mây không bắt buộc trời phải lạnh. Từ nối trong bài giúp người nghe thấy sự đối chiếu ấy. Hãy bỏ phần kết câu của vế thứ nhất, giữ gốc rồi gắn từ nối được dạy. Phần cuối câu vẫn dùng kiểu lịch sự. Đừng lấy dạng hiện tại hoàn chỉnh rồi gắn thêm từ nối phía sau. Nhóm nóng và lạnh vừa học thay đổi trước đuôi nguyên âm, nhưng không đổi như thế trước từ nối bắt đầu bằng phụ âm này. Các gốc có nguyên âm cuối được lược ở bài trước cũng giữ nguyên gốc khi ghép theo mẫu hiện tại. Hãy xác định ý của từng vế trước rồi mới chia từ. Nếu đảo hai vế, sự nhấn mạnh cuối câu có thể khác; bài viết có yêu cầu thứ tự để bạn luyện đúng quan hệ. Không thêm nghĩa vì nên vào bản dịch khi đề chỉ đối chiếu hai sự thật.',
 examples:t13Examples.contrast,chat:[['오늘 날씨가 좋아요?','Hôm nay thời tiết tốt không?'],['흐리지만 따뜻해요','Trời nhiều mây nhưng ấm.']],
 mistakes:[['추워지만 맑아요','춥지만 맑아요','Trước 지만 giữ gốc 춥; dạng 추워요 chỉ dùng với kiểu đuôi nguyên âm đã học.'],['바빠요지만 기뻐요','바쁘지만 기뻐요','Bỏ đuôi câu 요 và giữ gốc 바쁘 trước 지만; không nối sau một câu đã chia hoàn chỉnh.']],
 choices:[...pairs('contrast',[2,0]),['Chọn câu “trời lạnh nhưng quang”, đúng gốc trước từ nối.',['춥지만 맑아요','추워지만 맑아요','추워요지만 맑아요'],0,'Giữ gốc 춥 trước 지만.'],['Từ nối đang học dùng để làm gì trong 흐리지만 따뜻해요?',['Nêu nguyên nhân chắc chắn','Đối chiếu hai thông tin','Chỉ nơi đến của hành động'],1,'Hai thông tin được đối chiếu, không tự thêm nguyên nhân.']],
 types:[[tr('Trời khô nhưng ấm. Viết một câu, theo đúng thứ tự.'),'건조하지만 따뜻해요','Giữ gốc 건조하 trước 지만.'],[tr('Trời ẩm nhưng lạnh. Viết một câu, theo đúng thứ tự.'),'습하지만 추워요','Chỉ vế cuối chia theo dạng câu lịch sự.'],[tr('Tôi bận nhưng vui mừng. Giữ tôi làm chủ đề, một câu theo đúng thứ tự.'),'저는 바쁘지만 기뻐요','Giữ 바쁘 trước 지만 và 기뻐요 cuối câu.'],[tr('Không khí đã xấu hôm qua. Lấy không khí làm chủ đề, đặt hôm qua sau chủ đề.'),'공기는 어제 나빴어요','Giữ quá khứ của 나쁘다.']],review:review('contrast'),
 },
 {
 slug:'season-scenes',title:'Hoa, lá thu và tuyết',en:'Seasonal scenes',skill:'vocabulary',goal:'Đọc cảnh theo mùa và dùng 피어요/쌓여요 đúng chủ thể.',
 rule:'Hoa nở dùng 피다→피어요; dạng rút gọn 펴요 cũng đúng. Nói việc hoa đã nở dùng 피었어요/폈어요 khi có mốc quá khứ. 쌓이다→쌓여요 là chất lại/tích tụ, không tự đổi thành động từ làm một người tuyết. 단풍 chỉ lá đổi màu mùa thu, 벚꽃 là hoa anh đào, 눈사람 là người tuyết. 꽃 đã học ở Hangul được dùng lại.',
 lecture:'Một câu về mùa có thể tả hiện tượng thường xảy ra hoặc kể một việc đã thấy. Khi nói hoa nở vào mùa xuân theo cách khái quát, dùng hiện tại. Khi kể hoa đã nở hôm qua, giữ dạng quá khứ theo mốc cụ thể. Hai dạng đầy đủ và rút gọn của động từ nở có thể dùng trong bài tự viết, nhưng bài nghe chép vẫn cần giữ đúng dạng bạn đã nghe. Lá đổi màu mùa thu không phải tên một hoạt động leo núi, và người tuyết không phải từ chỉ tuyết rơi. Khi tuyết tích tụ, chủ ngữ là tuyết; khi bạn nhìn người tuyết, chủ ngữ có thể là bạn và người tuyết là đối tượng nhìn. Hãy vẽ hai mũi tên cho hai quan hệ ấy để tránh ghép sai động từ. Một số từ ghép có cách đọc khác từng phần riêng lẻ, vì vậy nghe cả từ rồi so với gợi đọc. Cuối cùng, tự viết một câu về mùa bạn chọn và một câu kể điều bạn đã thấy, giữ đúng thời gian của mỗi câu.',
 examples:t13Examples['season-scenes'],chat:[['봄에 벚꽃을 봐요?','Bạn ngắm hoa anh đào vào mùa xuân à?'],['네, 봄에 벚꽃을 봐요','Vâng, tôi ngắm hoa anh đào vào mùa xuân.']],
 mistakes:[['눈을 쌓여요','눈이 쌓여요','Trong mẫu tuyết tự chất lại, 눈 là chủ ngữ với 이; không dùng tiểu từ tân ngữ 을.'],['피어요','피었어요','Nếu đề nói rõ hoa đã nở hôm qua, giữ quá khứ 피었어요; hiện tại 피어요 dùng ở ngữ cảnh khác.']],
 choices:[...pairs('season-scenes',[1,2]),['Chọn câu nói tuyết chất lại, dùng chủ ngữ và động từ đúng.',['눈을 쌓여요','눈이 쌓여요','눈이 피어요'],1,'Tuyết là chủ ngữ của sự tích tụ.'],['단풍 chỉ điều gì trong bài này?',['Hoa anh đào mùa xuân','Người tuyết mùa đông','Lá đổi màu mùa thu'],2,'Không đổi từ chỉ cảnh thành từ chỉ hoạt động.']],
 types:[[tr('Hoa anh đào nở vào mùa xuân. Mùa trước chủ ngữ, dùng dạng đầy đủ của động từ nở.'),'봄에 벚꽃이 피어요','Dạng đầy đủ là 피어요.'],[tr('Tôi ngắm lá đổi màu mùa thu. Giữ tôi làm chủ đề, dùng danh từ chỉ lá đổi màu và động từ 보다.'),'저는 단풍을 봐요','Đối tượng quan sát là 단풍.'],[tr('Tuyết đã chất lại hôm qua. Thời gian trước chủ ngữ, dùng quá khứ.'),'어제 눈이 쌓였어요','Giữ quá khứ 쌓였어요.'],[tr('Hoa đã nở hôm qua. Thời gian trước chủ ngữ, dùng quá khứ.'),'어제 꽃이 피었어요','Có thể rút gọn thành 폈어요 trong bài tự viết.']],review:review('season-scenes'),
 },
 {
 slug:'weather-clothes',title:'Trang phục theo thời tiết',en:'Clothes for the weather',skill:'vocabulary',goal:'Ghép áo khoác, găng tay, khăn quàng với đúng động từ.',
 rule:'겉옷/외투를 입어요 dùng mặc; 장갑을 껴요 dùng đeo găng tay; 목도리를 둘러요 dùng quàng khăn. 끼다→껴요/꼈어요, 두르다→둘러요/둘렀어요 là các mẫu riêng cần nhớ. 두르다 có gốc 르, không chia bằng cách bỏ ㅡ đơn giản như 바쁘다. 장갑/목도리 đã học, không tạo từ mới trùng ID.',
 lecture:'Tiếng Việt có thể dùng mặc, đeo và quàng cho các loại đồ khác nhau; tiếng Hàn cũng cần chọn đúng động từ đi với đồ dùng. Một chiếc áo khoác không dùng cùng động từ với một đôi găng tay trong mẫu đang luyện. Hãy nhớ từng cặp đồ và hành động trước khi ghép câu về thời tiết. Với khăn, bài này chọn mẫu quàng đã cho; không khẳng định đó là động từ duy nhất có thể dùng trong mọi tình huống. Động từ có gốc kết thúc bằng vần rư có cách thay đổi riêng trong mẫu này. Không lấy quy tắc lược nguyên âm của bài trước để tự đoán một dạng chưa kiểm tra. Bạn đã biết tên găng tay và khăn quàng từ bài trước, nên dùng lại các từ ấy trong câu có nghĩa thay vì học lại như một danh sách mới. Khi thêm mốc hôm qua, đổi động từ sang quá khứ chứ không chỉ thêm từ thời gian. Nghe cặp găng tay và khăn rồi tự viết hai câu, giữ đúng tiểu từ của đối tượng.',
 examples:t13Examples['weather-clothes'],chat:[['겨울에 외투를 입어요?','Bạn mặc áo khoác vào mùa đông không?'],['네, 장갑도 껴요','Có, tôi cũng đeo găng tay.']],
 mistakes:[['장갑을 입어요','장갑을 껴요','Với găng tay trong cách nói đang học, dùng 끼다→껴요; 입다 đi với áo khoác trong mẫu bên cạnh.'],['목도리를 두러요','목도리를 둘러요','Dạng đã học của 두르다 là 둘러요; không tạo 두러요 bằng cách lược ㅡ đơn giản.']],
 choices:[...pairs('weather-clothes',[0,2]),['Chọn câu nói tôi đeo găng tay, giữ tôi làm chủ đề.',['저는 장갑을 껴요','저는 장갑을 입어요','저는 외투를 껴요'],0,'Chọn cặp 장갑–끼다.'],['Chọn câu nói tôi quàng khăn, giữ tôi làm chủ đề.',['저는 외투를 둘러요','저는 목도리를 둘러요','저는 목도리를 입어요'],1,'Giữ đúng khăn và động từ quàng.']],
 types:[[tr('Tôi mặc đồ bên ngoài. Giữ tôi làm chủ đề.'),'저는 겉옷을 입어요','겉옷 đi với 입다 trong mẫu đang học.'],[tr('Tôi đã đeo găng tay hôm qua. Giữ tôi làm chủ đề, thời gian sau chủ đề.'),'저는 어제 장갑을 꼈어요','Giữ quá khứ của 끼다.'],[tr('Tôi đã quàng khăn hôm qua. Giữ tôi làm chủ đề, thời gian sau chủ đề.'),'저는 어제 목도리를 둘렀어요','Dạng quá khứ là 둘렀어요.'],[tr('Tôi mặc áo khoác vào mùa thu. Giữ tôi làm chủ đề, thời điểm trước đối tượng, dùng 외투.'),'저는 가을에 외투를 입어요','외투 là áo khoác, đi với 입다.']],review:review('weather-clothes'),
 },
 {
 slug:'forecast',title:'Đọc bản tin và nhiệt độ',en:'Reading weather forecasts',skill:'reading',goal:'Đọc đúng nơi, thời điểm, cao nhất/thấp nhất và dấu nhiệt độ.',
 rule:'최고/최저 기온 là nhiệt độ cao nhất/thấp nhất. 영상 là trên không, 영하 là dưới không; số nhiệt độ dùng Hán-Hàn rồi 도. Kết câu có 도예요, ví dụ 영상 십 도예요. 도 ở đây là đơn vị độ, khác tiểu từ cũng của T11. 지역 là khu vực, 전국 là toàn quốc, 장마 là mùa mưa kéo dài, 태풍 là bão nhiệt đới. Chỉ đọc dữ kiện có trong bản tin mẫu, không suy thêm cảnh báo hay mức độ.',
 lecture:'Bản tin ngắn có thể bỏ phần kết câu và ghi dữ kiện thành từng dòng. Người đọc cần nối đúng nơi với đúng con số trước khi viết câu đầy đủ. Nhiệt độ cao nhất và thấp nhất không phải hai tên cho cùng một mốc; đổi nhãn sẽ đổi nội dung câu. Cũng đừng bỏ phần trên không hoặc dưới không, vì hai số có cùng độ lớn vẫn có thể nằm ở hai phía khác nhau của mốc không độ. Khi đọc số nhiệt độ, dùng nhóm số Hán Hàn đã học. Đơn vị độ là một nghĩa khác với từ cũng đã dùng trước đây, dù chữ viết giống nhau. Trong bản tin theo ngày, dữ kiện của thứ sáu không tự chuyển sang ngày mai nếu đoạn chưa nói hai mốc là một. Mùa mưa kéo dài và một cơn bão không phải cùng một hiện tượng. Hãy đọc nhãn nơi, thời gian, loại thông tin rồi mới chọn câu trả lời. Bài viết yêu cầu câu đầy đủ để người khác hiểu được ngay cả khi không nhìn dòng ghi chú ban đầu.',
 examples:t13Examples.forecast,chat:[['오늘 기온은 영상 십 도예요?','Hôm nay nhiệt độ là mười độ trên không à?'],['네, 영상 십 도예요','Vâng, mười độ trên không.']],
 mistakes:[['영하 삼 도예요','영상 삼 도예요','Nếu dữ kiện nói trên không ba độ thì dùng 영상; 영하 mang nghĩa dưới không và làm đổi dấu nhiệt độ.'],['최고 기온','최저 기온','Nếu đề hỏi nhiệt độ thấp nhất thì tìm nhãn 최저; không lấy số ở dòng 최고 dù cùng địa điểm.']],
 choices:[...pairs('forecast',[0,2]),['Chọn cặp có nghĩa khu vực và toàn quốc, theo đúng thứ tự.',['장마 / 태풍','지역 / 전국','최고 / 최저'],1,'지역 là phạm vi một khu vực; 전국 là phạm vi cả nước.'],['Chọn cặp có nghĩa mùa mưa kéo dài và bão nhiệt đới, theo đúng thứ tự.',['지역 / 전국','영상 / 영하','장마 / 태풍'],2,'Hai hiện tượng khác nhau, không thay thế nhau.']],
 types:[[tr('Nhiệt độ hôm nay là mười độ trên không. Lấy nhiệt độ hôm nay làm chủ đề, viết số Hán-Hàn và dùng từ trên không.'),'오늘 기온은 영상 십 도예요','Giữ dấu nhiệt độ và số mười.'],[tr('Nhiệt độ thấp nhất ngày mai là âm ba độ. Lấy nhiệt độ thấp nhất ngày mai làm chủ đề, viết số Hán-Hàn.'),'내일 최저 기온은 영하 삼 도예요','Giữ thấp nhất và dấu âm.'],[tr('Theo bảng, nhiệt độ thấp nhất ở Busan là bao nhiêu? Viết Busan với 의, nhiệt độ thấp nhất làm chủ đề và câu đầy đủ, dùng số Hán-Hàn.'),'부산의 최저 기온은 영상 십 도예요','Đọc đúng địa điểm và nhãn thấp nhất.',undefined,forecastCard],[tr('Theo ghi chú, thứ sáu có hiện tượng nào đến? Viết thời gian thứ sáu trước, rồi chủ ngữ và động từ 오다.'),'금요일에 태풍이 와요','Không lấy dữ kiện ngày mai hoặc mùa mưa thay cho thứ sáu.',undefined,weatherNote]],review:review('forecast'),
 },
];
const assessment:readonly AssessmentSpec[]=[
 [49,'lesson-a',[tr('Tôi đến thư viện vào mùa xuân. Giữ tôi làm chủ đề, thời điểm trước nơi đến.'),'저는 봄에 도서관에 가요','Giữ mùa và nơi đến.']],
 [49,'lesson-a',[tr('Tôi học tiếng Hàn vào mùa đông. Giữ tôi làm chủ đề, thời điểm trước đối tượng học.'),'저는 겨울에 한국어를 공부해요','Không đổi mùa thành nơi.']],
 [49,'lesson-a',['Chọn câu nói đến Hàn Quốc vào mùa thu, không phải mùa hè.',['가을에 한국에 가요','여름에 한국에 가요','겨울에 한국에 가요'],0,'Giữ mùa thu ở cụm thời gian.']],
 [49,'lesson-a',['Tôi học về thời tiết và mùa. Chọn câu có đủ hai đối tượng theo thứ tự, nối 와.',['계절과 날씨를 공부해요','날씨와 계절을 공부해요','날씨와 여름을 공부해요'],1,'날씨와 계절 là hai đối tượng được nêu.']],
 [49,'lesson-b',[tr('Hôm nay trời mát. Lấy hôm nay làm chủ đề.'),'오늘은 시원해요','Mát không phải lạnh.']],
 [49,'lesson-b',[tr('Tuần trước trời nóng. Lấy tuần trước làm chủ đề.'),'지난주는 더웠어요','Giữ dạng quá khứ.']],
 [49,'lesson-b',['Chọn câu nói có gió thổi hôm nay, giữ đủ chủ ngữ.',['오늘 바람이 있었어요','어제 바람이 불어요','오늘 바람이 불어요'],2,'Giữ thời gian hôm nay và động từ thổi.']],
 [49,'review',['Ôn T12: '+tr('Hôm nay bà ở nhà. Đặt hôm nay trước chủ ngữ kính trọng, dùng từ nhà và động từ kính ngữ.'),'오늘 할머니께서 댁에 계세요','Tôn kính đúng người.']],
 [49,'review',['Ôn T12: '+tr('Tôi giới thiệu gia đình vào thứ hai. Giữ tôi làm chủ đề, thời điểm trước đối tượng.'),'저는 월요일에 가족을 소개해요','Ôn động từ giới thiệu.']],
 [49,'review',['Ôn T12: '+tr('Tất cả chúng tôi trò chuyện với nhau ở nhà. Viết chủ đề chúng tôi, rồi tất cả, nơi, lẫn nhau và cụm 이야기를 해요.'),'우리는 모두 집에서 서로 이야기를 해요','Giữ cả tất cả và lẫn nhau.']],
 [50,'lesson-a',[tr('Mưa rơi hôm nay. Thời điểm trước chủ ngữ, dùng động từ 내리다.'),'오늘 비가 내려요','Giữ mưa và động từ rơi.']],
 [50,'lesson-a',[tr('Trời quang vào mùa thu. Đặt mùa trước, dùng tiểu từ thời gian.'),'가을에 맑아요','Giữ mùa và hiện tại.']],
 [50,'lesson-a',['Chọn câu nói tuyết rơi hôm qua, dùng 내리다.',['어제 비가 내렸어요','어제 눈이 내렸어요','오늘 눈이 내려요'],1,'Giữ tuyết và mốc quá khứ.']],
 [50,'lesson-a',['Có mây hôm nay. Chọn đúng câu, không tự kết luận mưa.',['오늘 비가 와요','오늘은 맑아요','오늘 구름이 있어요'],2,'Mây không tự xác nhận mưa.']],
 [50,'lesson-b',[tr('Chiếc ô to. Lấy chiếc ô làm chủ đề.'),'우산은 커요','크다 thành 커요.']],
 [50,'lesson-b',[tr('Tôi đã buồn hôm qua. Giữ tôi làm chủ đề, thời gian sau chủ đề.'),'저는 어제 슬펐어요','Giữ buồn và quá khứ.']],
 [50,'lesson-b',['Chọn câu nói ảnh đã đẹp hôm qua, lấy ảnh làm chủ đề.',['사진은 어제 예뻤어요','사진은 오늘 예뻐요','사진은 어제 컸어요'],0,'Giữ đẹp thay vì to.']],
 [50,'review',['Ôn ngày 49: '+tr('Tôi gặp bạn vào mùa xuân. Giữ tôi làm chủ đề.'),'저는 봄에 친구를 만나요','Ôn mùa trong cụm thời gian.']],
 [50,'review',['Ôn ngày 49: '+tr('Hôm qua gió đã thổi. Thời gian trước chủ ngữ.'),'어제 바람이 불었어요','Giữ quá khứ 불었어요.']],
 [50,'review',['Ôn T12: '+tr('Tất cả chúng tôi trò chuyện với nhau ở trường. Viết chủ đề chúng tôi, rồi tất cả, nơi, lẫn nhau và cụm 이야기를 해요.'),'우리는 모두 학교에서 서로 이야기를 해요','Ôn cả 모두 và 서로 ở ngữ cảnh mới.']],
 [51,'lesson-a',[tr('Trời nhiều mây nhưng lạnh. Viết một câu theo đúng thứ tự.'),'흐리지만 추워요','Giữ gốc 흐리 trước 지만.']],
 [51,'lesson-a',[tr('Trời nóng nhưng khô. Viết một câu theo đúng thứ tự.'),'덥지만 건조해요','Không dùng 더워지만.']],
 [51,'lesson-a',['Chọn câu nói trời ẩm nhưng ấm.',['습하지만 따뜻해요','습해요지만 따뜻해요','습하지만 추워요'],0,'Giữ gốc và nghĩa hai vế.']],
 [51,'lesson-a',['Chọn câu nói không khí tốt hôm nay, lấy không khí làm chủ đề.',['공기는 어제 좋았어요','공기는 오늘 좋아요','공기는 오늘 나빠요'],1,'Giữ thời điểm và nghĩa tốt.']],
 [51,'lesson-b',[tr('Tôi thấy người tuyết vào mùa đông. Giữ tôi làm chủ đề, thời gian trước đối tượng.'),'저는 겨울에 눈사람을 봐요','Không đổi người tuyết thành tuyết rơi.']],
 [51,'lesson-b',[tr('Tôi đã ngắm lá đổi màu hôm qua. Giữ tôi làm chủ đề, thời gian trước đối tượng.'),'저는 어제 단풍을 봤어요','Giữ quá khứ xem.']],
 [51,'lesson-b',['Chọn câu hoa nở vào mùa xuân, dùng dạng đầy đủ hiện tại.',['겨울에 꽃이 피어요','봄에 눈이 쌓여요','봄에 꽃이 피어요'],2,'Giữ hoa, mùa xuân và hiện tại.']],
 [51,'review',['Ôn ngày 50: '+tr('Hôm qua mưa đã rơi. Thời gian trước chủ ngữ, dùng 내리다.'),'어제 비가 내렸어요','Ôn mưa và quá khứ rơi.']],
 [51,'review',['Ôn ngày 50: '+tr('Bạn tôi đã bận hôm qua. Dùng 친구 làm chủ đề, thời gian sau chủ đề.'),'친구는 어제 바빴어요','Ôn dạng quá khứ của 바쁘다.']],
 [51,'review',['Ôn ngày 49: '+tr('Trời ấm vào mùa thu. Đặt mùa trước, dùng tiểu từ thời gian.'),'가을에 따뜻해요','Ôn ấm khác mát.']],
 [52,'lesson-a',[tr('Tôi mặc áo khoác vào mùa đông. Giữ tôi làm chủ đề, mùa trước đối tượng, dùng 외투.'),'저는 겨울에 외투를 입어요','Ghép áo với mặc.']],
 [52,'lesson-a',[tr('Tôi đeo găng tay vào mùa đông. Giữ tôi làm chủ đề, mùa trước đối tượng.'),'저는 겨울에 장갑을 껴요','Ghép găng tay với 끼다.']],
 [52,'lesson-a',['Chọn câu nói tôi đã quàng khăn tuần trước, giữ tôi làm chủ đề.',['저는 지난주에 목도리를 둘렀어요','저는 지난주에 목도리를 입었어요','저는 지난주에 목도리를 둘러요'],0,'Giữ quàng và quá khứ.']],
 [52,'lesson-a',['Chọn câu nói đã mặc đồ bên ngoài hôm qua, có chủ đề tôi và 겉옷.',['저는 어제 외투를 입었어요','저는 어제 겉옷을 입었어요','저는 오늘 겉옷을 입어요'],1,'Giữ đúng danh từ được yêu cầu và mốc quá khứ.']],
 [52,'lesson-b',[tr('Theo bảng thứ hai, nhiệt độ thấp nhất ở Seoul là bao nhiêu? Viết Seoul với 의, nhiệt độ thấp nhất làm chủ đề, câu đầy đủ và số Hán-Hàn.'),'서울의 최저 기온은 영하 이 도예요','Giữ địa điểm, nhãn thấp nhất và dấu âm.',undefined,secondCard]],
 [52,'lesson-b',[tr('Theo bảng thứ hai, nhiệt độ cao nhất ở Busan là bao nhiêu? Viết Busan với 의, nhiệt độ cao nhất làm chủ đề, câu đầy đủ và số Hán-Hàn.'),'부산의 최고 기온은 영상 십팔 도예요','Không lấy số thấp nhất hoặc số của Seoul.',undefined,secondCard]],
 [52,'lesson-b',['Theo ghi chú thứ hai, chọn câu đầy đủ về hiện tượng ngày mai.',['내일 전국에 비가 와요','내일 이 지역에 구름이 있어요','내일 전국에 눈이 와요'],2,'Giữ ngày mai, toàn quốc và tuyết.',secondNote]],
 [52,'lesson-b',['Theo ghi chú thứ hai, chọn câu đầy đủ về hiện tượng thứ bảy.',['토요일에 태풍이 와요','금요일에 태풍이 와요','토요일에 장마가 있어요'],0,'Giữ đúng ngày và hiện tượng.',secondNote]],
 [52,'review',['Ôn ngày 49: '+tr('Tôi học tiếng Hàn vào mùa hè. Giữ tôi làm chủ đề, thời gian trước đối tượng học.'),'저는 여름에 한국어를 공부해요','Ôn mùa hè và hoạt động.']],
 [52,'review',['Ôn ngày 49: '+tr('Hôm qua trời mát. Lấy hôm qua làm chủ đề.'),'어제는 시원했어요','Ôn mát ở quá khứ.']],
 [52,'review',['Ôn ngày 49: '+tr('Trời nóng vào mùa hè. Đặt mùa trước, dùng tiểu từ thời gian.'),'여름에 더워요','Ôn từ mùa và dạng 더워요.']],
 [52,'review',['Ôn ngày 50: '+tr('Tuyết rơi vào mùa đông. Thời gian trước chủ ngữ, dùng 내리다.'),'겨울에 눈이 내려요','Giữ tuyết và động từ rơi.']],
 [52,'review',['Ôn ngày 50: '+tr('Tôi đã đau đầu hôm qua. Giữ tôi làm chủ đề, thời gian trước bộ phận đầu.'),'저는 어제 머리가 아팠어요','Ôn dạng quá khứ 아팠어요.']],
 [52,'review',['Ôn ngày 50: '+tr('Tôi đã vui mừng vào thứ hai. Giữ tôi làm chủ đề, thời gian sau chủ đề.'),'저는 월요일에 기뻤어요','Giữ cảm xúc và đúng ngày.']],
 [52,'review',['Ôn ngày 51: '+tr('Trời lạnh nhưng khô. Viết một câu, đúng thứ tự.'),'춥지만 건조해요','Giữ gốc 춥 trước 지만.']],
 [52,'review',['Ôn ngày 51: '+tr('Tôi đã thấy người tuyết hôm qua. Giữ tôi làm chủ đề, thời gian trước đối tượng.'),'저는 어제 눈사람을 봤어요','Ôn đối tượng quan sát và quá khứ.']],
 [52,'review',['Ôn ngày 51: '+tr('Hoa anh đào đã nở hôm qua. Thời gian trước chủ ngữ, dùng quá khứ.'),'어제 벚꽃이 피었어요','Dạng rút gọn 폈어요 cũng đúng trong tự viết.']],
 [52,'review',['Ôn T12: '+tr('Hôm nay ông đang ngủ. Thời gian trước chủ ngữ kính trọng, dùng động từ ngủ kính ngữ.'),'오늘 할아버지께서 주무세요','Ôn chủ thể được tôn kính.']],
 [52,'review',['Ôn T12: '+tr('Dạo này tôi dùng bữa ở trường. Đặt dạo này trước chủ đề tôi, dùng 식사하다.'),'요즘 저는 학교에서 식사해요','Không tự tôn kính mình.']],
 [52,'review',['Ôn T12: '+tr('Gia đình tôi tụ họp cùng nhau mỗi năm. Dùng 우리 가족 làm chủ đề, mỗi năm trước cùng nhau.'),'우리 가족은 매년 함께 모여요','Ôn tụ họp, mỗi năm và cùng nhau.']],
];
export const {unit,rawLessons,lessons,schedule,assessments,tests,quests,days}=buildTopikUnit({
 file:'languages/ko/src/content/topik1/u13.ts',id:'ko:unit:t13',order:13,startDay:49,title:'Thời tiết và mùa',en:'Weather and seasons',icon:'🌤️',authoredAt:'2026-12-02T00:00:00.000Z',
 schedule:[
  {day:49,mainLessons:['t13-seasons','t13-hot-cold'],sideQuests:[],test:{slug:'t13-day49',kind:'daily',warmUp:false,reviewVocabIds:[]}},
  {day:50,mainLessons:['t13-rain-snow','t13-eu-adjectives'],sideQuests:[],test:{slug:'t13-day50',kind:'daily',warmUp:false,reviewVocabIds:[]}},
  {day:51,mainLessons:['t13-contrast','t13-season-scenes'],sideQuests:[],test:{slug:'t13-day51',kind:'daily',warmUp:false,reviewVocabIds:[]}},
  {day:52,mainLessons:['t13-weather-clothes','t13-forecast'],sideQuests:[],test:{slug:'t13-day52',kind:'unit',warmUp:false,reviewVocabIds:[]}},
 ],
 goals:['Nói về mùa và thời tiết với các dạng chia đã học.','Đối chiếu hai thông tin bằng 지만, chọn động từ đúng với trang phục.','Đọc dự báo, giữ đúng nơi, ngày và dấu nhiệt độ.'],specs,grammar:t13GrammarManifest,assessment,
 aliases:[['피어요','펴요'],['피었어요','폈어요'],['계세요','계셔요'],['주무세요','주무셔요'],['봤어요','보았어요']],
});
export default {unit,lessons,quests,assessments,days,tests} satisfies UnitContent;
