import type { AnswerFeedback } from '@solo/language-sdk';
import { UI_LOCALE } from '../config.ts';

/** The text of a module feedback in the interface locale (falls back to the first available text). */
export function feedbackText(feedback: AnswerFeedback): string {
  const { message } = feedback;
  return Object.hasOwn(message, UI_LOCALE) ? message[UI_LOCALE]! : (Object.values(message)[0] ?? '');
}

/**
 * Near-miss feedback of the language module (`AnswerResult.feedback`): a soft nudge box under "Đúng rồi" for an accepted
 * answer (kind `nudge`), or a note inside the "Chưa đúng" box (kind `note`). The note states the module's own message and
 * nothing more, so it never reveals the answer unless the near-miss message itself is the hint.
 */
export function NearMissNote({ feedback }: { readonly feedback: AnswerFeedback | undefined }) {
  if (!feedback) return null;
  const text = feedbackText(feedback);
  if (text === '') return null;
  return <p className={`near-miss near-miss-${feedback.kind}`} data-kind={feedback.kind}>{text}</p>;
}
