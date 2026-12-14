import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';
import { createAppRegistry } from '@solo/course-catalog';
import { asContentPack, buildCourseIndex } from '@solo/core';
import type { ContentPack, Lesson, Question } from '@solo/content-schema';
import type { LanguageModule } from '@solo/language-sdk';

export interface CourseOutline {
  readonly pack: ContentPack;
  readonly questionIds: readonly string[];
}

export interface CoursePart {
  readonly lessons: readonly Lesson[];
  readonly questions: readonly Question[];
}

/** Enough content for navigation, schedule, settings and the vocabulary book. */
export function courseOutline(pack: ContentPack, module: LanguageModule): CourseOutline {
  const questionIds = new Set([...pack.assessments, ...pack.placement].map(({ id }) => id));
  for (const lesson of pack.lessons) for (const { id } of lesson.questions) questionIds.add(id);
  const placement = new Map(pack.placement.map((question) => [question.id, question]));
  if (module.placement?.checkpoints) {
    const index = buildCourseIndex(pack, module.placement.course);
    for (const checkpoint of module.placement.checkpoints) {
      for (const id of checkpoint.questionIds) {
        const question = index.questions.get(id);
        if (question) placement.set(id, question);
      }
    }
  }
  return {
    questionIds: [...questionIds],
    pack: { ...pack, lessons: pack.lessons.map(({ guide: _guide, ...lesson }) => ({ ...lesson, blocks: [], questions: [] })),
      assessments: [], placement: [...placement.values()] },
  };
}

/** Store each unit's lessons and assessment questions together so nearby routes can reuse them. */
export function courseParts(pack: ContentPack): readonly { keys: readonly string[]; part: CoursePart }[] {
  const groups = new Map<string, { keys: string[]; lessonIds: Set<string>; questionIds: Set<string> }>();
  const scheduled = new Map<string, string>();
  for (const day of pack.days ?? []) {
    for (const id of [...day.mainQuestIds, ...(day.sideQuestIds ?? [])]) scheduled.set(`quest:${id}`, day.unitId);
    scheduled.set(`test:${day.testId}`, day.unitId);
  }
  const groupFor = (key: string) => {
    const id = scheduled.get(key) ?? key;
    let group = groups.get(id);
    if (!group) { group = { keys: [], lessonIds: new Set(), questionIds: new Set() }; groups.set(id, group); }
    group.keys.push(key);
    return group;
  };
  for (const quest of pack.quests) {
    const group = groupFor(`quest:${quest.id}`);
    for (const id of quest.lessonIds) group.lessonIds.add(id);
  }
  for (const test of pack.tests ?? []) {
    const group = groupFor(`test:${test.id}`);
    for (const id of test.questionIds) group.questionIds.add(id);
  }
  const lessons = new Map(pack.lessons.map((lesson) => [lesson.id, lesson]));
  const questions = new Map(pack.lessons.flatMap((lesson) => lesson.questions).map((question) => [question.id, question]));
  for (const question of [...pack.assessments, ...pack.placement]) if (!questions.has(question.id)) questions.set(question.id, question);
  return [...groups.values()].map(({ keys, lessonIds, questionIds }) => ({
    keys, part: {
      lessons: [...lessonIds].flatMap((id) => lessons.get(id) ?? []),
      questions: [...questionIds].flatMap((id) => questions.get(id) ?? []),
    },
  }));
}

/** Cache the outline independently from the substantially larger authored material. */
export function outlineAssets(): Plugin {
  const assets = new Map<string, string>();
  return {
    name: 'solo-outline-assets',
    apply: 'build',
    async config() {
      const paths: Record<string, string> = {};
      const parts: Record<string, Record<string, string>> = {};
      const { registry, issues } = await createAppRegistry();
      if (issues.length) throw new Error(`Cannot prepare course outlines: ${issues.join('; ')}`);
      const emit = (label: string, data: CourseOutline | CoursePart) => {
        const json = JSON.stringify(data);
        const version = createHash('sha256').update(json).digest('hex').slice(0, 8);
        const name = `assets/${label}-${version}.json`;
        assets.set(name, json);
        return `/${name}`;
      };
      for (const module of registry.list()) {
        const language = module.manifest.code;
        const result = await registry.getContent(language);
        const pack = result.ok ? asContentPack(result.value) : undefined;
        if (!pack) throw new Error(`Cannot prepare course outline for ${language}`);
        const detailPaths: Record<string, string> = {};
        for (const { keys, part } of courseParts(pack)) {
          const path = emit(`course-part-${language}`, part);
          for (const key of keys) detailPaths[key] = path;
        }
        paths[language] = emit(`course-outline-${language}`, courseOutline(pack, module));
        parts[language] = detailPaths;
      }
      return { define: {
        __SOLO_COURSE_OUTLINES__: JSON.stringify(paths),
        __SOLO_COURSE_PARTS__: JSON.stringify(parts),
      } };
    },
    generateBundle() {
      for (const [fileName, source] of assets) this.emitFile({ type: 'asset', fileName, source });
    },
  };
}
