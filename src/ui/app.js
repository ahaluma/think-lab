// Yantra's screens: home, map, puzzle, lab (Versuchsecke), notebook, the end of the area.
// One state object, render() rewrites the page, one click handler dispatches data-act.
import { t } from '../i18n/index.js';
import { makeRng } from '../core/random.js';
import { ISLANDS, islandOpen, stopOpen, allSolved } from '../data/world.js';
import { startRiddle, riddleBody, riddleActions, riddleStars, ruleText } from './riddleui.js';
import { mapSVG as islandMapSVG } from './mapsvg.js';
import { startPuzzle, inventory, place, remove, addBelt, removeBeltsAt, flipCrank, undo, run } from '../game/board.js';
import { LAWS, newEntry, review } from '../game/notebook.js';
import { key, PARTS, GEARS, pathTo } from '../sim/machine.js';
import { fracText, sign, eq, frac } from '../sim/fraction.js';
import { boardSVG, partIcon } from './boardsvg.js';
import { load, save } from './storage.js';
import { stageOutcome, starsFor } from '../game/stage.js';
import { stageSVG, stageFrame, stageEnd } from './stagesvg.js';
import { sfx, setMuted, isMuted } from './sound.js';

const app = document.getElementById('app');
const rng = makeRng();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const LAB = {
  id: 'lab', type: 'lab', w: 6, h: 8,
  fixed: [{ kind: 'crank', x: 0, y: 3, locked: true, dir: 1, dirFree: true }],
  crate: { gear8: 99, gear16: 99, gear24: 99, belt: 99, cross: 99 },
  targets: [],
};

const S = {
  screen: 'home',
  save: load(),
  isl: 0, // island index
  stopI: 0, // stop index on the island
  rd: null, // the open secret machine
  g: null, // the running puzzle or the lab
  back: null, // where the lab and the notebook return to
  tool: null,
  beltFrom: null,
  sheet: null,
  rix: '',
  view: {}, // marks, path, labels from the last run
  hintStep: 0,
  resetArm: false,
  hintUsed: false,
  wrongGuesses: 0,
  lastPredRight: false,
};
S.save.stars = S.save.stars || {};
S.save.settings = S.save.settings || {};
setMuted(!!S.save.settings.muted);

// ---------------------------------------------------------------- small helpers
const island = () => ISLANDS[S.isl];
const stopTitle = (st) => t(st.kind === 'gear' ? `puzzles.${st.id}.title` : `riddles.${st.id}.title`);
const solved = (id) => S.save.solved.includes(id);
const unlocked = (i) => stopOpen(island(), i, S.save.solved);
const islandStars = (isl) => isl.stops.reduce((a, st) => a + (S.save.stars[st.id] || 0), 0);
const deviceName = (k) => {
  const c = S.g.machine.cells[k];
  return c ? t(`parts.${c.kind}`) : '';
};
function speak(text) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    speechSynthesis.speak(u);
  } catch (e) {
    /* no speech on this device */
  }
}
function wantLabel(it) {
  return it.want && it.want !== 1 ? t('stage.flagN', { n: fracText(frac(Math.round(it.want * 6), 6)) }) : t('stage.flag');
}
function rand(list) {
  return list[rng.int(list.length)];
}
function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#FF5A36', '#FFC83A', '#12A564', '#3D8BFF', '#F7A9C4'];
  for (let i = 0; i < 40; i++) {
    const b = document.createElement('i');
    b.style.left = `${rng.int(100)}%`;
    b.style.background = colors[i % colors.length];
    b.style.animationDelay = `${(rng.int(40) / 100).toFixed(2)}s`;
    b.style.setProperty('--x', `${rng.int(120) - 60}px`);
    b.style.setProperty('--r', `${rng.int(720) - 360}deg`);
    box.appendChild(b);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2600);
}
function rateText(r) {
  return `${sign(r) > 0 ? '↻' : '↺'} ${fracText(r)}×`;
}

// ---------------------------------------------------------------- screens
function render() {
  const html = { home: homeHTML, map: mapHTML, puzzle: puzzleHTML, lab: puzzleHTML, notebook: notebookHTML, riddle: riddleHTML, world: worldHTML }[S.screen]();
  app.innerHTML = html + (S.sheet ? sheetHTML() : '');
}

