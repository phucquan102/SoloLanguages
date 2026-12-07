import type { Topik1VocabRow } from '../manifest/topik1.ts';
import type { ChoiceSpec } from './lesson-template.ts';

/** Explicit sets of twelve previously taught words; all distractors are genuine retrieval practice. */
export function vocabularyPairReviews(available:readonly Pick<Topik1VocabRow,'id'|'hangul'|'gloss'>[],ids:readonly string[],keys:readonly [number,number]):readonly [ChoiceSpec,ChoiceSpec] {
 const rows=ids.map(id=>{
  const row=available.find(row=>row.id===`ko:vocab:${id}`);
  if(!row) throw new Error(`Unknown review word: ${id}`);
  return row;
 });
 if(rows.length!==12) throw new Error('Pair review needs twelve words');
 const question=(offset:number,correct:number):ChoiceSpec=>{
  const group=rows.slice(offset,offset+6);
  const pairs=[group.slice(0,2),group.slice(2,4),group.slice(4,6)];
  const selected=pairs[correct]!;
  if(!selected) throw new Error('Review answer index must be within options');
  return [`Ôn từ đã học: chọn cặp có nghĩa “${selected.map(row=>row.gloss.vi).join(' / ')}”, theo đúng thứ tự.`,pairs.map(pair=>pair.map(row=>row.hangul).join(' / ')) as [string,string,string],correct,'Đọc cả hai từ trong mỗi phương án, che nghĩa rồi tự nhắc lại; giữ đúng thứ tự của cặp.'];
 };
 return [question(0,keys[0]),question(6,keys[1])];
}

/** Two retrieval tasks over the same six lesson words; retains the established option/feedback format. */
export function vocabularyPairPractice(available:readonly Pick<Topik1VocabRow,'id'|'hangul'|'gloss'>[],ids:readonly string[],keys:readonly [number,number]):readonly [ChoiceSpec,ChoiceSpec] {
 if(ids.length!==6) throw new Error('Pair practice needs six words');
 const [first,second]=vocabularyPairReviews(available,[...ids,...ids],keys);
 const practice=(q:ChoiceSpec):ChoiceSpec=>[q[0].replace('Ôn từ đã học: chọn cặp có nghĩa','Chọn cặp từ có nghĩa'),q[1],q[2],q[3]];
 return [practice(first),practice(second)];
}

/** Three-word groups for late consolidation: eighteen explicit known words, two retrieval tasks. */
export function vocabularyTripleReviews(available:readonly Pick<Topik1VocabRow,'id'|'hangul'|'gloss'>[],ids:readonly string[],keys:readonly [number,number]):readonly [ChoiceSpec,ChoiceSpec] {
 if(ids.length!==18) throw new Error('Triple review needs eighteen words');
 const rows=ids.map(id=>{const row=available.find(r=>r.id===`ko:vocab:${id}`);if(!row)throw new Error(`Unknown review word: ${id}`);return row;});
 const question=(offset:number,correct:number):ChoiceSpec=>{
  const groups=[0,3,6].map(i=>rows.slice(offset+i,offset+i+3));const selected=groups[correct];
  if(!selected)throw new Error('Review answer index must be within options');
  return [`Ôn từ đã học: chọn bộ ba có nghĩa “${selected.map(r=>r.gloss.vi).join(' / ')}”, theo đúng thứ tự.`,groups.map(g=>g.map(r=>r.hangul).join(' / ')) as [string,string,string],correct,'Đọc cả ba từ, giữ đúng thứ tự và phân biệt nghĩa từng mục trong bộ.'];
 };
 return [question(0,keys[0]),question(9,keys[1])];
}
export function vocabularyTriplePractice(available:readonly Pick<Topik1VocabRow,'id'|'hangul'|'gloss'>[],ids:readonly string[],keys:readonly [number,number]):readonly [ChoiceSpec,ChoiceSpec] {
 if(ids.length!==9)throw new Error('Triple practice needs nine words');
 const [first,second]=vocabularyTripleReviews(available,[...ids,...ids],keys);
 const practice=(q:ChoiceSpec):ChoiceSpec=>[q[0].replace('Ôn từ đã học: chọn bộ ba','Chọn bộ ba từ'),q[1],q[2],q[3]];
 return [practice(first),practice(second)];
}
