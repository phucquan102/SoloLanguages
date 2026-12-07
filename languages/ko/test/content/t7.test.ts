import {describe,expect,it} from 'vitest';
import pack from '../../src/content/index.ts';
import {vocabIdsInText} from '../../src/content/authoring-checks.ts';
import {gradeAnswer} from '../../src/grading.ts';
import {schedule} from '../../src/content/topik1/u7.ts';
import {t7Rows,t7GrammarManifest} from '../../src/content/manifest/topik1-t7.ts';
import {topik1VocabManifest} from '../../src/content/manifest/topik1.ts';
import {registerTopikSuite} from './topik-suite.ts';
const slugs=['stem-a','stem-eo','contractions','hada','objects','action-place','spacing','read-write'].map(s=>`t7-${s}`);
const forms=['이에요','예요','은','는','이','가','제가','누가','의','한','두','세','네','스무','에','가요','와요'];
registerTopikSuite({name:'T7',unitId:'ko:unit:t7',slugs,schedule,days:[25,26,27,28],wordCount:26,vocabRows:t7Rows,earlierRows:topik1VocabManifest.filter(x=>!x.unitId.endsWith(':t7')),grammarRows:t7GrammarManifest,
 formsAfter:Object.fromEntries(slugs.map((s,i)=>[s,[...forms,...i>=4?['을','를']:[],...i>=5?['에서']:[]]])),
 wrongForms:['이예요','에요','아니예요','가다요','가아요','만나아요','만나다요','를써요','편지를써요','단어를써요','집에서단어를써요','입다요','입아요','먹아요','먹다요','일거요','봐다요','보다요','마시다요','마셔다요','공부하다요','공부하어요','하어요','하다요','운동하다요','운동하어요','책를','녹차을','드라마을','영화을','운동장를','편지을','메모을','문장를','제목가','제목를','쓰어요','쓰다요'],
 names:['민수','지은','수진','김','안','마이','린'],skills:Object.fromEntries(slugs.map((s,i)=>[s,i>=6?'writing':'grammar'])),strictSpacingIds:['ko:question:t7-spacing-type-4'],
 checkpoint:{day:28,counts:[4,4,12],reviews:[['Ôn ngày 25',3],['Ôn ngày 26',3],['Ôn ngày 27',3],['Ôn T6',3]]},dailyDays:[25,26,27],unitFile:'languages/ko/src/content/topik1/u7.ts',
 acceptToken:token=>{const stem=token.replace(/(?:이에요|예요)$/u,'');return /^[영공일이삼사오육칠팔구십백천만]+$/u.test(stem)||/^(?:스물|서른|마흔|쉰|예순|일흔|여든|아흔|열)?(?:하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|한|두|세|네)?$/u.test(stem);},
});
const q=(slug:string)=>pack.lessons.flatMap(x=>x.questions).find(x=>x.id===`ko:question:${slug}`)!;
describe('T7 inflection and writing regressions',()=>{
 it('keeps dictionary words and their actual forms linked without adding future vocabulary to T6',()=>{
  const eat=t7Rows.find(x=>x.hangul==='먹다')!;
  expect(eat.surfaceForms).toContain('먹어요');
  expect(vocabIdsInText('읽다','hangul')).not.toContain('ko:vocab:ikda');
  expect(vocabIdsInText('읽다')).toContain('ko:vocab:ikda');
  expect(q('t7-stem-eo-type-3').vocabIds).toContain(eat.id);
  expect(q('t6-go-come-type-1').vocabIds).not.toContain('ko:vocab:gada');
  const blocks=pack.lessons.find(x=>x.id==='ko:lesson:t7-spacing')!.blocks;
  const table=blocks.find(x=>x.kind==='table');
  expect(table?.kind==='table'&&table.rows).toEqual([['쓰다','쓰','써요']]);
 });
 it('accepts standard uncontracted forms in translation, keeps contracted-form prompts and dictation precise',()=>{
  expect(gradeAnswer('친구는 보아요',q('t7-contractions-type-2')).correct).toBe(true);
  expect(gradeAnswer('민수 씨는 마시어요',q('t7-contractions-type-3')).correct).toBe(true);
  expect(gradeAnswer('마시어요',q('t7-contractions-type-4')).correct).toBe(false);
  expect(gradeAnswer('저는 기다리어요',q('t7-contractions-type-1')).correct).toBe(false);
 });
 it('uses formal statements and questions for the right speech act',()=>{
  expect(gradeAnswer('친구는 공부합니다',q('t7-hada-type-2')).correct).toBe(true);
  expect(gradeAnswer('어디에서 공부합니까',q('t7-action-place-type-4')).correct).toBe(true);
  expect(gradeAnswer('어디에서 공부합니다',q('t7-action-place-type-4')).correct).toBe(false);
 });
 it('distinguishes object particles, action location and explicitly graded spacing',()=>{
  const object=q('t7-objects-type-4');
  expect(gradeAnswer('저는 책을 읽어요',object).correct).toBe(true);
  expect(gradeAnswer('저는 책를 읽어요',object).correct).toBe(false);
  expect(gradeAnswer('친구는 카페에 공부해요',q('t7-action-place-type-2')).correct).toBe(false);
  const spacing=q('t7-spacing-type-4');
  expect(gradeAnswer('저는 편지를 써요',spacing).correct).toBe(true);
  for(const text of ['저는편지를써요','저는 편지 를 써요','저 는 편지를 써요']) expect(gradeAnswer(text,spacing).correct).toBe(false);
 });
});
