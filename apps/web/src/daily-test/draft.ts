import type {Question} from '@solo/content-schema';
import {audioKey,gradeOutcome,startTest,testReducer} from '@solo/core';
import type {AnswerInput,GradeOutcome,Grader,KeyValueStorage,TestSession} from '@solo/core';
import type {Answers} from '../api/client.ts';

export interface DailyTestRun {
  readonly seed:string;
  readonly session:TestSession;
  readonly answers:Answers;
  readonly input?:AnswerInput|undefined;
  readonly pending?:GradeOutcome|undefined;
  readonly delivery:'active'|'pending'|'confirmed';
}
export interface DailyTestDraftStore {
  readonly fingerprint:string;
  load():{run:DailyTestRun|undefined;status:'missing'|'ok'|'invalid'|'unavailable'};
  save(run:DailyTestRun):boolean;
  clear(seed:string):boolean;
}
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const validInput=(q:Question|undefined,input:unknown):input is AnswerInput=>Boolean(q&&(q.kind==='choice'
  ?typeof input==='number'&&Number.isInteger(input)&&input>=0&&input<q.options.length
  :typeof input==='string'&&input.length<=4000));
export const dailyTestDraftKey=(scope:{accountId:string|null;language:string;course:string;testId:string})=>
  `solo:daily-test-draft:v1:${JSON.stringify([scope.accountId===null?['local']:['account',scope.accountId],scope.language,scope.course,scope.testId])}`;
export const newDailyTestRun=(questions:readonly Question[],seed:string):DailyTestRun=>({seed,session:startTest(questions.length),answers:[],delivery:'active'});
export function dailyTestWithInput(run:DailyTestRun,input:AnswerInput,questions:readonly Question[]):DailyTestRun|undefined {
  if(run.session.finished||run.pending||!validInput(questions[run.session.index],input))return;
  return {...run,input};
}
function accept(run:DailyTestRun,input:AnswerInput,outcome:GradeOutcome,questions:readonly Question[]):DailyTestRun {
  const questionId=questions[run.session.index]!.id;
  const session=testReducer(run.session,{type:'answer',questionId,correct:outcome.correct});
  return {...run,session,answers:[...run.answers,{questionId,input}],input:undefined,pending:undefined,delivery:session.finished?'pending':'active'};
}
export function submitDailyTestInput(run:DailyTestRun,input:AnswerInput,questions:readonly Question[],grader:Grader):DailyTestRun|undefined {
  if(run.session.finished||run.pending||!validInput(questions[run.session.index],input)||typeof input==='string'&&!input.trim())return;
  const outcome=gradeOutcome(grader,questions[run.session.index]!,input);
  return outcome.feedback?{...run,input,pending:outcome}:accept(run,input,outcome,questions);
}
export function continueDailyTest(run:DailyTestRun,questions:readonly Question[]):DailyTestRun|undefined {
  if(!run.pending||run.input===undefined||run.session.finished)return;
  return accept(run,run.input,run.pending,questions);
}
/** Recover the cursor from ordered submitted inputs and regrade them; never trust stored correctness/index. */
export function createDailyTestDraftStore(storage:KeyValueStorage|undefined,key:string,passRatio:number,questions:readonly Question[],grader:Grader):DailyTestDraftStore {
  const signature = (items: readonly Question[]) => audioKey('daily-test-draft-v1', JSON.stringify({
    passRatio, questions: items.map(({ provenance: _p, review: _r, ...q }) => q),
  }));
  const fingerprint = signature(questions);
  // A new listening item may extend a draft only if every prior question still matches.
  const previous = questions.at(-1)?.id.startsWith('ko:assessment:daily-listen-')
    ? signature(questions.slice(0, -1)) : null;
  function parse(value:unknown):DailyTestRun|undefined {
    if(!record(value)||value.version!==1||(value.fingerprint!==fingerprint &&
      !(previous !== null && value.fingerprint === previous && value.delivery === 'active'))||typeof value.seed!=='string'||!value.seed.length||value.seed.length>200
      ||!Array.isArray(value.answers)||value.answers.length>questions.length||typeof value.held!=='boolean'||!['active','pending','confirmed'].includes(String(value.delivery)))return;
    let run=newDailyTestRun(questions,value.seed);
    for(const [index,answer] of value.answers.entries()){
      const q=questions[index];
      if(!record(answer)||answer.questionId!==q?.id||!validInput(q,answer.input)||typeof answer.input==='string'&&!answer.input.trim())return;
      run=accept(run,answer.input,gradeOutcome(grader,q!,answer.input),questions);
    }
    if((value.delivery!=='active')!==run.session.finished)return;
    if(value.input!==undefined){
      if(run.session.finished||!validInput(questions[run.session.index],value.input))return;
      run={...run,input:value.input};
    }
    if(value.held){
      if(run.input===undefined||typeof run.input==='string'&&!run.input.trim())return;
      run={...run,pending:gradeOutcome(grader,questions[run.session.index]!,run.input)};
    }
    return value.delivery === 'confirmed' ? { ...run, delivery: 'confirmed' } : run;
  }
  return {
    fingerprint,
    load(){
      if(!storage)return {run:undefined,status:'unavailable'};
      let raw:string|null;try{raw=storage.getItem(key);}catch{return {run:undefined,status:'unavailable'};}
      if(raw===null)return {run:undefined,status:'missing'};
      try{const run=raw.length<=1_000_000?parse(JSON.parse(raw)):undefined;return {run,status:run?'ok':'invalid'};}catch{return {run:undefined,status:'invalid'};}
    },
    save(run){
      if(!storage)return false;
      try{const raw=JSON.stringify({version:1,fingerprint,seed:run.seed,answers:run.answers,input:run.input,held:Boolean(run.pending),delivery:run.delivery});if(raw.length>1_000_000)return false;storage.setItem(key,raw);return true;}catch{return false;}
    },
    clear(seed){
      if(!storage)return false;
      try{const raw=storage.getItem(key);if(raw!==null){const value:unknown=JSON.parse(raw);if(!record(value)||value.seed!==seed)return false;}storage.removeItem(key);return true;}catch{return false;}
    },
  };
}
