import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { LectureEngine } from '../speech/lecture-engine.ts';
import type { LectureSegment } from '../speech/lecture-engine.ts';
import { t } from '../i18n/t.ts';

const RATES = [0.75, 1, 1.25] as const;
const rateLabel = (rate: number): string => `${rate}×`;

/** Teacher walkthrough: audio per segment (file, then browser voice), transcript always readable. */
export function LecturePlayer({ title, segments }: { readonly title: string; readonly segments: readonly LectureSegment[] }) {
  const engine = useMemo(() => new LectureEngine(segments), [segments]);
  useEffect(() => () => engine.dispose(), [engine]);
  const state = useSyncExternalStore(engine.subscribe, engine.getState);
  const listRef = useRef<HTMLOListElement>(null);
  const playing = state.status === 'playing';

  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[state.index];
    if (!playing || !list || !item) return;
    const frame = list.getBoundingClientRect();
    const segment = item.getBoundingClientRect();
    if (segment.top < frame.top || segment.bottom > frame.bottom) {
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      list.scrollTo?.({ top: list.scrollTop + segment.top - frame.top, behavior: reduceMotion ? 'instant' : 'smooth' });
    }
  }, [state.index, playing]);

  const percent = Math.round(state.progress * 100);
  return (
    <section className="block block-lecture" aria-label={title}>
      <h3>{title}</h3>
      <div className="lecture-controls">
        <button type="button" className="btn btn-primary" onClick={() => (playing ? engine.pause() : engine.play())}>
          {playing ? t('lecture.pause') : t('lecture.play')}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => engine.restart()}>{t('lecture.restart')}</button>
        <span className="lecture-speed" role="group" aria-label={t('lecture.speed')}>
          {RATES.map((rate) => (
            <button key={rate} type="button" className={rate === state.rate ? 'btn btn-ghost active' : 'btn btn-ghost'}
              aria-pressed={rate === state.rate} onClick={() => engine.setRate(rate)}>{rateLabel(rate)}</button>
          ))}
        </span>
      </div>
      <div className="lecture-progress" role="progressbar" aria-label={t('lecture.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className="lecture-progress-bar" style={{ width: `${percent}%` }} />
      </div>
      {state.failedIndex !== undefined ? <p className="speak-error" role="alert">{t('lecture.noAudio')}</p> : null}
      {state.finished && !playing ? <p className="muted" role="status">{t('lecture.finished')}</p> : null}
      <ol className="lecture-transcript" aria-label={t('lecture.transcript')} ref={listRef}>
        {segments.map((segment, i) => (
          <li key={i} lang={segment.lang} className={`lecture-seg${segment.lang.toLowerCase().startsWith('ko') ? ' lecture-ko' : ''}${i === state.index && (playing || state.status === 'paused') ? ' current' : ''}`}
            aria-current={i === state.index && playing ? 'true' : undefined}>
            <button type="button" className="lecture-seg-btn" title={t('lecture.jump')} onClick={() => engine.jump(i)}>{segment.text}</button>
          </li>
        ))}
      </ol>
    </section>
  );
}
