/** Owner decision O1: self-authored content is proprietary. */
export const LICENSE = 'LicenseRef-SoloLanguages-Proprietary';
export const ATTRIBUTION = '© SoloLanguages. All rights reserved.';

/** Legacy default when a record has no explicit authoring timestamp; never computed at load. */
export const AUTHORED_AT = '2026-11-06T09:00:00.000Z';

/** Owner decision O1; pass the repository-relative file that actually authors the record. */
export function authored(file: string, declaration: string, item: string, authoredAt = AUTHORED_AT) {
  return {
    provenance: {
      source: { file, declaration, item },
      license: LICENSE,
      attribution: ATTRIBUTION,
      version: 'curriculum-v1',
      retrievedAt: authoredAt,
    },
    review: { status: 'ai-draft' as const, reviewerRoles: [], date: authoredAt.slice(0, 10) },
  };
}
