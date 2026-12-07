import { t } from '../i18n/t.ts';
import { speechItems } from '../speech/SpeechProvider.tsx';
import { SpeakButton } from './SpeakButton.tsx';

/** Only split explicitly aligned lists; equations, pronunciation overrides and dialogues keep their authored playback. */
export function exampleAudioItems(display: string, spoken: string): readonly string[] | undefined {
  const items = speechItems(spoken);
  if (items.length < 2) return undefined;
  const parts = display.split(/\s*\/\s*/u).map((item) => item.trim());
  if (parts.length === items.length && parts.every((item, index) => item === items[index])) return items;
  if (items.every((item) => !/\s/u.test(item)) && display.trim().replace(/\s+/gu, ' ') === items.join(' ')) return items;
  return undefined;
}

export function ExampleSounds({ items, lang, readings }: {
  readonly items: readonly string[];
  readonly lang: string;
  readonly readings?: readonly string[] | undefined;
}) {
  return <div className="example-sounds" role="group" aria-label={t('speech.individualItems')}>
    {items.map((item, index) => <div className="example-sound" key={`${index}-${item}`}>
      <p className="example-sound-text" lang={lang}>{item}</p>
      {readings?.[index] ? <p className="example-sound-reading"><span>{t('reading.short')}: </span>{readings[index]}</p> : null}
      <SpeakButton text={item} itemLabel={item} />
    </div>)}
  </div>;
}
