import { z } from 'zod';

export const adminListParams = z.object({
  page: z.string().regex(/^[1-9]\d{0,5}$/u).transform(Number).optional(),
});

export interface AdminUserRow {
  readonly id: string;
  readonly email: string;
  readonly displayName: string | null;
  readonly createdAt: string;
  readonly lastStudyOn: string | null;
  readonly coursesWithProgress: number;
}

export interface AdminOverview {
  readonly accounts: number;
  readonly learnersWithProgress: number;
  readonly activeLearners: number;
  readonly users: readonly AdminUserRow[];
  readonly page: number;
  readonly pageSize: number;
}
