import {act,fireEvent,screen} from '@testing-library/react';
import {beforeEach,expect,it} from 'vitest';
import {choice,click,lesson,makeCatalog,makePack,pickDropdown,renderApp} from './fixtures.tsx';

function catalog(){
 const pack=makePack(),first=pack.days![0]!;
 const content={...pack,lessons:[...pack.lessons,lesson('l4',[{kind:'text',text:'Buổi sau'}],[choice('q4',['yes','no'],0)])],quests:[...pack.quests,{...pack.quests[0]!,id:'m4',titles:{vi:'Bài buổi sau'},lessonIds:['l4']}],days:[first,{...first,id:'d2',day:2,mainQuestIds:['m4'],sideQuestIds:[],testId:'t2'}],placement:[0,1,2,3].map(i=>choice(`p${i}`,['yes','no'],0))};
 const result=makeCatalog(content),entry=result.entries[0]!;
 return {...result,entries:[{...entry,placement:{testId:'screen-v1',checkpoints:[{id:'basic',labels:{vi:'Nhóm thử'},questionIds:['p0','p1','p2','p3'],targetDayId:'d2',minimumCorrect:3}]}}]};
}
const path='/learn/xx/c1/placement',scope={language:'xx',course:'c1'};
beforeEach(()=>localStorage.clear());
it('allows a manual start without a test or fabricated completion and keeps the preference after reload',async()=>{
 const course=catalog(),view=renderApp(path,{catalog:course});
 await screen.findByRole('button',{name:'Tự chọn buổi'});click('Tự chọn buổi');
 await pickDropdown('Buổi bắt đầu','Ngày 2 · Bài buổi sau');click('Học từ buổi đã chọn');
 expect(window.location.pathname).toBe('/learn/xx/c1/day/d2');
 expect(view.store.loadProgress(scope).value).toMatchObject({xp:0,startingPoint:{dayId:'d2',source:'manual'},lessonsDone:{},tests:{},vocab:{}});
 view.unmount();const second=renderApp(path,{catalog:course,storage:view.storage});
 await screen.findByRole('button',{name:'Tự chọn buổi'});click('Tự chọn buổi');
 expect((await screen.findByRole('button',{name:'Buổi bắt đầu'})).textContent).toContain('Ngày 2 · Bài buổi sau');second.unmount();
});
it('restores the current question and a selected answer with a stable option order after remount',async()=>{
 const course=catalog(),view=renderApp(path,{catalog:course});await screen.findByRole('button',{name:'Bắt đầu xếp lớp'});click('Bắt đầu xếp lớp');
 act(()=>fireEvent.click(screen.getByRole('radio',{name:'yes'})));click('Câu tiếp theo');
 expect(screen.getByText('Câu 2 · tối đa 4 câu')).toBeTruthy();
 act(()=>fireEvent.click(screen.getByRole('radio',{name:'no'})));
 click('Tạm dừng');click('Tiếp tục xếp lớp');
 expect((screen.getByRole('radio',{name:'no'})as HTMLInputElement).checked).toBe(true);
 const order=screen.getAllByRole('radio').map(r=>r.getAttribute('aria-label'));
 view.unmount();renderApp(path,{catalog:course,storage:view.storage});
 await screen.findByText('Câu 2 · tối đa 4 câu');
 expect(screen.getByText('Câu 2 · tối đa 4 câu')).toBeTruthy();
 expect(screen.getAllByRole('radio').map(r=>r.getAttribute('aria-label'))).toEqual(order);
 expect((screen.getByRole('radio',{name:'no'})as HTMLInputElement).checked).toBe(true);
});
it('offers an early result, lets the learner override it, and never converts skipped lessons to learned records',async()=>{
 const view=renderApp(path,{catalog:catalog()});await screen.findByRole('button',{name:'Bắt đầu xếp lớp'});click('Bắt đầu xếp lớp');
 for(let i=0;i<4;i++)click('Chưa biết');
 expect(screen.getByRole('heading',{name:'Gợi ý dành cho bạn'})).toBeTruthy();
 expect(view.store.loadProgress(scope).value.startingPoint).toBeUndefined();
 await screen.findByRole('button',{name:'Tự chọn buổi'});click('Tự chọn buổi');
 await pickDropdown('Buổi bắt đầu','Ngày 2 · Bài buổi sau');click('Học từ buổi đã chọn');
 expect(view.store.loadProgress(scope).value).toMatchObject({startingPoint:{dayId:'d2',source:'manual'},xp:0,lessonsDone:{},vocab:{}});
});
it('saves an accepted recommendation separately from ordinary test scores',async()=>{
 const view=renderApp(path,{catalog:catalog()});await screen.findByRole('button',{name:'Bắt đầu xếp lớp'});click('Bắt đầu xếp lớp');
 for(let i=0;i<4;i++){act(()=>fireEvent.click(screen.getByRole('radio',{name:'yes'})));click('Câu tiếp theo');}
 await act(async()=>{fireEvent.click(screen.getByRole('button',{name:'Vào bài được gợi ý'}));});
 expect(window.location.pathname).toBe('/learn/xx/c1/quest/m4');
 expect(await screen.findByText('Buổi sau')).toBeTruthy();
 expect(localStorage.getItem('solo:placement:local:xx:c1')).toBeNull();
 expect(view.store.loadProgress(scope).value).toMatchObject({startingPoint:{dayId:'d2',source:'assessment'},placement:{recommendedDayId:'d2',bands:[{correct:4,total:4}]},xp:0,tests:{}});
});
it('does not reveal phonetic reading aids or answer hints during the placement screen',async()=>{
 const course=catalog(),entry=course.entries[0]!,question=entry.index.questions.get('p0')!;
 const questions=new Map(entry.index.questions);if(question.kind!=='choice')throw new Error('Expected a choice');
 questions.set('p0',{...question,options:['가','나']});
 const withHints={...course,entries:[{...entry,index:{...entry.index,questions},readingAid:()=>({text:'PHONETIC ANSWER LEAK'})}]};
 renderApp(path,{catalog:withHints});await screen.findByRole('button',{name:'Bắt đầu xếp lớp'});click('Bắt đầu xếp lớp');
 expect(screen.getByRole('radio',{name:/^가$/u})).toBeTruthy();
 expect(screen.queryByText(/PHONETIC ANSWER LEAK/)).toBeNull();
});
