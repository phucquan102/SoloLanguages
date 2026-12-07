/** Original review tasks. Format facts: NIIED TOPIK overview, checked 2026-12-02.
 * PBT: listening30 + reading40 /100min /200points; IBT:26+26 /70min /400points.
 * This unit is short learning practice, with writing and three choices; it is not a full exam simulation.
 * No new lexical quota: retrieve the vocabulary already introduced in T1–T15.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
const unitId='ko:unit:t16';
export const t16Slugs=['listen-reply','listen-detail','read-notice','read-schedule','read-route','read-message','mixed-review','self-check'] as const;
type Slug=typeof t16Slugs[number];
export const t16Rows:readonly Topik1VocabRow[]=[];
export const t16Examples:Record<Slug,readonly (readonly [string,string])[]>={
 'listen-reply':[['어디에 가요? 학교에 가요','Bạn đi đâu? Tôi đến trường.'],['언제 만나요? 내일 만나요','Khi nào gặp nhau? Ngày mai gặp nhau.'],['얼마나 걸려요? 이십 분 걸려요','Mất bao lâu? Mất hai mươi phút.'],['뭐를 마시고 싶어요? 물을 마시고 싶어요','Bạn muốn uống gì? Tôi muốn uống nước.']],
 'listen-detail':[['사과 세 개하고 우유 두 병 주세요','Cho tôi ba quả táo và hai chai sữa.'],['수업은 오전 열 시 삼십 분에 있어요','Buổi học diễn ra lúc mười giờ ba mươi sáng.'],['저는 어제 도서관에서 공부했어요','Hôm qua tôi đã học ở thư viện.'],['역에서 학교까지 버스로 이십 분 걸려요','Từ ga đến trường đi xe buýt mất hai mươi phút.']],
 'read-notice':[['도서관 안내문을 읽어요','Tôi đọc thông báo của thư viện.'],['월요일에 수업이 없어요','Vào thứ hai thì không có buổi học.'],['화요일에 수업이 있어요','Vào thứ ba có buổi học.'],['시간은 오전 아홉 시부터 오후 다섯 시까지예요','Thời gian từ chín giờ sáng đến năm giờ chiều.']],
 'read-schedule':[['오늘 안내문을 읽어요','Tôi đọc thông báo hôm nay.'],['수진 씨는 화요일 오후 세 시에 도서관에 가요','Sujin đến thư viện lúc ba giờ chiều thứ ba.'],['민수 씨는 수요일 오전 아홉 시에 학교에 가요','Minsu đến trường lúc chín giờ sáng thứ tư.'],['수진 씨는 화요일에 민수 씨를 만나요','Sujin gặp Minsu vào thứ ba.']],
 'read-route':[['역에서 공원까지 버스로 십오 분 걸려요','Từ ga đến công viên đi xe buýt mất mười lăm phút.'],['역에서 학교까지 오른쪽으로 이백 미터 가세요','Hãy đi sang phải hai trăm mét từ ga đến trường.'],['민수 씨는 학교 앞 정류장에서 갈아타요','Minsu đổi xe ở trạm trước trường.'],['도서관은 길 건너편에 있어요','Thư viện ở phía bên kia đường.']],
 'read-message':[['내일 같이 영화를 볼까요?','Ngày mai mình cùng xem phim nhé?'],['미안해요. 내일은 시간이 없어요','Xin lỗi. Ngày mai tôi không có thời gian.'],['토요일에 수영하러 가요','Thứ bảy tôi đi bơi.'],['할머니께서 집에 계세요','Bà đang ở nhà (kính ngữ).']],
 'mixed-review':[['저는 베트남 사람이에요','Tôi là người Việt Nam.'],['이 책은 제 책이 아니에요','Cuốn sách này không phải sách của tôi.'],['아침에 밥을 먹고 학교에 가요','Buổi sáng tôi ăn cơm rồi đến trường.'],['오늘은 춥지만 공원에 가요','Hôm nay trời lạnh nhưng tôi đến công viên.']],
 'self-check':[['오늘은 한국어를 공부하고 내일은 친구를 만나요','Hôm nay tôi học tiếng Hàn và ngày mai tôi gặp bạn.'],['저는 어제 친구하고 공원에서 걸었어요','Hôm qua tôi đã đi bộ với bạn ở công viên.'],['다음 주 토요일에 테니스를 할까요?','Thứ bảy tuần sau mình cùng chơi tennis nhé?'],['선생님께서 학교에 계세요','Thầy/cô đang ở trường (kính ngữ).']],
};
const patterns=[
 'Ôn 어디/언제/얼마나: câu đáp phải cùng loại thông tin với câu hỏi.',
 'Ôn số và thời gian: người, đồ vật, lượng từ và sáng/chiều cùng quyết định nghĩa.',
 'Ôn 안내문: N에 N이/가 있어요/없어요; thời gian từ N부터 N까지.',
 'Ôn lịch: ngày + thời điểm + địa điểm, đối chiếu đúng người và thông báo.',
 'Ôn (으)로, 에서…까지 và 걸리다: phương tiện, hướng, khoảng cách, thời lượng.',
 'Ôn -(으)ㄹ까요, -(으)러 và kính ngữ: lời rủ, mục đích và mô tả khác nhau.',
 'Ôn 이에요/예요, 아니에요, 을/를, -고 và -지만 trong ngữ cảnh.',
 'Ôn quá khứ, lịch hẹn và kính ngữ: giữ đủ chủ thể, thời gian và ý định.',
];
export const t16GrammarManifest:readonly GrammarRow[]=t16Slugs.map((slug,i)=>({id:`ko:grammar:t16-${slug}`,unitId,lessonSlug:`t16-${slug}`,pattern:patterns[i]!,forms:[],gloss:{vi:'Ôn mẫu đã học; không giới thiệu đuôi câu mới.'}}));
