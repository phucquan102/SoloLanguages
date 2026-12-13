import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildCourseIndex, computeCourseState, createMemoryStorage, createProgressStore, emptyProgress } from '@solo/core';
import { courseOutline, courseParts } from '../outline-assets.ts';
import type { ContentPack } from '@solo/content-schema';
import type { LanguageRegistry } from '@solo/language-sdk';
import { loadAppCatalog, loadCatalog } from '../src/catalog.tsx';
import type { Catalog } from '../src/catalog.tsx';
import { App } from '../src/App.tsx';
import { createAppRegistry } from '../src/modules.ts';
import { courseContentFor, Link, parseRoute, paths, RoutePrefetch } from '../src/router.tsx';
import { makeCatalog, makeModule, makePack, renderApp, LANG, COURSE } from './fixtures.tsx';

describe('catalog from the language registry', () => {
  it('discovers the bundled modules and offers only courses with authored lessons', async () => {
    const catalog = await loadAppCatalog();
    expect(catalog.issues).toEqual([]);
    const keys = catalog.entries.map((entry) => `${entry.language}/${entry.course}`);
    expect(keys).toContain('en/general');
    expect(keys).not.toContain('en/ielts'); // no lessons yet
    for (const entry of catalog.entries) {
      expect(entry.lessonCount).toBeGreaterThan(0);
      expect(entry.index.days.length).toBeGreaterThan(0);
    }
  }, 15_000); // The first load validates every real course alongside the rest of CI.

  it('wires the module grader and module messages', async () => {
    const entry = (await loadAppCatalog()).entries.find((e) => e.language === 'en' && e.course === 'general')!;
    expect(entry.courseLabel).toBe('General English');
    expect(entry.languageName).toBe('Tiếng Anh');
    expect(entry.speech?.tags.length).toBeGreaterThan(0);
    const typedQuestion = [...entry.index.questions.values()].find((q) => q.kind === 'typed' && q.extensions?.['en:answer-mode'] === 'spelling');
    expect(typedQuestion).toBeTruthy();
  });

  it('every day of the real English course resolves its quests, lessons, test and questions', async () => {
    const entry = (await loadAppCatalog()).entries.find((e) => e.language === 'en' && e.course === 'general')!;
    for (const day of entry.index.days) {
      for (const id of [...day.mainQuestIds, ...(day.sideQuestIds ?? [])]) {
        const quest = entry.index.quests.get(id);
        expect(quest, id).toBeTruthy();
        for (const lessonId of quest!.lessonIds) expect(entry.index.lessons.has(lessonId), lessonId).toBe(true);
      }
      const test = entry.index.tests.get(day.testId);
      expect(test, day.testId).toBeTruthy();
      for (const id of test!.questionIds) expect(entry.index.questions.has(id), id).toBe(true);
    }
  });
});

describe('language step data: nothing is hard-coded per language', () => {
  it('every registry module is either selectable (has lessons) or listed as upcoming, never both and never dropped', async () => {
    const { registry } = await createAppRegistry();
    const catalog = await loadCatalog(registry);
    const withLessons = new Set(catalog.entries.map((entry) => entry.language));
    const upcoming = new Set(catalog.upcoming.map((item) => item.language));
    for (const mod of registry.list()) {
      const code = mod.manifest.code;
      expect(withLessons.has(code) !== upcoming.has(code), code).toBe(true);
    }
  });

  it('a module whose courses have no lessons is "upcoming" and becomes selectable once lessons exist', async () => {
    const mod = makeModule();
    const asRegistry = (pack: ContentPack) => ({
      list: () => [mod],
      getContent: async () => ({ ok: true, value: pack }),
      getMessages: async () => ({ ok: true, value: {} }),
    }) as unknown as LanguageRegistry;
    const empty = await loadCatalog(asRegistry({ ...makePack(), lessons: [], quests: [] }));
    expect(empty.entries).toEqual([]);
    expect(empty.upcoming).toEqual([{ language: LANG, languageName: 'Ngôn ngữ thử', glyph: 'XX' }]);
    const authored = await loadCatalog(asRegistry(makePack()));
    expect(authored.entries.map((entry) => entry.course)).toEqual([COURSE]);
    expect(authored.upcoming).toEqual([]);
  });
});

