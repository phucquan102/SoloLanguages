import { useId, useState } from 'react';
import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions, Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { t } from '../i18n/t.ts';
import { NavIcon } from './NavIcon.tsx';
import { OptionText, TriggerText, optionList, placement, renderItems } from './select-shared.tsx';
import type { SelectItem, SelectOption, SelectProps } from './select-shared.tsx';

const foldSearch = (value: string) => value.normalize('NFD').toLowerCase().replace(/\p{M}/gu, '').replace(/đ/gu, 'd').trim();

function SearchPanel({ label, items, value, onChange, close }: SelectProps & { readonly close: () => void }) {
  const [query, setQuery] = useState('');
  const needle = foldSearch(query);
  const matches = (option: SelectOption) => foldSearch(`${option.label} ${option.searchText ?? ''}`).includes(needle);
  const filtered = needle ? items.flatMap<SelectItem>((item) => {
    if (!('options' in item)) return matches(item) ? [item] : [];
    const options = item.options.filter(matches);
    return options.length > 0 ? [{ ...item, options }] : [];
  }) : items;
  return (
    <Combobox value={value} immediate onClose={close} onChange={(next: string | null) => {
      if (next !== null) { onChange(next); close(); }
    }}>
      <div className="sl-select-search">
        <NavIcon name="search" />
        <ComboboxInput
          aria-label={t('select.searchLabel', { label })}
          placeholder={t('select.searchPlaceholder')}
          className="sl-select-search-input"
          autoComplete="off"
          autoFocus
          displayValue={() => ''}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {filtered.length === 0 ? <p className="sl-select-empty" role="status">{t('select.noMatches')}</p> : null}
      <ComboboxOptions static className="sl-select-results">
        {renderItems(filtered, (option) => (
          <ComboboxOption key={option.value} value={option.value} disabled={Boolean(option.disabled)} className="sl-select-option">
            <OptionText label={option.label} />
          </ComboboxOption>
        ))}
      </ComboboxOptions>
    </Combobox>
  );
}

export default function SearchableSelectPanel(props: SelectProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const selected = optionList(props.items).find((item) => item.value === props.value);
  return (
    <Popover className="sl-select">
      <label id={labelId} htmlFor={id}>{props.label}</label>
      <PopoverButton id={id} aria-labelledby={labelId} aria-describedby={valueId} aria-haspopup="dialog" disabled={Boolean(props.disabled)} className="sl-select-trigger">
        <TriggerText id={valueId} value={selected?.label} />
      </PopoverButton>
      <PopoverPanel role="dialog" aria-labelledby={labelId} anchor={placement} focus transition className="sl-select-panel sl-select-search-panel">
        {({ close }) => <SearchPanel {...props} close={close} />}
      </PopoverPanel>
    </Popover>
  );
}
