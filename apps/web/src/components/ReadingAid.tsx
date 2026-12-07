import type { TextTools } from '@solo/language-sdk';
import { t } from '../i18n/t.ts';

export type ReadingAidResolver = NonNullable<TextTools['readingAid']>;

/** The language module owns the reading and its conventions. */
export function ReadingAid({ aid, reference, showReading = true }: {
  readonly aid: ReturnType<ReadingAidResolver>;
  readonly reference?: string | undefined;
  readonly showReading?: boolean;
}) {
  if (!aid) return reference ? <p className="transcription">{reference}</p> : null;
  return <div className="reading-aid" lang="vi">
    {showReading ? <p className="transcription"><span className="label">{t('reading.label')}: </span>{aid.text}</p> : null}
    <details className="muted"><summary>{t('reading.reference')}</summary>
      <p>{t('reading.notice')}</p>
      {aid.note ? <p>{aid.note}</p> : null}
      {reference ? <p>{reference}</p> : null}
    </details>
  </div>;
}
