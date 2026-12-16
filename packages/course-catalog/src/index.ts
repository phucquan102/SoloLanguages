import { createMemoryStateProvider, createRegistry } from '@solo/language-sdk';
import type { LanguageModule, LanguageRegistry, RegistrySource } from '@solo/language-sdk';
import type { ModuleGrade } from '@solo/core';
import { asContentPack, buildCourseIndex, courseHasLessons, createGrader } from '@solo/core';
import {quickPlacement} from '@solo/core';
import type { CourseIndex, Grader } from '@solo/core';
import type { ContentPack, Vocab } from '@solo/content-schema';
import * as english from '@solo/lang-en';
import * as korean from '@solo/lang-ko';
import * as chinese from '@solo/lang-zh';

export interface VocabularyBank {
  readonly words: readonly Vocab[];
  readonly levels: Readonly<Record<string, string>>;
  readonly source: { readonly title: string; readonly url: string; readonly license: string; readonly licenseUrl: string; readonly entriesUrl?: string };
}

type VocabularyBankLoader = (course: string) => Promise<VocabularyBank | undefined>;

export interface ConversationSentence {
  readonly id: string;
  readonly topic: string;
  readonly text: string;
  readonly meaning: string;
  readonly speak?: string | undefined;
}

export interface ConversationBank {
  readonly sentences: readonly ConversationSentence[];
  readonly topics: Readonly<Record<string, string>>;
}

type ConversationBankLoader = (course: string) => Promise<ConversationBank | undefined>;

/** A language package: default export is the module, `gradeAnswer` is the optional per-question grader. */
interface ModuleNamespace {
  readonly default: LanguageModule;
  readonly gradeAnswer?: ModuleGrade;
  readonly loadVocabularyBank?: VocabularyBankLoader;
  readonly loadConversationBank?: ConversationBankLoader;
}

/**
 * First-party modules, bundled at build time (ADR 0001). Adding a language means adding its package here.
 * Codes are read from each manifest; nothing in the app branches on a language code.
 */
const namespaces: readonly ModuleNamespace[] = [english, chinese, korean];

export const sources: readonly RegistrySource[] = namespaces.map((ns) => ({ id: ns.default.manifest.code, load: async () => ns }));

/** Module graders by language code (the registry snapshot drops non-standard exports). */
export const graders: Readonly<Record<string, ModuleGrade | undefined>> = Object.fromEntries(
  namespaces.map((ns) => [ns.default.manifest.code, ns.gradeAnswer]),
);

export const vocabularyBanks: Readonly<Record<string, VocabularyBankLoader | undefined>> = Object.fromEntries(
  namespaces.map((ns) => [ns.default.manifest.code, ns.loadVocabularyBank]),
);

export const conversationBanks: Readonly<Record<string, ConversationBankLoader | undefined>> = Object.fromEntries(
  namespaces.map((ns) => [ns.default.manifest.code, ns.loadConversationBank]),
);

export function newVocabularyWords(base: readonly Vocab[], bank: VocabularyBank): readonly Vocab[] {
  const headwords = new Set(base.map((word) => word.headword.normalize('NFC')));
  return bank.words.filter((word) => !headwords.has(word.headword.normalize('NFC')));
}

export async function createAppRegistry(): Promise<{ registry: LanguageRegistry; issues: readonly string[] }> {
  const registry = createRegistry({ stateProvider: createMemoryStateProvider({}, { defaultEnabled: true }) });
  const result = await registry.discover(sources);
  return { registry, issues: result.issues.map((issue) => issue.message) };
}

export interface StudyCourse {
  language: string;
  course: string;
  module: LanguageModule;
  pack: ContentPack;
  index: CourseIndex;
  grader: Grader;
}

/** Server startup fails if discovery/content fails rather than serving a partial curriculum. */
export async function loadStudyCourses(): Promise<readonly StudyCourse[]> {
  const { registry, issues } = await createAppRegistry();
  if (issues.length) throw new Error(`Module discovery failed: ${issues.join('; ')}`);
  const courses: StudyCourse[] = [];
  for (const module of registry.list()) {
    const loaded = await registry.getContent(module.manifest.code);
    const pack = loaded.ok ? asContentPack(loaded.value) : undefined;
    if (!pack) throw new Error(`Invalid content: ${module.manifest.code}`);
    for (const course of module.courses) {
      if (!courseHasLessons(pack, course.code)) continue;
      const index=buildCourseIndex(pack,course.code);
      if(module.placement?.course===course.code&&module.placement.checkpoints&&!quickPlacement(index,module.placement))throw new Error(`Invalid placement plan for ${module.manifest.code}/${course.code}`);
      const bank = await vocabularyBanks[module.manifest.code]?.(course.code);
      const coursePack = bank ? { ...pack, vocab: [...pack.vocab, ...newVocabularyWords(pack.vocab, bank)] } : pack;
      courses.push({ language: module.manifest.code, course: course.code, module, pack: coursePack,
        index,
        grader: createGrader({ grade: graders[module.manifest.code], textTools: module.textTools }),
      });
    }
  }
  return courses;
}
