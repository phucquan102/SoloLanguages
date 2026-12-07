import type { Topik1VocabRow, GrammarRow } from './topik1.ts';
const UNIT='ko:unit:t5';
type Entry=readonly [slug:string,word:string,meaning:string,example:string,translation:string];
const native=new Set(['아침','저녁','새벽','오늘','어제','모레','그저께','언제','다음','달']);
const group=(lesson:string,rows:readonly Entry[]):Topik1VocabRow[]=>rows.map(([slug,hangul,meaning,ko,vi])=>({
 id:`ko:vocab:${slug}`,unitId:UNIT,lessonSlug:`t5-${lesson}`,hangul,romanization:slug,pos:hangul==='무슨'?'determiner':hangul==='언제'?'pronoun':['지금','매일','매주'].includes(hangul)?'adverb':'noun',origin:['이번','달력'].includes(hangul)?'mixed':native.has(hangul)?'native':'sino',gloss:{vi:meaning},example:{ko,vi},
}));
export const t5Rows:readonly Topik1VocabRow[]=[
 ...group('hours',[
 ['si','시','giờ (đơn vị chỉ giờ trên đồng hồ)','한 시예요','Là một giờ.'],['jigeum','지금','bây giờ','지금 두 시예요','Bây giờ là hai giờ.'],['jeonggak','정각','đúng giờ tròn','세 시 정각이에요','Đúng ba giờ.'],['sigak','시각','thời điểm, giờ trên đồng hồ','이 시각은 네 시예요','Thời điểm này là bốn giờ.'],
 ]),
 ...group('minutes',[
 ['bun','분','phút','다섯 시 십 분이에요','Là năm giờ mười phút.'],['ban','반','rưỡi, nửa','여섯 시 반이에요','Là sáu giờ rưỡi.'],['cho','초','giây','칠 초예요','Là bảy giây.'],
 ]),
 ...group('dayparts',[
 ['ojeon','오전','buổi sáng, trước trưa (AM)','오전 아홉 시예요','Là chín giờ sáng.'],['ohu','오후','sau trưa (PM)','오후 두 시예요','Là hai giờ chiều.'],['achim','아침','buổi sáng; bữa sáng','아침 여섯 시예요','Là sáu giờ sáng.'],['jeomsim','점심','buổi trưa; bữa trưa','점심 열두 시예요','Là mười hai giờ trưa.'],['jeonyeok','저녁','buổi tối; bữa tối','저녁 일곱 시예요','Là bảy giờ tối.'],['saebyeok','새벽','rạng sáng','새벽 다섯 시예요','Là năm giờ rạng sáng.'],
 ]),
 ...group('weekdays-a',[
 ['museun','무슨','nào, gì (đứng trước danh từ)','무슨 요일이에요','Là thứ mấy?'],
 ['yoil','요일','thứ trong tuần','무슨 요일이에요','Là thứ mấy?'],['woryoil','월요일','thứ Hai','월요일이에요','Là thứ Hai.'],['hwayoil','화요일','thứ Ba','화요일이에요','Là thứ Ba.'],['suyoil','수요일','thứ Tư','수요일이에요','Là thứ Tư.'],['mogyoil','목요일','thứ Năm','목요일이에요','Là thứ Năm.'],
 ]),
 ...group('weekdays-b',[
 ['geumyoil','금요일','thứ Sáu','금요일이에요','Là thứ Sáu.'],['toyoil','토요일','thứ Bảy','토요일이에요','Là thứ Bảy.'],['iryoil','일요일','Chủ nhật','일요일이에요','Là Chủ nhật.'],['jumal','주말','cuối tuần','토요일은 주말이에요','Thứ Bảy là cuối tuần.'],['pyeongil','평일','ngày thường (trong bài: thứ Hai–thứ Sáu)','월요일은 평일이에요','Thứ Hai là ngày thường.'],
 ]),
 ...group('relative-days',[
 ['oneul','오늘','hôm nay','오늘은 금요일이에요','Hôm nay là thứ Sáu.'],['naeil','내일','ngày mai','약속이 내일이에요','Cuộc hẹn vào ngày mai.'],['eoje','어제','hôm qua','어제 목요일','Hôm qua: thứ Năm.'],['more','모레','ngày kia','약속이 모레예요','Cuộc hẹn vào ngày kia.'],['geujeokke','그저께','hôm kia','그저께 수요일','Hôm kia: thứ Tư.'],['eonje','언제','khi nào','약속이 언제예요','Cuộc hẹn khi nào?'],
 ]),
 ...group('time-particle',[
 ['ibeon','이번','lần/này (trong 이번 주, tuần này)','이번 주에 약속이 있어요','Tuần này có hẹn.'],['daeum','다음','tiếp theo (trong 다음 주, tuần sau)','다음 주에 수업이 있어요','Tuần sau có giờ học.'],['ju','주','tuần','이번 주에 수업이 있어요','Tuần này có giờ học.'],['dal','달','tháng (khoảng lịch)','다음 달에 약속이 있어요','Tháng sau có hẹn.'],
 ]),
 ...group('schedule',[
 ['iljeong','일정','lịch trình','이것은 일정이에요','Đây là lịch trình.'],['gyehoek','계획','kế hoạch','제 계획이에요','Là kế hoạch của tôi.'],['maeil','매일','mỗi ngày','매일 수업이 있어요','Ngày nào cũng có giờ học.'],['maeju','매주','mỗi tuần','매주 월요일에 수업이 있어요','Mỗi thứ Hai đều có giờ học.'],['hyuil','휴일','ngày nghỉ','오늘은 휴일이에요','Hôm nay là ngày nghỉ.'],
 ]),
];
const patterns=[
 '몇 시예요? / 한 시 · 두 시 · 세 시 · 네 시; 시각 · 정각',
 'Số thuần Hàn + 시 + số Hán-Hàn + 분; 삼십 분 = 반; số Hán-Hàn + 초',
 '오전/오후 + giờ; 아침 · 점심 · 저녁 · 밤 · 낮 · 새벽',
 '무슨 요일이에요? / 월요일 · 화요일 · 수요일 · 목요일',
 '금요일 · 토요일 · 일요일; 주말 / 평일',
 '오늘 · 내일 · 어제 · 모레 · 그저께; 약속이 언제예요?',
 'Thời gian + 에 + 수업이/약속이 있어요; 이번 주 · 다음 달',
 '매일 / 매주 + thứ + 에; 일정 · 계획 · 달력 · 휴일',
];
export const t5GrammarManifest:readonly GrammarRow[]=['hours','minutes','dayparts','weekdays-a','weekdays-b','relative-days','time-particle','schedule'].map((slug,i)=>({id:`ko:grammar:t5-${slug}`,unitId:UNIT,lessonSlug:`t5-${slug}`,pattern:patterns[i]!,forms:i===6?['에']:[],gloss:{vi:['hỏi và nói giờ tròn','giờ, phút, giây và giờ rưỡi','AM/PM và các buổi','hỏi thứ, thứ Hai đến thứ Năm','cuối tuần và ngày thường','ngày tương đối và khi nào','mốc thời gian với 에','đọc và viết lịch cá nhân'][i]!}}));
