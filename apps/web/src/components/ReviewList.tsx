import { resolveText } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { Inline } from './Inline.tsx';
import { correctAnswerText } from './helpers.ts';

/** Questions the learner missed in the latest Daily Test (orange: needs review). */
export function ReviewList({ entry, questionIds }: { readonly entry: CatalogEntry; readonly questionIds: readonly string[] }) {
  const questions = questionIds.flatMap((id) => {
    const question = entry.index.questions.get(id);
    return question ? [question] : [];
  });
  if (questions.length === 0) return null;
  return (
    <section className="review" aria-label={t('test.review')}>
      <h3>{t('test.review')}</h3>
      <ul>
        {questions.map((question) => (
          <li key={question.id}>
            <p className="prompt"><Inline text={resolveText(question.prompt, UI_LOCALE)} /></p>
            <p><span className="label">{t('test.yourAnswer')}</span> <span lang={entry.bcp47}>{correctAnswerText(question)}</span></p>
            {question.explanations ? <p className="muted"><Inline text={resolveText(question.explanations, UI_LOCALE)} /></p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
