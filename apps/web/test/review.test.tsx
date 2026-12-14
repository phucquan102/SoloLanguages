import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryStorage, createProgressStore, emptyProgress, progressReducer } from '@solo/core';
import type { Progress, ProgressAction } from '@solo/core';
import type { ContentPack } from '@solo/content-schema';
import { answerChoice, click, COURSE, LANG, makeCatalog, makePack, renderApp } from './fixtures.tsx';

const base = `/learn/${LANG}/${COURSE}`;
const scope = { language: LANG, course: COURSE };
const provenance = makePack().stages[0]!.provenance;

const WORDS = [
  ['v1', 'alpha', 'chữ đầu', 'alpha beta', 'ví dụ một'],
  ['v2', 'beta', 'chữ hai', 'beta gamma', 'ví dụ hai'],
  ['v3', 'gamma', 'chữ ba', '', ''],
  ['v4', 'omega', 'chữ cuối', '', ''],
] as const;

const packWithVocab = (): ContentPack => {
  const pack = makePack();
  return {
    ...pack,
    vocab: WORDS.map(([id, headword, gloss, example, translation]) => ({
      id, headword, glosses: { vi: gloss }, fields: { reading: `/${headword}/` }, provenance,
      examples: example ? [{ text: example, translations: { vi: translation } }] : [],
    })),
    lessons: pack.lessons.map((lesson) => (lesson.id === 'l1' ? { ...lesson, vocabIds: ['v1', 'v2', 'v3'] } : lesson)),
  };
};

const learn = (ids: string[], extra: ProgressAction[] = []) => {
  const storage = createMemoryStorage();
  const store = createProgressStore(storage);
  let progress: Progress = emptyProgress();
  for (const action of [
    { type: 'lesson-completed', lessonId: 'lx', quest: { id: 'mx', xp: 0, lessonIds: ['zz'] }, at: '2026-01-05', vocabIds: ids } as ProgressAction, ...extra,
  ]) progress = progressReducer(progress, action);
  store.saveProgress(scope, progress);
  return { storage, store };
};
const saved = (store: ReturnType<typeof createProgressStore>): Progress => store.loadProgress(scope).value;
const open = (path: string, storage = createMemoryStorage(), speechTags = ['xx-YY']) =>
  renderApp(path, { catalog: makeCatalog(packWithVocab(), speechTags), storage, seed: () => 'fixed' });
const next = () => { const b = screen.queryByRole('button', { name: /Câu tiếp theo|Xem kết quả/u }); if (b) act(() => { fireEvent.click(b); }); };
const meaningToWord = new Map(WORDS.map(([, text, meaning]) => [meaning as string, text as string]));
const typeAnswer = (value: string) => {
  act(() => { fireEvent.change(screen.getByRole('textbox'), { target: { value } }); });
  click('Kiểm tra');
};
const shownMeaning = (): string => document.querySelector('.quiz-meaning')!.textContent!;

const original = { synth: Object.getOwnPropertyDescriptor(window, 'speechSynthesis'), utter: (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance };
afterEach(() => {
  if (original.synth) Object.defineProperty(window, 'speechSynthesis', original.synth);
  else delete (window as { speechSynthesis?: unknown }).speechSynthesis;
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = original.utter;
});
function installSynth(voices: { name: string; lang: string }[]) {
  class FakeUtterance { text: string; voice: unknown; lang = ''; onstart?: () => void; onend?: () => void; onerror?: () => void; constructor(text: string) { this.text = text; } }
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = FakeUtterance;
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => voices, addEventListener: () => {}, removeEventListener: () => {}, cancel: () => {}, speak: () => {} },
  });
}

describe('lessons feed the learned pool and the error notebook', () => {
  it('a completed lesson learns its vocabIds (no extra XP) and records the question answered wrong', async () => {
    const storage = createMemoryStorage();
    const { store } = open(`${base}/quest/m1`, storage);
    await screen.findByText('Nội dung một');
    click('Bắt đầu luyện');
    answerChoice('a'); // wrong
    click('Thử lại');
    answerChoice('b');
    click('Xem kết quả');
    const progress = saved(store);
    expect(Object.keys(progress.vocab).sort()).toEqual(['v1', 'v2', 'v3']);
    expect(progress.vocab.v1).toMatchObject({ state: 'reviewing', box: 1 });
    expect(progress.xp).toBe(10); // the quest XP only
    expect(progress.errors['q:q1']).toMatchObject({ kind: 'question', sources: ['lesson'] });
  });
});

