import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { AuthResponse } from '@solo/api-contract';
import { checkDisplayName, createMemoryStorage, createProgressStore } from '@solo/core';
import { ApiClient, RequestError } from '../api/client.ts';
import { t } from '../i18n/t.ts';
import { Link, parseRoute, paths, usePath } from '../router.tsx';
import { defaultServices } from '../state.tsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.tsx';
import type { Services } from '../state.tsx';

interface AccountApi {
  mode: 'local' | 'server'; email?: string; busy: boolean;
  openLogin?: () => void;
  isAdmin?: true;
  googleLinked?: true; googleLink?: () => string; googleMessage?: string;
  logout?: () => Promise<void>;
}
const AccountContext = createContext<AccountApi>({ mode: 'local', busy: false });
export const useAccount = () => useContext(AccountContext);
const googleMessages = {
  cancelled: 'account.googleCancelled',
  retry: 'account.googleRetry',
  suspended: 'account.suspended',
  link_required: 'account.googleLinkRequired',
  sign_in: 'account.googleSignInRequired',
  email_mismatch: 'account.googleEmailMismatch',
  already_used: 'account.googleInUse',
  account_changed: 'account.changed',
  connected: 'account.googleConnected',
} as const;

function googleResult(): string {
  const result = new URLSearchParams(window.location.search).get('googleAuth');
  return result && Object.hasOwn(googleMessages, result) ? t(googleMessages[result as keyof typeof googleMessages]) : '';
}

const withoutAuthIntent = () => {
  const url = new URL(window.location.href);
  url.searchParams.delete('auth');
  return url;
};
const returnTo = () => {
  const url = withoutAuthIntent();
  return url.pathname + url.search + url.hash;
};
function clearAuthIntent() {
  if (new URLSearchParams(window.location.search).has('auth')) {
    window.history.replaceState(window.history.state, '', withoutAuthIntent());
  }
}
const selectedLocal = () => { try { return sessionStorage.getItem('solo:data-mode') === 'local'; } catch { return false; } };
function rememberLocal(value: boolean) { try { if (value) sessionStorage.setItem('solo:data-mode', 'local'); else sessionStorage.removeItem('solo:data-mode'); } catch { /* selection remains in memory */ } }

export const accountChangeKey = 'solo:account-change';
function notifyAccountChange() {
  try { localStorage.setItem(accountChangeKey, window.crypto.randomUUID()); }
  catch { /* The API account check also protects tabs where storage events are unavailable. */ }
}

interface ActiveAccount {
  readonly session: AuthResponse;
  readonly client: ApiClient;
  readonly lifetime: AbortController;
}

export function requestMessage(error: unknown): string {
  if (!(error instanceof RequestError)) return t('account.error');
  if (error.status === 401) return t('account.invalidCredentials');
  if (error.status === 429) return t('account.rateLimited');
  if (error.code === 'account_suspended') return t('account.suspended');
  if (error.code === 'account_unavailable') return t('account.emailUnavailable');
  if (error.code === 'invalid_name') return t('account.invalidName');
  if (error.code === 'invalid_goal') return t('goal.unavailable');
  if (error.status === 422) return t('account.invalidInput');
  if (error.status === 0 || error.status >= 500) return t('account.unavailable');
  return t('account.error');
}

