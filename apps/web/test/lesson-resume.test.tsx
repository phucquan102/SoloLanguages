import {StrictMode} from 'react';
import {act,fireEvent,render,screen} from '@testing-library/react';
import {describe,expect,it,vi} from 'vitest';
import {createGrader} from '@solo/core';
import {PersistedLessonPlayer} from '../src/components/LessonPlayer.tsx';
import {lessonDraftKey} from '../src/lesson/draft.ts';
import {answerChoice,answerTyped,choice,click,lesson,makeCatalog,makePack,renderApp,typed} from './fixtures.tsx';

const grader=createGrader({textTools:{compareAnswer:(input,accepted)=>({correct:accepted.includes(input)})}});
const content=lesson('resume-ui',[{kind:'text',text:'Bài học để ôn'}],[choice('first',['one','two','three'],1),typed('second',['hello'])]);
const scope={accountId:null,language:'xx',course:'c1',questId:'quest',lessonId:content.id};
function player(onComplete=vi.fn(),accountId:string|null=null){return <PersistedLessonPlayer draftKey={lessonDraftKey({...scope,accountId})} lesson={content} lang="xx" grader={grader} title="Bài đang học" onComplete={onComplete} done={<p>Đã xong</p>}/>;}

describe('resuming a lesson after remount / reload',()=>{
  it('does not show a restart or recovery notice for an untouched lesson', () => {
    const view = render(player());
    expect(screen.queryByRole('button', { name: 'Làm lại bài này' })).toBeNull();
    view.unmount();
    render(player());
    expect(screen.queryByRole('button', { name: 'Làm lại bài này' })).toBeNull();
    expect(screen.queryByText(/Đã khôi phục bài đang học/u)).toBeNull();
  });

  it('focuses and scrolls to the question when the long reading step is replaced', () => {
    const previous = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView');
    const scroll = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scroll });
    try {
      render(player());
      click('Bắt đầu luyện');
      const practice = screen.getByText('Câu 1/2').closest('section');
      expect(document.activeElement).toBe(practice);
      expect(scroll.mock.contexts.at(-1)).toBe(practice);
      expect(scroll).toHaveBeenCalledWith({ block: 'start' });
    } finally {
      if (previous) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', previous);
      else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
    }
  });
  it('restores unsubmitted choice and stable option order, then unfinished typed text on the next question',()=>{
    const complete=vi.fn();let view=render(player(complete));click('Bắt đầu luyện');
    const labels=screen.getAllByRole('radio').map(r=>r.getAttribute('aria-label'));
    fireEvent.click(screen.getByRole('radio',{name:'two'}));view.unmount();
    view=render(player(complete));
    expect(screen.getByText(/Đã khôi phục bài đang học/u)).toBeTruthy();
    expect(screen.getAllByRole('radio').map(r=>r.getAttribute('aria-label'))).toEqual(labels);
    expect((screen.getByRole('radio',{name:'two'}) as HTMLInputElement).checked).toBe(true);
    click('Kiểm tra');click('Câu tiếp theo');
    fireEvent.change(screen.getByRole('textbox'),{target:{value:'hel'}});view.unmount();
    render(player(complete));
    expect(screen.getByText('Câu 2/2')).toBeTruthy();
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('hel');
    expect(complete).not.toHaveBeenCalled();
  });
  it('keeps wrong attempts and correct feedback, completes once and clears the draft',()=>{
    const complete=vi.fn();let view=render(<StrictMode>{player(complete)}</StrictMode>);click('Bắt đầu luyện');answerChoice('one');view.unmount();
    view=render(player(complete));expect(screen.getByText(/Chưa đúng/u)).toBeTruthy();click('Thử lại');answerChoice('two');view.unmount();
    view=render(player(complete));expect(screen.getByText('Đúng rồi.')).toBeTruthy();click('Câu tiếp theo');answerTyped('hello');click('Xem kết quả');
    expect(complete).toHaveBeenCalledTimes(1);expect(complete.mock.calls[0]![0]).toMatchObject({mistakes:1,wrongQuestionIds:['first'],answers:[{questionId:'first',input:1},{questionId:'second',input:'hello'}]});
    expect(window.localStorage.getItem(lessonDraftKey(scope))).toBeNull();
    view.unmount();render(player(complete));expect(screen.getByRole('button',{name:'Bắt đầu luyện'})).toBeTruthy();expect(complete).toHaveBeenCalledTimes(1);
  });
  it('does not expose another account draft and resumes the original account when switched back',()=>{
    const complete=vi.fn(),view=render(player(complete,'A'));click('Bắt đầu luyện');answerChoice('two');click('Câu tiếp theo');fireEvent.change(screen.getByRole('textbox'),{target:{value:'private draft'}});
    view.rerender(player(complete,'B'));expect(screen.getByRole('button',{name:'Bắt đầu luyện'})).toBeTruthy();expect(screen.queryByRole('textbox')).toBeNull();
    view.rerender(player(complete,'A'));expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('private draft');
  });
  it('lets the learner explicitly restart without granting completion',()=>{
    const complete=vi.fn();render(player(complete));click('Bắt đầu luyện');answerChoice('two');click('Câu tiếp theo');
    click('Làm lại bài này');expect(screen.getByRole('button',{name:'Bắt đầu luyện'})).toBeTruthy();click('Bắt đầu luyện');expect(screen.getByText('Câu 1/2')).toBeTruthy();expect(complete).not.toHaveBeenCalled();
  });
  it('returns to the current question after reviewing the lesson and reloading',()=>{
    const view=render(player());click('Bắt đầu luyện');answerChoice('two');click('Câu tiếp theo');answerTyped('wrong');click('Xem lại bài học');view.unmount();
    render(player());click('Tiếp tục luyện');expect(screen.getByText('Câu 2/2')).toBeTruthy();answerTyped('hello');click('Xem kết quả');expect(screen.getByText('Số lần trả lời sai: 1.')).toBeTruthy();
  });
  it('starts safely with a notice if lesson content has changed',()=>{
    const complete=vi.fn(),view=render(player(complete));click('Bắt đầu luyện');answerChoice('two');view.unmount();
    render(<PersistedLessonPlayer draftKey={lessonDraftKey(scope)} lesson={{...content,questions:[typed('replacement',['other'])]}} lang="xx" grader={grader} title="Mới" onComplete={complete} done={null}/>);
    expect(screen.getByText(/Bản lưu cũ không còn phù hợp/u)).toBeTruthy();expect(screen.getByRole('button',{name:'Bắt đầu luyện'})).toBeTruthy();expect(complete).not.toHaveBeenCalled();
  });
  it('flushes and restores the reading position without starting the practice automatically',()=>{
    const complete=vi.fn(),view=render(player(complete));
    const descriptor=Object.getOwnPropertyDescriptor(window,'scrollY');
    try{
      Object.defineProperty(window,'scrollY',{configurable:true,value:320});act(()=>window.dispatchEvent(new Event('pagehide')));view.unmount();
      Object.defineProperty(window,'scrollY',{configurable:true,value:0});const scroll=vi.spyOn(window,'scrollTo');render(player(complete));expect(scroll).toHaveBeenCalledWith(0,320);expect(screen.getByRole('button',{name:'Bắt đầu luyện'})).toBeTruthy();
    }finally{if(descriptor)Object.defineProperty(window,'scrollY',descriptor);vi.restoreAllMocks();}
  });
});

