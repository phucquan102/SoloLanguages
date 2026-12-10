import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { ContentPack } from '@solo/content-schema';
import { asContentPack, buildCourseIndex, courseHasLessons, createGrader, isAiDraft } from '@solo/core';
import type { CourseIndex, Grader, ModuleGrade } from '@solo/core';
import type { LanguageModule, LanguageRegistry, Messages, SpeechConfig, TextTools } from '@solo/language-sdk';
import { UI_LOCALE } from './config.ts';
import {quickPlacement} from '@solo/core';
import type {QuickPlacement} from '@solo/core';
import { t } from './i18n/t.ts';
import { createAppRegistry, graders } from './modules.ts';

export interface CatalogEntry {
  readonly placement?:QuickPlacement|undefined;
  readonly language: string;
  readonly course: string;
  readonly languageName: string;
  readonly courseLabel: string;
  readonly glyph: string;
  /** BCP 47 tag of the target language, for `lang` attributes on target-language text. */
  readonly bcp47: string;
  readonly pack: ContentPack;
  readonly index: CourseIndex;
  readonly messages: Messages;
  readonly grader: Grader;
  readonly speech: SpeechConfig | undefined;
  readonly readingAid?: TextTools['readingAid'];
  readonly lessonCount: number;
  /** Some lesson of the course is an AI draft. */
  readonly draft: boolean;
}

/** A module found in the registry that has no course with authored lessons yet ("Sắp có"). */
export interface CatalogUpcoming {
  readonly language: string;
  readonly languageName: string;
  readonly glyph: string;
}

export interface Catalog {
  readonly entries: readonly CatalogEntry[];
  /** Registry modules that cannot be studied yet. They become selectable by themselves once lessons exist. */
  readonly upcoming: readonly CatalogUpcoming[];
  /** Human-readable load problems; a broken module never takes the others down. */
  readonly issues: readonly string[];
}

const displayName = (mod: LanguageModule): string =>
  Object.hasOwn(mod.manifest.names, UI_LOCALE) ? mod.manifest.names[UI_LOCALE]! : mod.manifest.nativeName;

export function buildEntries(mod: LanguageModule, pack: ContentPack, messages: Messages, grade: ModuleGrade | undefined): CatalogEntry[] {
  const { manifest } = mod;
  const grader = createGrader({ grade, textTools: mod.textTools });
  const entries: CatalogEntry[] = [];
  for (const course of mod.courses) {
    if (!courseHasLessons(pack, course.code)) continue; // stub courses are not offered
    const index = buildCourseIndex(pack, course.code);
    const placement=quickPlacement(index,mod.placement);
    if(mod.placement?.course===course.code&&mod.placement.checkpoints&&!placement)throw new Error('Invalid placement plan');
    entries.push({
      language: manifest.code,
      course: course.code,
      languageName: displayName(mod),
      courseLabel: Object.hasOwn(messages, `course.${course.code}`) ? messages[`course.${course.code}`]! : course.code,
      glyph: manifest.glyph,
      bcp47: manifest.bcp47,
      pack,
      index,
      placement,
      messages,
      grader,
      speech: mod.speech,
      readingAid: mod.textTools.readingAid,
      lessonCount: index.lessons.size,
      draft: [...index.lessons.values()].some(isAiDraft),
    });
  }
  return entries;
}

export async function loadCatalog(registry: LanguageRegistry, graderMap: Readonly<Record<string, ModuleGrade | undefined>> = graders): Promise<Catalog> {
  const entries: CatalogEntry[] = [];
  const upcoming: CatalogUpcoming[] = [];
  const issues: string[] = [];
  for (const mod of registry.list()) {
    const code = mod.manifest.code;
    try {
      const content = await registry.getContent(code);
      if (!content.ok) throw new Error(content.issue.message);
      const pack = asContentPack(content.value);
      if (!pack) throw new Error('content pack has an unexpected shape');
      const msgs = await registry.getMessages(code, UI_LOCALE);
      const messages = msgs.ok && msgs.value ? msgs.value : {};
      const built = buildEntries(mod, pack, messages, graderMap[code]);
      entries.push(...built);
      if (built.length === 0) upcoming.push({ language: code, languageName: displayName(mod), glyph: mod.manifest.glyph });
    } catch (error) {
      issues.push(t('picker.error', { code, message: error instanceof Error ? error.message : String(error) }));
    }
  }
  return { entries, upcoming, issues };
}

export async function loadAppCatalog(): Promise<Catalog> {
  const { registry, issues } = await createAppRegistry();
  const catalog = await loadCatalog(registry);
  return { entries: catalog.entries, upcoming: catalog.upcoming, issues: [...issues, ...catalog.issues] };
}

type CatalogState = { readonly status: 'loading' } | { readonly status: 'ready'; readonly catalog: Catalog } | { readonly status: 'error'; readonly message: string };

const CatalogContext = createContext<CatalogState>({ status: 'loading' });

export function CatalogProvider({ load, children }: { readonly load: () => Promise<Catalog>; readonly children: ReactNode }) {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });
  useEffect(() => {
    let cancelled = false;
    load().then(
      (catalog) => { if (!cancelled) setState({ status: 'ready', catalog }); },
      (error: unknown) => { if (!cancelled) setState({ status: 'error', message: error instanceof Error ? error.message : String(error) }); },
    );
    return () => { cancelled = true; };
  }, [load]);
  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  return useContext(CatalogContext);
}
