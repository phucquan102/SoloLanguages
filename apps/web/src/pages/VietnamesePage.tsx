import { shuffleOrder } from '@solo/core';
import { useEffect, useState } from 'react';
import { lessons } from '../../../../languages/vi/src/reading.ts';
import type { Exercise } from '../../../../languages/vi/src/reading.ts';
import { SpeakButton } from '../components/SpeakButton.tsx';
import { SpeechProvider, useSpeech } from '../speech/SpeechProvider.tsx';
import { stopCurrentSound } from '../speech/sound-bus.ts';
import { useServices } from '../state.tsx';
import './vietnamese.css';

const speech = { tags: ['vi-VN'] };
const questions = lessons.flatMap(lesson => lesson.items);
type Round = { index: number; last?: string; writing?: string; ids: number[]; first: string[]; solved: boolean; tiles: string[]; seed: string };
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
  const speaker = useSpeech();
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
    const solved = Boolean(item.oral) || choice === item.answer;
    const first = round.first[index] ? round.first : [...round.first, choice];
    const updated = { ...errors };
    if (choice !== item.answer) updated[id] = first[index]!;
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
    <div className="vi-fluency-start">
      <h2>Luyện đọc trơn</h2>
      <p>Đọc một tiếng, nối thành cụm, rồi đọc cả câu. Cho bé đọc thành tiếng trước khi nghe mẫu.</p>
      <div>{lessons.filter(unit => unit.items[0]?.oral).map(unit =>
        <button key={unit.title} className="btn btn-ghost" onClick={() => begin(unit.items.map(q => questions.indexOf(q)))}>{unit.title}</button>)}</div>
    </div>
    {round && item ? <button className="btn btn-primary" onClick={() => setMenu(false)}>Tiếp tục bài đang học</button> : null}
    {missed.length > 0 ? <div className="card vi-review">
      <h2>Những câu cần ôn · {missed.length}</h2>
      <p>Đọc lại trước khi nghe mẫu. Câu trả lời đúng ngay lần đầu sẽ rời danh sách ôn.</p>
      <button className="btn btn-primary" onClick={() => begin(missed.slice(0, 6))}>Ôn {Math.min(6, missed.length)} câu</button>
      <details><summary>Xem bé nhầm ở đâu</summary>{missed.map(key =>
        <p key={key}><b>{questions[key]!.prompt}</b> · {questions[key]!.oral ? errors[key] : `Đã trả lời ${errors[key]} → ${questions[key]!.answer}`}</p>)}</details>
    </div> : null}
    <div className="vi-lessons">{lessons.filter(unit => !unit.items[0]?.oral).map((unit, i) => <article key={unit.title} className="card">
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
      <p>{item.oral ? 'Con nhìn chữ rồi đọc thành tiếng.' : item.dictation ? 'Nghe cả câu rồi gõ tiếng còn thiếu.' : item.parts ? 'Tiếng này có vần nào?' : item.prompt.includes('…') ?
        item.options.includes('ưu') ? 'Chọn vần trước khi thêm dấu thanh.' : 'Điền chữ còn thiếu.' :
        item.prompt.includes('+') ? 'Ghép thành tiếng nào?' : 'Đọc rồi chọn.'}</p>
      <h1 className={item.parts ? 'vi-word' : undefined}>{item.prompt}</h1>
      {item.oral ? <>
        {index === 0 && lesson ? <details className="vi-coach">
          <summary>Cách kèm bé đọc bài này</summary><p>{lesson.guide}</p>
        </details> : null}
        <OralPractice item={item} checked={round.solved} needsReview={Boolean(mistaken)}
          onMark={read => choose(read ? item.answer : 'Còn đánh vần hoặc cần gợi ý')} />
      </> : null}
      {item.dictation ? <>
        <SpeakButton lang="vi-VN" text={item.audio} label="Nghe câu" audioOnly />
        <form className="vi-writing" onSubmit={event => {
          event.preventDefault();
          const value = round.writing?.trim().toLocaleLowerCase('vi').normalize('NFC');
          if (value) choose(value);
        }}>
          <label htmlFor="vi-missing-word">Tiếng còn thiếu</label>
          <input id="vi-missing-word" value={round.writing ?? ''} disabled={round.solved}
            autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} maxLength={32}
            onKeyDown={event => {
              if (event.key === 'Enter' && event.nativeEvent.isComposing) event.preventDefault();
            }}
            onChange={event => save({ errors, round: { ...round, writing: event.target.value } })} />
          {!round.solved ? <button className="btn btn-primary" disabled={!round.writing?.trim()}>Kiểm tra</button> : null}
        </form>
      </> : null}
      {item.chunks ? <>
        <div className="vi-line">{round.solved ? item.answer : round.tiles.map(tile =>
          <button className="btn btn-ghost" key={tile} onClick={() => save({ errors, round: { ...round, tiles: round.tiles.filter(t => t !== tile) } })}>{tile}</button>)}</div>
        {!round.solved ? <small>Chạm lại một cụm để bỏ chọn.</small> : null}
      </> : null}
      {order.length ? <div className="vi-options">{order.map(n => {
        const value = item.options[n]!;
        return <button key={value} type="button" className="btn btn-ghost"
          disabled={round.solved || round.tiles.includes(value) || (!item.chunks && (value === first || value === round.last))}
          data-right={round.solved && value === item.answer}
          onClick={() => {
            if (!item.chunks) {
              if (item.parts) speaker.speak(value, 'vi-VN');
              choose(value);
              return;
            }
            const tiles = [...round.tiles, value];
            if (tiles.length === order.length) choose(tiles.join(' '));
            else save({ errors, round: { ...round, tiles } });
          }}>{value}</button>;
      })}</div> : null}
      {!item.oral ? <div role="status">
        {round.solved ? <strong>Đúng rồi! {item.audio}</strong> : mistaken ? <p>Con vừa trả lời “{round.last}”. {feedback(item, round.last ?? first)} Thử lại nhé!</p> : null}
        {first && item.parts ? <div className="vi-parts">
          <div>{item.answer[0]} + {item.answer[1]} → <strong>{item.answer}</strong></div>
          <div>{item.answer} + {item.parts[2]} → <strong>{item.prompt.slice(item.parts[0]!.length)}</strong></div>
          <div>{item.parts[0]} + {item.prompt.slice(item.parts[0]!.length)} → <strong>{item.prompt}</strong></div>
        </div> : null}
        {round.solved ? <p>{item.tip}</p> : null}
      </div> : null}
      {item.parts && round.last ? <SpeakButton lang="vi-VN" text={round.last}
        label={`Nghe lại vần ${round.last}`} slow={false} /> : null}
      {!item.oral && !item.dictation ? <SpeakButton lang="vi-VN" text={item.audio} label="Nghe mẫu" /> : null}
      {round.solved ? <button className="btn btn-primary" onClick={() => {
        stopCurrentSound();
        save({ errors, round: { ...round, index: index + 1, last: '', writing: '', solved: false } });
      }}>{index + 1 === round.ids.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button> : null}
    </div> : <div className="card vi-stage">
      <h1>{round.ids.every(key => questions[key]!.oral) ? 'Đọc trơn ngay lần đầu' : 'Đúng ngay lần đầu'} {round.ids.length - wrong.length}/{round.ids.length}</h1>
      {wrong.map(key => {
        const q = questions[key]!;
        return <article key={key}><b>{q.prompt}</b><p>{q.oral ? round.first[round.ids.indexOf(key)] : `Con trả lời ${round.first[round.ids.indexOf(key)]} → Đáp án ${q.answer}`}</p>{q.tip ? <small>{q.tip}</small> : null}</article>;
      })}
      {wrong.length ? <button className="btn btn-primary" onClick={() => begin(wrong)}>Ôn lại {wrong.length} câu vừa nhầm</button> : <p>Con đã làm đúng cả lượt. Hãy đọc lại cho thầy cô nghe nhé!</p>}
      <button className="btn btn-ghost" onClick={() => { save({ errors }); setMenu(true); }}>Chọn bài khác</button>
    </div>}
  </section>;
}