describe('quest route recovery',()=>{
  it('resumes the second lesson of a multi-lesson quest, including a replay, without duplicate XP',async()=>{
    const pack=makePack();
    const catalog=makeCatalog({...pack,quests:pack.quests.map(q=>q.id==='m1'?{...q,lessonIds:['l1','l2']}:q)});
    let view=renderApp('/learn/xx/c1/quest/m1',{catalog});const storage=view.storage;
    await screen.findByRole('heading',{level:1,name:'Bài l1'});click('Bắt đầu luyện');answerChoice('b');click('Xem kết quả');click('Bài tiếp theo của nhiệm vụ');click('Bắt đầu luyện');
    fireEvent.change(screen.getByRole('textbox'),{target:{value:'hel'}});view.unmount();
    view=renderApp('/learn/xx/c1/quest/m1',{catalog,storage});await screen.findByRole('heading',{level:1,name:'Bài l2'});
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('hel');expect(view.store.loadProgress({language:'xx',course:'c1'}).value.xp).toBe(0);
    answerTyped('hello');click('Xem kết quả');expect(screen.getByText('Bạn nhận +10 XP.')).toBeTruthy();view.unmount();
    view=renderApp('/learn/xx/c1/quest/m1',{catalog,storage});await screen.findByRole('heading',{level:1,name:'Bài l1'});click('Bắt đầu luyện');answerChoice('b');click('Xem kết quả');click('Bài tiếp theo của nhiệm vụ');click('Bắt đầu luyện');
    fireEvent.change(screen.getByRole('textbox'),{target:{value:'hell'}});view.unmount();
    view=renderApp('/learn/xx/c1/quest/m1',{catalog,storage});await screen.findByRole('heading',{level:1,name:'Bài l2'});
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('hell');expect(view.store.loadProgress({language:'xx',course:'c1'}).value.xp).toBe(10);
    answerTyped('hello');click('Xem kết quả');expect(screen.getByText(/Làm lại không cộng thêm XP/u)).toBeTruthy();expect(view.store.loadProgress({language:'xx',course:'c1'}).value.xp).toBe(10);
  });
});
