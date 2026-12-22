import { primaryGrades } from '../src/grade-one.ts';
import { generatePrimaryAudio } from '../../../tools/speech/primary-audio.mjs';

await generatePrimaryAudio({
  folder: new URL('../audio/', import.meta.url), lang: 'en-GB', voice: 'en-GB-SoniaNeural',
  texts: primaryGrades.flat().flatMap(({ cards }) => cards.flatMap(({ vocab }) =>
    [vocab.headword, ...vocab.examples.map(({ text }) => text)])),
});
