import { useAccount } from '../account/AccountGate.tsx';
import { Notice } from '../components/Notice.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { MessageThread } from '../feedback/MessageThread.tsx';
import { t } from '../i18n/t.ts';
import { useServices } from '../state.tsx';

export default function FeedbackPage() {
  const { remote } = useServices();
  const { openLogin } = useAccount();
  return <>
    <PageHeading title={t('nav.feedback')} subtitle={t('feedback.subtitle')} />
    <section className="card" aria-label={t('feedback.history')}>
      {remote ? <MessageThread key={remote.initial.user.id} endpoint="/v1/feedback/messages" author="learner" /> : <>
        <Notice tone="warn">{t('feedback.signIn')}</Notice>
        {openLogin ? <button className="btn btn-primary" type="button" onClick={openLogin}>{t('account.login')}</button> : null}
      </>}
    </section>
  </>;
}
