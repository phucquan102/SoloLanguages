import { useState } from 'react';
import { own, shuffleOrder } from '@solo/core';
import { focusWords } from '@solo/lang-ko/focus-words';
import { useCourse } from '../state.tsx';
import { koreanWordPicture } from '../lesson/korean-word-pictures.ts';
import { stopCurrentSound } from '../speech/sound-bus.ts';
import { SpeakButton } from './SpeakButton.tsx';
import './focus-words.css';

type Word = ReturnType<typeof focusWords>[number];

function WordExercise({ target, words }: { target: Word; words: Word[] }) {
  const { progress, dispatch, today, sync } = useCourse();
  const [order] = useState(() => shuffleOrder(words.length, String(Math.random())));
  const [mode, setMode] = useState<'study' | 'fill' | 'listen'>('study');
  const listening = mode === 'listen';
  const [input, setInput] = useState('');
  const [answer, setAnswer] = useState('');
  const saved = own(progress.vocab, target.id);
  const busy = Boolean(sync?.busy || sync?.error);
  const picture = koreanWordPicture(target.word, target.meaning);
  function save() {
    if (!saved && !busy) dispatch({ type: 'vocab-added', vocabId: target.id, at: today });
  }
  function check(value: string) {
    const normalized = value.trim().normalize('NFC');
    if (!normalized || answer || busy) return;
    setAnswer(normalized);
    if (normalized !== target.word) save();
  }
  function reset() {
    stopCurrentSound();
    setAnswer('');
    setInput('');
  }
  return <>
    <div className="focus-options">
      {([['study', 'Học từ'], ['fill', 'Điền từ'], ['listen', 'Nghe chép']] as const).map(([key, label]) =>
        <button key={key} type="button" className="btn btn-ghost" aria-pressed={mode === key}
          onClick={() => { if (key !== mode) { reset(); setMode(key); } }}>{label}</button>)}
    </div>
    {listening ? <>
      <SpeakButton text={target.word} label="Nghe từ" audioOnly />
      <form onSubmit={event => { event.preventDefault(); check(input); }}>
        <input lang="ko" aria-label="Gõ từ tiếng Hàn vừa nghe" placeholder="Gõ từ vừa nghe" value={input}
          onChange={event => setInput(event.target.value)} disabled={Boolean(answer)} autoComplete="off"
          spellCheck={false} maxLength={40} onKeyDown={event => {
            if (event.key === 'Enter' && event.nativeEvent.isComposing) event.preventDefault();
          }} />
        {!answer ? <button className="btn btn-primary" disabled={busy || !input.trim()}>Kiểm tra</button> : null}
      </form>
    </> : mode === 'fill' && !answer ? <>
      <p lang="ko">{target.sentence.replace(target.word, '_____')}</p>
      <p>{target.translation}</p>
      <div className="focus-options">{order.map(i => {
        const option = words[i]!;
        return <button type="button" lang="ko" key={option.id} className="btn btn-ghost" disabled={busy}
          onClick={() => check(option.word)}>{option.word}</button>;
      })}</div>
    </> : null}
    {answer || mode === 'study' ? <>
      <div role="status">
        {answer && (answer === target.word ? 'Đúng rồi!' : <p>
          {listening ? 'Bạn gõ' : 'Bạn chọn'} <b lang="ko">{answer}</b>
          {!listening ? ' (' + words.find(w => w.word === answer)?.meaning + ')' : ''}. Hãy thử lại với từ dưới đây.
        </p>)}
        <p><span aria-hidden="true">{picture}</span> <strong lang="ko">{target.word}</strong> · {target.meaning}</p>
        <p lang="ko">{target.sentence}</p>
        <p>{target.translation}</p>
      </div>
      {!listening ? <SpeakButton text={target.word} itemLabel={target.word} /> : null}
      {answer ? <button type="button" className="btn btn-ghost" onClick={reset}>Làm lại</button> : null}
    </> : null}
    {saved ? <small>{saved.state === 'paused' ? 'Từ này đang tạm dừng ôn trong Sổ từ vựng.' : 'Đã có trong Sổ từ vựng.'}</small>
      : <button type="button" className="link" disabled={busy} onClick={save}>Thêm vào ôn tập</button>}
  </>;
}

export default function FocusWords({ unitId, day }: { unitId: string; day: number }) {
  const words = focusWords(unitId);
  const [index, setIndex] = useState((day - 1) % 4);
  const target = words[index];
  if (!target) return null;
  return <details className="lesson-visual-reference focus-words" onToggle={event => {
    if (!event.currentTarget.open) stopCurrentSound();
  }}>
    <summary>Từ trọng tâm · Điền từ và nghe chép</summary>
    <div>
      <small>Mỗi ngày một từ. Từ trả lời sai sẽ được thêm vào sổ ôn. Bài này không tính điểm.</small>
      <div className="focus-options">{words.map((word, i) =>
        <button type="button" key={word.id} className="btn btn-ghost" aria-pressed={index === i}
          onClick={() => { stopCurrentSound(); setIndex(i); }}>{i === (day - 1) % 4 ? 'Hôm nay' : 'Từ ' + (i + 1)}</button>)}</div>
      <WordExercise key={target.id} target={target} words={words} />
    </div>
  </details>;
}
