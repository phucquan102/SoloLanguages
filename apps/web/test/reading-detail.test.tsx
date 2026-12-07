import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReadingSupport } from '../src/components/ReadingSupport.tsx';
import { WordDetail } from '../src/review/ItemView.tsx';

const word = { id: 'v1', text: 'target', meaning: 'nghĩa', reading: 'original', examples: [] };

describe('review word reading', () => {
  it('shows the learner aid and moves the source reading into reference details', () => {
    render(<ReadingSupport.Provider value={() => ({ text: 'gợi đọc', note: 'quy ước' })}><WordDetail word={word} lang="xx" /></ReadingSupport.Provider>);
    expect(screen.getByText(/gợi đọc$/u)).toBeTruthy();
    expect(screen.getByText('original').closest('details')).toBeTruthy();
  });
  it('preserves the source reading when the module has no aid', () => {
    render(<WordDetail word={word} lang="xx" />);
    expect(screen.getByText(/original/u).closest('details')).toBeNull();
  });
});
