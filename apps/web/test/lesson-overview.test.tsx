import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import pack from '../../../languages/ko/src/content/index.ts';
import { LessonOverview } from '../src/components/LessonOverview.tsx';
import { buildLessonOverview, formulaPieces } from '../src/lesson/overview.ts';
import { koreanWordPicture } from '../src/lesson/korean-word-pictures.ts';

const overviewOf = (slug: string) => buildLessonOverview(pack.lessons.find((lesson) => lesson.id === `ko:lesson:${slug}`)!, pack.vocab, 'vi')!;

describe('Korean lesson overviews', () => {
  it('shows the chart and keeps an open writing draft scoped when the overview is reopened', () => {
    const overview = overviewOf('s3u8-write-data-summary');
    const first = render(<LessonOverview overview={overview} lang="ko" writingDraftKey="survey-draft-account-a" />);
    expect(screen.getByText('Giáo trình giấy · 2023')).toBeTruthy();
    expect(screen.getByText('62%')).toBeTruthy();
    const field = screen.getByRole('textbox', { name: 'Bản nháp của bạn' }) as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: '안녕하세요' } });
    expect(screen.getByText(/5 ký tự.*200–300/u)).toBeTruthy();
    first.unmount();

    const second = render(<LessonOverview overview={overview} lang="ko" writingDraftKey="survey-draft-account-a" />);
    expect((screen.getByRole('textbox', { name: 'Bản nháp của bạn' }) as HTMLTextAreaElement).value).toBe('안녕하세요');
    second.rerender(<LessonOverview overview={overview} lang="ko" writingDraftKey="survey-draft-account-b" />);
    expect((screen.getByRole('textbox', { name: 'Bản nháp của bạn' }) as HTMLTextAreaElement).value).toBe('');
    fireEvent.click(screen.getByText('Xem bài mẫu và tiêu chí tự rà'));
    expect(screen.getByText(/22퍼센트포인트씩/u)).toBeTruthy();
    window.localStorage.removeItem('solo:lesson-writing:v1:survey-draft-account-a');
  });

  it('gives every available lesson an authored illustration or an overview built from its teaching content', () => {
    for (const lesson of pack.lessons) {
      const authored = lesson.blocks.some((block) => block.kind === 'visual');
      const overview = buildLessonOverview(lesson, pack.vocab, 'vi');
      expect(authored || Boolean(overview), lesson.id).toBe(true);
      if (overview) expect(overview.guide?.purpose ?? overview.hint, lesson.id).toBeTruthy();
      for (const example of overview?.examples ?? []) expect(lesson.blocks, lesson.id).toContain(example);
    }
  });

  it('keeps the original order and punctuation inside formula slots', () => {
    expect(formulaPieces('N + (A / B) → [C + D] / E')).toEqual(['N', '+', '(A / B)', '→', '[C + D]', '/', 'E']);
    expect(formulaPieces('하다→했어요')).toEqual(['하다', '→', '했어요']);
  });

  it('shows contrasting forms for a grammar lesson and highlights the form in the selected sentence', () => {
    const { container } = render(<LessonOverview overview={overviewOf('t1-copula')} lang="ko" />);
    expect(screen.getByText('Có phụ âm cuối')).toBeTruthy();
    expect(screen.getByText('Không có phụ âm cuối')).toBeTruthy();
    expect(screen.getByText('이에요', { selector: 'mark' })).toBeTruthy();
    expect(container.querySelector('.lesson-overview-sample mark')?.textContent).toBe('예요');
    expect(screen.getByText('Là bác sĩ.')).toBeTruthy();
  });

  it('works through reported speech before asking the learner to apply it', () => {
    const { container } = render(<LessonOverview overview={overviewOf('s3u1-report-updates')} lang="ko" />);
    const worked = container.querySelector('.lesson-worked')!;
    expect(worked.textContent).toContain('내일 가요.');
    expect(worked.textContent).toContain('민수가 내일 간다고 해요.');
    expect(worked.querySelector('mark')?.textContent).toBe('간다고 해요');
    expect(screen.getByText('Có phụ âm cuối khác ㄹ')).toBeTruthy();
    expect(screen.getByText('살다 → 산다고 해요')).toBeTruthy();
    const answer = screen.getByText('Xem lời giải').closest('details')!;
    expect(answer.open).toBe(false);
    expect(answer.textContent).toContain('지은 씨가 저녁에 쉰다고 해요');
  });

  it('shows grammar application at the teaching lesson and hides the model in the later review', () => {
    const teaching = render(<LessonOverview overview={overviewOf('s3u1-report-updates')} lang="ko" />);
    fireEvent.click(screen.getByText('Mẫu ngữ pháp và câu vận dụng'));
    expect(screen.getByText(/Thân không có 받침 hoặc/u)).toBeTruthy();
    expect(screen.getByText(/매일 운동해요/u)).toBeTruthy();
    teaching.unmount();
    render(<LessonOverview overview={overviewOf('s3u9-write-report-reaction')} lang="ko" />);
    fireEvent.click(screen.getByText('Ôn mẫu đã học'));
    const reviewPrompt = screen.getByText(/Kể lại lời của Minsu/u);
    const card = within(reviewPrompt.closest('li')!);
    const model = card.getByText('Đối chiếu đáp án mẫu');
    expect(model.closest('details')?.open).toBe(false);
    fireEvent.click(model);
    expect(model.closest('details')?.open).toBe(true);
    expect(card.getByText(/민수 씨가 저녁에 밥을 먹는다고 했어요/u)).toBeTruthy();
  });

  it('lets the reader decide when to reveal the translation', () => {
    render(<LessonOverview overview={overviewOf('s3u4-read-before-after')} lang="ko" />);
    const translation = overviewOf('s3u4-read-before-after').examples[0]!.translations!.vi!;
    expect(screen.queryByText(translation)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Xem nghĩa' }));
    expect(screen.getByText(translation)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Mẫu 2' }));
    expect(screen.queryByText(translation)).toBeNull();
  });

  it('practices the scope of a reported percentage and reviews it on a later lesson', () => {
    const teaching = render(<LessonOverview overview={overviewOf('s3u12-read-data-and-scope')} lang="ko" />);
    fireEvent.click(screen.getByText('Mẫu ngữ pháp và câu vận dụng'));
    const prompt = screen.getByText(/Bảng chỉ có khách ngày thường/u);
    const teachingCard = within(prompt.closest('li')!);
    expect(teachingCard.getByText(/시험 운영 대상에 한해/u)).toBeTruthy();
    fireEvent.click(teachingCard.getByText('Đối chiếu đáp án mẫu'));
    expect(teachingCard.getByText(/평일 방문객에 한해 참여율이/u).closest('details')?.open).toBe(true);
    teaching.unmount();

    render(<LessonOverview overview={overviewOf('s3u12-final-writing-53')} lang="ko" />);
    fireEvent.click(screen.getByText('Ôn mẫu đã học'));
    const review = screen.getByText(/첫해 참여자에 한해/u);
    const reviewCard = within(review.closest('li')!);
    expect(reviewCard.getByText(/Người tham gia năm đầu/u).closest('details')?.open).toBe(false);
  });

  it('keeps the dialogue transcript collapsed for the listening example', () => {
    render(<LessonOverview overview={overviewOf('s2u1-listen-actions')} lang="ko" />);
    const region = within(screen.getByRole('region', { name: 'Nghe mẫu trước khi xem lời' }));
    const transcript = region.getByText('Xem lời và nghĩa').closest('details')!;
    expect(transcript.open).toBe(false);
    expect(region.getByText('지금 전화할 수 있어요?')).toBeTruthy();
    expect(region.getByRole('button', { name: 'Nghe' })).toBeTruthy();
  });

  it('distinguishes written and spoken forms and uses pictures for the right vocabulary meanings', () => {
    render(<LessonOverview overview={overviewOf('h5-liaison')} lang="ko" />);
    expect(screen.getByText('Chữ viết')).toBeTruthy();
    expect(screen.getByText('으막')).toBeTruthy();
    expect(koreanWordPicture('눈', 'tuyết')).toBe('❄️');
    expect(koreanWordPicture('눈', 'mắt')).toBeUndefined();
  });
});
