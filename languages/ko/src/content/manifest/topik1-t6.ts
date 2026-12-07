import type {Topik1VocabRow,GrammarRow} from './topik1.ts';
const UNIT='ko:unit:t6';
type Entry=readonly [string,string,string,string,string];
const native=new Set(['어디','여기','거기','저기','가게','아래','밑','바닥','뒤','옆','안','상자','가운데','근처','사이','맞은편']);
// 상자(箱子), 근처(近處) are Sino-Korean; 맞은편 is mixed (native 맞은 + 便).
native.delete('상자');native.delete('근처');native.delete('맞은편');
const group=(lesson:string,rows:readonly Entry[]):Topik1VocabRow[]=>rows.map(([romanization,hangul,meaning,ko,vi])=>({id:`ko:vocab:${romanization}`,unitId:UNIT,lessonSlug:`t6-${lesson}`,hangul,romanization,pos:['어디','여기','거기','저기'].includes(hangul)?'pronoun':'noun',origin:hangul==='맞은편'?'mixed':native.has(hangul)?'native':'sino',gloss:{vi:meaning},example:{ko,vi}}));
export const t6Rows:readonly Topik1VocabRow[]=[
 ...group('places-a',[
 ['hakgyo','학교','trường học','이것은 학교예요','Đây là trường học.'],['eunhaeng','은행','ngân hàng','이것은 은행이에요','Đây là ngân hàng.'],['byeongwon','병원','bệnh viện','저것은 병원이에요','Kia là bệnh viện.'],['sikdang','식당','nhà hàng, quán ăn','그것은 식당이에요','Đó là nhà hàng.'],['hwajangsil','화장실','nhà vệ sinh','저것은 화장실이에요','Kia là nhà vệ sinh.'],['yakguk','약국','hiệu thuốc','이것은 약국이에요','Đây là hiệu thuốc.'],
 ]),
 ...group('places-b',[
 ['pyeonuijeom','편의점','cửa hàng tiện lợi','이것은 편의점이에요','Đây là cửa hàng tiện lợi.'],['doseogwan','도서관','thư viện','저것은 도서관이에요','Kia là thư viện.'],['gongwon','공원','công viên','그것은 공원이에요','Đó là công viên.'],['ucheguk','우체국','bưu điện','이것은 우체국이에요','Đây là bưu điện.'],['yeok','역','nhà ga','저것은 역이에요','Kia là nhà ga.'],['gage','가게','cửa hàng, tiệm','이것은 가게예요','Đây là cửa hàng.'],
 ]),
 ...group('where',[
 ['eodi','어디','đâu, nơi nào','가방이 어디에 있어요','Cặp ở đâu?'],['yeogi','여기','đây, chỗ người nói','가방이 여기에 있어요','Cặp ở đây.'],['geogi','거기','đó, chỗ người nghe hoặc nơi vừa nói đến','책이 거기에 있어요','Sách ở đó.'],['jeogi','저기','kia, xa người nói và người nghe','은행이 저기에 있어요','Ngân hàng ở kia.'],['jangso','장소','địa điểm, nơi chốn','이 장소는 학교예요','Địa điểm này là trường học.'],
 ]),
 ...group('go-come',[
 ['samusil','사무실','văn phòng','저는 사무실에 가요','Tôi đi đến văn phòng.'],['geukjang','극장','rạp hát, rạp chiếu phim','저는 극장에 가요','Tôi đi đến rạp.'],['bangmulgwan','박물관','bảo tàng','친구가 박물관에 와요','Bạn đến bảo tàng, phía người nói.'],['misulgwan','미술관','bảo tàng/phòng trưng bày mỹ thuật','저는 미술관에 가요','Tôi đi đến bảo tàng mỹ thuật.'],
 ]),
 ...group('above-below',[
 ['arae','아래','phía dưới','가방이 책상 아래에 있어요','Cặp ở dưới bàn.'],['mit','밑','bên dưới, phía dưới đáy','책이 의자 밑에 있어요','Sách ở dưới ghế.'],['cheonjang','천장','trần nhà','저것은 천장이에요','Kia là trần nhà.'],['badak','바닥','sàn, mặt đáy','가방이 바닥에 있어요','Cặp ở trên sàn.'],
 ]),
 ...group('front-back',[
 ['dwi','뒤','phía sau','책이 가방 뒤에 있어요','Sách ở sau cặp.'],['geonmul','건물','tòa nhà','은행이 이 건물에 있어요','Ngân hàng ở trong tòa nhà này.'],['changmun','창문','cửa sổ','책상이 창문 앞에 있어요','Bàn ở trước cửa sổ.'],['ipgu','입구','lối vào','친구가 입구 앞에 있어요','Bạn ở trước lối vào.'],
 ]),
 ...group('beside-inside',[
 ['yeop','옆','bên cạnh','의자가 책상 옆에 있어요','Ghế ở cạnh bàn.'],['an','안','bên trong','연필이 가방 안에 있어요','Bút chì ở trong cặp.'],['sangja','상자','hộp','책이 상자 안에 있어요','Sách ở trong hộp.'],['gaunde','가운데','ở giữa, trung tâm','상자가 방 가운데에 있어요','Hộp ở giữa phòng.'],
 ]),
 ...group('location-reading',[
 ['geuncheo','근처','gần, vùng lân cận','약국이 병원 근처에 있어요','Hiệu thuốc ở gần bệnh viện.'],['sai','사이','khoảng giữa','가방이 두 의자 사이에 있어요','Cặp ở giữa hai chiếc ghế.'],['majeunpyeon','맞은편','phía đối diện','은행이 학교 맞은편에 있어요','Ngân hàng ở phía đối diện trường học.'],['wichi','위치','vị trí','제 위치는 여기예요','Vị trí của tôi là đây.'],
 ]),
];
const slugs=['places-a','places-b','where','go-come','above-below','front-back','beside-inside','location-reading'];
const patterns=['학교 · 은행 · 병원 · 식당 · 화장실 · 약국; N이에요/예요','편의점 · 도서관 · 공원 · 우체국 · 역 · 가게; N이에요/예요','N이/가 어디에 있어요? / 여기·거기·저기 + 에 있어요','Đích đến + 에 가요 / 에 와요; chọn theo góc nhìn người nói','Mốc + 위/아래/밑 + 에 있어요; 천장 / 바닥','Mốc + 앞/뒤 + 에 있어요; 건물 · 창문 · 입구','Mốc + 옆/안/밖/가운데 + 에 있어요; 상자','Mốc + 근처/맞은편 + 에 있어요; 두 N 사이에 있어요; 위치'];
export const t6GrammarManifest:readonly GrammarRow[]=slugs.map((slug,i)=>({id:`ko:grammar:t6-${slug}`,unitId:UNIT,lessonSlug:`t6-${slug}`,pattern:patterns[i]!,forms:i===3?['가요','와요']:[],gloss:{vi:['địa điểm quen thuộc','địa điểm công cộng','hỏi và trả lời ở đâu','đi và đến theo điểm quy chiếu','trên và dưới','trước và sau','cạnh, trong, ngoài, trung tâm','gần, giữa, đối diện'][i]!}}));
