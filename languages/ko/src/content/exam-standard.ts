import type {ContentPack,ContentValidationIssue,Question} from '@solo/content-schema';
import {resolveText} from '@solo/core';
/** Authoring rubric, not an empirical difficulty scale or official per-item blueprint. */
export const assessmentPolicy={format:'TOPIK-I-PBT-practice',calibration:'unmeasured',officialPrediction:false,sectionSeconds:[2400,3600],sectionPoints:[100,100],source:'https://www.niied.go.kr/convert/preview/1764682307493/index.html'} as const;
export type ItemKind='picture'|'response'|'detail'|'gist'|'reason'|'cloze'|'notice'|'profile'|'not-true'|'inference'|'reading-detail';
export type ExamItemSpec={section:'listening'|'reading';kind:ItemKind;cognitiveDemand:'recognition'|'application'|'inference';evidence:'author-judgment'};
export function describeExamItem(index:number):ExamItemSpec {
 const reading=index-30;
 const kind:ItemKind=index<30?(index<3?'picture':index<6?'response':[17,20].includes(index)?'gist':[23,26,29].includes(index)?'reason':'detail'):(reading<8?'cloze':reading<16?'notice':[18,21,39].includes(reading)?'not-true':[34,35].includes(reading)?'inference':reading<28?'profile':'reading-detail');
 return {section:index<30?'listening':'reading',kind,cognitiveDemand:kind==='inference'?'inference':['response','gist','reason','not-true'].includes(kind)?'application':'recognition',evidence:'author-judgment'};
}
/** Anchors for the gaps found in the supplied textbook, with actual written examples and assessed forms. */
export const elementaryAnchors=[
 {key:'recipient',lesson:'t21-recipients',forms:['에게','한테','께'],scope:'consolidation'},
 {key:'intention',lesson:'t21-intentions',forms:['가려고','읽으려고','만들려고'],scope:'consolidation'},
 {key:'joint-suggestion',lesson:'t21-suggestions',forms:['갑시다','읽읍시다','만듭시다'],scope:'consolidation'},
 {key:'inability',lesson:'t21-cannot',forms:['못','못해요'],scope:'consolidation'},
 {key:'phone-exchange',lesson:'t22-listen-phone',forms:['통화','남기세요','다시'],scope:'practical-literacy'},
 {key:'volitional-choice',lesson:'t22-choices',forms:['마실래요','읽을래요','만들래요'],scope:'elementary-enrichment'},
 {key:'willingness',lesson:'t22-commitments',forms:['보내겠어요','확인하겠어요','듣겠어요'],scope:'elementary-enrichment'},
 {key:'activity-nominalization',lesson:'t22-activities',forms:['읽기예요','듣기예요','만드는 것을'],scope:'elementary-enrichment'},
] as const;
const prompt=(q:Question)=>typeof q.prompt==='string'?q.prompt:resolveText(q.prompt,'vi');
export function checkKoreanStandardization(pack:ContentPack):ContentValidationIssue[]{
 const issues:ContentValidationIssue[]=[];
 const add=(path:(string|number)[],message:string)=>issues.push({path,message});
 for(const target of elementaryAnchors){
  const index=pack.lessons.findIndex(l=>l.id===`ko:lesson:${target.lesson}`),lesson=pack.lessons[index];
  if(!lesson){add(['lessons'],`Missing coverage anchor ${target.key}`);continue;}
  const examples=lesson.blocks.filter(b=>b.kind==='example').map(b=>b.text).join(' ');
  const practiced=lesson.questions.map(q=>[prompt(q),q.stimulus?.text??'',q.kind==='choice'?q.options.map(o=>resolveText(o,'vi')).join(' '):q.acceptedAnswers.join(' ')].join(' ')).join(' ');
  for(const form of target.forms){
   if(!examples.includes(form))add(['lessons',index,'blocks'],`${target.key}: no example for ${form}`);
   if(!practiced.includes(form))add(['lessons',index,'questions'],`${target.key}: no practice for ${form}`);
  }
 }
 const testIndex=pack.tests?.findIndex(t=>t.id==='ko:test:t20-day77')??-1,test=pack.tests?.[testIndex];
 if(!test?.exam){add(['tests'],'Practice exam settings missing');return issues;}
 const bank=new Map(pack.assessments.map(q=>[q.id,q]));
 if(test.questionIds.length!==70||test.exam.sections.length!==2)add(['tests',testIndex],'PBT practice requires 30 listening and40 reading items');
 for(const [i,section]of test.exam.sections.entries()){
  if(section.questionIds.length!==[30,40][i]||section.durationSeconds!==assessmentPolicy.sectionSeconds[i])add(['tests',testIndex,'exam','sections',i],'Practice section count/time mismatch');
  if(section.questionIds.reduce((sum,id)=>sum+(test.exam!.weights[id]??0),0)!==assessmentPolicy.sectionPoints[i])add(['tests',testIndex,'exam','weights'],'Each practice section must total100 points');
 }
 const counts=new Map<string,number>();
 for(const [i,id]of test.questionIds.entries()){
  const q=bank.get(id);if(!q){add(['tests',testIndex,'questionIds',i],`Missing item ${id}`);continue;}
  const spec=q.extensions?.['ko:exam-item'] as ExamItemSpec|undefined;
  if(!spec){add(['tests',testIndex,'questionIds',i],'Missing item blueprint');continue;}
  const section=i<30?'listening':'reading';
  if(spec.section!==section||Boolean(q.stimulus)!==(section==='listening'))add(['tests',testIndex,'questionIds',i],'Item section/audio mismatch');
  if(q.kind!=='choice'||q.options.length!==4){add(['tests',testIndex,'questionIds',i],'Practice items need four choices');continue;}
  if(new Set(q.options.map(o=>resolveText(o,'vi').normalize('NFC').trim())).size!==4)add(['tests',testIndex,'questionIds',i],'Duplicate option text');
  if(spec.kind==='picture'&&q.optionImages?.length!==4)add(['tests',testIndex,'questionIds',i],'Picture item needs four illustrations');
  if(spec.kind==='not-true'&&!prompt(q).includes('KHÔNG'))add(['tests',testIndex,'questionIds',i],'Negative item instruction missing');
  if(spec.kind==='inference'&&!q.passage)add(['tests',testIndex,'questionIds',i],'Inference needs a passage');
  if(spec.evidence!=='author-judgment')add(['tests',testIndex,'questionIds',i],'Editorial demand must not be presented as observed difficulty');
  counts.set(spec.kind,(counts.get(spec.kind)??0)+1);
 }
 for(const [kind,minimum]of Object.entries({picture:3,response:3,gist:2,reason:3,cloze:8,notice:8,'not-true':3,inference:2}))if((counts.get(kind)??0)<minimum)add(['tests',testIndex],`Blueprint undercovers ${kind}`);
 return issues;
}
