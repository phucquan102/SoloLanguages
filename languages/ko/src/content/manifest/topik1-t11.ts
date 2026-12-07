import type { GrammarRow, Topik1VocabRow } from './topik1.ts';

const unitId='ko:unit:t11';
export const t11Slugs=['past-a','past-eo','past-hada','past-short','also-subject','also-object','past-negative','weekend-diary'] as const;
type Slug=typeof t11Slugs[number];
export const t11Examples:Record<Slug,readonly (readonly [string,string])[]>={
 'past-a':[['저는 어젯밤에 일찍 잤어요','Tôi đã ngủ sớm tối qua.'],['지난주에 친구를 만났어요','Tôi đã gặp bạn tuần trước.'],['지난달에 한국에 갔어요','Tôi đã đến Hàn Quốc tháng trước.'],['작년에 일본에 갔어요. 올해 그날의 사진을 봐요','Năm ngoái tôi đã đến Nhật. Năm nay tôi xem ảnh của ngày đó.']],
 'past-eo':[['저는 소포를 받았어요','Tôi đã nhận bưu kiện.'],['물병을 받았어요. 책갈피가 있어요','Tôi đã nhận bình nước. Có dấu trang.'],['봉지가 있었어요','Đã có túi.'],['기록을 읽었어요','Tôi đã đọc bản ghi.']],
 'past-hada':[['지난주에 쇼핑했어요. 여행했어요','Tuần trước tôi đã đi mua sắm. Tôi đã đi du lịch.'],['박물관에서 구경했어요','Tôi đã tham quan ở bảo tàng.'],['등산했어요. 친구를 방문했어요','Tôi đã đi leo núi. Tôi đã đến thăm bạn.'],['한국어를 연습했어요','Tôi đã luyện tiếng Hàn.']],
 'past-short':[['저는 한국어를 배웠어요','Tôi đã học tiếng Hàn.'],['도서관에서 책을 빌렸어요','Tôi đã mượn sách ở thư viện.'],['영화관에서 영화를 봤어요. 동영상을 봤어요','Tôi đã xem phim ở rạp. Tôi đã xem video.'],['공연을 봤어요. 전시회를 봤어요','Tôi đã xem buổi biểu diễn. Tôi đã xem triển lãm.'],['어제 여기에 왔어요. 물을 마셨어요. 일기를 썼어요','Hôm qua tôi đã đến đây. Tôi đã uống nước. Tôi đã viết nhật ký.']],
 'also-subject':[['친구가 축제에 갔어요. 저도 갔어요','Bạn đã đến lễ hội. Tôi cũng đã đến.'],['우리 팀도 운동회에 갔어요','Đội của chúng tôi cũng đã đến hội thể thao.'],['동아리 모임이 있었어요. 행사도 있었어요','Đã có buổi họp câu lạc bộ. Cũng đã có sự kiện.'],['저도 친구를 만났어요','Tôi cũng đã gặp bạn.']],
 'also-object':[['입장권을 샀어요. 기념품도 샀어요','Tôi đã mua vé vào cửa. Tôi cũng mua quà lưu niệm.'],['편지를 읽었어요. 안내문도 읽었어요','Tôi đã đọc thư. Tôi cũng đọc bản hướng dẫn.'],['엽서를 샀어요. 간식도 샀어요','Tôi đã mua bưu thiếp. Tôi cũng mua đồ ăn nhẹ.'],['김밥을 먹었어요. 도시락도 먹었어요','Tôi đã ăn cơm cuộn. Tôi cũng ăn cơm hộp.']],
 'past-negative':[['저는 어제 운전하지 않았어요','Hôm qua tôi đã không lái xe.'],['전화하지 않았어요. 연락하지 않았어요','Tôi đã không gọi điện. Tôi đã không liên lạc.'],['예약하지 않았어요. 취소하지 않았어요','Tôi đã không đặt trước. Tôi đã không hủy.'],['약속하지 않았어요','Tôi đã không hứa.']],
 'weekend-diary':[['사진첩을 봤어요. 그날의 기억이 있어요','Tôi đã xem album ảnh. Tôi có ký ức về ngày đó.'],['제 경험을 썼어요. 제 이야기도 썼어요','Tôi đã viết trải nghiệm của mình. Tôi cũng viết câu chuyện của mình.'],['게시판에서 소식을 읽었어요','Tôi đã đọc tin trên bảng thông báo.'],['후기를 읽고 댓글도 읽었어요','Tôi đã đọc bài nhận xét rồi cũng đọc bình luận.']],
};
export interface PastForm {readonly lemma:string;readonly past:string;readonly at:number;readonly full?:string;readonly vocabHeadword?:string}
/** Explicit forms, introduced in a particular lesson. Do not add them to earlier units' surfaceForms. */
export const t11PastForms:readonly PastForm[]=[
 ...[['가다','갔어요'],['사다','샀어요'],['만나다','만났어요'],['자다','잤어요']].map(([lemma,past])=>({lemma:lemma!,past:past!,at:0})),
 ...[['먹다','먹었어요'],['읽다','읽었어요'],['입다','입었어요'],['씻다','씻었어요'],['쉬다','쉬었어요'],['받다','받았어요']].map(([lemma,past])=>({lemma:lemma!,past:past!,at:1})),
 {lemma:'있다',past:'있었어요',at:1,vocabHeadword:'있어요'},{lemma:'없다',past:'없었어요',at:1,vocabHeadword:'없어요'},
 ...['하다','공부하다','일하다','운동하다','수영하다','청소하다','빨래하다','요리하다','설거지하다','산책하다','출근하다','퇴근하다','준비하다','세수하다','양치하다','샤워하다','독서하다','쇼핑하다','여행하다','구경하다','등산하다','방문하다','연습하다'].map(lemma=>({lemma,past:lemma.slice(0,-2)+'했어요',full:lemma.slice(0,-2)+'하였어요',at:2})),
 {lemma:'보다',past:'봤어요',full:'보았어요',at:3},{lemma:'오다',past:'왔어요',at:3},{lemma:'마시다',past:'마셨어요',full:'마시었어요',at:3},
 {lemma:'배우다',past:'배웠어요',full:'배우었어요',at:3},{lemma:'빌리다',past:'빌렸어요',full:'빌리었어요',at:3},{lemma:'쓰다',past:'썼어요',at:3},
 ...['운전하다','전화하다','연락하다','예약하다','취소하다','약속하다'].map(lemma=>({lemma,past:lemma.slice(0,-2)+'했어요',full:lemma.slice(0,-2)+'하였어요',at:6})),
 {lemma:'않다',past:'않았어요',at:6},
];
/** Current forms for newly introduced verbs, authored independently of the past-form table. */
export const t11PresentForms:Readonly<Record<string,string>>={받다:'받아요',쇼핑하다:'쇼핑해요',여행하다:'여행해요',구경하다:'구경해요',등산하다:'등산해요',방문하다:'방문해요',연습하다:'연습해요',배우다:'배워요',빌리다:'빌려요',운전하다:'운전해요',전화하다:'전화해요',연락하다:'연락해요',예약하다:'예약해요',취소하다:'취소해요',약속하다:'약속해요'};
type Word=readonly [rr:string,head:string,meaning:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],model:number,reading?:string];
const words:Record<Slug,readonly Word[]>={
 'past-a':[['eojetbam','어젯밤','tối qua','noun','native',0,'어젣빰'],['jinanju','지난주','tuần trước','noun','mixed',1],['jinandal','지난달','tháng trước','noun','native',2],['jangnyeon','작년','năm ngoái','noun','sino',3,'장년'],['olhae','올해','năm nay','noun','native',3],['geunal','그날','ngày đó','noun','native',3]],
 'past-eo':[['batda','받다','nhận','verb','native',0,'받따'],['sopo','소포','bưu kiện','noun','sino',0],['mulbyeong','물병','bình đựng nước','noun','mixed',1,'물뼝'],['chaekgalpi','책갈피','dấu trang sách','noun','mixed',1,'책깔피'],['bongji','봉지','túi đựng','noun','sino',2],['girok','기록','bản ghi, ghi chép','noun','sino',3]],
 'past-hada':[['syopinghada','쇼핑하다','đi mua sắm','verb','mixed',0],['yeohaenghada','여행하다','đi du lịch','verb','mixed',0],['gugyeonghada','구경하다','tham quan, xem ngắm','verb','mixed',1],['deungsanhada','등산하다','đi leo núi','verb','mixed',2],['bangmunhada','방문하다','đến thăm','verb','mixed',2],['yeonseuphada','연습하다','luyện tập','verb','mixed',3,'연스파다']],
 'past-short':[['baeuda','배우다','học, học được','verb','native',0],['billida','빌리다','mượn','verb','native',1],['yeonghwagwan','영화관','rạp chiếu phim','noun','sino',2],['dongyeongsang','동영상','video','noun','sino',2],['gongyeon','공연','buổi biểu diễn','noun','sino',3],['jeonsihoe','전시회','triển lãm','noun','sino',3]],
 'also-subject':[['chukje','축제','lễ hội','noun','sino',0,'축쩨'],['tim','팀','đội, nhóm thi đấu','noun','loan',1],['undonghoe','운동회','hội thể thao','noun','sino',1],['dongari','동아리','câu lạc bộ','noun','native',2],['moim','모임','buổi gặp mặt, cuộc họp','noun','native',2],['haengsa','행사','sự kiện','noun','sino',2]],
 'also-object':[['ipjanggwon','입장권','vé vào cửa','noun','sino',0,'입짱꿘'],['ginyeompum','기념품','quà lưu niệm','noun','sino',0],['annaemun','안내문','bản hướng dẫn, thông báo hướng dẫn','noun','sino',1],['yeopseo','엽서','bưu thiếp','noun','sino',2,'엽써'],['gansik','간식','đồ ăn nhẹ','noun','sino',2],['dosirak','도시락','cơm hộp','noun','native',3]],
 'past-negative':[['unjeonhada','운전하다','lái xe','verb','mixed',0],['jeonhwahada','전화하다','gọi điện','verb','mixed',1],['yeollakhada','연락하다','liên lạc','verb','mixed',1,'열라카다'],['yeyakhada','예약하다','đặt trước','verb','mixed',2,'예야카다'],['chwisohada','취소하다','hủy','verb','mixed',2],['yaksokhada','약속하다','hứa, hẹn','verb','mixed',3,'약쏘카다']],
 'weekend-diary':[['sajincheop','사진첩','album ảnh','noun','sino',0],['gieok','기억','ký ức','noun','sino',0],['gyeongheom','경험','trải nghiệm','noun','sino',1],['iyagi','이야기','câu chuyện','noun','native',1],['gesipan','게시판','bảng thông báo','noun','sino',2],['sosik','소식','tin, tin tức','noun','sino',2],['hugi','후기','bài nhận xét sau trải nghiệm','noun','sino',3],['daetgeul','댓글','bình luận','noun','mixed',3,'댇끌']],
};
// Frozen ID seeds remain stable when a reference transcription is corrected.
const rrSoundChanges:Readonly<Record<string,string>>={연습하다:'yeonseupada',연락하다:'yeollakada',예약하다:'yeyakada',약속하다:'yaksokada'};
export const t11Rows:readonly Topik1VocabRow[]=t11Slugs.flatMap(slug=>words[slug].map(([romanization,hangul,meaning,pos,origin,model,pronunciation])=>{
 const [ko,vi]=t11Examples[slug][model]!;
 const present=t11PresentForms[hangul];
 const past=t11PastForms.find(row=>row.lemma===hangul);
 return{id:`ko:vocab:${romanization}`,unitId,lessonSlug:`t11-${slug}`,hangul,romanization:rrSoundChanges[hangul]??romanization,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(present?{surfaceForms:[present,...(past?[past.past,...(past.full?[past.full]:[])]:[]),...(slug==='past-negative'?[hangul.slice(0,-1)+'지']:[])]}:{})};
}));
const grammar:Record<Slug,readonly [string,string,readonly string[]]>={
 'past-a':['Gốc ㅏ/ㅗ + 았어요: 가다→갔어요, 사다→샀어요','kể việc đã làm với nhóm ㅏ/ㅗ',['갔어요','샀어요','만났어요','잤어요']],
 'past-eo':['Gốc khác ㅏ/ㅗ + 었어요: 먹다→먹었어요','kể việc đã làm và đã có/không có',['었어요']],
 'past-hada':['하다→했어요; 하였어요 là dạng đầy đủ','kể hoạt động với động từ 하다',['했어요']],
 'past-short':['보다→봤어요; 오다→왔어요; 마시다→마셨어요; 쓰다→썼어요','nhận diện các dạng quá khứ cần nhớ',['봤어요','왔어요','마셨어요','썼어요','배웠어요','빌렸어요']],
 'also-subject':['저도 / 친구도 + động từ; N도 있어요','thêm người hoặc sự việc tương tự',['도']],
 'also-object':['N도 먹었어요/샀어요/읽었어요; thay 을/를 bằng 도','thêm đối tượng được nhắc đến',[]],
 'past-negative':['안 + dạng quá khứ; gốc + 지 않았어요','nói việc đã không làm',['않았어요']],
 'weekend-diary':['Mốc quá khứ + động từ quá khứ; giữ đúng phạm vi 도','đọc nhật ký và kể cuối tuần',[]],
};
export const t11GrammarManifest:readonly GrammarRow[]=t11Slugs.map(slug=>({id:`ko:grammar:t11-${slug}`,unitId,lessonSlug:`t11-${slug}`,pattern:grammar[slug][0],gloss:{vi:grammar[slug][1]},forms:grammar[slug][2]}));
