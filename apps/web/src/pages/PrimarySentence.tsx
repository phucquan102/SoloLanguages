import { shuffleOrder } from '@solo/core';
import type { Vocab } from '@solo/content-schema';
import { useCallback, useState } from 'react';
import { SpeakButton } from '../components/SpeakButton.tsx';
import { useSpeech } from '../speech/SpeechProvider.tsx';
import { PrimaryPicture } from './PrimaryPicture.tsx';

export const levels = [
  ['Nhìn hình, nghe và gọi tên', 'Học 6 thẻ rồi chơi chọn hình. Con có thể nghe lại và nói theo.'],
  ['Nghe hiểu câu ngắn', 'Nghe cả câu rồi tìm hình phù hợp. Thử nhắc lại câu vừa nghe.'],
  ['Đọc hiểu', 'Đọc câu tiếng Anh và chọn nghĩa tiếng Việt.'],
  ['Ghép câu', 'Dựa vào nghĩa tiếng Việt, chạm từng từ để ghép câu. Chạm lại để bỏ từ.'],
  ['Nghe viết', 'Nghe và viết lại câu. Con có thể nghe nhiều lần. Bỏ qua viết hoa và dấu câu.'],
] as const;

const normalize = (text: string) => text.toLowerCase().replace(/[’'.,!?]/gu, '').trim().replace(/\s+/gu, ' ');

export function PrimarySentence({ grade, word, words, seed, onNext }: {
  grade: number; word: Vocab; words: readonly Vocab[]; seed: string; onNext: (missed: boolean) => void;
}) {
  const [heard, setHeard] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [done, setDone] = useState(false);
  const [entry, setEntry] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const [wrong, setWrong] = useState('');
  const listen = useCallback(() => { setHeard(true); setFailed(false); }, []);
  const fail = useCallback(() => setFailed(true), []);
  const speech = useSpeech();
  const example = word.examples[0]!;
  const sentence = example.text;
  const audio = grade === 2 || grade === 5;
  const tokens = sentence.replace(/[.,!?]/gu, '').split(' ');
  const order = [...shuffleOrder(tokens.length, seed + word.id)];
  if (order.every((value, i) => value === i)) order.reverse();
  const others = words.filter(item => item.id !== word.id);
  const options = [word, ...shuffleOrder(others.length, seed + word.id).slice(0, 2).map(i => others[i]!)];
  const answer = grade === 4 ? selected.map(i => tokens[i]).join(' ') : entry;
  function check(correct: boolean) {
    if (correct || attempts > 0) setDone(true);
    if (!correct) setAttempts(attempts + 1);
  }
  return <div className="grade-one-question">
    <p>{levels[grade - 1]![1]}</p>
    {audio || done ? <SpeakButton text={sentence} lang="en-GB" slow audioOnly onPlaybackStart={listen}
      onPlaybackFailure={fail} label={heard ? 'Nghe lại câu' : 'Nghe câu'} /> : null}
    {audio && !heard && (failed || !speech.canSpeak(sentence, 'en-GB')) && speech.availability !== 'loading'
      ? <button className="btn btn-ghost" onClick={() => onNext(true)}>Đưa câu chưa nghe được vào phần ôn</button> : null}
    {grade === 3 ? <strong lang="en-GB">{sentence}</strong> : null}
    {grade <= 3 ? <div className={grade === 2 ? 'grade-one-choices' : 'grade-one-question'}>
      {shuffleOrder(3, word.id + seed).map(i => {
        const option = options[i]!;
        return <button key={option.id} className="btn btn-ghost"
          disabled={done || (audio && !heard) || option.id === wrong}
          aria-label={grade === 2 ? option.glosses.vi : undefined}
          data-choice={done && option.id === word.id ? 'right' : option.id === wrong ? 'wrong' : undefined}
          onClick={() => {
            if (option.id !== word.id) setWrong(option.id);
            check(option.id === word.id);
          }}>
          {grade === 2 ? <PrimaryPicture id={option.id} /> : option.examples[0]!.translations.vi}
        </button>;
      })}
    </div> : <form onSubmit={event => {
      event.preventDefault();
      if (!done && answer.trim() && (!audio || heard)) check(normalize(answer) === normalize(sentence));
    }}>
      {grade === 4 ? <>
        <strong>{example.translations.vi}</strong>
        <div className="primary-words primary-answer" aria-label="Câu của con">
          {selected.map(index => <button type="button" key={index} className="btn btn-ghost" disabled={done}
            onClick={() => setSelected(selected.filter(i => i !== index))}>{tokens[index]}</button>)}
        </div>
        <div className="primary-words">
          {order.map(index => <button type="button" key={index} className="btn btn-ghost" disabled={done || selected.includes(index)}
            onClick={() => setSelected([...selected, index])}>{tokens[index]}</button>)}
        </div>
      </> : <input aria-label="Câu con nghe được" value={entry} disabled={done || !heard} autoComplete="off"
        spellCheck={false} autoCorrect="off" onChange={event => setEntry(event.target.value)} />}
      {!done ? <button className="btn btn-primary" disabled={!answer.trim() || (grade === 4 && selected.length !== tokens.length)}>Kiểm tra</button> : null}
    </form>}
    <div role="status">{done ? <>
      <strong>{attempts < 2 ? 'Đúng rồi!' : 'Mình cùng xem lại nhé.'}</strong>
      <p lang="en-GB">{sentence}</p><p>{example.translations.vi}</p>
    </> : attempts ? 'Thử lại một lần nữa nhé!' : null}</div>
    {done ? <button className="btn btn-primary" onClick={() => onNext(attempts > 0)}>Tiếp theo</button> : null}
  </div>;
}
