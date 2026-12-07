import {describe, expect, it} from 'vitest';
import pack from '../../src/content/index.ts';
import {t8GrammarManifest, t8Rows, t8Slugs} from '../../src/content/manifest/topik1-t8.ts';
import {topik1VocabManifest} from '../../src/content/manifest/topik1.ts';
import {schedule} from '../../src/content/topik1/u8.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {registerTopikSuite} from './topik-suite.ts';

const slugs = t8Slugs.map(slug => `t8-${slug}`);
const priorForms = ['이에요','예요','은','는','이','가','제가','누가','의','한','두','세','네','스무','에','가요','와요','을','를','에서'];
registerTopikSuite({
  name:'T8', unitId:'ko:unit:t8', slugs, schedule, days:[29,30,31,32], wordCount:50, vocabRows:t8Rows,
  earlierRows:topik1VocabManifest.filter(row => Number(row.unitId.split(':t')[1]) < 8), grammarRows:t8GrammarManifest,
  formsAfter:Object.fromEntries(slugs.map((slug,i) => [slug,[...priorForms,...t8GrammarManifest.slice(0,i+1).flatMap(row => row.forms)]])),
  wrongForms:['팔다요','싸다요','없은요','원예요','필통와','지우개과','자과'],
  names:['민수','지은','수진'], skills:Object.fromEntries(slugs.map(slug => [slug,slug==='t8-checkout'?'reading':'grammar'])),
  checkpoint:{day:32,counts:[4,4,12],reviews:[['Ôn ngày 29',3],['Ôn ngày 30',3],['Ôn ngày 31',3],['Ôn T7',3]]},
  dailyDays:[29,30,31], unitFile:'languages/ko/src/content/topik1/u8.ts',
  acceptToken:token => /^[영공일이삼사오육칠팔구십백천만]+$/u.test(token),
});

const question = (slug:string) => pack.lessons.flatMap(lesson => lesson.questions).find(q => q.id === `ko:question:t8-${slug}`)!;
describe('T8 shopping situations', () => {
  it('distinguishes buying and selling and preserves ㄹ before 아요', () => {
    const sale = question('market-type-3');
    expect(gradeAnswer('저는 시장에서 신발을 팔아요',sale).correct).toBe(true);
    expect(gradeAnswer('저는 시장에서 신발을 사요',sale).correct).toBe(false);
    expect(gradeAnswer('저는 시장에서 신발을 파아요',sale).correct).toBe(false);
  });
  it('uses the final sound of the first noun for 와/과 and the native determiner form before 켤레', () => {
    const list = question('stationery-type-2');
    expect(gradeAnswer('필통과 지우개가 있어요',list).correct).toBe(true);
    expect(gradeAnswer('필통와 지우개가 있어요',list).correct).toBe(false);
    const pair = question('pairs-type-2');
    expect(gradeAnswer('샌들 세 켤레 주세요',pair).correct).toBe(true);
    expect(gradeAnswer('샌들 셋 켤레 주세요',pair).correct).toBe(false);
    expect(gradeAnswer('샌들 세 켤레 줍니다',pair).correct).toBe(false);
  });
  it('keeps price questions interrogative and receipt totals distinct from change', () => {
    const price = question('prices-type-2');
    expect(gradeAnswer('그 코트는 얼마입니까?',price).correct).toBe(true);
    expect(gradeAnswer('그 코트는 얼마입니다',price).correct).toBe(false);
    const receipt = pack.assessments.find(q => q.id==='ko:assessment:t8-day32-assessment-35')!;
    expect(gradeAnswer('만 원이에요',receipt).correct).toBe(true);
    expect(gradeAnswer('이만 원이에요',receipt).correct).toBe(false);
  });
});
