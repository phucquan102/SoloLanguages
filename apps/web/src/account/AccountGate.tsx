import { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
  connected: 'account.googleConnected',
} as const;

function googleResult(): string {
  const result = new URLSearchParams(window.location.search).get('googleAuth');
  return result && Object.hasOwn(googleMessages, result) ? t(googleMessages[result as keyof typeof googleMessages]) : '';
}

const returnTo = () => window.location.pathname + window.location.search + window.location.hash;
const selectedLocal = () => { try { return sessionStorage.getItem('solo:data-mode') === 'local'; } catch { return false; } };
function rememberLocal(value: boolean) { try { if (value) sessionStorage.setItem('solo:data-mode', 'local'); else sessionStorage.removeItem('solo:data-mode'); } catch { /* selection remains in memory */ } }

export function requestMessage(error: unknown): string {
  if (!(error instanceof RequestError)) return t('account.error');
  if (error.status === 401) return t('account.invalidCredentials');
  if (error.status === 429) return t('account.rateLimited');
  if (error.code === 'account_suspended') return t('account.suspended');
  if (error.code === 'account_unavailable') return t('account.emailUnavailable');
  if (error.code === 'invalid_name') return t('account.invalidName');
  if (error.status === 422) return t('account.invalidInput');
  if (error.status === 0 || error.status >= 500) return t('account.unavailable');
  return t('account.error');
}

export function AccountGate({ children, client: supplied }: { children: (services: Services) => ReactNode; client?: ApiClient }) {
  const [client] = useState(() => supplied ?? new ApiClient(import.meta.env.VITE_API_URL || '/api'));
  const adminLogin = parseRoute(usePath()).name === 'admin';
  const [view, setView] = useState<'loading' | 'auth' | 'local' | 'server'>(() => selectedLocal() ? 'local' : 'loading');
  const [session, setSession] = useState<AuthResponse>();
  const [error, setError] = useState('');
  const [googleMessage] = useState(googleResult);
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('googleAuth')) {
      url.searchParams.delete('googleAuth');
      window.history.replaceState(window.history.state, '', url);
    }
    const controller = new AbortController();
    void client.providers(controller.signal).then(providers => {
      if (!controller.signal.aborted) setGoogleAvailable(providers.google === true);
    }).catch(() => { /* Password login remains available when feature detection fails. */ });
    return () => controller.abort();
  }, [client]);
  useEffect(() => {
    if (view !== 'loading') return;
    const controller = new AbortController();
    void client.me(controller.signal).then((response) => { if (!controller.signal.aborted) { setSession(response); setView('server'); setError(''); } })
      .catch((error: unknown) => { if (!controller.signal.aborted) { setView('auth'); if (!(error instanceof RequestError && error.status === 401)) setError(requestMessage(error)); } });
    return () => controller.abort();
  }, [client, view, attempt]);
  const localServices = useMemo(() => defaultServices(), []);
  const serverServices = useMemo<Services | undefined>(() => session ? {
    store: createProgressStore(createMemoryStorage()), now: () => new Date(),
    remote: { client, initial: session, expired: () => { setSession(undefined); setView('auth'); setError(t('account.expired')); } },
  } : undefined, [session, client]);
  const openLogin = () => { rememberLocal(false); setError(''); setView('loading'); setAttempt((n) => n + 1); };
  const logout = async () => {
    setBusy(true);
    try { await client.logout(); setSession(undefined); setView('auth'); setError(''); }
    finally { setBusy(false); }
  };
  if (view === 'loading') return <main className="account-loading"><LoadingSkeleton label={t('account.loading')} /></main>;
  if (view === 'local') return <AccountContext.Provider value={{ mode: 'local', busy, openLogin }}>{children(localServices)}</AccountContext.Provider>;
  if (view === 'server' && serverServices && session) return <AccountContext.Provider value={{
    mode: 'server', email: session.user.email, busy, logout,
    ...(session.user.isAdmin ? { isAdmin: true } : {}),
    ...(session.user.googleLinked ? { googleLinked: true } : googleAvailable ? { googleLink: () => client.googleUrl('link', returnTo()) } : {}),
    ...(googleMessage ? { googleMessage } : {}),
  }}>{children(serverServices)}</AccountContext.Provider>;
  return <AuthForm key={adminLogin ? 'admin' : 'learner'} adminLogin={adminLogin} error={error || googleMessage} client={client}
    {...(googleAvailable ? { googleUrl: client.googleUrl('login', adminLogin ? paths.admin() : returnTo()) } : {})}
    onLocal={() => { rememberLocal(true); setView('local'); }} onSignedIn={(response) => { rememberLocal(false); setSession(response); setView('server'); setError(''); }} />;
}

function AuthForm({ adminLogin, error: initialError, client, googleUrl, onLocal, onSignedIn }: {
  adminLogin: boolean; error: string; client: ApiClient; googleUrl?: string; onLocal: () => void; onSignedIn: (response: AuthResponse) => void;
}) {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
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
      <div className="account-intro"><div className="logo" aria-hidden="true">S</div><p className="eyebrow">SoloLanguages</p><h1>{t('account.title')}</h1><p>{t('account.body')}</p></div>
      <section className="card account-card" aria-labelledby="account-title">
        <h2 id="account-title">{t(adminLogin ? 'account.adminLogin' : register ? 'account.register' : 'account.login')}</h2>
        <p className="muted">{t(adminLogin ? 'account.adminNote' : 'account.cloudNote')}</p>
        <form onSubmit={(event) => void submit(event)}>
          <fieldset disabled={busy}>
            {register ? <><label htmlFor="account-name">{t('settings.name')}</label><input id="account-name" autoComplete="nickname" required value={name} onChange={(e) => setName(e.target.value)} /></> : null}
            <label htmlFor="account-email">{t('account.email')}</label><input id="account-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="account-password">{t('account.password')}</label><input id="account-password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={12} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="password-note" />
            <p id="password-note" className="muted">{t('account.passwordNote')}</p>
            {error ? <p className="auth-error" role="alert">{error}</p> : null}
            <button type="submit" className="btn btn-primary full">{t(busy ? 'account.submitting' : register ? 'account.register' : 'account.login')}</button>
          </fieldset>
        </form>
        {googleUrl ? <div className="google-login">
          <a className="btn btn-ghost full" href={googleUrl} onClick={() => rememberLocal(false)}>{t('account.googleLogin')}</a>
        </div> : null}
        {adminLogin ? <Link className="btn btn-link" to={paths.home()}>{t('account.backToLearnerLogin')}</Link> : <>
          <button className="btn btn-link" type="button" disabled={busy} onClick={() => { setRegister(!register); setPassword(''); setError(''); }}>{t(register ? 'account.haveAccount' : 'account.newAccount')}</button>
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
