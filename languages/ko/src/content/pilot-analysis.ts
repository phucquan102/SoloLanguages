import type {Question} from '@solo/content-schema';
import {gradeAnswer} from '../grading.ts';
export interface PilotParticipant {readonly key:string;readonly answers:readonly {questionId:string;input:string|number}[];}
/** Corrected item-rest Pearson correlation; null when either variable has no variation. */
function correlation(x:readonly number[],y:readonly number[]):number|null {
 if(x.length<2)return null;
 const mean=(ns:readonly number[])=>ns.reduce((s,n)=>s+n,0)/ns.length,mx=mean(x),my=mean(y);
 const xx=x.reduce((s,n)=>s+(n-mx)**2,0),yy=y.reduce((s,n)=>s+(n-my)**2,0);
 if(!xx||!yy)return null;
 return Math.max(-1,Math.min(1,x.reduce((s,n,i)=>s+(n-mx)*(y[i]!-my),0)/Math.sqrt(xx*yy)));
}
/** Screening statistics from genuine submitted inputs, never fabricated from editorial difficulty labels.
 * Flags are project heuristics for review, not an official TOPIK calibration rule.
 */
export function analyzePilot(questions:readonly Question[],weights:Readonly<Record<string,number>>,participants:readonly PilotParticipant[]){
 const ids=new Set(questions.map(q=>q.id)),byId=new Map(questions.map(q=>[q.id,q])),keys=new Set<string>();
 if(participants.length&&!questions.length)throw new Error('Empty pilot exam');
 if(ids.size!==questions.length||questions.some(q=>!Number.isFinite(weights[q.id])||weights[q.id]!<=0))throw new Error('Invalid pilot exam');
 const samples=participants.map(person=>{
  if(!person.key||keys.has(person.key))throw new Error('Pilot needs distinct participant keys');keys.add(person.key);
  const inputs=new Map(person.answers.map(a=>[a.questionId,a.input]));
  if(inputs.size!==person.answers.length||person.answers.some(a=>!ids.has(a.questionId)||typeof a.input!=='string'&&(!Number.isInteger(a.input)||a.input<0)))throw new Error('Invalid pilot responses');
  for(const answer of person.answers){const q=byId.get(answer.questionId)!;if(q.kind==='choice'?(answer.input!==''&&(typeof answer.input!=='number'||answer.input>=q.options.length)):typeof answer.input!=='string')throw new Error('Invalid pilot response type');}
  const results=questions.map(q=>gradeAnswer(inputs.get(q.id)??'',q).correct?1:0);
  return {inputs,results,points:results.reduce<number>((sum,n,i)=>sum+n*weights[questions[i]!.id]!,0)};
 });
 const items=questions.map((q,i)=>{
  const correct=samples.reduce((sum,s)=>sum+s.results[i]!,0),omitted=samples.filter(s=>!s.inputs.has(q.id)||s.inputs.get(q.id)==='').length;
  const facility=samples.length?correct/samples.length:null;
  const itemRestCorrelation=correlation(samples.map(s=>s.results[i]!),samples.map(s=>s.points-s.results[i]!*weights[q.id]!));
  const flags:string[]=[];
  if(samples.length<30)flags.push('small-sample');
  if(facility!==null&&facility<0.2)flags.push('review-hard-item');
  if(facility!==null&&facility>0.9)flags.push('review-easy-item');
  if(itemRestCorrelation!==null&&itemRestCorrelation<0)flags.push('review-negative-discrimination');
  return {questionId:q.id,n:samples.length,correct,omitted,facility,itemRestCorrelation,optionCounts:q.kind==='choice'?q.options.map((_,option)=>samples.filter(s=>s.inputs.get(q.id)===option).length):null,flags};
 });
 return {status:samples.length?'pilot-only':'unmeasured',participants:samples.length,officialScorePrediction:false,screeningThresholds:{minimumSample:30,easyFacility:0.9,hardFacility:0.2},items};
}
