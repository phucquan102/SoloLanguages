import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createGrader } from '@solo/core';
import { Inline, plainInline } from '../src/components/Inline.tsx';
import { ReadingSupport } from '../src/components/ReadingSupport.tsx';
import { LessonPlayer } from '../src/components/LessonPlayer.tsx';
import {QuestionView} from '../src/components/QuestionView.tsx';
import { answerChoice, answerTyped, choice, click, lesson, typed } from './fixtures.tsx';

const grader = createGrader({ textTools: { compareAnswer: (input, accepted) => ({ correct: accepted.includes(input.trim().toLowerCase()) }) } });

const allBlocks = lesson('lx', [
  { kind: 'objective', text: { vi: 'Mục tiêu bài' } },
  { kind: 'text', text: 'Đoạn văn thuần' },
  { kind: 'explanation', text: { vi: 'Lời giải thích' }, pattern: 'A + B' },
  { kind: 'example', text: 'target text', translations: { vi: 'Bản dịch' }, transcription: '/tɑː/' },
  { kind: 'mistake', wrong: 'bad form', right: 'good form', note: { vi: 'Ghi chú lỗi' } },
  { kind: 'tip', text: { vi: 'Mẹo nhỏ' } },
  { kind: 'hologram', text: { vi: 'Khối lạ có chữ' } } as never,
  { kind: 'hologram' } as never,
  { kind: 'mistake' } as never, // malformed known kind
  null as never,
], [choice('q1', ['a', 'b'], 1), typed('q2', ['hello'])]);

const feedback = () => document.querySelector('.feedback') as HTMLElement;

function setup(onComplete = vi.fn()) {
  render(<LessonPlayer lesson={allBlocks} lang="xx" grader={grader} title="Bài thử" onComplete={onComplete} done={<p>Nút kết thúc</p>} />);
  return onComplete;
}

