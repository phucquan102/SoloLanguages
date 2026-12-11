import { describe, expect, it } from 'vitest';
import { loadStudyCourses, sources } from '../src/index.ts';

describe('shared course discovery', () => {
  it('loads every authored module course and its server grader', async () => {
    const courses = await loadStudyCourses();
    expect(new Set(courses.map((item) => item.language))).toEqual(new Set(sources.map((source) => source.id)));
    expect(courses.length).toBeGreaterThan(2);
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