export function AccountGate({ children, client: supplied }: { children: (services: Services) => ReactNode; client?: ApiClient }) {
  const [client] = useState(() => supplied ?? new ApiClient(import.meta.env.VITE_API_URL || '/api'));
  const adminLogin = parseRoute(usePath()).name === 'admin';
  const [authEntry] = useState(() => new URLSearchParams(window.location.search).get('auth'));
  const explicitAuth = authEntry === 'login' || authEntry === 'register';
  const [registerFirst, setRegisterFirst] = useState(authEntry === 'register');
  const [view, setView] = useState<'loading' | 'auth' | 'local' | 'server' | 'changed'>(() => !explicitAuth && selectedLocal() ? 'local' : 'loading');
  const [active, setActive] = useState<ActiveAccount>();
  const current = useRef<ActiveAccount | undefined>(undefined);
  const bootstrap = useRef<AbortController | undefined>(undefined);
  const [error, setError] = useState('');
  const [googleMessage] = useState(googleResult);
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const endAccount = useCallback((account: ActiveAccount, reason: 'changed' | 'expired' | 'logout') => {
    if (current.current !== account) return;
    current.current = undefined;
    account.lifetime.abort();
    setActive(undefined);
    setBusy(false);
    setView(reason === 'changed' ? 'changed' : 'auth');
    setError(reason === 'expired' ? t('account.expired') : '');
  }, []);

  const activate = useCallback((session: AuthResponse) => {
    const lifetime = new AbortController();
    const account: ActiveAccount = {
      session, lifetime,
      client: client.forAccount(session.user.id, lifetime.signal, (reason) => endAccount(account, reason)),
    };
    current.current?.lifetime.abort();
    current.current = account;
    setActive(account);
    setView('server');
    clearAuthIntent();
    setRegisterFirst(false);
    setError('');
  }, [client, endAccount]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const result = url.searchParams.get('googleAuth');
    if (explicitAuth) rememberLocal(false);
    if (result !== null) {
      url.searchParams.delete('googleAuth');
      window.history.replaceState(window.history.state, '', url);
    }
    if (result === 'signed_in') notifyAccountChange();
    const controller = new AbortController();
    void client.providers(controller.signal).then(providers => {
      if (!controller.signal.aborted) setGoogleAvailable(providers.google === true);
    }).catch(() => { /* Password login remains available when feature detection fails. */ });
    return () => controller.abort();
  }, [client, explicitAuth]);

  useEffect(() => {
    if (view !== 'loading') return;
    const controller = new AbortController();
    bootstrap.current = controller;
    void client.me(controller.signal).then((response) => {
      if (!controller.signal.aborted) activate(response);
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setView('auth');
      if (!(error instanceof RequestError && error.status === 401)) setError(requestMessage(error));
    });
    return () => {
      controller.abort();
      if (bootstrap.current === controller) bootstrap.current = undefined;
    };
  }, [activate, client, view, attempt]);

  useEffect(() => {
    const sessionChanged = (event: StorageEvent) => {
      if (event.key !== accountChangeKey) return;
      const account = current.current;
      if (account) endAccount(account, 'changed');
      else if (view === 'loading') {
        bootstrap.current?.abort();
        setAttempt((n) => n + 1);
      }
    };
    window.addEventListener('storage', sessionChanged);
    return () => window.removeEventListener('storage', sessionChanged);
  }, [endAccount, view]);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    let pending = false;
    const verify = () => {
      if (document.visibilityState === 'hidden' || pending || active.lifetime.signal.aborted) return;
      pending = true;
      // A bound bootstrap request detects changed cookies even when storage notifications are unavailable.
      void active.client.me(controller.signal).catch(() => {
        // The client invalidates stale sessions. A temporary network failure leaves normal recovery available.
      }).finally(() => { pending = false; });
    };
    const restored = (event: PageTransitionEvent) => { if (event.persisted) verify(); };
    document.addEventListener('visibilitychange', verify);
    window.addEventListener('focus', verify);
    window.addEventListener('pageshow', restored);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', verify);
      window.removeEventListener('focus', verify);
      window.removeEventListener('pageshow', restored);
    };
  }, [active]);

  const localServices = useMemo(() => defaultServices(), []);
  const serverServices = useMemo<Services | undefined>(() => active ? {
    store: createProgressStore(createMemoryStorage()), now: () => new Date(),
    remote: { client: active.client, initial: active.session, expired: () => endAccount(active, 'expired') },
  } : undefined, [active, endAccount]);
  const openLogin = () => { rememberLocal(false); setError(''); setView('loading'); setAttempt((n) => n + 1); };
  const logout = async () => {
    if (!active) return;
    setBusy(true);
    try {
      await active.client.logout();
      notifyAccountChange();
      endAccount(active, 'logout');
    } catch (error) {
      if (!active.lifetime.signal.aborted) throw error;
    } finally {
      if (current.current === active) setBusy(false);
    }
  };
  if (view === 'loading') return <main className="account-loading"><LoadingSkeleton label={t('account.loading')} /></main>;
  if (view === 'changed') return <main className="account-page">
    <section className="card account-card" aria-labelledby="account-changed-title">
      <h1 id="account-changed-title">{t('account.changed')}</h1>
      <p>{t('account.changedBody')}</p>
      <button className="btn btn-primary full" type="button" onClick={openLogin}>{t('account.checkCurrent')}</button>
    </section>
  </main>;
  if (view === 'local') return <AccountContext.Provider value={{ mode: 'local', busy, openLogin }}>{children(localServices)}</AccountContext.Provider>;
  if (view === 'server' && serverServices && active) return <AccountContext.Provider value={{
    mode: 'server', email: active.session.user.email, busy, logout,
    ...(active.session.user.isAdmin ? { isAdmin: true } : {}),
    ...(active.session.user.googleLinked ? { googleLinked: true } : googleAvailable ? { googleLink: () => active.client.googleUrl('link', returnTo()) } : {}),
    ...(googleMessage ? { googleMessage } : {}),
  }}>{children(serverServices)}</AccountContext.Provider>;
  return <AuthForm key={adminLogin ? 'admin' : 'learner'} adminLogin={adminLogin} registerFirst={registerFirst && !adminLogin} error={error || googleMessage} client={client}
    {...(googleAvailable ? { googleUrl: client.googleUrl('login', adminLogin ? paths.admin() : returnTo()) } : {})}
    onLocal={() => { rememberLocal(true); clearAuthIntent(); setView('local'); }} onSignedIn={(response) => {
      rememberLocal(false);
      activate(response);
      notifyAccountChange();
    }} />;
}

