import type { QuestEntry } from '@solo/core';
import { isAiDraft } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { DraftBadge } from './DraftBadge.tsx';
import { t } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import { questTitle, skillIcon, skillLabel } from './helpers.ts';

function QuestRow({ entry, item, position, blockedTitle, side }: {
  readonly entry: CatalogEntry; readonly item: QuestEntry; readonly position: number; readonly blockedTitle: string | undefined; readonly side: boolean;
}) {
  const { quest, status } = item;
  const locked = status === 'locked';
  const done = status === 'done';
  const title = questTitle(quest);
  return (
    <li className={`task qs-item task-${status}${status === 'available' && !side ? ' next' : ''}${side ? ' side' : ''}`} data-status={status}>
      {side ? <span className="check" aria-hidden="true">{done ? '✓' : ''}</span> : <span className="qs-step" aria-hidden="true">{done ? '✓' : position}</span>}
      <div className="quest-row">
        <span className="qicon" aria-hidden="true">{skillIcon(quest.skill)}</span>
        <div className="task-body">
          <strong className="task-title">{title}{quest.lessonIds.some((id) => isAiDraft(entry.index.lessons.get(id))) ? <DraftBadge /> : null}</strong>
          <span className="task-meta">{skillLabel(entry, quest.skill)} · {t('today.minutes', { n: quest.minutes })}</span>
          {locked ? <span className="task-lock"><span aria-hidden="true">♙ </span>{blockedTitle ? t('lock.after', { title: blockedTitle }) : t('status.locked')}</span> : null}
        </div>
        <span className="xp">+{t('common.xp', { n: quest.xp })}</span>
        {locked ? (
          <span className="badge badge-locked">{t('status.locked')}</span>
        ) : (
          <Link className={`btn ${done ? 'btn-ghost' : 'btn-primary'}`} to={paths.quest(entry.language, entry.course, quest.id)} prefetch aria-label={`${done ? t('today.redo') : t('today.start')}: ${title}`}>
            {done ? t('today.redo') : t('today.start')}
          </Link>
        )}
      </div>
    </li>
  );
}

export function QuestList({ entry, items, side = false }: { readonly entry: CatalogEntry; readonly items: readonly QuestEntry[]; readonly side?: boolean }) {
  const titles = new Map(items.map((item) => [item.questId, questTitle(item.quest)]));
  return (
    <ol className={side ? 'tasks tasks-side' : 'tasks qs-chain'}>
      {items.map((item, index) => (
        <QuestRow key={item.questId} entry={entry} item={item} position={index + 1} side={side} blockedTitle={item.blockedBy ? titles.get(item.blockedBy) : undefined} />
      ))}
    </ol>
  );
}
