import type { ReactNode } from 'react';
import { t } from '../i18n/t.ts';
import { NavIcon } from './NavIcon.tsx';
import './select.css';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly searchText?: string;
  readonly disabled?: boolean | undefined;
}

export interface SelectGroup {
  readonly label: string;
  readonly options: readonly SelectOption[];
}

export type SelectItem = SelectOption | SelectGroup;

export interface SelectProps {
  readonly label: string;
  readonly value: string;
  readonly items: readonly SelectItem[];
  readonly onChange: (value: string) => void;
  readonly disabled?: boolean | undefined;
}

export const placement = { to: 'bottom start', gap: 7, padding: 10 } as const;
export const optionList = (items: readonly SelectItem[]) => items.flatMap((item) => 'options' in item ? item.options : [item]);

export function renderItems(items: readonly SelectItem[], render: (option: SelectOption) => ReactNode) {
  return items.map((item) => 'options' in item
    ? <div key={item.label} role="group" aria-label={item.label} className="sl-select-group">
        <div className="sl-select-group-label" aria-hidden="true">{item.label}</div>
        {item.options.map(render)}
      </div>
    : render(item));
}

export function OptionText({ label }: { readonly label: string }) {
  return <><span className="sl-select-option-label">{label}</span><span className="sl-select-check"><NavIcon name="check" /></span></>;
}

export function TriggerText({ id, value }: { readonly id: string; readonly value: string | undefined }) {
  return <><span id={id} className="sl-select-value">{value ?? t('select.placeholder')}</span><span className="sl-select-chevron"><NavIcon name="chevron" /></span></>;
}
