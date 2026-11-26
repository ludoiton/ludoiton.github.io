const viewer = document.querySelector('#viewer');
const phone = document.querySelector('#phone');
let renderPhone;
const cueButtons = document.querySelectorAll('[data-cue]');
const cueMessage = document.querySelector('#cue');

let tilt = -13;
let turn = -155;
let drag;

function rotate(vertical, horizontal) {
  tilt = Math.min(65, Math.max(-65, tilt + vertical));
  turn += horizontal;
  renderPhone?.(tilt, turn);
  phone.style.transform = `rotateX(${tilt}deg) rotateY(${turn}deg) rotateZ(10deg)`;
}

rotate(0, 0);

function chooseCue(direction) {
  phone.dataset.cue = direction;
  renderPhone?.(tilt, turn);
  for (const button of cueButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.cue === direction));
  }
  cueMessage.textContent = direction
    ? `The ${direction} pin extends to signal a ${direction} turn.`
    : 'Concept model · Choose a direction to extend a pin.';
}

viewer.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || drag) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  viewer.setPointerCapture(event.pointerId);
  phone.classList.add('dragging');
});

viewer.addEventListener('pointermove', (event) => {
  if (drag?.id !== event.pointerId) return;
  rotate((drag.y - event.clientY) * .45, (event.clientX - drag.x) * .55);
  drag.x = event.clientX;
  drag.y = event.clientY;
});

viewer.addEventListener('lostpointercapture', (event) => {
  if (drag?.id !== event.pointerId) return;
  drag = undefined;
  phone.classList.remove('dragging');
});

const arrows = { ArrowUp: [-10, 0], ArrowDown: [10, 0], ArrowLeft: [0, -12], ArrowRight: [0, 12] };
viewer.addEventListener('keydown', (event) => {
  const change = arrows[event.key];
  if (!change) return;
  event.preventDefault();
  rotate(...change);
});

for (const button of cueButtons) {
  button.addEventListener('click', () => chooseCue(button.dataset.cue));
}

document.querySelector('#reset').addEventListener('click', () => {
  tilt = -13;
  turn = -155;
  rotate(0, 0);
  chooseCue('');
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const typed = document.querySelector('.typed');
const floatingSections = Array.from(document.querySelectorAll('.hero, .creative-teaser'), (section) => ({
  section,
  items: Array.from(section.querySelectorAll('.drop, .hero-person'), (element) => ({
    element,
    centeredByTransform: element.classList.contains('drop'),
    x: 0,
    y: 0,
  })),
}));
let cursor;
let frame;

const title = typed.textContent;
let titleTimer;

function syncTitle() {
  window.clearTimeout(titleTimer);
  typed.textContent = title;
  if (reduceMotion.matches || document.hidden) return;

  let length = 0;
  let direction = 1;
  function step() {
    length += direction;
    typed.textContent = title.slice(0, length);
    let delay = direction === 1 ? 105 : 75;
    if (length === title.length) {
      direction = -1;
      delay = 1900;
    } else if (length === 0) {
      direction = 1;
      delay = 360;
    }
    titleTimer = window.setTimeout(step, delay);
  }

  typed.textContent = '';
  titleTimer = window.setTimeout(step, 230);
}

syncTitle();
document.addEventListener('visibilitychange', syncTitle);
reduceMotion.addEventListener('change', syncTitle);

function clearCursor() {
  cursor = undefined;
  document.body.style.removeProperty('--mx');
  document.body.style.removeProperty('--my');
}

window.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || reduceMotion.matches) return;
  cursor = { x: event.clientX, y: event.clientY };
  document.body.style.setProperty('--mx', `${cursor.x}px`);
  document.body.style.setProperty('--my', `${cursor.y}px`);
}, { passive: true });
document.documentElement.addEventListener('pointerleave', clearCursor);
window.addEventListener('blur', clearCursor);
window.addEventListener('scroll', clearCursor, { passive: true });

function moveGlass(time) {
  for (const { section, items } of floatingSections) {
    const rect = section.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) continue;
    items.forEach((drop, index) => {
      const centerX = rect.left + drop.element.offsetLeft + (drop.centeredByTransform ? 0 : drop.element.offsetWidth / 2);
      const centerY = rect.top + drop.element.offsetTop + (drop.centeredByTransform ? 0 : drop.element.offsetHeight / 2);
      const dx = cursor ? centerX - cursor.x : 0;
      const dy = cursor ? centerY - cursor.y : 0;
      const distance = Math.hypot(dx, dy);
      const pushDistance = drop.centeredByTransform ? 88 : 48;
      const push = cursor && distance > 0 ? Math.max(0, 1 - distance / 220) * pushDistance / distance : 0;
      const phase = time / 1700 + index * 1.3;
      drop.x += (Math.sin(phase) * 12 + dx * push - drop.x) * .075;
      drop.y += (Math.cos(phase * .82) * 15 + dy * push - drop.y) * .075;
      drop.element.style.setProperty('--dx', `${drop.x}px`);
      drop.element.style.setProperty('--dy', `${drop.y}px`);
    });
  }
  frame = requestAnimationFrame(moveGlass);
}

