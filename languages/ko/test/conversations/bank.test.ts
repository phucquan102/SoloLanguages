import { describe, expect, it } from 'vitest';
import { loadConversationBank } from '../../src/index.ts';

describe('Korean conversation bank', () => {
  it('provides 3,000 distinct bilingual entries and covers every situation', async () => {
    const bank = (await loadConversationBank('topik'))!;
    const { sentences, topics } = bank;
    expect(sentences).toHaveLength(3000);
    expect(new Set(sentences.map(s => s.id)).size).toBe(3000);
    const korean = new Set(sentences.map(s => s.text.normalize('NFC').replace(/[^가-힣a-z0-9]+/giu, '').toLowerCase()));
    expect(korean.size).toBe(3000);
    expect(new Set(sentences.map(s => s.topic))).toEqual(new Set(Object.keys(topics)));
    for (const sentence of sentences) {
      expect(sentence.text).toMatch(/[가-힣]/u);
      expect(sentence.meaning.trim()).not.toBe('');
      expect(sentence.meaning).not.toMatch(/[가-힣ㄱ-ㅎㅏ-ㅣ]/u);
    }
    expect(sentences).toContainEqual(expect.objectContaining({ text: '안녕하세요?', meaning: 'Xin chào.', topic: 'basics' }));
    expect(await loadConversationBank('unsupported')).toBeUndefined();
  });
});
