import type { ReactNode } from 'react';
import { useCourse } from '../state.tsx';

export function PageHeading({ title, subtitle, extra }: { readonly title: string; readonly subtitle?: string | undefined; readonly extra?: ReactNode }) {
  const { entry } = useCourse();
  return (
    <div className="heading">
      <div>
        <div className="eyebrow">{entry.languageName} · {entry.courseLabel}</div>
        <h1>{title}</h1>
        {subtitle ? <p className="sub">{subtitle}</p> : null}
      </div>
      {extra}
    </div>
  );
}
