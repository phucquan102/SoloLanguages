import type { ReactNode } from 'react';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import type { ReadingAidResolver } from './ReadingAid.tsx';
import { useReadingAid } from './ReadingSupport.tsx';

/** Splits `text` into plain and `code` parts; an unmatched backtick stays literal. Pure, no HTML involved. */
export function parseInline(text: string): readonly { readonly code: boolean; readonly value: string }[] {
  const parts: { code: boolean; value: string }[] = [];
  const pattern = /`([^`\n]+)`/g;
  let last = 0;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match.index > last) parts.push({ code: false, value: text.slice(last, match.index) });
    parts.push({ code: true, value: match[1]! });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ code: false, value: text.slice(last) });
  return parts;
}

const readingSuffix = (value: string, resolver?: ReadingAidResolver): string => {
  if (!/^[a-z]+$/u.test(value)) return '';
  const aid = resolver?.(value, UI_LOCALE);
  return aid && aid.text !== value ? ` (${t('reading.short')}: ${aid.text})` : '';
};

/** Text without code markers, with the same reading cues as the visual label when a resolver is provided. */
export const plainInline = (text: string, resolver?: ReadingAidResolver, readingReference = false): string =>
  parseInline(text).map((part) => part.value + (part.code || readingReference ? readingSuffix(part.value, resolver) : '')).join('');

/** Renders `x` spans as styled <code>; everything else is plain text (React escapes it). */
export function Inline({ text, readingReference = false }: { readonly text: string; readonly readingReference?: boolean }): ReactNode {
  const readingAid = useReadingAid();
  const cue = (value: string) => {
    const suffix = readingSuffix(value, readingAid);
    return suffix ? <span className="inline-reading" lang={UI_LOCALE}>{suffix}</span> : null;
  };
  const parts = parseInline(text);
  if (parts.every((part) => !part.code)) return readingReference ? <>{text}{cue(text)}</> : text;
  return <>{parts.map((part, index) => (part.code ? <span key={index}><code className="inline-code">{part.value}</code>{cue(part.value)}</span> : part.value))}</>;
}
