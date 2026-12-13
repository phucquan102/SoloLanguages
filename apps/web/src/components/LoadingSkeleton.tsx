import type { Route } from '../router.tsx';
import { t } from '../i18n/t.ts';

export function LoadingSkeleton({ kind = 'page', label = t('common.loading') }: { readonly kind?: 'page' | 'lesson' | 'overview'; readonly label?: string }) {
  return <div className={`load-skeleton load-skeleton--${kind}`} role="status">
    <span className="sr-only">{label}</span>
    <div className="load-skeleton__layout" aria-hidden="true">
      {kind === 'lesson' ? <div className="load-skeleton__bar load-skeleton__back" /> : null}
      <div className="load-skeleton__card load-skeleton__header">
        <div className="load-skeleton__bar load-skeleton__eyebrow" />
        <div className="load-skeleton__bar load-skeleton__title" />
        <div className="load-skeleton__bar load-skeleton__description" />
      </div>
      {kind === 'overview' ? <div className="load-skeleton__stats">
        <div className="load-skeleton__card" />
        <div className="load-skeleton__card" />
        <div className="load-skeleton__card" />
      </div> : null}
      <div className="load-skeleton__card load-skeleton__body">
        <div className="load-skeleton__bar load-skeleton__subtitle" />
        <div className="load-skeleton__bar load-skeleton__description" />
        <div className="load-skeleton__bar load-skeleton__short" />
      </div>
    </div>
  </div>;
}

export function CourseSkeleton({ route }: { readonly route: Route }) {
  return <LoadingSkeleton kind={route.name === 'quest' || route.name === 'test' ? 'lesson' : route.name === 'today' ? 'overview' : 'page'} />;
}