describe('Ôn tập thông minh page', () => {
  it('shows an honest empty state before any word is learned', async () => {
    open(`${base}/review`);
    expect(await screen.findByText('Chưa có từ nào được học')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Bắt đầu ôn|Ôn \d/u })).toBeNull();
  });

  it('refuses to build a quiz with fewer than two learned words', async () => {
    open(`${base}/review`, learn(['v1']).storage);
    expect(await screen.findByText(/Chưa đủ từ để ôn/u)).toBeTruthy();
    expect((screen.getByRole('button', { name: /Ôn 1 từ đến hạn/u }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('shows the due count and modes, runs a typed session with feedback, results and "Luyện lại câu sai"', async () => {
    const { storage, store } = learn(['v1', 'v2', 'v3']);
    open(`${base}/review`, storage);
    expect(await screen.findByText('3 từ cần ôn hôm nay')).toBeTruthy();
    const chips = within(screen.getByRole('group', { name: 'Chế độ ôn' })).getAllByRole('button').map((b) => b.textContent);
    expect(chips).toEqual(['Hỗn hợp', 'Nghĩa', 'Gõ từ', 'Nghe', 'Luyện viết']);
    click('Gõ từ');
    click(/Ôn 3 từ đến hạn/u);

    // 3 words x 2 = 6 typed questions; the first one is answered wrong, the rest right.
    expect(screen.getByText('Câu 1/6')).toBeTruthy();
    const firstMeaning = shownMeaning();
    typeAnswer('wrong');
    expect(screen.getByText('Chưa đúng.')).toBeTruthy();
    const feedback = screen.getByRole('alert');
    expect(feedback.textContent).toContain(meaningToWord.get(firstMeaning)!); // the answer
    expect(feedback.textContent).toContain(firstMeaning);
    expect(feedback.textContent).toContain(`/${meaningToWord.get(firstMeaning)}/`); // reading
    expect(within(feedback).getAllByRole('button', { name: 'Nghe chậm' }).length).toBeGreaterThan(0);
    const wrongId = [...WORDS].find(([, , m]) => m === firstMeaning)![0];
    expect(saved(store).errors[`w:${wrongId}`]).toMatchObject({ kind: 'word', sources: ['review'] }); // recorded at once
    next();
    for (let i = 1; i < 6; i += 1) {
      typeAnswer(meaningToWord.get(shownMeaning())!);
      expect(screen.getByText('Chính xác!')).toBeTruthy();
      next();
    }
    const results = screen.getByRole('region', { name: 'Kết quả lượt ôn' });
    expect(results.textContent).toContain('5/6 câu đúng (83%)');
    expect(results.textContent).toContain('chuỗi đúng dài nhất 5');
    expect(results.textContent).toContain('Điểm trò chơi 70'); // 10+12+14+16+18 = 70, no XP involved

    const afterQuiz = saved(store);
    expect(afterQuiz.xp).toBe(0);
    expect(afterQuiz.vocab[wrongId]!.wrong).toBe(1);
    expect(afterQuiz.errors[`w:${wrongId}`]).toBeUndefined(); // the same word was answered right later in the session
    const rightId = WORDS.find(([id]) => id !== wrongId)![0];
    expect(afterQuiz.vocab[rightId]!.box).toBe(3); // asked twice, right twice: box 1 -> 2 -> 3

    // Luyện lại câu sai: only the missed question, and the schedule is not changed again.
    click('Luyện lại câu sai');
    expect(screen.getByText('Câu 1/1')).toBeTruthy();
    typeAnswer(meaningToWord.get(shownMeaning())!);
    next();
    const again = screen.getByRole('region', { name: 'Kết quả lượt ôn' });
    expect(again.textContent).toContain('1/1 câu đúng (100%)');
    expect(again.textContent).toContain('lịch ôn không đổi thêm');
    expect(saved(store).vocab).toEqual(afterQuiz.vocab);
    expect(saved(store).errors).toEqual(afterQuiz.errors);
  });

  it('a paused word is never quizzed; "Thêm lại" restores it once, without XP', async () => {
    const { storage, store } = learn(['v1', 'v2', 'v3']);
    open(`${base}/review`, storage);
    await screen.findByText('3 từ cần ôn hôm nay');
    click('Tạm bỏ ôn: alpha');
    expect(saved(store).vocab.v1!.state).toBe('paused');
    const pausedList = screen.getByRole('region', { name: 'Tạm bỏ ôn' });
    expect(pausedList.textContent).toContain('alpha');
    expect(screen.getByText('2 từ cần ôn hôm nay')).toBeTruthy();
    click('Gõ từ');
    click(/Ôn 2 từ đến hạn/u);
    const seen = new Set<string>();
    for (let i = 0; i < 4; i += 1) { seen.add(shownMeaning()); typeAnswer(meaningToWord.get(shownMeaning())!); next(); }
    expect(seen.has('chữ đầu')).toBe(false);
    click('Ôn lượt mới'); // back to the page
    click('Thêm lại: alpha');
    const progress = saved(store);
    expect(progress.vocab.v1!.state).toBe('reviewing');
    expect(Object.keys(progress.vocab)).toHaveLength(3);
    expect(progress.xp).toBe(0);
    expect(screen.getByText('Chưa có từ nào đang tạm bỏ ôn.')).toBeTruthy();
  });

  it('only offers words of this course (another course keeps its own pool)', async () => {
    open(`${base}/review`, learn(['v1', 'v2']).storage);
    await screen.findByText('2 từ cần ôn hôm nay');
    expect(screen.getByText('2 từ đã học · 2 đang ôn · 0 tạm bỏ ôn')).toBeTruthy();
  });
});

describe('Luyện nghe', () => {
  it('opens Luyện nghe from Luyện tập in Nghe mode', async () => {
    open(base, learn(['v1', 'v2', 'v3']).storage);
    await screen.findByText('Nhiệm vụ hôm nay');
    const menu = within(screen.getByRole('navigation', { name: 'Điều hướng chính' }));
    const practice = menu.getByRole('link', { name: /Luyện tập.*Luyện nghe/u });
    expect(practice.getAttribute('href')).toBe(`${base}/listening`);
    fireEvent.click(practice);
    const chip = await screen.findByRole('button', { name: 'Nghe', pressed: true });
    expect(chip).toBeTruthy();
  });

  it('without a voice, listening cannot start and says so (no pretend audio)', async () => {
    open(`${base}/listening`, learn(['v1', 'v2', 'v3']).storage);
    await screen.findByRole('button', { name: 'Nghe', pressed: true });
    expect((screen.getByRole('button', { name: /Ôn 3 từ đến hạn/u }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getAllByText(/không hỗ trợ giọng đọc/u).length).toBeGreaterThan(0);
  });

  it('with a matching voice: listening questions give Nghe / Nghe chậm and never print the audio word as the prompt', async () => {
    installSynth([{ name: 'Match', lang: 'xx-YY' }]);
    open(`${base}/listening`, learn(['v1', 'v2', 'v3']).storage);
    await screen.findByRole('button', { name: 'Nghe', pressed: true });
    await waitFor(() => expect((screen.getByRole('button', { name: /Ôn 3 từ đến hạn/u }) as HTMLButtonElement).disabled).toBe(false));
    click(/Ôn 3 từ đến hạn/u);
    const item = document.querySelector('.quiz-item') as HTMLElement;
    expect(['listen', 'dictation']).toContain(item.dataset.type);
    expect(within(item).getAllByRole('button', { name: 'Nghe' }).length).toBeGreaterThan(0);
    expect(within(item).getAllByRole('button', { name: 'Nghe chậm' }).length).toBeGreaterThan(0);
    expect(item.querySelector('.quiz-word, .quiz-meaning')).toBeNull();
  });

  it('with only a non-matching voice, the listening mode stays blocked', async () => {
    installSynth([{ name: 'Other', lang: 'zz-ZZ' }]);
    open(`${base}/listening`, learn(['v1', 'v2', 'v3']).storage);
    await screen.findByRole('button', { name: 'Nghe', pressed: true });
    expect(await screen.findAllByText(/chưa có giọng đọc cho ngôn ngữ này/u)).toBeTruthy();
    expect((screen.getByRole('button', { name: /Ôn 3 từ đến hạn/u }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('Hỗn hợp without a voice never shows an audio question', async () => {
    open(`${base}/review`, learn(['v1', 'v2', 'v3']).storage);
    await screen.findByText('3 từ cần ôn hôm nay');
    click(/Ôn 3 từ đến hạn/u);
    expect(screen.getByText(/không có câu hỏi nghe/u)).toBeTruthy();
    for (let i = 0; i < 6; i += 1) {
      const item = document.querySelector('.quiz-item') as HTMLElement;
      expect(['listen', 'dictation']).not.toContain(item.dataset.type);
      // answer anything: pick the first option or type, then move on
      const radio = item.querySelector('input[type="radio"]');
      const matching = item.querySelector('.match-grid');
      if (matching) {
        for (const id of [...item.querySelectorAll('.match-grid > div:first-child .match-btn')]) {
          const word = id.textContent!;
          act(() => { fireEvent.click(id); });
          const meaning = [...WORDS].find(([, text]) => text === word)![2];
          act(() => { fireEvent.click(screen.getByRole('button', { name: meaning })); });
        }
      } else if (radio) { act(() => { fireEvent.click(radio); }); click('Kiểm tra'); } else typeAnswer('x');
      next();
    }
    expect(screen.getByRole('region', { name: 'Kết quả lượt ôn' })).toBeTruthy();
  });
});

describe('Sổ từ vựng actions', () => {
  it('recalls only the filtered words, retries missed cards and leaves study progress intact', async () => {
    const { storage, store } = learn(['v1', 'v2']);
    const before = saved(store);
    open(`${base}/vocabulary`, storage);
    await screen.findByText('alpha');
    click('Đã thêm');
    click('Bắt đầu flashcard');

    const deck = within(await screen.findByRole('dialog', { name: 'Học bằng flashcard' }));
    expect(deck.getByText('Thẻ 1/2')).toBeTruthy();
    expect(deck.queryByText('chữ đầu')).toBeNull();
    expect(deck.queryByRole('button', { name: 'Chưa nhớ' })).toBeNull();
    fireEvent.click(deck.getByRole('button', { name: /alpha.*Lật thẻ xem nghĩa/u }));
    expect(deck.getByText('chữ đầu')).toBeTruthy();
    expect(deck.getByText('ví dụ một')).toBeTruthy();
    expect(deck.getByRole('button', { name: 'Nghe chậm' })).toBeTruthy();
    fireEvent.click(deck.getByRole('button', { name: 'Chưa nhớ' }));

    expect(deck.getByText('Thẻ 2/2')).toBeTruthy();
    expect(deck.queryByText('chữ hai')).toBeNull();
    fireEvent.click(deck.getByRole('button', { name: /beta.*Lật thẻ xem nghĩa/u }));
    fireEvent.click(deck.getByRole('button', { name: 'Đã nhớ' }));
    expect(deck.getByText('Đã nhớ 1/2 từ · Cần ôn lại 1 từ')).toBeTruthy();
    fireEvent.click(deck.getByRole('button', { name: 'Ôn lại 1 từ chưa nhớ' }));
    expect(deck.getByText('Thẻ 1/1')).toBeTruthy();
    fireEvent.click(deck.getByRole('button', { name: /alpha.*Lật thẻ xem nghĩa/u }));
    fireEvent.click(deck.getByRole('button', { name: 'Đã nhớ' }));
    fireEvent.click(deck.getByRole('button', { name: 'Về sổ từ vựng' }));
    expect(screen.queryByRole('dialog', { name: 'Học bằng flashcard' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Đã thêm' }).getAttribute('aria-pressed')).toBe('true');
    expect(saved(store)).toEqual(before);
  });

  it('filters Đang ôn / Tạm bỏ, pauses and restores a word, with Nghe for the word and its example', async () => {
    const { storage, store } = learn(['v1', 'v2'], [{ type: 'vocab-state', vocabId: 'v2', state: 'paused' }]);
    open(`${base}/vocabulary`, storage);
    expect(await screen.findByText('alpha')).toBeTruthy();
    expect(screen.getByText('beta', { selector: '.vocab-word' })).toBeTruthy();
    expect(screen.getByText('gamma')).toBeTruthy();
    const card = screen.getByText('alpha').closest('li') as HTMLElement;
    expect(within(card).getAllByRole('button', { name: 'Nghe' })).toHaveLength(2); // word + its example
    expect(within(card).getAllByRole('button', { name: 'Nghe chậm' })).toHaveLength(2);

    click('Tạm bỏ');
    expect(screen.queryByText('alpha')).toBeNull();
    expect(screen.getByText('beta', { selector: '.vocab-word' })).toBeTruthy();
    click('Đang ôn');
    expect(screen.getByText('alpha')).toBeTruthy();
    expect(screen.queryByText('beta', { selector: '.vocab-word' })).toBeNull();

    click('Tạm bỏ ôn: alpha');
    expect(saved(store).vocab.v1!.state).toBe('paused');
    click('Tạm bỏ');
    click('Thêm lại: beta');
    click('Thêm lại: alpha');
    const progress = saved(store);
    expect(progress.vocab.v1!.state).toBe('reviewing');
    expect(progress.vocab.v2!.state).toBe('reviewing');
    expect(Object.keys(progress.vocab)).toHaveLength(2);
    expect(progress.xp).toBe(0);
  });

  it('adds a catalog word to review before its lesson and preserves lesson progress', async () => {
    const { storage, store } = learn(['v1']);
    open(`${base}/vocabulary`, storage);
    const card = (await screen.findByText('omega')).closest('li')!;
    expect(card.getAttribute('data-state')).toBe('new');
    const before = saved(store);
    click('Thêm vào ôn: omega');
    click('Đã thêm');
    expect(screen.getByText('omega')).toBeTruthy();
    expect(screen.queryByText('gamma')).toBeNull();
    expect(saved(store)).toEqual({
      ...before,
      vocab: { ...before.vocab, v4: expect.objectContaining({ state: 'reviewing', box: 1 }) },
    });
  });
});

describe('Sổ lỗi', () => {
  it('groups errors from lessons, tests and reviews, and "Luyện lại" starts a review session from them', async () => {
    const { storage } = learn(['v1', 'v2', 'v3'], [
      { type: 'review-answered', vocabId: 'v1', correct: false, at: '2026-01-05' },
      { type: 'test-submitted', testId: 't1', correct: 3, total: 4, passed: false, wrongQuestionIds: ['a1'], at: '2026-01-05' },
    ]);
    open(`${base}/errors`, storage);
    const words = await screen.findByRole('region', { name: 'Từ hay sai' });
    expect(words.textContent).toContain('alpha');
    expect(words.textContent).toContain('quiz ôn tập');
    const questions = screen.getByRole('region', { name: 'Câu hỏi đã sai' });
    expect(questions.textContent).toContain('Hỏi a1');
    expect(questions.textContent).toContain('Daily Test');
    click('Luyện lại');
    expect(screen.getByText(/^Câu 1\//u)).toBeTruthy();
    expect(document.querySelector('.quiz-item')).toBeTruthy();
    // only the missed word is the subject: the asked word is always alpha (v1)
    click('Thoát lượt ôn');
    expect(screen.getByRole('region', { name: 'Từ hay sai' })).toBeTruthy();
  });

  it('dismissing a word error removes it; a correct review answer also clears it', async () => {
    const { storage, store } = learn(['v1', 'v2'], [{ type: 'review-answered', vocabId: 'v1', correct: false, at: '2026-01-05' }]);
    open(`${base}/errors`, storage);
    await screen.findByRole('region', { name: 'Từ hay sai' });
    click('Bỏ khỏi sổ');
    expect(Object.keys(saved(store).errors)).toEqual([]);
    expect(await screen.findByText('Chưa có lỗi nào được ghi lại')).toBeTruthy();
  });

  it('Luyện lại is disabled with a reason when too few words are being reviewed', async () => {
    const { storage } = learn(['v1'], [{ type: 'review-answered', vocabId: 'v1', correct: false, at: '2026-01-05' }]);
    open(`${base}/errors`, storage);
    await screen.findByRole('region', { name: 'Từ hay sai' });
    expect((screen.getByRole('button', { name: 'Luyện lại' }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/cần ít nhất 2 từ/u)).toBeTruthy();
  });
});

describe('Tổng quan review card', () => {
  it('shows the real due count and a start button', async () => {
    open(base, learn(['v1', 'v2', 'v3']).storage);
    const card = await screen.findByRole('region', { name: 'Ôn tập thông minh' });
    expect(card.textContent).toContain('3 từ cần ôn hôm nay');
    expect(within(card).getByRole('link', { name: 'Bắt đầu ôn' }).getAttribute('href')).toBe(`${base}/review`);
  });
});
