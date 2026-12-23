import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { provenanceSchema, validateContentPack } from '@solo/content-schema';
import type { ContentPack, ContentRecord, ContentValidationContext } from '@solo/content-schema';
import { checkContentHygiene, checkCurriculum, checkReleaseGate } from '@solo/content-schema/testing';
import language from '../../src/index.ts';
import pack from '../../src/content/index.ts';
import { answerKey, koCurriculumOptions } from '../../src/content/authoring-checks.ts';
import { extensionSchemas, extensionValidators } from '../../src/content/extension-schemas.ts';
import { ATTRIBUTION, AUTHORED_AT, LICENSE, authored } from '../../src/content/provenance.ts';
import { assemble } from '../../src/content/unit-content.ts';
import { isNativeText } from '../fixtures/native-text.ts';

// Derived from the module's declarations, so the content is validated against what the module really declares.
const context: ContentValidationContext = {
  language: language.manifest.code,
  skills: language.skills.map((skill) => skill.id),
  levels: Object.fromEntries(language.levelFrameworks.map((framework) => [framework.code, framework.levels.map((level) => level.code)])),
  courses: Object.fromEntries(language.courses.map((course) => [course.code, { framework: course.framework, levels: course.levels }])),
};
const validate = (value: unknown, extensions = extensionValidators) => validateContentPack(value, context, { extensions });
const hygiene = (value: unknown) => checkContentHygiene(value, { nativeLocales: ['vi'], isNativeText });
const copy = (): any => structuredClone(pack);
const paths = (issues: readonly { path: readonly (string | number)[] }[]) => issues.map((issue) => JSON.stringify(issue.path));
const options = koCurriculumOptions(pack);

function records(value: unknown): ContentRecord[] {
  if (value === null || typeof value !== 'object') return [];
  const current = 'id' in value ? [value as ContentRecord] : [];
  return [...current, ...Object.values(value).flatMap(records)];
}

const STAGE_SLUGS = ['hangul', 'topik1', 'topik2', 'topik3', 'topik4', 'topik5', 'topik6'];
/** Authored units in curriculum order, followed by the stubs for levels 4–6. */
const TOPIK_UNIT_COUNT = 22;
const GRADE2_UNIT_COUNT = 16;
const GRADE3_UNIT_COUNT = 12;
const UNIT_IDS = [...Array.from({length:5},(_,i)=>`ko:unit:h${i+1}`),...Array.from({length:TOPIK_UNIT_COUNT},(_,i)=>`ko:unit:t${i+1}`),...Array.from({length:GRADE2_UNIT_COUNT},(_,i)=>`ko:unit:topik2-${i+1}`),...Array.from({length:GRADE3_UNIT_COUNT},(_,i)=>`ko:unit:topik3-${i+1}`),...STAGE_SLUGS.slice(4).map(slug=>`ko:unit:${slug}-1`)];

