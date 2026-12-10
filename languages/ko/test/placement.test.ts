import {expect,it} from 'vitest';
import {buildCourseIndex,createGrader,evaluatePlacement,quickPlacement} from '@solo/core';
import language from '../src/index.ts';
import pack from '../src/content/index.ts';
import {gradeAnswer} from '../src/grading.ts';
import {computeCourseState,computeCourseStats,emptyProgress,progressReducer} from '@solo/core';

const index=buildCourseIndex(pack,'topik'),plan=quickPlacement(index,language.placement)!;
const grader=createGrader({grade:gradeAnswer,textTools:language.textTools});
it('has a bounded original screen with valid authored starting points',()=>{
 expect(plan).toBeDefined();expect(plan.checkpoints.map(b=>b.questionIds.length)).toEqual([4,4,4]);
 expect(pack.placement).toHaveLength(12);
 expect(new Set(plan.checkpoints.flatMap(b=>b.questionIds)).size).toBe(12);
 for(const b of plan.checkpoints)expect(index.days.some(d=>d.id===b.targetDayId)).toBe(true);
 expect(plan.checkpoints[2]!.targetDayId).toBe('ko:day:s2u1-day1');
});
it('shows earlier stages as available to revisit, without marking them mastered or inflating progress',()=>{
 const progress=progressReducer(emptyProgress(),{type:'starting-point-set',dayId:'ko:day:s2u1-day1',source:'manual',at:'2026-12-11'});
 const route=computeCourseState(index,progress),stats=computeCourseStats(index,progress,route);
 expect(stats.stages.slice(0,3).map(s=>s.status)).toEqual(['bypassed','bypassed','current']);
 expect(stats).toMatchObject({earnedXp:0,completedDays:0,doneQuests:0,currentStageIndex:2});
 expect(route.days[0]?.mainQuests[0]?.status).toBe('available');
});
it.each([
 [0,4,'ko:day:h1-day1'],[1,8,'ko:day:t1-day1'],[2,12,'ko:day:t11-day41'],[3,12,'ko:day:s2u1-day1'],
]as const)('offers a route after %i passed bands using only %i answers',(passed,count,day)=>{
 const supplied=plan.checkpoints.flatMap(b=>b.questionIds).slice(0,count).map((id,i)=>{
  const q=index.questions.get(id)!;if(q.kind!=='choice')throw new Error('Quick screen should not require a Korean keyboard');
  return {questionId:id,input:i<passed*4?q.correctIndex:1000};
 });
 const result=evaluatePlacement(index,plan,supplied,grader);
 expect(result).toMatchObject({complete:true,recommendedDayId:day});
 expect(result.bands.length).toBe(passed===3?3:passed+1);
});
