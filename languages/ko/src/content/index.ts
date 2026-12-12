import type { ContentPack } from '@solo/content-schema';
import stages from './stages.ts';
import { vocabOf } from './vocab.ts';
import {placementQuestions} from './placement.ts';
import * as hangul from './hangul/index.ts';
import * as topik1 from './topik1/index.ts';
import * as topik2 from './topik2/index.ts';
import * as topik3 from './topik3/index.ts';
import * as topik4 from './topik4/index.ts';
import * as topik5 from './topik5/index.ts';
import * as topik6 from './topik6/index.ts';

// Authored: Hangul H1-H5 and TOPIK level 1 T1-T22. TOPIK grade 2 has 16 authored units; grade 3 starts with two intermediate units, and grades 4–6 are placeholders.
const parts = [hangul, topik1, topik2, topik3, topik4, topik5, topik6];

const lessons = parts.flatMap((part) => part.lessons);

const pack: ContentPack = {
  schemaVersion: 1,
  language: 'ko',
  stages,
  vocab: vocabOf(lessons),
  lessons,
  quests: parts.flatMap((part) => part.quests),
  units: parts.flatMap((part) => part.units),
  days: parts.flatMap((part) => part.days),
  tests: parts.flatMap((part) => part.tests),
  placement: placementQuestions,
  assessments: parts.flatMap((part) => part.assessments),
};

export default pack;
