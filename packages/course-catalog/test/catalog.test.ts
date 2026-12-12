import { describe, expect, it } from 'vitest';
import { loadStudyCourses, sources } from '../src/index.ts';

describe('shared course discovery', () => {
  it('loads every authored module course and its server grader', async () => {
    const courses = await loadStudyCourses();
    expect(new Set(courses.map((item) => item.language))).toEqual(new Set(sources.map((source) => source.id)));
    expect(courses.length).toBeGreaterThan(2);
    const korean = courses.find(({ language, course }) => language === 'ko' && course === 'topik')!;
    const dictionary = korean.pack.vocab.filter(({ id }) => id.startsWith('ko:vocab:krdict-'));
    expect(dictionary.length).toBeGreaterThan(9000);
    expect(new Set(dictionary.map((word) => word.id)).size).toBe(dictionary.length);
    expect(new Set(dictionary.map((word) => word.levelCode))).toEqual(new Set(['dictionary-basic', 'dictionary-intermediate', 'dictionary-advanced']));
    expect(dictionary.some((word) => word.headword === '공공장소' && word.glosses.vi?.includes('công cộng'))).toBe(true);
    for (const course of courses) {
      expect(course.index.days.length).toBeGreaterThan(0);
      const question = [...course.index.lessons.values()].flatMap((lesson) => lesson.questions).find((q) => q.kind === 'choice');
      expect(question).toBeTruthy();
      if (question?.kind === 'choice') {
        expect(course.grader(question, question.correctIndex)).toBe(true);
        expect(course.grader(question, -1)).toBe(false);
      }
    }
  }, 20_000); // Discovery parses and validates every language pack.
});
