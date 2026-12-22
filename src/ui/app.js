// Yantra's screens: home, map, puzzle, lab (Versuchsecke), notebook, the end of the area.
// One state object, render() rewrites the page, one click handler dispatches data-act.
import { t } from '../i18n/index.js';
import { makeRng } from '../core/random.js';
import { ISLANDS, islandOpen, stopOpen, allSolved } from '../data/world.js';
import { startRiddle, riddleBody, riddleActions, riddleStars, ruleText } from './riddleui.js';
import { mapSVG as islandMapSVG } from './mapsvg.js';
import { startBench, inventory as benchInv, put, takeOff, belt as addBenchBelt, undo as benchUndo, crank as benchCrank, predictionKey } from '../game/benchgame.js';
import { helpLevel, askHelp, helpMarks, nextStep, MAX_HELP } from '../game/help.js';
import { explain } from '../game/explain.js';
import { benchSVG, LIFT, PER_TURN, U } from './benchsvg.js';
import { simpleSVG, boardIcon, leverCardIcon, rampCardIcon, leverGeom, leverPoints, rampGeom, RP, BARREL_R, KID_GAP, LV, GAUGE, gaugeScale, armPath } from './simplesvg.js';
import { MACHINES, isMachine } from './machinesvg.js';
import { startSimple, choose as spChoose, attempt as spAttempt, outcomeKey as spKey, simpleHelp, askSimpleHelp, simpleMarks, simpleStars } from '../game/simplegame.js';
import { tryIt, chainForce as chainForceOf, rackForce, diffForce } from '../sim/simple.js';
import { pathToDrum, GEAR_R, PULLEY_R } from '../sim/bench.js';
import { startPuzzle, inventory, place, remove, addBelt, removeBeltsAt, flipCrank, undo, run } from '../game/board.js';
import { LAWS, newEntry, review } from '../game/notebook.js';
import { key, PARTS, GEARS, pathTo } from '../sim/machine.js';
import { fracText, sign, eq, frac } from '../sim/fraction.js';
import { boardSVG, partIcon } from './boardsvg.js';
import { load, save } from './storage.js';
import { recordMastery, masteryLevel, mastered, machineOf, practiceRound, practiceMachines, MASTER_DAYS } from '../game/practice.js';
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
const stopTitle = (st) => t(st.kind === 'gear' ? `puzzles.${st.id}.title` : st.kind === 'bench' ? `bench.${st.id}.title` : st.kind === 'simple' ? `simple.${st.id}.title` : `riddles.${st.id}.title`);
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
  const html = { home: homeHTML, map: mapHTML, puzzle: puzzleHTML, lab: puzzleHTML, notebook: notebookHTML, riddle: riddleHTML, world: worldHTML, bench: benchHTML, simple: simpleHTML }[S.screen]();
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

