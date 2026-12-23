import { shuffleOrder } from '@solo/core';
import { useEffect, useState } from 'react';
import { lessons, letterNames } from '../../../../languages/vi/src/reading.ts';
import type { Exercise } from '../../../../languages/vi/src/reading.ts';
import { NavIcon } from '../components/NavIcon.tsx';
import { SpeechProvider, useSpeech } from '../speech/SpeechProvider.tsx';
import { stopCurrentSound } from '../speech/sound-bus.ts';
import { useProfile, useServices } from '../state.tsx';
import './vietnamese.css';

const speech = { tags: ['vi-VN'] };
const questions = lessons.flatMap(lesson => lesson.items);
const oralLessons = lessons.filter(unit => unit.items[0]?.oral);
const fluencyGroups = Array.from(new Set(oralLessons.map(unit => unit.topic)), topic => ({
  topic, units: oralLessons.filter(unit => unit.topic === topic),
}));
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

function letterName(value: string) {
  return value === 'i' || value === 'y' ? letterNames[value] : undefined;
}

function instruction(item: Exercise) {
  if (letterName(item.answer)) return 'Điền i ngắn hay y dài?';
  if (item.oral) return 'Con đọc to nhé!';
  if (item.dictation) return 'Nghe rồi viết tiếng còn thiếu.';
  if (item.parts) return 'Tiếng này có vần nào?';
  if (item.chunks) return 'Xếp thành câu.';
  if (item.options.includes('ưu')) return 'Chọn vần, chưa thêm dấu thanh.';
  if (item.prompt.includes('…')) return 'Điền chữ còn thiếu.';
  if (item.prompt.includes('+')) return 'Ghép lại thành tiếng nào?';
  return 'Chạm vào tiếng con tìm được.';
}

function feedback(item: Exercise, choice: string) {
  if (item.chunks) return choice.startsWith(item.chunks[0]!)
    ? 'Đầu câu đúng rồi. Con đặt cụm có dấu chấm ở cuối nhé.'
    : `Tìm chữ hoa. Đặt “${item.chunks[0]}” ở đầu câu nhé.`;
  if (item.dictation) return `Con viết “${choice}”. Thử viết “${item.answer}” nhé. ${item.tip}`;
  if (!item.parts) return item.tip;
  const [vowel, last] = item.answer;
  const hints = [];
  if (choice[0] !== vowel) hints.push(vowel === 'ă' ? 'Tìm ă có nét cong như cái bát.' : 'Tìm â có mái nhọn.');
  if (choice[1] !== last) hints.push(`Chữ cuối là “${last}”.`);
  return hints.join(' ');
}

function Listen({ text, label, slow = false }: { text: string; label: string; slow?: boolean }) {
  const speaker = useSpeech();
  const owner = (slow ? 'slow-' : 'listen-') + text;
  const playing = speaker.playing && speaker.playingOwner === owner;
  return <button type="button" className="btn vi-listen" aria-label={label} data-playing={playing}
    disabled={!speaker.canSpeak(text, 'vi-VN')}
    onClick={() => speaker.speak(text, 'vi-VN', { owner, rate: slow ? 0.75 : 1 })}>
    <NavIcon name="practice" />{label}
  </button>;
}

