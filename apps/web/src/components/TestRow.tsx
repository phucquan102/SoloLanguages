import type { TestEntry } from '@solo/core';
import { resolveThreshold } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { t } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';

export function TestRow({ entry, test }: { readonly entry: CatalogEntry; readonly test: TestEntry }) {
  const percent = Math.round(resolveThreshold(test.test.passRatio) * 100);
  const locked = test.status === 'locked';
  const badge = test.status === 'passed' ? t('status.passed') : test.status === 'failed' ? t('status.failed') : locked ? t('status.locked') : t('status.available');
  return (
    <ul className="tasks">
      <li className={`task qs-item qs-test task-test task-test-${test.status}`} data-status={test.status}>
        <span className="check" aria-hidden="true">{test.status === 'passed' ? '✓' : ''}</span>
        <div className="quest-row">
          <span className="qicon" aria-hidden="true">☷</span>
          <div className="task-body">
            <strong className="task-title">{t('test.title')}</strong>
            <span className="task-meta">{t('today.testHint', { percent })}</span>
            {locked ? <span className="task-lock"><span aria-hidden="true">♙ </span>{t('lock.mainFirst')}</span> : null}
          </div>
          <span className={`badge badge-${test.status}`}>{badge}</span>
          {locked ? null : (
            <Link className={`btn ${test.status === 'passed' ? 'btn-ghost' : 'btn-primary'}`} to={paths.test(entry.language, entry.course, test.testId)} aria-label={`${test.status === 'available' ? t('today.start') : t('today.redo')}: ${t('test.title')}`}>
              {test.status === 'available' ? t('today.start') : t('today.redo')}
            </Link>
          )}
        </div>
      </li>
    </ul>
  );
}
