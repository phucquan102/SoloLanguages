/** Normalizes the language tag (`ko_KR` = `ko-KR`, case-insensitive) and the text (NFC, collapsed whitespace). */
const normalizeLang = (lang: string): string => lang.trim().replaceAll('_', '-').toLowerCase();
const normalizeText = (text: string): string => text.normalize('NFC').replace(/\s+/gu, ' ').trim();

const FNV_OFFSET = 0xcbf29ce484222325n;
const FNV_PRIME = 0x100000001b3n;
const MASK = 0xffffffffffffffffn;

/**
 * Stable file key of a spoken text: FNV-1a 64-bit over `${lang}\n${normalized text}` (UTF-8), as 16 lowercase hex
 * digits. Used by the audio generator (file name) and by the app (lookup), so both must call this function.
 */
export function audioKey(lang: string, text: string): string {
  let hash = FNV_OFFSET;
  for (const byte of new TextEncoder().encode(`${normalizeLang(lang)}\n${normalizeText(text)}`)) {
    hash = ((hash ^ BigInt(byte)) * FNV_PRIME) & MASK;
  }
  return hash.toString(16).padStart(16, '0');
}
