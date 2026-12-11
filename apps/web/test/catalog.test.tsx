import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ContentPack } from '@solo/content-schema';
import type { LanguageRegistry } from '@solo/language-sdk';
import { loadAppCatalog, loadCatalog } from '../src/catalog.tsx';
import { createAppRegistry } from '../src/modules.ts';
import { parseRoute, paths } from '../src/router.tsx';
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
