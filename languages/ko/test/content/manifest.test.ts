import { topik3VocabManifest } from '../../src/content/manifest/topik3.ts';
import {topik2VocabManifest} from '../../src/content/manifest/topik2.ts';
import { describe, expect, it } from 'vitest';
import pack from '../../src/content/index.ts';
import { topik1VocabManifest } from '../../src/content/manifest/topik1.ts';
import { hangulVocabManifest } from '../../src/content/manifest/hangul.ts';
import { vocabOf } from '../../src/content/vocab.ts';
import { pronounce } from '../fixtures/liaison.ts';
import { isHangulSyllable } from '../../src/hangul.ts';
import { romanizationKey } from '../../src/grading.ts';
import { romanizeSyllables } from '../../src/romanization.ts';
import { isNativeText } from '../fixtures/native-text.ts';

describe('Hangul vocab manifest (frozen)', () => {
  it('has unique ko:vocab:<rr-slug> ids and unique headwords', () => {
    const ids = hangulVocabManifest.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(hangulVocabManifest.map(({ hangul }) => hangul)).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^ko:vocab:[a-z0-9]+(?:-[a-z0-9]+)*$/u);
  });

  it('lists exactly the planned H1 words: five on D2 and eight on D3, owned by unit h1', () => {
    const owned = (slug: string) => hangulVocabManifest.filter(({ lessonSlug }) => lessonSlug === slug).map(({ hangul }) => hangul);
    expect(owned('h1-vowels-y')).toEqual(['여우', '우유']);
    expect(owned('h1-vowel-pairs')).toEqual(['아이', '오이', '이유']);
    expect(owned('h1-consonants-nasal')).toEqual(['나무', '어머니']);
    expect(owned('h1-consonants-plain')).toEqual(['아버지', '바다', '모자', '고기', '지도', '소리']);
    expect(hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h1')).toHaveLength(13);
  });

  it('lists exactly the planned H2 words: six on D4, seven on D5 and six on D6, owned by unit h2', () => {
    const owned = (slug: string) => hangulVocabManifest.filter(({ lessonSlug }) => lessonSlug === slug).map(({ hangul }) => hangul);
    expect(owned('h2-cv-reading')).toEqual(['가수', '두부', '비누']);
    expect(owned('h2-first-words')).toEqual(['호수', '라디오', '다리']);
    expect(owned('h2-aspirated')).toEqual(['커피', '코', '포도', '차']);
    expect(owned('h2-triplets')).toEqual(['토마토', '기차', '표']);
    expect(owned('h2-words')).toEqual(['아빠', '오빠', '토끼', '아저씨', '꼬리', '까치']);
    expect(hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h2')).toHaveLength(19);
    for (const row of hangulVocabManifest) expect(row.unitId).toBe(`ko:unit:${row.lessonSlug.slice(0, 2)}`);
  });

  it('lists exactly the planned H3 words (fifteen) and H4 words (seventeen), owned by units h3 and h4', () => {
    const owned = (slug: string) => hangulVocabManifest.filter(({ lessonSlug }) => lessonSlug === slug).map(({ hangul }) => hangul);
    expect(owned('h3-ae-e')).toEqual(['개', '노래', '시계', '세계']);
    expect(owned('h3-w-vowels')).toEqual(['사과', '과자', '뭐', '왜']);
    expect(owned('h3-ui')).toEqual(['의자', '의사']);
    expect(owned('h3-words')).toEqual(['회사', '돼지', '가위', '귀', '위']);
    expect(owned('h4-batchim-intro')).toEqual(['산', '방', '밤']);
    expect(owned('h4-batchim-stops')).toEqual(['책', '밥', '집']);
    expect(owned('h4-batchim-l')).toEqual(['물', '말', '발']);
    expect(owned('h4-seven-sounds')).toEqual(['옷', '꽃', '밖', '앞', '낮', '부엌']);
    expect(owned('h4-batchim-words')).toEqual([]);
    expect(owned('h4-double-batchim')).toEqual(['없다', '많다']);
    expect(hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h3')).toHaveLength(15);
    expect(hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h4')).toHaveLength(17);
    expect(hangulVocabManifest.filter(({ unitId }) => unitId !== 'ko:unit:h5')).toHaveLength(64);
  });

  it('lists exactly the planned H5 words and chunks (thirteen), owned by unit h5', () => {
    const owned = (slug: string) => hangulVocabManifest.filter(({ lessonSlug }) => lessonSlug === slug).map(({ hangul }) => hangul);
    expect(owned('h5-liaison')).toEqual(['음악', '한국어', '고양이']);
    expect(owned('h5-h-weak')).toEqual(['좋아요', '괜찮아요', '많이']);
    expect(owned('h5-nasal-chunks')).toEqual(['감사합니다', '죄송합니다']);
    expect(owned('h5-greetings')).toEqual(['안녕하세요', '안녕히 가세요', '안녕히 계세요', '네', '아니요']);
    for (const slug of ['h5-sentence-reading', 'h5-dictation']) expect(owned(slug)).toEqual([]);
    expect(hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h5')).toHaveLength(13);
    expect(hangulVocabManifest).toHaveLength(77);
  });

  it('gives every H5 word with a sound change a reading, and every other H5 word none', () => {
    for (const row of hangulVocabManifest.filter(({ unitId }) => unitId === 'ko:unit:h5')) {
      expect(row.pronunciation === undefined, row.id).toBe(pronounce(row.hangul) === row.hangul);
    }
  });

  it('writes every headword as syllable blocks and gives it a Vietnamese gloss', () => {
    for (const row of hangulVocabManifest) {
      expect([...row.hangul.replace(/ /gu, '')].every(isHangulSyllable), row.id).toBe(true);
      if (row.hangul.includes(' ')) expect(row.pos, row.id).toBe('phrase');
      expect(isNativeText(row.hangul), row.id).toBe(false);
      expect(row.gloss.vi.length, row.id).toBeGreaterThan(1);
      expect(['noun', 'pronoun', 'adverb', 'adjective', 'phrase']).toContain(row.pos);
    }
  });

  it('stores the RR of the whole word in a form the romanization mode accepts, and only a differing pronunciation', () => {
    for (const row of hangulVocabManifest) {
      expect(row.romanization, row.id).toMatch(/^[a-z]+$/u);
      expect(romanizationKey(row.romanization), row.id).toBe(row.romanization);
      // No H1-H4 word has a sound change that RR writes, except 많다 (RR writes the aspiration: manta, read [만타]):
      // syllable-by-syllable RR, with each final read as it ends the syllable, is the word's RR.
      if (row.id === 'ko:vocab:manta') expect(romanizeSyllables(row.pronunciation!), row.id).toBe(row.romanization);
      else if (row.unitId === 'ko:unit:h5') {
        // H5 teaches sound changes: RR follows the reading, and the reading is what the independent pronouncer gives.
        expect(romanizeSyllables(row.pronunciation ?? row.hangul).replace(/ /gu, ''), row.id).toBe(row.romanization);
        expect(row.pronunciation ?? row.hangul, row.id).toBe(pronounce(row.hangul));
      } else expect(romanizeSyllables(row.hangul), row.id).toBe(row.romanization);
      // A homophone gets a meaning suffix (cha-tea); no other id differs from the RR slug.
      expect(row.id, row.id).toBe(row.id === 'ko:vocab:cha-tea' ? 'ko:vocab:cha-tea' : `ko:vocab:${row.romanization}`);
      if (row.pronunciation !== undefined) expect(row.pronunciation).not.toBe(row.hangul);
    }
  });

  it('keeps Han-Viet out until a reviewer confirms it (plan rule D10)', () => {
    for (const row of hangulVocabManifest) expect(row.hanViet, row.id).toBeUndefined();
    expect(hangulVocabManifest.some(({ origin }) => origin === 'sino')).toBe(true);
  });

  it('is introduced by exactly the lesson it names, once', () => {
    const introduced = new Map<string, string[]>();
    for (const lesson of pack.lessons.filter(({ unitId }) => /^ko:unit:h\d$/u.test(unitId ?? ''))) for (const id of lesson.vocabIds ?? []) introduced.set(id, [...introduced.get(id) ?? [], lesson.id]);
    for (const row of hangulVocabManifest) expect(introduced.get(row.id), row.id).toEqual([`ko:lesson:${row.lessonSlug}`]);
    expect([...introduced.keys()].sort()).toEqual(hangulVocabManifest.map(({ id }) => id).sort());
  });

  it('instantiates one vocabulary record per row, with RR, a stage claim and an example from the owning lesson', () => {
    expect(pack.vocab.filter(({ stageId }) => stageId === 'ko:stage:hangul')).toHaveLength(hangulVocabManifest.length);
    for (const row of hangulVocabManifest) {
      const record = pack.vocab.find(({ id }) => id === row.id)!;
      expect(record.headword).toBe(row.hangul);
      expect(record.glosses).toEqual(row.gloss);
      expect(record.fields).toEqual({ romanization: row.romanization });
      expect(record.stageId).toBe('ko:stage:hangul');
      expect(record.examples.length, row.id).toBeGreaterThanOrEqual(1);
      expect(record.examples.some(({ text }) => text.includes(row.hangul)), row.id).toBe(true);
      expect(record.review?.status).toBe('ai-draft');
    }
  });

  it('builds vocabulary without an owning lesson as a record without examples or stage', () => {
    const bare = vocabOf([]);
    expect(bare).toHaveLength(hangulVocabManifest.length + topik1VocabManifest.length + topik2VocabManifest.length + topik3VocabManifest.length);
    // TOPIK 1 rows carry their own example sentence; the Hangul rows take theirs from the owning lesson.
    for (const record of bare.filter(({ id }) => hangulVocabManifest.some((row) => row.id === id))) {
      expect(record.examples).toEqual([]);
      expect(record.stageId).toBeUndefined();
    }
  });
});
