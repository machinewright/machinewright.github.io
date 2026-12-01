// The small things to play with on the home page. Each one is the question of the page it links to, in miniature.
const $ = (s, el = document) => el.querySelector(s);
const calm = typeof matchMedia === 'undefined' ? { matches: true } : matchMedia('(prefers-reduced-motion: reduce)');
const svg = (tag, attrs = {}, text) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text !== undefined) e.textContent = text; return e; };

// --- A sofa flat on the floor, sliding its long side along both outer walls of a right-angled corner.
// With its back edge touching both walls at angle a, the inside corner leaves `gap` (negative: it's stuck).
export const gap = (L, depth, hall, a) => hall * Math.cos(a) + hall * Math.sin(a) - depth - L * Math.sin(a) * Math.cos(a);
export function stuckAt(L, depth, hall) { // angle at which it jams, or null
  for (let d = 0; d <= 90; d += 0.25) if (gap(L, depth, hall, d * Math.PI / 180) < 0) return d;
  return null;
}
function sofa(box) {
  const HALL = 110, DEPTH = 80, range = $('input', box), out = $('output', box), thing = $('.thing', box);
  let raf = 0;
  const pose = (L, deg) => { // the back edge runs from (x, 0) on the top wall to (0, y) on the right one; outer corner at (330, 20)
    const a = deg * Math.PI / 180;
    const cx = 330 - L * Math.cos(a) / 2, cy = 20 + L * Math.sin(a) / 2;
    thing.setAttribute('transform', `translate(${cx} ${cy}) rotate(${deg})`);
  };
  // before and after the turn it slides along the wall
  const at = (L, s) => { if (s < 0.25) { thing.setAttribute('transform', `translate(${330 - L / 2 - (0.25 - s) * 4 * 60} 20)`); } else if (s > 0.75) thing.setAttribute('transform', `translate(330 ${20 + L / 2 + (s - 0.75) * 4 * 40}) rotate(90)`); else pose(L, (s - 0.25) * 180); };
  const draw = (animate) => {
    const L = +range.value, stuck = stuckAt(L, DEPTH, HALL);
    thing.querySelector('.body').setAttribute('x', -L / 2); thing.querySelector('.body').setAttribute('width', L);
    thing.querySelector('.back').setAttribute('x', -L / 2); thing.querySelector('.back').setAttribute('width', L);
    const end = stuck === null ? 1 : 0.25 + stuck / 180;
    out.textContent = stuck === null ? `${L} cm: it gets round.` : `${L} cm: stuck, carried flat.`;
    box.classList.toggle('bad', false);
    cancelAnimationFrame(raf);
    if (!animate || calm.matches) { at(L, stuck === null ? 0.5 : end); box.classList.toggle('bad', stuck !== null); return; }
    const t0 = performance.now();
    const step = (t) => { const s = Math.min(end, (t - t0) / 1700); at(L, s); if (s < end) raf = requestAnimationFrame(step); else box.classList.toggle('bad', stuck !== null); };
    raf = requestAnimationFrame(step);
  };
  range.addEventListener('input', () => draw(false));
  range.addEventListener('change', () => draw(true));
  $('button', box).addEventListener('click', () => draw(true));
  draw(false);
}

// --- The example dinner of One oven, as its planner schedules it (minutes of the day).
export const DINNER = [
  ['Turkey', [[630, 810, 'oven', 2], [810, 870, 'rest'], [870, 900, 'carving']]],
  ['Roast potatoes', [[795, 900, 'oven', 1]]],
  ['Carrots and parsnips', [[810, 900, 'oven', 1]]],
  ['Pigs in blankets', [[840, 900, 'oven', 1]]],
];
export const heat = (m) => (m < 615 || m >= 900 ? 0 : m < 660 ? 220 : 200);
function oven(box) {
  const range = $('input', box), out = $('output', box), door = $('.racks', box);
  const draw = () => {
    const m = +range.value, time = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    const inside = DINNER.map(([name, steps]) => [name, steps.find((s) => s[0] <= m && m < s[1])]).filter(([, s]) => s && s[2] === 'oven');
    const big = inside.filter(([, s]) => s[3] > 1), small = inside.filter(([, s]) => s[3] === 1);
    const rows = [...small.map(([n]) => n), ...big.flatMap(([n]) => ['', n])];
    while (rows.length < 3) rows.unshift('');
    [...door.children].forEach((el, i) => { el.textContent = rows[i]; });
    const t = heat(m), turkey = DINNER[0][1].find((s) => s[0] <= m && m < s[1]);
    box.style.setProperty('--heat', t ? (t - 60) / 180 : 0);
    $('.deg', box).textContent = t ? `${t}°C` : 'off'; $('.clock', box).textContent = time;
    out.textContent = m >= 900 ? 'Dinner.' : turkey && turkey[2] === 'rest' ? 'The turkey rests while the rest roasts.' : turkey && turkey[2] === 'carving' ? 'Carving.' : t && !inside.length ? 'Heating up, empty.' : inside.length > 1 ? `${inside.length} dishes in it.` : inside.length ? 'One dish in it, on two shelves.' : 'Cold.';
    range.setAttribute('aria-valuetext', `${time}: oven ${t ? t + ' degrees' : 'off'}${inside.length ? ', with ' + inside.map(([n]) => n).join(', ') : ''}`);
  };
  range.addEventListener('input', draw); draw();
}

