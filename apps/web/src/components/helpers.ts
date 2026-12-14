import type { Question, Quest, Stage, Unit } from '@solo/content-schema';
import type { DayState } from '@solo/core';
import { resolveText } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { UI_LOCALE } from '../config.ts';

export const questTitle = (quest: Quest): string => resolveText(quest.titles, UI_LOCALE) || quest.id;

export function dayTopic(state: DayState): string {
  const quest = state.mainQuests[0]?.quest;
  return quest ? questTitle(quest) : resolveText(state.test?.test.exam?.title, UI_LOCALE);
}

export function skillLabel(entry: CatalogEntry, skill: string): string {
  const key = `skill.${skill}`;
  return Object.hasOwn(entry.messages, key) ? entry.messages[key]! : skill;
}

/** Text of the correct answer, for the "needs review" list. */
export function correctAnswerText(question: Question): string {
  if (question.kind === 'choice') {
    const option = question.options[question.correctIndex];
    return option === undefined ? '' : resolveText(option, UI_LOCALE);
  }
  return question.acceptedAnswers[0] ?? '';
}

/** Glyphs for the skill ids of the shared skill list; unknown ids get a neutral mark. Purely decorative. */
const SKILL_ICONS: Readonly<Record<string, string>> = {
  grammar: 'Aa', vocabulary: '▤', listening: '♫', speaking: '♬', reading: '▥', writing: '✎',
};
export const skillIcon = (skill: string): string => (Object.hasOwn(SKILL_ICONS, skill) ? SKILL_ICONS[skill]! : '◆');

export const stageLabel = (stage: Stage): string => resolveText(stage.labels, UI_LOCALE) || stage.levelCode || stage.id;
export const unitTitle = (unit: Unit | undefined, fallback: string): string => (unit ? resolveText(unit.titles, UI_LOCALE) || fallback : fallback);

export const initialOf = (name: string): string => ([...name.trim()][0] ?? '?').toUpperCase();