function AuthForm({ adminLogin, registerFirst, error: initialError, client, googleUrl, onLocal, onSignedIn }: {
  adminLogin: boolean; registerFirst: boolean; error: string; client: ApiClient; googleUrl?: string; onLocal: () => void; onSignedIn: (response: AuthResponse) => void;
}) {
  const [register, setRegister] = useState(registerFirst);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const toggleForm = () => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('auth')) {
      url.searchParams.set('auth', register ? 'login' : 'register');
      window.history.replaceState(window.history.state, '', url);
    }
    setRegister(!register);
    setPassword('');
    setVisiblePassword(false);
    setError('');
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (register && checkDisplayName(name) !== 'ok') { setError(t('account.invalidName')); return; }
    setBusy(true); setError('');
    try { onSignedIn(await (register ? client.register(email.trim(), password, name) : client.login(email.trim(), password))); }
    catch (error) { setError(requestMessage(error)); }
    finally { setBusy(false); }
  };
  return (
    <main className="account-page">
      <header className="account-intro">
        <a className="brand" href="/"><span className="logo" aria-hidden="true">S</span>{t('app.name')}</a>
        <p className="account-pitch">{t('account.title')}</p>
        <p className="account-pitch-body">{t('account.body')}</p>
      </header>
      <section className="card account-card" aria-labelledby="account-title">
        <h1 id="account-title">{t(adminLogin ? 'account.adminLogin' : register ? 'account.register' : 'account.login')}</h1>
        <p className="muted">{t(adminLogin ? 'account.adminNote' : 'account.cloudNote')}</p>
        <form onSubmit={(event) => void submit(event)}>
          <fieldset disabled={busy}>
            {register ? <><label htmlFor="account-name">{t('settings.name')}</label><input id="account-name" autoComplete="nickname" required value={name} onChange={(e) => setName(e.target.value)} /></> : null}
            <label htmlFor="account-email">{t('account.email')}</label><input id="account-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="account-password">{t('account.password')}</label>
            <div className="account-password">
              <input id="account-password" type={visiblePassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} required minLength={12} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby={register ? 'password-note' : undefined} />
              <button type="button" aria-controls="account-password" aria-label={t(visiblePassword ? 'account.hidePassword' : 'account.showPassword')} onClick={() => setVisiblePassword(!visiblePassword)}>{t(visiblePassword ? 'account.hide' : 'account.show')}</button>
            </div>
            {register ? <p id="password-note" className="muted">{t('account.passwordNote')}</p> : null}
            {error ? <p className="auth-error" role="alert">{error}</p> : null}
            <button type="submit" className="btn btn-primary full">{t(busy ? 'account.submitting' : register ? 'account.register' : 'account.login')}</button>
          </fieldset>
        </form>
        {googleUrl ? <div className="google-login">
          <a className="btn btn-ghost full" href={googleUrl} onClick={() => rememberLocal(false)}>{t('account.googleLogin')}</a>
        </div> : null}
        {adminLogin ? <Link className="btn btn-link" to={paths.home()}>{t('account.backToLearnerLogin')}</Link> : <>
          <button className="btn btn-link" type="button" disabled={busy} onClick={toggleForm}>{t(register ? 'account.haveAccount' : 'account.newAccount')}</button>
          <div className="account-local">
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={onLocal}>{t('account.local')}</button>
            <p className="muted">{t('account.localNote')}</p>
            <Link className="btn btn-link" to={paths.admin()}>{t('account.adminLogin')}</Link>
          </div>
        </>}
      </section>
    </main>
  );
}
