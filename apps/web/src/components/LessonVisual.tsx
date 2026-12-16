import { useId, useState } from 'react';
import type { LessonBlock } from '@solo/content-schema';
import { resolveText } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { NavIcon } from './NavIcon.tsx';
import { SpeakButton } from './SpeakButton.tsx';
import { stopCurrentSound } from '../speech/sound-bus.ts';
import './lesson-visual.css';

export function LessonVisual({ block, lang }: {
  readonly block: Extract<LessonBlock, { kind: 'visual' }>;
  readonly lang: string;
}) {
  const id = useId();
  const [selected, setSelected] = useState(0);
  const { illustration, symbol, sample, reading, description } = block.choices[selected]!;
  const assembly = illustration.kind === 'assembly';
  const localize = (value: Parameters<typeof resolveText>[0]) => resolveText(value, UI_LOCALE);
  return <section className="lesson-visual" aria-labelledby={id}>
    <h2 id={id}>{localize(block.title)}</h2>
    <p className="lesson-visual-intro">{localize(block.text)}</p>
    <div className="lesson-visual-picker" role="group" aria-label={t('visual.choose')}>
      {block.choices.map((choice, index) => <button key={choice.symbol} type="button" className="btn"
        lang={lang} aria-pressed={index === selected} onClick={() => {
          if (index !== selected) stopCurrentSound();
          setSelected(index);
        }}>{choice.symbol}</button>)}
    </div>
    <div className="lesson-visual-demo" data-assembly={assembly}>
      <div key={symbol} className="lesson-visual-art" aria-hidden="true">
        {assembly ? <div className="lesson-visual-pieces" data-direction={illustration.direction} lang={lang}>
          <span>{illustration.first}</span><span>{symbol}</span>
        </div> : <div className="lesson-visual-face" data-shape={illustration.shape}>
          <span className="lesson-visual-mouth" />
        </div>}
      </div>
      {assembly ? <div className="lesson-visual-arrow"><NavIcon name="arrow" /></div> : null}
      <div className="lesson-visual-readout" role="status" aria-atomic="true">
        <div className="lesson-visual-sound">
          <strong lang={lang}>{sample}</strong>
          {reading ? <span>{localize(reading)}</span> : null}
        </div>
        <p>{localize(description)}</p>
      </div>
      <div className="lesson-visual-audio"><SpeakButton key={sample} text={sample} itemLabel={sample} /></div>
    </div>
  </section>;
}
