import { act, fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createMemoryStorage, createProgressStore, progressReducer } from '@solo/core';
import type { Progress } from '@solo/core';
import type { ContentPack } from '@solo/content-schema';
import { answerChoice, click, clickLink, COURSE, LANG, makeCatalog, makePack, progressKey, renderApp } from './fixtures.tsx';

const base = `/learn/${LANG}/${COURSE}`;
const scope = { language: LANG, course: COURSE };
const nav = () => screen.getByRole('navigation', { name: 'Điều hướng chính' });

async function overview(options: Parameters<typeof renderApp>[1] = {}) {
  const view = renderApp(base, options);
  await screen.findByText('Nhiệm vụ hôm nay');
  return view;
}

describe('app shell', () => {
  it('shows the sidebar groups and items like the mockup, with the current page marked', async () => {
    await overview();
    expect(within(nav()).getByText('KHÔNG GIAN HỌC TẬP')).toBeTruthy();
    expect(within(nav()).getByText('ĐÁNH GIÁ & TIẾN ĐỘ')).toBeTruthy();
    const labels = within(nav()).getAllByRole('link').map((a) => a.lastChild!.textContent);
    expect(labels).toEqual([
      'Tổng quan', 'Lộ trình học', 'Cây kỹ năng', 'Sổ từ vựng', 'Ôn tập thông minh', 'Luyện nghe', 'Sổ lỗi của tôi', 'Kiểm tra', 'Xếp lớp nhanh', 'Tiến độ học tập', 'Góp ý', 'Cài đặt',
    ]);
    expect(within(nav()).getByRole('link', { name: /Tổng quan/u }).getAttribute('aria-current')).toBe('page');
    expect(within(nav()).getByRole('link', { name: /Lộ trình học/u }).getAttribute('href')).toBe(`${base}/roadmap`);
    expect(screen.getByText('SoloLanguages')).toBeTruthy();
    expect(screen.getByText('YOUR LEARNING JOURNEY')).toBeTruthy();
    expect(screen.getByText(/Một hành trình, một mục tiêu/u)).toBeTruthy();
  });

  it('navigates between sections and keeps the breadcrumb in step', async () => {
    await overview();
    expect(document.getElementById('breadcrumb')!.textContent).toBe('Tổng quan');
    clickLink(/Lộ trình học/u);
    expect(await screen.findByRole('heading', { level: 1, name: /Một lộ trình/u })).toBeTruthy();
    expect(document.getElementById('breadcrumb')!.textContent).toBe('Lộ trình học');
    expect(within(nav()).getByRole('link', { name: /Lộ trình học/u }).getAttribute('aria-current')).toBe('page');
    clickLink(/Cài đặt/u);
    expect(await screen.findByRole('heading', { level: 1, name: 'Cài đặt' })).toBeTruthy();
  });

  it('has the top bar: breadcrumb, course switcher, notifications and profile', async () => {
    await overview();
    expect(screen.getByText('Không gian học tập')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Đổi khóa học' }).getAttribute('href')).toBe('/courses');
    expect(screen.getByRole('link', { name: 'Hồ sơ của Minh' }).getAttribute('href')).toBe(`${base}/settings`);
    const bell = screen.getByRole('button', { name: 'Thông báo' });
    expect(bell.getAttribute('aria-expanded')).toBe('false');
    click('Thông báo');
    expect(screen.getByText('Chưa có thông báo nào.')).toBeTruthy();
    expect(bell.getAttribute('aria-expanded')).toBe('true');
  });

  it('collapses the sidebar into a drawer on small screens', async () => {
    await overview();
    const sidebar = document.getElementById('sidebar')!;
    const menu = screen.getByRole('button', { name: 'Mở điều hướng' });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(sidebar.classList.contains('open')).toBe(false);
    click('Mở điều hướng');
    expect(sidebar.classList.contains('open')).toBe(true);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    act(() => { fireEvent.keyDown(document, { key: 'Escape' }); });
    expect(sidebar.classList.contains('open')).toBe(false);
    click('Mở điều hướng');
    clickLink(/Sổ từ vựng/u); // navigating closes the drawer
    expect(await screen.findByRole('heading', { level: 1, name: /^Sổ từ vựng$/u })).toBeTruthy();
    expect(document.getElementById('sidebar')!.classList.contains('open')).toBe(false);
  });
});

describe('Tổng quan renders the real course data', () => {
  it('greets by name and shows the hero with the first day of the course', async () => {
    await overview();
    expect(screen.getByRole('heading', { level: 1, name: 'Chào Minh, bắt đầu hành trình nhé!' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: /Bước đầu tiên,\s*nền tảng vững chắc\./u })).toBeTruthy();
    const hero = screen.getByLabelText('Ngày học hiện tại');
    expect(within(hero).getByRole('link', { name: /Bắt đầu ngày 1/u }).getAttribute('href')).toBe(`${base}/quest/m1`);
    expect(hero.textContent).toContain('GIAI ĐOẠN 1');
    expect(hero.textContent).toContain('Giai đoạn'); // the stage label from the content pack
    expect(hero.textContent).toContain('10 phút · 2 hoạt động'); // two main quests of 5 minutes
  });

  it('shows level, XP out of the course total, and streak without invented numbers', async () => {
    await overview();
    const level = document.querySelector('[data-stat="level"]')!;
    expect(level.textContent).toContain('1 / 1');
    const xp = document.querySelector('[data-stat="xp"]')!;
    expect(xp.querySelector('.stat-number')!.textContent).toBe('0');
    expect(xp.textContent).toContain('/ 50 XP'); // 10 + 15 + 5 side + 20 Daily Test
    expect(within(xp as HTMLElement).getByRole('progressbar').getAttribute('aria-valuemax')).toBe('50');
    expect(xp.textContent).toContain('50 XP nữa');
    expect(document.querySelector('[data-stat="streak"] .stat-number')!.textContent).toBe('0');
  });

  it('lists the main quests in order with skill, minutes, XP and lock state, then the Daily Test, then collapsed extra practice', async () => {
    await overview();
    const card = screen.getByRole('region', { name: /Nhiệm vụ hôm nay/u });
    expect(card.textContent).toContain('0/2 nhiệm vụ chính hoàn thành');
    const main = within(card).getByRole('region', { name: 'Nhiệm vụ chính' });
    const titles = [...main.querySelectorAll('.task-title')].map((el) => el.textContent);
    expect(titles).toEqual(['Nhiệm vụ một', 'Nhiệm vụ hai']);
    const first = main.querySelector('li')!;
    expect(first.textContent).toContain('Từ vựng · 5 phút');
    expect(first.textContent).toContain('+10 XP');
    expect(main.querySelectorAll('li')[1]!.textContent).toContain('Mở sau: Nhiệm vụ một');
    expect(within(card).getByRole('region', { name: 'Daily Test' })).toBeTruthy();
    const optional = screen.getByText('Luyện thêm (tùy chọn)').closest('details')!;
    expect(optional.open).toBe(false);
    // order in the document: main quests -> Daily Test -> extra practice
    const pos = (el: Element) => card.innerHTML.indexOf(el.outerHTML.slice(0, 60));
    expect(pos(main)).toBeLessThan(pos(within(card).getByRole('region', { name: 'Daily Test' })));
  });

  it('shows the goal and the honest empty states instead of fake data', async () => {
    await overview();
    const goal = screen.getByRole('region', { name: 'Đích đến của bạn' });
    expect(goal.textContent).toContain('Khóa thử');
    expect(goal.textContent).toContain('Chưa đánh giá');
    expect(goal.textContent).toContain('0/1'); // days done
    expect(goal.textContent).toContain('Đã học 0/1 ngày đã soạn');
    expect(goal.textContent).toContain('Ước tính còn ~1 ngày học với 30 phút/ngày');
    expect(goal.textContent).not.toContain('chưa được soạn');
    expect(goal.textContent).toContain('0/3 nhiệm vụ'); // vocabulary skill: 3 quests, none done
    const review = screen.getByRole('region', { name: 'Ôn tập thông minh' });
    expect(review.textContent).toContain('Chưa có từ để ôn');
    expect(screen.queryByText(/bảng xếp hạng/iu)).toBeNull();
  });

  it('has the day strip D1…Dn with links to open days', async () => {
    await overview();
    const strip = screen.getByRole('navigation', { name: 'Các ngày học' });
    const chip = within(strip).getByRole('link', { name: 'Ngày 1' });
    expect(chip.textContent).toBe('D1');
    expect(chip.getAttribute('aria-current')).toBe('true');
    expect(chip.getAttribute('href')).toBe(`${base}/day/d1`);
  });

  it('reflects progress: streak, XP and the green done state', async () => {
    const storage = createMemoryStorage();
    const store = createProgressStore(storage);
    const progress: Progress = progressReducer(store.loadProgress(scope).value, {
      type: 'lesson-completed', lessonId: 'l1', quest: { id: 'm1', xp: 10, lessonIds: ['l1'] }, at: '2026-01-05',
    });
    store.saveProgress(scope, progress);
    store.saveStreak({ version: 1, lastDate: '2026-01-05', current: 3, best: 4 });
    await overview({ storage });
    expect(screen.getByRole('heading', { level: 1, name: 'Chào Minh, tiếp tục hành trình nhé!' })).toBeTruthy();
    expect(document.querySelector('[data-stat="xp"] .stat-number')!.textContent).toBe('10');
    expect(document.querySelector('[data-stat="streak"] .stat-number')!.textContent).toBe('3');
    expect(screen.getByLabelText('Ngày học hiện tại').textContent).toContain('Tiếp tục ngày 1');
    expect(screen.getByText('1/2 nhiệm vụ chính hoàn thành', { exact: false })).toBeTruthy();
  });
});

describe('other pages', () => {
  it('Lộ trình học lists stages, units and days with their real status', async () => {
    renderApp(`${base}/roadmap`);
    await screen.findByRole('heading', { level: 1, name: /Một lộ trình/u });
    const stage = screen.getByRole('region', { name: 'Giai đoạn' });
    expect(stage.textContent).toContain('GIAI ĐOẠN 01');
    expect(stage.textContent).toContain('Đang học');
    expect(stage.textContent).toContain('Đã xong 0/1 ngày');
    expect(within(stage).getByRole('link', { name: 'Ngày 1' }).getAttribute('href')).toBe(`${base}/day/d1`);
  });

  it('shows "Đang phát triển" for the skill tree, and the real review page (empty state) for Ôn tập', async () => {
    renderApp(`${base}/skills`);
    expect(await screen.findByRole('heading', { level: 2, name: 'Đang phát triển' })).toBeTruthy();
    expect(screen.getByText('Trang này sẽ có:')).toBeTruthy();
    clickLink(/Ôn tập thông minh/u);
    expect(await screen.findByText('Chưa có từ nào được học')).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 2, name: 'Đang phát triển' })).toBeNull();
  });

  it('Sổ từ vựng lists the course vocabulary and filters it', async () => {
    const provenance = makePack().stages[0]!.provenance;
    const pack: ContentPack = {
      ...makePack(),
      vocab: [
        { id: 'v1', headword: 'alpha', glosses: { vi: 'chữ đầu' }, examples: [{ text: 'alpha beta', translations: { vi: 'ví dụ một' } }], fields: { reading: '/al/' }, provenance },
        { id: 'v2', headword: 'omega', glosses: { vi: 'chữ cuối' }, examples: [], fields: {}, provenance },
      ],
    };
    const storage = createMemoryStorage();
    const store = createProgressStore(storage);
    store.saveProgress(scope, progressReducer(store.loadProgress(scope).value, {
      type: 'lesson-completed', lessonId: 'l1', quest: { id: 'm1', xp: 10, lessonIds: ['l1'] }, at: '2026-01-05', vocabIds: ['v1'],
    }));
    renderApp(`${base}/vocabulary`, { catalog: makeCatalog(pack), storage });
    expect(await screen.findByText('alpha')).toBeTruthy();
    expect(screen.getByText('/al/')).toBeTruthy();
    expect(screen.getByText('ví dụ một')).toBeTruthy();
    expect(screen.getByText('omega')).toBeTruthy();
    act(() => { fireEvent.change(screen.getByLabelText('Tìm từ, nghĩa hoặc gợi đọc'), { target: { value: 'cuối' } }); });
    expect(screen.queryByText('alpha')).toBeNull();
    expect(screen.getByText('omega')).toBeTruthy();
    expect(screen.getByText(/1 từ đã thêm vào sổ/u)).toBeTruthy();
  });

  it('loads the supplemental word bank on demand, filters its level and saves a word for review', async () => {
    const pack = makePack();
    const catalog = makeCatalog(pack);
    const word = { id: 'bank-1', headword: '공공장소', glosses: { vi: 'nơi công cộng' }, examples: [], fields: {},
      levelCode: 'dictionary-intermediate', provenance: pack.stages[0]!.provenance };
    const loader = async () => ({ words: [word], levels: { 'dictionary-intermediate': 'Trung cấp · từ điển' },
      source: { title: 'Từ điển nguồn', url: 'https://example.com', license: 'CC BY-SA', licenseUrl: 'https://example.com/license' } });
    const augmented = { ...catalog, entries: catalog.entries.map((entry) => ({ ...entry, loadVocabularyBank: loader })) };
    const view = renderApp(`${base}/vocabulary`, { catalog: augmented });
    expect(await screen.findByText('nơi công cộng')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Cấp độ'), { target: { value: 'dictionary-intermediate' } });
    expect(screen.getByText('공공장소')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /thêm.*공공장소/iu }));
    expect(view.store.loadProgress(scope).value.vocab['bank-1']?.state).toBe('reviewing');
    clickLink(/Ôn tập thông minh/u);
    expect(await screen.findByText(/1 từ.*đang ôn/iu)).toBeTruthy();
  });

  it('Sổ từ vựng says plainly when the course has none', async () => {
    renderApp(`${base}/vocabulary`);
    expect(await screen.findByText('Khóa này chưa có từ vựng')).toBeTruthy();
  });

  it('Sổ lỗi shows the questions missed in a Daily Test', async () => {
    const storage = createMemoryStorage();
    const store = createProgressStore(storage);
    store.saveProgress(scope, progressReducer(store.loadProgress(scope).value, {
      type: 'test-submitted', testId: 't1', correct: 3, total: 4, passed: false, wrongQuestionIds: ['a1'], at: '2026-01-05',
    }));
    renderApp(`${base}/errors`, { storage });
    const review = await screen.findByRole('region', { name: 'Câu hỏi đã sai' });
    expect(review.textContent).toContain('Hỏi a1');
    expect(review.textContent).toContain('Giải thích a1');
  });

  it('Kiểm tra lists Daily Tests with their status; Tiến độ shows real totals', async () => {
    renderApp(`${base}/tests`);
    const row = (await screen.findByText('Ngày 1', { selector: 'strong' })).closest('li')!;
    expect(row.dataset.status).toBe('locked');
    expect(row.textContent).toContain('Chưa làm');
    clickLink(/Tiến độ học tập/u);
    await screen.findByRole('heading', { level: 1, name: 'Tiến độ học tập' });
    expect(screen.getByText('trên 50 XP của khóa')).toBeTruthy();
    expect(screen.getByText(/chưa có band, cấp độ hay biểu đồ tiến bộ/u)).toBeTruthy();
  });
});