const FACES = {
  '': '<circle cx="36" cy="47" r="7" fill="#1B2140"/><circle cx="64" cy="47" r="7" fill="#1B2140"/><path d="M38 66 Q50 74 62 66" stroke="#1B2140" stroke-width="5" fill="none" stroke-linecap="round"/>',
  happy: '<path d="M28 50 Q36 38 44 50 M56 50 Q64 38 72 50" stroke="#1B2140" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M34 60 Q50 80 66 60 Z" fill="#1B2140"/>',
  sad: '<circle cx="36" cy="49" r="6" fill="#1B2140"/><circle cx="64" cy="49" r="6" fill="#1B2140"/><path d="M38 72 Q50 62 62 72" stroke="#1B2140" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M70 56 q4 8 0 10 q-4 -2 0 -10" fill="#3D8BFF"/>',
  dizzy: '<path d="M30 41 l12 12 M42 41 l-12 12 M58 41 l12 12 M70 41 l-12 12" stroke="#1B2140" stroke-width="5" stroke-linecap="round"/><path d="M36 68 q7 -6 14 0 t14 0" stroke="#1B2140" stroke-width="5" fill="none" stroke-linecap="round"/>',
  big: '<circle cx="36" cy="47" r="7" fill="#1B2140"/><circle cx="64" cy="47" r="7" fill="#1B2140"/><path d="M28 36 l14 4 M72 36 l-14 4" stroke="#1B2140" stroke-width="4" stroke-linecap="round"/><path d="M38 66 Q56 72 64 62" stroke="#1B2140" stroke-width="5" fill="none" stroke-linecap="round"/>',
};
function rixHTML(text, mood = '') {
  return `<div class="rix ${mood}"><svg class="rixbot" viewBox="0 0 100 100" width="44" height="44" aria-hidden="true">
    <line x1="50" y1="6" x2="50" y2="20" stroke="#1B2140" stroke-width="5"/><circle cx="50" cy="7" r="6" fill="#FF5A36" stroke="#1B2140" stroke-width="3"/>
    <rect x="14" y="20" width="72" height="62" rx="16" fill="#9FD8F5" stroke="#1B2140" stroke-width="5"/>
    ${FACES[mood] ?? FACES['']}</svg>
    <p>${esc(text)}</p></div>`;
}
const soundBtn = () => `<button class="ib" data-act="toggleSound" aria-label="${isMuted() ? t('sound.on') : t('sound.off')}">${isMuted() ? '🔇' : '🔊'}</button>`;
const totalStars = () => Object.values(S.save.stars).reduce((a, b) => a + b, 0);
const starRow = (n, cls = '') => `<span class="stars ${cls}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}" style="--d:${i * 0.25}s">★</i>`).join('')}</span>`;

function homeHTML() {
  const n = S.save.solved.length;
  return `<div class="screen home">
    <div class="logo">Yantra</div>
    <p class="tagline">${t('app.tagline')}</p>
    ${rixHTML(t('app.intro'))}
    <button class="btn go big" data-act="openWorld">${n ? t('app.continue') : t('app.start')}</button>
    <div class="row2"><button class="btn" data-act="openNotebook">📓 ${t('app.notebook')}</button>
      <button class="btn" data-act="openLab">🧪 ${t('app.lab')}</button></div>
    <p class="fine">${t('app.privacy')}</p>
    ${n ? `<button class="link" data-act="reset">${S.resetArm ? t('app.resetConfirm') : t('app.reset')}</button>` : ''}
  </div>`;
}

function mapHTML() {
  const isl = island();
  const stops = isl.stops.map((p, i) => ({
    state: solved(p.id) ? 'solved' : unlocked(i) ? 'open' : 'locked',
    stars: S.save.stars[p.id] || 1,
    title: esc(stopTitle(p)),
    kind: p.kind,
  }));
  const done = isl.stops.filter((p) => solved(p.id)).length;
  const nextI = isl.stops.findIndex((p, i) => !solved(p.id) && unlocked(i));
  const next = nextI >= 0
    ? `<button class="btn go nextup" data-act="openPuzzle" data-i="${nextI}">${nextI + 1}. ${esc(stopTitle(isl.stops[nextI]))} ▶</button>`
    : `<button class="btn go nextup" data-act="openWorld">🗺️ ${t('world.title')} ▶</button>`;
  return `<div class="screen map">
    <header class="top"><button class="ib" data-act="openWorld" aria-label="${t('world.title')}">🗺️</button>
      <div class="mid"><b>${t(`islands.${isl.id}`)}</b><small>${t('map.solved', { n: done, m: isl.stops.length })} · ★ ${islandStars(isl)}/${isl.stops.length * 3}</small></div>
      <button class="ib" data-act="openNotebook" aria-label="${t('app.notebook')}">📓</button></header>
    <div class="mapwrap">${islandMapSVG(stops, isl.theme)}</div>
    ${S.rix ? rixHTML(S.rix) : ''}
    ${next}
  </div>`;
}

function puzzleHTML() {
  const g = S.g;
  const p = g.puzzle;
  const lab = S.screen === 'lab';
  const title = lab ? t('app.lab') : t(`puzzles.${p.id}.title`);
  const goal = lab ? t('rix.labHello') : t(`puzzles.${p.id}.goal`);
  const tip = lab ? '' : t(`puzzles.${p.id}.tip`) === `puzzles.${p.id}.tip` ? '' : t(`puzzles.${p.id}.tip`);
  const inv = inventory(g);
  const crateParts = [...GEARS, 'belt', 'cross'].filter((k) => p.crate[k]);
  const crate = crateParts.length
    ? crateParts
        .map((k) => `<button class="part ${S.tool === k ? 'sel' : ''}" data-act="tool" data-part="${k}" ${inv[k] > 0 ? '' : 'disabled'} aria-label="${t(`parts.${k}`)}">
          ${partIcon(k)}<span class="cnt">${lab ? '∞' : inv[k]}</span></button>`)
        .join('')
    : '';
  const claim = p.type === 'proof' ? `<div class="claim">${rixHTML(t(`proof.${p.claim}`), 'big')}</div>` : '';
  const detective =
    p.type === 'detective'
      ? `<div class="options">${t('detective.options')
          .map((o, i) => `<button class="opt" data-act="guess" data-i="${i}">${esc(o)}</button>`)
          .join('')}</div>`
      : '';
  return `<div class="screen puzzle">
    <header class="top"><button class="ib" data-act="${lab ? 'closeLab' : 'openMap'}" aria-label="${t('ui.back')}">←</button>
      <div class="mid"><b>${esc(title)}</b>${lab ? '' : `<small>${t(`islands.${island().id}`)} · ${S.stopI + 1} / ${island().stops.length}</small>`}</div>
      ${soundBtn()}</header>
    <div class="goal"><p>${esc(goal)}${tip ? `<small>${esc(tip)}</small>` : ''}</p><button class="speak" data-act="speak" aria-label="${t('ui.speak')}">🗣️</button></div>
    ${claim}
    ${lab ? '' : stageSVG(stageOutcome(p, null), wantLabel)}
    <div class="boardwrap ${p.type === 'detective' ? 'short' : ''}">${boardSVG(g.machine, p, { ...S.view, beltFrom: S.beltFrom, hidden: p.hiddenCells })}</div>
    ${detective}
    <div class="rixline">${S.rix ? rixHTML(S.rix, S.rixMood || '') : ''}</div>
    <div class="dock">
      ${crate ? `<div class="crate">${crate}</div>` : ''}
      <div class="controls">
        <button class="ib" data-act="undo" aria-label="${t('ui.undo')}">↶</button>
        ${lab ? '' : `<button class="ib" data-act="hint" aria-label="${t('ui.hint')}">?</button>`}
        ${lab ? '' : `<button class="ib" data-act="openLab" aria-label="${t('app.lab')}">🧪</button>`}
        <button class="btn go" data-act="start">${p.type === 'proof' ? t('ui.proof') : t('ui.start')} ⟳</button>
      </div>
    </div>
  </div>`;
}

function notebookHTML() {
  const e = S.save.notebook;
  const rows = e.length
    ? e
        .map((x, i) => {
          const [a, b] = t(`law.${x.law}`);
          const words = LAWS[x.law].blanks.map((opts, j) => `<u>${esc(opts[x.picks[j]])}</u>`).join(' ');
          return `<li class="${x.state}" ${x.state === 'red' ? `data-act="editLaw" data-i="${i}"` : ''}>
            <p>${esc(a)} ${words}${b === '.' ? '.' : ` ${esc(b)}`}</p><small>${t(`law.${x.state}`)}</small></li>`;
        })
        .join('')
    : `<li class="empty"><p>${t('law.empty')}</p></li>`;
  return `<div class="screen notebook">
    <header class="top"><button class="ib" data-act="closeNotebook" aria-label="${t('ui.back')}">←</button>
      <div class="mid"><b>${t('app.notebook')}</b></div><span class="ib ghost"></span></header>
    <ul class="pages">${rows}</ul>
    ${(S.save.rules || []).length ? `<h3>${t('riddle.ruled')}</h3><ul class="pages rules">${S.save.rules.map((r) => `<li class="ink"><b>${esc(r.title)}</b><p>${esc(r.text)}</p></li>`).join('')}</ul>` : ''}</div>`;
}

function worldHTML() {
  const cards = ISLANDS.map((isl, i) => {
    const open = islandOpen(i, S.save.solved);
    const done = isl.stops.filter((p) => solved(p.id)).length;
    const all = isl.stops.length && done === isl.stops.length;
    const state = isl.soon ? 'soon' : open ? (all ? 'solved' : 'open') : 'locked';
    const sub = isl.soon ? t('world.soon') : open ? `${t('world.open', { n: done, m: isl.stops.length })} · ★ ${islandStars(isl)}/${isl.stops.length * 3}` : `🔒 ${t('world.locked')}`;
    const th = isl.theme || { sea: '#cfd5e2', sand: '#e6e1d6', land: '#c9cbd6' };
    return `<li class="isl ${state}"><button data-act="openIsland" data-i="${i}" ${state === 'open' || state === 'solved' ? '' : 'aria-disabled="true"'}>
      <svg viewBox="0 0 80 60" width="76" height="57" aria-hidden="true"><rect width="80" height="60" rx="10" fill="${th.sea}"/>
        <ellipse cx="40" cy="34" rx="30" ry="20" fill="${th.sand}" stroke="#1B2140" stroke-width="2"/><ellipse cx="40" cy="32" rx="22" ry="13" fill="${th.land}"/>
        ${state === 'solved' ? '<text x="40" y="38" text-anchor="middle" font-size="16">⚙️</text>' : ''}</svg>
      <span class="it"><b>${i + 1}. ${t(`islands.${isl.id}`)}</b><small>${t('world.level')[i]} · ${sub}</small></span></button></li>`;
  }).join('');
  return `<div class="screen world">
    <header class="top"><button class="ib" data-act="home" aria-label="${t('ui.back')}">⌂</button>
      <div class="mid"><b>${t('world.title')}</b><small>★ ${totalStars()}</small></div>
      <button class="ib" data-act="openNotebook" aria-label="${t('app.notebook')}">📓</button></header>
    <p class="fine center">${t('world.sub')}</p>
    ${S.rix ? rixHTML(S.rix, S.rixMood || '') : ''}
    <ol class="isles">${cards}</ol></div>`;
}

function riddleHTML() {
  const st = island().stops[S.stopI];
  return `<div class="screen riddle">
    <header class="top"><button class="ib" data-act="openMap" aria-label="${t('ui.back')}">←</button>
      <div class="mid"><b>${esc(t(`riddles.${st.id}.title`))}</b><small>${t(`islands.${island().id}`)} · ${S.stopI + 1} / ${island().stops.length}</small></div>
      ${soundBtn()}</header>
    <div class="goal"><p>${esc(t(`riddles.${st.id}.goal`))}</p><button class="speak" data-act="speak" aria-label="${t('ui.speak')}">🗣️</button></div>
    ${riddleBody(S.rd, rixHTML)}
  </div>`;
}

// ---------------------------------------------------------------- sheets (bottom panels)
function sheetHTML() {
  const s = S.sheet;
  let body = '';
  if (s.type === 'predict') {
    body = `<h3>${t('ui.predictTitle')}</h3>${s.items
      .map((it, i) => `<div class="pq"><b>${esc(it.name)}</b><div class="pops">${it.options
        .map((o) => `<button class="pop ${s.picks[i] === o.id ? 'sel' : ''}" data-act="predictPick" data-i="${i}" data-o="${o.id}">${esc(o.label)}</button>`)
        .join('')}</div></div>`)
      .join('')}
      <div class="sheetbtns"><button class="btn" data-act="runNow">${t('ui.predictSkip')}</button>
      <button class="btn go" data-act="runNow" data-predicted="1" ${s.picks.every((x) => x !== undefined) ? '' : 'disabled'}>${t('ui.start')} ⟳</button></div>`;
  } else if (s.type === 'result') {
    const starList = s.stars
      ? `<div class="starbox">${starRow(s.stars, 'big popin')}<ul>${s.starWhy.map(([ok, txt]) => `<li class="${ok ? 'on' : ''}">${ok ? '★' : '☆'} ${esc(txt)}</li>`).join('')}</ul>
        ${s.stars < 3 ? `<button class="link" data-act="replay">${t('stars.again')}</button>` : ''}</div>`
      : '';
    body = `${rixHTML(s.text, s.ok ? 'happy' : s.mood || 'sad')}${starList}${s.extra ? `<p class="extra">${esc(s.extra)}</p>` : ''}
      <div class="sheetbtns"><button class="btn ${s.ok ? 'go' : ''}" data-act="${s.ok ? 'afterSolve' : 'closeSheet'}">${s.ok ? t('ui.next') : t('ui.retry')}</button></div>`;
  } else if (s.type === 'law') {
    const [a, b] = t(`law.${s.law}`);
    body = `<h3>${t('law.title')}</h3><p>${t('law.prompt')}</p>
      <div class="lawcard"><span>${esc(a)}</span>${LAWS[s.law].blanks
        .map((opts, j) => `<span class="blank">${opts.map((o, k) => `<button class="pop ${s.picks[j] === k ? 'sel' : ''}" data-act="lawPick" data-j="${j}" data-k="${k}">${esc(o)}</button>`).join('')}</span>`)
        .join('')}<span>${b === '.' ? '' : esc(b)}</span></div>
      <div class="sheetbtns"><button class="btn go" data-act="lawSave" ${s.picks.every((x) => x !== undefined) ? '' : 'disabled'}>${t('law.save')}</button></div>`;
  }
  return `<div class="sheetbg"></div><div class="sheet" role="dialog">${body}</div>`;
}

// ---------------------------------------------------------------- running a machine
function predictionItems() {
  return S.g.puzzle.targets.map((tg) => {
    const k = key(tg.x, tg.y);
    const name = deviceName(k);
    if (tg.turns && !tg.dir)
      return { k, name, kind: 'turns', options: ['1/3', '1/2', '1', '2', '3'].map((v) => ({ id: v, label: t('ui.turns', { n: v }) })).concat([{ id: 'still', label: t('ui.still') }]) };
    return { k, name, kind: 'dir', options: [{ id: '1', label: t('ui.dirCw') }, { id: '-1', label: t('ui.dirCcw') }, { id: 'still', label: t('ui.still') }] };
  });
}

function predictionRight(item, pick, res) {
  const r = res.rates[item.k];
  if (!r) return pick === 'still';
  if (item.kind === 'dir') return pick === String(sign(r));
  if (pick === 'still') return false;
  const [n, d = '1'] = pick.split('/');
  return eq(frac(Math.abs(r.n), r.d), frac(+n, +d));
}

function startRun(predicted) {
  const g = S.g;
  const picks = predicted ? S.sheet?.picks : null;
  const items = predicted ? S.sheet.items : null;
  S.sheet = null;
  S.tool = null;
  S.beltFrom = null;
  const out = run(g);
  const res = out.res;
  S.rix = '';
  render();
  const stage = S.screen === 'lab' ? [] : stageOutcome(g.puzzle, res);
  animate(res, stage, () => afterRun(out, res, items, picks, stage));
}

function afterRun(out, res, items, picks, stage = []) {
  const g = S.g;
  const p = g.puzzle;
  const labels = {};
  if (!res.jam) for (const [k, r] of Object.entries(res.rates)) if (g.machine.cells[k].kind !== 'crank') labels[k] = rateText(r);
  S.view = { labels };
  if (res.jam) {
    sfx.boing();
    S.view.path = [res.jam.at, res.jam.from];
    S.rix = t('ui.jam');
    S.rixMood = 'dizzy';
    if (S.screen === 'lab') return render();
    S.sheet = { type: 'result', ok: false, mood: 'dizzy', text: t('why.jam') };
    return render();
  }
  S.rixMood = '';
  if (S.screen === 'lab') {
    S.rix = t('rix.labHello');
    return render();
  }
  if (p.type === 'detective') {
    S.rix = t('detective.ask');
    return render();
  }
  if (p.type === 'proof') {
    if (out.ok) {
      S.lastPredRight = false;
      S.view.path = [out.evidence.a, out.evidence.b];
      return solve(t('proof.done'));
    }
    S.rix = t('proof.notYet');
    return render();
  }
  const marks = {};
  for (const r of out.results) marks[key(r.x, r.y)] = r.ok ? 'ok' : 'bad';
  S.view.marks = marks;
  let predText = '';
  S.lastPredRight = false;
  if (picks) {
    const right = items.every((it, i) => predictionRight(it, picks[i], res));
    S.lastPredRight = right;
    S.save.stats.predictions = (S.save.stats.predictions || 0) + 1;
    if (right) S.save.stats.predictRight = (S.save.stats.predictRight || 0) + 1;
    predText = right ? t('rix.predictRight') : t('rix.predictWrong');
    save(S.save);
  }
  if (out.ok) return solve(null, predText);
  const bad = out.results.find((r) => !r.ok);
  const k = key(bad.x, bad.y);
  S.view.path = res.rates[k] ? pathTo(res, k) : [k];
  const vars = { name: deviceName(k), got: bad.rate ? fracText(frac(Math.abs(bad.rate.n), bad.rate.d)) : '0', want: bad.turns ? fracText(bad.turns) : '' };
  const st = stage.find((x) => x.k === k);
  let text = t(`why.${bad.why}`, vars);
  if (st) {
    vars.load = t(`payload.${st.payload}`);
    if (st.kind === 'bell') text = bad.why === 'still' ? t('story.bellStill') : t('story.bell', { ...vars, got: st.got });
    else text = t(`story.${bad.why}`, vars);
  }
  if (st?.got === -1) sfx.splash();
  else sfx.oops();
  S.sheet = { type: 'result', ok: false, text, extra: `${predText} ${rand(t('cheer'))}`.trim() };
  render();
  stageEnd(app.querySelector('svg.stage'), stage, marks);
  stageFrame(app.querySelector('svg.stage'), stage, 1);
}

function finishRiddle() {
  const rd = S.rd;
  const id = rd.stop.id;
  if (!solved(id)) S.save.solved.push(id);
  const { n, why } = riddleStars(rd);
  S.save.stars[id] = Math.max(S.save.stars[id] || 0, n);
  S.save.rules = (S.save.rules || []).filter((r) => r.id !== id);
  S.save.rules.push({ id, title: t(`riddles.${id}.title`), text: ruleText(rd) });
  save(S.save);
  S.sheet = { type: 'result', ok: true, text: `${t('riddle.solved')} „${ruleText(rd)}“`, stars: n, starWhy: why };
  render();
  sfx.win();
  for (let i = 0; i < n; i++) setTimeout(() => sfx.star(i), 500 + i * 250);
  confetti();
}

function solve(text, extra = '') {
  const p = S.g.puzzle;
  if (!solved(p.id)) S.save.solved.push(p.id);
  S.save.stats[p.id] = { runs: S.g.runs };
  const n = starsFor({ type: p.type, predictedRight: S.lastPredRight, runs: S.g.runs, hintUsed: S.hintUsed, wrongGuesses: S.wrongGuesses });
  S.save.stars[p.id] = Math.max(S.save.stars[p.id] || 0, n);
  const changed = review(S.save.notebook);
  save(S.save);
  const det = p.type === 'detective';
  const starWhy = [
    [true, t('stars.s1')],
    [det ? !S.wrongGuesses : p.type === 'proof' ? !S.hintUsed : S.lastPredRight, t(det ? 'stars.s2det' : p.type === 'proof' ? 'stars.s2proof' : 'stars.s2')],
    [det ? !S.hintUsed : S.g.runs <= 1, t(det ? 'stars.s3det' : 'stars.s3')],
  ];
  let more = extra;
  if (changed.some((e) => e.state === 'red')) more += ` ${t('law.red')}`;
  S.sheet = { type: 'result', ok: true, text: text || rand(t('rix.solved')), extra: more.trim(), stars: n, starWhy };
  render();
  const svg = app.querySelector('svg.stage');
  if (svg && S.lastStage) {
    stageFrame(svg, S.lastStage, 1);
    stageEnd(svg, S.lastStage, Object.fromEntries(S.lastStage.map((x) => [x.k, 'ok'])));
  }
  sfx.win();
  for (let i = 0; i < n; i++) setTimeout(() => sfx.star(i), 500 + i * 250);
  confetti();
}

// Turn every axle by its rate over one crank turn.
let anim = null;
function animate(res, stage, done) {
  cancelAnimationFrame(anim);
  S.lastStage = stage;
  const svg = app.querySelector('svg.board');
  const st = app.querySelector('svg.stage');
  if (!svg || res.jam) {
    if (svg) svg.classList.add('shake');
    if (st) st.classList.add('shake');
    setTimeout(done, res.jam ? 600 : 0);
    return;
  }
  if (stage.some((x) => x.kind === 'crane' && x.got > 0)) sfx.lift();
  let ticks = 0;
  const C = 56;
  const groups = [...svg.querySelectorAll('g.spin')].map((el) => {
    const k = el.dataset.k;
    const [x, y] = k.split(',').map(Number);
    const r = res.rates[k];
    return { el, cx: x * C + C / 2, cy: y * C + C / 2, rate: r ? r.n / r.d : 0 };
  });
  const T = 2200;
  const t0 = performance.now();
  const step = (now) => {
    const q = Math.min(1, (now - t0) / T);
    const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
    for (const g of groups) if (g.rate) g.el.setAttribute('transform', `rotate(${(360 * g.rate * e).toFixed(1)} ${g.cx} ${g.cy})`);
    stageFrame(st, stage, e, () => sfx.ding());
    const tk = Math.floor(e * 24);
    if (tk > ticks) {
      ticks = tk;
      sfx.tick();
    }
    if (q < 1) anim = requestAnimationFrame(step);
    else done();
  };
  anim = requestAnimationFrame(step);
}

// ---------------------------------------------------------------- actions
function openStop(i) {
  S.stopI = i;
  const stop = island().stops[i];
  S.sheet = null;
  if (stop.kind === 'riddle') {
    S.rd = startRiddle(stop, rng);
    S.screen = 'riddle';
    S.rix = '';
    return;
  }
  openPuzzle(stop.puzzle);
}
function openPuzzle(p) {
  S.g = startPuzzle(p, rng);
  S.screen = 'puzzle';
  S.tool = null;
  S.beltFrom = null;
  S.view = {};
  S.sheet = null;
  S.hintStep = 0;
  S.hintUsed = false;
  S.wrongGuesses = 0;
  S.lastPredRight = false;
  S.lastStage = null;
  S.rixMood = '';
  S.rix = p.id === 'p1' ? t('rix.hello') : p.type === 'detective' ? t('detective.ask') : '';
}

const actions = {
  home() {
    S.screen = 'home';
    S.rix = '';
  },
  openMap() {
    S.screen = 'map';
    S.sheet = null;
    S.rix = '';
  },
  openPuzzle(el) {
    const i = +el.dataset.i;
    if (!unlocked(i)) return (S.rix = t('map.locked'));
    openStop(i);
  },
  openLab() {
    S.back = { screen: S.screen, g: S.g, rix: S.rix, view: S.view };
    S.g = startPuzzle(LAB, rng);
    S.screen = 'lab';
    S.view = {};
    S.tool = null;
    S.rix = t('rix.labHello');
  },
  closeLab() {
    const b = S.back || { screen: 'home' };
    S.screen = b.screen;
    S.g = b.g;
    S.rix = b.rix || '';
    S.view = b.view || {};
    S.tool = null;
    S.beltFrom = null;
  },
  openNotebook() {
    S.nbBack = S.screen;
    S.screen = 'notebook';
  },
  closeNotebook() {
    S.screen = S.nbBack || 'home';
  },
  reset() {
    if (!S.resetArm) return (S.resetArm = true);
    S.save = { solved: [], notebook: [], stats: {}, stars: {}, rules: [], settings: S.save.settings };
    save(S.save);
    S.resetArm = false;
  },
  toggleSound() {
    S.save.settings.muted = !isMuted();
    setMuted(S.save.settings.muted);
    save(S.save);
    if (!isMuted()) sfx.tap();
  },
  replay() {
    openStop(S.stopI);
  },
  openWorld() {
    S.screen = 'world';
    S.sheet = null;
  },
  openIsland(el) {
    const i = +el.dataset.i;
    if (!islandOpen(i, S.save.solved)) {
      S.rix = ISLANDS[i].soon ? t('world.soon') : t('world.locked');
      S.rixMood = '';
      return;
    }
    S.isl = i;
    S.rix = '';
    S.screen = 'map';
  },
  speak() {
    if (S.screen === 'riddle') return speak(t(`riddles.${S.rd.stop.id}.goal`));
    speak(S.screen === 'lab' ? t('rix.labHello') : t(`puzzles.${S.g.puzzle.id}.goal`));
  },
  tool(el) {
    const part = el.dataset.part;
    sfx.tap();
    S.tool = S.tool === part ? null : part;
    S.beltFrom = null;
    S.rix = S.tool === 'belt' || S.tool === 'cross' ? t('ui.beltPick') : '';
  },
  cell(el) {
    const x = +el.dataset.x;
    const y = +el.dataset.y;
    const k = key(x, y);
    const g = S.g;
    const c = g.machine.cells[k];
    S.view = {};
    if (g.puzzle.hiddenCells?.some(([hx, hy]) => hx === x && hy === y)) return;
    if (S.tool === 'belt' || S.tool === 'cross') {
      if (!c || PARTS[c.kind].solid) return;
      if (!S.beltFrom) {
        S.beltFrom = k;
        S.rix = t('ui.beltFirst');
        return;
      }
      const r = addBelt(g, S.beltFrom, k, S.tool === 'cross');
      if (r.ok) sfx.place();
      S.beltFrom = null;
      S.rix = r.ok ? '' : r.why === 'empty' ? t('rix.noMore') : t('ui.beltPick');
      if (r.ok && (inventory(g)[S.tool] || 0) <= 0) S.tool = null;
      return;
    }
    if (c && c.kind === 'crank') {
      if (flipCrank(g, x, y)) {
        sfx.tap();
        S.rix = t('rix.crankFlip');
      }
      return;
    }
    if (S.tool && GEARS.includes(S.tool) && (!c || (PARTS[c.kind].device && !c.gear))) {
      const r = place(g, x, y, S.tool);
      if (r.ok) sfx.place();
      S.rix = r.ok ? '' : r.why === 'empty' ? t('rix.noMore') : t('rix.taken');
      if (r.ok && (inventory(g)[S.tool] || 0) <= 0) S.tool = null;
      return;
    }
    if (c) {
      if (removeBeltsAt(g, k)) return;
      const r = remove(g, x, y);
      if (r.ok) sfx.remove();
      if (!r.ok) S.rix = r.why === 'maxRemovals' ? t('rix.maxRemovals') : r.why === 'locked' ? t('rix.locked') : '';
      else S.rix = '';
    }
  },
  undo() {
    undo(S.g);
    S.view = {};
    S.beltFrom = null;
  },
  hint() {
    S.hintStep++;
    S.hintUsed = true;
    S.rix = S.hintStep % 2 ? t('rix.hint1') : t('rix.hint2');
  },
  start() {
    const p = S.g.puzzle;
    if (S.screen === 'puzzle' && (p.type === 'build' || p.type === 'debug') && p.targets.length) {
      const items = predictionItems();
      S.sheet = { type: 'predict', items, picks: items.map(() => undefined) };
      return;
    }
    startRun(false);
    return 'async';
  },
  predictPick(el) {
    S.sheet.picks[+el.dataset.i] = el.dataset.o;
  },
  runNow(el) {
    startRun(!!el.dataset.predicted);
    return 'async';
  },
  closeSheet() {
    S.sheet = null;
  },
  afterSolve() {
    if (S.screen === 'riddle') return nextAfterSolve();
    const p = S.g.puzzle;
    if (p.law && !S.save.notebook.some((e) => e.law === p.law)) {
      S.sheet = { type: 'law', law: p.law, picks: LAWS[p.law].blanks.map(() => undefined) };
      return;
    }
    nextAfterSolve();
  },
  lawPick(el) {
    S.sheet.picks[+el.dataset.j] = +el.dataset.k;
  },
  lawSave() {
    const s = S.sheet;
    const existing = S.save.notebook.findIndex((e) => e.law === s.law);
    if (existing >= 0) S.save.notebook[existing] = newEntry(s.law, s.picks);
    else S.save.notebook.push(newEntry(s.law, s.picks));
    save(S.save);
    S.sheet = null;
    if (s.edit) return;
    nextAfterSolve();
  },
  editLaw(el) {
    const e = S.save.notebook[+el.dataset.i];
    S.sheet = { type: 'law', law: e.law, picks: e.picks.slice(), edit: true };
  },
  guess(el) {
    const g = S.g;
    if (+el.dataset.i === g.answer) {
      S.view = {};
      g.puzzle.hiddenCells = [];
      S.lastStage = null;
      return solve(t('detective.right'));
    }
    S.wrongGuesses++;
    sfx.oops();
    S.rixMood = 'sad';
    S.rix = t('detective.wrong');
  },
};

function nextAfterSolve() {
  S.sheet = null;
  const isl = island();
  if (allSolved(isl, S.save.solved) && S.stopI === isl.stops.length - 1) {
    const nextIsl = ISLANDS[S.isl + 1];
    S.screen = 'world';
    S.rixMood = 'happy';
    S.rix = nextIsl && !nextIsl.soon ? t('world.unlocked', { name: t(`islands.${nextIsl.id}`) }) : t('done.text');
    setTimeout(confetti, 50);
    return;
  }
  const next = S.stopI + 1;
  if (next < isl.stops.length && unlocked(next)) openStop(next);
  else S.screen = 'map';
}

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true' && el.dataset.act !== 'openPuzzle') return;
  if (riddleActions[el.dataset.act] && S.rd) {
    const r = riddleActions[el.dataset.act](S.rd, el, rng);
    if (r === 'solved') return finishRiddle();
    return render();
  }
  const fn = actions[el.dataset.act];
  if (!fn) return;
  if (el.dataset.act !== 'reset') S.resetArm = false;
  if (fn(el) !== 'async') render();
});

render();
window.__yantra = { S, render, actions };
