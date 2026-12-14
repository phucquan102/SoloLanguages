import { Component } from 'react';
import type { ReactNode } from 'react';
import type { LessonBlock } from '@solo/content-schema';
import { extractText, resolveText } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { Inline } from './Inline.tsx';
import { ExampleSounds, exampleAudioItems } from './ExampleSounds.tsx';
import { LecturePlayer } from './LecturePlayer.tsx';
import { LessonVisual } from './LessonVisual.tsx';
import { ReadingAid } from './ReadingAid.tsx';
import type { ReadingAidResolver } from './ReadingAid.tsx';
import { SpeakButton } from './SpeakButton.tsx';

const TIP_VARIANTS = ['mnemonic', 'articulation', 'pattern', 'compare', 'strategy'] as const;

const text = (value: unknown): string => resolveText(value as Parameters<typeof resolveText>[0], UI_LOCALE);

function Paragraphs({ value }: { readonly value: string }) {
  return <p className="prose"><Inline text={value} /></p>;
}

/** Renders one lesson block. Unknown kinds and malformed fields fall back to a safe notice; nothing throws. */
function renderBlock(block: LessonBlock, lang: string, readingAid?: ReadingAidResolver): ReactNode {
  switch (block.kind) {
    case 'visual':
      return <LessonVisual block={block} lang={lang} />;
    case 'table':
      return <section className="block block-table"><div className="lesson-table-scroll"><table><caption>{text(block.caption)}</caption><thead><tr>{block.columns.map((column,i)=><th scope="col" key={i}>{text(column)}</th>)}</tr></thead><tbody>{block.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}><Inline text={cell} /></td>)}</tr>)}</tbody></table></div></section>;
    case 'objective':
      return <section className="block block-objective"><h3>{t('block.objective')}</h3><Paragraphs value={text(block.text)} /></section>;
    case 'text':
      return <section className="block block-text"><Paragraphs value={text(block.text)} /></section>;
    case 'explanation':
      return (
        <section className="block block-explanation">
          <Paragraphs value={text(block.text)} />
          {typeof block.pattern === 'string' && block.pattern ? <p className="pattern"><span className="label">{t('block.pattern')}</span> <span lang={lang}>{block.pattern}</span></p> : null}
        </section>
      );
    case 'example': {
      const example = typeof block.text === 'string' ? block.text : '';
      const spoken = typeof block.speak === 'string' && block.speak ? block.speak : example;
      const items = exampleAudioItems(example, spoken);
      const aid = readingAid?.(block.transcription || example, UI_LOCALE);
      const readings = aid?.text.trim().split(/\s+/u);
      const alignedReadings = items && readings?.length === items.length ? readings : undefined;
      return (
        <section className="block block-example">
          <h3>{t('block.example')}</h3>
          {items ? <ExampleSounds items={items} lang={lang} readings={alignedReadings} /> : <p className="example-text" lang={lang}>{example}</p>}
          <ReadingAid aid={aid} reference={block.transcription} showReading={!alignedReadings} />
          {block.translations ? <p className="translation"><Inline text={text(block.translations)} /></p> : null}
          {!items && spoken ? <SpeakButton text={spoken} /> : null}
        </section>
      );
    }
    case 'mistake':
      return (
        <section className="block block-mistake">
          <h3>{t('block.mistake')}</h3>
          <p><span className="label label-wrong">{t('block.wrong')}</span> <s lang={lang}>{String(block.wrong ?? '')}</s></p>
          <p><span className="label label-right">{t('block.right')}</span> <span lang={lang}>{String(block.right ?? '')}</span></p>
          <Paragraphs value={text(block.note)} />
        </section>
      );
    case 'tip': {
      const variant = TIP_VARIANTS.includes(block.variant as never) ? block.variant : undefined;
      return (
        <section className={variant ? `block block-tip block-tip-${variant}` : 'block block-tip'}>
          <h3>{variant ? t(`block.tip.${variant}`) : t('block.tip')}</h3><Paragraphs value={text(block.text)} />
        </section>
      );
    }
    case 'narration':
      return <LecturePlayer title={block.title ? text(block.title) : t('lecture.title')} segments={Array.isArray(block.segments) ? block.segments : []} />;
    default: {
      const fallback = extractText(block, UI_LOCALE);
      return (
        <section className="block block-unknown">
          {fallback ? <Paragraphs value={fallback} /> : null}
          <p className="muted">{t('block.unknown')}</p>
        </section>
      );
    }
  }
}

class BlockBoundary extends Component<{ readonly children: ReactNode }, { readonly failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override render(): ReactNode {
    return this.state.failed ? <p className="muted block block-unknown">{t('block.error')}</p> : this.props.children;
  }
}

/** Rendering happens in a child so that a throw inside it is caught by the boundary, not by the lesson page. */
interface BlockProps {
  readonly block: LessonBlock;
  readonly lang: string;
  readonly readingAid?: ReadingAidResolver | undefined;
}

function BlockBody({ block, lang, readingAid }: BlockProps) {
  return <>{renderBlock(block, lang, readingAid)}</>;
}

export function BlockView({ block, lang, readingAid }: BlockProps) {
  return <BlockBoundary><BlockBody block={block} lang={lang} readingAid={readingAid} /></BlockBoundary>;
}