function Result({ item, solved, choice, first }: { item: Exercise; solved: boolean; choice: string; first: string }) {
  const previous = solved ? first : choice;
  const name = letterName(item.answer);
  const priorName = letterName(previous);
  const [left, right] = item.prompt.split('…');
  const correction = item.parts ? 'Chưa đúng. Nhìn lại vần nhé!' : 'Chưa đúng. Con thử lại nhé!';
  return <div className="vi-result" data-kind={solved ? 'yes' : 'retry'}>
    <div role="status" aria-atomic="true">
      <strong className="vi-verdict"><NavIcon name={solved ? 'check' : 'close'} />
        {solved ? `Đúng rồi! ${item.audio}` : correction}</strong>
      {item.filled ? <div className="vi-completed">{left}<mark>{item.filled}</mark>{right}</div> : null}
      {!solved ? <p>{feedback(item, choice)}</p> : null}
      {item.parts ? <div className="vi-join">
        <b>{item.answer[0]} + {item.answer[1]}</b> → <b>{item.answer}</b> → <b>{item.prompt}</b>
      </div> : solved ? <p>{item.tip}</p> : null}
    </div>
    {name ? <div className="vi-compare">
      {previous !== item.answer && priorName ? <Listen text={priorName} label={'Nghe ' + priorName} /> : null}
      <Listen text={name + '|' + item.audio} label={'Nghe ' + name + ' và cả từ'} />
    </div> : null}
    {item.parts ? <div className="vi-compare">
      {previous !== item.answer ? <Listen slow text={previous} label={`Nghe lại vần ${previous}`} /> : null}
      <Listen slow text={item.answer} label={`Nghe ${previous === item.answer ? 'lại ' : ''}vần ${item.answer}`} />
    </div> : null}
    {item.parts ? <details>
      <summary>Ghép từng bước</summary>
      <p>{item.answer} + {item.parts[2]} → {item.prompt.slice(item.parts[0]!.length)}</p>
      <p>{item.parts[0]} + {item.prompt.slice(item.parts[0]!.length)} → {item.prompt}</p>
      <Listen slow text={item.answer + '|' + item.audio} label={`Nghe ${item.answer} rồi nghe ${item.audio}`} />
    </details> : null}
  </div>;
}

