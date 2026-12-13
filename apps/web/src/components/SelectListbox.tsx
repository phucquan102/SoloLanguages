import { useId } from 'react';
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { OptionText, TriggerText, optionList, placement, renderItems } from './select-shared.tsx';
import type { SelectProps } from './select-shared.tsx';

export default function SelectListbox({ label, value, items, onChange, disabled }: SelectProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const selected = optionList(items).find((item) => item.value === value);
  return (
    <div className="sl-select">
      <label id={labelId} htmlFor={id}>{label}</label>
      <Listbox value={value} onChange={onChange} disabled={Boolean(disabled)}>
        <ListboxButton id={id} aria-labelledby={labelId} aria-describedby={valueId} className="sl-select-trigger">
          <TriggerText id={valueId} value={selected?.label} />
        </ListboxButton>
        <ListboxOptions anchor={placement} modal={false} transition className="sl-select-panel">
          {renderItems(items, (option) => (
            <ListboxOption key={option.value} value={option.value} disabled={Boolean(option.disabled)} className="sl-select-option">
              <OptionText label={option.label} />
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>
    </div>
  );
}
