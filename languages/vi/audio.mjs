import { lessons, letterNames } from './src/reading.ts';
import { generatePrimaryAudio } from '../../tools/speech/primary-audio.mjs';

await generatePrimaryAudio({
  folder: new URL('./audio/', import.meta.url), lang: 'vi-VN', voice: 'vi-VN-HoaiMyNeural',
  texts: [...Object.values(letterNames), ...lessons.flatMap(lesson => lesson.items.flatMap(item => item.parts ? [item.audio, ...item.options] : [item.audio]))],
});
