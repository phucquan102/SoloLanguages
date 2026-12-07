import type { ReactNode } from 'react';

export function Notice({ tone = 'info', children }: { readonly tone?: 'info' | 'warn' | 'error'; readonly children: ReactNode }) {
  return <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</div>;
}