export default function VietnamesePage() {
  const { remote } = useServices();
  const { dispatch } = useProfile();
  useEffect(() => {
    dispatch({ type: 'select-course', course: { language: 'vi', course: 'primary' } });
  }, [dispatch]);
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
    {round && item ? <button className="btn btn-primary" onClick={() => setMenu(false)}>Tiếp tục bài đang học</button> : null}
    {missed.length > 0 ? <div className="card vi-review">
      <h2>Những câu cần ôn · {missed.length}</h2>
      <p>Đọc lại trước khi nghe mẫu. Câu trả lời đúng ngay lần đầu sẽ rời danh sách ôn.</p>
      <button className="btn btn-primary" onClick={() => begin(missed.slice(0, 6))}>Ôn {Math.min(6, missed.length)} câu</button>
      <details><summary>Xem bé nhầm ở đâu</summary>{missed.map(key =>
        <p key={key}><b>{questions[key]!.prompt}</b> · {questions[key]!.oral ? errors[key] : `Đã trả lời ${errors[key]} → ${questions[key]!.answer}`}</p>)}</details>
    </div> : null}
    <div className="vi-fluency-start">
      <h2>Luyện đọc trơn</h2>
      <p>Đọc một tiếng, nối thành cụm, rồi đọc cả câu. Cho bé đọc thành tiếng trước khi nghe mẫu.</p>
      {fluencyGroups.map(({ topic, units }) => (
        <div key={topic ?? 'intro'} className="vi-topic">
          {topic ? <h3>{topic}</h3> : null}
          {units.map(unit => (
            <button key={unit.title} aria-label={unit.title} className="btn btn-ghost"
              onClick={() => begin(unit.items.map(q => questions.indexOf(q)))}>
              {topic ? unit.title.slice(topic.length + 3) : unit.title}
            </button>
          ))}
        </div>
      ))}
    </div>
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

  return <section className="vi-reading vi-playing">
    <button className="btn btn-ghost vi-back" onClick={() => { stopCurrentSound(); setMenu(true); }}>‹ Danh sách bài</button>
    {item ? <div key={id} className="card vi-stage">
      <div className="vi-top"><span>{lesson?.title}</span><b>Câu {index + 1}/{round.ids.length}</b></div>
      <progress max={round.ids.length} value={index + Number(round.solved)} aria-label="Tiến độ" />
      <p className="vi-instruction">{instruction(item)}</p>
      <h1 className={item.parts || (item.oral && !item.prompt.includes(' ')) ? 'vi-word' : undefined}>{item.prompt}</h1>
      <div className="vi-speakers">
        <Listen text={item.audio} label={item.dictation ? 'Nghe câu' : 'Nghe mẫu'} />
        <Listen text={item.audio} label="Nghe chậm" slow />
      </div>
      {speaker.failedOwner ? <p role="alert">Chưa nghe được. Con chạm nút nghe lần nữa nhé.</p> : null}
      {item.oral ? <>
        {index === 0 && lesson ? <details className="vi-coach">
          <summary>Cách kèm bé đọc bài này</summary><p>{lesson.guide}</p>
        </details> : null}
        <OralPractice item={item} checked={round.solved} needsReview={Boolean(mistaken)}
          onMark={read => choose(read ? item.answer : 'Còn đánh vần hoặc cần gợi ý')} />
      </> : null}
      {item.dictation ? (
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
      ) : null}
      {item.chunks ? <>
        <div className="vi-line">{round.solved ? item.answer : round.tiles.map(tile =>
          <button className="btn btn-ghost" key={tile} onClick={() => save({ errors, round: { ...round, tiles: round.tiles.filter(t => t !== tile) } })}>{tile}</button>)}</div>
        {!round.solved ? <small>Chạm lại một cụm để bỏ chọn.</small> : null}
      </> : null}
      {order.length && !(item.chunks && round.solved) ? <div className="vi-options vi-answers" data-letters={Boolean(letterName(item.answer))}>{order.map(n => {
        const value = item.options[n]!;
        const correct = Boolean(first && !item.chunks && value === item.answer);
        const incorrect = !item.chunks && !correct && (value === first || value === round.last);
        return <button key={value} type="button" className="btn btn-ghost"
          disabled={round.solved || round.tiles.includes(value) || (!item.chunks && (value === first || value === round.last))}
          data-right={correct} data-wrong={incorrect}
          data-playing={speaker.playingOwner === 'choice-' + value}
          aria-description={correct ? 'Đáp án đúng' : incorrect ? 'Đã chọn sai' : undefined}
          onClick={() => {
            if (!item.chunks) {
              const sound = item.parts ? value : letterName(value);
              if (sound) speaker.speak(sound, 'vi-VN', { owner: 'choice-' + value });
              choose(value);
              return;
            }
            const tiles = [...round.tiles, value];
            if (tiles.length === order.length) choose(tiles.join(' '));
            else save({ errors, round: { ...round, tiles } });
          }}>{value}{correct || incorrect ? <span className="vi-sign"><NavIcon name={correct ? 'check' : 'close'} /></span> : null}</button>;
      })}</div> : null}
      {!item.oral && first ? <Result item={item} solved={round.solved} first={first} choice={round.last ?? first} /> : null}
      {round.solved ? <button className="btn btn-primary vi-next" onClick={() => {
        stopCurrentSound();
        save({ errors, round: { ...round, index: index + 1, last: '', writing: '', solved: false } });
      }}>{index + 1 === round.ids.length ? 'Xem kết quả' : 'Câu tiếp theo'}<NavIcon name="arrow" /></button> : null}
    </div> : <div className="card vi-stage">
      <h1>{round.ids.every(key => questions[key]!.oral) ? 'Đọc trơn ngay lần đầu' : 'Đúng ngay lần đầu'} {round.ids.length - wrong.length}/{round.ids.length}</h1>
      {wrong.map(key => {
        const q = questions[key]!;
        return <article key={key}><b>{q.prompt}</b>
          {q.oral ? <p>Cùng đọc lại một lần nữa.</p> : <>
            <p className="vi-summary-miss">✕ Con chọn {round.first[round.ids.indexOf(key)]}</p>
            <p className="vi-summary-hit">✓ Đúng là {q.answer}</p>
          </>}
          <Listen text={q.audio} label="Nghe mẫu" />
        </article>;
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
    {checked ? <div role="status" className="vi-result" data-kind={needsReview ? 'review' : 'yes'}>
      <strong className="vi-verdict"><NavIcon name={needsReview ? 'review' : 'check'} />
        {needsReview ? 'Đã lưu để ôn. Mình cùng đọc lại nhé!' : 'Con đã đọc trơn rồi!'}</strong>
    </div>
      : <div className="vi-fluency-mark">
        <p>Người lớn đánh dấu theo lần bé tự đọc đầu tiên.</p>
        <div className="vi-options">
          <button type="button" className="btn btn-primary" onClick={() => onMark(true)}>Đọc trơn</button>
          <button type="button" className="btn btn-ghost" onClick={() => onMark(false)}>Còn cần ghép</button>
        </div>
      </div>}
  </>;
}
