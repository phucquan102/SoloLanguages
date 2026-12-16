import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMemoryStorage, createProgressStore, progressReducer } from '@solo/core';
import type { Progress } from '@solo/core';
import type { ContentPack } from '@solo/content-schema';
import { answerChoice, click, clickLink, COURSE, LANG, makeCatalog, makePack, openDropdown, pickDropdown, progressKey, renderApp } from './fixtures.tsx';

const base = `/learn/${LANG}/${COURSE}`;
const scope = { language: LANG, course: COURSE };
const nav = () => screen.getByRole('navigation', { name: 'Điều hướng chính' });

async function overview(options: Parameters<typeof renderApp>[1] = {}) {
  const view = renderApp(base, options);
  await screen.findByText('Nhiệm vụ hôm nay');
  return view;
}

const desktopLink = (name: string | RegExp) => within(nav()).getByRole('link', { name });
const bottomNav = () => within(screen.getByRole('navigation', { name: 'Điều hướng trên điện thoại' }));
const sectionNav = () => within(screen.getByRole('navigation', { name: 'Các mục trong nhóm hiện tại' }));

afterEach(() => localStorage.removeItem('solo:sidebar-collapsed'));

describe('app navigation', () => {
  it('groups the existing destinations in the requested order', async () => {
    const catalog = makeCatalog();
    await overview({ catalog: { ...catalog, entries: catalog.entries.map((entry) => ({ ...entry, examFramework: 'TOPIK' })) } });
    const labels = [...nav().querySelectorAll('.app-nav-name')].map((label) => label.firstChild!.textContent);
    expect(labels).toEqual(['Trang chủ', 'Lộ trình học', 'Từ vựng', 'Luyện tập', 'Ôn tập', 'Thi TOPIK', 'Tiến độ học tập', 'Cài đặt', 'Hỗ trợ']);
    expect(desktopLink('Trang chủ').getAttribute('aria-current')).toBe('page');
    expect(desktopLink('Tiến độ học tập').getAttribute('href')).toBe(`${base}/progress`);
    expect(desktopLink('Hỗ trợ').getAttribute('href')).toBe(`${base}/feedback`);
    expect(screen.getAllByRole('link', { name: 'SoloLanguages, trang giới thiệu' })[0]?.getAttribute('href')).toBe('/');
    expect(desktopLink('Thi TOPIK').getAttribute('href')).toBe(`${base}/tests`);
    expect(within(nav()).getByRole('heading', { name: 'Học tập' })).toBeTruthy();
  });

  it('opens the correct group for a deep link and updates the breadcrumb after navigating', async () => {
    renderApp(`${base}/skills`);
    const group = within(await screen.findByRole('navigation', { name: 'Điều hướng chính' })).getByRole('link', { name: 'Lộ trình học' });
    expect(group.getAttribute('aria-current')).toBe('location');
    expect(group.hasAttribute('data-active')).toBe(true);
    expect(sectionNav().getByRole('link', { name: 'Cây kỹ năng' }).getAttribute('aria-current')).toBe('page');
    expect(bottomNav().getByRole('link', { name: 'Lộ trình' }).getAttribute('aria-current')).toBe('location');
    fireEvent.click(desktopLink('Lộ trình học'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Lộ trình học' })).toBeTruthy();
    expect(document.getElementById('breadcrumb')!.textContent).toBe('Lộ trình học');
    expect(desktopLink('Lộ trình học').getAttribute('aria-current')).toBe('page');
    fireEvent.click(desktopLink('Cài đặt'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Cài đặt' })).toBeTruthy();
  });

  it('persists sidebar collapse and navigates directly from a collapsed icon', async () => {
    const { unmount } = await overview();
    click('Thu gọn thanh bên');
    unmount();
    await overview();
    expect(screen.getByRole('button', { name: 'Mở rộng thanh bên' }).getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(desktopLink('Ôn tập'));
    expect(await screen.findByRole('heading', {name: 'Ôn tập thông minh'})).toBeTruthy();
    expect(document.querySelector('.shell')?.getAttribute('data-sidebar')).toBe('collapsed');
    expect(bottomNav().getByRole('link', { name: 'Ôn tập' }).getAttribute('aria-current')).toBe('page');
  });

  it('offers direct links from practice to listening and from review to the error notebook', async () => {
    renderApp(`${base}/practice`);
    await screen.findByRole('heading', { level: 1, name: 'Luyện tập' });
    fireEvent.click(sectionNav().getByRole('link', { name: 'Luyện nghe' }));
    await screen.findByRole('heading', { level: 1, name: 'Luyện nghe' });
    expect(sectionNav().getByRole('link', { name: 'Luyện nghe' }).getAttribute('aria-current')).toBe('page');
    fireEvent.click(bottomNav().getByRole('link', { name: 'Ôn tập' }));
    await screen.findByRole('heading', { level: 1, name: 'Ôn tập thông minh' });
    fireEvent.click(sectionNav().getByRole('link', { name: 'Sổ lỗi của tôi' }));
    expect(sectionNav().getByRole('link', { name: 'Sổ lỗi của tôi' }).getAttribute('aria-current')).toBe('page');
  });

  it('keeps the course switcher, notifications and profile in the top bar', async () => {
    await overview();
    expect(screen.getByText('Không gian học tập')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Đổi khóa học' }).getAttribute('href')).toBe('/courses');
    expect(screen.getByRole('img', { name: 'Hồ sơ của Minh' })).toBeTruthy();
    const bell = screen.getByRole('button', { name: 'Thông báo' });
    expect(bell.getAttribute('aria-expanded')).toBe('false');
    click('Thông báo');
    expect(screen.getByText('Chưa có thông báo nào.')).toBeTruthy();
    expect(bell.getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps five mobile destinations and exposes the remaining sections in Cá nhân', async () => {
    await overview();
    const strip = bottomNav();
    expect(strip.getAllByRole('link').map((link) => link.textContent)).toEqual(['Trang chủ', 'Lộ trình', 'Ôn tập', 'Luyện tập']);
    expect(strip.getAllByRole('button')).toHaveLength(1);
    const personal = strip.getByRole('button', { name: 'Cá nhân' });
    fireEvent.click(personal);
    const dialog = screen.getByRole('dialog', { name: 'Cá nhân' });
    expect(personal.getAttribute('aria-expanded')).toBe('true');
    expect(within(dialog).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      ['vocabulary', 'progress', 'feedback', 'settings', 'tests', 'placement'].map((section) => `${base}/${section}`),
    );
    fireEvent.click(within(dialog).getByRole('link', { name: 'Từ vựng' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Sổ từ vựng' })).toBeTruthy();
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(personal.getAttribute('aria-current')).toBe('location');
  });
});

describe('Tổng quan renders the real course data', () => {
  it('greets the learner and highlights one real next lesson with its duration', async () => {
    await overview();
    expect(screen.getByRole('heading', { level: 1, name: 'Chào Minh, bắt đầu hành trình nhé!' })).toBeTruthy();
    const hero = within(screen.getByRole('region', { name: 'Ngày học hiện tại' }));
    expect(hero.getByRole('heading', { level: 2, name: 'Nhiệm vụ một' })).toBeTruthy();
    expect(hero.getAllByRole('link')).toHaveLength(1);
    expect(hero.getByRole('link', { name: 'Bắt đầu học' }).getAttribute('href')).toBe(`${base}/quest/m1`);
    expect(hero.getByText('5 phút · Bài 1/2')).toBeTruthy();
  });

  it('uses a first-session state for experience and streak and links to the full progress page', async () => {
    await overview();
    const momentum = within(screen.getByRole('region', { name: 'Nhịp học của bạn' }));
    expect(momentum.getByText('Nhận XP từ bài đầu')).toBeTruthy();
    expect(momentum.getByText('Bắt đầu chuỗi hôm nay')).toBeTruthy();
    expect(momentum.getByRole('link', { name: 'Xem tiến độ học tập' }).getAttribute('href')).toBe(`${base}/progress`);
    expect(momentum.queryByRole('progressbar')).toBeNull();
  });

  it('lists the main quests in order with skill, minutes, XP and lock state, then the Daily Test, then collapsed extra practice', async () => {
    await overview();
    const card = screen.getByRole('region', { name: /Nhiệm vụ hôm nay/u });
    expect(card.textContent).toContain('Bắt đầu với nhiệm vụ đầu tiên.');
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
    expect(goal.textContent).toContain('Nhịp học bạn chọn · 30 phút mỗi ngày');
    const bar = within(goal).getByRole('progressbar', { name: 'Tiến độ học theo mục tiêu' });
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('1');
    expect(goal.textContent).not.toMatch(/ước tính|0\/1 ngày/iu);
    const skills = within(goal).getByText('Tiến độ theo kỹ năng').closest('details')!;
    expect(skills.open).toBe(false);
    expect(skills.textContent).toContain('0/3 nhiệm vụ');
    expect(screen.queryByRole('region', { name: 'Ôn tập thông minh' })).toBeNull();
    expect(screen.queryByText(/bảng xếp hạng/iu)).toBeNull();
  });

  it('has the day strip D1…Dn with links to open days', async () => {
    await overview();
    const strip = screen.getByRole('navigation', { name: 'Các ngày học' });
    const chip = within(strip).getByRole('link', { name: 'Ngày 1' });
    expect(chip.textContent).toBe('D1');
    expect(chip.getAttribute('aria-current')).toBe('true');
    expect(chip.getAttribute('href')).toBe(`${base}/day/d1`);
    const journey = within(screen.getByRole('region', { name: 'Hành trình của bạn' }));
    expect(journey.getByText('Nhiệm vụ một')).toBeTruthy();
    expect(journey.getByRole('link', { name: 'Xem lộ trình' }).getAttribute('href')).toBe(`${base}/roadmap`);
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
    const hero = within(screen.getByRole('region', { name: 'Ngày học hiện tại' }));
    expect(hero.getByRole('link', { name: 'Học tiếp' }).getAttribute('href')).toBe(`${base}/quest/m2`);
    expect(screen.getByText('Đã xong 1/2 nhiệm vụ chính')).toBeTruthy();
  });
});

describe('other pages', () => {
  it('Lộ trình học lists stages, units and days with their real status', async () => {
    renderApp(`${base}/roadmap`);
    await screen.findByRole('heading', { level: 1, name: 'Lộ trình học' });
    const stage = screen.getByRole('region', { name: 'Giai đoạn' });
    expect(stage.textContent).toContain('Đang học');
    expect(stage.textContent).toContain('1 chương · 1 buổi');
    expect(within(stage).getByRole('link', { name: /Ngày 1 · Nhiệm vụ một/u }).getAttribute('href')).toBe(`${base}/day/d1`);
    expect(screen.getByRole('link', { name: 'Mở bài học' }).getAttribute('href')).toBe(`${base}/quest/m1`);
    expect(screen.getByRole('link', { name: 'Đã học trước? Chọn điểm bắt đầu' }).getAttribute('href')).toBe(`${base}/placement`);
  });

  it('shows "Đang phát triển" for the skill tree, and the real review page (empty state) for Ôn tập', async () => {
    renderApp(`${base}/skills`);
    expect(await screen.findByRole('heading', { level: 2, name: 'Đang phát triển' })).toBeTruthy();
    expect(screen.getByText('Trang này sẽ có:')).toBeTruthy();
    fireEvent.click(desktopLink(/^Ôn tập/u));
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
    await pickDropdown('Cấp độ', 'Trung cấp · từ điển');
    expect(screen.getByText('공공장소')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /thêm.*공공장소/iu }));
    expect(view.store.loadProgress(scope).value.vocab['bank-1']?.state).toBe('reviewing');
    fireEvent.click(desktopLink(/^Ôn tập/u));
    expect(await screen.findByText('1 từ cần ôn hôm nay')).toBeTruthy();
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
    expect(screen.getByRole('img', { name: 'Hồ sơ của Lan Anh' })).toBeTruthy();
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
  const readyId = 'xx:stage:1';
  const previewId = 'xx:stage:2';
  const upcomingId = 'xx:stage:3';

  function catalogWithStages() {
    const pack = makePack();
    const stage = pack.stages[0]!;
    const day = pack.days![0]!;
    return makeCatalog({
      ...pack,
      stages: [
        { ...stage, availability: 'complete' },
        { ...stage, id: previewId, order: 1, availability: 'preview', labels: { vi: 'Giai đoạn hai' } },
        { ...stage, id: upcomingId, order: 2, availability: 'upcoming', labels: { vi: 'Giai đoạn ba' } },
      ],
      days: [day, { ...day, id: 'd2', day: 2, stageId: previewId, unitId: 'xx:unit:2' }],
    });
  }

  it('falls back for a previous goal without overwriting the saved preference', async () => {
    const storage = createMemoryStorage();
    const store = createProgressStore(storage);
    const goal = { targetStageId: upcomingId, minutesPerDay: 45 };
    store.saveProfile({ version: 1, displayName: 'Minh', onboarded: true, course: scope, goals: { [`${LANG}/${COURSE}`]: goal } });
    await overview({ storage, catalog: catalogWithStages() });
    const card = within(screen.getByRole('region', { name: 'Đích đến của bạn' }));
    expect(card.getByText('Giai đoạn', { selector: '.target-band strong' })).toBeTruthy();
    expect(card.getByText('Nhịp học bạn chọn · 45 phút mỗi ngày')).toBeTruthy();
    expect(card.getByText('Đang hiển thị cấp cao nhất có lộ trình hoàn chỉnh.')).toBeTruthy();
    expect(card.getByRole('progressbar', { name: 'Tiến độ học theo mục tiêu' }).getAttribute('aria-valuemax')).toBe('1');
    expect(JSON.parse(storage.getItem(profileKey)!).data.goals[`${LANG}/${COURSE}`]).toEqual(goal);

    click('Đổi mục tiêu');
    await openDropdown('Đích đến');
    expect(within(await screen.findByRole('listbox')).getAllByRole('option').map((option) => option.textContent)).toEqual(['Giai đoạn']);
    fireEvent.click(screen.getByRole('option', { name: 'Giai đoạn' }));
    await pickDropdown('Thời gian học mỗi ngày', '15 phút');
    click('Lưu mục tiêu');
    expect(card.getByText('Nhịp học bạn chọn · 15 phút mỗi ngày')).toBeTruthy();
    expect(card.queryByLabelText('Đích đến')).toBeNull();
    expect(JSON.parse(storage.getItem(profileKey)!).data.goals[`${LANG}/${COURSE}`]).toEqual({ targetStageId: readyId, minutesPerDay: 15 });
  });

  it('offers the same target choices in settings and describes the other stages in the roadmap', async () => {
    const { storage } = renderApp(`${base}/settings`, { catalog: catalogWithStages() });
    await openDropdown('Đích đến');
    expect(within(await screen.findByRole('listbox')).getAllByRole('option').map((option) => option.textContent)).toEqual(['Giai đoạn']);
    fireEvent.click(screen.getByRole('option', { name: 'Giai đoạn' }));
    await pickDropdown('Thời gian học mỗi ngày', '45 phút');
    click('Lưu mục tiêu');
    expect(screen.getByText('Đã lưu mục tiêu.')).toBeTruthy();
    expect(JSON.parse(storage.getItem(profileKey)!).data.goals[`${LANG}/${COURSE}`].minutesPerDay).toBe(45);

    clickLink('Xem các cấp độ trong lộ trình');
    const picker = within(await screen.findByRole('group', { name: 'Chọn giai đoạn' }));
    const later = picker.getByRole('button', { name: /Giai đoạn hai/u });
    fireEvent.click(later);
    expect(later.getAttribute('aria-pressed')).toBe('true');
    const preview = within(await screen.findByRole('region', { name: 'Giai đoạn hai' }));
    expect(preview.getByText('Đang bổ sung')).toBeTruthy();
    expect(preview.getByText('Ngày 2')).toBeTruthy();
    expect(preview.queryByRole('link', { name: /Ngày 2/u })).toBeNull();
    const upcoming = within(screen.getByRole('region', { name: 'Sắp ra mắt' }));
    expect(upcoming.getByText('Giai đoạn ba')).toBeTruthy();
    expect(upcoming.queryByRole('progressbar')).toBeNull();
  });
});
