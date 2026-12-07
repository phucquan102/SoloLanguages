/** Self-authored draft, checked against NIKL, 2026-12-02.
 * Weather/ㅂ: NIKL 초급 한국어 쓰기 teacher guide, book_seq295,
 * c_file_name=fbe8dc8b-5b54-46d0-96cb-229db3f23b4f_0.pdf, PDF p79.
 * ㅡ deletion: https://www.korean.go.kr/nkview/nklife/2010_1/2010_0112.pdf p12.
 * 두르다→둘러: https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=14928
 * 지만: https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=78638
 * 눈사람[눈싸람]: NIKL onlineQna qna_seq312949. Examples and tasks are original.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
const unitId='ko:unit:t13';
export const t13Slugs=['seasons','hot-cold','rain-snow','eu-adjectives','contrast','season-scenes','weather-clothes','forecast'] as const;
type Slug=typeof t13Slugs[number];
export const t13Examples:Record<Slug,readonly (readonly [string,string])[]>={
 seasons:[['한국의 날씨와 계절을 공부해요','Tôi học về thời tiết và các mùa của Hàn Quốc.'],['한국에 봄과 여름이 있어요','Ở Hàn Quốc có mùa xuân và mùa hè.'],['가을에 도서관에 가요','Tôi đến thư viện vào mùa thu.'],['겨울에 한국에 가요','Tôi đến Hàn Quốc vào mùa đông.']],
 'hot-cold':[['겨울에 추워요. 여름에 더워요','Mùa đông trời lạnh. Mùa hè trời nóng.'],['봄에 따뜻해요','Mùa xuân trời ấm.'],['가을에 시원해요','Mùa thu trời mát.'],['바람이 불어요. 어제도 바람이 불었어요','Có gió thổi. Hôm qua cũng có gió thổi.'],['어제 추웠어요. 지난주에 더웠어요','Hôm qua trời đã lạnh. Tuần trước trời đã nóng.']],
 'rain-snow':[['비가 와요. 우산이 있어요','Trời mưa. Có ô.'],['눈이 내려요','Tuyết rơi.'],['구름이 있어요','Có mây.'],['오늘은 맑아요. 어제도 맑았어요','Hôm nay trời quang. Hôm qua trời cũng quang.']],
 'eu-adjectives':[['오늘은 바빠요. 머리가 아파요','Hôm nay tôi bận. Tôi đau đầu.'],['저는 슬퍼요. 친구는 기뻐요','Tôi buồn. Bạn tôi vui.'],['우산이 커요','Chiếc ô to.'],['사진이 예뻐요','Bức ảnh đẹp.']],
 contrast:[['흐리지만 따뜻해요','Trời nhiều mây nhưng ấm.'],['습하지만 시원해요','Trời ẩm nhưng mát.'],['건조하지만 춥지 않아요','Trời khô nhưng không lạnh.'],['공기가 좋아요. 어제는 공기가 나빴어요','Không khí tốt. Hôm qua không khí đã xấu.'],['춥지만 맑아요. 바쁘지만 기뻐요','Trời lạnh nhưng quang. Tôi bận nhưng vui.']],
 'season-scenes':[['봄에 꽃이 피어요','Hoa nở vào mùa xuân.'],['봄에 벚꽃이 피어요','Hoa anh đào nở vào mùa xuân.'],['가을에 단풍을 봐요','Tôi ngắm lá đổi màu vào mùa thu.'],['겨울에 눈사람을 봐요','Tôi thấy người tuyết vào mùa đông.'],['겨울에 눈이 쌓여요','Tuyết chất lại vào mùa đông.']],
 'weather-clothes':[['저는 겉옷을 입어요','Tôi mặc áo khoác ngoài.'],['겨울에 외투를 입어요','Tôi mặc áo khoác vào mùa đông.'],['장갑을 껴요','Tôi đeo găng tay.'],['목도리를 둘러요','Tôi quàng khăn.']],
 forecast:[['날씨 예보를 읽어요. 기온은 영상 십 도예요','Tôi đọc dự báo thời tiết. Nhiệt độ là mười độ trên không.'],['최고 기온은 영상 이십 도예요. 최저 기온은 영하 삼 도예요','Nhiệt độ cao nhất là hai mươi độ trên không. Nhiệt độ thấp nhất là âm ba độ.'],['이 지역은 장마예요','Khu vực này đang trong mùa mưa kéo dài.'],['전국에 비가 와요. 태풍이 와요','Mưa trên toàn quốc. Bão nhiệt đới đang đến.']],
};
/** Exact present/past/formal models; do not infer irregulars from RR or strip 다 blindly. */
export const t13Forms=[
 ['춥다','추워요','추웠어요','춥습니다','춥습니까','추워',1],['덥다','더워요','더웠어요','덥습니다','덥습니까','더워',1],
 ['따뜻하다','따뜻해요','따뜻했어요','따뜻합니다','따뜻합니까','따뜻해',1],['시원하다','시원해요','시원했어요','시원합니다','시원합니까','시원해',1],['불다','불어요','불었어요','붑니다','붑니까','불어',1],
 ['내리다','내려요','내렸어요','내립니다','내립니까','내려',2],['맑다','맑아요','맑았어요','맑습니다','맑습니까','맑아',2],
 ['바쁘다','바빠요','바빴어요','바쁩니다','바쁩니까','바빠',3],['아프다','아파요','아팠어요','아픕니다','아픕니까','아파',3],['슬프다','슬퍼요','슬펐어요','슬픕니다','슬픕니까','슬퍼',3],['기쁘다','기뻐요','기뻤어요','기쁩니다','기쁩니까','기뻐',3],['크다','커요','컸어요','큽니다','큽니까','커',3],['예쁘다','예뻐요','예뻤어요','예쁩니다','예쁩니까','예뻐',3],
 ['흐리다','흐려요','흐렸어요','흐립니다','흐립니까','흐려',4],['습하다','습해요','습했어요','습합니다','습합니까','습해',4],['건조하다','건조해요','건조했어요','건조합니다','건조합니까','건조해',4],['좋다','좋아요','좋았어요','좋습니다','좋습니까','좋아',4],['나쁘다','나빠요','나빴어요','나쁩니다','나쁩니까','나빠',4],
 ['피다','피어요','피었어요','핍니다','핍니까','피어',5],['쌓이다','쌓여요','쌓였어요','쌓입니다','쌓입니까','쌓여',5],
 ['끼다','껴요','꼈어요','낍니다','낍니까','껴',6],['두르다','둘러요','둘렀어요','두릅니다','두릅니까','둘러',6],
].map(([lemma,polite,past,formal,formalQuestion,casual,at])=>({lemma:lemma as string,polite:polite as string,past:past as string,formal:formal as string,formalQuestion:formalQuestion as string,casual:casual as string,at:at as number}));
type Word=readonly [rr:string,ko:string,vi:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],model:number,pronunciation?:string];
const words:Record<Slug,readonly Word[]>={
 seasons:[['nalssi','날씨','thời tiết','noun','native',0],['gyejeol','계절','mùa','noun','sino',0],['bom','봄','mùa xuân','noun','native',1],['yeoreum','여름','mùa hè','noun','native',1],['gaeul','가을','mùa thu','noun','native',2],['gyeoul','겨울','mùa đông','noun','native',3]],
 'hot-cold':[['chupda','춥다','lạnh (thời tiết/cảm giác lạnh)','adjective','native',0,'춥따'],['deopda','덥다','nóng (thời tiết/cảm giác nóng)','adjective','native',0,'덥따'],['ttatteutada','따뜻하다','ấm','adjective','native',1,'따뜨타다'],['siwonhada','시원하다','mát','adjective','native',2],['baram','바람','gió','noun','native',3],['bulda','불다','thổi (gió)','verb','native',3]],
 'rain-snow':[['bi','비','mưa','noun','native',0],['nun','눈','tuyết','noun','native',1],['naerida','내리다','rơi, xuống (tùy ngữ cảnh)','verb','native',1],['gureum','구름','mây','noun','native',2],['makda','맑다','trong, quang (trời)','adjective','native',3,'막따']],
 'eu-adjectives':[['bappeuda','바쁘다','bận','adjective','native',0],['apeuda','아프다','đau, ốm','adjective','native',0],['seulpeuda','슬프다','buồn','adjective','native',1],['gippeuda','기쁘다','vui mừng','adjective','native',1],['keuda','크다','to, lớn','adjective','native',2],['yeppeuda','예쁘다','đẹp, xinh','adjective','native',3]],
 contrast:[['heurida','흐리다','âm u, nhiều mây','adjective','native',0],['seupada','습하다','ẩm','adjective','mixed',1,'스파다'],['geonjohada','건조하다','khô (thời tiết, trạng thái)','adjective','mixed',2],['jota','좋다','tốt','adjective','native',3,'조타'],['nappeuda','나쁘다','xấu, không tốt','adjective','native',3],['gonggi','공기','không khí','noun','sino',3]],
 'season-scenes':[['danpung','단풍','lá đổi màu mùa thu','noun','sino',2],['beotkkot','벚꽃','hoa anh đào','noun','native',1,'벋꼳'],['nunsaram','눈사람','người tuyết','noun','native',3,'눈싸람'],['pida','피다','nở (hoa)','verb','native',0],['ssaida','쌓이다','chất lại, tích tụ','verb','native',4,'싸이다']],
 'weather-clothes':[['geodot','겉옷','áo/quần mặc bên ngoài','noun','native',0,'거돋'],['oetu','외투','áo khoác','noun','sino',1],['kkida','끼다','đeo (găng tay), lồng vào','verb','native',2],['dureuda','두르다','quàng, quấn quanh','verb','native',3]],
 forecast:[['yebo','예보','dự báo','noun','sino',0],['gion','기온','nhiệt độ không khí','noun','sino',0],['choego','최고','cao nhất','noun','sino',1],['choejeo','최저','thấp nhất','noun','sino',1],['yeongha','영하','dưới không (nhiệt độ âm)','noun','sino',1],['yeongsang','영상','trên không (nhiệt độ dương)','noun','sino',0],['jiyeok','지역','khu vực','noun','sino',2],['jeonguk','전국','toàn quốc','noun','sino',3],['jangma','장마','mùa mưa kéo dài','noun','native',2],['taepung','태풍','bão nhiệt đới','noun','sino',3]],
};
export const t13Rows:readonly Topik1VocabRow[]=t13Slugs.flatMap(slug=>words[slug].map(([rr,hangul,meaning,pos,origin,model,pronunciation])=>{
 const [ko,vi]=t13Examples[slug][model]!;const form=t13Forms.find(f=>f.lemma===hangul);
 return {id:`ko:vocab:${rr}`,unitId,lessonSlug:`t13-${slug}`,hangul,romanization:rr,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(form?{surfaceForms:[form.polite,form.past,...(hangul==='피다'?['펴요','폈어요']:[]),...(slug==='contrast'?[hangul.slice(0,-1)+'지만']:[])]}:{})};
}));
const grammar:Record<Slug,readonly [string,string,readonly string[]]>={
 seasons:['Mùa + 에; 날씨와 계절','gọi tên mùa và nói hoạt động theo mùa',[]],
 'hot-cold':['춥다→추워요/추웠어요; 덥다→더워요/더웠어요','nhận diện nhóm ㅂ bất quy tắc với đuôi nguyên âm',['추워요','더워요','추웠어요','더웠어요']],
 'rain-snow':['비가 와요 / 눈이 내려요 / 날씨가 맑아요','mô tả mưa, tuyết, mây và trời quang',[]],
 'eu-adjectives':['Bỏ ㅡ trước 아/어: 바쁘다→바빠요; 슬프다→슬퍼요; 크다→커요','chia các tính từ đuôi ㅡ bằng dạng đã học',['바빠요','아파요','슬퍼요','기뻐요','커요','예뻐요']],
 contrast:['Gốc + 지만: 춥지만 / 바쁘지만; 공기가 좋아요','nối hai thông tin đối chiếu, giữ gốc trước 지만',['지만']],
 'season-scenes':['피다→피어요/펴요; 쌓이다→쌓여요','mô tả cảnh theo mùa và hoạt động quan sát',[]],
 'weather-clothes':['겉옷/외투를 입어요; 장갑을 껴요; 목도리를 둘러요','ghép đúng trang phục với động từ, học riêng 둘러요',[]],
 forecast:['최고/최저 기온; 영상/영하 + số Hán-Hàn + 도; 도예요','đọc dấu nhiệt độ và thông tin dự báo',['도','도예요']],
};
export const t13GrammarManifest:readonly GrammarRow[]=t13Slugs.map(slug=>({id:`ko:grammar:t13-${slug}`,unitId,lessonSlug:`t13-${slug}`,pattern:grammar[slug][0],gloss:{vi:grammar[slug][1]},forms:grammar[slug][2]}));