// --- A knockout of eight, where the better of two players wins 70% of the time. Player 1 is the best.
export function knockout(rand) {
  let round = [0, 7, 3, 4, 1, 6, 2, 5]; const rounds = [round];
  while (round.length > 1) { const next = []; for (let i = 0; i < round.length; i += 2) { const [a, b] = [Math.min(round[i], round[i + 1]), Math.max(round[i], round[i + 1])]; next.push(rand() < 0.7 ? a : b); } rounds.push(next); round = next; }
  return rounds;
}
function cup(box) {
  const g = $('svg g', box), out = $('output', box);
  let runs = 0, wins = 0;
  const draw = (rounds) => {
    g.replaceChildren();
    const y = (r, i) => 14 + (i + 0.5) * (2 ** r) * 22 - 11 * 1;
    rounds.forEach((list, r) => list.forEach((who, i) => {
      const x = 24 + r * 92;
      if (r) { const won = rounds[r - 1][2 * i] === who ? 2 * i : 2 * i + 1; [2 * i, 2 * i + 1].forEach((k) => g.append(svg('path', { d: `M${x - 92} ${y(r - 1, k)}H${x - 40}V${y(r, i)}H${x}`, class: k === won && who === 0 ? 'hot' : 'line' }))); }
    }));
    rounds.forEach((list, r) => list.forEach((who, i) => { const x = 24 + r * 92; g.append(svg('circle', { cx: x, cy: y(r, i), r: 9.5, class: who === 0 ? 'best' : 'dot' }), svg('text', { x, y: y(r, i) + 4, 'text-anchor': 'middle', class: who === 0 ? 'bt' : 'dt' }, who + 1)); }));
  };
  const run = (n) => { let r; for (let i = 0; i < n; i++) { r = knockout(Math.random); runs++; wins += r[3][0] === 0; } draw(r); out.textContent = `Number 1 won ${wins} of ${runs} cup${runs > 1 ? 's' : ''}.`; };
  box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => run(+b.dataset.n)));
  draw(knockout(() => 0)); out.textContent = 'The better of two players wins 70% of their matches.';
}

// --- Best of n points, exactly: the chance that whoever wins each point with chance p wins the match.
export function bestOf(n, p) {
  const need = (n + 1) / 2; let sum = 0, term = p ** need; // losing k points before the last one
  for (let k = 0; k < need; k++) { sum += term; term = term * (need + k) / (k + 1) * (1 - p); }
  return sum;
}
function points(box) {
  const [p, n] = box.querySelectorAll('input'), out = $('output', box), dots = $('.dots', box);
  dots.innerHTML = '<i></i>'.repeat(100);
  const N = [1, 3, 5, 11, 21, 51, 101, 201];
  const draw = () => {
    const len = N[+n.value], win = Math.round(100 * bestOf(len, p.value / 100));
    $('.pv', box).textContent = `${p.value}%`; $('.nv', box).textContent = len;
    n.setAttribute('aria-valuetext', `best of ${len} points`); p.setAttribute('aria-valuetext', `${p.value} percent`);
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i < win));
    out.textContent = `They win about ${win} matches in 100.`;
  };
  [p, n].forEach((x) => x.addEventListener('input', draw)); draw();
}

