import type { SpeechAct } from '../extension-schemas.ts';
import { adaptVietnameseQuestion } from '../vietnamese-question.ts';
import type { AudioStimulus, LessonBlock, LocalizedText, NarrationSegment, Question, TipVariant } from '@solo/content-schema';
import { authored } from '../provenance.ts';
import { hangulVocabManifest } from '../manifest/hangul.ts';
import type { AnswerMode } from '../../grading.ts';

/**
 * Authoring helpers shared by units H3 and later (H1 and H2 keep their own copies, which they were written with).
 * Same shapes and conventions as h2.ts: `stimulus` with a non-audio fallback for every listening question, `speak` on
 * examples (syllable blocks only, ` | ` between items), an explicit answer mode on every typed question (rule D1).
 */
export const vi = (text: string): LocalizedText => ({ vi: text });
export const ids = (...slugs: string[]): string[] => slugs.map((slug) => `ko:vocab:${slug}`);

export interface Listen { readonly speak: string; readonly fallback: string }
const stimulusOf = ({ speak, fallback }: Listen): { stimulus: AudioStimulus } =>
  ({ stimulus: { kind: 'audio', text: speak, fallback: { prompt: vi(fallback) } } });

export const LISTEN_BLOCK = 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn khối bạn nghe thấy.';
export const LISTEN_WORD = 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi chọn từ bạn nghe thấy.';
export const LISTEN_TYPE = 'Bấm Nghe (có thể nghe lại hoặc nghe chậm), rồi gõ từ bạn nghe thấy bằng Hangul.';

export const objective = ({ text }: { text: string }): LessonBlock => ({ kind: 'objective', text: vi(text) });
export const explain = ({ text }: { text: string }): LessonBlock => ({ kind: 'explanation', text: vi(text) });
export const note = ({ text }: { text: string }): LessonBlock => ({ kind: 'text', text: vi(text) });
export const tip = ({ variant, text }: { variant: TipVariant; text: string }): LessonBlock => ({ kind: 'tip', text: vi(text), variant });
export const mistake = ({ wrong, right, text }: { wrong: string; right: string; text: string }): LessonBlock =>
  ({ kind: 'mistake', wrong, right, note: vi(text) });
/** `transcription` is the reading aid under the text: `[Hangul reading] RR`. */
export function example({ text, translation, transcription, vocabIds, speak }: {
  text: string; translation: string; transcription: string; vocabIds?: string[]; speak?: string;
}): LessonBlock {
  const items = text.match(/[가-힣]+/gu) ?? [];
  // `speak` overrides the default (every block run) when the text also shows a reading next to the spelling.
  return { kind: 'example', text, ...(speak !== undefined ? { speak } : items.length === 0 ? {} : { speak: items.join(' | ') }),
    translations: vi(translation), transcription, ...(vocabIds === undefined ? {} : { vocabIds }) };
}

/** Question builders bound to the file that authors them (provenance). */
export function questionKit(file: string, authoredAt?: string) {
  const meta = ({ declaration, item }: { declaration: string; item: string }) => authored(file, declaration, item, authoredAt);
  function choice({ key, prompt, options, correctIndex, explanation, vocabIds, listen }: {
    key: string; prompt: string; options: (string | LocalizedText)[]; correctIndex: number;
    explanation: string; vocabIds?: string[]; listen?: Listen;
  }): Question {
    return adaptVietnameseQuestion({ id: `ko:question:${key}`, kind: 'choice', prompt: vi(prompt), options, correctIndex,
      explanations: vi(explanation), vocabIds: vocabIds ?? [],
      ...(listen === undefined ? {} : stimulusOf(listen)), ...meta({ declaration: 'practice', item: key }) });
  }
  function typed({ key, prompt, answers, mode, explanation, vocabIds, listen, nearMisses, speechAct }: {
    key: string; prompt: string; answers: string[]; mode: AnswerMode; explanation: string;
    vocabIds?: string[]; listen?: Listen; speechAct?: SpeechAct;
    /** Optional `ko:near-miss` patterns (guide D30). */
    nearMisses?: { answers: string[]; accepted: boolean; message: string }[];
  }): Question {
    return adaptVietnameseQuestion({ id: `ko:question:${key}`, kind: 'typed', prompt: vi(prompt), acceptedAnswers: answers,
      extensions: { 'ko:answer-mode': mode,
        ...(speechAct === undefined ? {} : { 'ko:speech-act': speechAct }),
        ...(nearMisses === undefined ? {} : { 'ko:near-miss': nearMisses.map((m) => ({ answers: m.answers, accepted: m.accepted, message: { vi: m.message } })) }) }, ...(listen === undefined ? {} : stimulusOf(listen)),
      explanations: vi(explanation), vocabIds: vocabIds ?? [], ...meta({ declaration: 'practice', item: key }) });
  }
  return { meta, choice, typed };
}

/** Manifest ids a unit owns for one lesson. */
export const introducedBy = (unit: string, lessonSlug: string): string[] => hangulVocabManifest
  .filter((row) => row.unitId === unit && row.lessonSlug === lessonSlug).map((row) => row.id);

/**
 * Teacher walkthrough (guide A-Tips / D24). `say` is the Vietnamese explanation (vi-VN); `hangul` is a Korean
 * demonstration (ko-KR) holding only Hangul syllables, spaces and commas (a comma gives a short pause in the voice).
 */
export const say = (text: string, pauseAfterMs = 300): NarrationSegment => ({ text, lang: 'vi-VN', pauseAfterMs });
export const hangul = (text: string, pauseAfterMs = 900): NarrationSegment => ({ text, lang: 'ko-KR', pauseAfterMs });
export const narration = ({ segments }: { segments: NarrationSegment[] }): LessonBlock =>
  ({ kind: 'narration', title: vi('Giảng bài'), segments });
