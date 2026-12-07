import { describe, expect, it } from 'vitest';
import pack from '../../src/content/index.ts';
import { gradeAnswer } from '../../src/grading.ts';
const questions = [...pack.lessons.flatMap(({questions})=>questions), ...pack.assessments];
const find=(slug:string)=>questions.find(({id})=>id===`ko:question:${slug}`)!;
describe('source-backed Korean grading corrections',()=>{
  it('preserves the final speech act in formal variants, including 뭐',()=>{
    for(const [slug,good,bad] of [
      ['t1-yes-no-translate-student-q','대학생입니까','대학생입니다'],
      ['t1-ask-name-translate-ask','이름이 뭡니까','이름이 뭐입니다'],
      ['t2-my-things-translate-ask','볼펜이 있습니까','볼펜이 있습니다'],
      ['t3-phone-translate-ask','전화번호가 몇 번입니까','전화번호가 몇 번입니다'],
    ]) {
      const question=find(slug!);
      expect(gradeAnswer(good,question).correct,slug).toBe(true);
      expect(gradeAnswer(bad,question).correct,slug).toBe(false);
    }
    expect(gradeAnswer('저는 베트남 사람입니다',find('t1-which-country-translate-vn')).correct).toBe(true);
    // A dialogue ending in a reply retains a declarative final sentence.
    const dialogue=find('t2-what-is-this-translate-ask');
    expect(dialogue.extensions?.['ko:speech-act']).toBeUndefined();
  });
  it('does not offer two grammatical vowel-noun copulas without explicitly asking for a contraction',()=>{
    const plain=(value:unknown):string=>typeof value==='string'?value:Object.values(value as Record<string,string>).join(' ');
    const clean=(value:string)=>value.replace(/[\s.,?!]/gu,'');
    for(const question of questions){
      if(question.kind!=='choice'||plain(question.prompt).includes('rút gọn')) continue;
      const choices=question.options.map(x=>clean(plain(x)));
      for(const option of choices){
        if(!option.endsWith('예요')||option.endsWith('이에요')) continue;
        const stem=option.slice(0,-2),last=stem.charCodeAt(stem.length-1);
        if(stem.endsWith('뭐')||last<0xac00||last>0xd7a3||(last-0xac00)%28!==0) continue;
        expect(choices,question.id).not.toContain(stem+'이에요');
      }
    }
  });
  it('accepts the full copula in translations, keeps spelling errors wrong and dictation precise',()=>{
    const nurse=find('t1-copula-translate-nurse');
    expect(gradeAnswer('간호사이에요',nurse)).toMatchObject({correct:true,feedback:{kind:'nudge'}});
    for(const wrong of ['간호사에요','간호사이예요']) expect(gradeAnswer(wrong,nurse).correct).toBe(false);
    const dictation=find('t4-counter-gae-type-1');
    expect(gradeAnswer('빵 두 개예요',dictation).correct).toBe(true);
    expect(gradeAnswer('빵 두 개이에요',dictation).correct).toBe(false);
    expect(JSON.stringify(dictation.stimulus)).toContain('hai cái bánh');
    expect(JSON.stringify(dictation.stimulus)).not.toContain('80');
  });
});
