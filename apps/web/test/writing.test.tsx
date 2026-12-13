import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryStorage, createProgressStore, progressReducer } from '@solo/core';
import { click, COURSE, LANG, makeCatalog, makePack, pickDropdown, renderApp } from './fixtures.tsx';
import { writingCells } from '../src/components/WritingPractice.tsx';
import { checkStroke, loadPhrase } from '../src/writing/strokes.ts';
import { drawStroke, skipSample, writePhrase, writingCell } from './write-gesture.ts';

const base = `/learn/${LANG}/${COURSE}`;
const scope = { language: LANG, course: COURSE };
function setup(learned = true, headword = '가나') {
  const pack = makePack();
  const provenance = pack.stages[0]!.provenance;
  const catalog = makeCatalog({ ...pack, vocab: [{ id: 'word1', headword, fields: {}, glosses: { vi: 'từ thử' }, examples: [], provenance }] });
  const storage = createMemoryStorage();
  const store = createProgressStore(storage);
  if (learned) store.saveProgress(scope, progressReducer(store.loadProgress(scope).value, { type: 'lesson-completed', lessonId: 'l1', quest: { id: 'm1', xp: 10, lessonIds: ['l1'] }, at: '2026-11-27', vocabIds: ['word1'] }));
  renderApp(`${base}/vocabulary`, { catalog, storage });
  return { store, storage };
}
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ clearRect() {}, fillRect() {}, setLineDash() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fillText() {}, arc() {}, fill() {} } as unknown as CanvasRenderingContext2D);
});

