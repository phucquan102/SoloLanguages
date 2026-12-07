import { appMessages } from './app-messages.ts';
import type { MessageKey } from './app-messages.ts';

export type Params = Readonly<Record<string, string | number>>;

export function format(template: string, params?: Params): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/gu, (match, name: string) => (Object.hasOwn(params, name) ? String(params[name]) : match));
}

/** App chrome text. Unknown keys render as the key itself, so a typo is visible instead of crashing. */
export function t(key: MessageKey, params?: Params): string {
  return format(Object.hasOwn(appMessages, key) ? appMessages[key] : key, params);
}

/** A string key assembled at runtime, e.g. `system.reason.${reason}`. */
export function tDynamic(key: string, params?: Params): string {
  return Object.hasOwn(appMessages, key) ? format(appMessages[key as MessageKey], params) : key;
}
