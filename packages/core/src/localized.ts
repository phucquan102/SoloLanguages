export type LocalizedLike = string | Readonly<Record<string, string>> | null | undefined;

const has = (record: object, key: string): boolean => Object.hasOwn(record, key);

/**
 * Resolves instruction text for an interface locale: exact locale, then its primary subtag,
 * then the given fallbacks, then the first non-empty entry. A plain string is returned as is.
 * Never throws; returns '' when nothing usable exists.
 */
export function resolveText(text: LocalizedLike, locale: string, fallbacks: readonly string[] = []): string {
  if (typeof text === 'string') return text;
  if (text === null || text === undefined || typeof text !== 'object') return '';
  const record = text as Readonly<Record<string, unknown>>;
  const primary = locale.split(/[-_]/u)[0] ?? locale;
  for (const key of [locale, primary, ...fallbacks]) {
    if (has(record, key)) {
      const value = record[key];
      if (typeof value === 'string' && value.length > 0) return value;
    }
  }
  for (const value of Object.values(record)) if (typeof value === 'string' && value.length > 0) return value;
  return '';
}

/** Text of an unknown block or record, for safe fallback rendering. Returns undefined if none is found. */
export function extractText(value: unknown, locale: string): string | undefined {
  if (value === null || typeof value !== 'object') return undefined;
  const text = (value as { text?: unknown }).text;
  if (typeof text === 'string') return text || undefined;
  if (text !== null && typeof text === 'object') return resolveText(text as Readonly<Record<string, string>>, locale) || undefined;
  return undefined;
}
