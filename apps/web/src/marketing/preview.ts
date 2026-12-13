declare const __SOLO_SPEECH_PREFIX__: string;

const preview = document.querySelector<HTMLElement>('[data-preview]');
const audioStatus = preview?.querySelector<HTMLElement>('[data-audio-status]');
const sounds = preview?.querySelectorAll<HTMLButtonElement>('[data-audio]');
const player = new Audio();
let activeSound: HTMLButtonElement | undefined;

function clearSound() {
  activeSound?.removeAttribute('data-playing');
  activeSound = undefined;
}
player.addEventListener('ended', clearSound);
sounds?.forEach((button) => {
  button.addEventListener('click', () => {
    if (activeSound === button && !player.paused) {
      player.pause();
      clearSound();
      return;
    }
    clearSound();
    activeSound = button;
    if (audioStatus) audioStatus.textContent = '';
    button.dataset.playing = '';
    player.src = `${__SOLO_SPEECH_PREFIX__}${button.dataset.audio}.m4a`;
    void player.play().catch(() => {
      if (activeSound !== button) return;
      clearSound();
      if (audioStatus) audioStatus.textContent = 'Chưa phát được âm thanh. Bạn vẫn có thể làm câu hỏi bên dưới.';
    });
  });
});

const quiz = document.querySelector<HTMLFormElement>('#sample-quiz');
const result = document.querySelector<HTMLElement>('#sample-result');
const answer = document.querySelector<HTMLTemplateElement>('#sample-answer');
quiz?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!result || !answer) return;
  const correct = new FormData(quiz).get('answer') === answer.dataset.correct;
  result.dataset.result = correct ? 'correct' : 'retry';
  result.textContent = correct
    ? `Đúng rồi. ${answer.content.textContent?.trim() ?? ''}`
    : 'Chưa đúng. Hãy nghe lại âm đầu tiên và thử lần nữa.';
});
quiz?.addEventListener('change', () => {
  if (result) { result.textContent = ''; delete result.dataset.result; }
});
