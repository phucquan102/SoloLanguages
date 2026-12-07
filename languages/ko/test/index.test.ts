import { describe, expect, it } from 'vitest';
import language from '../src/index.ts';

// Expected values are written out, not derived from the source declarations.
describe('Korean language module declaration', () => {
  it('declares the manifest', () => {
    expect(language.sdk).toBe('^0.1.0');
    expect(language.manifest).toEqual({
      code: 'ko',
      bcp47: 'ko',
      nativeName: '한국어',
      glyph: '한',
      names: { vi: 'Tiếng Hàn', en: 'Korean', ko: '한국어' },
      scripts: ['Hang'],
      direction: 'ltr',
      version: '0.1.0',
    });
  });

  it('declares the core skills and the Korean skills', () => {
    expect(language.skills.map((skill) => skill.id)).toEqual([
      'vocabulary', 'grammar', 'reading', 'listening', 'speaking', 'writing', 'ko:hangul', 'ko:pronunciation',
    ]);
  });

  it('declares TOPIK as an ordinal certification framework with levels 1 to 6 and no scores', () => {
    expect(language.levelFrameworks).toEqual([{
      code: 'topik',
      kind: 'ordinal',
      certification: true,
      levels: [
        { code: '1', order: 1 }, { code: '2', order: 2 }, { code: '3', order: 3 },
        { code: '4', order: 4 }, { code: '5', order: 5 }, { code: '6', order: 6 },
      ],
    }]);
  });

  it('declares one TOPIK course over levels 1 to 6', () => {
    expect(language.courses).toEqual([{ code: 'topik', framework: 'topik', levels: ['1', '2', '3', '4', '5', '6'] }]);
  });

  it('lists the framework levels of the course in ascending order', () => {
    const framework = language.levelFrameworks.find((item) => item.code === language.courses[0]!.framework)!;
    const order = new Map(framework.levels.map((level) => [level.code, level.order]));
    const orders = language.courses[0]!.levels.map((level) => order.get(level)!);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    expect(new Set(language.courses[0]!.levels)).toEqual(new Set(framework.levels.map((level) => level.code)));
  });

  it('declares optional romanization vocabulary fields', () => {
    expect(language.vocabFields).toEqual([{ id: 'romanization' }, { id: 'exampleRomanization' }]);
  });

  it('uses South Korean speech', () => {
    expect(language.speech).toEqual({ tags: ['ko-KR'] });
  });

  it('lets learners self-select any TOPIK level and keeps that choice inside the course', () => {
    expect(language.placement).toEqual({ course: 'topik', levels: ['1', '2', '3', '4', '5', '6'] });
    const course = language.courses.find((item) => item.code === language.placement!.course)!;
    for (const level of language.placement!.levels) expect(course.levels).toContain(level);
  });

  it('exposes tokenize beside normalize and compareAnswer', () => {
    expect(Object.keys(language.textTools).sort()).toEqual(['compareAnswer', 'normalize', 'readingAid', 'tokenize']);
  });

  it('provides lazy content and Vietnamese messages only', () => {
    expect(typeof language.content).toBe('function');
    expect(Object.keys(language.i18n!)).toEqual(['vi']);
  });
});
