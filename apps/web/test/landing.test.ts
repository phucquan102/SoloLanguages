import landingHtml from '../landing.html?raw';
import { audioKey, resolveText } from '@solo/core';
import { expect, it } from 'vitest';
import { lessons } from '../../../languages/ko/src/content/hangul/h1.ts';

it('uses the real Hangul lesson’s example and question in the public preview', () => {
  const landing = new DOMParser().parseFromString(landingHtml, 'text/html');
  const lesson = lessons.find(({ id }) => id === 'ko:lesson:h1-vowels-basic')!;
  const sample = landing.querySelector<HTMLElement>('[data-preview]')!;
  const form = sample.querySelector('form')!;
  const question = lesson.questions.find(({ id }) => id === form.dataset.question)!;
  if (question.kind !== 'choice') throw new Error('The landing preview requires a choice question');
  expect(form.querySelector('legend')?.textContent?.trim()).toBe(resolveText(question.prompt, 'vi'));
  expect([...form.querySelectorAll('label')].map((label) => label.textContent?.trim()))
    .toEqual(question.options.map((option) => resolveText(option, 'vi')));
  const answer = form.querySelector('template')!;
  expect(answer.dataset.correct).toBe(String(question.correctIndex));
  expect(answer.content.textContent?.trim()).toBe(resolveText(question.explanations, 'vi'));
  const example = lesson.blocks.find((block) => block.kind === 'example' && block.text === '아 / 이');
  expect(example?.kind).toBe('example');
  const sounds = [...sample.querySelectorAll<HTMLButtonElement>('[data-audio]')];
  expect(sounds.map((button) => button.querySelector('[lang="ko"]')?.textContent)).toEqual(['아', '이']);
  expect(sounds.map((button) => button.dataset.audio)).toEqual(['아', '이'].map((text) => audioKey('ko-KR', text)));
});
