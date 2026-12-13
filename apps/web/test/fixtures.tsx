import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ContentPack, Lesson, LessonBlock, Question } from '@solo/content-schema';
import { createMemoryStorage, createProgressStore, progressKey } from '@solo/core';
import type { KeyValueStorage } from '@solo/core';
import type { LanguageModule } from '@solo/language-sdk';
import { App } from '../src/App.tsx';
import { buildEntries } from '../src/catalog.tsx';
import type { Catalog } from '../src/catalog.tsx';

export const LANG = 'xx';
export const COURSE = 'c1';

const provenance = {
  source: { file: 'fixture.ts', declaration: 'fixture' },
  license: 'LicenseRef-Test', attribution: 'test', version: '1', retrievedAt: '2026-01-01T00:00:00.000Z',
} as const;

export const choice = (id: string, options: string[], correctIndex: number, extra: Partial<Question> = {}): Question => ({
  id, kind: 'choice', prompt: { vi: `Hỏi ${id}` }, options, correctIndex, explanations: { vi: `Giải thích ${id}` }, provenance, ...extra,
} as Question);
export const typed = (id: string, acceptedAnswers: string[]): Question => ({
  id, kind: 'typed', prompt: { vi: `Gõ ${id}` }, acceptedAnswers, explanations: { vi: `Giải thích ${id}` }, provenance,
});

export const lesson = (id: string, blocks: LessonBlock[], questions: Question[], skill = 'vocabulary'): Lesson => ({
  id, stageId: 'xx:stage:1', skill, titles: { vi: `Bài ${id}` }, blocks, questions, provenance,
});

const quest = (id: string, title: string, lessonIds: string[], xp: number) => ({
  id, stageId: 'xx:stage:1', titles: { vi: title }, skill: 'vocabulary', minutes: 5, xp, lessonIds, optional: false, provenance,
});

export function makePack(): ContentPack {
  return {
    schemaVersion: 1,
    language: LANG,
    stages: [{ id: 'xx:stage:1', courseCode: COURSE, order: 0, levelCode: null, labels: { vi: 'Giai đoạn' }, provenance }],
    vocab: [],
    lessons: [
      lesson('l1', [{ kind: 'text', text: { vi: 'Nội dung một' } }], [choice('q1', ['a', 'b', 'c'], 1)]),
      lesson('l2', [{ kind: 'text', text: { vi: 'Nội dung hai' } }], [typed('q2', ['hello'])]),
      lesson('l3', [{ kind: 'text', text: { vi: 'Nội dung phụ' } }], [choice('q3', ['x', 'y'], 0)]),
    ],
    quests: [quest('m1', 'Nhiệm vụ một', ['l1'], 10), quest('m2', 'Nhiệm vụ hai', ['l2'], 15), quest('s1', 'Luyện thêm', ['l3'], 5)],
    days: [{
      id: 'd1', stageId: 'xx:stage:1', unitId: 'xx:unit:1', day: 1, mainQuestIds: ['m1', 'm2'], sideQuestIds: ['s1'], testId: 't1', provenance,
    }],
    tests: [{ id: 't1', kind: 'daily', passRatio: 0.85, questionIds: ['a1', 'a2', 'a3', 'a4'], provenance }],
    placement: [],
    assessments: [
      choice('a1', ['p', 'q'], 0), choice('a2', ['p', 'q'], 1), choice('a3', ['p', 'q'], 0), typed('a4', ['ok']),
    ],
  };
}

const textTools = {
  normalize: (text: string) => text,
  compareAnswer: (input: string, accepted: readonly string[]) => ({ correct: accepted.includes(input.trim().toLowerCase()) }),
};

export function makeModule(speechTags: string[] = ['xx-YY']): LanguageModule {
  return {
    manifest: { code: LANG, bcp47: LANG, nativeName: 'Native', glyph: 'XX', names: { vi: 'Ngôn ngữ thử' }, scripts: ['Latn'], direction: 'ltr', version: '0.1.0' },
    levelFrameworks: [],
    courses: [{ code: COURSE, framework: 'f', levels: [] }, { code: 'stub', framework: 'f', levels: [] }],
    textTools,
    speech: { tags: speechTags },
  } as unknown as LanguageModule;
}

export function makeCatalog(pack: ContentPack = makePack(), speechTags: string[] = ['xx-YY'], upcoming: Catalog['upcoming'] = []): Catalog {
  const mod = makeModule(speechTags);
  return { entries: buildEntries(mod, pack, { 'course.c1': 'Khóa thử', 'skill.vocabulary': 'Từ vựng' }, undefined), upcoming, issues: [] };
}

export interface Harness {
  readonly storage: KeyValueStorage;
  readonly store: ReturnType<typeof createProgressStore>;
}

export const NAME = 'Minh';

/** Renders the app. By default the learner has already finished onboarding (profile "Minh" on course xx/c1). */
export function renderApp(path: string, { catalog = makeCatalog(), storage = createMemoryStorage(), now = new Date(2026, 0, 5), onboarded = true, seed }: {
  catalog?: Catalog; storage?: KeyValueStorage; now?: Date; onboarded?: boolean; seed?: () => string;
} = {}) {
  window.history.pushState(null, '', path);
  const store = createProgressStore(storage);
  if (onboarded && store.loadProfile().status === 'missing') {
    store.saveProfile({ version: 1, displayName: NAME, onboarded: true, course: { language: LANG, course: COURSE } });
  }
  const view = render(<App load={async () => catalog} services={{ store, now: () => now, ...(seed ? { seed } : {}) }} />);
  return { ...view, store, storage };
}

export const click = (name: string | RegExp) => act(() => { fireEvent.click(screen.getByRole('button', { name })); });
export const clickLink = (name: string | RegExp) => act(() => { fireEvent.click(screen.getByRole('link', { name })); });

export const answerChoice = (label: string) => {
  act(() => { fireEvent.click(screen.getByLabelText(label)); });
  click('Kiểm tra');
};
export const answerTyped = (value: string) => {
  act(() => { fireEvent.change(screen.getByRole('textbox'), { target: { value } }); });
  click('Kiểm tra');
};

export { progressKey };

/** Choose a labelled option through the shared dropdown, as a learner would. */
export async function openDropdown(label: string) {
  const trigger = await waitFor(() => {
    const button = screen.getByRole('button', { name: label }) as HTMLButtonElement;
    if (button.disabled) throw new Error('Waiting for the dropdown to be interactive');
    return button;
  });
  fireEvent.click(trigger);
  return trigger;
}

export async function pickDropdown(label: string, option: string, search?: string) {
  const trigger = await openDropdown(label);
  if (search) fireEvent.change(await screen.findByRole('combobox', { name: `Tìm trong ${label}` }), { target: { value: search } });
  const item = await screen.findByRole('option', { name: option });
  // Headless UI handles combobox selection on mousedown to keep the input focused.
  fireEvent.mouseDown(item, { button: 0 });
  if (item.isConnected) fireEvent.click(item);
  await waitFor(() => {
    if (trigger.getAttribute('aria-expanded') !== 'false') throw new Error('Waiting for the dropdown to close');
  });
}