function syncMotion() {
  cancelAnimationFrame(frame);
  if (!reduceMotion.matches) {
    frame = requestAnimationFrame(moveGlass);
    return;
  }
  clearCursor();
  for (const drop of floatingSections.flatMap(({ items }) => items)) {
    drop.element.style.removeProperty('--dx');
    drop.element.style.removeProperty('--dy');
  }
}
reduceMotion.addEventListener('change', syncMotion);
syncMotion();

const readingColors = document.querySelector('.color-control');

function updateReadingColor() {
  const selected = readingColors.querySelector('input:checked');
  readingColors.closest('.reading-demo').style.setProperty('--highlight', selected.value);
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

// Rounded cross-sections fill the chassis all the way around its curves.
function previewMotion(target, draw, { duration = Infinity, idleDelay = 0 } = {}) {
  let visible = false;
  let stopped = false;
  let elapsed = 0;
  let idleTimer;
  let heldPointer;
  let paused = false;
  let lastTime;
  let frame;

  function tick(time) {
    const delta = lastTime === undefined ? 0 : Math.min(time - lastTime, 50);
    lastTime = time;
    elapsed = Math.min(elapsed + delta, duration);
    draw(elapsed, delta);
    if (elapsed >= duration) sync();
    else frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    const playing = visible && !paused && !stopped && elapsed < duration && !document.hidden && !reduceMotion.matches;
    target.classList.toggle('auto-preview', playing);
    if (playing) frame = requestAnimationFrame(tick);
  }

  function stop() {
    stopped = true;
    sync();
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    reduceMotion.removeEventListener('change', sync);
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: .35 });
  observer.observe(target);
  if (idleDelay) {
    function pause() {
      window.clearTimeout(idleTimer);
      paused = true;
      sync();
      if (heldPointer === undefined) {
        idleTimer = window.setTimeout(() => {
          elapsed = 0;
          paused = false;
          sync();
        }, idleDelay);
      }
    }
    target.addEventListener('pointerdown', (event) => {
      heldPointer = event.pointerId;
      pause();
    });
    function release(event) {
      if (event.pointerId !== heldPointer) return;
      heldPointer = undefined;
      pause();
    }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', () => {
      if (heldPointer === undefined) return;
      heldPointer = undefined;
      pause();
    });
    target.addEventListener('focusin', pause);
    target.addEventListener('keydown', pause);
    target.addEventListener('input', pause);
  } else {
    target.addEventListener('pointerdown', stop, { once: true });
    target.addEventListener('focusin', stop, { once: true });
  }
  document.addEventListener('visibilitychange', sync);
  reduceMotion.addEventListener('change', sync);
}

wordSlider.addEventListener('keydown', (event) => {
  const directions = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
  const direction = directions[event.key];
  if (!direction) return;
  event.preventDefault();
  wordSlider.value = Math.min(words.length, Math.max(1, Math.round(wordSlider.valueAsNumber) + direction));
  updateWord();
});

let readingPhase = 0;
previewMotion(sample.parentElement, (elapsed) => {
  if (elapsed === 0) {
    const position = (wordSlider.valueAsNumber - 1) / (words.length - 1);
    readingPhase = Math.acos(1 - 2 * position);
  }
  const progress = (1 - Math.cos(readingPhase + elapsed / 7200 * Math.PI * 2)) / 2;
  wordSlider.value = 1 + progress * (words.length - 1);
  updateWord();
}, { duration: 7200, idleDelay: 5000 });
previewMotion(viewer.closest('.feature'), (_, delta) => rotate(0, delta * .022));

const chassis = document.createDocumentFragment();
for (let depth = -8; depth <= 8; depth += 1) {
  const slice = document.createElement('div');
  slice.className = 'chassis-slice';
  slice.style.transform = `translateZ(${depth}px)`;
  chassis.append(slice);
}
phone.prepend(chassis);

import('./rendering.js').then(({ createPhone }) => {
  try {
    renderPhone = createPhone(viewer, () => phone.dataset.cue);
    renderPhone(tilt, turn);
    new ResizeObserver(() => renderPhone(tilt, turn)).observe(viewer);
  } catch {
    // The CSS model remains available if 3D rendering is unsupported.
  }
}).catch(() => {});

const researchNext = document.querySelector('.research-next:not(.research-previous)');
const researchPrevious = document.querySelector('.research-previous');
const researchExamples = document.querySelectorAll('#research [data-example]');
let currentExample = 0;

function moveResearchExample(direction) {
  const outgoing = researchExamples[currentExample];
  outgoing.inert = true;
  outgoing.setAttribute('aria-hidden', 'true');
  outgoing.classList.remove('is-current');

  currentExample = (currentExample + direction + researchExamples.length) % researchExamples.length;
  const incoming = researchExamples[currentExample];
  incoming.inert = false;
  incoming.removeAttribute('aria-hidden');
  incoming.classList.add('is-current');
}

researchNext.addEventListener('click', () => moveResearchExample(1));
researchPrevious.addEventListener('click', () => moveResearchExample(-1));
