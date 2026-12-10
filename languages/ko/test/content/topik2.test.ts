import * as prior0 from '../../src/content/manifest/topik1-t10.ts';
import * as prior1 from '../../src/content/manifest/topik1-t11.ts';
import * as prior2 from '../../src/content/manifest/topik1-t12.ts';
import * as prior3 from '../../src/content/manifest/topik1-t13.ts';
import * as prior4 from '../../src/content/manifest/topik1-t14.ts';
import * as prior5 from '../../src/content/manifest/topik1-t15.ts';
import * as prior6 from '../../src/content/manifest/topik1-t16.ts';
import * as prior7 from '../../src/content/manifest/topik1-t17.ts';
import * as prior8 from '../../src/content/manifest/topik1-t18.ts';
import * as prior9 from '../../src/content/manifest/topik1-t19.ts';
import * as prior10 from '../../src/content/manifest/topik1-t21.ts';
import * as prior11 from '../../src/content/manifest/topik1-t22.ts';
import * as prior12 from '../../src/content/manifest/topik1-t4.ts';
import * as prior13 from '../../src/content/manifest/topik1-t5.ts';
import * as prior14 from '../../src/content/manifest/topik1-t6.ts';
import * as prior15 from '../../src/content/manifest/topik1-t7.ts';
import * as prior16 from '../../src/content/manifest/topik1-t8.ts';
import * as prior17 from '../../src/content/manifest/topik1-t9.ts';
import * as prior18 from '../../src/content/manifest/topik1.ts';
import {describe,it,expect} from 'vitest';
import pack from '../../src/content/index.ts';
import * as first from '../../src/content/topik2/u1.ts';
import * as second from '../../src/content/topik2/u2.ts';
import * as third from '../../src/content/topik2/u3.ts';
import * as fourth from '../../src/content/topik2/u4.ts';
import * as fifth from '../../src/content/topik2/u5.ts';
import * as sixth from '../../src/content/topik2/u6.ts';
import * as seventh from '../../src/content/topik2/u7.ts';
import * as eighth from '../../src/content/topik2/u8.ts';
import * as ninth from '../../src/content/topik2/u9.ts';
import * as tenth from '../../src/content/topik2/u10.ts';
import * as eleventh from '../../src/content/topik2/u11.ts';
import * as twelfth from '../../src/content/topik2/u12.ts';
import * as thirteenth from '../../src/content/topik2/u13.ts';
import {topik1VocabManifest} from '../../src/content/manifest/topik1.ts';
import {topik2VocabManifest,topik2Forms} from '../../src/content/manifest/topik2.ts';
import {splitLecture,levelTwoVocabulary} from '../../src/content/topik2/lesson-kit.ts';
import {sentenceVocabulary} from '../../src/content/topik1/lesson-template.ts';
import {t20FutureForms} from '../../src/content/topik1/lesson-template.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {vietnameseReading} from '../../src/vietnamese-reading.ts';
import {listeningFallbacks} from '../../src/content/authoring-checks.ts';
import {registerTopikSuite} from './topik-suite.ts';
// Earlier stage declarations are prerequisites; do not infer new unit forms from their test answers.
const modules=[prior0,prior1,prior2,prior3,prior4,prior5,prior6,prior7,prior8,prior9,prior10,prior11,prior12,prior13,prior14,prior15,prior16,prior17,prior18];
const objects=Object.values(modules).flatMap(m=>Object.values(m).filter(Array.isArray).flat()) as Record<string,unknown>[];
const priorForms=objects.filter(v=>typeof v.lemma==='string').map(v=>({lemma:String(v.vocabHeadword??v.lemma),forms:Object.entries(v).filter(([k])=>!['lemma','vocabHeadword'].includes(k)).flatMap(([,x])=>typeof x==='string'&&/^[가-힣 ]+$/u.test(x)?[x]:Array.isArray(x)?x.filter((s):s is string=>typeof s==='string'&&/^[가-힣 ]+$/u.test(s)):[]),at:-1}));
const grammar=objects.filter(v=>Array.isArray(v.forms)&&typeof v.pattern==='string').flatMap(v=>v.forms as string[]);
const baseEndings=[...grammar,'은','는','이','가','의','에','에서','을','를','와','과','도','로','으로','부터','까지','하고','예요','이에요','에는','에서는','에게','한테','께','고','지','지만'];
for(const [order,content] of [[1,first],[2,second],[3,third],[4,fourth],[5,fifth],[6,sixth],[7,seventh],[8,eighth],[9,ninth],[10,tenth],[11,eleventh],[12,twelfth],[13,thirteenth]] as const){
 const prefix=`s2u${order}`,slugs=order===13?['change-markers','surroundings','becoming-states','change-and-reasons','listen-changes','read-room-changes','read-habit-logs','consolidation'].map(slug=>`${prefix}-${slug}`):order===12?['study-preparation','work-stages','after-completion','action-alternatives','recurring-units','listen-workflows','read-workflows','consolidation'].map(slug=>`${prefix}-${slug}`):order===11?['route-operations','waiting-estimates','travel-moments','during-travel','listen-updates','read-route','read-journeys','consolidation'].map(slug=>`${prefix}-${slug}`):order===10?['form-labels','bank-actions','read-and-check','requests-and-progress','listen-counters','read-postal-form','read-bank-records','consolidation'].map(slug=>`${prefix}-${slug}`):order===9?['housing-facilities','repair-steps','background-context','requests-and-status','listen-repairs','read-housing','read-service','consolidation'].map(slug=>`${prefix}-${slug}`):order===8?['attendance-words','reply-options','speaker-commitments','decline-and-alternatives','listen-replies','read-invitations','read-responses','consolidation'].map(slug=>`${prefix}-${slug}`):order===7?['product-info','exchange-actions','choose-from-set','request-exchange','listen-service','read-products','read-policy','consolidation'].map(slug=>`${prefix}-${slug}`):order===6?['dimensions','product-details','adjective-modifiers','verb-modifiers','comparisons','listen-descriptions','read-profiles','consolidation'].map(slug=>`${prefix}-${slug}`):content.lessons.map(l=>l.id.replace('ko:lesson:','')),start=(order-1)*4+1;
 const comprehension:Record<string,{heard:string;answer:string}>=order===1?{
  'ko:question:s2u1-listen-actions-pick-1':{heard:'지금 걸레로 책상을 닦고 있어요',answer:'책상을 닦고 있어요'},
  'ko:question:s2u1-listen-actions-pick-2':{heard:'지금 뭐 하고 있어요?',answer:'지금 방을 정리하고 있어요'},
  'ko:question:s2u1-consolidation-pick-2':{heard:'책을 읽기 전에 손을 씻어요',answer:'손을 씻고 책을 읽어요'},
  'ko:assessment:s2u1-day3-assessment-21':{heard:'지은 씨가 지금 책을 정리하고 있어요',answer:'지은 씨가 책을 정리하고 있어요'},
 }:order===2?{
  'ko:question:s2u2-listen-trip-pick-1':{heard:'부산에 가고 집에 올 거예요 왕복 표를 주세요',answer:'왕복 표'},
  'ko:question:s2u2-listen-trip-pick-2':{heard:'한국 음식을 먹어 봤어요?',answer:'네, 한국 음식을 먹어 봤어요'},
  'ko:question:s2u2-consolidation-pick-1':{heard:'어제 지하철을 타 봤어요',answer:'지하철을 타 봤어요'},
  'ko:assessment:s2u2-day7-assessment-21':{heard:'편도 표를 사고 싶어요 오늘 표를 살 거예요',answer:'편도 표를 사고 싶어요'},
 }:order===3?{
  'ko:question:s2u3-listen-experiences-pick-1':{heard:'한국 음식을 먹은 적은 있지만 만든 적은 없어요',answer:'한국 음식을 만든 적이 없어요'},
  'ko:question:s2u3-listen-experiences-pick-2':{heard:'부산에 간 적이 있어요?',answer:'네, 부산에 간 적이 있어요'},
  'ko:question:s2u3-consolidation-pick-1':{heard:'내일 공원에서 만나기로 했어요',answer:'내일 공원에서 만나요'},
  'ko:assessment:s2u3-day11-assessment-21':{heard:'수진 씨는 직접 음식을 만든 적이 있어요 지난번에 만들었어요',answer:'수진 씨는 직접 음식을 만든 적이 있어요'},
 }:order===4?{
  'ko:question:s2u4-listen-rules-pick-1':{heard:'물은 마셔도 돼요 음식은 먹으면 안 돼요',answer:'음식을 먹으면 안 돼요'},
  'ko:question:s2u4-listen-rules-pick-2':{heard:'신발을 벗어도 돼요?',answer:'네, 신발을 벗어도 돼요'},
  'ko:question:s2u4-consolidation-pick-1':{heard:'안에서 사진을 찍으면 안 돼요 밖에서 찍어도 돼요',answer:'안에서는 안 되고 밖에서 찍어도 돼요'},
  'ko:assessment:s2u4-day15-assessment-21':{heard:'촬영은 밖에서 해도 돼요 안에서 하면 안 돼요',answer:'밖에서 사진을 찍어도 돼요'},
 }:order===5?{
  'ko:question:s2u5-listen-priorities-pick-1':{heard:'오늘은 과제를 완료해야 해요 내일 제출해야 해요',answer:'오늘 완료하고 내일 제출해요'},
  'ko:question:s2u5-listen-priorities-pick-2':{heard:'지금 휴대폰을 사용해도 돼요?',answer:'아니요, 지금 사용하지 마세요'},
  'ko:question:s2u5-consolidation-pick-1':{heard:'목요일까지 과제를 완료해야 해요 금요일까지 제출해야 해요',answer:'금요일까지 제출해야 해요'},
  'ko:assessment:s2u5-day19-assessment-21':{heard:'오늘 목록을 확인해야 해요 신청서는 내일 제출해야 해요',answer:'오늘 목록을 확인해야 해요'},
 }:order===6?{
  'ko:question:s2u6-listen-descriptions-pick-1':{heard:'책을 읽는 사람은 민수 씨예요 작은 가방이 있어요',answer:'민수 씨는 책을 읽어요'},
  'ko:question:s2u6-listen-descriptions-pick-2':{heard:'가방을 사고 싶어요?',answer:'네, 주머니가 있는 가방을 사고 싶어요'},
  'ko:question:s2u6-consolidation-pick-1':{heard:'가방 세 개 중에서 수진 씨의 가방이 제일 비싸요',answer:'제일 비싼 가방은 수진 씨의 가방이에요'},
  'ko:assessment:s2u6-day23-assessment-21':{heard:'지은 씨의 가방은 민수 씨의 가방보다 무거워요',answer:'민수 씨의 가방은 지은 씨의 가방보다 가벼워요'},
 }:order===7?{
  'ko:question:s2u7-listen-service-pick-1':{heard:'제품을 교환하고 싶어요 재고를 먼저 확인해야 해요',answer:'제품을 교환하고 싶어요'},
  'ko:question:s2u7-listen-service-pick-2':{heard:'제품을 반품했어요 아직 환불을 받지 않았어요',answer:'제품을 반품했어요 환불은 아직 받지 않았어요'},
  'ko:question:s2u7-consolidation-pick-1':{heard:'직원이 수진 씨에게 만 원을 환불했어요',answer:'수진 씨가 직원에게 만 원을 받았어요'},
  'ko:assessment:s2u7-day27-assessment-21':{heard:'제품을 교환하고 싶어요 먼저 영수증과 제품 상태를 확인해야 해요',answer:'영수증과 제품 상태를 확인해야 해요'},
 }:order===8?{
  'ko:question:s2u8-listen-replies-pick-1':{heard:'제가 식당에 전화할게요',answer:'Người nói nhận sẽ gọi đến nhà hàng'},
  'ko:question:s2u8-listen-replies-pick-2':{heard:'금요일에는 참석하지 못해요 토요일은 괜찮아요',answer:'Thứ sáu không tham dự, thứ bảy thì thuận tiện'},
  'ko:question:s2u8-consolidation-pick-1':{heard:'제가 시간을 확인할게요 아직 확인하지 않았어요',answer:'Người nói nhận kiểm tra, vẫn chưa kiểm xong'},
  'ko:assessment:s2u8-day31-assessment-21':{heard:'제가 친구에게 메시지를 보낼게요',answer:'Người nói nhận sẽ gửi lời nhắn cho bạn'},
 }:order===9?{
  'ko:question:s2u9-listen-repairs-pick-1':{heard:'방에 온수가 없어요 제가 내일 오후 두 시에 점검할게요',answer:'Nhân viên nhận kiểm tra chiều mai, chưa có kết quả'},
  'ko:question:s2u9-listen-repairs-pick-2':{heard:'제가 화요일 오후 네 시에 점검할게요',answer:'화요일 오후 네 시'},
  'ko:question:s2u9-consolidation-pick-1':{heard:'점검 시간은 오후 두 시에서 네 시로 바꿨어요 아직 점검하지 않았어요',answer:'Đổi giờ kiểm sang bốn giờ, vẫn chưa kiểm'},
  'ko:assessment:s2u9-day35-assessment-21':{heard:'제가 내일 민수 씨의 방을 점검할게요 아직 점검하지 않았어요',answer:'Phòng Minsu được nhận kiểm ngày mai, chưa kiểm'},
 }:order===10?{
  'ko:question:s2u10-listen-counters-pick-1':{heard:'소포를 보냈어요 수취인은 아직 받지 않았어요',answer:'Đã gửi bưu kiện, người nhận vẫn chưa nhận'},
  'ko:question:s2u10-listen-counters-pick-2':{heard:'송금을 신청했어요 아직 송금하지 않았어요',answer:'Mới yêu cầu chuyển tiền, chưa thực hiện chuyển'},
  'ko:question:s2u10-consolidation-pick-1':{heard:'지은 씨는 민수 씨에게 만 원을 받았어요',answer:'Jieun đã nhận mười nghìn won từ Minsu'},
  'ko:assessment:s2u10-day39-assessment-21':{heard:'직원이 신청서를 확인했어요 아직 송금하지 않았어요',answer:'Đã kiểm đơn, chưa chuyển tiền'},
 }:order===11?{
  'ko:question:s2u11-listen-updates-pick-1':{heard:'출발 시간은 오전 열 시 이십 분으로 바꿨어요 아직 출발하지 않았어요',answer:'Mới cập nhật giờ xuất phát mười giờ hai mươi, chưa xuất phát'},
  'ko:question:s2u11-listen-updates-pick-2':{heard:'버스를 기다리는 동안 책을 읽었어요',answer:'Đã đọc sách trong khoảng đợi xe, chưa tự chứng minh đã lên xe'},
  'ko:question:s2u11-consolidation-pick-1':{heard:'도착할 때 친구에게 전화할게요 아직 도착하지 않았어요',answer:'Người nói nhận sẽ gọi khi đến, vẫn chưa đến'},
  'ko:assessment:s2u11-day43-assessment-21':{heard:'예상 도착 시간은 오전 열 시 오십 분이에요 아직 출발하지 않았어요',answer:'Dự kiến mười giờ năm mươi, chưa xác nhận đã đến'},
 }:order===12?{
  'ko:question:s2u12-listen-workflows-pick-1':{heard:'보고서를 검토했어요 아직 제출하지 않았어요',answer:'Đã rà soát báo cáo nhưng vẫn chưa nộp báo cáo'},
  'ko:question:s2u12-listen-workflows-pick-2':{heard:'도서관에서 복습하거나 집에서 복습해요 장소는 아직 정하지 않았어요',answer:'Nơi ôn cuối cùng mà người nói đã lựa chọn'},
  'ko:question:s2u12-consolidation-pick-1':{heard:'자료를 읽고 나서 발표할게요 아직 자료를 읽지 않았어요',answer:'Mới nhận sẽ trình bày sau đọc, vẫn chưa đọc tài liệu'},
  'ko:assessment:s2u12-day47-assessment-21':{heard:'수업마다 자료를 읽어요 오늘은 수업이 없어요',answer:'Mỗi buổi học đọc tài liệu; hôm nay không có buổi học'},
 }:{
  'ko:question:s2u13-listen-changes-pick-1':{heard:'생활이 좋아지지 않았어요',answer:'Sinh hoạt chắc chắn đã xấu đi so với trước'},
  'ko:question:s2u13-listen-changes-pick-2':{heard:'내일 날씨가 따뜻해질 거예요',answer:'Mới dự kiến ngày mai ấm hơn, chưa phải kết quả'},
  'ko:question:s2u13-consolidation-pick-1':{heard:'방은 밝아졌어요 책상은 여전히 작아요',answer:'Phòng đã sáng hơn, nhưng bàn vẫn nhỏ như mô tả'},
  'ko:assessment:s2u13-day51-assessment-21':{heard:'환경이 예전보다 좋아졌어요 온도는 아직 확인하지 않았어요',answer:'Môi trường đã tốt hơn trước; nhiệt độ vẫn chưa được kiểm'},
 };
 registerTopikSuite({name:`TOPIK grade2 unit${order}`,stageId:'ko:stage:topik2',prefix,unitId:content.unit.id,slugs,schedule:content.schedule,days:[start,start+1,start+2,start+3],wordCount:order<3?13:12,vocabRows:topik2VocabManifest.filter(r=>r.unitId===content.unit.id),earlierRows:[...topik1VocabManifest,...topik2VocabManifest.filter(r=>Number(r.unitId.split('-').at(-1))<order)],grammarRows:[],reviewOnlyLessons:slugs.slice(2),comprehensionListening:comprehension,
 inflections:[...priorForms,...t20FutureForms.map(f=>({lemma:f.lemma,forms:[f.form],at:-1})),...topik2Forms.filter(f=>f.unit<=order).map(f=>({lemma:f.lemma,forms:[f.form],at:f.unit<order?-1:f.at}))],
 formsAfter:Object.fromEntries(slugs.map((slug,i)=>[slug,[...baseEndings,...(order>=2||i>=2?['있어요']:[]),...(order>=2||i>=3?['전에','후에']:[]),...(order>=2?['봐요','봤어요','보세요','면','으면']:[]),...(order>3||order===3&&i>=2?['적','적이','적은']:[]),...(order>4||order===4&&i>=2?['되다','돼요','되어요','됩니다','됩니까','되고']:[]),...(order>5||order===5&&i>=3?['말다','마세요','말아요','마요','마십시오']:[]),...(order>6||order===6&&i>=4?['보다','더','제일','중에서']:[]),...(order>11||order===11&&i>=2?['때','으']:[]),...(order>11||order===11&&i>=3?['동안']:[]),...(order>12||order===12&&i>=2?['나서']:[]),...(order>12||order===12&&i>=3?['거나']:[]),...(order>12||order===12&&i>=4?['마다']:[]),...(order===13&&i>=2?['아','어지다','지다']:[])]])),
 strictSpacingIds:order===13?['ko:question:s2u13-becoming-states-type-3','ko:question:s2u13-change-and-reasons-type-3']:order===12?['ko:question:s2u12-after-completion-type-3','ko:question:s2u12-recurring-units-type-3']:order===1?['ko:question:s2u1-ongoing-type-3']:order===3?['ko:question:s2u3-experience-type-3']:order===4?['ko:question:s2u4-permissions-type-3','ko:question:s2u4-prohibitions-type-3']:order===5?['ko:question:s2u5-obligations-type-3','ko:question:s2u5-negative-requests-type-3']:order===6?['ko:question:s2u6-adjective-modifiers-type-3','ko:question:s2u6-verb-modifiers-type-3']:order===7?['ko:question:s2u7-choose-from-set-type-3','ko:question:s2u7-request-exchange-type-3']:order===8?['ko:question:s2u8-speaker-commitments-type-3','ko:question:s2u8-decline-and-alternatives-type-3']:order===9?['ko:question:s2u9-background-context-type-3','ko:question:s2u9-requests-and-status-type-3']:order===10?['ko:question:s2u10-read-and-check-type-3','ko:question:s2u10-requests-and-progress-type-3']:order===11?['ko:question:s2u11-travel-moments-type-3','ko:question:s2u11-during-travel-type-3']:[],wrongForms:['닥아요','들고','들고 있어요','듣어고','듣어고 있어요','읽고있어요','들기','만들은','들은','마시어고','만들으면','만드는면','듣으면','들기면','읽기','듣은','미르어요','들기로','만든기로','듣으기로','간적이','되요','안돼요','듣어도','쓰어도','쓰도','만드면','닫면','해야해요','듣어야','듣야','쓰야','쓰어야','들지','가지마세요','듣으지','만들야','만들으야','좋는','가볍는','들는','튼튼는','중','갈께요','만들을게요','들게요','듣을게요','만들께요','들는데','듣은데','불편하는데','불편해요데','넓는데','넓어요데','만들는데','만들은데'],
 names:['민수','지은','수진','서울','부산'],skills:order===12?Object.fromEntries(slugs.map((slug,i)=>[slug,['vocabulary','vocabulary','grammar','grammar','grammar','listening','reading','reading'][i]!])):order>=7?Object.fromEntries(slugs.map((slug,i)=>[slug,['vocabulary','vocabulary','grammar','grammar','listening','reading','reading','reading'][i]!])):order===6?Object.fromEntries(slugs.map((slug,i)=>[slug,['vocabulary','vocabulary','grammar','grammar','grammar','listening','reading','reading'][i]!])):Object.fromEntries(content.lessons.map(l=>[l.id.replace('ko:lesson:',''),l.skill])),checkpoint:{day:start+3,counts:[4,4,12],reviews:[]},dailyDays:[start,start+1,start+2],unitFile:`languages/ko/src/content/topik2/u${order}.ts`,
 acceptToken:(token,at)=>/^[영공일이삼사오육칠팔구십백천만]+(?:이에요|예요)?$/u.test(token)||['것','것을','것이','수','집에','이에요'].includes(token)||['한','두','세','네','아홉','열','열한','다섯','여섯','일곱','여덟','스물','삼','오'].includes(token)||[...topik1VocabManifest,...topik2VocabManifest.filter(r=>Number(r.unitId.split('-').at(-1))<order||Number(r.unitId.split('-').at(-1))===order&&slugs.indexOf(r.lessonSlug)<=at)].some(r=>['verb','adjective'].includes(r.pos)&&['고','지','지만'].some(t=>token===r.hangul.slice(0,-1)+t)),
 });
}
describe('level two has a genuine course boundary',()=>{
 it('dates each new authoring run without rewriting previous unit provenance',()=>{
  for(const [content,day] of [[seventh,'2026-12-04'],[eighth,'2026-12-05'],[ninth,'2026-12-06'],[tenth,'2026-12-06'],[eleventh,'2026-12-07'],[twelfth,'2026-12-08'],[thirteenth,'2026-12-09']] as const){
   const ownedIds=new Set(topik2VocabManifest.filter(row=>row.unitId===content.unit.id).map(row=>row.id));
   for(const record of [content.unit,...content.lessons,...content.lessons.flatMap(l=>l.questions),...content.assessments,...content.days,...content.tests,...pack.vocab.filter(v=>ownedIds.has(v.id))]){
    expect(record.provenance?.retrievedAt,record.id).toBe(`${day}T00:00:00.000Z`);
    expect(record.review?.date,record.id).toBe(day);
   }
  }
  expect(sixth.lessons[0]!.provenance?.retrievedAt).toBe('2026-12-03T00:00:00.000Z');
 });
 it('does not insert a demonstration in the middle of a lecture sentence',()=>{
  const text=('Một câu đầy đủ về công cụ và phương tiện. ').repeat(20).trim();
  const parts=splitLecture(text);expect(parts.length).toBeGreaterThan(1);expect(parts.join(' ')).toBe(text);
  for(const part of parts)expect(part.endsWith('.')).toBe(true);
  expect(()=>splitLecture('x'.repeat(381)+'.')).toThrow();
 });
 it('retains the unit boundary when indexing recipient aliases',()=>{
  expect(sentenceVocabulary('친구에게',20)).not.toContain('ko:vocab:chingu');
  expect(sentenceVocabulary('친구에게',21)).toContain('ko:vocab:chingu');
 });
 it('keeps unit/lesson/day ids distinct and all new words available in the Vietnamese reader',()=>{
  expect(pack.days!.filter(d=>d.stageId==='ko:stage:topik2').map(d=>d.day)).toEqual(Array.from({length:52},(_,i)=>i+1));
  for(const row of topik2VocabManifest){expect(vietnameseReading(row.hangul),row.id).toBeTruthy();expect(pack.vocab.find(v=>v.id===row.id)?.stageId).toBe('ko:stage:topik2');}
 });
 it('indexes the comparison baseline only from its taught unit and keeps noun metadata',()=>{
  expect(levelTwoVocabulary('가방보다',5)).not.toContain('ko:vocab:gabang');
  expect(levelTwoVocabulary('가방보다',6)).toContain('ko:vocab:gabang');
  expect(levelTwoVocabulary('과제보다',6)).toContain('ko:vocab:gwaje');
  expect(levelTwoVocabulary('책보다',6)).toContain('ko:vocab:chaek');
  expect(levelTwoVocabulary('손잡이보다',5)).not.toContain('ko:vocab:sonjabi');
  expect(levelTwoVocabulary('손잡이보다',6)).toContain('ko:vocab:sonjabi');
 });
 it('does not reinterpret an earlier road subject as the later word for length',()=>{
  expect(sentenceVocabulary('길이 좁아요',19)).toContain('ko:vocab:gil');
  expect(sentenceVocabulary('길이 좁아요',19)).not.toContain('ko:vocab:giri');
  expect(levelTwoVocabulary('길이 좁아요',5)).not.toContain('ko:vocab:giri');
  expect(levelTwoVocabulary('치마 길이를 확인해요',6)).toContain('ko:vocab:giri');
  expect(levelTwoVocabulary('주머니와 단추가 있어요',6)).toEqual(expect.arrayContaining(['ko:vocab:jumeoni','ko:vocab:danchu']));
 });
 it('retrieves every new word in questions on two later days',()=>{
  for(const [unit,days]of [[first,[3,4]],[second,[7,8]],[third,[11,12]],[fourth,[15,16]],[fifth,[19,20]],[sixth,[23,24]],[seventh,[27,28]],[eighth,[31,32]],[ninth,[35,36]],[tenth,[39,40]],[eleventh,[43,44]],[twelfth,[47,48]],[thirteenth,[51,52]]] as const)for(const word of topik2VocabManifest.filter(r=>r.unitId===unit.unit.id))for(const day of days){
   const ids=unit.schedule.find(d=>d.day===day)!.mainLessons;
   expect(unit.lessons.filter(l=>ids.includes(l.id.replace('ko:lesson:',''))).flatMap(l=>l.questions).some(q=>q.vocabIds?.includes(word.id)),`${word.id} day${day}`).toBe(true);
  }
 });
 it('distinguishes ongoing action, sequence, trying, and a conditional plan',()=>{
  const q=(id:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:${id}`)!;
  expect(gradeAnswer('저는 방을 정리했어요',q('s2u1-ongoing-type-2')).correct).toBe(false);
  expect(gradeAnswer('저는 음악을 듣고있어요',q('s2u1-ongoing-type-3')).correct).toBe(false);
  expect(gradeAnswer('저는 선물을 만들기 전에 쉬어요',q('s2u1-before-after-type-3')).correct).toBe(false);
  expect(gradeAnswer('저는 가방을 만들고 싶어요',q('s2u2-try-doing-type-3')).correct).toBe(false);
  expect(gradeAnswer('시간이 있어서 박물관에 갈 거예요',q('s2u2-conditions-type-1')).correct).toBe(false);
 });
 it('distinguishes past experience from ability, intention and a completed action',()=>{
  const q=(id:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:${id}`)!;
  const experience=q('s2u3-experience-type-2');
  expect(gradeAnswer('저는 가방을 만든 적이 없어요',experience).correct).toBe(true);
  expect(gradeAnswer('저는 가방을 만들 수 없어요',experience).correct).toBe(false);
  expect(gradeAnswer('저는 가방을 만들려고 해요',experience).correct).toBe(false);
  const decision=q('s2u3-decisions-type-1');
  expect(gradeAnswer('저는 내일 편지를 읽기로 했어요',decision).correct).toBe(true);
  expect(gradeAnswer('저는 내일 편지를 읽었어요',decision).correct).toBe(false);
 });
 it('checks experience spacing and retains dictation while allowing declared polite writing variants',()=>{
  const q=(id:string)=>pack.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:${id}`)!;
  expect(gradeAnswer('저는 서울에 간적이 있어요',q('s2u3-experience-type-3')).correct).toBe(false);
  expect(gradeAnswer('저는 서울에 간 적이 있어요',q('s2u3-experience-type-3')).correct).toBe(true);
  expect(gradeAnswer('저는 내일 편지를 읽기로 했습니다',q('s2u3-decisions-type-1')).correct).toBe(false);
  expect(gradeAnswer('저는 공원에서 수진 씨를 만나기로 했습니다',q('s2u3-decisions-type-2')).correct).toBe(true);
 });
 it('uses a meaning fallback rather than imposing Latin RR on level-two dictation',()=>{
  expect(listeningFallbacks(pack)).toEqual([]);
  const damaged={...pack,lessons:pack.lessons.map(l=>l.id!=='ko:lesson:s2u1-housework'?l:{...l,questions:l.questions.map(q=>q.kind!=='typed'||!q.stimulus?q:{...q,stimulus:{...q.stimulus,fallback:{prompt:{vi:'Gõ lại: 저는 오늘 책을 정리해요'}}}})})};
  expect(listeningFallbacks(damaged).length).toBeGreaterThan(0);
 });
 it('does not grade ability or inability as permission or a prohibition',()=>{
  const question=(slug:string)=>fourth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u4-${slug}`)!;
  const permission=question('permissions-type-2');
  expect(gradeAnswer('여기에서 신발을 벗어도 돼요',permission).correct).toBe(true);
  expect(gradeAnswer('여기에서 신발을 벗을 수 있어요',permission).correct).toBe(false);
  expect(gradeAnswer('여기에서 신발을 벗었어요',permission).correct).toBe(false);
  const prohibition=question('prohibitions-type-2');
  expect(gradeAnswer('이 가방에 책을 넣으면 안 돼요',prohibition).correct).toBe(true);
  expect(gradeAnswer('이 가방에 책을 넣을 수 없어요',prohibition).correct).toBe(false);
 });
 it('requires the requested contracted spelling and word boundaries in the two writing checks',()=>{
  const question=(slug:string)=>fourth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u4-${slug}`)!;
  const permission=question('permissions-type-3'),prohibition=question('prohibitions-type-3');
  expect(gradeAnswer('빵을 먹어도 돼요',permission).correct).toBe(true);
  for(const input of ['빵을 먹어도되요','빵을 먹어도 되요','빵을 먹어도돼요','빵을 먹어도 되어요']) expect(gradeAnswer(input,permission).correct,input).toBe(false);
  expect(gradeAnswer('여기에서 커피를 마시면 안 돼요',prohibition).correct).toBe(true);
  for(const input of ['여기에서 커피를 마시면 안돼요','여기에서 커피를 마시면 안 되요','여기에서 커피를 마셔도 돼요']) expect(gradeAnswer(input,prohibition).correct,input).toBe(false);
 });
 it('keeps obligations separate from permission and completion, and requests separate from statements',()=>{
  const question=(slug:string)=>fifth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u5-${slug}`)!;
  const obligation=question('obligations-type-2'),request=question('negative-requests-type-2');
  expect(gradeAnswer('저는 금요일까지 과제를 제출해야 해요',obligation).correct).toBe(true);
  for(const input of ['저는 금요일까지 과제를 제출해도 돼요','저는 금요일까지 과제를 제출했어요']) expect(gradeAnswer(input,obligation).correct,input).toBe(false);
  expect(gradeAnswer('오늘 무리하지 마세요',request).correct).toBe(true);
  for(const input of ['오늘 무리하지 않아요','오늘 무리하지 못해요']) expect(gradeAnswer(input,request).correct,input).toBe(false);
 });
 it('checks the auxiliary word boundaries only when the obligation or request prompt requires them',()=>{
  const question=(slug:string)=>fifth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u5-${slug}`)!;
  const obligation=question('obligations-type-3'),request=question('negative-requests-type-3');
  expect(gradeAnswer('저는 과제를 완료해야 해요',obligation).correct).toBe(true);
  expect(gradeAnswer('저는 과제를 완료해야해요',obligation).correct).toBe(false);
  expect(gradeAnswer('여기에서 쓰레기를 버리지 마세요',request).correct).toBe(true);
  expect(gradeAnswer('여기에서 쓰레기를 버리지마세요',request).correct).toBe(false);
  expect(gradeAnswer('여기에서 쓰레기를 버리면 안 돼요',request).correct).toBe(false);
 });
 it('keeps adjective descriptions and present action modifiers in their requested forms',()=>{
  const question=(slug:string)=>sixth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u6-${slug}`)!;
  const adjective=question('adjective-modifiers-type-2'),action=question('verb-modifiers-type-2');
  expect(gradeAnswer('저는 편리한 가방을 사고 싶어요',adjective).correct).toBe(true);
  expect(gradeAnswer('저는 편리해요 가방을 사고 싶어요',adjective).correct).toBe(false);
  expect(gradeAnswer('저는 음악을 듣는 사람을 기다려요',action).correct).toBe(true);
  expect(gradeAnswer('저는 음악을 들은 사람을 기다려요',action).correct).toBe(false);
  expect(gradeAnswer('저는 음악을 들는 사람을 기다려요',action).correct).toBe(false);
 });
 it('retains comparison direction and the stated superlative group',()=>{
  const question=(slug:string)=>sixth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u6-${slug}`)!;
  const comparison=question('comparisons-type-2'),superlative=question('comparisons-type-3');
  expect(gradeAnswer('민수 씨의 가방은 지은 씨의 가방보다 더 가벼워요',comparison).correct).toBe(true);
  expect(gradeAnswer('지은 씨의 가방은 민수 씨의 가방보다 더 가벼워요',comparison).correct).toBe(false);
  expect(gradeAnswer('가방 세 개 중에서 민수 씨의 가방이 제일 싸요',superlative).correct).toBe(true);
  expect(gradeAnswer('가방 세 개 중에서 민수 씨의 가방이 제일 가벼워요',superlative).correct).toBe(false);
 });
 it('requires a word boundary before the noun in the two explicit modifier writing checks',()=>{
  const question=(slug:string)=>sixth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u6-${slug}`)!;
  const adjective=question('adjective-modifiers-type-3'),action=question('verb-modifiers-type-3');
  expect(gradeAnswer('저는 큰 가방을 사요',adjective).correct).toBe(true);
  expect(gradeAnswer('저는 큰가방을 사요',adjective).correct).toBe(false);
  expect(gradeAnswer('저는 책을 읽는 사람을 기다려요',action).correct).toBe(true);
  expect(gradeAnswer('저는 책을 읽는사람을 기다려요',action).correct).toBe(false);
 });
 it('keeps a completed exchange distinct from a request or permission to exchange',()=>{
  const question=seventh.lessons.flatMap(l=>l.questions).find(q=>q.id==='ko:question:s2u7-request-exchange-type-2')!;
  expect(gradeAnswer('저는 어제 이 제품을 교환했어요',question).correct).toBe(true);
  for(const input of ['저는 어제 이 제품을 교환하고 싶었어요','저는 어제 이 제품을 교환해도 됐어요','저는 어제 이 제품을 반품했어요']) expect(gradeAnswer(input,question).correct,input).toBe(false);
 });
 it('requires the requested word boundaries for choosing from a group and wanting to return an item',()=>{
  const question=(slug:string)=>seventh.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u7-${slug}`)!;
  const selection=question('choose-from-set-type-3'),request=question('request-exchange-type-3');
  expect(gradeAnswer('저는 제품 세 개 중에서 이 제품을 골라요',selection).correct).toBe(true);
  for(const input of ['저는 제품 세 개중에서 이 제품을 골라요','저는 제품 세 개보다 이 제품을 골라요']) expect(gradeAnswer(input,selection).correct,input).toBe(false);
  expect(gradeAnswer('저는 이 제품을 반품하고 싶어요',request).correct).toBe(true);
  expect(gradeAnswer('저는 이 제품을 반품하고싶어요',request).correct).toBe(false);
  expect(gradeAnswer('저는 이 제품을 환불하고 싶어요',request).correct).toBe(false);
 });
 it('uses all stated product criteria and does not replace missing eligibility conditions with one satisfied condition',()=>{
  const key=(slug:string)=>{
   const question=seventh.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u7-${slug}`)!;
   if(question.kind!=='choice') throw new Error(`Expected a reading choice: ${slug}`);
   return question.options[question.correctIndex];
  };
  expect(key('choose-from-set-pick-1')).toBe('수진 씨의 가방');
  expect(key('choose-from-set-pick-2')).toBe('지은 씨의 가방');
  expect(key('choose-from-set-pick-3')).toBe('제일 무거워요');
  expect(key('read-policy-pick-1')).toEqual({vi:'Còn thiếu yêu cầu mang hộp'});
  expect(key('read-policy-pick-2')).toEqual({vi:'Không đổi theo quy tắc hết tồn kho'});
 });
 it('uses the requested speaker commitment without substituting intention or a completed action',()=>{
  const question=(slug:string)=>eighth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u8-${slug}`)!;
  const offer=question('speaker-commitments-type-2'),attendance=question('speaker-commitments-type-4');
  expect(gradeAnswer('제가 도서관에서 기다릴게요',offer).correct).toBe(true);
  for(const input of ['제가 도서관에서 기다리려고 해요','제가 도서관에서 기다렸어요','수진 씨가 도서관에서 기다릴게요']) expect(gradeAnswer(input,offer).correct,input).toBe(false);
  expect(gradeAnswer('제가 토요일에 참석할게요',attendance).correct).toBe(true);
  expect(gradeAnswer('제가 토요일에 참석했어요',attendance).correct).toBe(false);
 });
 it('keeps written 게요 distinct from the tense pronunciation and rejects an inserted word boundary',()=>{
  const question=(slug:string)=>eighth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u8-${slug}`)!;
  const check=question('speaker-commitments-type-3'),proposal=question('decline-and-alternatives-type-3');
  expect(gradeAnswer('제가 시간을 확인할게요',check).correct).toBe(true);
  for(const input of ['제가 시간을 확인할께요','제가 시간을 확인할 게요']) expect(gradeAnswer(input,check).correct,input).toBe(false);
  expect(gradeAnswer('제가 시간을 제안할게요',proposal).correct).toBe(true);
  expect(gradeAnswer('제가 시간을 제안할께요',proposal).correct).toBe(false);
 });
 it('requires acceptance of a counterproposal and does not infer dislike from one refusal',()=>{
  const question=(slug:string)=>eighth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u8-${slug}`)!;
  const key=(slug:string)=>{
   const q=question(slug);
   if(q.kind!=='choice') throw new Error(`Expected a comprehension choice: ${slug}`);
   const answer=q.options[q.correctIndex]!;
   return typeof answer==='string'?answer:answer['vi'];
  };
  const pending=question('read-responses-pick-1').prompt;
  expect(typeof pending==='string'?pending:pending['vi']).toMatch(/chưa.*xác nhận/u);
  expect(key('read-responses-pick-1')).toBe('Minsu đã đồng ý đúng giờ và nơi mới');
  expect(key('read-responses-pick-2')).toBe('토요일 오후 세 시');
  expect(key('read-responses-pick-4')).toBe('Nhận sẽ gọi, vẫn chưa gọi');
  expect(key('consolidation-pick-3')).toBe('Người đó có ghét người mời hay không');
 });
 it('uses the requested background construction and keeps a request distinct from an offer or completed work',()=>{
  const question=(slug:string)=>ninth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u9-${slug}`)!;
  const background=question('background-context-type-2'),request=question('requests-and-status-type-2');
  expect(gradeAnswer('저는 여기에서 사는데 관리실이 어디에 있어요',background).correct).toBe(true);
  expect(gradeAnswer('저는 여기에서 살는데 관리실이 어디에 있어요',background).correct).toBe(false);
  expect(gradeAnswer('오늘 시설을 점검해 주세요',request).correct).toBe(true);
  for(const input of ['제가 오늘 시설을 점검할게요','오늘 시설을 점검했어요']) expect(gradeAnswer(input,request).correct,input).toBe(false);
 });
 it('joins the background ending to its predicate in the explicit spacing checks',()=>{
  const question=(slug:string)=>ninth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u9-${slug}`)!;
  const state=question('background-context-type-3'),action=question('requests-and-status-type-3');
  expect(gradeAnswer('소음이 있는데 관리실이 어디에 있어요',state).correct).toBe(true);
  expect(gradeAnswer('소음이 있는 데 관리실이 어디에 있어요',state).correct).toBe(false);
  expect(gradeAnswer('직원이 전등을 수리하는데 저는 집에서 기다려요',action).correct).toBe(true);
  expect(gradeAnswer('직원이 전등을 수리하는 데 저는 집에서 기다려요',action).correct).toBe(false);
 });
 it('keeps each room report and the updated inspection appointment separate from a completed repair',()=>{
  const key=(slug:string)=>{
   const q=ninth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u9-${slug}`)!;
   if(q.kind!=='choice') throw new Error(`Expected a service comprehension choice: ${slug}`);
   const answer=q.options[q.correctIndex]!;
   return typeof answer==='string'?answer:answer['vi'];
  };
  expect(key('read-service-pick-1')).toBe('민수 씨의 이 층 방');
  expect(key('read-service-pick-2')).toBe('Sửa đèn phòng Sujin hôm qua');
  expect(key('read-service-pick-3')).toBe('화요일 오후 네 시');
  expect(key('read-service-pick-4')).toBe('Giờ sửa chữa');
  expect(key('listen-repairs-pick-3')).toBe('Nguyên nhân chính xác của tiếng ồn');
 });
 it('keeps postal sender and recipient labels distinct and stages the new form-writing verb',()=>{
  const key=(slug:string)=>{
   const q=tenth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u10-${slug}`)!;
   if(q.kind!=='choice') throw new Error(`Expected a labeled-form choice: ${slug}`);
   const answer=q.options[q.correctIndex]!; return typeof answer==='string'?answer:answer['vi'];
  };
  expect(key('read-postal-form-pick-1')).toBe('지은 씨');
  expect(key('read-postal-form-pick-2')).toBe('서울');
  expect(key('consolidation-pick-2')).toBe('수취인');
  expect(levelTwoVocabulary('작성하는데',9)).not.toContain('ko:vocab:jakseonghada');
  expect(levelTwoVocabulary('작성하는데',10)).toContain('ko:vocab:jakseonghada');
 });
 it('does not turn a transfer request, checked form or mailed parcel into confirmed receipt',()=>{
  const question=(slug:string)=>tenth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u10-${slug}`)!;
  const request=question('requests-and-progress-type-3');
  expect(gradeAnswer('저는 송금하고 싶어요',request).correct).toBe(true);
  expect(gradeAnswer('저는 송금했어요',request).correct).toBe(false);
  const key=(slug:string)=>{
   const q=question(slug); if(q.kind!=='choice') throw new Error(`Expected a service-state choice: ${slug}`);
   const answer=q.options[q.correctIndex]!; return typeof answer==='string'?answer:answer['vi'];
  };
  expect(key('listen-counters-pick-1')).toBe('Đã gửi bưu kiện, người nhận vẫn chưa nhận');
  expect(key('listen-counters-pick-2')).toBe('Mới yêu cầu chuyển tiền, chưa thực hiện chuyển');
  expect(key('consolidation-pick-1')).toBe('Jieun đã nhận mười nghìn won từ Minsu');
 });
 it('preserves checking before form writing and explicit word boundaries in the review patterns',()=>{
  const question=(slug:string)=>tenth.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u10-${slug}`)!;
  const before=question('read-and-check-type-3'),request=question('requests-and-progress-type-3');
  expect(gradeAnswer('저는 신청서를 작성하기 전에 성명을 확인해요',before).correct).toBe(true);
  for(const input of ['저는 신청서를 작성하기전에 성명을 확인해요','저는 신청서를 작성한 후에 성명을 확인해요']) expect(gradeAnswer(input,before).correct,input).toBe(false);
  expect(gradeAnswer('저는 송금하고싶어요',request).correct).toBe(false);
 });

});

describe('unit11 travel moments, intervals and service records',()=>{
 const question=(slug:string)=>eleventh.lessons.flatMap(l=>l.questions).find(q=>q.id===`ko:question:s2u11-${slug}`)!;
 const key=(slug:string)=>{const q=question(slug);if(q.kind!=='choice')throw new Error('Expected a travel comprehension choice');const a=q.options[q.correctIndex]!;return typeof a==='string'?a:a.vi;};
 it('keeps the requested temporal pattern, irregular stems and bound-noun spacing',()=>{
  for(const [id,right,wrong]of [
   ['travel-moments-type-2','저는 갈아탈 때 시간표를 확인해요',['저는 갈아타을 때 시간표를 확인해요','저는 갈아타는 동안 시간표를 확인해요']],
   ['travel-moments-type-3','저는 내릴 때 가방을 확인해요',['저는 내릴때 가방을 확인해요','저는 내리을 때 가방을 확인해요']],
   ['during-travel-type-3','저는 버스를 기다리는 동안 책을 읽어요',['저는 버스를 기다리는동안 책을 읽어요','저는 버스를 기다릴 동안 책을 읽어요']],
   ['during-travel-type-4','친구가 선물을 만드는 동안 저는 책을 읽어요',['친구가 선물을 만들는 동안 저는 책을 읽어요']],
  ]as const){const q=question(id);expect(gradeAnswer(right,q).correct,id).toBe(true);for(const value of wrong)expect(gradeAnswer(value,q).correct,`${id}: ${value}`).toBe(false);}
  expect(question('travel-moments-type-2').prompt).toMatchObject({vi:expect.stringContaining('-(으)ㄹ 때')});
  expect(question('during-travel-type-3').prompt).toMatchObject({vi:expect.stringContaining('V-는 동안')});
 });
 it('introduces service verbs at the new unit and checks the explicitly requested contractions',()=>{
  for(const [surface,id]of [['운행해요','unhaenghada'],['정차해요','jeongchahada'],['대기해요','daegihada'],['소요돼요','soyodoeda'],['지연돼요','jiyeondoeda']]as const){
   expect(levelTwoVocabulary(surface,10)).not.toContain(`ko:vocab:${id}`);expect(levelTwoVocabulary(surface,11)).toContain(`ko:vocab:${id}`);
  }
  const duration=question('waiting-estimates-type-3'),delay=question('waiting-estimates-type-4');
  expect(gradeAnswer('삼십 분이 소요돼요',duration).correct).toBe(true);expect(gradeAnswer('삼십 분이 소요되요',duration).correct).toBe(false);
  expect(gradeAnswer('출발이 지연됐어요',delay).correct).toBe(true);expect(gradeAnswer('출발이 지연됬어요',delay).correct).toBe(false);
  expect(topik2Forms).toContainEqual({unit:11,at:2,lemma:'듣다',form:'들을'});
  expect(topik2Forms).toContainEqual({unit:11,at:3,lemma:'듣다',form:'듣는'});
 });
 it('distinguishes passing/stopping, planned times, actual arrival and a pending promise',()=>{
  expect(key('read-route-pick-1')).toBe('학교');expect(key('read-route-pick-2')).toBe('삼십 분');expect(key('read-route-pick-3')).toBe('오전 열 시 이십 분');
  expect(key('read-route-pick-4')).toBe('Người đi đã đến ga');
  expect(key('read-journeys-pick-1')).toBe('오전 열한 시');expect(key('read-journeys-pick-2')).toBe('지은 씨');
  expect(key('read-journeys-pick-3')).toBe('Trong khoảng đợi xe buýt');
  expect(key('read-journeys-pick-4')).toBe('Giờ thực tế là mười một giờ, khác dự kiến mười giờ năm mươi');
  expect(key('consolidation-pick-1')).toBe('Người nói nhận sẽ gọi khi đến, vẫn chưa đến');
 });
});
