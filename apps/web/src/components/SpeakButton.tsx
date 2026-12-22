import { useEffect, useId } from 'react';
import { SLOW_RATE, useSpeech } from '../speech/SpeechProvider.tsx';
import { t } from '../i18n/t.ts';
import { Notice } from './Notice.tsx';

/** Plays `text` only when a matching voice exists. Otherwise the button is disabled and the caller shows the text. */
export function SpeakButton({ text, lang, label, itemLabel, slow = true, audioOnly = false, onPlaybackStart, onPlaybackFailure }: {
  readonly text: string; readonly lang?: string | undefined; readonly label?: string; readonly itemLabel?: string; readonly slow?: boolean;
  /** The text is not shown next to the button (dictation, listening), so the error must not point to it. */
  readonly audioOnly?: boolean;
  readonly onPlaybackStart?: (() => void) | undefined;
  readonly onPlaybackFailure?: (() => void) | undefined;
}) {
  const speech = useSpeech();
  const owner = useId();
  const playing = speech.playing && speech.playingOwner === owner;
  const ready = speech.availability === 'ready' && speech.canSpeak(text, lang);
  const failed = speech.failedOwner === owner;
  useEffect(() => { if (playing) onPlaybackStart?.(); }, [playing, onPlaybackStart]);
  useEffect(() => { if (failed) onPlaybackFailure?.(); }, [failed, onPlaybackFailure]);
  return (
    <span className={`speak${playing ? ' is-playing' : ''}`}>
      <button type="button" className="btn btn-ghost" disabled={!ready} onClick={() => speech.speak(text, lang, { owner })}>
        {ready && playing ? (itemLabel ? t('speech.playingItem', { item: itemLabel }) : t('speech.playing')) : (label ?? (itemLabel ? t('speech.listenItem', { item: itemLabel }) : t('speech.listen')))}
      </button>
      {slow ? (
        <button type="button" className="btn btn-ghost" disabled={!ready} onClick={() => speech.speak(text, lang, { rate: SLOW_RATE, owner })}>
          {itemLabel ? t('speech.listenSlowItem', { item: itemLabel }) : t('speech.listenSlow')}
        </button>
      ) : null}
      {failed ? <span className="speak-error" role="alert">{t(audioOnly ? 'speech.errorAudioOnly' : 'speech.error')}</span> : null}
    </span>
  );
}

/** One notice per lesson when audio cannot play; says plainly that nothing was played. */
export function SpeechNotice() {
  const speech = useSpeech();
  if (speech.availability === 'no-api') return <Notice tone="warn">{t('speech.noApi')}</Notice>;
  if (speech.availability === 'no-voice') return <Notice tone="warn">{t('speech.noVoice', { tags: speech.tags.join(', ') })}</Notice>;
  return null;
}
