import type { AdminOverview } from '@solo/api-contract/admin';
import { useEffect, useState } from 'react';
import { useAccount } from '../account/AccountGate.tsx';
import { RequestError } from '../api/client.ts';
import { Notice } from '../components/Notice.tsx';
import { PlainShell } from '../components/PlainShell.tsx';
import { t } from '../i18n/t.ts';
import { paths } from '../router.tsx';
import { useServices } from '../state.tsx';
import './admin.css';

type OverviewState =
  | { readonly status: 'loading' | 'denied' | 'error' }
  | { readonly status: 'ready'; readonly overview: AdminOverview };

const counts = new Intl.NumberFormat('vi-VN');
const dates = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' });

function StudyDate({ on }: { readonly on: string | null }) {
  if (!on) return <span className="muted">{t('admin.noStudy')}</span>;
  return <time dateTime={on}>{on.split('-').reverse().join('/')}</time>;
}

function Overview({ overview, setPage }: {
  readonly overview: AdminOverview;
  readonly setPage: (page: number) => void;
}) {
  const { accounts, activeLearners, learnersWithProgress, page, pageSize, users } = overview;
  const pages = Math.max(1, Math.ceil(accounts / pageSize));
  const first = (page - 1) * pageSize + 1;
  return <>
    <dl className="admin-metrics">
      <div className="card">
        <dt>{t('admin.accounts')}</dt><dd>{counts.format(accounts)}</dd>
      </div>
      <div className="card">
        <dt>{t('admin.progressAccounts')}</dt><dd>{counts.format(learnersWithProgress)}</dd>
      </div>
      <div className="card">
        <dt>{t('admin.activeLearners')}</dt><dd>{counts.format(activeLearners)}</dd>
      </div>
    </dl>
    <section className="card admin-users" aria-labelledby="admin-users-title">
      <div className="card-head">
        <h2 id="admin-users-title">{t('admin.users')}</h2>
        <p className="muted admin-user-range">
          {users.length > 0 ? t('admin.userRange', {
            first: counts.format(first), last: counts.format(first + users.length - 1), total: counts.format(accounts),
          }) : null}
        </p>
      </div>
      {users.length === 0 ? <p className="muted admin-empty">{t('admin.empty')}</p> : (
        <div className="admin-table-wrap" role="region" tabIndex={0} aria-labelledby="admin-users-title">
          <table className="admin-table" aria-labelledby="admin-users-title">
            <thead><tr>
              <th scope="col">{t('admin.account')}</th>
              <th scope="col">{t('admin.createdAt')}</th>
              <th scope="col">{t('admin.studyDate')}</th>
              <th scope="col">{t('admin.progressCourses')}</th>
            </tr></thead>
            <tbody>{users.map((user) => <tr key={user.id}>
              <th scope="row">
                <span>{user.displayName || t('admin.noName')}</span>
                <small>{user.email}</small>
              </th>
              <td><time dateTime={user.createdAt}>{dates.format(new Date(user.createdAt))}</time></td>
              <td><StudyDate on={user.lastStudyOn} /></td>
              <td>{counts.format(user.coursesWithProgress)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
      {pages > 1 ? <nav className="admin-pagination" aria-label={t('admin.pagination')}>
        <span className="muted">{t('admin.page', { page, pages })}</span>
        <div>
          <button className="btn btn-ghost" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t('admin.previous')}</button>
          <button className="btn btn-ghost" type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>{t('admin.next')}</button>
        </div>
      </nav> : null}
    </section>
  </>;
}

export default function AdminPage() {
  const { remote } = useServices();
  const { openLogin } = useAccount();
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<OverviewState>({ status: 'loading' });

  useEffect(() => {
    if (!remote) return;
    const controller = new AbortController();
    void remote.client.request<AdminOverview>(`/v1/admin/overview?page=${page}`, 'GET', undefined, controller.signal)
      .then((overview) => {
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(overview.accounts / overview.pageSize));
        if (page > lastPage) setPage(lastPage);
        else setState({ status: 'ready', overview });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof RequestError && error.status === 401) remote.expired();
        else setState({ status: error instanceof RequestError && error.status === 403 ? 'denied' : 'error' });
      });
    return () => controller.abort();
  }, [remote, page, retry]);

  const changePage = (nextPage: number) => {
    setState({ status: 'loading' });
    setPage(nextPage);
  };
  const refresh = () => {
    setState({ status: 'loading' });
    setRetry((previous) => previous + 1);
  };

  return <PlainShell backTo={paths.home()}>
    <div className="admin-page">
      <header className="heading">
        <div><h1>{t('admin.title')}</h1><p className="sub">{t('admin.subtitle')}</p></div>
        {state.status === 'ready' && remote ? <button type="button" className="btn btn-ghost" onClick={refresh}>{t('admin.refresh')}</button> : null}
      </header>
      {!remote ? <>
        <Notice tone="warn">{t('admin.signIn')}</Notice>
        {openLogin ? <button type="button" className="btn btn-primary admin-retry" onClick={openLogin}>{t('account.login')}</button> : null}
      </> : state.status === 'loading' ? <p className="muted" role="status">{t('common.loading')}</p>
        : state.status === 'denied' ? <Notice tone="warn">
          <div>{t('admin.denied')}</div>
          <div>{t('admin.accountId')} <code>{remote.initial.user.id}</code></div>
        </Notice>
        : state.status === 'error' ? <>
          <Notice tone="error">{t('admin.unavailable')}</Notice>
          <button className="btn btn-ghost admin-retry" type="button" onClick={refresh}>{t('admin.retry')}</button>
        </> : state.status === 'ready' && <Overview overview={state.overview} setPage={changePage} />}
    </div>
  </PlainShell>;
}
