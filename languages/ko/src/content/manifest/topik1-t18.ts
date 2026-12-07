/** Original draft. NIKL FAQ8867/-아서·어서; Sejong1 teacher guide
 * bf6019e4-c332-4f11-9fff-18cb64b86658_0.pdf p260: -(으)ㄹ 거예요.
 * KRdict 배고프다29316, 졸리다24623, 기침38465. Checked2026-12-02.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
const unitId='ko:unit:t18';
export const t18Slugs=['reasons','daily-reasons','future-plans','plan-actions','listen-reasons','read-plans','reason-practice','plan-practice'] as const;
type Slug=typeof t18Slugs[number];
export const t18Examples:Record<Slug,readonly (readonly [string,string])[]>={
 reasons:[['피곤해서 집에서 쉬어요. 이 책이 좋아서 읽어요','Vì mệt nên tôi nghỉ ở nhà. Vì cuốn sách này hay nên tôi đọc.'],['배고파서 밥을 먹어요','Vì đói nên tôi ăn cơm.'],['늦어서 택시를 타요','Vì muộn nên tôi đi taxi.'],['학교가 멀어서 버스로 가요','Vì trường xa nên tôi đi xe buýt.'],['학교가 가까워서 걸어요. 졸려서 커피를 마셔요','Vì trường gần nên tôi đi bộ. Vì buồn ngủ nên tôi uống cà phê (lời kể trong ví dụ).']],
 'daily-reasons':[['몸이 아파요','Tôi bị đau trong người.'],['약을 사요','Tôi mua thuốc.'],['감기에 걸렸어요. 그래서 집에서 쉬어요','Tôi đã bị cảm. Vì vậy tôi nghỉ ở nhà.'],['기침을 해요','Tôi ho.'],['건강이 좋아요','Sức khỏe tốt.']],
 'future-plans':[['내년에 한국에 갈 거예요','Năm sau tôi dự định đến Hàn Quốc.'],['주중에 학교에서 공부할 것이에요','Trong tuần tôi dự định học ở trường.'],['연휴에 집에서 쉴 거예요','Trong kỳ nghỉ liền ngày tôi dự định nghỉ ở nhà.'],['방학에 여행할 거예요','Trong kỳ nghỉ của trường tôi dự định đi du lịch.'],['내일 이사를 할 거예요. 다음 주에 출장을 갈 거예요','Ngày mai tôi dự định chuyển nhà. Tuần sau tôi dự định đi công tác.']],
 'plan-actions':[['내일 편지를 보낼 거예요','Ngày mai tôi dự định gửi thư.'],['내일 책을 돌려줄 거예요','Ngày mai tôi dự định trả lại sách.'],['이 옷을 고를 거예요','Tôi dự định chọn bộ quần áo này.'],['학교에 책을 가져갈 거예요. 집에 책을 가져올 거예요','Tôi dự định mang sách đi đến trường. Tôi dự định mang sách về nhà, về chỗ người nói.'],['오늘 시간을 정할 거예요','Hôm nay tôi dự định quyết định thời gian.']],
 'listen-reasons':[['비가 와서 집에 있어요','Vì trời mưa nên tôi ở nhà.'],['몸이 아파서 학교에 안 가요','Vì đau trong người nên tôi không đến trường.'],['학교가 가까워서 걸어요','Vì trường gần nên tôi đi bộ.'],['피곤해요. 그래서 쉬어요','Tôi mệt. Vì vậy tôi nghỉ.']],
 'read-plans':[['민수 씨는 방학에 여행할 거예요','Minsu dự định đi du lịch vào kỳ nghỉ của trường.'],['지은 씨는 내년에 이사를 할 거예요','Jieun dự định chuyển nhà vào năm sau.'],['수진 씨는 내일 편지를 보낼 거예요','Sujin dự định gửi thư ngày mai.'],['연휴에 집에서 쉴 거예요','Tôi dự định nghỉ ở nhà vào kỳ nghỉ liền ngày.']],
 'reason-practice':[['배고파서 식당에 가요','Vì đói nên tôi đến nhà hàng.'],['학교가 멀어서 지하철로 가요','Vì trường xa nên tôi đi tàu điện ngầm.'],['감기에 걸렸어요. 그래서 오늘 집에서 쉬어요','Tôi đã bị cảm. Vì vậy hôm nay tôi nghỉ ở nhà.'],['졸려서 집에 가요','Vì buồn ngủ nên tôi về nhà.']],
 'plan-practice':[['저는 내일 책을 돌려줄 거예요','Ngày mai tôi dự định trả lại sách.'],['저는 오늘 시간을 정할 거예요','Hôm nay tôi dự định quyết định thời gian.'],['저는 내일 책을 가져갈 거예요','Ngày mai tôi dự định mang sách đi, rời chỗ người nói.'],['저는 내일 책을 가져올 거예요','Ngày mai tôi dự định mang sách đến chỗ người nói.']],
};
export const t18OwnForms=[
 ['피곤하다','피곤해요','피곤했어요','피곤합니다','피곤합니까',0],['배고프다','배고파요','배고팠어요','배고픕니다','배고픕니까',0],['늦다','늦어요','늦었어요','늦습니다','늦습니까',0],['멀다','멀어요','멀었어요','멉니다','멉니까',0],['가깝다','가까워요','가까웠어요','가깝습니다','가깝습니까',0],['졸리다','졸려요','졸렸어요','졸립니다','졸립니까',0],
 ['보내다','보내요','보냈어요','보냅니다','보냅니까',3],['돌려주다','돌려줘요','돌려줬어요','돌려줍니다','돌려줍니까',3],['고르다','골라요','골랐어요','고릅니다','고릅니까',3],['가져가다','가져가요','가져갔어요','가져갑니다','가져갑니까',3],['가져오다','가져와요','가져왔어요','가져옵니다','가져옵니까',3],['정하다','정해요','정했어요','정합니다','정합니까',3],
].map(([lemma,polite,past,formal,formalQuestion,at])=>({lemma:lemma as string,polite:polite as string,past:past as string,formal:formal as string,formalQuestion:formalQuestion as string,at:at as number}));
export const t18ReasonForms=[['피곤하다','피곤해서'],['배고프다','배고파서'],['늦다','늦어서'],['멀다','멀어서'],['가깝다','가까워서'],['졸리다','졸려서'],['아프다','아파서'],['춥다','추워서'],['덥다','더워서'],['바쁘다','바빠서'],['오다','와서'],['쉬다','쉬어서'],['있어요','있어서'],['가다','가서'],['좋다','좋아서']].map(([lemma,form])=>({lemma:lemma!,form:form!,at:0}));
export const t18FutureForms=[['가다','갈',2],['오다','올',2],['하다','할',2],['공부하다','공부할',2],['쉬다','쉴',2],['여행하다','여행할',2],['읽다','읽을',2],['쓰다','쓸',2],['듣다','들을',2],['걷다','걸을',2],['열다','열',2],['닫다','닫을',2],['만들다','만들',2],['만나다','만날',2],['보내다','보낼',3],['돌려주다','돌려줄',3],['고르다','고를',3],['가져가다','가져갈',3],['가져오다','가져올',3],['정하다','정할',3]].map(([lemma,form,at])=>({lemma:lemma as string,form:form as string,at:at as number}));
type Word=readonly [rr:string,ko:string,vi:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],model:number,pronunciation?:string];
const words:Partial<Record<Slug,readonly Word[]>>={
 reasons:[['pigonhada','피곤하다','mệt','adjective','mixed',0],['baegopeuda','배고프다','đói','adjective','native',1],['neutda','늦다','muộn (thời gian)','adjective','native',2,'늗따'],['meolda','멀다','xa','adjective','native',3],['gakkapda','가깝다','gần','adjective','native',4,'가깝따'],['jollida','졸리다','buồn ngủ','verb','native',4]],
 'daily-reasons':[['mom','몸','cơ thể, người','noun','native',0],['yak','약','thuốc','noun','sino',1],['gamgi','감기','cảm (bệnh)','noun','sino',2],['geuraeseo','그래서','vì vậy','adverb','native',2],['gichim','기침','sự ho','noun','native',3],['geongang','건강','sức khỏe','noun','sino',4]],
 'future-plans':[['naenyeon','내년','năm sau','noun','sino',0],['jujung','주중','trong tuần, ngày thường','noun','sino',1],['yeonhyu','연휴','kỳ nghỉ liền ngày','noun','sino',2],['banghak','방학','kỳ nghỉ của trường','noun','sino',3],['isa','이사','việc chuyển nhà','noun','sino',4],['chuljang','출장','chuyến công tác','noun','sino',4,'출장']],
 'plan-actions':[['bonaeda','보내다','gửi','verb','native',0],['dollyeojuda','돌려주다','trả lại','verb','native',1],['goreuda','고르다','chọn','verb','native',2],['gajyeogada','가져가다','mang đi (rời chỗ người nói)','verb','native',3],['gajyeooda','가져오다','mang đến (về chỗ người nói)','verb','native',3],['jeonghada','정하다','quyết định, định ra','verb','mixed',4]],
};
export const t18Rows:readonly Topik1VocabRow[]=t18Slugs.flatMap(slug=>(words[slug]??[]).map(([rr,hangul,meaning,pos,origin,model,pronunciation])=>{
 const [ko,vi]=t18Examples[slug][model]!;const at=t18Slugs.indexOf(slug),own=t18OwnForms.find(f=>f.lemma===hangul);
 return {id:`ko:vocab:${rr}`,unitId,lessonSlug:`t18-${slug}`,hangul,romanization:rr,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(own?{surfaceForms:[own.polite,own.past,...[...t18ReasonForms,...t18FutureForms].filter(f=>f.lemma===hangul&&f.at<=at).map(f=>f.form)]}:{})};
}));
const patterns=[['Lý do -아서/어서: nguyên nhân trước, kết quả sau; 피곤해서 쉬어요.',['아서','어서','해서']],['Hai câu: nguyên nhân. 그래서 kết quả; giữ đúng chiều quan hệ.',[]],['V-(으)ㄹ 거예요: kế hoạch tương lai; 갈/읽을/열 거예요.',['거예요','것이에요']],['Ôn kế hoạch với gửi, trả, chọn, mang đi/mang đến và định thời gian.',[]],['Ôn nghe lý do: không đảo nguyên nhân và kết quả hoặc thay lời rủ.',[]],['Đọc kế hoạch: đúng người, ngày và việc dự định; chưa là việc đã xong.',[]],['Ôn -아서/어서 và 그래서 trong lời kể có ngữ cảnh.',[]],['Ôn mong muốn, khả năng và dự định với đúng hướng mang đồ vật.',[]]] as const;
export const t18GrammarManifest:readonly GrammarRow[]=t18Slugs.map((slug,i)=>({id:`ko:grammar:t18-${slug}`,unitId,lessonSlug:`t18-${slug}`,pattern:patterns[i]![0],forms:patterns[i]![1],gloss:{vi:'Lý do và kế hoạch trong sinh hoạt.'}}));
