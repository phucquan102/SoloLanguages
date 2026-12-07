import { t } from '../i18n/t.ts';

/** Marks content whose review status is 'ai-draft'. The content stays fully playable (owner preview). */
export function DraftBadge() {
  return <span className="badge badge-draft" title={t('draft.notice')} aria-label={`${t('draft.badge')}: ${t('draft.notice')}`}>{t('draft.badge')}</span>;
}
