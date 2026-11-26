const readingColors = document.querySelector('.color-control');

function updateReadingColor() {
  const selected = readingColors.querySelector('input:checked');
  readingColors.closest('.reading-demo').style.setProperty('--highlight', selected.value);
  readingColors.closest('.aid-hero')?.style.setProperty('--subtitle-highlight', selected.value);
}
readingColors.addEventListener('change', updateReadingColor);
updateReadingColor();

const wordSlider = document.querySelector('#reading-word');
const sample = document.querySelector('.word-sample');
const words = sample.textContent.trim().split(/\s+/);
const wordSpans = words.map((word) => {
  const span = document.createElement('span');
  span.textContent = word;
  return span;
});
sample.replaceChildren(...wordSpans.flatMap((span, index) => index ? [' ', span] : [span]));
wordSlider.max = String(words.length);

function updateWord() {
  const position = wordSlider.valueAsNumber - 1;
  const index = Math.round(position);
  sample.parentElement.style.setProperty('--word-position', `${(position + .5) / words.length * 100}%`);
  wordSpans.forEach((span, position) => span.classList.toggle('active-word', position === index));
  wordSlider.setAttribute('aria-valuetext', `Word ${index + 1} of ${words.length}: ${words[index]}`);
}
wordSlider.addEventListener('input', updateWord);
updateWord();

wordSlider.addEventListener('keydown', (event) => {
  const directions = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
  const direction = directions[event.key];
  if (!direction) return;
  event.preventDefault();
  wordSlider.value = Math.min(words.length, Math.max(1, Math.round(wordSlider.valueAsNumber) + direction));
  updateWord();
});