describe('compact course reloads', () => {
  it('keeps the real placement plan and grading questions in the same public outline', async () => {
    const language = 'ko';
    const { registry } = await createAppRegistry();
    const { entries: [complete] } = await loadCatalog(registry, undefined, { language });
    const module = registry.list().find((item) => item.manifest.code === language)!;
    const { entries: [compact] } = await loadCatalog(registry, undefined, {
      language, readOutline: async () => courseOutline(complete!.pack, module),
    });
    expect(complete!.placement?.checkpoints.length).toBeGreaterThan(0);
    expect(compact!.placement).toEqual(complete!.placement);
    for (const point of complete!.placement!.checkpoints) {
      for (const id of point.questionIds) expect(compact!.index.questions.get(id)).toEqual(complete!.index.questions.get(id));
    }
    expect(courseContentFor(parseRoute(paths.section(language, complete!.course, 'placement')))).toBe('outline');
  });

  it('keeps scheduling and question identity without loading lesson bodies for the overview', async () => {
    const pack = makePack();
    const mod = makeModule();
    const outline = courseOutline(pack, mod);
    const full = buildCourseIndex(pack, COURSE);
    const compact = buildCourseIndex(outline.pack, COURSE);
    expect(computeCourseState(compact, emptyProgress())).toEqual(computeCourseState(full, emptyProgress()));
    expect(outline.questionIds.toSorted()).toEqual([...full.questions.keys()].toSorted());
    expect(outline.pack.lessons.every(({ blocks, questions }) => blocks.length === 0 && questions.length === 0)).toBe(true);
    const getContent = vi.fn(async () => ({ ok: true, value: pack }));
    const registry = { list: () => [mod], getContent, getMessages: async () => ({ ok: true, value: {} }) } as unknown as LanguageRegistry;
    const catalog = await loadCatalog(registry, {}, { language: LANG, readOutline: async () => outline });
    expect(catalog.entries[0]!.lessonCount).toBe(full.lessons.size);
    expect(getContent).not.toHaveBeenCalled();
    expect(courseContentFor(parseRoute(paths.section(LANG, COURSE, 'vocabulary')))).toBe('outline');
    expect(courseContentFor(parseRoute(paths.quest(LANG, COURSE, 'm1')))).toEqual({ kind: 'quest', id: 'm1' });
    expect(courseContentFor(parseRoute(paths.test(LANG, COURSE, 't1')))).toEqual({ kind: 'test', id: 't1' });
    const parts = courseParts(pack);
    for (const quest of pack.quests) {
      const part = parts.find(({ keys }) => keys.includes(`quest:${quest.id}`))!.part;
      for (const id of quest.lessonIds) expect(part.lessons.find((item) => item.id === id)).toEqual(full.lessons.get(id));
    }
    for (const test of pack.tests ?? []) {
      const part = parts.find(({ keys }) => keys.includes(`test:${test.id}`))!.part;
      for (const id of test.questionIds) expect(part.questions.find((item) => item.id === id)).toEqual(full.questions.get(id));
    }
  });
});

describe('course picker', () => {
  it('lists courses with lessons and links to /learn/:lang/:course', async () => {
    renderApp('/courses');
    expect(await screen.findByText('Ngôn ngữ thử')).toBeTruthy();
    expect(screen.getByText('Khóa thử')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: /Vào học/u })).toHaveLength(1); // the stub course has no lessons
    expect((screen.getByRole('link', { name: /Vào học/u }) as HTMLAnchorElement).getAttribute('href')).toBe(`/learn/${LANG}/${COURSE}`);
    expect(makeCatalog().entries).toHaveLength(1);
  });

  it('shows languages without lessons as "Sắp có" and not as a link', async () => {
    renderApp('/courses', { catalog: makeCatalog(makePack(), ['xx-YY'], [{ language: 'yy', languageName: 'Ngôn ngữ chờ', glyph: 'YY' }]) });
    expect(await screen.findByText('Ngôn ngữ chờ')).toBeTruthy();
    expect(screen.getByText('SẮP CÓ')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: /Vào học/u })).toHaveLength(1);
  });

  it('opens on the last used course from "/"', async () => {
    renderApp('/');
    expect(await screen.findByText('Nhiệm vụ hôm nay')).toBeTruthy();
    expect(window.location.pathname).toBe(`/learn/${LANG}/${COURSE}`);
  });

  it('shows a friendly page for an unknown course', async () => {
    renderApp('/learn/nope/nothing');
    expect(await screen.findByText('Không tìm thấy trang này.')).toBeTruthy();
  });
});

