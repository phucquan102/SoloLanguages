import type { GrammarRow, Topik1VocabRow } from './topik1.ts';

const unitId = 'ko:unit:t10';
export const t10Slugs = ['morning','home','sequence','time-range','frequency','bathroom','leisure','my-day'] as const;
type Slug = typeof t10Slugs[number];
type Model = readonly [string,string];
export const t10Examples: Record<Slug, readonly Model[]> = {
  morning: [
    ['저는 일곱 시에 일어나요','Tôi dậy lúc bảy giờ.'], ['밤 열한 시에 자요','Tôi ngủ lúc mười một giờ đêm.'],
    ['아침에 씻어요','Tôi tắm rửa buổi sáng.'], ['세수해요. 양치해요. 샤워해요','Tôi rửa mặt. Tôi đánh răng. Tôi tắm vòi sen.'],
  ],
  home: [
    ['저는 집에서 청소해요','Tôi dọn dẹp ở nhà.'], ['주말에 빨래해요','Tôi giặt quần áo vào cuối tuần.'],
    ['요리해요. 설거지해요','Tôi nấu ăn. Tôi rửa bát.'], ['집에서 쉬어요. 공원에서 산책해요','Tôi nghỉ ở nhà. Tôi đi dạo ở công viên.'],
  ],
  sequence: [
    ['아침밥을 먹고 출근해요','Tôi ăn sáng rồi đi làm.'], ['퇴근하고 저녁밥을 먹어요','Tôi tan làm rồi ăn tối.'],
    ['점심밥을 먹고 쉬어요','Tôi ăn trưa rồi nghỉ.'], ['준비하고 학교에 가요','Tôi chuẩn bị rồi đến trường.'],
  ],
  'time-range': [
    ['수업 시간은 아홉 시부터 열두 시까지예요','Giờ học từ chín giờ đến mười hai giờ.'],
    ['점심시간은 열두 시부터 한 시까지예요','Giờ nghỉ trưa từ mười hai giờ đến một giờ.'],
    ['영업시간은 오전 열 시부터 오후 여섯 시까지예요','Giờ mở cửa từ mười giờ sáng đến sáu giờ chiều.'],
    ['이것은 오늘의 일과예요. 하루에 휴식 시간이 있어요','Đây là lịch sinh hoạt hôm nay. Trong một ngày có thời gian nghỉ.'],
  ],
  frequency: [
    ['저는 자주 산책해요','Tôi thường đi dạo.'], ['가끔 집에서 요리해요','Thỉnh thoảng tôi nấu ăn ở nhà.'],
    ['저는 항상 일찍 자요','Tôi luôn ngủ sớm.'], ['보통 일곱 시에 일어나요. 오늘은 늦게 일어나요','Thường tôi dậy lúc bảy giờ. Hôm nay tôi dậy muộn.'],
  ],
  bathroom: [
    ['칫솔하고 치약이 있어요','Có bàn chải và kem đánh răng.'], ['수건은 세면대에 있어요','Khăn ở chậu rửa mặt.'],
    ['샴푸하고 빗이 있어요','Có dầu gội và lược.'], ['저는 머리를 감아요','Tôi gội đầu.'],
  ],
  leisure: [
    ['저는 인터넷에서 뉴스를 봐요','Tôi xem tin tức trên Internet.'], ['제 취미는 게임이에요','Sở thích của tôi là chơi trò chơi.'],
    ['주말에 독서해요','Tôi đọc sách vào cuối tuần.'], ['휴가에 집에서 쉬어요','Trong kỳ nghỉ phép tôi nghỉ ở nhà.'],
  ],
  'my-day': [
    ['저는 일찍 자요. 이것은 제 생활 습관이에요','Tôi ngủ sớm. Đây là thói quen sinh hoạt của tôi.'],
    ['계획표하고 일정표가 있어요','Có bảng kế hoạch và bảng lịch trình.'],
    ['저는 매일 일기를 써요','Tôi viết nhật ký mỗi ngày.'], ['침대에 알람이 있어요','Có đồng hồ báo thức trên giường.'],
  ],
};
/** Explicit polite, formal-statement, formal-question and casual forms; no guessed conjugations. */
export const t10VerbForms = [
  ['감다','감아요','감습니다','감습니까','감아'],
  ['일어나다','일어나요','일어납니다','일어납니까','일어나'], ['자다','자요','잡니다','잡니까','자'],
  ['씻다','씻어요','씻습니다','씻습니까','씻어'], ['세수하다','세수해요','세수합니다','세수합니까','세수해'],
  ['양치하다','양치해요','양치합니다','양치합니까','양치해'], ['샤워하다','샤워해요','샤워합니다','샤워합니까','샤워해'],
  ['청소하다','청소해요','청소합니다','청소합니까','청소해'], ['빨래하다','빨래해요','빨래합니다','빨래합니까','빨래해'],
  ['요리하다','요리해요','요리합니다','요리합니까','요리해'], ['설거지하다','설거지해요','설거지합니다','설거지합니까','설거지해'],
  ['쉬다','쉬어요','쉽니다','쉽니까','쉬어'], ['산책하다','산책해요','산책합니다','산책합니까','산책해'],
  ['출근하다','출근해요','출근합니다','출근합니까','출근해'], ['퇴근하다','퇴근해요','퇴근합니다','퇴근합니까','퇴근해'],
  ['준비하다','준비해요','준비합니다','준비합니까','준비해'], ['독서하다','독서해요','독서합니다','독서합니까','독서해'],
].map(([lemma,polite,formal,formalQuestion,casual])=>({lemma:lemma!,polite:polite!,formal:formal!,formalQuestion:formalQuestion!,casual:casual!}));
type Word = readonly [rr:string,head:string,meaning:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],model:number,reading?:string];
const words: Record<Slug,readonly Word[]> = {
 morning:[['ireonada','일어나다','thức dậy','verb','native',0,'이러나다'],['jada','자다','ngủ','verb','native',1],['ssitda','씻다','rửa, tắm rửa','verb','native',2,'씯따'],['sesuhada','세수하다','rửa mặt','verb','mixed',3],['yangchihada','양치하다','đánh răng','verb','mixed',3],['syawohada','샤워하다','tắm vòi sen','verb','mixed',3]],
 home:[['cheongsohada','청소하다','dọn dẹp','verb','mixed',0],['ppallaehada','빨래하다','giặt quần áo','verb','native',1],['yorihada','요리하다','nấu ăn','verb','mixed',2],['seolgeojihada','설거지하다','rửa bát','verb','native',2],['swida','쉬다','nghỉ ngơi','verb','native',3],['sanchaekhada','산책하다','đi dạo','verb','mixed',3,'산채카다']],
 sequence:[['chulgeunhada','출근하다','đi làm','verb','mixed',0],['toegeunhada','퇴근하다','tan làm, rời nơi làm việc','verb','mixed',1],['junbihada','준비하다','chuẩn bị','verb','mixed',3],['achimbap','아침밥','bữa cơm sáng','noun','native',0,'아침빱'],['jeomsimbap','점심밥','bữa cơm trưa','noun','mixed',2,'점심빱'],['jeonyeokbap','저녁밥','bữa cơm tối','noun','native',1,'저녁빱']],
 'time-range':[['sueopsigan','수업 시간','giờ học','phrase','sino',0,'수업 씨간'],['jeomsimsigan','점심시간','giờ nghỉ trưa','noun','sino',1,'점심씨간'],['yeongeopsigan','영업시간','giờ mở cửa kinh doanh','noun','sino',2,'영업씨간'],['hyusik','휴식','sự nghỉ ngơi','noun','sino',3],['ilgwa','일과','công việc, sinh hoạt trong ngày','noun','sino',3,'일꽈'],['haru','하루','một ngày','noun','native',3]],
 frequency:[['jaju','자주','thường xuyên','adverb','native',0],['gakkeum','가끔','thỉnh thoảng','adverb','native',1],['hangsang','항상','luôn luôn','adverb','sino',2],['botong','보통','thường, thông thường','adverb','sino',3],['iljjik','일찍','sớm','adverb','native',2],['neutge','늦게','muộn (dạng dùng với động từ)','adverb','native',3,'늗께']],
 bathroom:[['chitsol','칫솔','bàn chải đánh răng','noun','mixed',0,'칟쏠'],['chiyak','치약','kem đánh răng','noun','sino',0],['sugeon','수건','khăn lau','noun','sino',1],['semyeondae','세면대','chậu rửa mặt','noun','sino',1],['syampu','샴푸','dầu gội','noun','loan',2],['bit','빗','lược','noun','native',2,'빋'],['meori','머리','đầu, tóc','noun','native',3],['gamda','감다','gội đầu','verb','native',3,'감따']],
 leisure:[['nyuseu','뉴스','tin tức','noun','loan',0],['inteonet','인터넷','Internet','noun','loan',0,'인터넫'],['geim','게임','trò chơi','noun','loan',1],['chwimi','취미','sở thích','noun','sino',1],['dokseohada','독서하다','đọc sách','verb','mixed',2,'독써하다'],['hyuga','휴가','kỳ nghỉ phép','noun','sino',3]],
 'my-day':[['saenghwal','생활','sinh hoạt, cuộc sống','noun','sino',0],['seupgwan','습관','thói quen','noun','sino',0,'습꽌'],['gyehoekpyo','계획표','bảng kế hoạch','noun','sino',1],['iljeongpyo','일정표','bảng lịch trình','noun','sino',1,'일쩡표'],['ilgi','일기','nhật ký','noun','sino',2],['allam','알람','chuông hoặc đồng hồ báo thức','noun','loan',3],['chimdae','침대','giường','noun','sino',3]],
};
export const t10Rows: readonly Topik1VocabRow[] = t10Slugs.flatMap(slug => words[slug].map(([romanization,hangul,meaning,pos,origin,model,pronunciation])=>{
 const [ko,vi]=t10Examples[slug][model]!;
 const form=t10VerbForms.find(row=>row.lemma===hangul);
 return {id:`ko:vocab:${romanization}`,unitId,lessonSlug:`t10-${slug}`,hangul,romanization:hangul==='산책하다'?'sanchaekada':romanization,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(form?{surfaceForms:[form.polite,...(slug==='sequence'?[hangul.slice(0,-1)+'고']:[])]}:{})};
}));
const grammar: Record<Slug,readonly [string,string,readonly string[]]> = {
 morning:['Giờ + 에 + động từ sinh hoạt dạng 아요/어요','nói giờ thức dậy và ngủ',[]],
 home:['Nơi + 에서 + động từ việc nhà','kể sinh hoạt tại nhà',[]],
 sequence:['Gốc động từ + 고 + động từ cuối câu dạng 요','nối các hành động, kể theo trình tự trong ngữ cảnh',['고']],
 'time-range':['Mốc thời gian + 부터; mốc kết thúc + 까지','nêu khoảng thời gian',['부터','까지','까지예요']],
 frequency:['자주 / 가끔 / 항상 / 보통 + động từ','nói tần suất; 일찍 / 늦게 chỉ sớm và muộn',[]],
 bathroom:['N하고 N이/가 있어요; N은/는 nơi + 에 있어요','nhận diện đồ dùng và nói vị trí',[]],
 leisure:['Tần suất + động từ; 취미는 N이에요/예요','nói hoạt động lúc rảnh',[]],
 'my-day':['Giờ + 에; từ tần suất; động từ + 고','đọc và kể một lịch sinh hoạt ngắn',[]],
};
export const t10GrammarManifest: readonly GrammarRow[] = t10Slugs.map(slug=>({id:`ko:grammar:t10-${slug}`,unitId,lessonSlug:`t10-${slug}`,pattern:grammar[slug][0],gloss:{vi:grammar[slug][1]},forms:grammar[slug][2]}));
