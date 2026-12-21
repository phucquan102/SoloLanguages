import { accountContextHeader } from '@solo/api-contract/account-context';
import { loadStudyCourses } from '@solo/course-catalog';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/env.ts';
import { tokenHash } from '../src/sessions.ts';
import { memoryRepository } from './fixtures/repository.ts';

let courses: Awaited<ReturnType<typeof loadStudyCourses>>;
beforeAll(async () => { courses = await loadStudyCourses(); });
afterEach(() => vi.unstubAllGlobals());

const answer = '변경하고자 합니다.\n연락해.';
const feedback = {
  criteria: [{ points: 5, reason: 'Đổi giờ đúng chức năng.' }, { points: 3, reason: 'Câu đề nghị cần trang trọng hơn.' }],
  corrections: [{ quote: '연락해.', issue: 'Chưa hợp văn phong thông báo.', suggestion: '담당자에게 연락해 주시기 바랍니다.' }],
  nextStep: 'Luyện đuôi câu trong thông báo hành chính.',
};
const upstream = (value: unknown) => Response.json({ status: 'completed', output: [{ content: [{ type: 'output_text', text: JSON.stringify(value) }] }] });

async function setup(enabled = true, cap = 30, overrides: NodeJS.ProcessEnv = {}) {
  const repository = memoryRepository();
  const now = new Date('2026-12-21T00:00:00Z');
  const account = (await repository.createAccount('writer@example.com', 'unused', 'Learner'))!;
  const token = 'w'.repeat(43);
  await repository.createSession(account.id, tokenHash(token), new Date(now.getTime() + 60000));
  const app = createApp({ env: parseEnv({
    DATABASE_URL: 'postgres://test@localhost/test', NODE_ENV: 'test',
    ...(enabled ? { OPENAI_API_KEY: 'test-key', TOPIK_WRITING_MODEL: 'test-model', TOPIK_WRITING_DAILY_LIMIT: String(cap) } : {}),
    ...overrides,
  }), repository, courses, now: () => now, ping: async () => {} });
  return (payload: unknown, signedIn = true) => app.request('/v1/topik-writing-feedback', {
    method: 'POST', body: JSON.stringify(payload), headers: {
      Origin: 'http://127.0.0.1:5173', 'Content-Type': 'application/json',
      ...(signedIn ? { Cookie: `solo-session=${token}`, [accountContextHeader]: account.id } : {}),
    },
  });
}

it('grades against the authored rubric, sends no account information upstream and enforces the daily cap', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => upstream(feedback));
  vi.stubGlobal('fetch', fetcher);
  const request = await setup(true, 1);
  expect((await request({ questionNumber: 51, answer }, false)).status).toBe(401);
  expect((await request({ questionNumber: 55, answer })).status).toBe(422);
  const response = await request({ questionNumber: 51, answer });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(feedback);
  const [, options] = fetcher.mock.calls[0]!;
  const sent = JSON.parse(String(options?.body));
  expect(sent).toMatchObject({ store: false, model: 'test-model', text: { format: { strict: true } } });
  expect(JSON.parse(sent.input)).toMatchObject({ questionNumber: 51, answer, criteria: [{ max: 5 }, { max: 5 }] });
  expect(sent.input).not.toContain('writer@example.com');
  expect((await request({ questionNumber: 51, answer })).status).toBe(429);
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('rejects invalid points and fabricated quotes, and does not call the provider when disabled', async () => {
  const fetcher = vi.fn<typeof fetch>()
    .mockImplementationOnce(async () => upstream({ ...feedback, criteria: [{ points: 6, reason: 'x' }, feedback.criteria[1]] }))
    .mockImplementationOnce(async () => upstream({ ...feedback, corrections: [{ ...feedback.corrections[0], quote: 'missing from answer' }] }));
  vi.stubGlobal('fetch', fetcher);
  const disabled = await setup(false);
  const off = await disabled({ questionNumber: 51, answer });
  expect(off.status).toBe(503);
  expect(await off.json()).toMatchObject({ error: { code: 'writing_disabled' } });
  expect(fetcher).not.toHaveBeenCalled();
  const enabled = await setup();
  for (let i = 0; i < 2; i++) {
    const response = await enabled({ questionNumber: 51, answer });
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: { code: 'writing_unavailable' } });
  }
});


it('calls Gemini with a server-side key and validates a structured writing response', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({
    candidates: [{ finishReason: 'STOP', content: { parts: [
      { thought: true, text: 'not part of the grade' }, { text: JSON.stringify(feedback) },
    ] } }],
  }));
  vi.stubGlobal('fetch', fetcher);
  const request = await setup(false, 30, { GEMINI_API_KEY: 'fixture-secret' });
  const response = await request({ questionNumber: 51, answer });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(feedback);
  const [url, options] = fetcher.mock.calls[0]!;
  expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
  expect(options?.headers).toMatchObject({ 'x-goog-api-key': 'fixture-secret' });
  const payload = JSON.parse(String(options?.body));
  expect(payload.generationConfig).toMatchObject({ responseMimeType: 'application/json', responseJsonSchema: { additionalProperties: false } });
  expect(JSON.parse(payload.contents[0].parts[0].text)).toMatchObject({ questionNumber: 51, answer });
  expect(options?.body).not.toContain('fixture-secret');
});

