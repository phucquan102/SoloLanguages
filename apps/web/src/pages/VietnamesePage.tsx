import { shuffleOrder } from '@solo/core';
import { useEffect, useState } from 'react';
import { lessons } from '../../../../languages/vi/src/reading.ts';
import type { Exercise } from '../../../../languages/vi/src/reading.ts';
import { SpeakButton } from '../components/SpeakButton.tsx';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import { stopCurrentSound } from '../speech/sound-bus.ts';
import { useServices } from '../state.tsx';
import './vietnamese.css';

const speech = { tags: ['vi-VN'] };
const questions = lessons.flatMap(lesson => lesson.items);
type Round = { index: number; last?: string; ids: number[]; first: string[]; solved: boolean; tiles: string[]; seed: string };
type Practice = { round?: Round; errors: Record<number, string> };

function restore(key: string): Practice {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null') as Practice;
    const { round, errors } = value;
    if (errors && Object.entries(errors).every(([id, text]) => questions[Number(id)] && typeof text === 'string')
      && (!round || (Number.isInteger(round.index) && round.index >= 0 && round.index <= round.ids.length && round.ids.length && round.ids.every(id => Number.isInteger(id) && questions[id])
        && round.first.length <= round.ids.length && round.first.every(text => typeof text === 'string')
        && round.tiles.every(tile => typeof tile === 'string')))) return value;
  } catch { /* The activity also works without device storage. */ }
  return { errors: {} };
}

function feedback(item: Exercise, choice: string) {
  if (!item.parts) return item.tip;
  const [vowel, last] = item.answer;
  return [
    choice[0] !== vowel ? `Nhìn chữ giữa: con chọn “${choice[0]}”, trong tiếng này là “${vowel}”.` : '',
    choice[1] !== last ? `Chữ cuối là “${last}”, con vừa chọn “${choice[1]}”.` : '',
  ].join(' ');
}

export default function VietnamesePage() {
  const { remote } = useServices();
  const storageKey = 'solo:vi-reading:v1:' + (remote?.initial.user.id ?? 'local');
  return <SpeechProvider speech={speech} recordedOnly><Reading key={storageKey} storageKey={storageKey} /></SpeechProvider>;
}

