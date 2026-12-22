import { lessons } from './src/reading.ts';
import { generatePrimaryAudio } from '../../tools/speech/primary-audio.mjs';

await generatePrimaryAudio({
  folder: new URL('./audio/', import.meta.url), lang: 'vi-VN', voice: 'vi-VN-HoaiMyNeural',
  texts: lessons.flatMap(lesson => lesson.items.map(item => item.audio)),
});
