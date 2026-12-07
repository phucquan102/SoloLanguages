import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createGrader, createMemoryStorage, createProgressStore, progressReducer } from '@solo/core';
import type { ModuleGrade, Progress } from '@solo/core';
import { LessonPlayer } from '../src/components/LessonPlayer.tsx';
import { NearMissNote } from '../src/components/NearMissNote.tsx';
import { buildEntries } from '../src/catalog.tsx';
import { click, COURSE, LANG, lesson, makeModule, makePack, renderApp, typed } from './fixtures.tsx';

const nudge = { kind: 'nudge', message: { vi: 'Đúng nghĩa! Câu đầy đủ là: 저는 학생이에요.' } } as const;
const note = { kind: 'note', message: { vi: 'Chính tả chuẩn là 예요.' } } as const;
/** "near" is accepted with a nudge, "typo" is wrong with a note, "hello"/"ok" are plain answers. */
const grade: ModuleGrade = (input, question) => {
  if (question.kind === 'choice') return { correct: input === question.correctIndex };
  if (input === 'near') return { correct: true, feedback: nudge };
  if (input === 'typo') return { correct: false, feedback: note };
  return { correct: input === 'hello' || input === 'ok' };
};
const grader = createGrader({ grade, textTools: { compareAnswer: () => ({ correct: false }) } });
const answer = (value: string) => {
  act(() => { fireEvent.change(screen.getByRole('textbox'), { target: { value } }); });
  click('Kiểm tra');
};

describe('near-miss feedback in lessons', () => {
  const player = () => render(<LessonPlayer lesson={lesson('n', [], [typed('q', ['hello'])])} lang="xx" grader={grader} title="T" onComplete={() => {}} done={null} />);

  it('accepted near miss: "Đúng rồi" with a soft nudge box, and the learner can go on', () => {
    player();
    click('Bắt đầu luyện');
    answer('near');
    const box = document.querySelector('.feedback-correct')!;
    expect(box.textContent).toContain('Đúng rồi.');
    expect(box.querySelector('.near-miss-nudge')?.textContent).toBe(nudge.message.vi);
    expect(screen.getByRole('button', { name: 'Xem kết quả' })).toBeTruthy();
  });

  it('wrong near miss: the note shows at once on the first attempt, without the explanation (which would give the answer away)', () => {
    player();
    click('Bắt đầu luyện');
    answer('typo');
    const box = document.querySelector('.feedback-wrong')!;
    expect(box.querySelector('.near-miss-note')?.textContent).toBe(note.message.vi);
    expect(box.textContent).not.toContain('Giải thích q');
    expect(box.textContent).not.toContain('hello');
    click('Thử lại');
    expect(document.querySelector('.near-miss')).toBeNull();
    answer('hello');
    expect(document.querySelector('.near-miss')).toBeNull(); // a plain correct answer has no note
  });

  it('a plain wrong answer has no note, and a module without feedback is unaffected', () => {
    player();
    click('Bắt đầu luyện');
    answer('nope');
    expect(document.querySelector('.feedback-wrong')).toBeTruthy();
    expect(document.querySelector('.near-miss')).toBeNull();
  });
});

describe('NearMissNote', () => {
  it('renders nothing without feedback or without text, and falls back to the first locale', () => {
    const { container, rerender } = render(<NearMissNote feedback={undefined} />);
    expect(container.textContent).toBe('');
    rerender(<NearMissNote feedback={{ kind: 'note', message: { en: 'Only English' } }} />);
    expect(container.textContent).toBe('Only English');
  });
});

describe('near-miss feedback in the Daily Test', () => {
  const catalog = () => ({ entries: buildEntries(makeModule(), makePack(), { 'course.c1': 'Khóa thử', 'skill.vocabulary': 'Từ vựng' }, grade), upcoming: [], issues: [] });
  function readyStorage() {
    const storage = createMemoryStorage();
    const store = createProgressStore(storage);
    const scope = { language: LANG, course: COURSE };
    let progress: Progress = store.loadProgress(scope).value;
    for (const [id, xp, lessonId] of [['m1', 10, 'l1'], ['m2', 15, 'l2']] as const) {
      progress = progressReducer(progress, { type: 'lesson-completed', lessonId, quest: { id, xp, lessonIds: [lessonId] }, at: '2026-01-05' });
    }
    store.saveProgress(scope, progress);
    return storage;
  }

  it('holds an answer that has feedback until it is read, then counts it as graded', async () => {
    const storage=readyStorage(),data=catalog();
    const first=renderApp(`/learn/${LANG}/${COURSE}/test/t1`, { storage, catalog:data });
    await screen.findByText('Trả lời từng câu một', { exact: false });
    for (const right of ['p', 'q', 'p']) { act(() => { fireEvent.click(screen.getByLabelText(right)); }); click('Câu tiếp theo'); }
    act(() => { fireEvent.change(screen.getByRole('textbox'), { target: { value: 'near' } }); });
    click('Nộp bài');
    first.unmount();renderApp(`/learn/${LANG}/${COURSE}/test/t1`,{storage,catalog:data});await screen.findByText('Câu 4/4');
    expect((screen.getByRole('textbox')as HTMLInputElement).value).toBe('near');
    expect((screen.getByRole('textbox')as HTMLInputElement).readOnly).toBe(true);
    expect(document.querySelector('.near-miss-nudge')?.textContent).toBe(nudge.message.vi);
    expect(screen.queryByText('Kết quả: 4/4 câu đúng (100%)')).toBeNull(); // not finished until the learner continues
    click('Nộp bài');
    expect(await screen.findByText('Kết quả: 4/4 câu đúng (100%)')).toBeTruthy();
  });
});
