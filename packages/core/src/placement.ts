import type {CourseIndex} from './content.ts';
import type {AnswerInput,Grader} from './grading.ts';

export interface PlacementCheckpoint {
 readonly id:string;
 readonly labels:Readonly<Record<string,string>>;
 readonly questionIds:readonly string[];
 /** Starting day suggested after passing this checkpoint. */
 readonly targetDayId:string;
 readonly minimumCorrect:number;
}
export interface QuickPlacement {readonly testId:string;readonly checkpoints:readonly PlacementCheckpoint[]}
export interface PlacementResult {
 readonly usedTranscript?:boolean;
 readonly testId:string;
 readonly recommendedDayId:string;
 readonly bands:readonly {readonly id:string;readonly correct:number;readonly total:number}[];
}
export interface PlacementEvaluation extends PlacementResult {readonly complete:boolean;readonly nextQuestionId?:string}

/** A bounded screening plan, limited to questions and starting days belonging to this course. */
export function quickPlacement(index:CourseIndex,source:{readonly course:string;readonly testId?:string;readonly checkpoints?:readonly PlacementCheckpoint[]}|undefined):QuickPlacement|undefined {
 if(!source?.testId||source.course!==index.courseCode||!source.checkpoints?.length)return undefined;
 const validId=(id:string)=>id.length<=128&&/^[a-zA-Z0-9][a-zA-Z0-9:_-]*$/u.test(id);
 if(!validId(source.testId))return undefined;
 const days=new Map(index.days.map((d,i)=>[d.id,i]));let previous=-1;const used=new Set<string>();const bands=new Set<string>();
 for(const band of source.checkpoints){
  const target=days.get(band.targetDayId);
  if(target===undefined||target<=previous||!validId(band.id)||!Object.values(band.labels).some(label=>label.trim().length>0)||bands.has(band.id)||!band.questionIds.length||!Number.isInteger(band.minimumCorrect)||band.minimumCorrect<1||band.minimumCorrect>band.questionIds.length)return undefined;
  bands.add(band.id);previous=target;
  for(const id of band.questionIds){if(used.has(id)||!index.questions.has(id))return undefined;used.add(id);}
 }
 if(used.size>16)return undefined;
 return {testId:source.testId,checkpoints:source.checkpoints};
}

/** Ordered answers only; an early failed band ends the screen, so later answers cannot override it. */
export function evaluatePlacement(index:CourseIndex,plan:QuickPlacement,answers:readonly {readonly questionId:string;readonly input:AnswerInput}[],grader:Grader):PlacementEvaluation {
 let cursor=0,recommendedDayId=index.days[0]!.id;
 const bands:{id:string;correct:number;total:number}[]=[];
 for(const band of plan.checkpoints){
  let correct=0;
  for(const id of band.questionIds){
   const answer=answers[cursor];
   if(!answer)return {testId:plan.testId,recommendedDayId,bands,complete:false,nextQuestionId:id};
   if(answer.questionId!==id)throw new Error('Invalid placement answer sequence');
   if(grader(index.questions.get(id)!,answer.input))correct++;
   cursor++;
  }
  bands.push({id:band.id,correct,total:band.questionIds.length});
  if(correct<band.minimumCorrect){
   if(cursor!==answers.length)throw new Error('Answers supplied after placement ended');
   return {testId:plan.testId,recommendedDayId,bands,complete:true};
  }
  recommendedDayId=band.targetDayId;
 }
 if(cursor!==answers.length)throw new Error('Extra placement answers');
 return {testId:plan.testId,recommendedDayId,bands,complete:true};
}
