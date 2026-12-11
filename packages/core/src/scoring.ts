import { DEFAULT_PASS_RATIO } from './rules.ts';
import type { ExamSettings } from '@solo/content-schema';
import type { ExamScoreRecord } from './progress.ts';

export interface TestAnswer {
  readonly questionId: string;
  readonly correct: boolean;
}

export interface ExamSectionScore {
  readonly correct: number;
  readonly total: number;
  readonly points: number;
  readonly maxPoints: number;
}

export interface TestScore {
  readonly correct: number;
  readonly total: number;
  /** Fraction in [0, 1]. */
  readonly ratio: number;
  readonly percent: number;
  readonly threshold: number;
  /** Smallest number of correct answers that passes. */
  readonly required: number;
  readonly passed: boolean;
  readonly wrongQuestionIds: readonly string[];
  readonly points?: number;
  readonly maxPoints?: number;
  readonly requiredPoints?: number;
  readonly sectionScores?: readonly ExamSectionScore[];
}

export function resolveThreshold(passRatio: unknown): number {
  return typeof passRatio === 'number' && Number.isFinite(passRatio) && passRatio > 0 && passRatio <= 1 ? passRatio : DEFAULT_PASS_RATIO;
}

export function examScoreRecord(score: TestScore): ExamScoreRecord | undefined {
  const { points, maxPoints, requiredPoints, sectionScores } = score;
  if (points === undefined || maxPoints === undefined || requiredPoints === undefined) return undefined;
  return { points, maxPoints, requiredPoints, ...(sectionScores ? { sectionScores } : {}) };
}

/** Correct answers needed out of `total`. A small epsilon keeps 0.85 * 20 at exactly 17 despite float error. */
export function requiredCorrect(total: number, threshold: number): number {
  return Math.ceil(total * threshold - 1e-9);
}

/** An empty test never passes. */
export function scoreTest(answers: readonly TestAnswer[], passRatio?: unknown, exam?: ExamSettings): TestScore {
  if (exam) {
    const ids=Object.keys(exam.weights), byId=new Map(answers.map(answer=>[answer.questionId,answer]));
    if(byId.size!==answers.length||answers.some(answer=>!Object.hasOwn(exam.weights,answer.questionId))) throw new Error('Invalid exam answer ids');
    const weights=Object.values(exam.weights), maxPoints=weights.reduce((sum,n)=>sum+n,0);
    if(weights.some(n=>!Number.isFinite(n)||n<=0)||!Number.isFinite(exam.passPoints)||exam.passPoints<=0||exam.passPoints>maxPoints) throw new Error('Invalid exam scoring');
    const points=ids.reduce((sum,id)=>sum+(byId.get(id)?.correct?exam.weights[id]!:0),0);
    let required=0, best=0;
    for(const weight of [...weights].sort((a,b)=>b-a)){if(best>=exam.passPoints)break;best+=weight;required++;}
    const correct=ids.filter(id=>byId.get(id)?.correct).length;
    const sectionScores = exam.sections.map(({ questionIds }) => questionIds.reduce<ExamSectionScore>((sum, id) => {
      const right = byId.get(id)?.correct === true;
      const weight = exam.weights[id]!;
      return { correct: sum.correct + Number(right), total: sum.total + 1, points: sum.points + (right ? weight : 0), maxPoints: sum.maxPoints + weight };
    }, { correct: 0, total: 0, points: 0, maxPoints: 0 }));
    return {correct,total:ids.length,ratio:maxPoints?points/maxPoints:0,percent:maxPoints?Math.round(points/maxPoints*100):0,threshold:exam.passPoints/maxPoints,required,passed:ids.length>0&&points>=exam.passPoints,wrongQuestionIds:ids.filter(id=>!byId.get(id)?.correct),points,maxPoints,requiredPoints:exam.passPoints,sectionScores};
  }
  const threshold = resolveThreshold(passRatio);
  const total = answers.length;
  const correct = answers.filter((answer) => answer.correct).length;
  const required = requiredCorrect(total, threshold);
  return {
    correct,
    total,
    ratio: total === 0 ? 0 : correct / total,
    percent: total === 0 ? 0 : Math.round((correct / total) * 100),
    threshold,
    required,
    passed: total > 0 && correct >= required,
    wrongQuestionIds: answers.filter((answer) => !answer.correct).map((answer) => answer.questionId),
  };
}
