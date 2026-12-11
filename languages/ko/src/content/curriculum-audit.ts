import type { ContentPack, ContentValidationContext } from '@solo/content-schema';
import { validateContentPack } from '@solo/content-schema';
import { checkCurriculum, prepareReleaseGate } from '@solo/content-schema/testing';
import language from '../index.ts';
import {
  answerPositionBalance, koCurriculumOptions, koTipStandard, listeningFallbacks,
  narrationChecks, nearMissChecks, noAnswerInPrompt, noJamoCopy, dictationChecks,
} from './authoring-checks.ts';
import {checkKoreanStandardization} from './exam-standard.ts';
import { extensionValidators } from './extension-schemas.ts';

/** Internal authoring targets from the Korean curriculum plans. */
export const authoringTargets = {
  'ko:stage:hangul': { unitIds: ['h1', 'h2', 'h3', 'h4', 'h5'].map((id) => `ko:unit:${id}`), days: 14, lessons: 29 },
  'ko:stage:topik1': { unitIds: Array.from({ length: 22 }, (_, i) => `ko:unit:t${i + 1}`), days: 85, lessons: 170 },
  'ko:stage:topik2': { unitIds: Array.from({ length: 16 }, (_, i) => `ko:unit:topik2-${i + 1}`), days: 64, lessons: 128 },
  'ko:stage:topik3': { unitIds: Array.from({ length: 12 }, (_, i) => `ko:unit:topik3-${i + 1}`), days: 48, lessons: 96 },
} as const;

/** Coverage, automatic checks and editorial approval are deliberately independent results. */
export function auditCurriculum(pack: ContentPack) {
  const context: ContentValidationContext = {
    language: language.manifest.code,
    skills: language.skills.map((skill) => skill.id),
    levels: Object.fromEntries(language.levelFrameworks.map((framework) => [framework.code, framework.levels.map((level) => level.code)])),
    courses: Object.fromEntries(language.courses.map((course) => [course.code, { framework: course.framework, levels: course.levels }])),
  };
  const options = koCurriculumOptions(pack);
  const technicalChecks = {
    standardization:checkKoreanStandardization(pack),
    schema: validateContentPack(pack, context, { extensions: extensionValidators }),
    curriculum: checkCurriculum(pack, options),
    jamoCopy: noJamoCopy(pack),
    answerLeakage: noAnswerInPrompt(pack),
    listeningFallbacks: listeningFallbacks(pack),
    answerPositions: answerPositionBalance(pack),
    nearMisses: nearMissChecks(pack),
    dictation: dictationChecks(pack),
    narration: narrationChecks(pack),
    tips: koTipStandard(pack),
  };
  const technicalIssueCount = Object.values(technicalChecks).reduce((sum, issues) => sum + issues.length, 0);
  const releaseGate=prepareReleaseGate(pack);
  const stages = pack.stages.map((stage) => {
    const lessons = pack.lessons.filter((lesson) => lesson.stageId === stage.id);
    const days = (pack.days ?? []).filter((day) => day.stageId === stage.id);
    const activeUnits = new Set(days.map((day) => day.unitId));
    const plan = authoringTargets[stage.id as keyof typeof authoringTargets] ?? null;
    const missingUnitIds = plan?.unitIds.filter((id) => !activeUnits.has(id)) ?? [];
    const releaseIssues = releaseGate([stage.id]);
    const countCoverageComplete = plan !== null && missingUnitIds.length === 0 && days.length >= plan.days && lessons.length >= plan.lessons;
    return {
      id: stage.id, label: stage.labels['vi'] ?? stage.id,
      plannedUnits: plan?.unitIds.length ?? null, plannedDays: plan?.days ?? null, plannedLessons: plan?.lessons ?? null,
      authoredUnits: activeUnits.size, days: days.length, lessons: lessons.length,
      vocab: pack.vocab.filter((word) => word.stageId === stage.id).length,
      practiceQuestions: lessons.reduce((sum, lesson) => sum + lesson.questions.length, 0),
      draftLessons: lessons.filter((lesson) => lesson.review?.status === 'ai-draft').length,
      approvedLessons: lessons.filter((lesson) => lesson.review?.status === 'approved').length,
      missingUnitIds, countCoverageComplete,
      releaseIssueCount: releaseIssues.length,
      readyForRelease: countCoverageComplete && releaseIssues.length === 0 && technicalIssueCount === 0,
    };
  });
  const beginnerStageIds = ['ko:stage:topik1', 'ko:stage:topik2'];
  const beginnerStages = beginnerStageIds.map(id => stages.find(stage => stage.id === id));
  const beginner = {
    label: 'Sơ cấp: TOPIK I (cấp 1–2)',
    stageIds: beginnerStageIds,
    lessons: beginnerStages.reduce((sum, stage) => sum + (stage?.lessons ?? 0), 0),
    days: beginnerStages.reduce((sum, stage) => sum + (stage?.days ?? 0), 0),
    vocab: beginnerStages.reduce((sum, stage) => sum + (stage?.vocab ?? 0), 0),
    stagesNeedingContent: beginnerStages.flatMap((stage, index) => stage?.countCoverageComplete ? [] : [beginnerStageIds[index]!]),
    countCoverageComplete: beginnerStages.every(stage => stage?.countCoverageComplete === true),
    readyForRelease: beginnerStages.every(stage => stage?.readyForRelease === true),
  };
  return {
    planBasis: 'Internal authoring targets: docs/curriculum/plan-ko-hangul-topik1.md plan-ko-topik2.md, and plan-ko-topik3.md; counts do not certify proficiency or language accuracy.',
    totals: { lessons: pack.lessons.length, days: pack.days?.length ?? 0, vocab: pack.vocab.length },
    stages, beginner, technicalChecks, technicalIssueCount,
    unfinishedScheduleAllowed: options.truncateAtScheduleEnd === true,
    fullCourseReady: stages.length > 0 && stages.every((stage) => stage.readyForRelease),
  };
}
