import {describe,expect,it} from 'vitest';
import {publicQuestion} from '../src/learning.ts';
import {fixtureCourse} from './fixtures/course.ts';

describe('reading question transport',()=>{
 it('keeps a choice reading passage without exposing its answer or grader metadata',()=>{
  const question=fixtureCourse().pack.lessons[0]!.questions[0]!;
  const result=publicQuestion({...question,passage:'오늘: 구름. 내일: 눈.'});
  expect(result.passage).toBe('오늘: 구름. 내일: 눈.');
  expect(result).not.toHaveProperty('correctIndex');
  expect(result).not.toHaveProperty('acceptedAnswers');
  expect(result).not.toHaveProperty('extensions');
  expect(result).not.toHaveProperty('explanations');
 });
 it('leaves questions without a passage unchanged',()=>{
  expect(publicQuestion(fixtureCourse().pack.lessons[0]!.questions[0]!)).not.toHaveProperty('passage');
 });
 it('keeps comprehension audio and its fallback when the answer is a response, not a transcript',()=>{
  const question=fixtureCourse().pack.lessons[0]!.questions[0]!;
  const stimulus={kind:'audio' as const,text:'어디에 가요',fallback:{prompt:{vi:'Bạn đi đâu? Chọn lời đáp về nơi đến.'}}};
  const result=publicQuestion({...question,kind:'choice',options:['학교에 가요','아침에 가요','버스로 가요'],correctIndex:0,stimulus});
  expect(result.stimulus).toEqual(stimulus);
  expect(result.kind==='choice'&&result.options).toEqual(['학교에 가요','아침에 가요','버스로 가요']);
  expect(result).not.toHaveProperty('correctIndex');
  expect(result).not.toHaveProperty('extensions');
 });
});

it('preserves all visual alternatives without sending the grading key',()=>{
 const source=fixtureCourse().pack.lessons[0]!.questions[0]!;
 const optionImages=[{src:'data:image/svg+xml;charset=utf-8,a',alt:{vi:'Hình một'}},{src:'data:image/svg+xml;charset=utf-8,b',alt:{vi:'Hình hai'}}];
 const visible=publicQuestion({...source,kind:'choice',options:['a','b'],correctIndex:1,optionImages});
 expect(visible).toHaveProperty('optionImages',optionImages);expect(visible).not.toHaveProperty('correctIndex');
});
