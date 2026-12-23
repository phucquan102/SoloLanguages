import { resolveText } from '@solo/core';
import type { AnswerInput } from '@solo/core';
import type { Question } from '@solo/content-schema';
import { UI_LOCALE } from '../config.ts';
import { Inline } from './Inline.tsx';

export function AnswerValue({ question, input, lang }: { readonly question: Question; readonly input: AnswerInput; readonly lang: string }) {
  if (question.kind === 'typed' && typeof input === 'string') {
    return <span className="review-answer-text" lang={question.answerInput?.lang ?? lang}>{input}</span>;
  }
  if (question.kind === 'choice' && typeof input === 'number') {
    const image = question.optionImages?.[input];
    const option = question.options[input];
    if (image) return <img className="option-image" src={image.src} alt={resolveText(image.alt, UI_LOCALE)} loading="lazy" />;
    if (option !== undefined) return <span lang={typeof option === 'string' ? lang : UI_LOCALE}><Inline text={resolveText(option, UI_LOCALE)} readingReference /></span>;
  }
  return null;
}

