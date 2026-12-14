import { useRef, useState } from 'react';
import { typedQuestionFor } from '@solo/core';
import type { GradeOutcome } from '@solo/core';
import { t } from '../i18n/t.ts';
import { useCourse } from '../state.tsx';
import type { ReviewData } from './words.ts';
import { NearMissNote } from '../components/NearMissNote.tsx';
import { Notice } from '../components/Notice.tsx';
import { QuestionView } from '../components/QuestionView.tsx';
import { UI_LOCALE } from '../config.ts';
import { WordDetail } from './ItemView.tsx';
import { SessionProgress } from './SessionProgress.tsx';

export function OnlineReviewRunner({ targetIds, onExit, exitLabel, daily, data }: { readonly targetIds: readonly string[]; readonly onExit: () => void; readonly exitLabel: string; readonly daily?: boolean; readonly data: Pick<ReviewData, 'byId'> }) {
  const { entry, server, sync } = useCourse();
  const [ids] = useState(() => targetIds.filter((id) => data.byId.has(id)));
  const [position, setPosition] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answer, setAnswer] = useState<GradeOutcome>();
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const inFlight = useRef(false);
  const word = data.byId.get(ids[position] ?? '');
  if (!word) return <section className="result" aria-label={t('rv.resultTitle')}><h2>{t('onlineReview.finish')}</h2><p>{t('test.score', { correct, total: ids.length, percent: ids.length ? Math.round(correct / ids.length * 100) : 0 })}</p><p>{t('onlineReview.saved')}</p><button type="button" className="btn btn-primary" onClick={onExit}>{exitLabel}</button></section>;
  const submit = async (input: string | number) => {
    if (inFlight.current || answer || typeof input !== 'string') return;
    inFlight.current = true;
    setSending(true); setFailed(false);
    try {
      const response = await server!.review(word.id, input, daily);
      setAnswer(response.answer);
      if (response.answer.correct) setCorrect((value) => value + 1);
    } catch { setFailed(true); }
    finally { setSending(false); inFlight.current = false; }
  };
  const question = { ...typedQuestionFor(word.text, `online-review:${word.id}`), prompt: { [UI_LOCALE]: word.meaning } };
  return <section aria-label={t('rv.mode.typed')}>
    <p className="progress-line">{t('rv.itemN', { n: position + 1, total: ids.length })}</p>
    <SessionProgress done={position + Number(Boolean(answer))} total={ids.length} label={t('nav.review')} />
    <QuestionView key={word.id} question={question} lang={entry.bcp47} listening={false} seed="online-review" locked={sending || Boolean(answer) || Boolean(sync?.error)} submitLabel={t(sending ? 'sync.saving' : 'rv.check')} onSubmit={(input) => void submit(input)}>
      {failed ? <Notice tone="warn">{t('sync.uncertain')}</Notice> : null}
      {answer ? <div className={`feedback ${answer.correct ? 'feedback-correct' : 'feedback-wrong'}`} role={answer.correct ? 'status' : 'alert'}><strong>{t(answer.correct ? 'rv.correct' : 'rv.wrong')}</strong><NearMissNote feedback={answer.feedback} /><WordDetail word={word} lang={entry.bcp47} /><p className="muted">{t('onlineReview.saved')}</p><button type="button" className="btn btn-primary" onClick={() => { setAnswer(undefined); setPosition((index) => index + 1); }}>{t(position + 1 === ids.length ? 'rv.seeResult' : 'rv.next')}</button></div> : null}
    </QuestionView>
    <p><button type="button" className="btn btn-link" disabled={sending} onClick={onExit}>{exitLabel}</button></p>
  </section>;
}
