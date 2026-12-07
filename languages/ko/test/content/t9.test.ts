import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t9Slugs,t9GrammarManifest,t9Rows} from '../../src/content/manifest/topik1-t9.ts';
import {topik1VocabManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u9.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';

const slugs = t9Slugs.map(slug => `t9-${slug}`);
const priorForms = ['이에요','예요','은','는','이','가','제가','누가','의','한','두','세','네','스무','에','가요','와요','을','를','에서','주세요','하고','와','과'];
registerTopikSuite({
  name:'T9', unitId:'ko:unit:t9', slugs, schedule, days:[33,34,35,36], wordCount:45, vocabRows:t9Rows,
  earlierRows:topik1VocabManifest.filter(row => Number(row.unitId.split(':t')[1])<9), grammarRows:t9GrammarManifest,
  formsAfter:Object.fromEntries(slugs.map((slug,i)=>[slug,[...priorForms,...t9GrammarManifest.slice(0,i+1).flatMap(row=>row.forms)]])),
  wrongForms:['먹어요고','마셔요고','먹어요지','마셔지','맵어요'], names:['민수','지은','수진'],
  skills:Object.fromEntries(slugs.map((s,i)=>[s,i===0?'reading':i===7?'speaking':'grammar'])),
  checkpoint:{day:36,counts:[4,4,12],reviews:[['Ôn ngày 33',3],['Ôn ngày 34',3],['Ôn ngày 35',3],['Ôn T8',3]]},
  dailyDays:[33,34,35], unitFile:'languages/ko/src/content/topik1/u9.ts',
  acceptToken:(token,at)=> /^[영공일이삼사오육칠팔구십백천만]+$/u.test(token)
    || (at>=1&&token==='먹고') || (at>=2&&token==='마시고') || (at>=4&&['먹지','마시지'].includes(token)),
});

const q = (slug:string) => pack.lessons.flatMap(lesson => lesson.questions).find(question => question.id === `ko:question:t9-${slug}`)!;
describe('T9 dining grammar and reference regressions',()=>{
  it('expresses desire with an uninflected stem and the correct speech act',()=>{
    const want=q('want-food-type-2'), ask=q('want-drink-type-2');
    expect(gradeAnswer('저는 만두를 먹고 싶습니다',want).correct).toBe(true);
    expect(gradeAnswer('저는 만두를 먹어요고 싶어요',want).correct).toBe(false);
    expect(want.vocabIds).toContain('ko:vocab:meokda');
    expect(ask.vocabIds).toContain('ko:vocab:masida');
    expect(gradeAnswer('탄산수를 마시고 싶습니까',ask).correct).toBe(true);
    expect(gradeAnswer('탄산수를 마시고 싶습니다',ask).correct).toBe(false);
  });
  it('separates action negation from the location noun and retains heard words in dictation',()=>{
    const short=q('short-negative-type-2'), long=q('long-negative-type-3');
    expect(short.vocabIds).not.toContain('ko:vocab:an');
    expect(gradeAnswer('친구는 피자를 먹어요',short).correct).toBe(false);
    expect(gradeAnswer('저는 홍차를 마시지 않습니다',long).correct).toBe(true);
    expect(gradeAnswer('저는 홍차를 마셔지 않아요',long).correct).toBe(false);
    expect(gradeAnswer('새우를 먹지 않아요',q('long-negative-type-1')).correct).toBe(false);
  });
  it('selects numbers by the ordering unit and distinguishes taste from spice',()=>{
    expect(gradeAnswer('불고기 일 인분 주세요',q('portions-type-3')).correct).toBe(true);
    expect(gradeAnswer('불고기 한 인분 주세요',q('portions-type-3')).correct).toBe(false);
    expect(gradeAnswer('만두 삼 접시 주세요',q('portions-type-2')).correct).toBe(false);
    expect(gradeAnswer('그 음식은 매워요',q('taste-type-2')).correct).toBe(false);
  });
});
