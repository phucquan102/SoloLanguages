import type { Vocab } from '@solo/content-schema';
import rows from './krdict.json' with { type: 'json' };

const levels = ['dictionary-basic', 'dictionary-intermediate', 'dictionary-advanced'] as const;
const topics = [
  'Con người và sức khỏe', 'Sinh hoạt và gia đình', 'Xã hội và cộng đồng', 'Kinh tế và công việc',
  'Văn hóa và giải trí', 'Giáo dục', 'Thiên nhiên và môi trường', 'Khái niệm và đặc điểm',
  'Ngôn ngữ và giao tiếp', 'Tôn giáo', 'Ăn uống', 'Khoa học',
];

const source = {
  title: 'Từ điển tiếng Hàn cơ bản · Viện Quốc ngữ Quốc gia Hàn Quốc',
  url: 'https://krdict.korean.go.kr/download/downloadPopup',
  entriesUrl: 'https://krdict.korean.go.kr/vie/dicSearch/SearchView?ParaWordNo=',
  license: 'CC BY-SA 2.0 KR',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/kr/',
};

type DictionaryRow = readonly [item: number, headword: string, meaning: string, level: 0 | 1 | 2, topic: number, pronunciation: string];

const words: readonly Vocab[] = (rows as unknown as readonly DictionaryRow[]).map(([item, headword, meaning, level, topic, pronunciation]) => ({
  id: `ko:vocab:krdict-${item}`,
  headword,
  glosses: { vi: meaning },
  levelCode: levels[level],
  ...(topics[topic] ? { topic: { vi: topics[topic] } } : {}),
  fields: pronunciation ? { pronunciation: `[${pronunciation}]` } : {},
  examples: [],
  provenance: {
    source: { file: source.url, declaration: 'Korean Basic Dictionary (JSON)', item },
    license: source.license, attribution: source.title, version: '2026-11-19', retrievedAt: '2026-12-12T00:00:00.000Z',
  },
}));

export const vocabularyBank = {
  words, source,
  levels: {
    [levels[0]]: 'Sơ cấp · từ điển',
    [levels[1]]: 'Trung cấp · từ điển',
    [levels[2]]: 'Cao cấp · từ điển',
  },
};
