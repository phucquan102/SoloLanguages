/** Original consolidation after the supplied textbook review (printed134,254,274).
 * Grammar reference only; examples/questions are authored for this course.
 */
import type {GrammarRow,Topik1VocabRow} from './topik1.ts';
export const t21Slugs=['recipients','intentions','suggestions','cannot','listen-intentions','read-gifts','read-plans','consolidation'] as const;
export const t21Rows:readonly Topik1VocabRow[]=[];
const intention=[['가다','가려고'],['먹다','먹으려고'],['읽다','읽으려고'],['만들다','만들려고'],['듣다','들으려고'],['걷다','걸으려고'],['쓰다','쓰려고'],['전화하다','전화하려고'],['보내다','보내려고'],['하다','하려고'],['공부하다','공부하려고']];
const suggestion=[['가다','갑시다'],['먹다','먹읍시다'],['읽다','읽읍시다'],['만들다','만듭시다'],['듣다','들읍시다'],['걷다','걸읍시다'],['하다','합시다'],['공부하다','공부합시다'],['만나다','만납시다'],['보다','봅시다'],['쉬다','쉽시다'],['쓰다','씁시다'],['보내다','보냅시다'],['전화하다','전화합시다']];
export const t21ConstructedForms=[...intention.map(([lemma,form])=>({lemma:lemma!,form:form!,at:1})),...suggestion.map(([lemma,form])=>({lemma:lemma!,form:form!,at:2})),...([['읽다','읽습니다'],['공부하다','공부합니다'],['쓰다','씁니다']] as const).map(([lemma,form])=>({lemma,form,at:2})),{lemma:'없어요',form:'없어서',at:3}];
const patterns=['Người nhận N에게/한테; người nhận được kính trọng N께.','V-(으)려고 해요: ý định; nguyên âm/ㄹ + 려고, phụ âm khác + 으려고.','Cùng làm V-(으)ㅂ시다: 갑시다, 읽읍시다, 만듭시다, 걸읍시다; chọn quan hệ giao tiếp phù hợp.','못 V / V-지 못해요: không thực hiện được; tách 안 V.','Ôn nghe người nhận, hành động và ý định.','Ôn người gửi/người nhận trong thẻ quà và thư.','Ôn lời rủ, ý định và lý do không thực hiện được.','Ôn phân biệt vai người nhận và ý định/khả năng/lời rủ.'];
const forms=[['에게','한테','께'],['려고','으려고'],['갑시다','읽읍시다','만듭시다','걸읍시다'],['못','못해요'],[],[],[],[]];
export const t21GrammarManifest:readonly GrammarRow[]=t21Slugs.map((slug,i)=>({id:`ko:grammar:t21-${slug}`,unitId:'ko:unit:t21',lessonSlug:`t21-${slug}`,pattern:patterns[i]!,forms:forms[i]!,gloss:{vi:patterns[i]!}}));