function heroSVG() {
  const cog = (x, y, r, c, cls) => `<g class="${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#1B2140" stroke-width="${r * 0.36}" stroke-dasharray="${(r * 0.42).toFixed(1)} ${(r * 0.42).toFixed(1)}"/><circle cx="${x}" cy="${y}" r="${r * 0.8}" fill="${c}" stroke="#1B2140" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="#1B2140"/></g>`;
  return `<svg viewBox="0 0 320 190" aria-hidden="true">
    <circle cx="272" cy="40" r="22" fill="#FFC83A" class="sun"/>
    <g class="cloud"><ellipse cx="70" cy="36" rx="30" ry="12" fill="#fff"/><ellipse cx="88" cy="28" rx="18" ry="12" fill="#fff"/></g>
    <path d="M0 140 Q40 130 80 140 T160 140 T240 140 T320 140 V190 H0Z" fill="#4FB3E8"/>
    <ellipse cx="160" cy="146" rx="120" ry="30" fill="#F6D98E" stroke="#1B2140" stroke-width="3"/>
    <ellipse cx="160" cy="138" rx="92" ry="20" fill="#8BD37A"/>
    <path d="M110 140 v-44 l12 -8 l12 8 v44" fill="#F7A9C4" stroke="#1B2140" stroke-width="3"/><path d="M104 98 l18 -16 l18 16" fill="#FF5A36" stroke="#1B2140" stroke-width="3"/>
    ${cog(200, 108, 26, '#9DB7F5', 'cog a')}${cog(236, 126, 15, '#7FD3C4', 'cog b')}
    <g class="robo"><line x1="160" y1="74" x2="160" y2="84" stroke="#1B2140" stroke-width="4"/><circle cx="160" cy="72" r="5" fill="#FF5A36" stroke="#1B2140" stroke-width="2.5"/>
      <rect x="140" y="84" width="40" height="34" rx="10" fill="#9FD8F5" stroke="#1B2140" stroke-width="3.5"/>
      <circle cx="152" cy="99" r="3.5" fill="#1B2140"/><circle cx="168" cy="99" r="3.5" fill="#1B2140"/><path d="M151 107 q9 7 18 0" stroke="#1B2140" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <path d="M30 160 q10 -6 20 0 M260 168 q10 -6 20 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function homeHTML() {
  const n = S.save.solved.length;
  return `<div class="screen home">
    <div class="hero">${heroSVG()}</div>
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
    icon: p.gives ? '🏭' : p.opens ? '🚪' : '',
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

const MASTER_LINES = ['lever', 'ramp', 'wheel', 'pulley', 'kraft', 'tempo', 'flaschenzug', 'riemen', 'barrow', 'wedge', 'slip', 'chain', 'rack', 'bevel', 'potenz', 'diff', 'piston', 'crank', 'otto', 'differ', 'recoil', 'jet'];
function masteryHTML() {
  const rows = MASTER_LINES.map((m) => {
    const n = masteryLevel(S.save, m);
    const dots = Array.from({ length: MASTER_DAYS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    return `<li class="${n >= MASTER_DAYS ? 'done' : ''}"><b>${n >= MASTER_DAYS ? '🏅 ' : ''}${t(`simple.machine.${m}`)}</b><span class="dots" aria-label="${n} / ${MASTER_DAYS}">${dots}</span></li>`;
  }).join('');
  return `<h3>${t('practice.master')}</h3><p class="fine">${t('practice.masterSub')}</p><ul class="mastery">${rows}</ul>`;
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
    ${masteryHTML()}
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
      <span class="inum">${state === 'locked' || state === 'soon' ? '🔒' : i + 1}</span><span class="it"><b>${t(`islands.${isl.id}`)}</b><small>${t('world.level')[i]} · ${sub}</small></span></button></li>`;
  }).join('');
  return `<div class="screen world">
    <header class="top"><button class="ib" data-act="home" aria-label="${t('ui.back')}">⌂</button>
      <div class="mid"><b>${t('world.title')}</b><small>★ ${totalStars()}</small></div>
      <button class="ib" data-act="openNotebook" aria-label="${t('app.notebook')}">📓</button></header>
    <p class="fine center">${t('world.sub')}</p>
    ${S.rix ? rixHTML(S.rix, S.rixMood || '') : ''}
    <ol class="isles">${cards}</ol>
    <button class="btn werkstatt ${practiceMachines(S.save.solved).length ? '' : 'off'}" data-act="openPractice"><span>${t('practice.button')}</span><small>${t('practice.sub')}</small></button></div>`;
}

const BENCH_PARTS = ['gs', 'gm', 'gl', 'ps', 'pl', 'belt'];
function benchPartIcon(k) {
  if (k === 'belt') return partIcon('belt');
  if (k.startsWith('p')) {
    const r = k === 'ps' ? 9 : 16;
    return `<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><circle cx="20" cy="20" r="${r}" fill="#D9A66B" stroke="#1B2140" stroke-width="2.5"/><circle cx="20" cy="20" r="${r - 4}" fill="none" stroke="#8A5A2B" stroke-width="2"/></svg>`;
  }
  return partIcon({ gs: 'gear8', gm: 'gear16', gl: 'gear24' }[k], { gs: 22, gm: 30, gl: 38 }[k]);
}
function benchHTML() {
  const bn = S.bn;
  const p = bn.g.puzzle;
  const inv = benchInv(bn.g);
  const crate = BENCH_PARTS.filter((k) => p.crate[k])
    .map((k) => `<button class="part ${bn.tool === k ? 'sel' : ''}" data-act="bnTool" data-part="${k}" ${inv[k] > 0 ? '' : 'disabled'} aria-label="${t(`bench.parts.${k}`)}">${benchPartIcon(k)}<span class="plabel">${t(`bench.size.${k}`)}</span><span class="cnt">${inv[k]}</span>${p.made?.[k] ? `<span class="madetag">${t('riddle.madeTag')}</span>` : ''}</button>`)
    .join('');
  const v = bn.view;
  const chips = `<div class="chips"><span class="chip arm">💪 ${t('bench.arm', { n: p.strength })}</span><span class="chip wt">${t(`bench.loadIcon.${p.load}`)} ${t('bench.load', { n: p.weight })}</span>
    ${v.force ? `<span class="chip ${v.ok ? 'ok' : 'bad'}">🧵 ${t('bench.force', { n: Math.round(v.force) })}</span>` : ''}${v.rate ? `<span class="chip">🔄 ${v.rate}</span>` : ''}</div>`;
  return `<div class="screen bench">
    <header class="top"><button class="ib" data-act="openMap" aria-label="${t('ui.back')}">←</button>
      <div class="mid"><b>${esc(t(`bench.${p.id}.title`))}</b><small>${t(`islands.${island().id}`)} · ${S.stopI + 1} / ${island().stops.length}</small></div>
      ${soundBtn()}</header>
    ${p.stage ? `<div class="stagetag">${t(`simple.machine.${p.line}`)} · ${t('simple.stageName', { n: p.stage })}: ${t(`simple.stage.s${p.stage}`)}</div>` : ''}
    <div class="goal"><span class="goaltag">📜 ${t('ui.task')}</span><p>${esc(t(`bench.${p.id}.goal`))}</p><button class="speak" data-act="speak" aria-label="${t('ui.speak')}">🗣️</button></div>
    ${chips}
    <div class="rixline">${S.rix ? rixHTML(S.rix, S.rixMood || '') : ''}</div>
    <div class="benchwrap">${benchSVG(p, bn.g.bench, { sel: bn.beltFrom, bumps: v.bumps, path: v.path, lift: v.lift, labels: v.labels, ...helpMarks(bn.g) })}<div class="turns" ${v.turns ? '' : 'hidden'}>🔄 ${t('bench.turns', { n: v.turns || 0 })}</div></div>
    <div class="dock"><div class="crate">${crate}</div>
      <div class="controls"><button class="ib" data-act="bnUndo" aria-label="${t('ui.undo')}">↶</button>
        <button class="ib hintbtn" data-act="bnHint" aria-label="${t('ui.hint')}">?${helpLevel(bn.g) ? `<span class="cnt">${helpLevel(bn.g)}</span>` : ''}</button>
        <button class="btn go" data-act="bnStart">${t('bench.start')} ⟳</button></div></div>
  </div>`;
}

// ---------------------------------------------------------------- lever and ramp
const Kind = (k) => k[0].toUpperCase() + k.slice(1);
// a text for this kind of machine if there is one, else the shared one
const tk = (base, key, kind, vars) => {
  const own = `${base}.${key}${Kind(kind)}`;
  return t(own, vars) !== own ? t(own, vars) : t(`${base}.${key}`, vars);
};
// texts of a station: its own, or built from the numbers of a practice variant
function variantVars(p) {
  if (p.kind === 'lever') {
    const a = p.solution;
    const b = p.fields - a;
    return { w: p.weight, s: p.strength, f: p.fields, a, b, r: b / a, lead: t('practice.lever.leads')[p.story] };
  }
  const m = p.line || p.kind;
  const lead = t(`practice.${m}.leads`)[p.story];
  if (m === 'wheel') return { w: p.weight, s: p.strength, room: p.room, L: p.solution, w10: p.weight * 10, lead };
  if (m === 'pulley') return { w: p.weight, s: p.strength, h: p.height, rope: p.rope, k: p.solution, r: p.height * p.solution, lead };
  if (m === 'kraft') return { w: p.weight, s: p.strength, b: p.solution, k: p.solution / 8, lead };
  if (m === 'tempo') return { v: p.speed, b: p.solution, lead };
  if (m === 'piston') return { w: p.weight, pr: p.pressure, A: p.solution, lead };
  if (m === 'crank') return { s: p.stroke, r: p.solution, lead };
  if (m === 'otto') return { t: p.turns, k: p.solution, lead };
  if (m === 'differ') return { c: p.cage, i: p.inner, o: p.solution, c2: 2 * p.cage, lead };
  if (m === 'recoil') return { M: p.mass, m: p.sack, v: p.v, u: p.solution, mv: p.sack * p.v, lead };
  if (m === 'jet') return { f: p.fuel, r: p.ratio, o: p.solution, lead };
  return { w: p.weight, s: p.strength, h: p.height, L: p.solution, space: p.space, wh: p.weight * p.height, lead };
}
function ptx(p, key, vars = {}) {
  if (!p.variant) return t(`simple.${p.id}.${key}`, vars);
  const m = p.line || p.kind;
  if (key === 'title') return t(`practice.${m}.titles`)[p.story];
  return t(`practice.${m}.${key}`, { ...vars, ...variantVars(p) });
}
const fmtN = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
function simpleHTML() {
  const sp = S.sp;
  const g = sp.g;
  const p = g.puzzle;
  const v = sp.view;
  const mk = simpleMarks(g);
  const crate = p.kind === 'lever' && !p.cards && !p.calc
    ? ''
    : `<div class="crate ${p.cards ? 'piccards' : ''} ${p.calc ? 'numpad' : ''}">${p.choices.map((c) => {
      const label = p.calc || (p.line === 'flaschenzug' && !p.cards) || (p.kind === 'slip' && !p.cards) ? t(`simple.${c === 1 && ['lever', 'pulley', 'slip', 'potenz'].includes(p.kind) ? 'unitOne' : 'unit'}.${p.kind}`, { n: c }) : t(`simple.labels.${p.kind}.${c}`);
      const icon = p.calc ? `<b class="bignum">${c}</b>` : p.kind === 'choose' ? optionIcon(p.options[c]) : p.kind === 'lever' ? leverCardIcon(c, p.fields) : p.kind === 'ramp' && p.cards ? rampCardIcon(c, p) : p.kind === 'ramp' ? boardIcon(c) : MACHINES[p.kind].icon(p, c);
      return `<button class="part ${g.choice === c ? 'sel' : ''} ${mk.crossed.includes(c) ? 'crossed' : ''} ${mk.ghost === c ? 'ghost' : ''}" data-act="spPick" data-c="${c}" aria-label="${esc(label)}">${icon}<span class="plabel ${label.length > 8 ? 'long' : ''}">${esc(label)}</span></button>`;
    }).join('')}</div>`;
  const chips = p.concept ? '' : p.kind === 'jet' ? `<div class="chips"><span class="chip wt">⛽ ${t('simple.fuel', { n: p.fuel })}</span><span class="chip wt">🫧 ${t('simple.ratio', { n: p.ratio })}</span></div>` : p.kind === 'recoil' ? `<div class="chips"><span class="chip wt">🛹 ${t('simple.skater', { n: p.mass })}</span><span class="chip wt">🎒 ${t('simple.sack', { n: p.sack, v: p.v })}</span></div>` : p.kind === 'differ' ? `<div class="chips"><span class="chip wt">⚙️ ${t('simple.cage', { n: p.cage })}</span><span class="chip wt">↩️ ${t('simple.innerWheel', { n: p.inner })}</span></div>` : p.kind === 'otto' ? `<div class="chips"><span class="chip wt">🔄 ${t('simple.turns', { n: p.turns })}</span></div>` : p.kind === 'crank' ? `<div class="chips"><span class="chip wt">↔️ ${t('simple.stroke', { n: p.stroke })}</span></div>` : p.kind === 'piston' ? `<div class="chips"><span class="chip arm">♨️ ${t('simple.pressure', { n: p.pressure })}</span><span class="chip wt">${t(`simple.loadIcon.${p.load}`)} ${t('bench.load', { n: p.weight })}</span></div>` : `<div class="chips"><span class="chip arm">💪 ${t('bench.arm', { n: p.strength })}</span><span class="chip wt">${t(`simple.loadIcon.${p.load}`)} ${t('bench.load', { n: p.weight })}</span>
</div>`;
  const lv = simpleHelp(g);
  return `<div class="screen bench simplescreen">
    <header class="top"><button class="ib" data-act="openMap" aria-label="${t('ui.back')}">←</button>
      <div class="mid"><b>${esc(ptx(p, 'title'))}</b><small>${sp.practice ? t('practice.progress', { i: S.pr.i + 1, m: S.pr.round.length }) : `${t(`islands.${island().id}`)} · ${S.stopI + 1} / ${island().stops.length}`}</small></div>
      ${soundBtn()}</header>
    ${p.stage ? `<div class="stagetag">${p.stage === 'final' ? t('simple.stage.final') : `${t(`simple.machine.${p.line || p.kind}`)} · ${t('simple.stageName', { n: p.stage })}: ${t(`simple.stage.s${p.stage}`)}`}</div>` : ''}
    <div class="goal"><span class="goaltag">📜 ${t('ui.task')}</span><p>${esc(ptx(p, 'goal'))}</p><button class="speak" data-act="speak" aria-label="${t('ui.speak')}">🗣️</button></div>
    ${chips}
    <div class="rixline">${S.rix ? rixHTML(S.rix, S.rixMood || '') : ''}</div>
    <div class="benchwrap">${sceneHTML(g, { ...(p.kind === 'choose' ? {} : mk), ...v.scene })}</div>
    <div class="dock">${crate}
      <div class="controls">${canSkip(sp) ? `<button class="btn ghostbtn skip" data-act="spSkip">${t('practice.skip')}</button>` : '<span class="ib ghost"></span>'}
        <button class="ib hintbtn" data-act="spHint" aria-label="${t('ui.hint')}">?${lv ? `<span class="cnt">${lv}</span>` : ''}</button>
        <button class="btn go" data-act="spStart">${t('simple.start')} ▶</button></div></div>
  </div>`;
}

function optionIcon(q) {
  if (q.kind === 'lever') return leverCardIcon(q.pick, q.fields);
  if (q.kind === 'ramp') return rampCardIcon(q.pick, q);
  return MACHINES[q.kind].icon(q, q.pick);
}

function sceneHTML(g0, o) {
  const { p, g } = shown(g0);
  return isMachine(p.kind) ? MACHINES[p.kind].scene(p, g, o) : simpleSVG(p, g, o);
}

function simpleHelpText(g) {
  const lv = simpleHelp(g);
  if (lv <= 0) return t('bench.help.h0');
  if (lv >= MAX_HELP) return g.choice === g.puzzle.solution ? t('simple.stepDone') : t('simple.step');
  return ptx(g.puzzle, `h${lv}`);
}

// The golden rule of mechanics, shown under every explanation: a machine never saves work,
// it trades force against distance (or only changes the direction).
function goldenHTML(mode) {
  return `<p class="golden">⚖️ <b>${t(mode === 'push' ? 'simple.golden.pushTitle' : mode.startsWith('energy') ? 'simple.golden.energyTitle' : 'simple.golden.title')}</b> ${t(`simple.golden.${mode}`)}</p>`;
}

function chooseExplainHTML(p) {
  const e = (k) => t(`simple.explain.choose.${p.id}.${k}`);
  const steam = Object.values(p.options).some((q) => q.kind === 'piston' || q.kind === 'crank');
  const fuelled = Object.values(p.options).some((q) => q.kind === 'jet');
  return `<details class="explain" open><summary>${t('simple.explain.title')}</summary><p>${esc(e('a'))}</p><p>${esc(e('b'))}</p>
    <p class="rule">${esc(e('rule'))}</p><p class="ex">${e('icon')} ${esc(e('ex'))}</p>${goldenHTML(fuelled ? 'energyFuel' : steam ? 'energy' : 'all')}<p class="note">🔬 ${t(fuelled ? 'simple.explain.jetNote' : steam ? 'simple.explain.pistonNote' : 'simple.explain.note')}</p></details>`;
}

function machineExplainHTML(p, choice) {
  const e = (k, v) => t(`simple.explain.${k}`, v);
  let lines;
  let rule;
  let ex;
  let icon;
  const gold = p.kind === 'jet' ? 'energyFuel' : p.kind === 'recoil' ? 'push' : p.kind === 'differ' ? 'share' : p.kind === 'otto' ? 'energyMotor' : p.kind === 'piston' || p.kind === 'crank' ? 'energy' : p.kind === 'gearsame' || (p.kind === 'pulley' && p.solution === 1) ? 'dir' : p.speed ? 'speed' : 'force';
  if (p.kind === 'jet') {
    lines = [e('jetWhy'), e('jetJet'), e('jetRocket')];
    if (p.calc) lines.push(e('jetCalc', { f: p.fuel, r: p.ratio, o: p.fuel * p.ratio }));
    [rule, ex, icon] = [e('jetRule'), e('jetEx'), '🚀'];
  } else if (p.kind === 'recoil') {
    lines = p.mode === 'lab' ? [e('labKnot'), e('labAir'), e('labNozzle'), e('recoilWhy')] : [e('recoilWhy'), e(p.mode === 'balloon' ? 'recoilBalloon' : p.mode === 'water' ? 'recoilWater' : 'recoilSkate')];
    if (p.calc) lines.push(e('recoilCalc', { m: p.sack, v: p.v, M: p.mass, u: (p.sack * p.v) / p.mass }));
    [rule, ex, icon] = [e('recoilRule'), e('recoilEx'), '🚀'];
  } else if (p.kind === 'differ') {
    const [i, o] = p.calc ? [p.inner, 2 * p.cage - p.inner] : p.combos[p.solution];
    lines = [e('differWhy'), e('differHow'), e('differCalc', { i, o, c: (i + o) / 2 })];
    if (p.calc || p.choices.some((x) => tryIt(p, x).why === 'scrape')) lines.push(e('differStiff'));
    [rule, ex, icon] = [e('differRule'), e('differEx'), '🚗'];
  } else if (p.kind === 'otto') {
    const turns = p.turns || 10;
    lines = [e('ottoWhy'), e('ottoSteps'), e('ottoTurns', { t: turns, n: turns / 2 }), e('ottoFly')];
    if (p.choices.includes('apvx')) lines.push(e('ottoOrder'));
    [rule, ex, icon] = [e('ottoRule'), e('ottoEx'), '🚗'];
  } else if (p.kind === 'crank') {
    const r = p.combos[p.solution][0];
    lines = [e('crankWhy'), e('crankF', { r, s: 2 * r })];
    const short = p.choices.find((x) => tryIt(p, x).why === 'slow');
    if (short != null) { const r2 = p.combos[short][0]; lines.push(e('crankShort', { r2, s2: 2 * r2, s: p.stroke })); }
    if (p.choices.some((x) => tryIt(p, x).why === 'nofit')) lines.push(e('crankLong'));
    if (p.choices.some((x) => p.combos[x][0] > 0 && !p.combos[x][1]) || p.concept) lines.push(e('crankFly'));
    [rule, ex, icon] = [e('crankRule'), e('crankEx'), '🚲'];
  } else if (p.kind === 'piston') {
    const c = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const [A, pr] = p.combos[c];
    lines = [e('pistonWhy'), e('pistonF', { pr, A, f: A * pr }), e('pistonOk', { w: p.weight })];
    const weak = p.choices.find((x) => tryIt(p, x).why === 'heavy');
    if (weak != null) {
      const [A2, p2] = p.combos[weak];
      lines.push(e('pistonOther', { A2, p2, f2: A2 * p2, w: p.weight }));
    }
    if (p.maxP) lines.push(e('pistonValve', { m: p.maxP }));
    [rule, ex, icon] = [e('pistonRule'), e('pistonEx'), '🔨'];
  } else if (p.kind === 'diff') {
    const c = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const [R, r] = p.combos[c];
    const d = R - r;
    lines = [e('kzHow'), e('kzF', { w: p.weight, R, r, d, R2: 2 * R, f: fmtN(diffForce(p, c)) })];
    const heavy = p.choices.find((x) => tryIt(p, x).why === 'heavy');
    if (heavy != null) lines.push(e('kzOther', { R: p.combos[heavy][0], r2: p.combos[heavy][1], f2: fmtN(diffForce(p, heavy)), s: p.strength }));
    lines.push(e('kzChain', { h: p.height, R, d, c: fmtN((p.height * 2 * R) / d) }));
    lines.push(e('kzHold'));
    [rule, ex, icon] = [e('kzRule'), e('kzEx'), '⛓️'];
  } else if (p.kind === 'potenz') {
    const n = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const k = 2 ** n;
    const steps = Array.from({ length: n }, (_, i) => `${fmtN(p.weight / 2 ** (i + 1))} kg`).join(' → ');
    lines = [e('potenzHalf', { w: p.weight, steps }), e('potenzK', { n, twos: Array(n).fill(2).join(' × '), k, w: p.weight, f: fmtN(p.weight / k) })];
    if (p.rope) lines.push(e('potenzRope', { h: p.height, k, rope: p.height * k, have: p.rope }));
    const longer = p.choices.find((c) => tryIt(p, c).why === 'short');
    if (longer != null) lines.push(e('potenzShort', { n2: longer, rope2: p.height * 2 ** longer, have: p.rope }));
    lines.push(e('potenzCompare'));
    [rule, ex, icon] = [e('potenzRule'), e('potenzEx'), '🏗️'];
  } else if (p.kind === 'bevel') {
    const c = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const [a, b] = p.combos[c];
    const k = b / a;
    lines = [e('bevelCorner'), e('bevelK', { a, b, k: fmtN(k) }), e('bevelF', { k: fmtN(k), w: p.weight, f: fmtN(p.weight / k) })];
    const heavy = p.choices.find((x) => tryIt(p, x).why === 'heavy');
    if (heavy != null) {
      const [a2, b2] = p.combos[heavy];
      lines.push(e('bevelOther', { a2, b2, f2: fmtN((p.weight * a2) / b2), s: p.strength }));
    }
    if (p.choices.some((x) => p.combos[x][2] === 'R')) lines.push(e('bevelSide'));
    lines.push(e('bevelWay', { k: fmtN(k) }));
    [rule, ex, icon] = [e('bevelRule'), e('bevelEx'), '🔔'];
  } else if (p.kind === 'rack') {
    const c = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const [R, r] = p.combos[c];
    const k = R / r;
    lines = [e('rackK', { R, r, k: fmtN(k) }), e('rackF', { k: fmtN(k), w: p.weight, f: fmtN(p.weight / k) })];
    const heavy = p.choices.find((x) => tryIt(p, x).why === 'heavy');
    if (heavy != null) lines.push(e('rackOther', { R2: p.combos[heavy][0], r2: p.combos[heavy][1], f2: fmtN(rackForce(p, heavy)), s: p.strength }));
    if (p.wall) lines.push(e('rackWall', { R2: Math.max(...p.choices.map((x) => p.combos[x][0])) }));
    lines.push(e('rackWay'));
    [rule, ex, icon] = [e('rackRule'), e('rackEx'), '🕰️'];
  } else if (p.kind === 'chain') {
    const c = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const [a, b, pc, d] = p.combos[c];
    const kg = b / a;
    const kb = d / pc;
    lines = [e('chainG', { a, b, k: fmtN(kg) }), e('chainB', { c: pc, d, k: fmtN(kb) }), e('chainK', { kg: fmtN(kg), kb: fmtN(kb), k: fmtN(kg * kb), w: p.weight, f: fmtN(p.weight / (kg * kb)) })];
    const wrong = p.choices.find((x) => tryIt(p, x).why === 'heavy');
    if (wrong != null) {
      const [a2, b2, c2, d2] = p.combos[wrong];
      lines.push(e('chainOther', { k2: fmtN((b2 / a2) * (d2 / c2)), f2: fmtN(chainForceOf(p, wrong)), s: p.strength }));
    }
    lines.push(e('chainWay', { k: fmtN(kg * kb) }));
    [rule, ex, icon] = [e('chainRule'), e('chainEx'), '⚓'];
  } else if (p.kind === 'slip') {
    const n = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const r = p.length / p.height;
    const wr = p.weight / r;
    lines = [e('slipR', { L: p.length, h: p.height, r: fmtN(r), w: p.weight, wr: fmtN(wr) }), e('slipN', { wr: fmtN(wr), n, f: fmtN(wr / n) }), e('slipK', { r: fmtN(r), n, k: fmtN(r * n) }), e('slipRope', { L: p.length, n, rope: p.length * n, have: p.rope })];
    [rule, ex, icon] = [e('slipRule'), e('slipEx'), '⛵'];
  } else if (p.kind === 'wedge') {
    const l = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const k = l / p.height;
    lines = [e('wedgeK', { l, h: p.height }), e('wedgeF', { l, h: p.height, k: fmtN(k), w: p.weight, f: fmtN(p.weight / k) })];
    const lo = Math.max(...p.choices.filter((c) => c < l && tryIt(p, c).why === 'heavy'), -Infinity);
    const hi = Math.min(...p.choices.filter((c) => c > l && tryIt(p, c).why === 'nofit'), Infinity);
    if (lo > 0) lines.push(e('wedgeShort', { lo, w: p.weight, h: p.height, flo: fmtN((p.weight * p.height) / lo) }));
    if (hi < Infinity) lines.push(e('wedgeLong', { hi, space: p.space }));
    [rule, ex, icon] = [e('wedgeRule'), e('wedgeEx'), '🪓'];
  } else if (p.kind === 'barrow') {
    const d = choice != null && tryIt(p, choice).ok ? choice : p.solution;
    const k = p.length / d;
    const pieces = (n) => t(`simple.${n === 1 ? 'unitOne' : 'unit'}.barrow`, { n });
    const d2 = p.choices.find((c) => !tryIt(p, c).ok);
    lines = [e('barrowK'), e('barrowF', { d: pieces(d), dn: d, L: p.length, k: fmtN(k), w: p.weight, f: fmtN(p.weight / k) })];
    if (d2 != null) lines.push(e('barrowOther', { d2, f2: fmtN((p.weight * d2) / p.length), s: p.strength }));
    lines.push(e('barrowWay', { k: fmtN(k) }));
    [rule, ex, icon] = [e('barrowRule'), e('barrowEx'), '🌰'];
  } else if (p.kind === 'wheel') {
    const k = p.solution / p.axle;
    lines = [e('wheelK', { l: p.solution, a: p.axle, k }), e('wheelF', { w: p.weight, k, f: p.weight / k }), e('wheelWay')];
    [rule, ex, icon] = [e('wheelRule'), e('wheelEx'), '🚪'];
  } else if (p.kind === 'belt') {
    const [a, b] = p.pairs[p.solution];
    const k = b / a;
    lines = [e('beltK', { a, b, k }), e('beltF', { k, s: p.strength, f: p.strength * k, w: p.weight }), e('beltWay', { k }), e('beltX')];
    [rule, ex, icon] = [e('beltRule'), e('beltEx'), '🚲'];
  } else if (p.kind === 'pulley' && p.line === 'flaschenzug') {
    const n = p.solution;
    const lo = Math.max(...p.choices.filter((c) => c < n), 0);
    const hi = Math.min(...p.choices.filter((c) => c > n), Infinity);
    lines = [e('pulleyK4', { n, w: p.weight, f: fmtN(p.weight / n) }), e('pulleyWay', { n, h: p.height, r: p.height * n, have: p.rope })];
    if (lo) lines.push(e('pulleyOthersLo', { lo, flo: fmtN(p.weight / lo) }));
    if (hi < Infinity) lines.push(e('pulleyOthersHi', { hi, rhi: p.height * hi, have: p.rope }));
    lines.push(e(p.layout === 'stacked' ? 'pulleyStacked' : 'pulleySide'));
    [rule, ex, icon] = [e('pulleyRule'), e('pulleyEx'), '🏗️'];
  } else if (p.kind === 'pulley') {
    const n = p.solution;
    lines = [e(n === 4 ? 'pulleyK4' : 'pulleyK', { n, w: p.weight, f: p.weight / n }), e('pulleyWay', { n, h: p.height, r: p.height * n, have: p.rope }), n === 4 ? e('pulleyOthers4', { w: p.weight, f2: p.weight / 2 }) : e('pulleyOthers', { w: p.weight, f4: p.weight / 4, r4: p.height * 4, have: p.rope })];
    [rule, ex, icon] = [e('pulleyRule'), e('pulleyEx'), '🏗️'];
  } else if (p.kind === 'gearsame') {
    lines = [e('sameK'), e('sameN'), e('sameF')];
    [rule, ex, icon] = [e('sameRule'), e('sameEx'), '⏰'];
  } else if (p.speed) {
    const [a, b] = p.pairs[p.solution];
    const k = a / b;
    lines = [e('speedK', { a, b, k }), e('speedWay', { k }), e('speedF', { k })];
    [rule, ex, icon] = [e('speedRule'), e('speedEx'), '🚲'];
  } else {
    const [a, b] = p.pairs[p.solution];
    const k = b / a;
    lines = [e('diffK', { a, b, k }), e('kzF', { s: p.strength, k, w: p.strength * k }), e('diffWay', { k })];
    [rule, ex, icon] = [e('kzRule'), e('kzEx'), '🚲'];
  }
  return `<details class="explain" open><summary>${t('simple.explain.title')}</summary>${lines.map((x) => `<p>${esc(x)}</p>`).join('')}
    <p class="rule">${esc(rule)}</p><p class="ex">${icon} ${esc(ex)}</p>${goldenHTML(gold)}<p class="note">🔬 ${t(p.kind === 'jet' ? 'simple.explain.jetNote' : p.mode === 'lab' ? 'simple.explain.labNote' : p.kind === 'recoil' ? 'simple.explain.recoilNote' : p.kind === 'differ' ? 'simple.explain.differNote' : p.kind === 'otto' ? 'simple.explain.ottoNote' : p.kind === 'piston' || p.kind === 'crank' ? 'simple.explain.pistonNote' : 'simple.explain.note')}</p></details>`;
}

function simpleExplainHTML(p, choice) {
  if (isMachine(p.kind)) return machineExplainHTML(p, choice);
  const L = (x) => `<p>${esc(x)}</p>`;
  let pic = '';
  let lines = [];
  if (p.kind === 'lever') {
    // the spot the child chose, counted in plank pieces (the plank has 10 equal pieces)
    const slot = choice ?? p.solution;
    const a = slot;
    const b = p.fields - slot;
    const k = b / a;
    const f = p.weight / k;
    const m = (x) => (Number.isInteger(x) ? String(x) : `etwa ${Math.round(x)}`);
    lines = [
      t('simple.explain.leverPieces', { n: p.fields, aw: `${a} ${a === 1 ? 'Stück' : 'Stücke'}`, b }),
      t('simple.explain.leverKP', { a, b, k: m(k) }),
      t('simple.explain.leverCalc', { w: p.weight, k: m(k), f: m(f), s: p.strength }),
      t('simple.explain.leverExampleP', { w: p.weight, s: p.strength, h: p.fields / 2 }),
      t('simple.explain.leverWay', { k: m(k) }),
    ];
    const W = 260;
    const x0 = 14;
    const scale = (W - 2 * x0) / p.fields;
    const px = x0 + a * scale;
    const end = x0 + p.fields * scale;
    pic = `<svg class="expic" viewBox="0 0 ${W} 96" aria-hidden="true">
      <rect x="${x0}" y="40" width="${end - x0}" height="8" rx="3" fill="#C98B4E" stroke="#1B2140" stroke-width="2"/>
      <path d="M${px} 48 l12 22 h-24z" fill="#A0683A" stroke="#1B2140" stroke-width="2"/>
      <rect x="${x0}" y="22" width="26" height="18" rx="2" fill="#9AA3B5" stroke="#1B2140" stroke-width="2"/>
      <path d="M${end - 4} 18 v16 m-6 -6 l6 6 l6 -6" stroke="#E5481F" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M${x0} 80 H${px}" stroke="#7FD3C4" stroke-width="5" stroke-linecap="round"/><path d="M${px} 80 H${end}" stroke="#F7A9C4" stroke-width="5" stroke-linecap="round"/>
      <text x="${(x0 + px) / 2}" y="94" text-anchor="middle" font-size="10" font-weight="700">${a}</text>
      <text x="${(px + end) / 2}" y="94" text-anchor="middle" font-size="10" font-weight="700">${b} Stücke</text>
      <text x="${x0 + 13}" y="14" text-anchor="middle" font-size="10" font-weight="700">${p.weight} kg</text>
      <text x="${end - 4}" y="12" text-anchor="middle" font-size="10" font-weight="700" fill="#E5481F">${Number.isInteger(f) ? f : `≈${Math.round(f)}`} kg</text>${Array.from({ length: p.fields - 1 }, (_, i) => `<path d="M${x0 + (i + 1) * scale} 40 v8" stroke="#1B2140" stroke-width="1" opacity=".5"/>`).join('')}</svg>`;
    return `<details class="explain" open><summary>${t('simple.explain.title')}</summary>${pic}${lines.map(L).join('')}
      <p class="rule">${t('simple.explain.leverRule')}</p><p class="ex">🎢 ${t('simple.explain.leverEx')}</p>${goldenHTML('force')}<p class="note">🔬 ${t('simple.explain.note')}</p></details>`;
  }
  const l = p.solution;
  const h = p.height;
  const k = l / h;
  lines = [t('simple.explain.rampK', { h, l, k }), t('simple.explain.rampF', { w: p.weight, k, f: Math.round(p.weight / k), s: p.strength }), t('simple.explain.rampWay', { k, l, h }), t('simple.explain.rampOthers', { w: p.weight, short: p.choices[0], f: p.weight / p.choices[0], long: p.choices[2], space: p.space })];
  pic = `<svg class="expic" viewBox="0 0 220 96" aria-hidden="true">
    <path d="M14 80 H206" stroke="#1B2140" stroke-width="2"/><rect x="170" y="44" width="36" height="36" fill="#B07A46" stroke="#1B2140" stroke-width="2"/>
    <path d="M70 80 L170 44" stroke="#1B2140" stroke-width="7" stroke-linecap="round"/><path d="M70 80 L170 44" stroke="#D9A66B" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M136 80 L170 44" stroke="#E5481F" stroke-width="2.5" stroke-dasharray="4 4"/>
    <text x="112" y="52" font-size="10" font-weight="700" transform="rotate(-20 112 52)">${l} m</text>
    <text x="150" y="94" font-size="10" font-weight="700" fill="#E5481F">2 m: zu steil</text>
    <text x="210" y="66" font-size="10" font-weight="700" text-anchor="end">${h} m</text></svg>`;
  return `<details class="explain" open><summary>${t('simple.explain.title')}</summary>${pic}${lines.map(L).join('')}
    <p class="rule">${t('simple.explain.rampRule')}</p><p class="ex">♿ ${t('simple.explain.rampEx')}</p>${goldenHTML('force')}<p class="note">🔬 ${t('simple.explain.note')}</p></details>`;
}

// Where things are on the ramp at distance d from the foot of the board (negative: on the sand).
function rampTrack(geo) {
  const dx = geo.x1 - geo.x0;
  const dy = geo.y1 - geo.y0;
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const pt = (d) => (d <= 0 ? { x: geo.x0 + d, y: geo.y0, n: { x: 0, y: -1 } } : d <= len
    ? { x: geo.x0 + (dx * d) / len, y: geo.y0 + (dy * d) / len, n: { x: dy / len, y: -dx / len } }
    : { x: geo.x1 + (d - len), y: geo.y1, n: { x: 0, y: -1 } });
  const barrelAt = (d) => {
    const q = pt(d);
    return { x: q.x + q.n.x * (BARREL_R + 3), y: q.y + q.n.y * (BARREL_R + 3) };
  };
  const kidAt = (d) => {
    const dk = Math.min(d - BARREL_R - KID_GAP, len - 6);
    const q = pt(dk);
    const onBoard = dk > 0 && dk < len;
    return { x: q.x + q.n.x * 4, y: q.y + q.n.y * 4, lean: onBoard ? ang * 0.6 : 0 };
  };
  return { len, barrelAt, kidAt };
}
const ease = (r) => (r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

function setGauge(svg, strength, need, r) {
  const fill = svg.querySelector('.sp-gauge-fill');
  const txt = svg.querySelector('.sp-gauge-need');
  if (!fill) return;
  const max = gaugeScale(strength);
  const now = need * r;
  fill.setAttribute('width', ((GAUGE.w * Math.min(now, max)) / max).toFixed(1));
  fill.setAttribute('class', `sp-gauge-fill ${now > strength + 1e-9 ? 'over' : 'ok'}`);
  // light green: the force the child still has left over (needed force < own force)
  const spare = svg.querySelector('.sp-gauge-spare');
  if (spare) {
    const fx = GAUGE.x + (GAUGE.w * Math.min(now, max)) / max;
    const mine = GAUGE.x + (GAUGE.w * strength) / max;
    spare.setAttribute('x', fx.toFixed(1));
    spare.setAttribute('width', (r < 1 || now > strength + 1e-9 ? 0 : Math.max(0, mine - fx)).toFixed(1));
  }
  if (txt) txt.textContent = txt.classList.contains('concept') ? (r < 1 ? '' : now > strength + 1e-9 ? 'zu schwer' : now < strength - 1e-9 ? 'reicht, Kraft übrig!' : 'reicht genau!') : `nötig: ${Math.round(now)} kg${now > max ? ' ▶' : ''}${r >= 1 && now < strength - 1e-9 ? ` · ${Math.round(strength - now)} kg übrig` : ''}`;
}

function simpleRun(pick) {
  const sp = S.sp;
  const g0 = sp.g;
  const lvBefore = simpleHelp(g0);
  S.sheet = null;
  const out = spAttempt(g0);
  const { p, g } = shown(g0);
  sp.predRight = !!pick && pick === spKey(out);
  sp.view = { scene: {} };
  S.rix = '';
  render();
  const svg = app.querySelector('svg.simple');
  const after = () => simpleAfter(out, pick, lvBefore);
  if (!svg) return after();
  const T0 = performance.now();
  cancelAnimationFrame(anim);
  const run = (T, frame) => {
    const step = (now) => {
      const q = Math.min(1, (now - T0) / T);
      frame(q);
      if (q < 1) anim = requestAnimationFrame(step);
      else after();
    };
    anim = requestAnimationFrame(step);
  };

  if (isMachine(p.kind)) {
    const m = MACHINES[p.kind];
    const marks = simpleMarks(g);
    let st = {};
    let needNow = 0;
    const redraw = (x) => {
      st = x;
      const el = app.querySelector('svg.simple');
      if (el) el.outerHTML = m.scene(p, g, { ...marks, ...st, need: needNow, strain: a.strain });
    };
    const a = m.animate(svg, p, g.choice, out, redraw);
    if (a.strain) app.querySelector('.mw-kid')?.classList.add('strain');
    if (out.ok) sfx.lift();
    else if (out.why === 'heavy') sfx.boing();
    else sfx.oops();
    return run(a.T, (q) => {
      needNow = out.why === 'wrongway' ? null : out.force * clamp01(q / 0.2);
      a.frame(q);
      const el = app.querySelector('svg.simple');
      if (el && needNow != null) setGauge(el, p.strength, out.force, clamp01(q / 0.2));
    });
  }
  if (p.kind === 'lever') {
    const geo = leverGeom(p, g.choice);
    const plank = svg.querySelector('.sp-plank');
    const rock = svg.querySelector('.sp-rock');
    const arm = svg.querySelector('.sp-arm');
    const kid = svg.querySelector('.sp-kid');
    const sh = { x: +arm.dataset.sx, y: +arm.dataset.sy };
    const place = (ang) => {
      plank.setAttribute('transform', `rotate(${ang.toFixed(2)} ${geo.px} ${geo.py})`);
      const pts = leverPoints(p, geo, ang);
      rock.setAttribute('transform', `translate(${pts.rock.x.toFixed(1)} ${pts.rock.y.toFixed(1)}) rotate(${ang.toFixed(2)})`);
      arm.setAttribute('d', armPath(sh, pts.hand));
    };
    if (!out.ok && out.why === 'heavy') {
      // the child pushes with all its strength, the plank only trembles
      kid.classList.add('strain');
      sfx.boing();
      return run(1500, (q) => {
        setGauge(svg, p.strength, out.force, clamp01(q / 0.35));
        const shake = q > 0.25 && q < 0.85 ? Math.sin(q * 80) * 0.6 : 0;
        place(geo.a0 + shake);
      });
    }
    // the hand pushes down, the block goes up; it stops when the plank is level
    if (out.ok) sfx.lift();
    else sfx.oops();
    return run(2200, (q) => {
      setGauge(svg, p.strength, out.force, clamp01(q / 0.2));
      place(q < 0.2 ? geo.a0 : geo.a0 + (geo.level - geo.a0) * ease((q - 0.2) / 0.7 > 1 ? 1 : (q - 0.2) / 0.7));
    });
  }

  // ramp
  const geo = rampGeom(p, g.choice);
  const barrelAt = svg.querySelector('.sp-barrel-at');
  const spinG = svg.querySelector('.sp-barrel-spin');
  const pusher = svg.querySelector('.sp-pusher');
  if (!geo || !geo.fits) {
    svg.querySelector('.sp-board')?.classList.add('shake');
    sfx.oops();
    return setTimeout(after, 900);
  }
  const tr = rampTrack(geo);
  const restX = RP.startX;
  const d0 = Math.max(-40, Math.min(tr.len * 0.2, restX - geo.x0));
  const put = (d, startBlend = 1) => {
    const b = tr.barrelAt(d);
    const rest = { x: restX, y: RP.ground - BARREL_R };
    const x = rest.x + (b.x - rest.x) * startBlend;
    const y = rest.y + (b.y - rest.y) * startBlend;
    barrelAt.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    spinG.setAttribute('transform', `rotate(${(((d - d0) / BARREL_R) * 180) / Math.PI})`);
    const k = tr.kidAt(d);
    pusher.setAttribute('transform', `translate(${(x - b.x + k.x).toFixed(1)} ${(y - b.y + k.y).toFixed(1)}) rotate(${k.lean.toFixed(1)})`);
  };
  if (!out.ok) {
    // too steep: up a little, slower and slower, then it rolls back down
    pusher.classList.add('strain');
    const up = Math.max(tr.len * 0.5, 60 - d0);
    return run(2600, (q) => {
      setGauge(svg, p.strength, out.force, clamp01(q / 0.15));
      if (q < 0.15) return put(d0, ease(q / 0.15));
      if (q < 0.55) return put(d0 + up * (1 - (1 - (q - 0.15) / 0.4) ** 2));
      if (q < 0.65) return put(d0 + up);
      if (q < 0.66) sfx.boing();
      return put(d0 + up - up * ((q - 0.65) / 0.35) ** 2);
    });
  }
  sfx.lift();
  const end = tr.len + BARREL_R + 30;
  return run(3200, (q) => {
    setGauge(svg, p.strength, out.force, clamp01(q / 0.15));
    if (q < 0.15) return put(d0, ease(q / 0.15));
    put(d0 + (end - d0) * ease((q - 0.15) / 0.85));
  });
}

// a solve without help counts towards mastery (once a day); say so on the result sheet
function masteryNote(p, noHelp) {
  const m = machineOf(p);
  if (!m) return '';
  const before = masteryLevel(S.save, m);
  const newly = recordMastery(S.save, p, noHelp);
  const name = t(`simple.machine.${m}`);
  if (newly) return t('practice.masterNew', { name });
  const n = masteryLevel(S.save, m);
  return n > before ? t('practice.masterDot', { name, n }) : '';
}
// a picture step may be skipped once its machine is mastered
const canSkip = (sp) => !sp.practice && sp.g.puzzle.stage === 1 && mastered(S.save, machineOf(sp.g.puzzle));

function openPracticeTask() {
  const p = S.pr.round[S.pr.i];
  S.sp = { g: startSimple(p), view: { scene: {} }, predRight: false, step: 0, steps: 1, practice: true };
  S.screen = 'simple';
  S.sheet = null;
  S.rix = S.pr.i === 0 ? t('practice.start') : t('simple.pickNumber');
  S.rixMood = '';
}
function leavePractice() {
  S.pr = null;
  S.screen = 'world';
  S.sheet = null;
}

function simpleAfter(out, pick, lvBefore) {
  const sp = S.sp;
  const g0 = sp.g;
  const { p, g } = shown(g0);
  const P0 = g0.puzzle; // the task itself (ids, texts); p is the machine on screen
  const noGauge = (out.why === 'nofit' && p.kind === 'ramp') || p.kind === 'gearsame' || out.why === 'wrongway';
  sp.view = { force: out.force, ok: out.ok, scene: { need: noGauge ? null : out.force, ...(out.why === 'wrongway' ? (p.kind === 'belt' ? { rots: [0, 0], lift: 0, wrong: true } : { ...MACHINES.gearsame.end(p, g.choice), wrong: true }) : {}), ...(out.why === 'short' && p.kind === 'diff' ? { lift: 60 * Math.min(1, p.chain / out.chain), pull: 120 * Math.min(1, p.chain / out.chain), short: true } : out.why === 'short' && p.kind === 'potenz' ? { at: Math.min(1, p.rope / (p.height * 2 ** g.choice)), short: true } : out.why === 'short' ? { ...MACHINES.pulley.end(p, g.choice), lift: (p.rope / g.choice / p.height) * MACHINES.pulley.end(p, g.choice).lift, used: p.rope, short: true } : {}) } };
  const predText = pick ? (sp.predRight ? t('rix.predictRight') : t('rix.predictWrong')) : '';
  if (out.ok) {
    if (isMachine(p.kind)) sp.view.scene = { need: p.kind === 'gearsame' ? null : out.force, ...MACHINES[p.kind].end(p, g.choice) };
    else if (p.kind === 'lever') sp.view.scene = { need: out.force, angle: leverGeom(p, g.choice).level };
    else {
      const tr = rampTrack(rampGeom(p, g.choice));
      const end = tr.len + BARREL_R + 30;
      sp.view.scene = { need: out.force, barrel: { ...tr.barrelAt(end), spin: 0 }, kid: tr.kidAt(end) };
    }
    const id = P0.id;
    const lv = simpleHelp(g0);
    const n = simpleStars(g0);
    if (sp.practice) S.pr.noHelp += lv === 0 ? 1 : 0;
    else {
      if (!solved(id)) S.save.solved.push(id);
      S.save.stars[id] = Math.max(S.save.stars[id] || 0, n);
    }
    const master = masteryNote(P0, lv === 0);
    save(S.save);
    S.sheet = {
      type: 'result', ok: true, text: ptx(P0, 'ok', { force: Math.round(out.force) }), extra: [sp.step < sp.steps - 1 ? t(`simple.stepNext.${stepKind(island().stops[S.stopI].steps[sp.step + 1])}`) : predText, master].filter(Boolean).join(' '), explain: sp.step < sp.steps - 1 ? '' : P0.kind === 'choose' ? chooseExplainHTML(P0) : simpleExplainHTML(p, g.choice), stars: n,
      starWhy: [[true, t('stars.s1')], [lv === 0, lv >= MAX_HELP ? t('bench.help.shownStar') : t('stars.s2help')], [g0.runs <= 1, t('stars.s3')]],
    };
    render();
    sfx.win();
    for (let i = 0; i < n; i++) setTimeout(() => sfx.star(i), 500 + i * 250);
    confetti();
    return;
  }
  const newHelp = simpleHelp(g0) > lvBefore;
  if (simpleHelp(g0)) {
    S.rix = simpleHelpText(g0);
    S.rixMood = '';
  }
  const vars = { force: Math.round(out.force), strength: p.strength, run: fmtN(out.run || 0), space: fmtN(p.space || 0), len: g.choice, room: p.room, rope: fmtN(out.rope || 0), have: p.rope };
  S.sheet = { type: 'result', ok: false, mood: 'sad', text: P0.concept || P0.calc ? ptx(P0, `why.${out.why}`, vars) : tk('simple.why', out.why, p.kind, vars), extra: `${predText} ${newHelp ? t('bench.help.more') : rand(t('cheer'))}`.trim() };
  render();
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
      ${s.picks.every((x) => x !== undefined) ? '' : `<p class="fine center">${t('ui.predictFirst')}</p>`}
      <div class="sheetbtns"><button class="btn go" data-act="runNow" data-predicted="1" ${s.picks.every((x) => x !== undefined) ? '' : 'disabled'}>${t('ui.start')} ⟳</button></div>`;
  } else if (s.type === 'result') {
    const starList = s.stars
      ? `<div class="starbox">${starRow(s.stars, 'big popin')}<ul>${s.starWhy.map(([ok, txt]) => `<li class="${ok ? 'on' : ''}">${ok ? '★' : '☆'} ${esc(txt)}</li>`).join('')}</ul>
        ${s.stars < 3 ? `<button class="link" data-act="replay">${t('stars.again')}</button>` : ''}</div>`
      : '';
    body = `${rixHTML(s.text, s.ok ? 'happy' : s.mood || 'sad')}${starList}${s.extra ? `<p class="extra">${esc(s.extra)}</p>` : ''}${s.explain || ''}
      <div class="sheetbtns"><button class="btn ${s.ok ? 'go' : ''}" data-act="${s.ok ? 'afterSolve' : 'closeSheet'}">${s.ok ? t('ui.next') : t('ui.retry')}</button></div>`;
  } else if (s.type === 'spredict') {
    body = `<h3>${t('simple.predict')}</h3><div class="pops col">${s.options
      .map((k) => `<button class="pop ${s.pick === k ? 'sel' : ''}" data-act="spPred" data-k="${k}">${tk('simple.p', k, S.sp.g.puzzle.kind)}</button>`)
      .join('')}</div>
      ${s.pick ? '' : `<p class="fine center">${t('ui.predictFirst')}</p>`}
      <div class="sheetbtns"><button class="btn go" data-act="spRun" ${s.pick ? '' : 'disabled'}>${t('simple.start')} ▶</button></div>`;
  } else if (s.type === 'bpredict') {
    body = `<h3>${t('bench.predict')}</h3><div class="pops col">${['heavy', 'slow', 'same', 'fast']
      .map((k) => `<button class="pop ${s.pick === k ? 'sel' : ''}" data-act="bnPick" data-k="${k}">${t(`bench.p${k[0].toUpperCase()}${k.slice(1)}`)}</button>`)
      .join('')}</div>
      ${s.pick ? '' : `<p class="fine center">${t('ui.predictFirst')}</p>`}
      <div class="sheetbtns"><button class="btn go" data-act="bnRun" data-predicted="1" ${s.pick ? '' : 'disabled'}>${t('bench.start')} ⟳</button></div>`;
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

function helpText(g) {
  const lv = helpLevel(g);
  if (lv <= 0) return t('bench.help.h0');
  if (lv >= MAX_HELP) {
    const st = nextStep(g);
    if (!st) return t('bench.help.stepDone');
    if (st.kind === 'part') return t('bench.help.stepPart', { part: t(`bench.help.acc.${st.part}`) });
    return t(st.kind === 'clear' ? 'bench.help.stepClear' : 'bench.help.stepBelt');
  }
  return t(`bench.help.${g.puzzle.id}.h${lv}`);
}

function explainHTML(p) {
  const e = explain(p);
  if (!e.steps.length) return '';
  const fmt = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  const lines = e.steps.map((st) => {
    const key = (st.kind === 'gear' ? 'gear' : 'belt') + (st.up ? 'Up' : 'Down');
    return t(`bench.explain.${key}`, { a: st.a, b: st.b, k: fmt(st.k) });
  });
  if (e.steps.length > 1) lines.push(t('bench.explain.chain', { list: e.steps.map((st) => fmt(st.k)).join(' × '), k: fmt(e.k) }));
  lines.push(e.mode === 'force'
    ? t('bench.explain.force', { k: fmt(e.k), s: e.strength, f: fmt(e.force), w: e.weight })
    : t('bench.explain.speed', { k: fmt(e.k) }));
  const pics = e.steps.map((st) => {
    // gears drawn with their real teeth, pulleys by their size; labels below
    const r = (n) => (st.kind === 'gear' ? n * 1.25 : n * 11);
    const ra = r(st.a);
    const rb = r(st.b);
    const top = Math.max(ra, rb) + 6;
    const xa = Math.max(8 + ra, 34);
    const xb = xa + ra + 46 + rb;
    const W = Math.max(xb + rb + 8, xb + 34);
    const H = top + Math.max(ra, rb) + 36;
    const wheel = (cx, rr, n, fill) => st.kind === 'gear'
      ? `<circle cx="${cx}" cy="${top}" r="${rr}" fill="none" stroke="#1B2140" stroke-width="5" stroke-dasharray="${((Math.PI * rr) / n).toFixed(2)} ${((Math.PI * rr) / n).toFixed(2)}"/><circle cx="${cx}" cy="${top}" r="${rr - 2.5}" fill="${fill}" stroke="#1B2140" stroke-width="2"/><circle cx="${cx}" cy="${top}" r="3" fill="#1B2140"/>`
      : `<circle cx="${cx}" cy="${top}" r="${rr}" fill="#D9A66B" stroke="#1B2140" stroke-width="2.5"/><circle cx="${cx}" cy="${top}" r="3" fill="#1B2140"/>`;
    const label = (cx, n, small, turns) => `<text x="${cx}" y="${top + Math.max(ra, rb) + 16}" text-anchor="middle" font-size="11" font-weight="600">${st.kind === 'gear' ? t('bench.explain.teeth', { n }) : small ? 'klein' : 'groß'}</text>
      <text x="${cx}" y="${top + Math.max(ra, rb) + 30}" text-anchor="middle" font-size="11" font-weight="700" fill="#E5481F">${turns}</text>`;
    const turnsA = st.up ? `${fmt(st.k)}× drehen` : '1× drehen';
    const turnsB = st.up ? '1× drehen' : `${fmt(st.k)}× drehen`;
    return `<svg class="expic" viewBox="0 0 ${W} ${H}" aria-hidden="true">${wheel(xa, ra, st.a, '#7FD3C4')}
      <path d="M${xa + ra + 8} ${top} h30 m-8 -6 l8 6 l-8 6" stroke="#1B2140" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${wheel(xb, rb, st.b, '#F7A9C4')}${label(xa, st.a, st.a < st.b, turnsA)}${label(xb, st.b, st.b < st.a, turnsB)}</svg>`;
  }).join('');
  return `<details class="explain" open><summary>${t('bench.explain.title')}</summary>${pics}
    ${lines.map((l) => `<p>${esc(l)}</p>`).join('')}
    <p class="rule">${t(e.mode === 'force' ? 'bench.explain.ruleForce' : 'bench.explain.ruleSpeed')}</p>
    <p class="ex">🚲 ${t(e.mode === 'force' ? 'bench.explain.exForce' : 'bench.explain.exSpeed')}</p>${goldenHTML(e.mode === 'force' ? 'force' : 'speed')}<p class="note">🔬 ${t('simple.explain.note')}</p></details>`;
}

function benchRun(predicted) {
  const bn = S.bn;
  const lvBefore = helpLevel(bn.g);
  const pick = predicted ? S.sheet?.pick : null;
  S.sheet = null;
  bn.tool = null;
  bn.beltFrom = null;
  const { res, out } = benchCrank(bn.g);
  const p = bn.g.puzzle;
  bn.predRight = !!pick && pick === predictionKey(out);
  bn.view = {};
  S.rix = '';
  render();
  // how far the load goes and how often the crank turns in the animation
  let turns = 0;
  let lift = 0;
  if (out.ok) {
    turns = p.needRate ? 1 : Math.round(LIFT / (out.r * PER_TURN));
    lift = LIFT;
  } else if (out.why === 'slow') {
    turns = 1;
    lift = out.r * PER_TURN;
  }
  const svg = app.querySelector('svg.bench');
  const counter = app.querySelector('.benchwrap .turns');
    const after = () => benchAfter(res, out, turns, lift, pick, lvBefore);
  if (!svg) return after();
  if (out.why === 'heavy' || out.why === 'bump' || out.why === 'jam' || out.why === 'still') {
    svg.classList.add(out.why === 'still' ? 'freespin' : 'wobble');
    if (out.why === 'still') spinBench(svg, res, 1, 0, 1200, null, after);
    else setTimeout(after, 700);
    if (out.why === 'heavy') sfx.boing();
    return;
  }
  if (counter) counter.hidden = false;
  sfx.lift();
  spinBench(svg, res, turns, lift, Math.min(4200, 1600 + turns * 90), counter, after);
}

function spinBench(svg, res, turns, lift, T, counter, done) {
  cancelAnimationFrame(anim);
  const groups = [...svg.querySelectorAll('g.spin')].map((el) => {
    const i = +el.dataset.i;
    const a = S.bn.g.bench.axles[i];
    const r = res.rates[i];
    return { el, cx: a.x * U, cy: a.y * U, rate: r ? r.n / r.d : 0 };
  });
  const load = svg.querySelector('.bn-load > g');
  const rope = svg.querySelector('.bn-rope');
  const y2 = +rope.getAttribute('y2');
  const t0 = performance.now();
  let ticks = 0;
  const step = (now) => {
    const q = Math.min(1, (now - t0) / T);
    const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
    for (const g of groups) if (g.rate) g.el.setAttribute('transform', `rotate(${(360 * g.rate * turns * e) % 360} ${g.cx} ${g.cy})`);
    load.setAttribute('transform', `translate(0 ${(-lift * e).toFixed(1)})`);
    rope.setAttribute('y2', (y2 - (lift - (S.bn.view.lift || 0)) * e).toFixed(1));
    const k = Math.floor(e * Math.max(turns, 1) * 4);
    if (k > ticks) {
      ticks = k;
      sfx.tick();
    }
    if (counter) counter.textContent = `🔄 ${t('bench.turns', { n: Math.max(1, Math.round(turns * e)) })}`;
    if (q < 1) anim = requestAnimationFrame(step);
    else done();
  };
  anim = requestAnimationFrame(step);
}

function benchAfter(res, out, turns, lift, pick, lvBefore = 0) {
  const bn = S.bn;
  const p = bn.g.puzzle;
  const labels = {};
  if (!res.jam && !res.bumps.length) for (const [i, r] of Object.entries(res.rates)) if (bn.g.bench.axles[i].kind !== 'crank') labels[i] = rateText(r);
  bn.view = { lift, labels, turns, force: out.force, ok: out.ok, rate: out.r ? t('bench.rate', { r: fracText(res.drum) }) : '', bumps: res.bumps };
  const predText = pick ? (bn.predRight ? t('rix.predictRight') : t('rix.predictWrong')) : '';
  if (out.ok) {
    const id = p.id;
    if (!solved(id)) S.save.solved.push(id);
    const lv = helpLevel(bn.g);
    const shown = lv > 0;
    const n = Math.min([3, 2, 2, 1][lv], 1 + (lv === 0 ? 1 : 0) + (bn.g.runs <= 1 ? 1 : 0));
    S.save.stars[id] = Math.max(S.save.stars[id] || 0, n);
    const master = masteryNote(p, lv === 0);
    save(S.save);
    const text = p.needRate ? t('bench.okFast', { r: fracText(res.drum) }) : t('bench.ok', { force: Math.round(out.force), weight: p.weight, turns });
    S.sheet = { type: 'result', ok: true, text, extra: [predText, master].filter(Boolean).join(' '), explain: explainHTML(p), stars: n, starWhy: [[true, t('stars.s1')], [!shown, lv >= MAX_HELP ? t('bench.help.shownStar') : t('stars.s2help')], [bn.g.runs <= 1, t('stars.s3')]] };
    render();
    sfx.win();
    for (let i = 0; i < n; i++) setTimeout(() => sfx.star(i), 500 + i * 250);
    confetti();
    return;
  }
  if (out.why === 'still' || out.why === 'slow' || out.why === 'heavy') bn.view.path = pathToDrum(bn.g.bench, res);
  if (out.why === 'jam') bn.view.path = [res.jam.at, res.jam.from];
  const vars = { force: Math.round(out.force || 0), weight: p.weight, load: t(`bench.loads.${p.load}`), r: res.drum ? fracText(res.drum) : '0', need: p.needRate };
  if (out.why !== 'heavy') sfx.oops();
  const newHelp = helpLevel(bn.g) > lvBefore;
  if (newHelp || helpLevel(bn.g)) {
    S.rix = helpText(bn.g);
    S.rixMood = '';
  }
  S.sheet = { type: 'result', ok: false, mood: out.why === 'bump' || out.why === 'jam' ? 'dizzy' : 'sad', text: t(`bench.why.${out.why}`, vars), extra: `${predText} ${newHelp ? t('bench.help.more') : rand(t('cheer'))}`.trim() };
  render();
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
  const job = rd.stop.gives
    ? t('riddle.made', { part: t(`bench.parts.${rd.stop.gives}`), to: t(`bench.${rd.stop.to}.title`) })
    : rd.stop.opens
      ? t(`riddle.opened.${rd.stop.opens}`)
      : '';
  S.sheet = { type: 'result', ok: true, text: job || `${t('riddle.solved')} „${ruleText(rd)}“`, extra: job ? `${t('riddle.solved')} „${ruleText(rd)}“` : '', stars: n, starWhy: why };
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
// The machine on screen. For "which machine helps?" it is the option the child picked, set up well.
function shown(g) {
  const p = g.puzzle;
  if (p.kind !== 'choose') return { p, g };
  if (g.choice == null) return { p: p.options[p.show], g: { ...g, puzzle: p.options[p.show], choice: null }, empty: true };
  const q = p.options[g.choice];
  return { p: q, g: { ...g, puzzle: q, choice: q.pick } };
}

const stepKind = (p) => (p.cards ? 'pick' : p.calc ? 'calc' : 'apply');

function openStep(stop, k) {
  const p = stop.steps[k];
  S.sp = { g: startSimple(p), view: { scene: {} }, predRight: false, step: k, steps: stop.steps.length };
  S.screen = 'simple';
  S.sheet = null;
  S.rix = t(p.calc ? 'simple.pickNumber' : p.cards ? 'simple.pickCard' : p.kind === 'lever' ? 'simple.pickLever' : p.kind === 'ramp' ? 'simple.pickRamp' : 'simple.pickCrate');
  S.rixMood = '';
}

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
  if (stop.kind === 'simple') {
    // a station with several steps goes on where the child stopped last time
    const k = stop.steps.findIndex((p) => !solved(p.id));
    openStep(stop, k < 0 ? 0 : k);
    return;
  }
  if (stop.kind === 'bench') {
    S.bn = { g: startBench(stop.puzzle), tool: null, beltFrom: null, view: {}, hintUsed: false, predRight: false };
    S.screen = 'bench';
    S.rix = i === 0 ? t('bench.tapAxle') : '';
    S.rixMood = '';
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
    if (S.screen === 'simple' && S.sp?.practice) {
      leavePractice();
      S.rix = '';
      return;
    }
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
    if (S.screen === 'simple' && S.sp.practice) return openPracticeTask();
    if (S.screen === 'simple') return openStep(island().stops[S.stopI], S.sp.step);
    openStop(S.stopI);
  },
  spPick(el) {
    const sp = S.sp;
    sp.view = { scene: {} };
    spChoose(sp.g, Number.isNaN(+el.dataset.c) ? el.dataset.c : +el.dataset.c);
    sfx.place();
    S.rixMood = '';
    S.rix = simpleHelp(sp.g) >= MAX_HELP ? simpleHelpText(sp.g) : '';
  },
  spHint() {
    askSimpleHelp(S.sp.g);
    sfx.tap();
    S.rix = simpleHelpText(S.sp.g);
    S.rixMood = '';
  },
  openPractice() {
    if (!practiceMachines(S.save.solved).length) {
      S.rix = t('practice.locked');
      S.rixMood = '';
      return;
    }
    S.pr = { round: practiceRound(S.save, rng.next), i: 0, noHelp: 0 };
    openPracticeTask();
  },
  spSkip() {
    const p = S.sp.g.puzzle;
    if (!canSkip(S.sp)) return;
    if (!solved(p.id)) S.save.solved.push(p.id);
    S.save.stars[p.id] = Math.max(S.save.stars[p.id] || 0, 1);
    save(S.save);
    nextAfterSolve();
  },
  spStart() {
    const g = S.sp.g;
    if (g.choice == null) {
      S.rix = t(S.sp.g.puzzle.calc ? 'simple.pickNumber' : 'simple.needChoice');
      S.rixMood = '';
      return;
    }
    // no "what will happen?" here: the child chose the setup and expects it to work
    simpleRun(null);
    return 'async';
  },
  spPred(el) {
    S.sheet.pick = el.dataset.k;
  },
  spRun() {
    const pick = S.sheet?.pick;
    if (!pick) return;
    simpleRun(pick);
    return 'async';
  },
  bnTool(el) {
    const k = el.dataset.part;
    sfx.tap();
    S.bn.tool = S.bn.tool === k ? null : k;
    S.bn.beltFrom = null;
    S.rix = S.bn.tool === 'belt' ? t('ui.beltPick').replace('in einer Reihe oder Spalte', 'mit Riemenscheibe') : '';
  },
  bnAxle(el) {
    const bn = S.bn;
    const i = +el.dataset.i;
    bn.view = {};
    S.rixMood = '';
    if (bn.tool === 'belt') {
      if (bn.beltFrom === null) {
        if (!bn.g.bench.axles[i].pulley) return (S.rix = t('bench.beltNeed'));
        bn.beltFrom = i;
        S.rix = t('bench.beltFirst');
        return;
      }
      const r = addBenchBelt(bn.g, bn.beltFrom, i);
      bn.beltFrom = null;
      if (r.ok) {
        sfx.place();
        S.rix = helpLevel(bn.g) >= MAX_HELP ? helpText(bn.g) : '';
        if ((benchInv(bn.g).belt || 0) <= 0) bn.tool = null;
      } else S.rix = r.why === 'beltNeed' ? t('bench.beltNeed') : r.why === 'empty' ? t('rix.noMore') : '';
      return;
    }
    if (bn.tool) {
      const r = put(bn.g, i, bn.tool);
      if (r.ok) {
        sfx.place();
        S.rix = helpLevel(bn.g) >= MAX_HELP ? helpText(bn.g) : '';
        if ((benchInv(bn.g)[bn.tool] || 0) <= 0) bn.tool = null;
      } else S.rix = r.why === 'empty' ? t('rix.noMore') : t(`bench.${r.why}`);
      return;
    }
    const r = takeOff(bn.g, i);
    if (r.ok) {
      sfx.remove();
      if (helpLevel(bn.g) >= MAX_HELP) S.rix = helpText(bn.g);
    } else S.rix = t('bench.tapAxle');
  },
  bnUndo() {
    benchUndo(S.bn.g);
    S.bn.view = {};
    S.bn.beltFrom = null;
  },
  bnHint() {
    S.bn.hintUsed = true;
    askHelp(S.bn.g);
    S.rix = helpText(S.bn.g);
    S.rixMood = '';
  },
  bnStart() {
    // the child built the machine, so it is not asked to predict: it simply cranks
    benchRun(false);
    return 'async';
  },
  bnPick(el) {
    S.sheet.pick = el.dataset.k;
  },
  bnRun() {
    if (!S.sheet?.pick) return; // a prediction comes first
    benchRun(true);
    return 'async';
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
    if (S.screen === 'bench') return speak(t(`bench.${S.bn.g.puzzle.id}.goal`));
    if (S.screen === 'simple') return speak(ptx(S.sp.g.puzzle, 'goal'));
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
  runNow() {
    if (!S.sheet?.picks?.every((x) => x !== undefined)) return; // a prediction comes first
    startRun(true);
    return 'async';
  },
  closeSheet() {
    S.sheet = null;
  },
  afterSolve() {
    if (S.screen === 'simple' && S.sp.practice) {
      S.pr.i++;
      if (S.pr.i < S.pr.round.length) return openPracticeTask();
      const { noHelp, round } = S.pr;
      leavePractice();
      S.rix = t('practice.done', { n: noHelp, m: round.length });
      S.rixMood = 'happy';
      setTimeout(confetti, 50);
      return;
    }
    if (S.screen === 'simple' && S.sp.step < S.sp.steps - 1) return openStep(island().stops[S.stopI], S.sp.step + 1);
    if (S.screen === 'riddle' || S.screen === 'bench' || S.screen === 'simple') return nextAfterSolve();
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
    S.rix = nextIsl && !nextIsl.soon ? t('world.unlocked', { name: t(`islands.${nextIsl.id}`) }) : t('world.more');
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