// --- Riffle shuffles (Gilbert-Shannon-Reeds: cut binomially, then drop cards in proportion to the packets).
export function riffle(deck, rand) {
  let cut = 0; for (let i = 0; i < deck.length; i++) cut += rand() < 0.5;
  const a = deck.slice(0, cut), b = deck.slice(cut), out = [];
  while (a.length + b.length) out.push(rand() * (a.length + b.length) < a.length ? a.shift() : b.shift());
  return out;
}
export function rising(deck) { const at = []; deck.forEach((c, i) => { at[c] = i; }); let n = 1; for (let c = 1; c < deck.length; c++) if (at[c] < at[c - 1]) n++; return n; }
function deck(box) {
  const strip = $('.strip', box), out = $('output', box);
  let cards = [...Array(52).keys()], times = 0;
  const els = cards.map((c) => { const i = document.createElement('i'); i.style.background = `hsl(${c / 52 * 300} 85% 62%)`; strip.append(i); return i; });
  const draw = () => {
    cards.forEach((c, i) => { els[c].style.setProperty('--x', i); });
    const runs = rising(cards);
    out.textContent = times ? `${times} shuffle${times > 1 ? 's' : ''}. The old order survives in ${runs} run${runs > 1 ? 's' : ''}${runs < 18 ? ': still far from random' : ''}.` : 'A new deck, in order.';
  };
  $('.do', box).addEventListener('click', () => { cards = riffle(cards, Math.random); times++; draw(); });
  $('.new', box).addEventListener('click', () => { cards = [...Array(52).keys()]; times = 0; draw(); });
  draw();
}

// --- A beam and mirrors. '/' and '\' turn it; pressing a mirror flips it.
export function beam(grid, n, row) {
  let x = -1, y = row, dx = 1, dy = 0; const path = [[x, y]], lit = new Set();
  for (let k = 0; k < 4 * n * n + 4; k++) {
    x += dx; y += dy; path.push([x, y]);
    if (x < 0 || y < 0 || x >= n || y >= n) break;
    const m = grid[y * n + x]; if (m === 'o') { lit.add(y * n + x); }
    if (m === '/') [dx, dy] = [-dy, -dx]; else if (m === '\\') [dx, dy] = [dy, dx];
  }
  return { path, lit };
}
export const BOARD = [...'../../...\\./o../.\\.\\..o..']; // at least 3 flips (all 128 settings tried)
function mirrors(box) {
  const n = 5, S = 52, root = $('.grid', box), line = $('.ray', box), out = $('output', box);
  const grid = [...BOARD]; let flips = 0;
  const cells = grid.map((m, i) => {
    const mirror = m === '/' || m === '\\', e = document.createElement(mirror ? 'button' : 'span');
    if (mirror) { e.type = 'button'; e.addEventListener('click', () => { grid[i] = grid[i] === '/' ? '\\' : '/'; flips++; draw(); }); }
    e.className = mirror ? 'mir' : m === 'o' ? 'lamp' : ''; root.append(e); return e;
  });
  const draw = () => {
    const { path, lit } = beam(grid, n, 0);
    line.setAttribute('d', 'M' + path.map(([x, y]) => `${(x + 0.5) * S} ${(y + 0.5) * S}`).join('L'));
    grid.forEach((m, i) => { cells[i].classList.toggle('up', m === '/'); cells[i].classList.toggle('on', lit.has(i)); if (cells[i].type) cells[i].setAttribute('aria-label', `Mirror, row ${Math.floor(i / n) + 1}, column ${i % n + 1}, leaning ${m === '/' ? 'right' : 'left'}`); });
    const lamps = grid.filter((m) => m === 'o').length;
    out.textContent = lit.size === lamps ? `Both lamps lit in ${flips} flip${flips === 1 ? '' : 's'}. Could anyone do it in fewer?` : `${lit.size} of ${lamps} lamps lit. Flip mirrors.`;
  };
  draw();
}

// --- Greedy change against the fewest coins.
export const COINS = [10, 7, 1];
export const greedy = (v) => { const out = []; for (const c of COINS) while (v >= c) { out.push(c); v -= c; } return out; };
export function fewest(v) { const best = [[]]; for (let a = 1; a <= v; a++) { best[a] = null; for (const c of COINS) if (c <= a && (!best[a] || best[a - c].length + 1 < best[a].length)) best[a] = [c, ...best[a - c]]; } return best[v].sort((a, b) => b - a); }
function coins(box) {
  const range = $('input', box), out = $('output', box);
  const draw = () => {
    const v = +range.value, g = greedy(v), f = fewest(v);
    $('.amt', box).textContent = v;
    $('.pile', box).innerHTML = g.map((c) => `<i class="c${c}">${c}</i>`).join('');
    const beat = f.length < g.length; box.classList.toggle('bad', beat);
    out.textContent = beat ? `Broken: ${g.length} coins, but ${f.join(' + ')} needs only ${f.length}.` : `${g.length} coin${g.length > 1 ? 's' : ''}, and nobody can do it with fewer.`;
  };
  range.addEventListener('input', draw); draw();
}

if (typeof document !== 'undefined') for (const [id, f] of Object.entries({ sofa, oven, cup, points, deck, mirrors, coins })) { const box = document.getElementById(`t-${id}`); if (box) f(box); }
