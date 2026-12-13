import { assemble } from '../unit-content.ts';
import u1 from './u1.ts';
import u2 from './u2.ts';
import u3 from './u3.ts';
import u4 from './u4.ts';

export const { units, lessons, quests, assessments, days, tests } = assemble([u1, u2, u3, u4]);
