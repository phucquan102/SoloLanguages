import type { AdminAccountStatus, AdminOverview, AdminUserRow } from '@solo/api-contract/admin';
import { Select } from '../components/Select.tsx';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useAccount } from '../account/AccountGate.tsx';
import { RequestError } from '../api/client.ts';
import { Notice } from '../components/Notice.tsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.tsx';
import { PlainShell } from '../components/PlainShell.tsx';
import { t } from '../i18n/t.ts';
import { paths } from '../router.tsx';
import { useServices } from '../state.tsx';
import './admin.css';

const AdminFeedback = lazy(() => import('./AdminFeedback.tsx'));
type StatusFilter = '' | 'active' | 'suspended';

type OverviewState =
  | { readonly status: 'loading' | 'denied' | 'error' }
  | { readonly status: 'ready'; readonly overview: AdminOverview };

const counts = new Intl.NumberFormat('vi-VN');
const dates = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' });

function StudyDate({ on }: { readonly on: string | null }) {
  if (!on) return <span className="muted">{t('admin.noStudy')}</span>;
  return <time dateTime={on}>{on.split('-').reverse().join('/')}</time>;
}

function Overview({ overview, setPage, setTarget }: {
  readonly overview: AdminOverview;
  readonly setPage: (page: number) => void;
  readonly setTarget: (user: AdminUserRow) => void;
}) {
  const { accounts, matchingAccounts, activeLearners, learnersWithProgress, page, pageSize, users } = overview;
  const pages = Math.max(1, Math.ceil(matchingAccounts / pageSize));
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
            first: counts.format(first), last: counts.format(first + users.length - 1), total: counts.format(matchingAccounts),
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
              <th scope="col">{t('admin.status')}</th>
              <th scope="col">{t('admin.actions')}</th>
            </tr></thead>
            <tbody>{users.map((user) => <tr key={user.id}>
              <th scope="row">
                <span>{user.displayName || t('admin.noName')}</span>
                <small>{user.email}</small>
              </th>
              <td data-label={t('admin.createdAt')}><time dateTime={user.createdAt}>{dates.format(new Date(user.createdAt))}</time></td>
              <td data-label={t('admin.studyDate')}><StudyDate on={user.lastStudyOn} /></td>
              <td data-label={t('admin.progressCourses')}>{counts.format(user.coursesWithProgress)}</td>
              <td data-label={t('admin.status')}>{t(user.suspendedAt ? 'admin.suspended' : 'admin.active')}</td>
              <td>{user.protected ? <span className="muted">{t('admin.protected')}</span> :
                <button className={`btn ${user.suspendedAt ? 'btn-ghost' : 'btn-danger-ghost'}`} type="button" onClick={() => setTarget(user)}>
                  {t(user.suspendedAt ? 'admin.restore' : 'admin.suspend')}
                </button>}</td>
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

function AdminUsers() {
  const { remote } = useServices();
  const [draftQuery, setDraftQuery] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('');
  const [target, setTarget] = useState<AdminUserRow>();
  const [saving, setSaving] = useState(false);
  const [mutationError, setMutationError] = useState(false);
  const [notice, setNotice] = useState('');
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (target) cancel.current?.focus(); }, [target]);
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<OverviewState>({ status: 'loading' });

  useEffect(() => {
    if (!remote) return;
    const controller = new AbortController();
    const search = new URLSearchParams({ page: String(page) });
    if (query) search.set('q', query);
    if (status) search.set('status', status);
    void remote.client.request<AdminOverview>(`/v1/admin/overview?${search}`, 'GET', undefined, controller.signal)
      .then((overview) => {
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(overview.matchingAccounts / overview.pageSize));
        if (page > lastPage) setPage(lastPage);
        else setState({ status: 'ready', overview });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof RequestError && error.status === 401) remote.expired();
        else setState({ status: error instanceof RequestError && error.status === 403 ? 'denied' : 'error' });
      });
    return () => controller.abort();
  }, [remote, page, retry, query, status]);

  const changePage = (nextPage: number) => {
    setState({ status: 'loading' });
    setPage(nextPage);
  };
  const refresh = () => {
    setState({ status: 'loading' });
    setRetry((previous) => previous + 1);
  };

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setQuery(draftQuery.trim());
    refresh();
  };
  const updateStatus = async () => {
    if (!remote || !target || saving) return;
    setSaving(true);
    setMutationError(false);
    try {
      const response = await remote.client.request<AdminAccountStatus>(
        `/v1/admin/users/${encodeURIComponent(target.id)}/status`, 'PATCH', { suspended: !target.suspendedAt },
      );
      setTarget(undefined);
      setNotice(t(response.suspendedAt ? 'admin.suspendDone' : 'admin.restoreDone', { email: target.email }));
      refresh();
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) remote.expired();
      else setMutationError(true);
    } finally {
      setSaving(false);
    }
  };
  return <>
    <form className="card admin-filters" onSubmit={search}>
      <label>{t('admin.search')}<input type="search" className="text-input" value={draftQuery} maxLength={120}
        placeholder={t('admin.searchHint')} onChange={(event) => setDraftQuery(event.target.value)} /></label>
      <Select label={t('admin.status')} value={status}
        items={[{ value: '', label: t('admin.allStatuses') }, { value: 'active', label: t('admin.active') },
          { value: 'suspended', label: t('admin.suspended') }]}
        onChange={(value) => { setPage(1); setStatus(value as StatusFilter); refresh(); }} />
      <button type="submit" className="btn btn-primary">{t('admin.search')}</button>
      <button type="button" className="btn btn-ghost" onClick={refresh}>{t('admin.refresh')}</button>
    </form>
    {notice ? <Notice>{notice}</Notice> : null}
    {target ? <section className="card admin-confirm" role="alertdialog" aria-labelledby="admin-confirm-title" aria-describedby="admin-confirm-body">
      <h2 id="admin-confirm-title">{t(target.suspendedAt ? 'admin.confirmRestore' : 'admin.confirmSuspend', { email: target.email })}</h2>
      <p id="admin-confirm-body">{t(target.suspendedAt ? 'admin.restoreBody' : 'admin.suspendBody')}</p>
      {mutationError ? <Notice tone="error">{t('admin.mutationError')}</Notice> : null}
      <div className="feedback-toolbar">
        <button type="button" ref={cancel} className="btn btn-ghost" disabled={saving} onClick={() => setTarget(undefined)}>{t('admin.cancel')}</button>
        <button type="button" className={`btn ${target.suspendedAt ? 'btn-primary' : 'btn-danger'}`} disabled={saving}
          onClick={() => void updateStatus()}>{t(target.suspendedAt ? 'admin.restore' : 'admin.suspend')}</button>
      </div>
    </section> : null}
    {state.status === 'loading' ? <LoadingSkeleton kind="overview" />
      : state.status === 'denied' ? <Notice tone="warn">{t('admin.denied')}</Notice>
      : state.status === 'error' ? <Notice tone="error">{t('admin.unavailable')}</Notice>
      : state.status === 'ready' && <Overview overview={state.overview} setPage={changePage}
        setTarget={(user) => { setNotice(''); setMutationError(false); setTarget(user); }} />}
  </>;
}

