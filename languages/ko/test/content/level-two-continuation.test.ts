import {expect,it} from 'vitest';
import {buildCourseIndex,computeCourseState,emptyProgress,progressReducer} from '@solo/core';
import pack from '../../src/content/index.ts';

it.each([[12,45],[13,49]])('opens appended unit %i for existing learners without changing saved progress or waiting for a calendar day',(unit,dayNumber)=>{
 const index=buildCourseIndex(pack,'topik');
 const firstNew=index.days.findIndex(day=>day.unitId===`ko:unit:topik2-${unit}`);
 expect(firstNew).toBeGreaterThan(0);
 let progress=emptyProgress();
 for(const day of index.days.slice(0,firstNew)){
  for(const id of day.mainQuestIds){
   const quest=index.quests.get(id)!;
   for(const lessonId of quest.lessonIds)progress=progressReducer(progress,{type:'lesson-completed',lessonId,quest,at:'2026-12-08'});
  }
  const test=index.tests.get(day.testId)!;
  progress=progressReducer(progress,{type:'test-submitted',testId:test.id,correct:test.questionIds.length,total:test.questionIds.length,passed:true,wrongQuestionIds:[],at:'2026-12-08'});
 }
 const saved=structuredClone(progress);
 const before=computeCourseState({...index,days:index.days.slice(0,firstNew)},progress);
 expect(before.complete).toBe(true);
 const after=computeCourseState(index,progress);
 expect(after.completedDays).toBe(firstNew);
 expect(after.current?.day).toMatchObject({unitId:`ko:unit:topik2-${unit}`,day:dayNumber});
 expect(after.current?.mainQuests[0]?.status).toBe('available');
 expect(after.days[firstNew-1]?.next).toEqual({kind:'next-day',dayId:after.current!.day.id,reason:'day-done'});
 expect(after.current?.test?.status).toBe('locked');
 expect(after.days[firstNew+1]?.unlocked).toBe(false);
 expect(progress).toEqual(saved);
});
