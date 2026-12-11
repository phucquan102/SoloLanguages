import { assemble } from '../unit-content.ts';
import { addCheckpointTransfer } from './checkpoint-transfer.ts';
import u1 from './u1.ts';
import u2 from './u2.ts';
import u3 from './u3.ts';
import u4 from './u4.ts';
import u5 from './u5.ts';
import u6 from './u6.ts';
import u7 from './u7.ts';
import u8 from './u8.ts';
import u9 from './u9.ts';
import u10 from './u10.ts';
import u11 from './u11.ts';
import u12 from './u12.ts';
import u13 from './u13.ts';
import u14 from './u14.ts';
import u15 from './u15.ts';
import u16 from './u16.ts';
import u17 from './u17.ts';
import u18 from './u18.ts';
import u19 from './u19.ts';
import u20 from './u20.ts';
import u21 from './u21.ts';
import u22 from './u22.ts';

const course = assemble([u1, u2, u3, u4, u5, u6, u7, u8, u9, u10, u11, u12, u13, u14, u15, u16, u17, u18, u19, u20, u21, u22]);

export const { units, lessons, quests, days } = course;
export const { assessments, tests } = addCheckpointTransfer(course.tests, course.assessments);
