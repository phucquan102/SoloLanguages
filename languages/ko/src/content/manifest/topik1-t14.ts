/** Original AI draft, checked against NIKL 2026-12-02.
 * Likes: NIKL teacher guide book_seq283/c_file_name38e55711-8548-4641-9548-71432a5dd11d_0.pdf p73.
 * Purpose of motion: book_seq294/c_file_name48c417c6-047f-48f4-88a7-959f28e5e0ad_0.pdf p80.
 * Proposals: book_seq295/c_file_namefbe8dc8b-5b54-46d0-96cb-229db3f23b4f_0.pdf p73.
 * 낚시하다: https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=56998
 * 듣다/ㄷ: https://www.korean.go.kr/kornorms/regltn/regltnView.do?regltn_code=0001&regltn_no=179
 * 초대장[초대짱]: KRdict ParaWordNo80507.
 * Finite irregular forms are explicit models; proposal endings do not mean every question about the future.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
const unitId='ko:unit:t14';
export const t14Slugs=['preferences','creative-hobbies','purpose-vowel','purpose-consonant','suggest-vowel','suggest-consonant','arrangements','club-notices'] as const;
type Slug=typeof t14Slugs[number];
export const t14Examples:Record<Slug,readonly (readonly [string,string])[]>={
 preferences:[['저는 음악을 좋아해요. 춤도 좋아해요','Tôi thích âm nhạc. Tôi cũng thích nhảy múa.'],['제 취미는 독서예요','Sở thích của tôi là đọc sách.'],['저는 그림을 좋아해요','Tôi thích tranh.'],['저는 게임을 싫어해요','Tôi không thích trò chơi.']],
 'creative-hobbies':[['저는 그림을 그려요','Tôi vẽ tranh.'],['저는 사진을 찍어요','Tôi chụp ảnh.'],['피아노를 쳐요. 기타도 쳐요','Tôi chơi piano. Tôi cũng chơi guitar.'],['음악을 들어요. 어제도 음악을 들었어요','Tôi nghe nhạc. Hôm qua tôi cũng đã nghe nhạc.']],
 'purpose-vowel':[['수영하러 수영장에 가요','Tôi đến bể bơi để bơi.'],['운동하러 체육관에 가요','Tôi đến nhà thi đấu để tập thể dục.'],['피아노를 치러 연습실에 가요','Tôi đến phòng luyện tập để chơi piano.'],['그림을 보러 미술관에 가요. 낚시하러 가요','Tôi đến bảo tàng mỹ thuật để xem tranh. Tôi đi câu cá.']],
 'purpose-consonant':[['공을 찾으러 운동장에 가요','Tôi đến sân vận động để tìm quả bóng.'],['김밥을 만들러 친구의 집에 가요','Tôi đến nhà bạn để làm cơm cuộn.'],['친구하고 놀러 가요','Tôi đi chơi với bạn.'],['공원에 걸으러 가요. 운동장에 뛰러 가요','Tôi đến công viên để đi bộ. Tôi đến sân vận động để chạy.'],['음악을 들으러 가요. 밥을 먹으러 식당에 갔어요','Tôi đi nghe nhạc. Tôi đã đến quán ăn để ăn cơm.']],
 'suggest-vowel':[['같이 축구를 할까요?','Mình cùng chơi bóng đá nhé?'],['같이 농구를 할까요?','Mình cùng chơi bóng rổ nhé?'],['같이 야구를 할까요?','Mình cùng chơi bóng chày nhé?'],['같이 배드민턴을 할까요? 같이 테니스를 할까요?','Mình cùng chơi cầu lông nhé? Mình cùng chơi tennis nhé?']],
 'suggest-consonant':[['같이 만화를 읽을까요?','Mình cùng đọc truyện tranh nhé?'],['같이 신문을 읽을까요? 잡지도 읽을까요?','Mình cùng đọc báo nhé? Mình đọc cả tạp chí nhé?'],['같이 악기를 배울까요?','Mình cùng học nhạc cụ nhé?'],['같이 노래방에 갈까요? 사진을 찍을까요?','Mình cùng đến phòng karaoke nhé? Mình chụp ảnh nhé?'],['같이 음악을 들을까요?','Mình cùng nghe nhạc nhé?']],
 arrangements:[['약속의 일시와 장소를 써요','Tôi ghi ngày giờ và địa điểm cuộc hẹn.'],['내일은 가능해요','Ngày mai thì tôi có thể sắp xếp được.'],['오후 두 시는 괜찮아요','Hai giờ chiều thì ổn.'],['미안해요. 오늘은 시간이 없어요','Xin lỗi. Hôm nay tôi không có thời gian.']],
 'club-notices':[['동호회 모임에 참가해요. 저는 회원이에요','Tôi tham gia buổi gặp của câu lạc bộ sở thích. Tôi là thành viên.'],['회비는 만 원이에요. 회원 모집 안내문이에요','Phí thành viên là mười nghìn won. Đây là thông báo tuyển thành viên.'],['신청서를 쓰고 신청해요','Tôi viết đơn đăng ký rồi đăng ký.'],['친구를 초대해요. 초대장을 써요','Tôi mời bạn. Tôi viết thiệp mời.']],
};
export const t14OwnForms=[
 ['좋아하다','좋아해요','좋아했어요','좋아합니다','좋아합니까',0],['싫어하다','싫어해요','싫어했어요','싫어합니다','싫어합니까',0],
 ['그리다','그려요','그렸어요','그립니다','그립니까',1],['찍다','찍어요','찍었어요','찍습니다','찍습니까',1],['치다','쳐요','쳤어요','칩니다','칩니까',1],['듣다','들어요','들었어요','듣습니다','듣습니까',1],
 ['낚시하다','낚시해요','낚시했어요','낚시합니다','낚시합니까',2],
 ['찾다','찾아요','찾았어요','찾습니다','찾습니까',3],['만들다','만들어요','만들었어요','만듭니다','만듭니까',3],['놀다','놀아요','놀았어요','놉니다','놉니까',3],['걷다','걸어요','걸었어요','걷습니다','걷습니까',3],['뛰다','뛰어요','뛰었어요','뜁니다','뜁니까',3],
 ['가능하다','가능해요','가능했어요','가능합니다','가능합니까',6],['괜찮다','괜찮아요','괜찮았어요','괜찮습니다','괜찮습니까',6],['미안하다','미안해요','미안했어요','미안합니다','미안합니까',6],
 ['참가하다','참가해요','참가했어요','참가합니다','참가합니까',7],['신청하다','신청해요','신청했어요','신청합니다','신청합니까',7],['초대하다','초대해요','초대했어요','초대합니다','초대합니까',7],
].map(([lemma,polite,past,formal,formalQuestion,at])=>({lemma:lemma as string,polite:polite as string,past:past as string,formal:formal as string,formalQuestion:formalQuestion as string,at:at as number}));
export const t14PurposeForms=[
 ...[['수영하다','수영하러'],['운동하다','운동하러'],['치다','치러'],['보다','보러'],['낚시하다','낚시하러'],['공부하다','공부하러'],['사다','사러'],['마시다','마시러'],['배우다','배우러'],['그리다','그리러'],['빌리다','빌리러']].map(([lemma,form])=>({lemma:lemma!,form:form!,at:2})),
 ...[['먹다','먹으러'],['읽다','읽으러'],['찍다','찍으러'],['듣다','들으러'],['찾다','찾으러'],['만들다','만들러'],['놀다','놀러'],['걷다','걸으러'],['뛰다','뛰러']].map(([lemma,form])=>({lemma:lemma!,form:form!,at:3})),
];
export const t14ProposalForms=[
 ...[['가다','갈까요'],['오다','올까요'],['보다','볼까요'],['하다','할까요'],['치다','칠까요'],['그리다','그릴까요'],['수영하다','수영할까요'],['운동하다','운동할까요'],['낚시하다','낚시할까요'],['만나다','만날까요'],['공부하다','공부할까요'],['뛰다','뛸까요'],['만들다','만들까요'],['놀다','놀까요'],['배우다','배울까요']].map(([lemma,form])=>({lemma:lemma!,form:form!,at:4})),
 ...[['먹다','먹을까요'],['읽다','읽을까요'],['찍다','찍을까요'],['듣다','들을까요'],['찾다','찾을까요'],['걷다','걸을까요'],['받다','받을까요'],['입다','입을까요']].map(([lemma,form])=>({lemma:lemma!,form:form!,at:5})),
];
type Word=readonly [rr:string,ko:string,vi:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],model:number,pronunciation?:string];
const words:Record<Slug,readonly Word[]>={
 preferences:[['joahada','좋아하다','thích','verb','native',0,'조아하다'],['sireohada','싫어하다','không thích, ghét','verb','native',3,'시러하다'],['chum','춤','nhảy múa, điệu múa','noun','native',0],['dokseo','독서','việc đọc sách','noun','sino',1,'독써']],
 'creative-hobbies':[['geurida','그리다','vẽ','verb','native',0],['jjikda','찍다','chụp (ảnh)','verb','native',1,'찍따'],['chida','치다','chơi (nhạc cụ), đánh','verb','native',2],['deutda','듣다','nghe','verb','native',3,'듣따'],['piano','피아노','đàn piano','noun','loan',2],['gita','기타','đàn guitar','noun','loan',2]],
 'purpose-vowel':[['cheyukgwan','체육관','nhà thi đấu, nhà thể chất','noun','sino',1,'체육꽌'],['yeonseupsil','연습실','phòng luyện tập','noun','sino',2,'연습씰'],['naksihada','낚시하다','câu cá','verb','native',3,'낙씨하다']],
 'purpose-consonant':[['chatda','찾다','tìm','verb','native',0,'찯따'],['mandeulda','만들다','làm, tạo ra','verb','native',1],['nolda','놀다','chơi, vui chơi','verb','native',2],['geotda','걷다','đi bộ','verb','native',3,'걷따'],['ttwida','뛰다','chạy, nhảy','verb','native',3]],
 'suggest-vowel':[['gachi','같이','cùng nhau','adverb','native',0,'가치'],['chukgu','축구','bóng đá','noun','sino',0,'축꾸'],['nonggu','농구','bóng rổ','noun','sino',1],['yagu','야구','bóng chày','noun','sino',2],['baedeuminteon','배드민턴','cầu lông','noun','loan',3],['teniseu','테니스','tennis','noun','loan',3]],
 'suggest-consonant':[['manhwa','만화','truyện tranh','noun','sino',0],['akgi','악기','nhạc cụ','noun','sino',2,'악끼'],['noraebang','노래방','phòng karaoke','noun','mixed',3]],
 arrangements:[['ilsi','일시','ngày giờ (của sự kiện)','noun','sino',0,'일씨'],['ganeunghada','가능하다','có thể, khả thi','adjective','mixed',1],['gwaenchanta','괜찮다','ổn, được','adjective','native',2,'괜찬타'],['mianhada','미안하다','xin lỗi, áy náy','adjective','mixed',3]],
 'club-notices':[['donghohoe','동호회','câu lạc bộ sở thích','noun','sino',0],['hoewon','회원','thành viên','noun','sino',0],['hoebi','회비','phí thành viên','noun','sino',1],['chamgahada','참가하다','tham gia','verb','mixed',0],['mojip','모집','việc tuyển người','noun','sino',1],['sincheonghada','신청하다','đăng ký','verb','mixed',2],['sincheongseo','신청서','đơn đăng ký','noun','sino',2],['chodaehada','초대하다','mời','verb','mixed',3],['chodaejang','초대장','thiệp mời','noun','sino',3,'초대짱']],
};
export const t14Rows:readonly Topik1VocabRow[]=t14Slugs.flatMap(slug=>words[slug].map(([rr,hangul,meaning,pos,origin,model,pronunciation])=>{
 const [ko,vi]=t14Examples[slug][model]!;const form=t14OwnForms.find(f=>f.lemma===hangul);
 const purpose=t14PurposeForms.filter(f=>f.lemma===hangul&&f.at<=t14Slugs.indexOf(slug));
 return {id:`ko:vocab:${rr}`,unitId,lessonSlug:`t14-${slug}`,hangul,romanization:rr,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(form?{surfaceForms:[form.polite,form.past,...purpose.map(f=>f.form)]}:{})};
}));
const grammar:Record<Slug,readonly [string,string,readonly string[]]>={
 preferences:['N을/를 좋아해요 / 싫어해요; 좋다 khác 좋아하다','nói thích và không thích với đúng tiểu từ',[]],
 'creative-hobbies':['그리다→그려요; 치다→쳐요; 듣다→들어요','dùng các mẫu động từ cho hoạt động sở thích',[]],
 'purpose-vowel':['Gốc nguyên âm + 러 가요/와요: 수영하러 / 보러 / 치러','nói mục đích của việc di chuyển',['러']],
 'purpose-consonant':['Gốc phụ âm + 으러: 찾으러 / 먹으러; ㄹ + 러: 만들러; 듣다→들으러','giữ mục đích và chia đúng nhóm gốc',['으러']],
 'suggest-vowel':['같이 V-ㄹ까요: 할까요 / 갈까요; ㄹ giữ một lần: 놀까요','rủ người nghe cùng làm, dùng nhóm gốc nguyên âm/ㄹ',['할까요']],
 'suggest-consonant':['V-을까요: 읽을까요 / 찍을까요; 듣다→들을까요','rủ cùng làm với nhóm gốc phụ âm',['읽을까요','찍을까요','들을까요']],
 arrangements:['Ngày giờ + 은/는 괜찮아요 / 가능해요; 미안해요','chấp nhận, từ chối và đọc ngày giờ hẹn',[]],
 'club-notices':['Đọc người, ngày, nơi, 회비 và việc 신청/초대','đọc thông báo và thiệp mời, không suy thêm dữ kiện',[]],
};
export const t14GrammarManifest:readonly GrammarRow[]=t14Slugs.map(slug=>({id:`ko:grammar:t14-${slug}`,unitId,lessonSlug:`t14-${slug}`,pattern:grammar[slug][0],gloss:{vi:grammar[slug][1]},forms:grammar[slug][2]}));
