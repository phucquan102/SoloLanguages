import { useEffect, useRef, useState } from 'react';
import type { FeedbackInbox, FeedbackThread } from '@solo/api-contract/feedback';
import { RequestError } from '../api/client.ts';
import { Notice } from '../components/Notice.tsx';
import { MessageThread } from '../feedback/MessageThread.tsx';
import { t } from '../i18n/t.ts';
import { useServices } from '../state.tsx';

export default function AdminFeedback() {
  const { remote } = useServices();
  const [inbox, setInbox] = useState<FeedbackInbox>();
  const [selected, setSelected] = useState<FeedbackThread>();
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (selected) heading.current?.focus(); }, [selected]);
  const reload = () => setRefresh((value) => value + 1);

  useEffect(() => {
    if (!remote) return;
    const controller = new AbortController();
    void remote.client.request<FeedbackInbox>(`/v1/admin/feedback/threads?page=${page}`, 'GET', undefined, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) { setInbox(response); setFailed(false); }
      }).catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof RequestError && error.status === 401) remote.expired();
        else setFailed(true);
      });
    return () => controller.abort();
  }, [remote, page, refresh]);

  const changePage = (newPage: number) => { setInbox(undefined); setPage(newPage); };
  return <div className="admin-inbox">
    <section className="card admin-thread-list" aria-labelledby="feedback-inbox-title">
      <div className="card-head">
        <h2 id="feedback-inbox-title">{t('admin.inbox')}</h2>
        <button type="button" className="btn btn-ghost" onClick={reload}>{t('admin.refresh')}</button>
      </div>
      {failed ? <Notice tone="warn">{t('feedback.loadError')}</Notice> : null}
      {!inbox && !failed ? <p className="muted" role="status">{t('common.loading')}</p> : null}
      {inbox && inbox.threads.length === 0 ? <p className="muted">{t('admin.noFeedback')}</p> : null}
      <ul className="admin-thread-entries">
        {inbox?.threads.map((thread) => <li key={thread.userId}>
          <button className="admin-thread-entry" type="button" aria-pressed={selected?.userId === thread.userId}
            onClick={() => setSelected(thread)}>
            <b>{thread.displayName || t('admin.noName')}</b>
            <small>{thread.email}</small>
            <span>{t(thread.lastAuthor === 'learner' ? 'admin.awaitingReply' : 'admin.replied')}</span>
          </button>
        </li>)}
      </ul>
      {page > 1 || inbox?.hasNext ? <nav className="admin-pagination" aria-label={t('admin.pagination')}>
        <button type="button" className="btn btn-ghost" disabled={page === 1} onClick={() => changePage(page - 1)}>{t('admin.previous')}</button>
        <button type="button" className="btn btn-ghost" disabled={!inbox?.hasNext}
          onClick={() => changePage(page + 1)}>{t('admin.next')}</button>
      </nav> : null}
    </section>
    <section className="card admin-thread-detail" aria-labelledby="feedback-detail-title">
      <h2 id="feedback-detail-title" ref={heading} tabIndex={-1}>{selected?.displayName || (selected ? t('admin.noName') : t('feedback.history'))}</h2>
      {selected ? <>
        <p className="muted">{selected.email}</p>
        <MessageThread key={selected.userId} endpoint={`/v1/admin/feedback/${encodeURIComponent(selected.userId)}/messages`}
          author="admin" onSent={reload} />
      </> : <p className="muted">{t('admin.selectThread')}</p>}
    </section>
  </div>;
}
