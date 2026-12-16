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
import { conversationBanks, createAppRegistry, graders, vocabularyBanks } from './modules.ts';
import type { ConversationBank, VocabularyBank } from '@solo/course-catalog';
import type { CourseOutline, CoursePart } from '../outline-assets.ts';
import type { CourseContent, CourseDetail } from './router.tsx';

export interface CatalogEntry {
  readonly placement?:QuickPlacement|undefined;
  readonly language: string;
  readonly course: string;
  readonly languageName: string;
  readonly courseLabel: string;
  readonly examFramework?: string;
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
  readonly outlineQuestionIds?: ReadonlySet<string>;
  readonly detail?: CourseDetail;
  readonly loadVocabularyBank?: (() => Promise<VocabularyBank | undefined>) | undefined;
  readonly loadConversationBank?: (() => Promise<ConversationBank | undefined>) | undefined;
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

export function buildEntries(mod: LanguageModule, pack: ContentPack, messages: Messages, grade: ModuleGrade | undefined, outline?: { questionIds: ReadonlySet<string>; detail?: CourseDetail }): CatalogEntry[] {
  const { manifest } = mod;
  const grader = createGrader({ grade, textTools: mod.textTools });
  const entries: CatalogEntry[] = [];
  for (const course of mod.courses) {
    if (!courseHasLessons(pack, course.code)) continue; // stub courses are not offered
    const index = buildCourseIndex(pack, course.code);
    const placement=quickPlacement(index,mod.placement);
    if(mod.placement?.course===course.code&&mod.placement.checkpoints&&!placement)throw new Error('Invalid placement plan');
    const loadBank = vocabularyBanks[manifest.code];
    const loadConversation = conversationBanks[manifest.code];
    const framework = mod.levelFrameworks.find((item) => item.code === course.framework && item.certification);
    const examFramework = framework ? messages[`framework.${framework.code}`] : undefined;
    entries.push({
      language: manifest.code,
      course: course.code,
      languageName: displayName(mod),
      courseLabel: Object.hasOwn(messages, `course.${course.code}`) ? messages[`course.${course.code}`]! : course.code,
      ...(examFramework ? { examFramework } : {}),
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
      ...(outline ? { outlineQuestionIds: outline.questionIds, ...(outline.detail ? { detail: outline.detail } : {}) } : {}),
      ...(loadBank ? { loadVocabularyBank: () => loadBank(course.code) } : {}),
      ...(loadConversation ? { loadConversationBank: () => loadConversation(course.code) } : {}),
      draft: [...index.lessons.values()].some(isAiDraft),
    });
  }
  return entries;
}

type CourseView = CourseOutline & { readonly detail?: CourseDetail };

interface CatalogOptions {
  readonly language?: string | undefined;
  readonly readOutline?: ((language: string) => Promise<CourseView | undefined>) | undefined;
}

export async function loadCatalog(registry: LanguageRegistry, graderMap: Readonly<Record<string, ModuleGrade | undefined>> = graders,
  { language, readOutline }: CatalogOptions = {},
): Promise<Catalog> {
  const entries: CatalogEntry[] = [];
  const upcoming: CatalogUpcoming[] = [];
  const issues: string[] = [];
  const modules = registry.list().filter((mod) => !language || mod.manifest.code === language);
  const results = await Promise.all(modules.map(async (mod) => {
    const code = mod.manifest.code;
    try {
      const [outline, msgs] = await Promise.all([readOutline?.(code), registry.getMessages(code, UI_LOCALE)]);
      const content = outline ? undefined : await registry.getContent(code);
      if (content && !content.ok) throw new Error(content.issue.message);
      const pack = asContentPack(outline?.pack ?? content?.value);
      if (!pack) throw new Error('content pack has an unexpected shape');
      const messages = msgs.ok && msgs.value ? msgs.value : {};
      const built = buildEntries(mod, pack, messages, graderMap[code], outline ? { questionIds: new Set(outline.questionIds), ...(outline.detail ? { detail: outline.detail } : {}) } : undefined);
      return { built, next: { language: code, languageName: displayName(mod), glyph: mod.manifest.glyph } };
    } catch (error) {
      return { issue: t('picker.error', { code, message: error instanceof Error ? error.message : String(error) }) };
    }
  }));
  for (const result of results) {
    if (result.built) {
      entries.push(...result.built);
      if (result.built.length === 0) upcoming.push(result.next);
    } else issues.push(result.issue);
  }
  return { entries, upcoming, issues };
}

declare const __SOLO_COURSE_OUTLINES__: Readonly<Record<string, string>>;
declare const __SOLO_COURSE_PARTS__: Readonly<Record<string, Readonly<Record<string, string>>>>;
const courseOutlines = typeof __SOLO_COURSE_OUTLINES__ !== 'undefined' ? __SOLO_COURSE_OUTLINES__ : {};
const courseParts = typeof __SOLO_COURSE_PARTS__ !== 'undefined' ? __SOLO_COURSE_PARTS__ : {};
const catalogLoads = new Map<string, Promise<Catalog>>();
let appRegistry: ReturnType<typeof createAppRegistry> | undefined;

const assets = new Map<string, Promise<unknown>>();
// The immutable HTTP cache can serve evicted units on later visits.
const assetCacheLimit = 20;
const catalogCacheLimit = 12;
function fetchAsset(path: string): Promise<unknown> {
  const cached = assets.get(path);
  if (cached) return cached;
  const pending: Promise<unknown> = fetch(path, { credentials: 'omit' }).then((response) => {
    if (!response.ok) throw new Error(`Course data returned ${response.status}`);
    return response.json();
  }).catch(() => { if (assets.get(path) === pending) assets.delete(path); return undefined; });
  if (assets.size >= assetCacheLimit) {
    const oldest = assets.keys().next().value;
    if (oldest !== undefined) assets.delete(oldest);
  }
  assets.set(path, pending);
  return pending;
}

async function fetchOutline(language: string, detail?: CourseDetail): Promise<CourseView | undefined> {
  const path = Object.hasOwn(courseOutlines, language) ? courseOutlines[language] : undefined;
  if (!path) return undefined;
  const key = detail ? `${detail.kind}:${detail.id}` : undefined;
  const index = courseParts[language];
  const url = key && index && Object.hasOwn(index, key) ? index[key] : undefined;
  if (detail && !url) return undefined;
  const [raw, part] = await Promise.all([
    fetchAsset(path) as Promise<Partial<CourseOutline> | undefined>,
    url ? fetchAsset(url) as Promise<Partial<CoursePart> | undefined> : undefined,
  ]);
  const pack = asContentPack(raw?.pack);
  if (!pack || !Array.isArray(raw?.questionIds) || !raw.questionIds.every((id) => typeof id === 'string')) return undefined;
  if (!detail) return { pack, questionIds: raw.questionIds };

  if (!part || !Array.isArray(part.lessons) || !Array.isArray(part.questions)) return undefined;
  const lessons = new Map(part.lessons.map((lesson) => [lesson.id, lesson]));
  if (detail.kind === 'quest') {
    const quest = pack.quests.find(({ id }) => id === detail.id);
    if (!quest || !quest.lessonIds.every((id) => lessons.has(id))) return undefined;
  } else {
    const test = pack.tests?.find(({ id }) => id === detail.id);
    const questions = new Set(part.questions.map(({ id }) => id));
    if (!test || !test.questionIds.every((id) => questions.has(id))) return undefined;
  }
  return { pack: { ...pack, lessons: pack.lessons.map((lesson) => lessons.get(lesson.id) ?? lesson), assessments: part.questions },
    questionIds: raw.questionIds, detail };
}

export function preloadVocabulary(language: string, course: string): Promise<VocabularyBank | undefined> | undefined {
  return Object.hasOwn(vocabularyBanks, language) ? vocabularyBanks[language]?.(course) : undefined;
}

export function loadAppCatalog(language?: string, mode: CourseContent = 'outline'): Promise<Catalog> {
  const scope = JSON.stringify([language ?? null, mode]);
  const full = mode !== 'full' && language ? catalogLoads.get(JSON.stringify([language, 'full'])) : undefined;
  const existing = full ?? catalogLoads.get(scope);
  if (existing) return existing;
  appRegistry ??= createAppRegistry();
  const pending = appRegistry.then(async ({ registry, issues }) => {
    const readOutline = mode === 'full' ? undefined : (code: string) => fetchOutline(code, mode === 'outline' ? undefined : mode);
    const catalog = await loadCatalog(registry, graders, { language, readOutline });
    if (catalog.issues.length > 0) catalogLoads.delete(scope);
    return { ...catalog, issues: [...issues, ...catalog.issues] };
  }).catch((error: unknown) => {
    appRegistry = undefined;
    catalogLoads.delete(scope);
    throw error;
  });
  if (catalogLoads.size >= catalogCacheLimit) {
    const oldest = catalogLoads.keys().next().value;
    if (oldest !== undefined) catalogLoads.delete(oldest);
  }
  catalogLoads.set(scope, pending);
  return pending;
}

type CatalogState = { readonly status: 'loading' } | { readonly status: 'ready'; readonly catalog: Catalog } | { readonly status: 'error'; readonly message: string };

const CatalogContext = createContext<CatalogState>({ status: 'loading' });

export function CatalogProvider({ load, language, children }: { readonly load: () => Promise<Catalog>; readonly language?: string | undefined; readonly children: ReactNode }) {
  const [resolved, setResolved] = useState<{ load: typeof load; language: string | undefined; state: CatalogState }>();
  useEffect(() => {
    let cancelled = false;
    load().then(
      (catalog) => { if (!cancelled) setResolved({ load, language, state: { status: 'ready', catalog } }); },
      (error: unknown) => { if (!cancelled) setResolved({ load, language, state: { status: 'error', message: error instanceof Error ? error.message : String(error) } }); },
    );
    return () => { cancelled = true; };
  }, [load, language]);
  const state: CatalogState = resolved && (resolved.load === load || (language && resolved.language === language))
    ? resolved.state : { status: 'loading' };
  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  return useContext(CatalogContext);
}
