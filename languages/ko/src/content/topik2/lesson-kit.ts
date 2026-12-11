/** Reuse lesson/schedule/grading construction while keeping level-two ownership and forms separate. */
import {topik2VocabManifest,topik2Forms} from '../manifest/topik2.ts';
import {topik1VocabManifest} from '../manifest/topik1.ts';
import {hangulVocabManifest} from '../manifest/hangul.ts';
import {sentenceVocabulary,buildTopikUnit} from '../topik1/lesson-template.ts';
import type {LessonSpec,AssessmentSpec} from '../topik1/lesson-template.ts';
export {translate} from '../topik1/lesson-template.ts';
export type {LessonSpec,AssessmentSpec,ChoiceSpec,TypedSpec} from '../topik1/lesson-template.ts';
/** Keep sentences intact so an inserted Korean demonstration never interrupts a Vietnamese phrase. */
export function splitLecture(text:string):string[]{
 const sentences=text.match(/[^.!?]+(?:[.!?]+|$)/gu)?.map(s=>s.trim()).filter(Boolean)??[];
 const chunks:string[]=[];
 for(const sentence of sentences){
  if(sentence.length>380)throw new Error('Split this lecture sentence into shorter sentences before publishing');
  const last=chunks.at(-1);
  if(last&&last.length+sentence.length+1<=380)chunks[chunks.length-1]=last+' '+sentence;
  else chunks.push(sentence);
 }
 return chunks;
}
const patterns:Readonly<Record<string,string>>={
 housework:'N(으)로 + V: công cụ và hành động.',
 'sequence-words':'먼저 A, 나중에 B; 시작 / 마무리.',
 ongoing:'V-고 있어요: hành động đang diễn ra.',
 'before-after':'V-기 전에 / V-(으)ㄴ 후에: trước / sau một việc.',
 'travel-places':'N에 가요 / N에서 V: đích đến và nơi thực hiện.',
 'travel-choices':'왕복 표 / 편도 표; 입장료 / 체험.',
 'try-doing':'V-아/어 봐요 / V-아/어 봤어요: thử / đã thử.',
 experience:'V-(으)ㄴ 적이 있어요/없어요: đã từng / chưa từng.',
 decisions:'V-기로 했어요: điều đã quyết định hoặc chốt.',
 permissions:'V-아/어도 돼요: xin phép hoặc cho phép làm một việc.',
 prohibitions:'V-(으)면 안 돼요: không được làm trong ngữ cảnh nội quy.',
 obligations:'V-아/어야 해요: việc cần hoặc phải làm theo ngữ cảnh.',
 'negative-requests':'V-지 마세요: lịch sự nhắc người nghe đừng làm.',
 'adjective-modifiers':'A-(으)ㄴ N: danh từ có đặc điểm đang mô tả.',
 'verb-modifiers':'V-는 N: danh từ gắn với hành động hiện tại hoặc thường lệ.',
 comparisons:'A는 B보다 더…; nhóm xác định + 제일…: so sánh hơn và nhất.',
 'choose-from-set':'N 중에서 고르다: chọn trong một nhóm và giữ tiêu chí đã nêu.',
 'request-exchange':'교환하고 싶어요 / 교환해도 돼요 / 교환했어요: muốn, được phép và đã đổi.',
 'speaker-commitments':'V-(으)ㄹ게요: người nói nhận sẽ thực hiện một việc với người nghe.',
 'decline-and-alternatives':'Từ chối một phương án, đề xuất phương án khác và kiểm lời chấp nhận.',
 'background-context':'V-는데 / A-(으)ㄴ데: nêu bối cảnh trước câu hỏi hoặc lời nhờ.',
 'requests-and-status':'Nêu hiện tượng, nhờ kiểm tra và giữ riêng yêu cầu với kết quả.',
 'travel-moments':'V/A-(으)ㄹ 때: thời điểm/tình huống, không tự xác nhận việc tương lai đã xảy ra.',
 'during-travel':'V-는 동안 / N 동안: trong lúc một việc diễn ra / trong một khoảng thời gian.',
 'after-completion':'V-고 나서: hoàn thành hành động trước rồi thực hiện việc sau.',
 'action-alternatives':'V-거나: nêu các lựa chọn hành động theo ngữ cảnh.',
 'recurring-units':'N마다: mỗi đơn vị hoặc cứ mỗi khoảng, viết liền với danh từ.',
 'becoming-states':'A-아/어지다: thay đổi trạng thái, phân biệt hiện trạng, kết quả và dự kiến.',
 'change-and-reasons':'Ôn -아/어서 với trạng thái/thay đổi: lý do được nói rõ khác nguyên nhân tự suy.',
 'tentative-states':'A-(으)ㄴ 것 같아요: phỏng đoán về trạng thái.',
 'tentative-actions':'V-는 것 같아요: phỏng đoán về hành động hiện tại.',
 'tentative-endings':'춥다 → 추운 것 같아요 / 만들다 → 만드는 것 같아요.',
 'evidence-and-hedge':'있다 / 없다 → 있는 / 없는 것 같아요.',
 conditions:'V/A-(으)면: nếu điều kiện thì hành động.',
};
export function levelTwoVocabulary(text:string,unit:number):string[]{
 const tokens:string[]=text.match(/[가-힣]+/gu)??[],rows=[...topik1VocabManifest,...topik2VocabManifest];
 const available=topik2VocabManifest.filter(r=>Number(r.unitId.split('-').at(-1))<=unit);
 const forms=topik2Forms.filter(f=>f.unit<=unit).filter(f=>tokens.includes(f.form)).flatMap(f=>rows.filter(r=>r.hangul===f.lemma).map(r=>r.id));
 const own=available.filter(r=>r.surfaceForms?.some(f=>tokens.includes(f))||tokens.some(t=>t===r.hangul||['이','가','은','는','을','를','에','에서','으로','로','도','예요','이에요','하고'].some(end=>t===r.hangul+end))).map(r=>r.id);
 const compared=unit<6?[]:[...hangulVocabManifest,...topik1VocabManifest,...available].filter(r=>tokens.includes(r.hangul+'보다')).map(r=>r.id);
 const recurring=unit<12?[]:[...hangulVocabManifest,...topik1VocabManifest,...available].filter(r=>tokens.includes(r.hangul+'마다')).map(r=>r.id);
 return [...new Set([...sentenceVocabulary(text,22,new Set(available.map(r=>r.id))),...forms,...own,...compared,...recurring])];
}
export function buildLevelTwoUnit(order:number,title:string,en:string,goals:readonly string[],specs:readonly LessonSpec[],assessment:readonly AssessmentSpec[],options:{authoredAt?:string}={}){
 const prefix=`s2u${order}`;
 return buildTopikUnit({file:`languages/ko/src/content/topik2/u${order}.ts`,authoredAt:options.authoredAt??'2026-12-03T00:00:00.000Z',stageId:'ko:stage:topik2',prefix,id:`ko:unit:topik2-${order}`,order,startDay:(order-1)*4+1,title,en,goals,specs,assessment,vocabulary:text=>levelTwoVocabulary(text,order),narrationChunks:splitLecture,grammar:specs.map(s=>({id:`ko:grammar:${prefix}-${s.slug}`,unitId:`ko:unit:topik2-${order}`,lessonSlug:`${prefix}-${s.slug}`,pattern:patterns[s.slug]??s.goal,forms:[],gloss:{vi:s.goal}}))});
}
