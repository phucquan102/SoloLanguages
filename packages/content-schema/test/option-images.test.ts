import {it,expect}from'vitest';
import {questionSchema}from'../src/index.ts';
import {question}from'./fixtures/pack.ts';
const illustration={src:'data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E',alt:{vi:'Minh họa'}};
it('requires one self-contained illustration per original option and accessible text',()=>{
 const q={...question(),kind:'choice',options:['a','b'],correctIndex:0,optionImages:[illustration,illustration]};
 expect(questionSchema.safeParse(q).success).toBe(true);
 for(const images of [[illustration],[{...illustration,src:'javascript:alert(1)'},illustration],[{...illustration,src:'https://third-party.test/tracking.svg'},illustration],[{...illustration,alt:{}},illustration]])expect(questionSchema.safeParse({...q,optionImages:images}).success).toBe(false);
 expect(questionSchema.safeParse({...q,kind:'typed',acceptedAnswers:['a']}).success).toBe(false);
});
