import type { ContentPack, Day, Lesson, Question, Quest, Stage, Test, Unit } from '@solo/content-schema';

/** True when the record's editorial status is 'ai-draft' (written by AI, not yet reviewed by a native speaker). */
export const isAiDraft = (record: { readonly review?: { readonly status: string } | undefined } | undefined): boolean =>
  record?.review?.status === 'ai-draft';

/** Light shape guard for a pack returned by a module's lazy `content()` loader. Content is first-party. */
export function asContentPack(value: unknown): ContentPack | undefined {
  if (value === null || typeof value !== 'object') return undefined;
  const pack = value as Partial<Record<keyof ContentPack, unknown>>;
  if (pack.schemaVersion !== 1) return undefined;
  for (const key of ['stages', 'lessons', 'quests'] as const) if (!Array.isArray(pack[key])) return undefined;
  return value as ContentPack;
}

function courseStages(pack: ContentPack, courseCode: string): Stage[] {
  return pack.stages.filter((stage) => stage.courseCode === courseCode).sort((a, b) => a.order - b.order);
}

/** Lessons of a stage set: by `stageId`, or through the quest that lists them. */
function courseLessons(pack: ContentPack, stageIds: ReadonlySet<string>): Lesson[] {
  const viaQuest = new Set<string>();
  for (const quest of pack.quests) {
    if (quest.stageId !== undefined && stageIds.has(quest.stageId)) for (const id of quest.lessonIds) viaQuest.add(id);
  }
  return pack.lessons.filter((lesson) => (lesson.stageId !== undefined && stageIds.has(lesson.stageId)) || viaQuest.has(lesson.id));
}

/** True when the course has at least one authored lesson (a stub course is not offered to learners). */
export function courseHasLessons(pack: ContentPack, courseCode: string): boolean {
  const stageIds = new Set(courseStages(pack, courseCode).map((stage) => stage.id));
  return stageIds.size > 0 && courseLessons(pack, stageIds).length > 0;
}

export interface CourseIndex {
  readonly courseCode: string;
  readonly stages: readonly Stage[];
  /** Ordered by stage order, then day number. */
  readonly days: readonly Day[];
  readonly lessons: ReadonlyMap<string, Lesson>;
  readonly units: ReadonlyMap<string, Unit>;
  readonly quests: ReadonlyMap<string, Quest>;
  readonly tests: ReadonlyMap<string, Test>;
  /** Questions of any lesson, assessment or placement; tests may point at any of them. */
  readonly questions: ReadonlyMap<string, Question>;
}

export function buildCourseIndex(pack: ContentPack, courseCode: string): CourseIndex {
  const stages = courseStages(pack, courseCode);
  const stageOrder = new Map(stages.map((stage) => [stage.id, stage.order]));
  const lessons = new Map(courseLessons(pack, new Set(stageOrder.keys())).map((lesson) => [lesson.id, lesson]));
  const questions = new Map<string, Question>();
  for (const lesson of pack.lessons) for (const question of lesson.questions) questions.set(question.id, question);
  for (const question of [...pack.assessments, ...pack.placement]) if (!questions.has(question.id)) questions.set(question.id, question);
  const days = (pack.days ?? [])
    .filter((day) => stageOrder.has(day.stageId))
    .sort((a, b) => (stageOrder.get(a.stageId)! - stageOrder.get(b.stageId)!) || a.day - b.day);
  return {
    courseCode,
    stages,
    days,
    lessons,
    units: new Map((pack.units ?? []).map((unit) => [unit.id, unit])),
    quests: new Map(pack.quests.map((quest) => [quest.id, quest])),
    tests: new Map((pack.tests ?? []).map((test) => [test.id, test])),
    questions,
  };
}

export interface ResolvedLessons {
  readonly lessons: readonly Lesson[];
  readonly missing: readonly string[];
}

export function resolveQuestLessons(index: CourseIndex, quest: Quest): ResolvedLessons {
  const lessons: Lesson[] = [];
  const missing: string[] = [];
  for (const id of quest.lessonIds) {
    const lesson = index.lessons.get(id) ?? undefined;
    if (lesson) lessons.push(lesson);
    else missing.push(id);
  }
  return { lessons, missing };
}

export interface ResolvedQuestions {
  readonly questions: readonly Question[];
  readonly missing: readonly string[];
}

export function resolveTestQuestions(index: CourseIndex, test: Test): ResolvedQuestions {
  const questions: Question[] = [];
  const missing: string[] = [];
  for (const id of test.questionIds) {
    const question = index.questions.get(id);
    if (question) questions.push(question);
    else missing.push(id);
  }
  return { questions, missing };
}
