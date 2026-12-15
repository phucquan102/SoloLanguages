import { describe, expect, it } from 'vitest';
import type { ContentPack } from '@solo/content-schema';
import pack from '../../src/content/index.ts';
import { auditCurriculum } from '../../src/content/curriculum-audit.ts';

describe('curriculum coverage and release audit', () => {
  it('does not confuse valid partial content with a complete approved course', () => {
    const report = auditCurriculum(pack);
    expect(report.technicalIssueCount).toBe(0);
    expect(report.unfinishedScheduleAllowed).toBe(false);
    expect(report.fullCourseReady).toBe(false);
    expect(report.beginner).toMatchObject({stageIds:['ko:stage:topik1','ko:stage:topik2'],lessons:298,days:149,vocab:895,countCoverageComplete:true,readyForRelease:false});
    expect(report.beginner.stagesNeedingContent).toEqual([]);
    const foundation = report.stages.find((stage) => stage.id === 'ko:stage:hangul')!;
    expect(foundation.countCoverageComplete).toBe(true);
    expect(foundation.readyForRelease).toBe(false);
    expect(foundation.releaseIssueCount).toBeGreaterThan(0);
    const first = report.stages.find((stage) => stage.id === 'ko:stage:topik1')!;
    expect(first.plannedUnits).toBe(22);
    expect(first.missingUnitIds).toEqual([]);
    expect(first.countCoverageComplete).toBe(true);
    expect(first.readyForRelease).toBe(false);
    expect(report.stages[2]).toMatchObject({plannedUnits:16,authoredUnits:16,days:64,lessons:128,vocab:158,countCoverageComplete:true,readyForRelease:false});
    expect(report.stages[2]!.missingUnitIds).toEqual([]);
    expect(report.stages[3]).toMatchObject({plannedUnits:12,authoredUnits:10,days:40,lessons:80,vocab:80,countCoverageComplete:false,readyForRelease:false});
    expect(report.stages[3]!.missingUnitIds).toHaveLength(2);
    for (const stage of report.stages.slice(4)) {
      expect(stage.lessons).toBe(0);
      expect(stage.plannedLessons).toBeNull();
      expect(stage.readyForRelease).toBe(false);
    }
  });
  it('cannot make empty higher levels complete merely by changing review labels', () => {
    const approved = structuredClone(pack);
    const approve = (value: unknown): void => {
      if (!value || typeof value !== 'object') return;
      if ('review' in value) value.review = { status: 'approved', reviewerRoles: [], date: '2026-11-27' };
      Object.values(value).forEach(approve);
    };
    approve(approved);
    expect(auditCurriculum(approved).fullCourseReady).toBe(false);
  });
  it('detects a broken authored question independently of coverage counts', () => {
    const broken = structuredClone(pack);
    const lesson = broken.lessons[0]!;
    const invalid: ContentPack = { ...broken, lessons: [{ ...lesson, questions: [] }, ...broken.lessons.slice(1)] };
    expect(auditCurriculum(invalid).technicalIssueCount).toBeGreaterThan(0);
  });
});
