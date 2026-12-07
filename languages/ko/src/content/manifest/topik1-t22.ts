/** Original phone literacy and elementary enrichment.
 * Supplied textbook printed174/194/294; KRdict 끊다62839, 잘못62478.
 * NIKL Q&A312491: technical term 문자 메시지 may be spaced or joined.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
export const t22Slugs=['phone-words','messages','choices','commitments','activities','listen-phone','read-messages','consolidation'] as const;
type Slug=typeof t22Slugs[number];
export const t22Examples:Record<Slug,readonly (readonly[string,string])[]>={
 'phone-words':[['여보세요','A lô.'],['지금 통화해요. 통화가 가능해요','Bây giờ tôi nói chuyện điện thoại. Có thể thực hiện cuộc gọi.'],['휴대전화로 전화해요','Tôi gọi bằng điện thoại di động.'],['문자 메시지를 보내요','Tôi gửi tin nhắn văn bản.'],['메시지를 읽어요','Tôi đọc tin nhắn/lời nhắn.']],
 messages:[['전화를 연결해요','Tôi kết nối cuộc gọi.'],['메시지를 남겨요','Tôi để lại lời nhắn.'],['전화를 끊어요','Tôi kết thúc cuộc gọi.'],['잠깐 기다리세요. 다시 전화해요','Xin đợi một lát. Tôi gọi lại.'],['전화번호를 잘못 썼어요','Tôi đã viết nhầm số điện thoại.']],
 choices:[['물 마실래요?','Bạn có muốn uống nước không?'],['저는 차를 마실래요','Tôi chọn uống trà.'],['책을 읽을래요','Tôi muốn/chọn đọc sách.'],['가방을 만들래요','Tôi chọn làm túi.']],
 commitments:[['제가 책을 가져가겠어요','Tôi sẽ mang sách đi.'],['제가 메시지를 보내겠어요','Tôi sẽ gửi tin nhắn.'],['제가 내용을 확인하겠어요','Tôi sẽ kiểm tra nội dung.'],['제가 한국어를 듣겠어요','Tôi sẽ nghe tiếng Hàn.']],
 activities:[['제 취미는 책 읽기예요','Sở thích của tôi là đọc sách.'],['제 취미는 음악 듣기예요','Sở thích của tôi là nghe nhạc.'],['저는 공원에서 걷는 것을 좋아해요','Tôi thích việc đi bộ ở công viên.'],['저는 빵을 만드는 것을 좋아해요','Tôi thích làm bánh mì.']],
 'listen-phone':[['민수 씨하고 통화하고 싶어요','Tôi muốn nói chuyện điện thoại với Minsu.'],['잠깐 기다리세요','Xin đợi một lát.'],['메시지를 남기세요','Xin để lại lời nhắn.'],['제가 다시 전화하겠어요','Tôi sẽ gọi lại.']],
 'read-messages':[['문자 메시지를 확인해요','Tôi kiểm tra tin nhắn văn bản.'],['오늘은 통화가 어려워요','Hôm nay khó thực hiện cuộc gọi.'],['저녁에 다시 전화하려고 해요','Tôi định gọi lại buổi tối.'],['전화를 끊고 메시지를 써요','Tôi kết thúc cuộc gọi rồi viết lời nhắn.']],
 consolidation:[['친구한테 문자 메시지를 보내려고 해요','Tôi định gửi tin nhắn văn bản cho bạn.'],['저는 지금 통화할래요','Tôi muốn/chọn nói chuyện điện thoại bây giờ.'],['제가 다시 연결하겠어요','Tôi sẽ kết nối lại.'],['제 취미는 편지 쓰기예요','Sở thích của tôi là viết thư.']],
};
export const t22OwnForms=[['통화하다','통화해요','통화했어요','통화합니다','통화합니까',0],['연결하다','연결해요','연결했어요','연결합니다','연결합니까',1],['남기다','남겨요','남겼어요','남깁니다','남깁니까',1],['끊다','끊어요','끊었어요','끊습니다','끊습니까',1]].map(([lemma,polite,past,formal,formalQuestion,at])=>({lemma:lemma as string,polite:polite as string,past:past as string,formal:formal as string,formalQuestion:formalQuestion as string,at:at as number}));
const volition=[['가다','갈래요'],['먹다','먹을래요'],['마시다','마실래요'],['읽다','읽을래요'],['만들다','만들래요'],['듣다','들을래요'],['통화하다','통화할래요'],['보내다','보낼래요']];
const willing=[['가져가다','가져가겠어요'],['보내다','보내겠어요'],['확인하다','확인하겠어요'],['듣다','듣겠어요'],['전화하다','전화하겠어요'],['연결하다','연결하겠어요'],['남기다','남기겠어요'],['쓰다','쓰겠어요']];
const nominal=[['읽다','읽기'],['읽다','읽기예요'],['듣다','듣기'],['듣다','듣기예요'],['걷다','걷는'],['만들다','만드는'],['쓰다','쓰기'],['쓰다','쓰기예요'],['남기다','남기기']];
export const t22ConstructedForms=[...t22OwnForms.map(f=>({lemma:f.lemma,form:f.polite.slice(0,-1),at:f.at})),{lemma:'전화하다',form:'전화해',at:1},{lemma:'전화하다',form:'전화하세요',at:1},{lemma:'보내다',form:'보내',at:1},{lemma:'보내다',form:'보내세요',at:1},{lemma:'확인하다',form:'확인하려고',at:3},...volition.map(([lemma,form])=>({lemma:lemma!,form:form!,at:2})),...willing.flatMap(([lemma,form])=>[{lemma:lemma!,form:form!,at:3},{lemma:lemma!,form:form!.slice(0,-2)+'습니다',at:3}]),...nominal.map(([lemma,form])=>({lemma:lemma!,form:form!,at:4})),{lemma:'전화하다',form:'전화하려고',at:0},{lemma:'연결하다',form:'연결하려고',at:1},{lemma:'남기다',form:'남기려고',at:1}];
type Word=readonly[slug:string,ko:string,meaning:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],example:number,pronunciation?:string];
const words:Partial<Record<Slug,readonly Word[]>>={
 'phone-words':[['yeoboseyo','여보세요','a lô (mở lời khi gọi điện)','phrase','native',0],['tonghwa','통화','cuộc nói chuyện qua điện thoại','noun','sino',1],['tonghwahada','통화하다','nói chuyện qua điện thoại','verb','mixed',1],['hyudaejeonhwa','휴대전화','điện thoại di động','noun','sino',2],['munja-mesiji','문자 메시지','tin nhắn văn bản','noun','mixed',3,'문짜 메시지'],['mesiji','메시지','tin nhắn, lời nhắn','noun','loan',4]],
 messages:[['yeongyeolhada','연결하다','kết nối (cuộc gọi/người/vật theo ngữ cảnh)','verb','mixed',0],['namgida','남기다','để lại (lời nhắn, đồ vật...)','verb','native',1],['kkeunta','끊다','cắt, ngắt; kết thúc cuộc gọi','verb','native',2,'끈타'],['dasi','다시','lại, lần nữa','adverb','native',3],['jamkkan','잠깐','một lát, một chốc','adverb','native',3],['jalmot','잘못','nhầm, sai cách','adverb','native',4,'잘몯']],
};
export const t22Rows:readonly Topik1VocabRow[]=t22Slugs.flatMap(slug=>(words[slug]??[]).map(([id,hangul,meaning,pos,origin,index,pronunciation])=>{
 const [ko,vi]=t22Examples[slug][index]!,own=t22OwnForms.find(f=>f.lemma===hangul);
 return {id:`ko:vocab:${id}`,unitId:'ko:unit:t22',lessonSlug:`t22-${slug}`,hangul,romanization:id==='munja-mesiji'?'munja mesiji':id==='kkeunta'?'kkeunta':id,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(own?{surfaceForms:[own.polite,own.past]}:{})};
}));
const patterns=['Gọi điện: 여보세요, 통화, 통화하다, 휴대전화, 문자 메시지, 메시지.','Kết nối/để lại/ngắt cuộc gọi: 연결하다, 남기다, 끊다; 다시, 잠깐, 잘못.','Chọn/ý muốn với người quen: 마실래요, 읽을래요, 만들래요; không mặc định dùng với mọi cấp trên.','Ý chí người nói: 가져가겠어요, 보내겠어요, 확인하겠어요, 듣겠어요.','Gọi tên hoạt động: 읽기예요, 듣기예요; 걷는 것을/만드는 것을 좋아해요.','Ôn nghe phản hồi phù hợp trong cuộc gọi.','Ôn đọc người nhận, giờ gọi lại và việc gửi/để lời nhắn.','Ôn tự chọn, nhận làm, ý định và tên hoạt động.'];
const forms=[['여보세요'],[],['마실래요','읽을래요','만들래요'],['가져가겠어요','보내겠어요','확인하겠어요','듣겠어요'],['읽기예요','듣기예요','걷는','만드는','것을'],[],[],[]];
export const t22GrammarManifest:readonly GrammarRow[]=t22Slugs.map((slug,i)=>({id:`ko:grammar:t22-${slug}`,unitId:'ko:unit:t22',lessonSlug:`t22-${slug}`,pattern:patterns[i]!,forms:forms[i]!,gloss:{vi:patterns[i]!}}));
