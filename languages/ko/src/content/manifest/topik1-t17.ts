/** Original consolidation unit, checked against NIKL/KRdict, 2026-12-02.
 * Ability: KRdict ParaWordNo86664; NIKL online Q&A335151.
 * Requests: Sejong2 teacher guide b29c6837-dee9-4f2a-918e-3f8edbb3c46a_0.pdf p128.
 * Lexical forms: KRdict 닫다57289, 쉽다66314, 어렵다62232, 도와주다70744.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
const unitId='ko:unit:t17';
export const t17Slugs=['everyday-controls','difficulty','ability','help-requests','listen-actions','read-hours','read-abilities','consolidation'] as const;
type Slug=typeof t17Slugs[number];
export const t17Examples:Record<Slug,readonly (readonly [string,string])[]>={
 'everyday-controls':[['문을 열어요','Tôi mở cửa.'],['창문을 닫아요','Tôi đóng cửa sổ.'],['컴퓨터를 켜요','Tôi bật máy tính.'],['텔레비전을 꺼요','Tôi tắt tivi.']],
 difficulty:[['이 책은 쉬워요','Cuốn sách này dễ.'],['한국어는 어려워요','Tiếng Hàn khó (nhận xét trong ví dụ).'],['이 일은 간단해요','Việc này đơn giản.'],['오늘은 일이 복잡해요','Hôm nay công việc phức tạp.']],
 ability:[['컴퓨터를 사용할 수 있어요','Tôi có thể sử dụng máy tính.'],['자전거를 고칠 수 없어요','Tôi không thể sửa xe đạp.'],['이 방법은 간단해요','Cách này đơn giản.'],['한국어를 읽을 수 있어요. 문을 열 수 있어요','Tôi có thể đọc tiếng Hàn. Tôi có thể mở cửa.']],
 'help-requests':[['이 방법을 설명해 주세요','Xin giải thích cách này giúp tôi.'],['시간을 확인해 주세요','Xin kiểm tra thời gian giúp tôi.'],['저를 도와주세요','Xin giúp tôi.'],['창문을 닫아 주세요. 컴퓨터를 켜 주세요','Xin đóng cửa sổ giúp tôi. Xin bật máy tính giúp tôi.']],
 'listen-actions':[['라디오를 켜 주세요','Xin bật radio giúp tôi.'],['에어컨을 꺼 주세요','Xin tắt điều hòa giúp tôi.'],['문을 닫을 수 있어요','Tôi có thể đóng cửa.'],['이 방법은 어렵지만 사용할 수 있어요','Cách này khó nhưng tôi có thể sử dụng.']],
 'read-hours':[['도서관은 오전 아홉 시에 문을 열어요','Thư viện mở cửa lúc chín giờ sáng.'],['식당은 오후 여덟 시에 문을 닫아요','Nhà hàng đóng cửa lúc tám giờ tối.'],['오늘은 일이 간단해요','Hôm nay công việc đơn giản.'],['시간과 장소를 확인해 주세요','Xin kiểm tra thời gian và địa điểm giúp tôi.']],
 'read-abilities':[['민수 씨는 자전거를 고칠 수 있어요','Minsu có thể sửa xe đạp.'],['지은 씨는 컴퓨터를 사용할 수 없어요','Jieun không thể sử dụng máy tính.'],['수진 씨는 한국어를 읽을 수 있어요','Sujin có thể đọc tiếng Hàn.'],['저는 운전할 수 있어요. 요리할 수 없어요','Tôi có thể lái xe. Tôi không thể nấu ăn.']],
 consolidation:[['이 일은 어렵지만 할 수 있어요','Việc này khó nhưng tôi có thể làm.'],['방법을 설명해 주세요','Xin giải thích cách làm giúp tôi.'],['저는 어제 컴퓨터를 사용했어요','Hôm qua tôi đã sử dụng máy tính.'],['저는 문을 열고 창문을 닫아요','Tôi mở cửa rồi đóng cửa sổ.']],
};
export const t17OwnForms=[
 ['열다','열어요','열었어요','엽니다','엽니까',0],['닫다','닫아요','닫았어요','닫습니다','닫습니까',0],['켜다','켜요','켰어요','켭니다','켭니까',0],['끄다','꺼요','껐어요','끕니다','끕니까',0],
 ['쉽다','쉬워요','쉬웠어요','쉽습니다','쉽습니까',1],['어렵다','어려워요','어려웠어요','어렵습니다','어렵습니까',1],['간단하다','간단해요','간단했어요','간단합니다','간단합니까',1],['복잡하다','복잡해요','복잡했어요','복잡합니다','복잡합니까',1],
 ['사용하다','사용해요','사용했어요','사용합니다','사용합니까',2],['고치다','고쳐요','고쳤어요','고칩니다','고칩니까',2],
 ['설명하다','설명해요','설명했어요','설명합니다','설명합니까',3],['확인하다','확인해요','확인했어요','확인합니다','확인합니까',3],['도와주다','도와줘요','도와줬어요','도와줍니다','도와줍니까',3],
].map(([lemma,polite,past,formal,formalQuestion,at])=>({lemma:lemma as string,polite:polite as string,past:past as string,formal:formal as string,formalQuestion:formalQuestion as string,at:at as number}));
/** Productive constructions are taught here, never added retroactively to prior vocabulary rows. */
export const t17AbilityForms=[['열다','열'],['닫다','닫을'],['켜다','켤'],['끄다','끌'],['사용하다','사용할'],['고치다','고칠'],['읽다','읽을'],['쓰다','쓸'],['듣다','들을'],['걷다','걸을'],['만들다','만들'],['운전하다','운전할'],['요리하다','요리할'],['하다','할'],['가다','갈']].map(([lemma,form])=>({lemma:lemma!,form:form!,at:2}));
export const t17HelpForms=[['열다','열어 주세요'],['닫다','닫아 주세요'],['켜다','켜 주세요'],['끄다','꺼 주세요'],['사용하다','사용해 주세요'],['고치다','고쳐 주세요'],['설명하다','설명해 주세요'],['확인하다','확인해 주세요'],['도와주다','도와주세요'],['읽다','읽어 주세요'],['쓰다','써 주세요']].map(([lemma,form])=>({lemma:lemma!,form:form!,formal:form!.replace(/주세요$/u,'주십니다'),formalQuestion:form!.replace(/주세요$/u,'주십니까'),formalRequest:form!.replace(/주세요$/u,'주십시오'),casual:form!.replace(/주세요$/u,'줘'),at:3}));
type Word=readonly [rr:string,ko:string,vi:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],model:number,pronunciation?:string];
const words:Partial<Record<Slug,readonly Word[]>>={
 'everyday-controls':[['yeolda','열다','mở (cửa)','verb','native',0],['datda','닫다','đóng (cửa)','verb','native',1,'닫따'],['kyeoda','켜다','bật (thiết bị)','verb','native',2],['kkeuda','끄다','tắt (thiết bị)','verb','native',3]],
 difficulty:[['swipda','쉽다','dễ','adjective','native',0,'쉽따'],['eoryeopda','어렵다','khó','adjective','native',1,'어렵따'],['gandanhada','간단하다','đơn giản','adjective','mixed',2],['bokjapada','복잡하다','phức tạp','adjective','mixed',3,'복짜파다']],
 ability:[['sayonghada','사용하다','sử dụng','verb','mixed',0],['gochida','고치다','sửa (đồ vật)','verb','native',1],['bangbeop','방법','phương pháp, cách làm','noun','sino',2]],
 'help-requests':[['seolmyeonghada','설명하다','giải thích','verb','mixed',0],['hwaginhada','확인하다','kiểm tra, xác nhận','verb','mixed',1,'화긴하다'],['dowajuda','도와주다','giúp đỡ','verb','native',2]],
};
export const t17Rows:readonly Topik1VocabRow[]=t17Slugs.flatMap(slug=>(words[slug]??[]).map(([rr,hangul,meaning,pos,origin,model,pronunciation])=>{
 const [ko,vi]=t17Examples[slug][model]!;const form=t17OwnForms.find(f=>f.lemma===hangul);
 return {id:`ko:vocab:${rr}`,unitId,lessonSlug:`t17-${slug}`,hangul,romanization:rr,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(pronunciation?{pronunciation}:{}),...(form?{surfaceForms:[form.polite,form.past,...t17AbilityForms.filter(f=>f.lemma===hangul&&f.at<=t17Slugs.indexOf(slug)).map(f=>f.form),...t17HelpForms.filter(f=>f.lemma===hangul&&f.at<=t17Slugs.indexOf(slug)).map(f=>f.form)]}:{})};
}));
const grammar:readonly (readonly [string,readonly string[]])[]=[
 ['N을/를 열어요/닫아요; thiết bị 켜요/꺼요, tách mở cửa khỏi bật thiết bị.',[]],
 ['N은/는 쉬워요/어려워요; N이/가 간단해요/복잡해요, đánh giá theo ngữ cảnh.',[]],
 ['V-(으)ㄹ 수 있어요/없어요: khả năng hoặc điều kiện thực hiện, tách khỏi mong muốn.',['수']],
 ['V-아/어 주세요: nhờ thực hiện giúp; 열어 주세요, 닫아 주세요, 도와주세요.',['주세요']],
 ['Ôn nghe: vật được nhắc + hành động + ý nhờ giúp/khả năng, không chỉ tìm một từ trùng.',[]],
 ['Ôn giờ mở/đóng: 장소 + 시각에 문을 열어요/닫아요, giữ đúng nơi và mốc.',[]],
 ['Ôn đọc khả năng: đúng người, đúng việc, có thể hoặc không thể.',[]],
 ['Ôn tổng hợp: mô tả, khả năng, mong muốn và nhờ giúp là các ý khác nhau.',[]],
];
export const t17GrammarManifest:readonly GrammarRow[]=t17Slugs.map((slug,i)=>({id:`ko:grammar:t17-${slug}`,unitId,lessonSlug:`t17-${slug}`,pattern:grammar[i]![0],forms:grammar[i]![1],gloss:{vi:'Củng cố giao tiếp cơ bản với đồ vật và việc cần giúp.'}}));
