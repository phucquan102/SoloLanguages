#!/usr/bin/env node
// Compact review sheet for language-accuracy review: only what a Korean teacher must verify, no code boilerplate.
// Usage: npm run review-sheet -w @solo/lang-ko -- t2 t3 > sheet.md   (unit slugs: h1..h5, t1, ...)
// Lean by default: choice questions show only the correct option, tests only typed answers.
// Near-miss feedback is auto-derived per answer, so it is grouped by message template (one example each).
// Flags: --full (all options and all tests, every near-miss), --narration (full lecture text).
// The lecture text is omitted (it restates the explanation blocks); pass --narration to include it in full.
import pack from '../src/content/index.ts';

const args = process.argv.slice(2);
const withNarration = args.includes('--narration');
const full = args.includes('--full');
const slugs = args.filter((a) => !a.startsWith('--'));
if (slugs.length === 0) {
  console.error('usage: review-sheet <unit-slug>... (e.g. t2 t3)');
  process.exit(1);
}

const vi = (text) => (typeof text === 'string' ? text : text?.vi ?? Object.values(text ?? {})[0] ?? '');
const slug = (id) => id.split(':').at(-1);
const mark = (ok) => (ok ? '✔' : '·');

function block(b) {
  switch (b.kind) {
    case 'objective': return `Mục tiêu: ${vi(b.text)}`;
    case 'explanation': return `Giải thích${b.pattern ? ` [${b.pattern}]` : ''}: ${vi(b.text)}`;
    case 'example': return `Ví dụ: ${b.text}${b.transcription ? ` ${b.transcription}` : ''} — ${vi(b.translations)}`;
    case 'visual': return [`Minh họa: ${vi(b.title)} — ${vi(b.text)}`,
      ...b.choices.map(({ symbol, sample, reading, description }) =>
        `  ${symbol} → ${sample} ${vi(reading)} — ${vi(description)}`)].join('\n');
    case 'mistake': return `Lỗi: ✗ ${b.wrong} → ✔ ${b.right} — ${vi(b.note)}`;
    case 'tip': return `Mẹo (${b.variant ?? '-'}): ${vi(b.text)}`;
    case 'narration': {
      const korean = [...new Set(b.segments.filter((s) => s.lang.startsWith('ko')).map((s) => s.text))];
      return withNarration
        ? `Giảng bài: ${b.segments.map((s) => (s.lang.startsWith('ko') ? `「${s.text}」` : s.text)).join(' ')}`
        : `Giảng bài (câu Hàn mẫu): ${korean.map((k) => `「${k}」`).join(' ')}`;
    }
    case 'text': return `Văn bản: ${vi(b.text)}`;
    default: return `${b.kind}: ${JSON.stringify(b)}`;
  }
}

const templates = new Map(); // message with Hangul masked -> { count, example }
const template = (message) => message.replace(/[\p{Script=Hangul}]+/gu, '…').replace(/(?:…[\s,.!?]*)+/gu, '…');

function question(q, n) {
  const lines = [`Q${n} [${q.kind}] ${vi(q.prompt)}${q.passage ? ` | ${q.passage}` : ''}`];
  if (q.stimulus) lines.push(`  nghe: 「${q.stimulus.text}」 dự phòng: ${vi(q.stimulus.fallback.prompt)}`);
  if (q.kind === 'choice') lines.push(full ? `  ${q.options.map((o, i) => `${mark(i === q.correctIndex)}${vi(o)}`).join(' | ')}` : `  đúng: ${vi(q.options[q.correctIndex])}`);
  else lines.push(`  đáp án: ${q.acceptedAnswers.slice(0, 4).join(' | ')}${q.acceptedAnswers.length > 4 ? ` (+${q.acceptedAnswers.length - 4})` : ''}`);
  const nearMiss = q.extensions?.['ko:near-miss'] ?? [];
  for (const m of nearMiss) {
    const key = `${m.accepted ? '✔' : '✗'} ${template(vi(m.message))}`;
    const seen = templates.get(key) ?? { count: 0, example: `${m.answers[0]} → ${vi(m.message)}` };
    templates.set(key, { ...seen, count: seen.count + 1 });
    if (full) lines.push(`  gần đúng ${m.accepted ? '✔' : '✗'} ${m.answers.slice(0, 2).join(' | ')} → ${vi(m.message)}`);
  }
  if (q.explanations) lines.push(`  giải thích: ${vi(q.explanations)}`);
  return lines.join('\n');
}

const units = slugs.map((s) => `ko:unit:${s}`);
const lessons = pack.lessons.filter((l) => units.includes(l.unitId));
if (lessons.length === 0) {
  console.error(`no lessons found for: ${slugs.join(' ')}`);
  process.exit(1);
}

const out = [`# Bản trích kiểm tra ngôn ngữ: ${slugs.join(', ')}`];
for (const lesson of lessons) {
  out.push(`\n## ${slug(lesson.id)} — ${vi(lesson.titles)}`);
  const guide = lesson.guide;
  if (guide) {
    out.push(`Dùng khi: ${vi(guide.purpose)}`);
    if (guide.worked) {
      for (const line of [guide.worked.before, guide.worked.after]) out.push(`${vi(line.label)}: ${line.text} — ${vi(line.meaning)}`);
      out.push(vi(guide.worked.note));
    }
    for (const row of guide.cases ?? []) out.push(`${vi(row.when)}: ${row.form}`);
    if (guide.recall) out.push(`Tự thử: ${vi(guide.recall.prompt)} — ${vi(guide.recall.answer)}`);
  }
  out.push(lesson.blocks.map(block).join('\n'));
  out.push(lesson.questions.map((q, i) => question(q, i + 1)).join('\n'));
}

const vocabIds = new Set(lessons.flatMap((l) => l.vocabIds ?? []));
out.push('\n## Từ vựng mới');
for (const v of pack.vocab.filter((v) => vocabIds.has(v.id))) {
  const reading = v.fields?.pronunciation ?? v.fields?.romanization ?? '';
  const example = v.examples?.[0];
  out.push(`${v.headword}${reading ? ` [${reading}]` : ''} = ${vi(v.glosses)}${example ? ` | ${example.text ?? ''} — ${vi(example.translations)}` : ''}`);
}

const tests = pack.tests?.filter((t) => units.includes(pack.days?.find((d) => d.testId === t.id)?.unitId)) ?? [];
const assessments = new Map((pack.assessments ?? []).map((q) => [q.id, q]));
if (tests.length > 0) out.push('\n## Bài kiểm tra');
for (const test of tests) {
  out.push(`\n### ${slug(test.id)}`);
  const picked = (test.questionIds ?? []).map((id) => assessments.get(id)).filter((q) => q && (full || q.kind === 'typed'));
  out.push(picked.map((q, i) => question(q, i + 1)).join('\n'));
}

out.push('\n## Mẫu lời nhắc "gần đúng" (mỗi mẫu một ví dụ)');
for (const [key, { count, example }] of templates) out.push(`${key} ×${count} | ví dụ: ${example}`);

console.log(out.join('\n'));
