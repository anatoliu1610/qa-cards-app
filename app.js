const cards = (window.QA_CARDS || []).map((c, i) => ({...c, id: i, state: 'new'}));

const frontEl = document.getElementById('front');
const backEl = document.getElementById('back');
const cardEl = document.getElementById('card');
const progressEl = document.getElementById('progress');
const statusEl = document.getElementById('status');

const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const flipBtn = document.getElementById('flip');
const shuffleBtn = document.getElementById('shuffle');
const resetBtn = document.getElementById('reset');
const knownBtn = document.getElementById('known');
const againBtn = document.getElementById('again');

function save() {
  localStorage.setItem('qa_cards_state', JSON.stringify(cards.map(c => c.state)));
  localStorage.setItem('qa_cards_order', JSON.stringify(order));
  localStorage.setItem('qa_cards_idx', String(idx));
}

function load() {
  try {
    const state = JSON.parse(localStorage.getItem('qa_cards_state') || 'null');
    if (Array.isArray(state) && state.length === cards.length) {
      state.forEach((s, i) => cards[i].state = s);
    }
  } catch {}

  try {
    const o = JSON.parse(localStorage.getItem('qa_cards_order') || 'null');
    if (Array.isArray(o) && o.length === cards.length) return o;
  } catch {}
  return [...cards.keys()];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let order = load();
let idx = Number(localStorage.getItem('qa_cards_idx') || 0);
if (!Number.isFinite(idx) || idx < 0) idx = 0;
if (idx >= order.length) idx = 0;

let flipped = false;

function current() { return cards[order[idx]]; }

function render() {
  const c = current();
  frontEl.textContent = c.front;
  backEl.textContent = c.back;

  progressEl.textContent = `${idx + 1} / ${cards.length}`;

  const known = cards.filter(x => x.state === 'known').length;
  const again = cards.filter(x => x.state === 'again').length;
  statusEl.textContent = `Знаю: ${known} • Повтор: ${again}`;

  backEl.hidden = !flipped;
  frontEl.hidden = flipped;

  save();
}

function setFlip(v){ flipped = v; render(); }
function flip(){ setFlip(!flipped); }

function next() {
  idx = Math.min(idx + 1, order.length - 1);
  flipped = false;
  render();
}

function prev() {
  idx = Math.max(idx - 1, 0);
  flipped = false;
  render();
}

function mark(state) {
  current().state = state;
  flipped = false;
  // move forward, but don’t overflow
  if (idx < order.length - 1) idx++;
  render();
}

shuffleBtn.addEventListener('click', () => {
  order = shuffle(order);
  idx = 0;
  flipped = false;
  render();
});

resetBtn.addEventListener('click', () => {
  cards.forEach(c => c.state = 'new');
  order = [...cards.keys()];
  idx = 0;
  flipped = false;
  localStorage.removeItem('qa_cards_state');
  localStorage.removeItem('qa_cards_order');
  localStorage.removeItem('qa_cards_idx');
  render();
});

knownBtn.addEventListener('click', () => mark('known'));
againBtn.addEventListener('click', () => mark('again'));

nextBtn.addEventListener('click', next);
prevBtn.addEventListener('click', prev);
flipBtn.addEventListener('click', flip);
cardEl.addEventListener('click', flip);

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') next();
  else if (e.key === 'ArrowLeft') prev();
  else if (e.key === ' ' || e.key === 'Enter') flip();
});

render();
