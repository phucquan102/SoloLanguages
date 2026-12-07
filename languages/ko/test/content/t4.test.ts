import { describe, expect, it } from 'vitest';
import { schedule } from '../../src/content/topik1/u4.ts';
import { t4Rows, t4GrammarManifest } from '../../src/content/manifest/topik1-t4.ts';
import { topik1VocabManifest } from '../../src/content/manifest/topik1.ts';
import { registerTopikSuite } from './topik-suite.ts';
const slugs = ['native-small','native-large','native-tens','counter-gae','people','age','bottles-cups','books'].map((slug) => `t4-${slug}`);
const forms = ['이에요','예요','은','는','이','가','제가','누가','의'];
const nativeAt = (at: number) => new RegExp(`^(?:${at >= 2 ? '스물|서른|마흔|쉰|예순|일흔|여든|아흔|' : ''}${at >= 1 ? '열|' : ''})(?:하나|둘|셋|넷${at >= 1 ? '|다섯|여섯|일곱|여덟|아홉' : ''}${at >= 3 ? '|한|두|세|네' : ''})?$`, 'u');
registerTopikSuite({
  name:'T4',unitId:'ko:unit:t4',slugs,schedule,days:[13,14,15,16],wordCount:46,
  vocabRows:t4Rows,earlierRows:topik1VocabManifest.filter(({unitId})=>['ko:unit:t1','ko:unit:t2','ko:unit:t3'].includes(unitId)),grammarRows:t4GrammarManifest,
  formsAfter:Object.fromEntries(slugs.map((slug,i)=>[slug,i>=3?[...forms,'한','두','세','네','스무']:forms])),
  wrongForms:['이예요','에요','아니예요','아흡','여덜','둘열','쉬','스무한','세','셋서른','스무네'],names:['민수','지은','수진','김','안','마이','린'],
  skills:Object.fromEntries(slugs.map((slug,i)=>[slug,i<3?'vocabulary':i===7?'writing':'grammar'])),
  checkpoint:{day:16,counts:[4,4,12],reviews:[['Ôn ngày 13',3],['Ôn ngày 14',3],['Ôn ngày 15',3],['Ôn T3',1],['Ôn T2',1],['Ôn T1',1]]},
  dailyDays:[13,14,15],unitFile:'languages/ko/src/content/topik1/u4.ts',noDialogueLessons:slugs.slice(0,3),
  acceptToken:(token,at)=>{
    const stem=token.replace(/(?:이에요|예요)$/u,'');
    return /^[영공일이삼사오육칠팔구십백천만]+$/u.test(stem) || nativeAt(at).test(stem);
  },
});
describe('T4 lexical metadata',()=>{
  it('distinguishes native numerals, Sino-Korean counters and loanwords',()=>{
    for(const word of ['개','명','권']) expect(t4Rows.find(({hangul})=>hangul===word)?.origin).toBe('sino');
    expect(t4Rows.find(({hangul})=>hangul==='하나')?.origin).toBe('native');
    expect(t4Rows.find(({hangul})=>hangul==='콜라')?.origin).toBe('loan');
  });
});
