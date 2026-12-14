import {t22ConstructedForms} from '../manifest/topik1-t22.ts';
import {t21ConstructedForms} from '../manifest/topik1-t21.ts';
import {t19ReasonForms,t19FutureForms,t19Directions} from '../manifest/topik1-t19.ts';
import {t18ReasonForms,t18FutureForms} from '../manifest/topik1-t18.ts';
import {t17AbilityForms,t17HelpForms} from '../manifest/topik1-t17.ts';
import { t15RequestForms } from '../manifest/topik1-t15.ts';
import type { SpeechAct } from '../extension-schemas.ts';
import { t14PurposeForms, t14ProposalForms } from '../manifest/topik1-t14.ts';
import { t11PastForms } from '../manifest/topik1-t11.ts';
import type { Lesson, LessonBlock, LessonGuide, Question, Unit } from '@solo/content-schema';
import type { GrammarRow } from '../manifest/topik1.ts';
import { topik1VocabManifest } from '../manifest/topik1.ts';
import { hangulVocabManifest } from '../manifest/hangul.ts';
import { vocabIdsInText } from '../authoring-checks.ts';
import { assertSchedule } from '../schedule.ts';
import type { ScheduleRow } from '../schedule.ts';
import type { Listen } from '../hangul/kit.ts';
import { dialogue, finishUnit, hangul, introducedBy, item, mistake, narration, objective, POLITE, TYPE_SENTENCE, questionKit, rule, say, sentence, tip, vi } from './kit.ts';
export type ChoiceSpec=readonly [prompt:string,options:readonly [string,string,string,...string[]],correct:number,explanation:string,passage?:string|undefined,listen?:Listen|undefined];
export type TypedSpec=readonly [prompt:string,answer:string,explanation:string,speechAct?:SpeechAct|undefined,passage?:string|undefined,mode?:'hangul'|'hangul-strict-spacing'|undefined,alternatives?:readonly string[]|undefined];
export interface LessonSpec {
 slug:string;title:string;en:string;skill:string;goal:string;rule:string;lecture:string;
 lectureIntro?: string;
 guide?: LessonGuide;
 table?: {caption:string;columns:readonly string[];rows:readonly (readonly string[])[]};
 examples:readonly (readonly [string,string])[];chat:readonly (readonly [string,string])[];
 mistakes:readonly (readonly [string,string,string])[];choices:readonly ChoiceSpec[];types:readonly TypedSpec[];review:readonly [TypedSpec|ChoiceSpec,TypedSpec|ChoiceSpec];
}
export type AssessmentSpec=readonly [day:number,category:'lesson-a'|'lesson-b'|'review',question:TypedSpec|ChoiceSpec];
export const translate=(text:string)=>`Viết bằng chữ Hangul ${POLITE}, đủ tiểu từ của mẫu: “${text}”`;
/** Productive future forms explicitly rehearsed in T20 preparation. */
export const t20FutureForms=[{lemma:'먹다',form:'먹을'},{lemma:'일하다',form:'일할'},{lemma:'타다',form:'탈'},{lemma:'설명하다',form:'설명할'}];
const knownHeadwords=new Set(topik1VocabManifest.map(row=>row.hangul));
const levelOneVocabIds=new Set([...hangulVocabManifest,...topik1VocabManifest].map(row=>row.id));
/** Compile token aliases once instead of scanning every word and every ending per sentence.
 * Each alias retains its earliest unit; older lessons must not acquire later constructions.
 */