describe('Cài đặt', () => {
  it('renames the learner with validation and shows the new name in the shell', async () => {
    const storage = createMemoryStorage();
    renderApp(`${base}/settings`, { storage });
    const input = await screen.findByLabelText('Tên hiển thị');
    act(() => { fireEvent.change(input, { target: { value: 'L' } }); });
    click('Lưu');
    expect(screen.getByText('Tên cần ít nhất 2 ký tự.')).toBeTruthy();
    act(() => { fireEvent.change(input, { target: { value: 'Lan Anh' } }); });
    click('Lưu');
    expect(screen.getByText('Đã lưu tên.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Hồ sơ của Lan Anh' })).toBeTruthy();
    expect(createProgressStore(storage).loadProfile().value.displayName).toBe('Lan Anh');
  });

  it('resets this course with an in-page confirm step (no window.confirm) and can be cancelled', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm');
    const storage = createMemoryStorage();
    const store = createProgressStore(storage);
    store.saveProgress(scope, progressReducer(store.loadProgress(scope).value, {
      type: 'lesson-completed', lessonId: 'l1', quest: { id: 'm1', xp: 10, lessonIds: ['l1'] }, at: '2026-01-05',
    }));
    store.saveStreak({ version: 1, lastDate: '2026-01-05', current: 2, best: 2 });
    renderApp(`${base}/settings`, { storage });
    await screen.findByRole('heading', { level: 1, name: 'Cài đặt' });
    expect(screen.getByText(/hiện có 10 XP, 1 nhiệm vụ/u)).toBeTruthy();
    click('Đặt lại tiến độ…');
    expect(screen.getByRole('alertdialog').textContent).toContain('Không thể hoàn tác');
    click('Hủy');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(JSON.parse(storage.getItem(progressKey(scope))!).data.xp).toBe(10); // untouched

    click('Đặt lại tiến độ…');
    click('Xác nhận đặt lại');
    expect(screen.getByText('Đã đặt lại tiến độ của khóa này.')).toBeTruthy();
    expect(JSON.parse(storage.getItem(progressKey(scope))!).data.xp).toBe(0);
    expect(createProgressStore(storage).loadStreak().value.current).toBe(2); // streak is shared and kept
    expect(confirmSpy).not.toHaveBeenCalled();
    confirmSpy.mockRestore();
  });
});

