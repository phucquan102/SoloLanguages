import { defineLevelFramework } from '@solo/language-sdk';

/**
 * TOPIK has six levels: TOPIK I covers levels 1-2 and TOPIK II covers levels 3-6.
 * The SDK only requires a non-empty, unique level code, so the codes are the bare digits '1'..'6'.
 * Level codes are scoped by their framework, so they cannot collide with another framework, and the
 * Vietnamese labels (`level.topik.<n>`) carry the "TOPIK" prefix. Ordinal: TOPIK reports grades, not bands.
 */
export const topik = defineLevelFramework({
  code: 'topik',
  kind: 'ordinal',
  certification: true,
  levels: [
    { code: '1', order: 1 },
    { code: '2', order: 2 },
    { code: '3', order: 3 },
    { code: '4', order: 4 },
    { code: '5', order: 5 },
    { code: '6', order: 6 },
  ],
});
