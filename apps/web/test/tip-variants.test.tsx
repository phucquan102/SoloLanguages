import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { LessonBlock } from '@solo/content-schema';
import { BlockView } from '../src/components/BlockView.tsx';

const show = (block: LessonBlock) => render(<BlockView block={block} lang="xx" />);

describe('tip variants', () => {
  it.each([
    ['mnemonic', 'Mẹo nhớ'], ['articulation', 'Khẩu hình'], ['pattern', 'Quy luật'],
    ['compare', 'So với tiếng Việt'], ['strategy', 'Cách học'],
  ] as const)('labels a %s tip "%s" and styles it by variant', (variant, label) => {
    const { container } = show({ kind: 'tip', text: { vi: 'Nội dung' }, variant });
    expect(screen.getByRole('heading', { name: label })).toBeTruthy();
    expect(container.querySelector(`.block-tip-${variant}`)).not.toBeNull();
  });

  it('keeps the default label for a tip without a variant or with an unknown one', () => {
    show({ kind: 'tip', text: { vi: 'Một' } });
    show({ kind: 'tip', text: { vi: 'Hai' }, variant: 'other' } as unknown as LessonBlock);
    expect(screen.getAllByRole('heading', { name: 'Mẹo' })).toHaveLength(2);
  });
});