const baseParticles=['이에요','예요','은','는','이','가','의','에서','에','을','를','하고','와','과','부터','까지','까지예요','도','께서','으로','로','까지의'];
const aliasesByToken=new Map<string,{id:string;from:number}[]>();
const numeralRows=topik1VocabManifest.filter(r=>r.pos==='numeral');
for(const row of topik1VocabManifest){
 const introduced=Number(row.unitId.split(':t')[1]);
 const add=(token:string,from=introduced)=>{const values=aliasesByToken.get(token)??[];const found=values.find(v=>v.id===row.id);if(found)found.from=Math.min(found.from,from);else values.push({id:row.id,from});aliasesByToken.set(token,values);};
 add(row.hangul);for(const form of row.surfaceForms??[])add(form);
 if(['verb','adjective'].includes(row.pos)){
  add(row.hangul.slice(0,-1)+'지만',Math.max(introduced,13));
  for(const ending of ['고','지'])add(row.hangul.slice(0,-1)+ending,Math.max(introduced,row.pos==='verb'?9:13));
 }
 for(const ending of [...baseParticles,'에게','한테','께']){
  const token=row.hangul+ending;
  if(!knownHeadwords.has(token)&&!(ending==='하고'&&knownHeadwords.has(row.hangul+'하다')))add(token,Math.max(introduced,['에게','한테','께'].includes(ending)?21:0));
 }
}
const presentVerbForms=new Set(topik1VocabManifest.flatMap(row=>row.surfaceForms??[]));
const pastVerbForms=new Set([...presentVerbForms,...t11PastForms.flatMap(f=>[f.past,...(f.full?[f.full]:[])])]);
/** Later courses opt in to their introduced IDs; a new homograph must not retag earlier lessons. */
export const sentenceVocabulary=(text:string,unitOrder:number,extraVocabIds?:ReadonlySet<string>):string[]=>{
 const tokens:string[]=text.match(/[가-힣]+/gu)??[];
 const verbForms=unitOrder>=11?pastVerbForms:presentVerbForms;
 const matched=new Set<string>();
 for(const [index,token]of tokens.entries())for(const alias of aliasesByToken.get(token)??[]){
  if(alias.from<=unitOrder&&!(alias.id==='ko:vocab:an'&&token==='안'&&verbForms.has(tokens[index+1]??'')))matched.add(alias.id);
 }
 const native=/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉)?$/u;
 const requestIds=unitOrder<15?[]:t15RequestForms.filter(f=>tokens.includes(f.polite)||tokens.includes(f.alternative)).flatMap(f=>topik1VocabManifest.filter(r=>r.hangul===f.lemma).map(r=>r.id));
 const extendedIds=unitOrder<17?[]:[...t17AbilityForms.filter(f=>tokens.some((token,i)=>token===f.form&&tokens[i+1]==='수')),...t17HelpForms.filter(f=>text.replace(/\s/gu,'').includes(f.form.replace(/\s/gu,'')))].flatMap(f=>topik1VocabManifest.filter(r=>r.hangul===f.lemma).map(r=>r.id));
 const reasonPlanIds=unitOrder<18?[]:[...t18ReasonForms.filter(f=>tokens.includes(f.form)),...(unitOrder>=19?t19ReasonForms.filter(f=>tokens.includes(f.form)):[]),...[...t18FutureForms,...(unitOrder>=19?t19FutureForms:[]),...(unitOrder>=20?t20FutureForms:[])].filter(f=>tokens.some((token,i)=>token===f.form&&['거예요','것이에요'].includes(tokens[i+1]??'')))].flatMap(f=>topik1VocabManifest.filter(r=>r.hangul===f.lemma).map(r=>r.id));
 const newerIds=unitOrder<21?[]:[...t21ConstructedForms,...(unitOrder>=22?t22ConstructedForms:[])].filter(f=>tokens.includes(f.form)).flatMap(f=>topik1VocabManifest.filter(row=>row.hangul===f.lemma).map(row=>row.id));
 const directionIds=unitOrder<19?[]:t19Directions.filter(f=>f.forms.some(form=>tokens.includes(form))).flatMap(f=>topik1VocabManifest.filter(r=>r.hangul===f.lemma).map(r=>r.id));
 const constructionIds=unitOrder<14?[]:[...t14PurposeForms,...t14ProposalForms].filter(f=>tokens.includes(f.form)).flatMap(f=>topik1VocabManifest.filter(r=>r.hangul===f.lemma).map(r=>r.id));
 const pastIds=unitOrder<11?[]:t11PastForms.filter(form=>tokens.includes(form.past)||(form.full!==undefined&&tokens.includes(form.full))).flatMap(form=>topik1VocabManifest.filter(row=>row.hangul===(form.vocabHeadword??form.lemma)).map(row=>row.id));
 for(const row of numeralRows)if(Number(row.unitId.split(':t')[1])<=unitOrder&&tokens.some(token=>native.test(token)&&token.includes(row.hangul)))matched.add(row.id);
 return [...new Set([...newerIds,...directionIds,...reasonPlanIds,...extendedIds,...requestIds,...constructionIds,...pastIds,...vocabIdsInText(text).filter(id=>id!=='ko:vocab:gae'&&(levelOneVocabIds.has(id)||extraVocabIds?.has(id))),...topik1VocabManifest.filter(row=>matched.has(row.id)).map(row=>row.id)])];
};
/** Shared construction only; lesson content and assessment answers remain explicitly authored per unit. */
export function buildTopikUnit(config:{file:string;authoredAt?:string;icon?:string;stageId?:string;prefix?:string;vocabulary?:(text:string)=>string[];narrationChunks?:(text:string)=>string[];id:string;order:number;startDay:number;title:string;en:string;goals:readonly string[];specs:readonly LessonSpec[];grammar:readonly GrammarRow[];assessment:readonly AssessmentSpec[];schedule?:readonly ScheduleRow[];aliases?:readonly (readonly [string,string])[]}) {
 const {meta,choice,typed}=questionKit(config.file,config.authoredAt??'2026-11-27T00:00:00.000Z');
 const stage=config.stageId??'ko:stage:topik1',prefix=config.prefix??`t${config.order}`;
 const vocabulary=config.vocabulary??((text:string)=>sentenceVocabulary(text,config.order));
 const C=(key:string,q:ChoiceSpec):Question=>{const question=choice({key,prompt:q[0],options:q[1].map(x=>/\p{Script=Latin}/u.test(x)?vi(x):x),correctIndex:q[2],explanation:q[3],vocabIds:vocabulary(q[0]+' '+q[1].join(' ')+' '+(q[4]??'')+' '+(q[5]?.speak??'')),...(q[5]?{listen:q[5]}:{})});return q[4]===undefined?question:{...question,passage:q[4]};};
 const T=(key:string,q:TypedSpec,listen=false):Question=>{
  const answers=[q[1],...(!listen?(q[6]??[]):[])];
  if(!listen && q[5] !== 'hangul-strict-spacing' && !q[0].includes('rút gọn')) for(const [a,b] of config.aliases??[]) {
   if(q[1].includes(a)) answers.push(q[1].replace(a,b));
   if(q[1].includes(b)) answers.push(q[1].replace(b,a));
  }
  // A location may precede the subject in ordinary Korean; dictation preserves the spoken order.
  if(!listen && q[5] !== 'hangul-strict-spacing') for(const answer of [...answers]) {
   const located=/^([가-힣 ]+?[이가은는]) ([가-힣 ]+에) (있어요|없어요)$/u.exec(answer);
   if(located) answers.push(`${located[2]} ${located[1]} ${located[3]}`);
  }
  const question=typed({key,prompt:listen?TYPE_SENTENCE:q[0],answers:[...new Set(answers)],mode:q[5]??'hangul',explanation:q[2],vocabIds:vocabulary(q[0]+' '+answers.join(' ')+' '+(q[4]??'')),...(q[3]?{speechAct:q[3]}:{}),...(listen?{listen:{speak:q[1],fallback:q[0].replace(POLITE,'(câu lịch sự)')}}:{})});
  return q[4]===undefined?question:{...question,passage:q[4]};
 };
 const unit:Unit={id:config.id,stageId:stage,order:config.order,titles:{vi:config.title,en:config.en},canDo:config.goals.map(vi),...meta({declaration:'unit',item:prefix})};
 const rawLessons:Lesson[]=config.specs.map((spec,index)=>{
  const slug=`${prefix}-${spec.slug}`,own=introducedBy(config.id,slug);
  const demo=(text:string)=>text.replace(/[^가-힣\s]/gu,' ').replace(/\s+/gu,' ').trim();
  const chunks=config.narrationChunks?.(spec.lecture)??spec.lecture.match(/.{1,380}(?:\s|$)/gu)??[spec.lecture];
  const firstDemo=demo(spec.examples[0]![0]);
  const opening=firstDemo.length*2+2<=40?firstDemo:spec.examples.flatMap(([text])=>text.split(/[.!?]/u)).map(demo).filter(text=>text.length>0&&text.length*2+2<=40).sort((a,b)=>a.length-b.length)[0]??firstDemo;
  const intro=spec.lectureIntro??`${spec.title.replace(/[가-힣]+/gu,'').trim()}. Nghe mẫu rồi đọc theo.`;
  const segments=[say(intro),hangul(`${opening}, ${opening}`),...chunks.flatMap((text,i)=>[say(text.trim()),hangul(demo(spec.examples[(i+1)%spec.examples.length]![0]))]),say('Đọc lại ví dụ, che mẫu rồi tự viết ba câu. Sau đó làm phần chọn và tự gõ. Nếu sai, đọc lời giải, nghe lại mẫu rồi thử lại sau mười phút.'),hangul(demo(spec.examples[2]![0]))];
  const blocks:LessonBlock[]=spec.examples.map(([text,translation])=>sentence({text,translation,speak:text.split(' / ').map(demo).join(' | '),vocabIds:vocabulary(text).filter(id=>own.includes(id))}));
  return {id:`ko:lesson:${slug}`,stageId:stage,unitId:config.id,order:index+1,skill:spec.skill,titles:{vi:spec.title,en:spec.en},vocabIds:own,
   ...(spec.guide ? { guide: spec.guide } : {}),
   blocks:[narration({segments}),objective({text:spec.goal}),rule({text:spec.rule,pattern:config.grammar[index]!.pattern}),...(spec.table?[{kind:'table' as const,caption:vi(spec.table.caption),columns:spec.table.columns.map(vi),rows:spec.table.rows}]:[]),...blocks,dialogue({lines:spec.chat.map(([ko,text],i)=>({who:i===0?'A':'B',ko,vi:text})),vocabIds:vocabulary(spec.chat.map(x=>x[0]).join(' ')).filter(id=>own.includes(id))}),...spec.mistakes.map(([wrong,right,text])=>mistake({wrong,right,text})),tip({variant:'pattern',text:spec.rule}),tip({variant:'strategy',text:'Hôm nay làm hai việc:\n• Che mẫu rồi tự đọc và viết ba ví dụ, mở mẫu đối chiếu tiểu từ và vị trí.\n• Làm lại câu sai sau 10 phút; giải thích mốc thời gian, nơi chốn hoặc góc nhìn của câu.'})],
   questions:[...spec.choices.map((q,i)=>C(`${slug}-pick-${i+1}`,q)),...spec.types.map((q,i)=>T(`${slug}-type-${i+1}`,q,i===0)),...spec.review.map((q,i)=>typeof q[2]==='number'?C(`${slug}-review-${i+1}`,q as ChoiceSpec):T(`${slug}-review-${i+1}`,q as TypedSpec))],...meta({declaration:'lessons',item:slug})};
 });
 const schedule:ScheduleRow[]=config.schedule?[...config.schedule]:Array.from({length:4},(_,i)=>{const day=config.startDay+i;return {day,mainLessons:config.specs.slice(i*2,i*2+2).map(x=>`${prefix}-${x.slug}`),sideQuests:[],test:{slug:`${prefix}-day${day}`,kind:i===3?'unit':'daily',warmUp:false,reviewVocabIds:[]}};});
 assertSchedule(schedule,config.startDay);
 const items=config.assessment.map(([day,category,q],i)=>item({day,category,question:typeof q[2]==='number'?C(`${prefix}-day${day}-assessment-${i+1}`,q as ChoiceSpec):T(`${prefix}-day${day}-assessment-${i+1}`,q as TypedSpec)}));
 const lessonMeta=Object.fromEntries(config.specs.map(({slug,goal})=>[`${prefix}-${slug}`,{icon:config.icon??'집',reason:vi(goal)}]));
 return {unit,rawLessons,schedule,...finishUnit({unitId:config.id,stageId:stage,meta,rawLessons,particleLessons:[],schedule,items,lessonMeta,checkpointTitles:{vi:`Checkpoint ${prefix.toUpperCase()}: ${config.title}`,en:`${prefix.toUpperCase()} checkpoint: ${config.en}`}})};
}
