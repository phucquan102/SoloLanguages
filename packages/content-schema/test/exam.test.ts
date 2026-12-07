import {it,expect} from 'vitest';
import {testSchema} from '../src/index.ts';
import {provenance} from './fixtures/pack.ts';
const exam={instructions:{vi:'Practice'},sections:[{title:{vi:'Listen'},durationSeconds:10,questionIds:['a']},{title:{vi:'Read'},durationSeconds:20,questionIds:['b']}],weights:{a:2,b:3},passPoints:2};
const test={id:'exam',kind:'unit',questionIds:['a','b'],passRatio:0.4,provenance,exam};
it('validates section order, exact weights, scoring threshold and nonzero time',()=>{
 expect(testSchema.safeParse(test).success).toBe(true);
 for(const invalid of [
  {...exam,sections:[exam.sections[1],exam.sections[0]]},
  {...exam,sections:[exam.sections[0],exam.sections[0]]},
  {...exam,weights:{a:2}}, {...exam,weights:{a:2,b:3,c:4}},
  {...exam,weights:{a:0,b:3}}, {...exam,passPoints:6}, {...exam,passPoints:3},
  {...exam,sections:[{...exam.sections[0],durationSeconds:0},exam.sections[1]]},
 ])expect(testSchema.safeParse({...test,exam:invalid}).success).toBe(false);
});
