import { dailyListening, withListening } from './daily-listening.ts';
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
import { fullTopik2Exam, fullTopik2Questions } from './topik-exams/full-topik2.ts';
import { studyGuides } from './study-guides.ts';
import { withGradeThreeGrammar } from './topik3/grammar-practice.ts';

const parts = [hangul, topik1, topik2, topik3, topik4, topik5, topik6];

const lessons = parts.flatMap((part) => part.lessons).map((lesson): typeof lesson => {
  return withGradeThreeGrammar(lesson, lesson.guide ?? studyGuides[lesson.id]);
});

const pack: ContentPack = {
  schemaVersion: 1,
  language: 'ko',
  stages,
  vocab: vocabOf(lessons),
  lessons,
  quests: parts.flatMap((part) => part.quests),
  units: parts.flatMap((part) => part.units),
  days: parts.flatMap((part) => part.days),
  tests: [...parts.flatMap((part) => part.tests).map(withListening), fullTopik2Exam],
  placement: placementQuestions,
  assessments: [...parts.flatMap((part) => part.assessments), ...fullTopik2Questions, ...dailyListening],
};

export default pack;
