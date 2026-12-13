import { accountContextHeader } from '@solo/api-contract/account-context';
import type {LearningResponse} from '@solo/api-contract';
import {beforeEach,expect,it} from 'vitest';
import {createApp} from '../src/app.ts';
import {parseEnv} from '../src/env.ts';
import {tokenHash} from '../src/routes/auth.ts';
import {fixtureCourse} from './fixtures/course.ts';
import {memoryRepository} from './fixtures/repository.ts';

let app:ReturnType<typeof createApp>;
let accountId:string;
const now=new Date('2026-12-11T01:00:00Z'),token='p'.repeat(43),base='/v1/courses/xx/starter';
const request=(path:string,method='GET',body?:unknown)=>app.request(path,{method,headers:{Origin:'http://127.0.0.1:5173','Content-Type':'application/json',Cookie:`solo-session=${token}`,[accountContextHeader]:accountId},...(body?{body:JSON.stringify(body)}:{})});
beforeEach(async()=>{
 const course=fixtureCourse();
 course.module={...course.module,placement:{course:'starter',levels:['1'],testId:'screen-v1',checkpoints:[{id:'one',labels:{vi:'Nhóm'},questionIds:['q-one'],targetDayId:'day2',minimumCorrect:1}]}};
 const repository=memoryRepository(),user=await repository.createAccount('qa@example.invalid','unused-hash','QA');
 accountId=user!.id;
 await repository.createSession(accountId,tokenHash(token),new Date(now.getTime()+60000));
 app=createApp({env:parseEnv({DATABASE_URL:'postgres://test@localhost/test',NODE_ENV:'test'}),repository,courses:[course],now:()=>now,ping:async()=>{}});
});
it('grades on the server, persists a recommendation and opens the selected day without fake progress',async()=>{
 const screened=await request(`${base}/placement`,'POST',{revision:0,testId:'screen-v1',answers:[{questionId:'q-one',input:0}]});
 expect(screened.status).toBe(200);const result=await screened.json() as LearningResponse;
 expect(result.progress.placement?.recommendedDayId).toBe('day2');expect(result.progress.startingPoint).toBeUndefined();
 expect((await request(`${base}/starting-point`,'PATCH',{revision:0,dayId:'day2',source:'assessment'})).status).toBe(409);
 const selected=await request(`${base}/starting-point`,'PATCH',{revision:1,dayId:'day2',source:'assessment'});
 expect(selected.status).toBe(200);const state=await selected.json() as LearningResponse;
 expect(state.schedule.current?.day.id).toBe('day2');expect(state.progress).toMatchObject({xp:0,lessonsDone:{},vocab:{},tests:{}});
 expect(state.stats.completedDays).toBe(0);
 expect((await request(`${base}/quests/quest-three`)).status).toBe(200);
 expect((await request(`${base}/quests/quest-one`)).status).toBe(200);
 const reloaded=await (await request(`${base}/progress`)).json() as LearningResponse;expect(reloaded.progress.startingPoint?.dayId).toBe('day2');
});
it('permits manual starts but refuses nonexistent days, forged scores and invalid answer sequences',async()=>{
 expect((await request(`${base}/starting-point`,'PATCH',{revision:0,dayId:'missing',source:'manual'})).status).toBe(422);
 expect((await request(`${base}/starting-point`,'PATCH',{revision:0,dayId:'day2',source:'assessment'})).status).toBe(422);
 for(const answers of [[],[{questionId:'q-two',input:0}],[{questionId:'q-one',input:0},{questionId:'q-one',input:0}]])expect((await request(`${base}/placement`,'POST',{revision:0,testId:'screen-v1',answers})).status).toBe(422);
 expect((await request(`${base}/placement`,'POST',{revision:0,testId:'screen-v1',answers:[{questionId:'q-one',input:1}],recommendedDayId:'day2'})).status).toBe(422);
 const selected=await request(`${base}/starting-point`,'PATCH',{revision:0,dayId:'day2',source:'manual'});expect(selected.status).toBe(200);
 expect((await selected.json() as LearningResponse).progress).toMatchObject({startingPoint:{dayId:'day2',source:'manual'},xp:0});
});
