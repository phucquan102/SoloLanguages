import { lazy, Suspense, useId } from 'react';
import { TriggerText, optionList } from './select-shared.tsx';
import type { SelectProps } from './select-shared.tsx';

const ShortList = lazy(() => import('./SelectListbox.tsx'));
const SearchList = lazy(() => import('./SearchableSelect.tsx'));

function SelectLoading({ label, value, items }: SelectProps) {
  const id = useId();
  return (
    <div className="sl-select" aria-busy="true">
      <label htmlFor={id}>{label}</label>
      <button type="button" id={id} className="sl-select-trigger" disabled>
        <TriggerText id={`${id}-value`} value={optionList(items).find((item) => item.value === value)?.label} />
      </button>
    </div>
  );
}

export function Select(props: SelectProps) {
  return <Suspense fallback={<SelectLoading {...props} />}><ShortList {...props} /></Suspense>;
}

export function SearchableSelect(props: SelectProps) {
  return <Suspense fallback={<SelectLoading {...props} />}><SearchList {...props} /></Suspense>;
}
