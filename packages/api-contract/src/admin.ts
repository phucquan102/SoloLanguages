import { z } from 'zod';

export const adminPage = z.string().regex(/^[1-9]\d{0,5}$/u).transform(Number).optional();

export const adminListParams = z.object({
  page: adminPage,
  q: z.string().trim().max(120).optional(),
  status: z.enum(['active', 'suspended']).optional(),
});

export const adminAccountParams = z.object({ userId: z.uuid() });
export const adminStatusInput = z.object({ suspended: z.boolean() });

export interface AdminAccountStatus {
  readonly suspendedAt: string | null;
}

export interface AdminUserRow extends AdminAccountStatus {
  readonly id: string;
  readonly protected: boolean;
  readonly email: string;
  readonly displayName: string | null;
  readonly createdAt: string;
  readonly lastStudyOn: string | null;
  readonly coursesWithProgress: number;
}

export interface AdminOverview {
  readonly accounts: number;
  readonly matchingAccounts: number;
  readonly learnersWithProgress: number;
  readonly activeLearners: number;
  readonly users: readonly AdminUserRow[];
  readonly page: number;
  readonly pageSize: number;
}