export default function AdminPage() {
  const { remote } = useServices();
  const { openLogin } = useAccount();
  const [view, setView] = useState<'users' | 'feedback'>('users');
  return <PlainShell backTo={paths.home()}>
    <div className="admin-page">
      <header className="heading"><div><h1>{t('admin.title')}</h1><p className="sub">{t('admin.subtitle')}</p></div></header>
      {!remote ? <>
        <Notice tone="warn">{t('admin.signIn')}</Notice>
        {openLogin ? <button className="btn btn-primary admin-retry" type="button" onClick={openLogin}>{t('account.login')}</button> : null}
      </> : !remote.initial.user.isAdmin ? <Notice tone="warn">
        <div>{t('admin.denied')}</div>
        <div>{t('admin.accountId')} <code>{remote.initial.user.id}</code></div>
      </Notice> : <>
        <nav className="admin-switch" aria-label={t('admin.title')}>
          <button className={`btn ${view === 'users' ? 'btn-primary' : 'btn-ghost'}`} type="button"
            aria-pressed={view === 'users'} onClick={() => setView('users')}>{t('admin.users')}</button>
          <button className={`btn ${view === 'feedback' ? 'btn-primary' : 'btn-ghost'}`} type="button"
            aria-pressed={view === 'feedback'} onClick={() => setView('feedback')}>{t('nav.feedback')}</button>
        </nav>
        {view === 'users' ? <AdminUsers /> : <Suspense fallback={<p className="muted" role="status">{t('common.loading')}</p>}><AdminFeedback /></Suspense>}
      </>}
    </div>
  </PlainShell>;
}
