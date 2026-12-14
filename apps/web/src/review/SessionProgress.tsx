import { t } from '../i18n/t.ts';

export function SessionProgress({ done, total, label }: {
  readonly done: number; readonly total: number; readonly label: string;
}) {
  return <div className="learning-session-progress">
    <p aria-live="polite">{t('learning.sessionProgress', { done, remaining: Math.max(total - done, 0) })}</p>
    <progress aria-label={label} max={Math.max(1, total)} value={done} />
  </div>;
}
