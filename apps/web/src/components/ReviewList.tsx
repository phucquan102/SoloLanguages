import { gradeOutcome, resolveText } from '@solo/core';
import type { Question } from '@solo/content-schema';
import type { AnswerInput } from '@solo/core';
import type { Answers } from '../api/client.ts';
import type { CatalogEntry } from '../catalog.tsx';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { Inline } from './Inline.tsx';
import { NearMissNote } from './NearMissNote.tsx';
import { SpeakButton } from './SpeakButton.tsx';
import { correctAnswerText } from './helpers.ts';

function ReviewAnswer({ question, input, lang }: { readonly question: Question; readonly input: AnswerInput; readonly lang: string }) {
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

function CorrectAnswer({ question, lang }: { readonly question: Question; readonly lang: string }) {
  return <ReviewAnswer question={question} lang={lang} input={question.kind === 'choice' ? question.correctIndex : correctAnswerText(question)} />;
}

/** Post-submission review, using the original option index and the confirmed result for each question. */
export function DailyTestReview({ entry, questions, answers, wrongQuestionIds }: {
  readonly entry: CatalogEntry;
  readonly questions: readonly Question[];
  readonly answers: Answers;
  readonly wrongQuestionIds: readonly string[];
}) {
  const inputs = new Map(answers.map(({ questionId, input }) => [questionId, input]));
  const wrong = new Set(wrongQuestionIds);
  return (
    <section className="daily-test-review" aria-label={t('test.reviewAttempt')}>
      <h3>{t('test.reviewAttempt')}</h3>
      <ol>
        {questions.map((question, index) => {
          const input = inputs.get(question.id);
          if (input === undefined) return null;
          const correct = !wrong.has(question.id);
          const outcome = gradeOutcome(entry.grader, question, input);
          return (
            <li key={question.id}>
              <details open={!correct}>
                <summary>
                  <span>{t('exam.question', { n: index + 1 })}</span>
                  <span className={correct ? 'daily-review-correct' : 'daily-review-wrong'}>{t(correct ? 'test.answerCorrect' : 'test.answerIncorrect')}</span>
                </summary>
                <div className="daily-review-body">
                  <p className="prompt"><Inline text={resolveText(question.prompt, UI_LOCALE)} /></p>
                  {question.stimulus ? (
                    <div>
                      <p className="passage" lang={question.stimulus.lang ?? entry.bcp47}>{question.stimulus.text}</p>
                      <SpeakButton text={question.stimulus.text} lang={question.stimulus.lang} />
                    </div>
                  ) : question.passage ? (
                    <p className="passage" lang={entry.bcp47}>{question.passage}</p>
                  ) : null}
                  <dl>
                    <dt>{t('test.yourAnswer')}</dt>
                    <dd><ReviewAnswer question={question} input={input} lang={entry.bcp47} /></dd>
                    <dt>{t(question.kind === 'typed' ? 'test.sampleAnswer' : 'test.correctAnswer')}</dt>
                    <dd><CorrectAnswer question={question} lang={entry.bcp47} /></dd>
                  </dl>
                  <NearMissNote feedback={outcome.correct === correct ? outcome.feedback : undefined} />
                  {question.explanations ? (
                    <p><strong>{t('lesson.explanation')}</strong> <Inline text={resolveText(question.explanations, UI_LOCALE)} /></p>
                  ) : null}
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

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
            <div><span className="label">{t('test.correctAnswer')}</span> <CorrectAnswer question={question} lang={entry.bcp47} /></div>
            {question.explanations ? <p className="muted"><Inline text={resolveText(question.explanations, UI_LOCALE)} /></p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
