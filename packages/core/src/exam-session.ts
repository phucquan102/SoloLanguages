import type {ExamSettings} from '@solo/content-schema';
import type {AnswerInput} from './grading.ts';
export interface ExamSession {
 readonly phase:'intro'|'active'|'finished';readonly section:number;readonly index:number;readonly deadline:number;
 readonly inputs:Readonly<Record<string,AnswerInput>>;
}
export type ExamEvent={readonly type:'start';readonly now:number}|{readonly type:'tick';readonly now:number}|{readonly type:'go';readonly questionId:string;readonly now:number}|{readonly type:'record'|'answer';readonly questionId:string;readonly input:AnswerInput;readonly now:number}|{readonly type:'next-section';readonly section:number;readonly now:number};
export const newExamSession=():ExamSession=>({phase:'intro',section:0,index:0,deadline:0,inputs:{}});
/** Expired time carries into later sections, including after a suspended/backgrounded browser wakes up. */
function elapsed(session:ExamSession,exam:ExamSettings,now:number):ExamSession {
 let next=session;
 while(next.phase==='active'&&now>=next.deadline){
  const section=next.section+1;
  next=section>=exam.sections.length?{...next,phase:'finished'}:{...next,section,index:0,deadline:next.deadline+exam.sections[section]!.durationSeconds*1000};
 }
 return next;
}
export function reduceExamSession(session:ExamSession,exam:ExamSettings,event:ExamEvent):ExamSession {
 if(!Number.isFinite(event.now))return session;
 if(event.type==='start')return session.phase==='intro'?{...session,phase:'active',deadline:event.now+exam.sections[0]!.durationSeconds*1000}:session;
 const active=elapsed(session,exam,event.now);
 if(active.phase!=='active'||event.type==='tick')return active;
 const section=exam.sections[active.section]!;
 if(event.type==='next-section'){
  if(event.section!==active.section)return active;
  const next=active.section+1;
  return next>=exam.sections.length?{...active,phase:'finished'}:{...active,section:next,index:0,deadline:event.now+exam.sections[next]!.durationSeconds*1000};
 }
 if(event.type==='go'){
  const index=section.questionIds.indexOf(event.questionId);
  return index<0?active:{...active,index};
 }
 // A click arriving after expiry cannot answer or skip the first question of the next section.
 if(section.questionIds[active.index]!==event.questionId)return active;
 return {...active,inputs:{...active.inputs,[event.questionId]:event.input},index:event.type==='answer'?Math.min(active.index+1,section.questionIds.length-1):active.index};
}