describe('LessonPlayer: Học', () => {
  it('renders every block kind from the content schema', () => {
    setup();
    for (const text of ['Mục tiêu bài', 'Đoạn văn thuần', 'Lời giải thích', 'A + B', 'target text', 'Bản dịch', '/tɑː/', 'bad form', 'good form', 'Ghi chú lỗi', 'Mẹo nhỏ']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
  });
  it('falls back safely for unknown or malformed blocks and never crashes', () => {
    setup();
    expect(screen.getByText('Khối lạ có chữ')).toBeTruthy(); // text of the unknown block is still shown
    expect(screen.getAllByText(/chưa hiển thị được/u).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('button', { name: 'Bắt đầu luyện' })).toBeTruthy();
  });
});

describe('LessonPlayer: Luyện -> Hoàn thành', () => {
  it('wrong answer shows the explanation and needs a retry; no completion until all correct', () => {
    const onComplete = setup();
    click('Bắt đầu luyện');
    answerChoice('a'); // wrong, first attempt: no explanation (it may reveal the answer)
    expect(feedback().textContent).toContain('Chưa đúng');
    expect(feedback().textContent).not.toContain('Giải thích q1');
    expect(feedback().textContent).toContain('Câu trả lời của bạn');
    expect(feedback().querySelector('dd')?.textContent).toBe('a');
    expect(document.activeElement).toBe(feedback());
    const comparison = screen.getByText('Xem đáp án và đối chiếu').closest('details')!;
    comparison.open = true;
    fireEvent(comparison, new Event('toggle'));
    expect(feedback().textContent).toContain('Giải thích q1');
    expect([...feedback().querySelectorAll('dd')].map((answer) => answer.textContent)).toEqual(['a', 'b']);
    expect(screen.getByRole('button', { name: 'Xem lại bài học' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Câu tiếp theo/u })).toBeNull();
    click('Thử lại');
    expect(document.querySelector('.feedback')).toBeNull();
    answerChoice('b'); // correct
    expect(feedback().textContent).toContain('Đúng rồi');
    expect(onComplete).not.toHaveBeenCalled();
    click('Câu tiếp theo');
    answerTyped('nope');
    expect(feedback().textContent).not.toContain('Giải thích q2');
    click('Thử lại');
    answerTyped('nope again'); // second wrong: explanation appears and stays during the retry
    expect(feedback().textContent).toContain('Giải thích q2');
    click('Thử lại');
    expect(document.body.textContent).toContain('Giải thích q2');
    answerTyped(' Hello ');
    click('Xem kết quả');
    expect(screen.getByText('Bạn đã hoàn thành bài học')).toBeTruthy();
    expect(screen.getByText('Nút kết thúc')).toBeTruthy();
    expect(screen.getByText('Số lần trả lời sai: 3.')).toBeTruthy();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ lessonId: 'lx', mistakes: 3, wrongQuestionIds: ['q1', 'q2'], answers: [{ questionId: 'q1', input: 1 }, { questionId: 'q2', input: ' Hello ' }] });
  });
  it('does not let a blank typed answer or an unselected choice be submitted', () => {
    setup();
    click('Bắt đầu luyện');
    expect((screen.getByRole('button', { name: 'Kiểm tra' }) as HTMLButtonElement).disabled).toBe(true);
    act(() => { fireEvent.click(screen.getByLabelText('b')); });
    answerChoice('b');
    click('Câu tiếp theo');
    act(() => { fireEvent.change(screen.getByRole('textbox'), { target: { value: '   ' } }); });
    expect((screen.getByRole('button', { name: 'Kiểm tra' }) as HTMLButtonElement).disabled).toBe(true);
  });
  it('lets the learner go back to the lesson text while practising', () => {
    setup();
    click('Bắt đầu luyện');
    answerChoice('a');
    click('Xem lại bài học');
    expect(screen.getByText('Mục tiêu bài')).toBeTruthy();
  });
  it('a lesson without questions completes straight away', () => {
    const onComplete = vi.fn();
    render(<LessonPlayer lesson={lesson('empty', [{ kind: 'text', text: 'x' }], [])} lang="xx" grader={grader} title="T" onComplete={onComplete} done={null} />);
    click('Xem kết quả');
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe('draft badge and IME', () => {
  it('does not overwrite native Vietnamese composition with an older value when the parent rerenders',()=>{
    const q={...typed('telex',['ư']),answerInput:{lang:'vi'}},submit=vi.fn();
    const props={question:q,lang:'xx',locked:false,submitLabel:'Kiểm tra',listening:false,seed:'stable',initialInput:'u',onSubmit:submit};
    const view=render(<QuestionView {...props}/>);const input=screen.getByRole('textbox')as HTMLInputElement;
    fireEvent.compositionStart(input);
    // The OS updates the native text before delivering its final input/compositionend event.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,'ư');
    view.rerender(<QuestionView {...props}><p>Parent autosave rerender</p></QuestionView>);
    expect(input.value).toBe('ư');fireEvent.compositionEnd(input,{data:'ư'});click('Kiểm tra');expect(submit).toHaveBeenCalledWith('ư');
  });
  it('marks ai-draft lessons with a badge and notice but keeps them playable', () => {
    const draft = { ...lesson('d', [{ kind: 'text', text: 'x' }], [choice('q', ['a', 'b'], 0)]), review: { status: 'ai-draft', reviewerRoles: [], date: '2026-01-01' } } as never;
    render(<LessonPlayer lesson={draft} lang="xx" grader={grader} title="Nháp" onComplete={() => {}} done={null} />);
    expect(screen.getByText('Bản nháp').getAttribute('title')).toBe('Nội dung do AI soạn, chưa được phê duyệt phát hành');
    expect(screen.getAllByText('Nội dung do AI soạn, chưa được phê duyệt phát hành').length).toBeGreaterThan(0);
    click('Bắt đầu luyện');
    answerChoice('a');
    expect(screen.getByText('Đúng rồi.')).toBeTruthy();
  });
  it('no badge for reviewed lessons', () => {
    render(<LessonPlayer lesson={lesson('r', [], [])} lang="xx" grader={grader} title="T" onComplete={() => {}} done={null} />);
    expect(screen.queryByText('Bản nháp')).toBeNull();
  });
  it('does not submit while an input method is composing', () => {
    const onComplete = vi.fn();
    render(<LessonPlayer lesson={lesson('i', [], [typed('q', ['hello'])])} lang="xx" grader={grader} title="T" onComplete={onComplete} done={null} />);
    click('Bắt đầu luyện');
    const input = screen.getByRole('textbox');
    act(() => { fireEvent.compositionStart(input); fireEvent.change(input, { target: { value: 'hello' } }); });
    const form = input.closest('form')!;
    act(() => { fireEvent.submit(form); });
    expect(document.querySelector('.feedback')).toBeNull(); // Enter during composition did not grade
    act(() => { fireEvent.compositionEnd(input); fireEvent.submit(form); });
    expect(document.querySelector('.feedback-correct')).toBeTruthy();
  });
});

describe('localized pronunciation aid', () => {
  it('shows the module reading first and keeps the original transcription as reference', () => {
    const readingAid = vi.fn(() => ({ text: 'gợi đọc thử', note: 'quy ước thử' }));
    render(<LessonPlayer lesson={lesson('reading', [{ kind: 'example', text: 'target', transcription: '/original/' }], [])}
      lang="xx" readingAid={readingAid} grader={grader} title="Bài đọc" onComplete={vi.fn()} done={null} />);
    expect(screen.getByText('gợi đọc thử', { exact: false })).toBeTruthy();
    expect(screen.getByText('/original/').closest('details')).toBeTruthy();
    expect(screen.getByText('quy ước thử')).toBeTruthy();
    expect(readingAid).toHaveBeenCalledWith('/original/', 'vi');
  });
});

describe('reading cues inside exercises', () => {
  it('adds the language aid to an explicit reference and a choice option', () => {
    const aid = (text: string) => text === 'eo' ? { text: 'ơ' } : undefined;
    render(<ReadingSupport.Provider value={aid}><p><Inline text="Đọc là `eo`." /></p><p><Inline text="eo" readingReference /></p></ReadingSupport.Provider>);
    expect(screen.getAllByText(/gần âm.*ơ/u)).toHaveLength(2);
    expect(screen.getByText('eo', { selector: 'code' })).toBeTruthy();
    expect(plainInline('eo', aid, true)).toBe('eo (gần âm: ơ)');
    expect(plainInline('Đọc là `eo`.', aid)).toBe('Đọc là eo (gần âm: ơ).');
  });
});

describe('answer input instructions', () => {
  it('uses the requested input language and offers a guide without revealing the answer', () => {
    const question = { ...typed('reading-answer', ['secret']), answerInput: { lang: 'vi', hint: { vi: 'Giữ dấu nguyên âm.' }, guide: { vi: 'Có thể bỏ dấu nối.' } } };
    render(<LessonPlayer lesson={lesson('input-guide', [], [question])} lang="xx" grader={grader} title="Bài gõ" onComplete={vi.fn()} done={null} />);
    click('Bắt đầu luyện');
    const input = screen.getByRole('textbox');
    expect(input.getAttribute('lang')).toBe('vi');
    expect(document.getElementById(input.getAttribute('aria-describedby')!)?.textContent).toBe('Giữ dấu nguyên âm.');
    expect(screen.getByText('Có thể bỏ dấu nối.').closest('details')?.open).toBe(false);
    expect(screen.queryByText('secret')).toBeNull();
    answerTyped('secret');
    expect(document.querySelector('.feedback-correct')).toBeTruthy();
  });
});
