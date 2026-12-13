import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { feedbackMaxLength } from '@solo/api-contract/feedback';
import type { FeedbackAuthor, FeedbackHistory, FeedbackMessage } from '@solo/api-contract/feedback';
import { RequestError } from '../api/client.ts';
import { Notice } from '../components/Notice.tsx';
import { t } from '../i18n/t.ts';
import { useServices } from '../state.tsx';
import './feedback.css';

const timestamp = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

export function MessageThread({ endpoint, author, onSent }: {
  readonly endpoint: string;
  readonly author: FeedbackAuthor;
  readonly onSent?: () => void;
}) {
  const { remote } = useServices();
  const [messages, setMessages] = useState<readonly FeedbackMessage[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [readingOlder, setReadingOlder] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const retry = useRef<{ body: string; clientId: string } | null>(null);
  const lifetime = useRef<AbortController | null>(null);
  const request = useRef<AbortController | null>(null);
  const initialized = useRef(false);
  const list = useRef<HTMLOListElement>(null);
  const scroll = useRef<'end' | number | null>('end');

  const merge = (incoming: readonly FeedbackMessage[]) => {
    setMessages((previous) => {
      const entries = new Map(previous.map((item) => [item.id, item]));
      if (incoming.every((item) => entries.has(item.id))) return previous;
      for (const item of incoming) entries.set(item.id, item);
      return [...entries.values()].sort((a, b) => a.id.length - b.id.length || a.id.localeCompare(b.id));
    });
  };

  const load = useCallback(async (before?: string) => {
    if (!remote || request.current || lifetime.current?.signal.aborted) return;
    const controller = new AbortController();
    request.current = controller;
    if (before) setReadingOlder(true);
    try {
      const path = before ? `${endpoint}?before=${encodeURIComponent(before)}` : endpoint;
      const response = await remote.client.request<FeedbackHistory>(path, 'GET', undefined, controller.signal);
      if (controller.signal.aborted) return;
      const el = list.current;
      if (el && before) scroll.current = el.scrollTop - el.scrollHeight;
      if (!before && (!initialized.current || (el && el.scrollHeight - el.scrollTop - el.clientHeight < 60))) scroll.current = 'end';
      merge(response.messages);
      if (!initialized.current || before) setCursor(response.before);
      initialized.current = true;
      setReady(true);
      setLoadFailed(false);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error instanceof RequestError && error.status === 401) remote.expired();
      else setLoadFailed(true);
    } finally {
      if (request.current === controller) request.current = null;
      if (before && !controller.signal.aborted) setReadingOlder(false);
    }
  }, [remote, endpoint]);

  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    void load();
    const refresh = () => { if (document.visibilityState === 'visible') void load(); };
    const interval = window.setInterval(refresh, 20_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
      request.current?.abort();
      request.current = null;
      controller.abort();
    };
  }, [load]);

  useLayoutEffect(() => {
    const el = list.current;
    if (!el || scroll.current === null) return;
    el.scrollTop = scroll.current === 'end' ? el.scrollHeight : el.scrollHeight + scroll.current;
    scroll.current = null;
  }, [messages, ready]);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    const signal = lifetime.current?.signal;
    if (!remote || !signal || sending || !body) return;
    retry.current = retry.current?.body === body ? retry.current : { body, clientId: window.crypto.randomUUID() };
    setSending(true);
    setSendError('');
    try {
      const message = await remote.client.request<FeedbackMessage>(endpoint, 'POST', retry.current, signal);
      if (signal.aborted) return;
      scroll.current = 'end';
      merge([message]);
      retry.current = null;
      setDraft('');
      onSent?.();
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof RequestError && error.status === 401) remote.expired();
      else setSendError(t(error instanceof RequestError && error.status === 429 ? 'feedback.rateLimit' : 'feedback.sendError'));
    } finally {
      if (!signal.aborted) setSending(false);
    }
  };

  return <div className="feedback-thread">
    <div className="feedback-toolbar">
      {cursor ? <button className="btn btn-ghost" type="button" disabled={readingOlder}
        onClick={() => void load(cursor)}>{t('feedback.older')}</button> : null}
      <button className="btn btn-ghost" type="button" onClick={() => void load()}>{t('admin.refresh')}</button>
    </div>
    {loadFailed ? <Notice tone="warn">{t('feedback.loadError')}</Notice> : null}
    {!ready && !loadFailed ? <p className="muted" role="status">{t('common.loading')}</p> : null}
    {ready && messages.length === 0 ? <p className="muted">{t('feedback.empty')}</p> : null}
    {messages.length ? <ol className="feedback-messages" ref={list} aria-label={t('feedback.history')} tabIndex={0}>
      {messages.map((message) => <li className={message.author === author ? 'feedback-own' : undefined} key={message.id}>
        <div className="feedback-meta">
          <b>{t(message.author === author ? 'feedback.you' : message.author === 'admin' ? 'feedback.admin' : 'feedback.learner')}</b>
          <time dateTime={message.createdAt}>{timestamp.format(new Date(message.createdAt))}</time>
        </div>
        <p>{message.body}</p>
      </li>)}
    </ol> : null}
    <form className="feedback-composer" onSubmit={(event) => void send(event)}>
      <label htmlFor="feedback-draft">{t(author === 'admin' ? 'feedback.reply' : 'feedback.yourMessage')}</label>
      <textarea className="text-input" id="feedback-draft" rows={3} maxLength={feedbackMaxLength} value={draft}
        readOnly={sending} onChange={(event) => setDraft(event.target.value)} />
      <div className="feedback-send">
        <span className="muted">{draft.length}/{feedbackMaxLength}</span>
        <button className="btn btn-primary" type="submit" disabled={sending || !draft.trim()}>
          {t(sending ? 'feedback.sending' : 'feedback.send')}
        </button>
      </div>
      {sendError ? <Notice tone="error">{sendError}</Notice> : null}
    </form>
  </div>;
}