describe('vocabulary handwriting', () => {
  it('keeps composed syllables together, including decomposed input and repeated letters', () => {
    expect(writingCells('가 나!')).toEqual(['가', '나']);
    expect(writingCells('가가')).toEqual(['가', '가']);
  });
  it('corrects the reversed stroke inside a spaced phrase, grades all cells and records once', async () => {
    const phrase = '수업 시간';
    const { store } = setup(true, phrase);
    await screen.findByText(phrase);
    click(`Luyện viết: ${phrase}`);
    await screen.findByText('Đang chạy mẫu theo thứ tự nét…');
    expect(screen.getAllByRole('img', { name: /Ô chữ /u })).toHaveLength(4);
    expect(within(screen.getByRole('dialog')).queryByText(phrase)).toBeNull();
    await skipSample();
    const record = screen.getByRole<HTMLButtonElement>('button', { name: 'Mình đã viết thử' });
    expect(record.disabled).toBe(true);
    const [first] = (await loadPhrase(phrase)).flat();
    drawStroke(writingCell(0), [...first!.strokes[0]!].reverse());
    expect(screen.getByText(/Ô 1 \(수\), nét 1 bị ngược chiều/u)).toBeTruthy();
    await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Xem lại thứ tự nét' }).disabled).toBe(false));
    drawStroke(writingCell(0), first!.strokes[0]!);
    expect(screen.queryByText(/bị ngược chiều/u)).toBeNull();
    click('Hoàn tác nét');
    expect(screen.getByText(/Đã viết đúng 0\//u)).toBeTruthy();
    await writePhrase(phrase);
    expect(screen.getByText('Bạn đã viết đủ các nét theo mẫu.')).toBeTruthy();
    click('Mình đã viết thử');
    const progress = store.loadProgress(scope).value;
    expect(progress.writing?.word1?.attempts).toBe(1);
    expect(progress.xp).toBe(10);
    expect(progress.vocab.word1?.box).toBe(1);
    expect(record.disabled).toBe(true);
  });

  it('offers a persistent tracing guide after three temporary hints', async () => {
    setup(true, 'ㄱ');
    await screen.findByText('ㄱ');
    click('Luyện viết: ㄱ');
    await skipSample();
    for (let attempt = 0; attempt < 3; attempt++) {
      click('Gợi nhớ nét tiếp theo');
      await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Xem lại thứ tự nét' }).disabled).toBe(false));
    }
    click('Hiện nét mờ để viết tiếp');
    expect(screen.getByRole('button', { name: 'Ẩn mẫu' }).getAttribute('aria-pressed')).toBe('true');
    await writePhrase('ㄱ');
    expect(screen.getByText('Bạn đã viết đủ các nét theo mẫu.')).toBeTruthy();
  }, 8000);

  it('matches approximate geometry, rejecting out of sequence, short, and displaced strokes', async () => {
    const [cell] = (await loadPhrase('가')).flat();
    const [first, second] = cell!.strokes;
    expect(checkStroke(first!.map(({ x, y }) => ({ x: x + .025, y: y - .015 })), cell!.strokes, 0)).toBe('correct');
    expect(checkStroke(second!, cell!.strokes, 0)).toBe('order');
    expect(checkStroke(first!.slice(0, 1), cell!.strokes, 0)).toBe('shape');
    expect(checkStroke(first!.map(({ x, y }) => ({ x: x + .29, y })), cell!.strokes, 0)).toBe('position');
  });

  it('accepts an oval starting a quarter turn later while rejecting a reversed or incomplete loop', async () => {
    const [cell] = (await loadPhrase('ㅇ')).flat();
    const [model] = cell!.strokes;
    const loop = model!.slice(0, -1);
    const start = Math.floor(loop.length / 4);
    const oval = [...loop.slice(start), ...loop.slice(0, start + 1)]
      .map(({ x, y }) => ({ x: .5 + (x - .5) * .96, y: .5 + (y - .5) * .82 }));
    expect(checkStroke(oval, cell!.strokes, 0)).toBe('correct');
    expect(checkStroke([...oval].reverse(), cell!.strokes, 0)).toBe('direction');
    expect(checkStroke(oval.slice(0, Math.floor(oval.length * .54)), cell!.strokes, 0)).toBe('shape');
    const square = [{ x: .23, y: .23 }, { x: .23, y: .77 }, { x: .77, y: .77 }, { x: .77, y: .23 }, { x: .23, y: .23 }];
    expect(checkStroke(square, cell!.strokes, 0)).toBe('shape');
  });

  it('selects a cell with a tap and clears only that cell in a three-word phrase', async () => {
    const phrase = '오늘 날씨 좋아요';
    setup(true, phrase);
    await screen.findByText(phrase);
    click(`Luyện viết: ${phrase}`);
    await skipSample();
    const cells = (await loadPhrase(phrase)).flat();
    const last = cells.length - 1;
    for (const stroke of cells[0]!.strokes) drawStroke(writingCell(0), stroke);
    for (const stroke of cells[last]!.strokes) drawStroke(writingCell(last), stroke);
    expect(writingCell(0).dataset.result).toBe('done');
    expect(writingCell(last).dataset.result).toBe('done');

    drawStroke(writingCell(1), [{ x: .5, y: .5 }]);
    expect(writingCell(1).dataset.active).toBe('true');
    expect(writingCell(1).dataset.result).toBeUndefined();
    expect(screen.getByText(/Đã viết đúng/u)).toBeTruthy();
    drawStroke(writingCell(0), [{ x: .5, y: .5 }]);
    click('Xóa ô 1');
    expect(writingCell(0).dataset.result).toBeUndefined();
    expect(writingCell(last).dataset.result).toBe('done');
  });

  it('accepts a shorter, off-center ㅣ like the reported handwriting and identifies real placement errors', async () => {
    setup(true, '이');
    await screen.findByText('이');
    click('Luyện viết: 이');
    await skipSample();
    const [cell] = (await loadPhrase('이')).flat();
    const [circle] = cell!.strokes;
    const canvas = writingCell(0);
    drawStroke(canvas, circle!);

    const mark = [{ x: .664, y: .17 }, { x: .67, y: .48 }, { x: .664, y: .76 }];
    drawStroke(canvas, mark.map((point) => ({ ...point, x: .27 })));
    expect(screen.getByText(/hình nét 2 đã đúng/u)).toBeTruthy();
    drawStroke(canvas, mark);
    expect(screen.getByText('Bạn đã viết đủ các nét theo mẫu.')).toBeTruthy();
    expect(checkStroke([...mark].reverse(), cell!.strokes, 1, [circle!])).toBe('direction');
    expect(checkStroke([mark[0]!, { x: .93, y: .65 }], cell!.strokes, 1, [circle!])).toBe('shape');
  });

  it('lets a new word be traced immediately and saves the attempt after adding it to review', async () => {
    const { store } = setup(false);
    await screen.findByText('가나');
    click('Luyện viết: 가나');
    expect(screen.getByText(/Thêm từ vào sổ để lưu lượt viết/u)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Mình đã viết thử' })).toBeNull();
    await skipSample();
    await writePhrase('가나');
    expect(store.loadProgress(scope).value.vocab).toEqual({});
    act(() => fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Thêm vào ôn' })));
    click('Mình đã viết thử');
    expect(store.loadProgress(scope).value.writing?.word1?.attempts).toBe(1);
    expect(store.loadProgress(scope).value.xp).toBe(0);
  });

  it('combines topic and level and walks through the visible words with a fresh canvas for each', async () => {
    const pack = makePack();
    const stage = pack.stages[0]!;
    const second = { ...stage, id: 'xx:stage:2', order: 1, levelCode: '2', labels: { vi: 'Cấp 2' } };
    const vocab = [
      { id: 'a', headword: '가', stageId: stage.id, topic: 'Mua sắm' },
      { id: 'b', headword: '나', stageId: second.id, topic: { vi: 'Mua sắm' } },
      { id: 'c', headword: '다', stageId: second.id, topic: 'Mua sắm' },
      { id: 'd', headword: '라', stageId: second.id, topic: 'Sức khỏe' },
    ].map((word) => ({ ...word, fields: {}, glosses: { vi: 'từ thử' }, examples: [], provenance: stage.provenance }));
    renderApp(`${base}/vocabulary`, { catalog: makeCatalog({ ...pack, stages: [...pack.stages, second], vocab }) });
    await pickDropdown('Cấp độ', 'Cấp 2');
    await pickDropdown('Chủ đề', 'Mua sắm', 'mua sam');
    expect(screen.queryByText('가')).toBeNull();
    expect(screen.queryByText('라')).toBeNull();
    click('Luyện viết 2 từ đang xem');
    await skipSample();
    await writePhrase('나');
    click('Từ tiếp theo');
    await skipSample();
    expect(screen.getByText(/Đã viết đúng 0\//u)).toBeTruthy();
  });
  it('opens writing from review even when only one word has been learned', async () => {
    setup();
    await screen.findByText('가나');
    const menu = within(screen.getByRole('navigation', { name: 'Điều hướng chính' }));
    fireEvent.click(menu.getByRole('button', { name: 'Ôn tập' }));
    fireEvent.click(menu.getByRole('link', { name: 'Ôn tập thông minh' }));
    await screen.findByRole('group', { name: 'Chế độ ôn' });
    click('Luyện viết');
    const start = screen.getByRole('button', { name: /Ôn .*từ đến hạn|Bắt đầu ôn/u }) as HTMLButtonElement;
    expect(start.disabled).toBe(false);
    act(() => fireEvent.click(start));
    expect(await screen.findByRole('region', { name: 'Bảng luyện viết Hangul' })).toBeTruthy();
  });
});