function Reading({ storageKey }: { storageKey: string }) {
  const [state, setState] = useState(() => restore(storageKey));
  const [menu, setMenu] = useState(!state.round);
  const { round, errors } = state;
  const missed = Object.keys(errors).map(Number);
  const index = round?.index ?? 0;
  const id = round?.ids[index];
  const item = id === undefined ? undefined : questions[id];
  const lesson = lessons.find(unit => item && unit.items.includes(item));
  useEffect(() => () => stopCurrentSound(), []);
  useEffect(() => { window.scrollTo(0, 0); }, [menu, id]);

  function save(next: Practice) {
    setState(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Keep in memory. */ }
  }
  function begin(ids: number[]) {
    stopCurrentSound();
    save({ errors, round: { index: 0, ids, first: [], solved: false, tiles: [], seed: String(Math.random()) } });
    setMenu(false);
  }
  function choose(choice: string) {
    if (!item || id === undefined || !round || round.solved) return;
    const solved = choice === item.answer;
    const first = round.first[index] ? round.first : [...round.first, choice];
    const updated = { ...errors };
    if (!solved) updated[id] = first[index]!;
    else if (first[index] === item.answer) delete updated[id];
    save({ errors: updated, round: { ...round, solved, first, last: choice, tiles: [] } });
  }

  if (menu || !round) return <section className="vi-reading">
    <h1>Tiếng Việt lớp 1</h1>
    <p>Đọc chậm từng tiếng, chỉ vào từng chữ rồi ghép lại. Mỗi lượt 6 câu.</p>
    <details className="vi-coach">
      <summary>Cách kèm bé khi đọc nhầm “bắt”</summary>
      <p>Che chữ b. Cho bé chỉ vào dấu cong của ă, rồi chỉ chữ t. Cùng đọc “ă – tờ – ăt”, thêm sắc thành “ắt”. Mở chữ b và đọc “bờ – ắt – bắt”.</p>
      <p>Đặt “bắt” cạnh “bắp” để so chữ cuối. Sau đó đặt “bắp” cạnh “bấp” để so ă và â. Cho bé đọc lại trong “bắt bóng”, “bắp ngô”, “bấp bênh”.</p>
    </details>
    {round && item ? <button className="btn btn-primary" onClick={() => setMenu(false)}>Tiếp tục bài đang học</button> : null}
    {missed.length > 0 ? <div className="card vi-review">
      <h2>Những câu cần ôn · {missed.length}</h2>
      <p>Đọc lại trước khi nghe mẫu. Câu trả lời đúng ngay lần đầu sẽ rời danh sách ôn.</p>
      <button className="btn btn-primary" onClick={() => begin(missed.slice(0, 6))}>Ôn {Math.min(6, missed.length)} câu</button>
      <details><summary>Xem bé nhầm ở đâu</summary>{missed.map(key =>
        <p key={key}><b>{questions[key]!.prompt}</b> · Đã chọn {errors[key]} → {questions[key]!.answer}</p>)}</details>
    </div> : null}
    <div className="vi-lessons">{lessons.map((unit, i) => <article key={unit.title} className="card">
      <h2>{i + 1}. {unit.title}</h2><p>{unit.guide}</p>
      <button className="btn btn-ghost" aria-label={'Học ' + unit.title} onClick={() => begin(unit.items.map(q => questions.indexOf(q)))}>Bắt đầu học</button>
    </article>)}</div>
  </section>;

  const wrong = round.ids.filter((key, i) => round.first[i] && round.first[i] !== questions[key]!.answer);
  const first = round.first[index];
  const mistaken = item && first && first !== item.answer;
  const order = item ? [...shuffleOrder(item.options.length, round.seed + ':' + id)] : [];
  if (item?.chunks && order.every((n, i) => n === i)) order.reverse();

  return <section className="vi-reading">
    <button className="btn btn-ghost" onClick={() => { stopCurrentSound(); setMenu(true); }}>‹ Danh sách bài</button>
    {item ? <div key={id} className="card vi-stage">
      <p>{lesson?.title} · Câu {index + 1}/{round.ids.length}</p>
      <progress max={round.ids.length} value={index + Number(round.solved)} aria-label="Tiến độ" />
      <p>{item.parts ? 'Tiếng này có vần nào?' : item.prompt.includes('…') ?
        item.options.includes('ưu') ? 'Chọn vần trước khi thêm dấu thanh.' : 'Điền chữ còn thiếu.' :
        item.prompt.includes('+') ? 'Ghép thành tiếng nào?' : 'Đọc rồi chọn.'}</p>
      <h1 className={item.parts ? 'vi-word' : undefined}>{item.prompt}</h1>
      {item.chunks ? <>
        <div className="vi-line">{round.solved ? item.answer : round.tiles.map(tile =>
          <button className="btn btn-ghost" key={tile} onClick={() => save({ errors, round: { ...round, tiles: round.tiles.filter(t => t !== tile) } })}>{tile}</button>)}</div>
        {!round.solved ? <small>Chạm lại một cụm để bỏ chọn.</small> : null}
      </> : null}
      <div className="vi-options">{order.map(n => {
        const value = item.options[n]!;
        return <button key={value} type="button" className="btn btn-ghost"
          disabled={round.solved || round.tiles.includes(value) || (!item.chunks && (value === first || value === round.last))}
          data-right={round.solved && value === item.answer}
          onClick={() => {
            if (!item.chunks) return choose(value);
            const tiles = [...round.tiles, value];
            if (tiles.length === order.length) choose(tiles.join(' '));
            else save({ errors, round: { ...round, tiles } });
          }}>{value}</button>;
      })}</div>
      <div role="status">
        {round.solved ? <strong>Đúng rồi! {item.audio}</strong> : mistaken ? <p>Con vừa chọn “{round.last}”. {feedback(item, round.last ?? first)} Thử lại nhé!</p> : null}
        {first && item.parts ? <div className="vi-parts">
          <div>{item.answer[0]} + {item.answer[1]} → <strong>{item.answer}</strong></div>
          <div>{item.answer} + {item.parts[2]} → <strong>{item.prompt.slice(item.parts[0]!.length)}</strong></div>
          <div>{item.parts[0]} + {item.prompt.slice(item.parts[0]!.length)} → <strong>{item.prompt}</strong></div>
        </div> : null}
        {round.solved ? <p>{item.tip}</p> : null}
      </div>
      <SpeakButton lang="vi-VN" text={item.audio} label="Nghe mẫu" />
      {round.solved ? <button className="btn btn-primary" onClick={() => {
        stopCurrentSound();
        save({ errors, round: { ...round, index: index + 1, last: '', solved: false } });
      }}>{index + 1 === round.ids.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button> : null}
    </div> : <div className="card vi-stage">
      <h1>Đúng ngay lần đầu {round.ids.length - wrong.length}/{round.ids.length}</h1>
      {wrong.map(key => {
        const q = questions[key]!;
        return <article key={key}><b>{q.prompt}</b><p>Con chọn {round.first[round.ids.indexOf(key)]} → Đáp án {q.answer}</p><small>{q.tip}</small></article>;
      })}
      {wrong.length ? <button className="btn btn-primary" onClick={() => begin(wrong)}>Ôn lại {wrong.length} câu vừa nhầm</button> : <p>Con đã làm đúng cả lượt. Hãy đọc lại cho thầy cô nghe nhé!</p>}
      <button className="btn btn-ghost" onClick={() => { save({ errors }); setMenu(true); }}>Chọn bài khác</button>
    </div>}
  </section>;
}