it('does not fall back to the other provider when Gemini was selected explicitly', async () => {
  const fetcher = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', fetcher);
  const request = await setup(true, 30, { TOPIK_WRITING_PROVIDER: 'gemini' });
  expect((await request({ questionNumber: 51, answer })).status).toBe(503);
  expect(fetcher).not.toHaveBeenCalled();
});

it('requests a correction when Gemini calls formal Korean conversational and returns the corrected grade', async () => {
  const wrong = {
    ...feedback,
    criteria: [
      { points: 10, reason: 'Có luận điểm.' },
      { points: 8, reason: 'Bố cục rõ.' },
      { points: 4, reason: 'Dùng -습니다 là đuôi câu giao tiếp.' },
    ],
    corrections: [{ quote: '유용합니다.', issue: 'Dùng -습니다 trong văn nói.', suggestion: '유용하다.' }],
  };
  const fixed = { ...wrong, corrections: [], criteria: [
    ...wrong.criteria.slice(0, 2), { points: 20, reason: '-습니다 là cách kết câu trang trọng và nhất quán.' },
  ] };
  const gemini = (grade: unknown) => Response.json({
    candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(grade) }] } }],
  });
  const fetcher = vi.fn<typeof fetch>().mockImplementationOnce(async () => gemini(wrong))
    .mockImplementationOnce(async () => gemini(fixed));
  vi.stubGlobal('fetch', fetcher);
  const request = await setup(false, 30, { GEMINI_API_KEY: 'fixture-secret' });
  const response = await request({ questionNumber: 54, answer: '공공기관에서 쓰면 유용합니다.' });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(fixed);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it('keeps valid advice on a conversational ending in a formal notice without submitting a second grading request', async () => {
  const grade = { ...feedback, corrections: [{
    quote: '연락해.', issue: 'Trong thông báo này nên dùng công thức đề nghị trang trọng hơn.',
    suggestion: '담당자에게 연락해 주시기 바랍니다.',
  }] };
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => upstream(grade));
  vi.stubGlobal('fetch', fetcher);
  const request = await setup();
  const response = await request({ questionNumber: 51, answer: '변경하고자 합니다.\n연락해.' });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(grade);
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('does not return a language score penalized for the same wrong chart figure as the content score', async () => {
  const wrong = {
    criteria: [
      { points: 4, reason: 'Nhầm tỷ lệ ở năm cuối.' },
      { points: 7, reason: 'Bố cục rõ.' },
      { points: 10, reason: 'Ngữ pháp tốt nhưng sai số liệu tỷ lệ.' },
    ],
    corrections: [{ quote: '35%였다.', issue: 'Tỷ lệ sai.', suggestion: '45%였다.' }],
    nextStep: 'Đối chiếu số liệu.',
  };
  const fixed = { ...wrong, criteria: [...wrong.criteria.slice(0, 2), { points: 16, reason: 'Ngữ pháp và từ vựng chính xác.' }] };
  const fetcher = vi.fn<typeof fetch>().mockImplementationOnce(async () => upstream(wrong))
    .mockImplementationOnce(async () => upstream(fixed.criteria[2]));
  vi.stubGlobal('fetch', fetcher);
  const request = await setup();
  const response = await request({ questionNumber: 53, answer: '대출 비율은 35%였다.' });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(fixed);
  expect(fetcher).toHaveBeenCalledTimes(2);
  const second = JSON.parse(String(fetcher.mock.calls[1]![1]?.body));
  expect(JSON.parse(second.input).answer).toBe('대출 비율은 35%였다.');
  expect(JSON.parse(second.input)).toEqual({ answer: '대출 비율은 35%였다.' });
});

it('does not penalize a polite and complete request to call in question 51', async () => {
  const wrong = { ...feedback, corrections: [
    { quote: '전화하세요.', issue: 'Đuôi câu không đủ lịch sự.', suggestion: '연락해 주시기 바랍니다.' },
  ] };
  const fixed = { ...feedback, corrections: [], criteria: [
    feedback.criteria[0], { points: 5, reason: 'Yêu cầu gọi lại là đầy đủ và lịch sự.' },
  ] };
  const fetcher = vi.fn<typeof fetch>().mockImplementationOnce(async () => upstream(wrong))
    .mockImplementationOnce(async () => upstream(fixed));
  vi.stubGlobal('fetch', fetcher);
  const request = await setup();
  const response = await request({ questionNumber: 51, answer: '변경합니다.\n전화하세요.' });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(fixed);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