describe('lesson player inside the shell', () => {
  it('still plays Học -> Luyện -> Hoàn thành, with an exit link and labelled options', async () => {
    renderApp(`${base}/quest/m1`);
    await screen.findByText('Nội dung một');
    expect(screen.getByRole('link', { name: /Thoát bài học/u }).getAttribute('href')).toBe(`${base}/day/d1`);
    expect(screen.getByRole('list', { name: 'Các bước của bài học' }).textContent).toContain('Học');
    click('Bắt đầu luyện');
    const radios = screen.getAllByRole('radio');
    expect(radios.map((radio) => radio.getAttribute('aria-label')).sort()).toEqual(['a', 'b', 'c']); // never announced as "on"
    expect(screen.getByRole('radio', { name: 'b' })).toBeTruthy();
    expect(screen.getByRole('radiogroup')).toBeTruthy();
    answerChoice('b');
    click('Xem kết quả');
    expect(screen.getByText('Bạn nhận +10 XP.')).toBeTruthy();
  });
});

describe('personal goal', () => {
  const profileKey = 'solo:v1:profile';
  const twoStages = (): ContentPack => {
    const pack = makePack();
    return { ...pack, stages: [...pack.stages, { ...pack.stages[0]!, id: 'xx:stage:2', order: 1, labels: { vi: 'Giai đoạn hai' } }] };
  };

  it('changes the goal inline, updates the card and persists it in the profile', async () => {
    const { storage } = await overview2();
    const card = () => screen.getByRole('region', { name: 'Đích đến của bạn' });
    expect(card().textContent).toContain('Nội dung đến Giai đoạn hai chưa được soạn; hiện có đến Giai đoạn');
    click('Đổi mục tiêu');
    fireEvent.change(within(card()).getByLabelText('Đích đến'), { target: { value: 'xx:stage:1' } });
    fireEvent.change(within(card()).getByLabelText('Thời gian học mỗi ngày'), { target: { value: '15' } });
    click('Lưu mục tiêu');
    expect(card().textContent).not.toContain('chưa được soạn');
    expect(card().textContent).toContain('Ước tính còn ~1 ngày học với 15 phút/ngày');
    expect(within(card()).queryByLabelText('Đích đến')).toBeNull();
    const saved = JSON.parse(storage.getItem(profileKey)!) as { data: { goals: Record<string, unknown> } };
    expect(saved.data.goals[`${LANG}/${COURSE}`]).toEqual({ targetStageId: 'xx:stage:1', minutesPerDay: 15 });
  });

  it('offers the same control in Cài đặt', async () => {
    const { storage } = await overview2(`${base}/settings`);
    fireEvent.change(screen.getByLabelText('Thời gian học mỗi ngày'), { target: { value: '45' } });
    click('Lưu mục tiêu');
    expect(screen.getByText('Đã lưu mục tiêu.')).toBeTruthy();
    expect(JSON.parse(storage.getItem(profileKey)!).data.goals[`${LANG}/${COURSE}`].minutesPerDay).toBe(45);
  });

  async function overview2(path = base) {
    const storage = createMemoryStorage();
    renderApp(path, { storage, catalog: makeCatalog(twoStages()) });
    if (path === base) await screen.findByText('Nhiệm vụ hôm nay'); else await screen.findByRole('heading', { level: 1, name: 'Cài đặt' });
    return { storage };
  }
});