describe('routes', () => {
  it('shows the lesson skeleton while waiting for its course and removes it when the lesson is ready', async () => {
    const store = createProgressStore(createMemoryStorage());
    store.saveProfile({ version: 1, displayName: 'Minh', onboarded: true, course: { language: LANG, course: COURSE } });
    window.history.pushState(null, '', paths.quest(LANG, COURSE, 'm1'));
    let resolveCatalog!: (catalog: Catalog) => void;
    const pending = new Promise<Catalog>((resolve) => { resolveCatalog = resolve; });
    const { container } = render(<App load={() => pending} services={{ store, now: () => new Date(2026, 0, 5) }} />);
    expect(screen.getByRole('status').classList.contains('load-skeleton--lesson')).toBe(true);
    expect(screen.queryByRole('button', { name: 'Bắt đầu luyện' })).toBeNull();
    await act(async () => { resolveCatalog(makeCatalog()); });
    expect(await screen.findByRole('button', { name: 'Bắt đầu luyện' })).toBeTruthy();
    expect(container.querySelector('.load-skeleton')).toBeNull();
  });

  it('only starts speculative work for an opted-in learning link after intent', () => {
    const preload = vi.fn();
    const requested = paths.quest(LANG, COURSE, 'm1');
    render(<RoutePrefetch.Provider value={preload}>
      <Link to={requested} prefetch>Tiếp tục</Link>
      <Link to={paths.picker()}>Về khóa học</Link>
    </RoutePrefetch.Provider>);
    expect(preload).not.toHaveBeenCalled();
    fireEvent.focusIn(screen.getByRole('link', { name: 'Về khóa học' }));
    expect(preload).not.toHaveBeenCalled();
    const link = screen.getByRole('link', { name: 'Tiếp tục' });
    const focusCheck = vi.spyOn(link, 'matches').mockReturnValue(true);
    fireEvent.focusIn(link);
    expect(preload).toHaveBeenCalledExactlyOnceWith(requested);
    focusCheck.mockRestore();
    preload.mockClear();
    const touch = new MouseEvent('pointerdown', { bubbles: true, button: 0 });
    Object.defineProperties(touch, { isPrimary: { value: true }, pointerType: { value: 'touch' } });
    fireEvent(link, touch);
    expect(preload).toHaveBeenCalledExactlyOnceWith(requested);
    expect(window.location.pathname).toBe('/');
  });
  it('parses and builds paths, including ids with colons', () => {
    expect(parseRoute('/')).toEqual({ name: 'home' });
    expect(parseRoute('/courses')).toEqual({ name: 'picker' });
    expect(parseRoute('/learn/a/b/roadmap')).toEqual({ name: 'section', language: 'a', course: 'b', section: 'roadmap' });
    expect(parseRoute(paths.section('a', 'b', 'settings'))).toEqual({ name: 'section', language: 'a', course: 'b', section: 'settings' });
    expect(parseRoute('/learn/a/b')).toEqual({ name: 'today', language: 'a', course: 'b' });
    expect(parseRoute(paths.quest('a', 'b', 'x:quest:1'))).toEqual({ name: 'quest', language: 'a', course: 'b', questId: 'x:quest:1' });
    expect(parseRoute(paths.test('a', 'b', 't:1'))).toEqual({ name: 'test', language: 'a', course: 'b', testId: 't:1' });
    expect(parseRoute(paths.day('a', 'b', 'd:1'))).toEqual({ name: 'today', language: 'a', course: 'b', dayId: 'd:1' });
  });
  it('rejects malformed paths', () => {
    for (const bad of ['/x', '/learn', '/learn/a', '/learn/a/b/quest', '/learn/a/b/what/1', '/learn/a/b/day/1/extra', '/learn/a/b/roadmap/1', '/courses/x', '/learn/%E0/b']) {
      expect(parseRoute(bad)).toEqual({ name: 'not-found' });
    }
  });
});
