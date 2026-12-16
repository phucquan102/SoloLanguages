import { writeFileSync } from 'node:fs';
import { audioKey } from '@solo/core';
import pack from '../src/content/index.ts';
import { original } from '../src/conversations/original.ts';
import { topics } from '../src/conversations/topics.ts';

const count = 3000;
const units = {
  basics: ['t1', 't16'],
  people: ['t12'],
  routine: ['t4', 't7', 't10', 't11', 'topik2-1', 'topik2-14'],
  food: ['t9'],
  shopping: ['t8', 'topik2-7', 'topik3-3'],
  transport: ['t6', 't15', 'topik2-2'],
  travel: ['t13', 'topik2-11', 'topik2-13'],
  appointments: ['t3', 't5', 't18', 'topik2-3', 'topik3-2'],
  school: ['t2', 't20', 'topik2-12', 'topik3-1', 'topik3-8'],
  work: ['t19', 'topik2-6', 'topik3-7', 'topik3-11'],
  home: ['topik2-9'],
  phone: ['t22'],
  health: ['topik2-5', 'topik3-4'],
  services: ['topik2-10', 'topik3-6', 'topik3-12'],
  leisure: ['t14', 't21', 'topik2-8', 'topik3-9'],
  problems: ['t17', 'topik2-4', 'topik2-15', 'topik2-16', 'topik3-5', 'topik3-10'],
};
const topicByUnit = new Map(Object.entries(units).flatMap(([topic, ids]) => ids.map(id => [`ko:unit:${id}`, topic])));
const signalTopics = [
  ['health', /병원|진료|약국|처방|치과|몸살|알레르기|감기에|열이 나|기침|목이 아/u],
  ['food', /메뉴판|식당|김치찌개|비빔밥|음식을|맛있|맵게|반찬|요리|밥을 먹|커피를 마/u],
  ['services', /우체국|은행|통장|환전|소포|등기|송금|우표/u],
  ['travel', /공항|숙소|여권|탑승권|호텔|관광|여행|체크인|체크아웃/u],
  ['transport', /정류장|지하철|버스|택시|갈아타|횡단보도|신호등|기차역|교통카드/u],
  ['shopping', /할인|환불|사이즈|교환하|쇼핑|매장|사고 싶|물건을 샀/u],
  ['work', /회의|보고서|출장|팀장|퇴근|출근|직장|회사/u],
  ['phone', /답장|통화|전화해|전화하|휴대s?폰|휴대 전화|메시지|문자로|메일/u],
  ['people', /부모님|할아버지|할머니|친척|동생|사촌|가족|조카/u],
  ['school', /교실|수업|과제|교재|학교|이 책은|공부|시험/u],
  ['home', /청소|설거지|빨래|월세|관리실|집에|이사/u],
  ['leisure', /영화|전시|공연|등산|산책|그림을 그|취미/u],
  ['routine', /날씨|기온|일찍 일어나|늦게 자/u],
];
const whitespace = (text) => text.normalize('NFC').trim().replace(/\s+/gu, ' ');
const identity = (text) => whitespace(text).replace(/[^가-힣a-z0-9]+/giu, '').toLowerCase();
const cleanKo = (text) => /^[가-힣0-9 .,?!%·…\-]+$/u.test(text);
const goodEnding = /(?:요|니다|까|죠|다|네|래|나|자|어|지|해|봐|냐|군|게|줘|라|오|니|쯤)[.?!…]*$/u;
const candidates = new Map();

function add({ text, meaning, speak, topic, source, priority }) {
  const ko = whitespace(text);
  const vi = whitespace(meaning);
  const key = identity(ko);
  if (!cleanKo(ko) || key.length < 3 || key.length > 48 || vi.length < 5 || vi.length > 180 || !goodEnding.test(ko)) return;
  if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/u.test(vi) || !/[a-zÀ-ỹ]/iu.test(vi)) return;
  if (source !== 'authored' && /(?:tiểu từ|văn phong đuôi|ngữ pháp|chữ cái|phụ âm|nguyên âm|âm tiết)/iu.test(vi)) return;
  if ((candidates.get(key)?.priority ?? -1) >= priority) return;
  // Some lesson clips omit printed digits. Read the whole sentence when there is no matching spoken number.
  const voice = whitespace(!/\d/u.test(ko) ? (speak || ko) : ko);
  const phraseTopic = source === 'authored' ? topic : signalTopics.find(([, pattern]) => pattern.test(ko))?.[0] ?? topic;
  candidates.set(key, {
    priority,
    row: {
      id: `ko:conversation:${audioKey('ko-conversation', key)}`,
      topic: phraseTopic,
      text: ko,
      meaning: vi,
      ...(voice === ko ? {} : { speak: voice }),
      source,
    },
  });
}

for (const item of original) add({ ...item, source: 'authored', priority: 10 });

function addExample(block, topic, source, weight) {
  const meaning = block.translations?.vi;
  if (!meaning) return;
  if (/^[AB]: /u.test(block.text)) {
    const korean = block.text.split(' / ');
    const vietnamese = meaning.split(' / ');
    const audio = block.speak?.split(' | ');
    if (korean.length !== vietnamese.length) return;
    for (const [i, line] of korean.entries()) {
      add({ text: line.replace(/^[AB]: /u, ''), meaning: vietnamese[i].replace(/^[AB]: /u, ''), speak: audio?.[i], topic, source, priority: weight + 2 });
    }
    return;
  }
  const korean = block.text.split(/(?<=[.!?])\s+/u);
  const vietnamese = meaning.split(/(?<=[.!?])\s+/u);
  if (korean.length > 1 && korean.length === vietnamese.length) {
    for (const [i, line] of korean.entries()) add({ text: line, meaning: vietnamese[i], topic, source, priority: weight });
  } else {
    add({ text: block.text, meaning, speak: block.speak, topic, source, priority: weight });
  }
}

for (const lesson of pack.lessons) {
  const topic = topicByUnit.get(lesson.unitId);
  if (!topic) continue;
  for (const block of lesson.blocks) {
    if (block.kind === 'example') addExample(block, topic, lesson.id, lesson.stageId === 'ko:stage:topik3' ? 1 : 3);
  }
}
for (const word of pack.vocab) {
  const topic = topicByUnit.get(word.unitId);
  if (!topic) continue;
  for (const example of word.examples) addExample(example, topic, word.id, 1);
}

const rows = [...candidates.values()].sort((a, b) => b.priority - a.priority).slice(0, count).map(item => item.row);
if (rows.length !== count) throw new Error(`Expected ${count} conversation examples, found ${rows.length}`);
if (new Set(rows.map(row => row.id)).size !== count || rows.some(row => !Object.hasOwn(topics, row.topic))) throw new Error('Duplicate conversation ids or unknown topics');

const json = `[\n${rows.map(row => JSON.stringify(row)).join(',\n')}\n]\n`;
writeFileSync(new URL('../src/conversations/sentences.json', import.meta.url), json);
console.log(`Conversation bank: ${rows.length} sentences, ${rows.filter(row => row.source === 'authored').length} written for this feature.`);
console.log(Object.fromEntries(Object.keys(topics).map(topic => [topic, rows.filter(row => row.topic === topic).length])));