function OralPractice({ item, checked, needsReview, onMark }: {
  item: Exercise; checked: boolean; needsReview: boolean; onMark: (read: boolean) => void;
}) {
  const [help, setHelp] = useState(false);
  return <>
    <button type="button" className="btn btn-ghost" aria-expanded={help} onClick={() => setHelp(!help)}>
      {help ? 'Ẩn gợi ý để đọc lại' : 'Mở gợi ý ghép và đọc'}
    </button>
    {help ? <div className="vi-parts">
      {item.oral?.map(step => <div key={step}>{step}</div>)}
    </div> : null}
    <SpeakButton lang="vi-VN" text={item.audio} label="Nghe mẫu" />
    {checked ? <p role="status">{needsReview ? 'Đã lưu để ôn. Con có thể ghép rồi đọc lại một lượt.' : 'Đã đánh dấu đọc trơn.'}</p>
      : <div className="vi-fluency-mark">
        <p>Người lớn đánh dấu theo lần bé tự đọc đầu tiên.</p>
        <div className="vi-options">
          <button type="button" className="btn btn-primary" onClick={() => onMark(true)}>Đọc trơn</button>
          <button type="button" className="btn btn-ghost" onClick={() => onMark(false)}>Còn cần ghép</button>
        </div>
      </div>}
  </>;
}
