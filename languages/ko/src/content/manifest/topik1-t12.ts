/**
 * Self-authored Vietnamese/Korean learning material; author inference remains AI draft.
 * Checked 2026-12-02 against NIKL: kinship roles (한국어 본문9-16장, PDF p34,
 * c_file_name=bba6ee5c-2c61-4dfa-b2de-8e1d11ce6fda.pdf); honorific subjects:
 * https://www.korean.go.kr/nkview/nknews/200512/89_2.html
 * Standard 계셔요/계세요, 주무셔요/주무세요: NIKL FAQ PDF p54,
 * c_file_name=5c43a081-403a-47bf-ba5e-3430389c39a4_0.pdf.
 * 살다→삽니다: https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=69579
 * Examples, tasks and proposed error contrasts are newly authored, not copied source exercises.
 */
import type { GrammarRow, Topik1VocabRow } from './topik1.ts';

const unitId='ko:unit:t12';
export const t12Slugs=['family','siblings','generations','topic-contrast','subject-focus','honorific-place','honorific-actions','family-introduction'] as const;
type Slug=typeof t12Slugs[number];
export const t12Examples:Record<Slug,readonly (readonly [string,string])[]>={
 family:[['우리 가족이에요. 우리 부모님 사진이에요','Đây là gia đình chúng tôi. Đây là ảnh bố mẹ chúng tôi.'],['아버지는 의사예요. 어머니는 선생님이에요','Bố là bác sĩ. Mẹ là giáo viên.'],['저는 아들이 있어요','Tôi có con trai.'],['저는 딸이 있어요','Tôi có con gái.']],
 siblings:[['민수는 남자예요. 형하고 누나가 있어요','Minsu là nam. Minsu có anh trai và chị gái.'],['지은은 여자예요. 오빠하고 언니가 있어요','Jieun là nữ. Jieun có anh trai và chị gái.'],['저는 남동생이 있어요','Tôi có em trai.'],['저는 여동생이 있어요','Tôi có em gái.']],
 generations:[['할아버지하고 할머니 사진이에요','Đây là ảnh ông và bà.'],['저는 동생이 있어요','Tôi có em.'],['민수하고 형은 형제예요. 지은하고 언니는 자매예요','Minsu và anh trai là anh em trai. Jieun và chị gái là chị em gái.'],['민수하고 누나는 남매예요','Minsu và chị gái là chị em gồm nam và nữ.']],
 'topic-contrast':[['이모는 선생님이에요. 고모는 의사예요','Dì là giáo viên; cô là bác sĩ.'],['삼촌은 회사원이에요. 조카는 학생이에요','Chú/cậu/bác trai là nhân viên công ty; cháu là học sinh.'],['저는 사촌을 만나요. 언니는 친척을 만나요','Tôi gặp anh chị em họ; chị tôi gặp họ hàng.'],['아버지는 커피를 마셔요. 어머니는 차를 마셔요','Bố uống cà phê; mẹ uống trà.']],
 'subject-focus':[['누가 와요? 남편이 와요','Ai đến? Chồng đến.'],['누가 책을 읽어요? 아내가 읽어요','Ai đọc sách? Vợ đọc.'],['부부가 집에 있어요. 아기가 자요','Hai vợ chồng ở nhà. Em bé ngủ.'],['아이가 학교에 가요. 자녀가 있어요','Đứa trẻ đi học. Có con cái.']],
 'honorific-place':[['할머니께서 댁에 계세요','Bà đang ở nhà (cách nói kính trọng bà).'],['선생님 성함이 뭐예요?','Thầy/cô tên là gì ạ?'],['오늘은 할아버지의 생신이에요','Hôm nay là sinh nhật ông (cách nói kính trọng).'],['저는 할머니의 성함과 연세를 써요. 공책에 선생님의 말씀을 써요','Tôi viết tên và tuổi của bà. Tôi ghi lời thầy/cô vào vở.']],
 'honorific-actions':[['할머니께서 진지를 드세요. 저는 밥을 먹어요','Bà dùng bữa (kính ngữ). Tôi ăn cơm.'],['할아버지께서 주무세요','Ông đang ngủ (kính ngữ).'],['선생님께서 말씀하세요','Thầy/cô đang nói (kính ngữ).'],['요즘 저는 집에서 식사해요','Dạo này tôi dùng bữa ở nhà.']],
 'family-introduction':[['우리 가족은 서울에 살아요. 우리는 함께 살아요','Gia đình tôi sống ở Seoul. Chúng tôi sống cùng nhau.'],['가족을 소개해요. 제 언니는 올해 결혼해요','Tôi giới thiệu gia đình. Chị gái tôi kết hôn năm nay.'],['매년 모두 모여요. 서로 이야기를 해요','Mỗi năm mọi người tụ họp. Mọi người trò chuyện với nhau.'],['가족을 소개합니다. 우리는 함께 삽니다','Tôi xin giới thiệu gia đình. Chúng tôi sống cùng nhau (văn phong trang trọng).'],['가족이 모입니다. 언니는 올해 결혼합니다. 어디에 갑니까? 집에 갑니다','Gia đình tụ họp. Chị gái kết hôn năm nay. Đi đâu ạ? Tôi đi về nhà (văn phong trang trọng).']],
};
/** Finite taught forms: honorific subject and polite listener are separate choices. */
export const t12VerbForms=[
 {lemma:'계시다',polite:'계세요',alternative:'계셔요',formal:'계십니다',formalQuestion:'계십니까',casual:'계셔',at:5},
 {lemma:'드시다',polite:'드세요',alternative:'드셔요',formal:'드십니다',formalQuestion:'드십니까',casual:'드셔',at:6},
 {lemma:'주무시다',polite:'주무세요',alternative:'주무셔요',formal:'주무십니다',formalQuestion:'주무십니까',casual:'주무셔',at:6},
 {lemma:'말씀하다',polite:'말씀하세요',alternative:'말씀하셔요',formal:'말씀하십니다',formalQuestion:'말씀하십니까',casual:'말씀하셔',at:6},
 {lemma:'식사하다',polite:'식사해요',formal:'식사합니다',formalQuestion:'식사합니까',casual:'식사해',at:6},
 {lemma:'소개하다',polite:'소개해요',formal:'소개합니다',formalQuestion:'소개합니까',casual:'소개해',at:7},
 {lemma:'결혼하다',polite:'결혼해요',formal:'결혼합니다',formalQuestion:'결혼합니까',casual:'결혼해',at:7},
 {lemma:'모이다',polite:'모여요',formal:'모입니다',formalQuestion:'모입니까',casual:'모여',at:7},
 {lemma:'살다',polite:'살아요',formal:'삽니다',formalQuestion:'삽니까',casual:'살아',at:7},
] as const;
type Word=readonly [rr:string,ko:string,vi:string,pos:Topik1VocabRow['pos'],origin:Topik1VocabRow['origin'],model:number,pronunciation?:string|undefined,note?:string];
const words:Record<Slug,readonly Word[]>={
 family:[['gajok','가족','gia đình','noun','sino',0],['bumonim','부모님','bố mẹ (cách nói kính trọng)','noun','mixed',0],['adeul','아들','con trai','noun','native',2],['ttal','딸','con gái','noun','native',3]],
 siblings:[['hyeong','형','anh trai (người nói là nam)','noun','sino',0],['nuna','누나','chị gái (người nói là nam)','noun','native',0],['eonni','언니','chị gái (người nói là nữ)','noun','native',1],['namdongsaeng','남동생','em trai','noun','sino',2],['yeodongsaeng','여동생','em gái','noun','sino',3]],
 generations:[['harabeoji','할아버지','ông','noun','native',0],['halmeoni','할머니','bà','noun','native',0],['dongsaeng','동생','em (không nêu giới tính)','noun','sino',1],['hyeongje','형제','anh em trai (nghĩa đang học)','noun','sino',2,undefined,'형제 còn có nghĩa rộng hơn trong một số ngữ cảnh; bài này dùng cho anh em trai.'],['jamae','자매','chị em gái','noun','sino',2],['nammae','남매','anh/chị/em gồm nam và nữ','noun','sino',3]],
 'topic-contrast':[['imo','이모','dì (chị hoặc em gái của mẹ)','noun','sino',0],['samchon','삼촌','chú/cậu/bác trai (tùy quan hệ)','noun','sino',1,undefined,'삼촌 có nhiều phạm vi sử dụng; muốn chỉ chính xác bác/chú bên nội hay cậu bên ngoại cần học tên quan hệ cụ thể.'],['gomo','고모','cô (chị hoặc em gái của bố)','noun','sino',0],['joka','조카','cháu (con của anh/chị/em)','noun','native',1],['sachon','사촌','anh/chị/em họ','noun','sino',2],['chincheok','친척','họ hàng','noun','sino',2]],
 'subject-focus':[['bubu','부부','vợ chồng','noun','sino',2],['nampyeon','남편','chồng','noun','sino',0],['anae','아내','vợ','noun','native',1],['agi','아기','em bé','noun','native',2],['janyeo','자녀','con cái','noun','sino',3]],
 'honorific-place':[['daek','댁','nhà (kính ngữ)','noun','sino',0],['seongham','성함','tên (kính ngữ)','noun','sino',1],['saengsin','생신','sinh nhật (kính ngữ)','noun','sino',2],['yeonse','연세','tuổi (kính ngữ)','noun','sino',3],['gyesida','계시다','ở, có mặt (kính ngữ chỉ người)','verb','native',0],['malsseum','말씀','lời nói (cách nói kính trọng hoặc khiêm nhường)','noun','native',3]],
 'honorific-actions':[['deusida','드시다','ăn, uống (kính ngữ)','verb','native',0],['jumusida','주무시다','ngủ (kính ngữ)','verb','native',1],['malsseumhada','말씀하다','nói (cách nói kính trọng hoặc khiêm nhường)','verb','native',2],['siksahada','식사하다','dùng bữa','verb','mixed',3,'식싸하다'],['jinji','진지','cơm, bữa ăn (kính ngữ)','noun','native',0],['yojeum','요즘','dạo này','adverb','native',3]],
 'family-introduction':[['sogaehada','소개하다','giới thiệu','verb','mixed',1],['gyeolhonhada','결혼하다','kết hôn','verb','mixed',1],['moida','모이다','tụ họp','verb','native',2],['salda','살다','sống, cư trú','verb','native',0],['hamkke','함께','cùng nhau','adverb','native',0],['modu','모두','tất cả, mọi người','adverb','native',2],['seoro','서로','lẫn nhau','adverb','native',2],['maenyeon','매년','mỗi năm','adverb','sino',2]],
};
export const t12Rows:readonly Topik1VocabRow[]=t12Slugs.flatMap(slug=>words[slug].map(([rr,hangul,meaning,pos,origin,model,pronunciation,note])=>{
 const form=t12VerbForms.find(v=>v.lemma===hangul);
 const surfaceForms=form?[form.polite,...('alternative'in form?[form.alternative]:[]),...(form.at===7?[form.formal,form.formalQuestion]:[]),...(hangul==='결혼하다'?['결혼했어요','결혼하였어요']:[])]:undefined;
 const [ko,vi]=t12Examples[slug][model]!;
 return {id:`ko:vocab:${rr}`,unitId,lessonSlug:`t12-${slug}`,hangul,romanization:rr,pos,origin,gloss:{vi:meaning},example:{ko,vi},...(surfaceForms?{surfaceForms}:{}),...(pronunciation?{pronunciation}:{}),...(note?{note}:{})};
}));
const grammar:Record<Slug,readonly [string,string,readonly string[]]>={
 family:['우리 가족 / 우리 부모님; N은/는 N이에요/예요','giới thiệu quan hệ trong gia đình',[]],
 siblings:['Nam: 형/누나; nữ: 오빠/언니; nam hoặc nữ: 남동생/여동생','chọn tên anh chị theo người nói',[]],
 generations:['형제 / 자매 / 남매; ông bà và em','đọc đúng quan hệ giữa các thế hệ',[]],
 'topic-contrast':['N은/는 …; N은/는 … (đối chiếu hai chủ đề)','đối chiếu thông tin về hai người',[]],
 'subject-focus':['누가 …? N이/가 … (trả lời ai là người làm)','nêu người làm hành động làm thông tin mới',['누가']],
 'honorific-place':['N께서 …에 계세요; đồ vật은/는 …에 있어요','tôn kính người làm chủ thể, không tôn kính đồ vật',['께서','계세요']],
 'honorific-actions':['드시다→드세요; 주무시다→주무세요; 말씀하다→말씀하세요','nhận diện từ kính ngữ và người được tôn kính',['드세요','주무세요','말씀하세요']],
 'family-introduction':['합니다체: 소개합니다 / 모입니다 / 삽니다; câu kể 갑니다 và câu hỏi 갑니까','nhận diện văn phong trang trọng và đọc giới thiệu gia đình',['소개합니다','모입니다','삽니다','갑니다','갑니까']],
};
export const t12GrammarManifest:readonly GrammarRow[]=t12Slugs.map(slug=>({id:`ko:grammar:t12-${slug}`,unitId,lessonSlug:`t12-${slug}`,pattern:grammar[slug][0],gloss:{vi:grammar[slug][1]},forms:grammar[slug][2]}));
