import { useId, useState } from 'react';
import type { LessonGuide } from '@solo/content-schema';
import { getLocalStorage, resolveText } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import './lesson-overview.css';

type Writing = NonNullable<LessonGuide['writing']>;
const text = (value: Parameters<typeof resolveText>[0]) => resolveText(value, UI_LOCALE);
const maxDraftLength = 1000;

export function LessonWritingTask({ task, lang, draftKey }: {
  readonly task: Writing;
  readonly lang: string;
  readonly draftKey?: string | undefined;
}) {
  const id = useId();
  const storage = getLocalStorage();
  const key = draftKey ? `solo:lesson-writing:v1:${draftKey}` : undefined;
  const [draft, setDraft] = useState(() => {
    try { return (key ? storage?.getItem(key) ?? '' : '').slice(0, maxDraftLength); }
    catch { return ''; }
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const count = [...draft.trim().normalize('NFC').replace(/\r?\n/gu, '')].length;
  const target = { min: task.minLength, max: task.maxLength };

  function updateDraft(value: string) {
    setDraft(value);
    if (!key) return;
    try {
      if (!storage) { setSaveFailed(true); return; }
      if (value) storage.setItem(key, value);
      else storage.removeItem(key);
      setSaveFailed(false);
    } catch { setSaveFailed(true); }
  }

  return <section className="lesson-writing-task" aria-labelledby={`${id}-heading`}>
    <h3 id={`${id}-heading`}>{t('overview.writingTask')}</h3>
    <p className="lesson-writing-prompt">{text(task.prompt)}</p>
    {task.percentages ? <figure className="lesson-writing-chart">
      <figcaption>{text(task.percentages.caption)}</figcaption>
      <ul>{task.percentages.rows.map(({ label, value }, index) => <li key={index}>
        <span>{text(label)}</span>
        <span className="lesson-writing-track" aria-hidden="true"><i style={{ width: `${value}%` }} /></span>
        <strong>{value}%</strong>
      </li>)}</ul>
    </figure> : null}
    <label htmlFor={`${id}-draft`}>{t('overview.writingDraft')}</label>
    <textarea id={`${id}-draft`} lang={lang} value={draft} rows={task.minLength >= 600 ? 10 : 6} maxLength={maxDraftLength}
      aria-describedby={`${id}-length`} onChange={(event) => updateDraft(event.currentTarget.value)} />
    <p id={`${id}-length`} className="muted">{t('overview.writingLength', { count, ...target })}</p>
    {saveFailed ? <p role="status">{t('lesson.draftUnavailable')}</p> : null}
    <details className="lesson-overview-detail">
      <summary>{t('overview.writingSelfCheck')}</summary>
      <ul>{task.checklist.map((criterion, index) => <li key={index}>{text(criterion)}</li>)}</ul>
      <p lang={lang} className="lesson-writing-model">{task.model}</p>
    </details>
  </section>;
}
