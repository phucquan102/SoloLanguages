import { describe, expect, it } from 'vitest';
import type { ContentPack, Lesson, LessonBlock } from '@solo/content-schema';
import { checkTipStandard } from '@solo/content-schema/testing';
import pack from '../../src/content/index.ts';
import { koTipStandard, readingOnlyLessons } from '../../src/content/authoring-checks.ts';

const hangul = pack.lessons.filter(({ stageId }) => stageId === 'ko:stage:hangul');
const slugOf = (lesson: Lesson) => lesson.id.replace('ko:lesson:', '');
const tips = (lesson: Lesson) => lesson.blocks.filter((block): block is Extract<LessonBlock, { kind: 'tip' }> => block.kind === 'tip');
const variantsOf = (lesson: Lesson) => tips(lesson).map(({ variant }) => variant);
const textOf = (block: LessonBlock) => (block.kind === 'tip' ? Object.values(block.text).join(' ') : '');

describe('tip standard (guide A-Tips and D16) on the Hangul lessons', () => {
  it('passes the Korean tip check on all 29 lessons of H1 to H5', () => {
    expect(hangul).toHaveLength(29);
    expect(koTipStandard(pack)).toEqual([]);
  });

  it('gives every tip a variant, so no learner sees the generic label', () => {
    for (const lesson of hangul) for (const block of tips(lesson)) expect(block.variant, lesson.id).toBeDefined();
  });

  it('puts exactly one strategy tip last in every lesson, never more than one compare tip', () => {
    for (const lesson of hangul) {
      const variants = variantsOf(lesson);
      expect(variants.filter((variant) => variant === 'strategy'), lesson.id).toHaveLength(1);
      expect(lesson.blocks[lesson.blocks.length - 1], lesson.id).toMatchObject({ kind: 'tip', variant: 'strategy' });
      expect(variants.filter((variant) => variant === 'compare').length, lesson.id).toBeLessThanOrEqual(1);
      expect(variants.some((variant) => variant === 'pattern' || variant === 'mnemonic'), lesson.id).toBe(true);
    }
  });

  it('puts an articulation tip in every sound lesson and names the reading-only lessons explicitly', () => {
    for (const lesson of hangul) {
      const slug = slugOf(lesson);
      if (!readingOnlyLessons.has(slug)) expect(variantsOf(lesson), lesson.id).toContain('articulation');
    }
    expect([...readingOnlyLessons].every((slug) => hangul.some((lesson) => slugOf(lesson) === slug))).toBe(true);
  });

  it('keeps every strategy tip concrete: one or two actions after the lead-in, "Hôm nay làm hai việc" or the study-method intro', () => {
    for (const lesson of hangul) {
      const strategy = tips(lesson).find(({ variant }) => variant === 'strategy')!;
      const text = textOf(strategy);
      const bullets = text.split('\n').filter((line) => line.startsWith('• '));
      if (slugOf(lesson) === 'h1-vowels-basic') expect(text).toContain('Cách học tiếng Hàn trong SoloLanguages');
      else {
        expect(text, lesson.id).toContain('Hôm nay làm hai việc');
        expect(bullets.length, lesson.id).toBeGreaterThanOrEqual(1);
        expect(bullets.length, lesson.id).toBeLessThanOrEqual(2);
      }
    }
  });

  it('opens H1 with the learner-facing study method: five short bullets covering the mindset principles', () => {
    const strategy = tips(hangul[0]!).find(({ variant }) => variant === 'strategy')!;
    const bullets = textOf(strategy).split('\n').filter((line) => line.startsWith('• '));
    expect(bullets).toHaveLength(5);
    for (const bullet of bullets) expect(bullet.length, bullet).toBeLessThan(260);
    const text = textOf(strategy);
    for (const phrase of ['Hiểu logic trước, nhớ sau', 'Nghe trước khi đọc', 'cột chống tạm thời', 'bỏ dần từ bài H3', 'Tự kiểm tra', 'Sai là một phần của học', '25–30 phút']) {
      expect(text, phrase).toContain(phrase);
    }
  });

  it('hedges every compare tip with "gần" and never Vietnamises Korean spelling', () => {
    for (const lesson of hangul) {
      for (const block of tips(lesson).filter(({ variant }) => variant === 'compare')) {
        const text = textOf(block);
        expect(text, lesson.id).toMatch(/gần|không dùng thanh điệu/u);
        expect(text, lesson.id).not.toMatch(/gô-gi|ca-phê|ra-đi-ô/u);
        expect(text, lesson.id).not.toMatch(/giống hệt|hoàn toàn như|chính xác là “/u);
      }
    }
  });

  it('teaches the Hangul design logic where it applies: speech organs, stroke addition, doubling, vowel elements', () => {
    const lessonTips = (slug: string) => tips(hangul.find((lesson) => slugOf(lesson) === slug)!).map(textOf).join(' ');
    expect(lessonTips('h1-vowels-basic')).toMatch(/chấm.*trời.*ㅡ.*đất.*ㅣ.*người/su);
    expect(lessonTips('h1-vowels-y')).toContain('hai nét ngắn');
    expect(lessonTips('h1-consonants-nasal')).toContain('ㄴ mô phỏng');
    expect(lessonTips('h1-consonants-nasal')).toContain('ㅁ mô phỏng');
    expect(lessonTips('h1-consonants-plain')).toContain('ㄱ mô phỏng');
    expect(lessonTips('h1-consonants-plain')).toContain('ㅅ mô phỏng');
    expect(lessonTips('h1-consonants-plain')).toContain('ㅇ mô phỏng');
    expect(lessonTips('h2-aspirated')).toContain('ㄱ → ㅋ');
    expect(lessonTips('h2-tense')).toContain('gấp đôi');
  });

  it('teaches the H5 sound changes as patterns, with an articulation tip in the three liaison / nasal lessons', () => {
    const lessonTips = (slug: string) => tips(hangul.find((lesson) => slugOf(lesson) === slug)!).map(textOf).join(' ');
    expect(lessonTips('h5-liaison')).toContain('trượt sang chỗ ㅇ');
    expect(lessonTips('h5-h-weak')).toContain('ㅎ thì câm');
    expect(lessonTips('h5-nasal-chunks')).toContain('ㅂ + 니 → [ㅁ니]');
    for (const slug of ['h5-liaison', 'h5-h-weak', 'h5-nasal-chunks']) expect(variantsOf(hangul.find((lesson) => slugOf(lesson) === slug)!), slug).toContain('articulation');
    for (const slug of ['h5-greetings', 'h5-sentence-reading', 'h5-dictation']) expect(readingOnlyLessons.has(slug), slug).toBe(true);
  });

  it('teaches the tissue / hand test: plain light, aspirated strong puff, tense tight throat without puff', () => {
    expect(tips(hangul.find((lesson) => slugOf(lesson) === 'h2-aspirated')!).map(textOf).join(' ')).toContain('luồng hơi mạnh');
    const tenseText = tips(hangul.find((lesson) => slugOf(lesson) === 'h2-tense')!).map(textOf).join(' ');
    expect(tenseText).toContain('siết');
    expect(tenseText).toContain('không có hơi');
  });

  it('really fails on a lesson without a strategy tip, with the strategy not last, or with two compare tips', () => {
    const copy = structuredClone(pack) as unknown as { lessons: { id: string; blocks: LessonBlock[] }[] };
    const first = copy.lessons[1]!;
    const strategy = first.blocks.pop()!;
    expect(koTipStandard(copy as unknown as ContentPack).some(({ message }) => message.includes('exactly one strategy'))).toBe(true);
    first.blocks.splice(1, 0, strategy);
    expect(koTipStandard(copy as unknown as ContentPack).some(({ message }) => message.includes('must be the last block'))).toBe(true);
    first.blocks.splice(1, 1);
    first.blocks.push({ kind: 'tip', text: { vi: 'x' }, variant: 'compare' }, { kind: 'tip', text: { vi: 'y' }, variant: 'compare' }, strategy);
    expect(koTipStandard(copy as unknown as ContentPack).some(({ message }) => message.includes('compare tips'))).toBe(true);
  });

  it('fails a sound lesson that lacks an articulation tip, and a lesson without any pattern or mnemonic', () => {
    const copy = structuredClone(pack) as unknown as { lessons: { id: string; blocks: LessonBlock[] }[] };
    const sound = copy.lessons.find((lesson) => lesson.id === 'ko:lesson:h2-aspirated')!;
    sound.blocks = sound.blocks.filter((block) => !(block.kind === 'tip' && block.variant === 'articulation'));
    expect(koTipStandard(copy as unknown as ContentPack).some(({ message }) => message.includes('articulation'))).toBe(true);
    const plain = copy.lessons.find((lesson) => lesson.id === 'ko:lesson:h2-tense')!;
    plain.blocks = plain.blocks.filter((block) => !(block.kind === 'tip' && (block.variant === 'pattern' || block.variant === 'mnemonic')));
    expect(koTipStandard(copy as unknown as ContentPack).some(({ message }) => message.includes('pattern or mnemonic'))).toBe(true);
  });

  it('is the generic check with the Korean sound-lesson rule: a reading-only lesson needs no articulation', () => {
    const readingOnly = hangul.find((lesson) => slugOf(lesson) === 'h2-cv-reading')!;
    expect(variantsOf(readingOnly)).not.toContain('articulation');
    expect(checkTipStandard({ lessons: [readingOnly] })).toEqual([]);
    expect(checkTipStandard({ lessons: [readingOnly] }, { requireArticulation: () => true })).toHaveLength(1);
  });
});
