import { statSync } from 'node:fs';
import { audioKey } from '@solo/core';
import { describe, expect, it } from 'vitest';
import pack from '../../src/content/index.ts';
import { vocabularyBank } from '../../src/content/bank/index.ts';
import { focusWords } from '../../src/content/focus-words.ts';

const checkRecording = (text: string) => {
  const file = new URL('../../audio/' + audioKey('ko-KR', text) + '.m4a', import.meta.url);
  expect(statSync(file).size, text).toBeGreaterThan(1024);
};

describe('Korean recordings and contextual vocabulary', () => {
  it('resolves the recorded clips used in listening assessments', () => {
    for (const q of pack.assessments) if (q.stimulus?.kind === 'audio') checkRecording(q.stimulus.text);
  });

  it('covers every grade 2 and 3 day without repeating a lesson headword or using an unknown review id', () => {
    const seen = new Set(pack.vocab.map(v => v.headword));
    const bank = new Map(vocabularyBank.words.map(v => [v.id, v.headword]));
    const days = pack.days!.filter(d => ['ko:stage:topik2', 'ko:stage:topik3'].includes(d.stageId!));
    expect(days).toHaveLength(112);
    for (const day of days) {
      const words = focusWords(day.unitId);
      expect(words).toHaveLength(4);
      const item = words[(day.day - 1) % 4]!;
      expect(seen.has(item.word), item.word).toBe(false);
      seen.add(item.word);
      expect(bank.get(item.id)).toBe(item.word);
      expect(item.sentence.split(item.word)).toHaveLength(2);
      expect(item.translation.trim()).not.toBe('');
      expect(new Set(words.map(w => w.meaning)).size).toBe(4);
      checkRecording(item.word);
    }
  });
});