describe('Korean content pack', () => {
  it('validates with the declared module context and the extension validators', () => {
    expect(validate(pack)).toEqual([]);
  });

  it('declares exactly the Hangul foundation and one stage per TOPIK level, linked to the course', () => {
    expect(pack.language).toBe('ko');
    expect(pack.stages.map((stage) => stage.id)).toEqual(STAGE_SLUGS.map((slug) => `ko:stage:${slug}`));
    expect(pack.stages.map((stage) => stage.order)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(pack.stages.map((stage) => stage.levelCode)).toEqual([null, '1', '2', '3', '4', '5', '6']);
    expect(new Set(pack.stages.map((stage) => stage.courseCode))).toEqual(new Set(['topik']));
    expect(new Set(pack.stages.map((stage) => stage.frameworkCode))).toEqual(new Set(['topik']));
    expect(pack.stages.map((stage) => stage.labels['vi'])).toEqual([
      'Nền tảng Hangul', 'TOPIK I · Cấp 1', 'TOPIK I · Cấp 2', 'TOPIK II · Cấp 3',
      'TOPIK II · Cấp 4', 'TOPIK II · Cấp 5', 'TOPIK II · Cấp 6',
    ]);
    expect(pack.stages.map((stage) => stage.availability)).toEqual(['complete', 'complete', 'complete', 'preview', 'upcoming', 'upcoming', 'upcoming']);
  });

  it('has H1–H5, T1–T22, authored grade2 units, higher-stage stubs and a short routing screen', () => {
    expect(pack.units!.map((unit) => unit.id)).toEqual(UNIT_IDS);
    expect(pack.units!.map((unit) => unit.stageId)).toEqual([...Array(5).fill('hangul'),...Array(TOPIK_UNIT_COUNT).fill('topik1'),...Array(GRADE2_UNIT_COUNT).fill('topik2'),...Array(GRADE3_UNIT_COUNT).fill('topik3'),...STAGE_SLUGS.slice(4)].map(slug=>`ko:stage:${slug}`));
    expect(pack.units!.map((unit) => unit.order)).toEqual([...Array.from({length:5},(_,i)=>i+1),...Array.from({length:TOPIK_UNIT_COUNT},(_,i)=>i+1),...Array.from({length:GRADE2_UNIT_COUNT},(_,i)=>i+1),...Array.from({length:GRADE3_UNIT_COUNT},(_,i)=>i+1),...Array(3).fill(1)]);
    for (const unit of pack.units!) {
      expect(unit.titles['vi']!.length).toBeGreaterThan(0);
      expect(unit.titles['en']!.length).toBeGreaterThan(0);
    }
    expect(pack.units![0]!.titles['vi']).toBe('Nguyên âm & khối chữ');
    expect(pack.units![1]!.titles['vi']).toBe('Âm bật hơi & âm căng');
    expect(pack.units![0]!.canDo.length).toBeGreaterThanOrEqual(3);
    expect(pack.units![1]!.canDo.length).toBeGreaterThanOrEqual(3);
    expect(pack.units![2]!.titles['vi']).toBe('Nguyên âm ghép');
    expect(pack.units![3]!.titles['vi']).toBe('Patchim (phụ âm cuối)');
    expect(pack.units![4]!.titles['vi']).toBe('Biến âm & đọc câu');
    for (const unit of pack.units!.slice(2, 5)) expect(unit.canDo.length).toBeGreaterThanOrEqual(3);
    expect(pack.units![5]!.titles['vi']).toBe('Chào hỏi & giới thiệu bản thân');
    expect(pack.units![5]!.canDo.length).toBeGreaterThanOrEqual(3);
    expect(pack.units![6]!.titles['vi']).toBe('Đồ vật: đây là gì?');
    expect(pack.units![6]!.canDo.length).toBeGreaterThanOrEqual(3);
    expect(pack.units![7]!.titles['vi']).toBe('Số Hán-Hàn: điện thoại, tiền, ngày tháng');
    expect(pack.units![7]!.canDo.length).toBeGreaterThanOrEqual(3);
    for (const unit of pack.units!.slice(5+TOPIK_UNIT_COUNT+GRADE2_UNIT_COUNT+GRADE3_UNIT_COUNT)) expect(unit.canDo).toEqual([]);
    expect(pack.placement).toHaveLength(12);
    const authoredUnits = UNIT_IDS.slice(0,5+TOPIK_UNIT_COUNT+GRADE2_UNIT_COUNT+GRADE3_UNIT_COUNT);
    for (const lesson of pack.lessons) expect(authoredUnits).toContain(lesson.unitId);
    for (const day of pack.days!) expect(authoredUnits).toContain(day.unitId);
    expect(pack.lessons).toHaveLength(423);
    // Day numbers are per stage: Hangul days 1-14, then TOPIK 1 days 1-85.
    expect(pack.days!.map(({day})=>day)).toEqual([...Array.from({length:14},(_,i)=>i+1),...Array.from({length:85},(_,i)=>i+1),...Array.from({length:GRADE2_UNIT_COUNT*4},(_,i)=>i+1),...Array.from({length:GRADE3_UNIT_COUNT*4},(_,i)=>i+1)]);
    expect(pack.tests?.filter(test => !test.exam?.selfScoredWriting)).toHaveLength(211);
    expect(pack.tests?.filter(test => test.exam?.selfScoredWriting).map(({ id }) => id)).toEqual(['ko:test:topik2-pbt-01']);
    expect(pack.vocab).toHaveLength(1060);
    expect(pack.extensions).toBeUndefined();
  });

  // Each mutation is independently validated with the normal timeout; do not run seven whole-pack audits in one test.
  it.each([
    ['course', ['stages', 1, 'courseCode'], (value: ReturnType<typeof copy>) => { value.stages[1].courseCode = 'unknown'; }],
    ['level', ['stages', 2, 'levelCode'], (value: ReturnType<typeof copy>) => { value.stages[2].levelCode = 'TOPIK2'; }],
    ['framework', ['stages', 2, 'frameworkCode'], (value: ReturnType<typeof copy>) => { value.stages[2].frameworkCode = 'cefr'; }],
    ['foreign extension', ['stages', 0, 'extensions', 'en:note'], (value: ReturnType<typeof copy>) => { value.stages[0].extensions = { 'en:note': 'x' }; }],
    ['unknown extension', ['stages', 0, 'extensions', 'ko:unknown'], (value: ReturnType<typeof copy>) => { value.stages[0].extensions = { 'ko:unknown': 'x' }; }],
    ['language', ['language'], (value: ReturnType<typeof copy>) => { value.language = 'en'; }],
    ['duplicate stage order', ['stages', 2, 'order'], (value: ReturnType<typeof copy>) => { value.stages[2].order = 1; }],
  ] as const)('reports invalid %s with the full path', (_name, path, mutate) => {
    const invalid = copy(); mutate(invalid);
    expect(paths(validate(invalid))).toContain(JSON.stringify(path));
  });

  it('accepts the answer-mode extension on a question and rejects an unknown mode', () => {
    const withMode = copy();
    withMode.assessments.push({
      id: 'ko:assessment:probe', kind: 'typed', prompt: { vi: 'Gõ chữ.' }, acceptedAnswers: ['ㄱ'],
      extensions: { 'ko:answer-mode': 'jamo' }, ...authored('languages/ko/test/content/pack.test.ts', 'pack', 'probe'),
    });
    const last = withMode.assessments.length - 1;
    expect(validate(withMode)).toEqual([]);
    withMode.assessments[last].extensions['ko:answer-mode'] = 'hanzi';
    expect(paths(validate(withMode))).toContain(JSON.stringify(['assessments', last, 'extensions', 'ko:answer-mode']));
  });

  it('passes the shared hygiene audit and flags native-language text, HTML and templates in plain fields', () => {
    expect(hygiene(pack)).toEqual([]);
    const html = copy();
    html.units[0].titles.vi = 'Chữ <b>한</b>';
    expect(paths(hygiene(html))).toContain(JSON.stringify(['units', 0, 'titles', 'vi']));
    const template = copy();
    template.assessments.push({
      id: 'ko:assessment:t', kind: 'typed', prompt: '${x}', acceptedAnswers: ['한'], ...authored('languages/ko/test/content/pack.test.ts', 'pack', 't'),
    });
    expect(paths(hygiene(template))).toContain(JSON.stringify(['assessments', template.assessments.length - 1, 'prompt']));
    const native = copy();
    native.assessments.push({
      id: 'ko:assessment:n', kind: 'typed', prompt: { vi: 'x' }, acceptedAnswers: ['한'], category: 'Cảm ơn', ...authored('languages/ko/test/content/pack.test.ts', 'pack', 'n'),
    });
    expect(paths(hygiene(native))).toContain(JSON.stringify(['assessments', native.assessments.length - 1, 'category']));
  });

  it('tells Vietnamese from Hangul, romanization and digits', () => {
    for (const vietnamese of ['Cảm ơn', 'Tạm biệt', 'Đi từ thấp lên cao', 'Gần như, xấp xỉ', 'ngã']) {
      expect(isNativeText(vietnamese), vietnamese).toBe(true);
    }
    for (const target of ['감사합니다', '한국어', 'ㄱ', 'gamsahamnida', 'annyeong haseyo', '123', 'eo', 'ᄀ']) {
      expect(isNativeText(target), target).toBe(false);
    }
  });

  it('preserves the pack across JSON serialization', () => {
    expect(JSON.parse(JSON.stringify(pack))).toEqual(pack);
  });
});

describe('Korean content ids and provenance', () => {
  it('uses unique ASCII ids of the form ko:<kind>:<slug>', () => {
    const all = records(pack);
    const ids = all.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id, id).toMatch(/^ko:[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*$/u);
  });

  it('has complete owner-approved provenance and an ai-draft review on every record', () => {
    const all = records(pack);
    expect(all.length).toBeGreaterThan(14); // 7 stages + 7 units + H1 lessons, questions, quests, days, tests, vocabulary
    for (const item of all) {
      expect(provenanceSchema.safeParse(item.provenance).success, item.id).toBe(true);
      expect(item.provenance.license).toBe('LicenseRef-SoloLanguages-Proprietary');
      expect(item.provenance.license).toBe(LICENSE);
      expect(item.provenance.attribution).toBe('© SoloLanguages. All rights reserved.');
      expect(item.provenance.attribution).toBe(ATTRIBUTION);
      expect([AUTHORED_AT, '2026-11-27T00:00:00.000Z', '2026-11-28T00:00:00.000Z', '2026-11-29T00:00:00.000Z', '2026-12-02T00:00:00.000Z', '2026-12-03T00:00:00.000Z', '2026-12-04T00:00:00.000Z', '2026-12-05T00:00:00.000Z', '2026-12-06T00:00:00.000Z', '2026-12-07T00:00:00.000Z', '2026-12-08T00:00:00.000Z', '2026-12-09T00:00:00.000Z', '2026-12-11T00:00:00.000Z', '2026-12-12T00:00:00.000Z', '2026-12-13T00:00:00.000Z', '2026-12-14T00:00:00.000Z', '2026-12-15T00:00:00.000Z', '2026-12-16T00:00:00.000Z', '2026-12-20T00:00:00.000Z', '2026-12-23T00:00:00.000Z']).toContain(item.provenance.retrievedAt);
      expect(item.provenance.version).toBe('curriculum-v1');
      expect(item.provenance.source.item).toBeDefined();
      expect(item.review, item.id).toEqual({ status: 'ai-draft', reviewerRoles: [], date: item.provenance.retrievedAt!.slice(0, 10) });
    }
  });

  it('cites an existing file under languages/ko that really declares the cited item', () => {
    for (const item of records(pack)) {
      const { file, declaration } = item.provenance.source;
      expect(file, item.id).toMatch(/^languages\/ko\/src\/content\/(?:stages|placement|daily-listening|hangul\/h[1-5]|manifest\/(?:hangul|topik[1-3])|topik[1-6]\/u[1-9]\d*|topik1\/(?:pbt-practice|checkpoint-transfer)|topik[23]\/final-exam|topik-exams\/full-topik2)\.ts$/u);
      const text = readFileSync(new URL(`../../../../${file}`, import.meta.url), 'utf8');
      expect(text, item.id).toContain(declaration);
      if (item.id.startsWith('ko:unit:')) expect(text, item.id).toContain(/^ko:unit:h\d$/u.test(item.id) ? item.id : `'${item.id}'`);
    }
  });

  it('builds the provenance block of authored() from the owner decisions', () => {
    const record = authored('languages/ko/x.ts', 'decl', 'item');
    expect(record.provenance).toEqual({
      source: { file: 'languages/ko/x.ts', declaration: 'decl', item: 'item' },
      license: 'LicenseRef-SoloLanguages-Proprietary',
      attribution: '© SoloLanguages. All rights reserved.',
      version: 'curriculum-v1',
      retrievedAt: '2026-11-06T09:00:00.000Z',
    });
    expect(record.review).toEqual({ status: 'ai-draft', reviewerRoles: [], date: '2026-11-06' });
  });
});

describe('Korean curriculum gates on the incomplete course', () => {
  it('scopes every topik stage and opts in to the same checks as English and Chinese, with complete vocabulary recycling', () => {
    expect(options.truncateAtScheduleEnd).toBe(false);
    expect(options.scopeStageIds).toEqual(STAGE_SLUGS.map((slug) => `ko:stage:${slug}`));
    expect(options.nativeLocales).toEqual(['vi']);
    expect(options.testNovelty).toBe(true);
    expect(options.taughtVocabulary).toBe(true);
    expect(options.optionParity).toBe(true);
    expect(options.forbiddenPhrases).toContain('Unverified');
    expect(typeof options.optionVocabIds).toBe('function');
    expect(typeof options.answerKey).toBe('function');
  });

  it('passes the curriculum gate with H1 to H5 and T1 to T22 authored', () => {
    expect(checkCurriculum(pack, options)).toEqual([]);
  });

  it('reports the release gate: every record is still an ai-draft', () => {
    const issues = checkReleaseGate(pack, options.scopeStageIds!);
    expect(issues.length).toBeGreaterThanOrEqual(14);
    for (const issue of issues) expect(issue.message).toContain('is "ai-draft"; release needs "approved"');
    const approved = copy();
    for (const record of records(approved)) {
      (record as { review?: ContentRecord['review'] }).review = { status: 'approved', reviewerRoles: ['native-ko', 'editor-vi'], date: '2026-11-06' };
    }
    expect(checkReleaseGate(approved, options.scopeStageIds!)).toEqual([]);
  });

  it('assembles unit content in the order given', () => {
    const stub = (id: string) => ({ unit: { ...pack.units![0]!, id }, lessons: [], quests: [], assessments: [], days: [], tests: [] });
    expect(assemble([stub('ko:unit:a'), stub('ko:unit:b')]).units.map((unit) => unit.id)).toEqual(['ko:unit:a', 'ko:unit:b']);
  });

  it('derives answer keys through the answer mode of a question', () => {
    const base = { id: 'ko:question:k', prompt: { vi: 'x' }, ...authored('languages/ko/test/content/pack.test.ts', 'pack', 'k') };
    expect(answerKey({ ...base, kind: 'typed', acceptedAnswers: ['감사 합니다.'] } as never)).toBe('감사합니다');
    expect(answerKey({ ...base, kind: 'typed', acceptedAnswers: ['감사 합니다.'], extensions: { 'ko:answer-mode': 'hangul-strict-spacing' } } as never)).toBe('감사 합니다');
    expect(answerKey({ ...base, kind: 'typed', acceptedAnswers: ['Gam-sa'], extensions: { 'ko:answer-mode': 'romanization' } } as never)).toBe('gamsa');
    expect(answerKey({ ...base, kind: 'choice', options: ['가 나', '다'], correctIndex: 0 } as never)).toBe('가나');
    expect(answerKey({ ...base, kind: 'choice', options: [{ vi: 'Một' }, { vi: 'Hai' }], correctIndex: 1 } as never)).toBe('hai');
  });
});

describe('Korean extension schemas', () => {
  it('declare the answer-mode key plus the quest, test and listening keys, and nothing else', () => {
    expect(Object.keys(extensionSchemas)).toEqual([
      'ko:exam-item', 'ko:answer-mode', 'ko:reading-options', 'ko:speech-act', 'ko:near-miss', 'ko:icon', 'ko:reason', 'ko:test-policy', 'ko:activity',
    ]);
  });

  it('accept the supported answer modes of ko:answer-mode and reject anything else', () => {
    for (const mode of ['hangul', 'hangul-strict-spacing', 'romanization', 'vi-reading', 'jamo']) {
      expect(extensionSchemas['ko:answer-mode'].safeParse(mode).success, mode).toBe(true);
      expect(extensionValidators['ko:answer-mode'](mode)).toEqual([]);
    }
    for (const value of ['hanzi', '', 12345, null, ['hangul']]) {
      expect(extensionSchemas['ko:answer-mode'].safeParse(value).success).toBe(false);
      const issues = extensionValidators['ko:answer-mode'](value as never);
      expect(issues.length).toBeGreaterThan(0);
      for (const issue of issues) {
        expect(Array.isArray(issue.path)).toBe(true);
        expect(typeof issue.message).toBe('string');
      }
    }
  });
});

describe('Korean content loader', () => {
  it('serves the pack through the module', async () => {
    expect(await language.content!()).toBe(pack as ContentPack);
  });
});
