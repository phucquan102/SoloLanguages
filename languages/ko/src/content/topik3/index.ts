import { assemble } from '../unit-content.ts';
import u1 from './u1.ts';
import u2 from './u2.ts';
import u3 from './u3.ts';
import u4 from './u4.ts';
import u5 from './u5.ts';
import u6 from './u6.ts';
import u7 from './u7.ts';

export const { units, lessons, quests, assessments, days, tests } = assemble([u1, u2, u3, u4, u5, u6, u7]);
