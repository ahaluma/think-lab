// The whole game screen: title, island map, a station's close-up, the research journal, the end.
// One state object, one render() that rewrites the page, and one click handler for data-act buttons.
import { makeRng } from '../core/random.js';
import { load, save } from '../core/storage.js';
import { WERKSTATT } from '../data/werkstatt.js';
import { createWorld, moveTarget, walk, markSolved, node, isSolved, atGoal, edgeId } from '../core/world.js';
import {
  PHASES, observe, runTest, canPlan, isIdentified, ownTests, startPlan, pickCard, checkPlan, backToTest,
  newPredict, answerPredict, skipToApply, tryApply, hint, summary,
} from '../core/inquiry.js';
import { outKey } from '../core/hypotheses.js';
import { RULES } from '../rules/index.js';
import { CONN, CW, CCW, dirName } from '../rules/gears.js';
import { itemName } from '../core/items.js';
import { itemSVG, gearRowSVG, robotSVG, machineSVG, dirGlyph } from './draw.js';

const S = {
  screen: 'title',
  data: load(),
  world: null,
  rng: makeRng(),
  station: null, // id of the open station
  sel: null, // chain lab: the item picked before choosing a machine
  last: null, // the last thing the machine did, to show on the stage
  say: null, // { text, mood }
  highlight: null, // input key the robot points at
  markTest: null, // index of a test in the journal strip to mark
  gearAnswer: null, // { rig: [], motor }
  predictShown: false,
  mapMsg: '',
};

const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------------------------------------------------------------- helpers
const st = () => S.world.stations[S.station];
const rule = () => RULES[st().ruleId];
const stationLabel = (id) => node(S.world, id)?.label || S.world.area.edges.find((e) => edgeId(e) === id)?.label || id;
const say = (text, mood = 'normal') => (S.say = { text, mood });

function outputHTML(ruleId, out, size = 48) {
  if (ruleId === 'gate') return out ? '<span class="verdict yes">durch ✓</span>' : '<span class="verdict no">zurück ✗</span>';
  return itemSVG(out, size);
}
function inputHTML(ruleId, input, size = 48) {
  if (ruleId === 'chain') return itemSVG(input.x, size);
  return itemSVG(input, size);
}
const chainModeLabel = { a: 'Maschine 1', b: 'Maschine 2', ab: 'beide' };

// ---------------------------------------------------------------- screens
function render() {
  if (S.screen === 'title') app.innerHTML = titleHTML();
  else if (S.screen === 'map') app.innerHTML = mapHTML();
  else if (S.screen === 'station') app.innerHTML = stationHTML();
  else if (S.screen === 'journal') app.innerHTML = journalHTML();
  else if (S.screen === 'end') app.innerHTML = endHTML();
}

function titleHTML() {
  const n = S.data.journal.length;
  return `<div class="screen title">
    <h1>Die Insel des Erfinders</h1>
    <div class="intro">${robotSVG('happy')}
      <p>Ich bin Rix, der Roboter des Erfinders. Er ist verschwunden, und seine Maschinen sperren alle Wege.
      Finde heraus, wie sie funktionieren, dann kommen wir zu seiner Werkstatt!</p></div>
    <button class="btn go big" data-act="newExpedition">Expedition starten</button>
    <button class="btn" data-act="openJournal" ${n ? '' : 'disabled'}>Forscherbuch (${n} ${n === 1 ? 'Regel' : 'Regeln'})</button>
    <p class="small">Alles bleibt auf diesem Gerät. Keine Konten, keine Werbung.</p>
  </div>`;
}

function mapHTML() {
  const w = S.world;
  const a = w.area;
  const edges = a.edges
    .map((e) => {
      const p = node(w, e.a);
      const q = node(w, e.b);
      const id = edgeId(e);
      const blocked = w.stations[id] && !isSolved(w, id);
      let extra = '';
      if (e.river) {
        const mx = (p.x + q.x) / 2;
        const my = (p.y + q.y) / 2;
        extra = `<path d="M${mx - 30} 50 C ${mx + 20} 160, ${mx - 40} 300, ${mx} 380" class="river"/><ellipse cx="${mx}" cy="392" rx="54" ry="24" class="lake"/>
          <g class="bridge ${blocked ? 'broken' : 'whole'}" data-act="tapEdge" data-id="${id}">
            <rect x="${mx - 46}" y="${my - 20}" width="92" height="40" rx="8"/>
            <text x="${mx}" y="${my + 8}" text-anchor="middle">${blocked ? '⚙️ ?' : '⚙️ ✓'}</text></g>`;
      }
      return `${extra}<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="way ${blocked ? 'blocked' : ''}"/>`;
    })
    .join('');
  const icon = (n) => (n.kind === 'start' ? '⚓' : n.kind === 'goal' ? '🏠' : n.rule === 'gate' ? '🐸' : n.rule === 'chain' ? '🔗' : '🎨');
  const nodes = a.nodes
    .map((n) => {
      const solved = isSolved(w, n.id);
      const here = w.at === n.id;
      return `<g class="place ${n.rule ? (solved ? 'solved' : 'locked') : ''} ${here ? 'here' : ''}" data-act="tapNode" data-id="${n.id}">
        <circle cx="${n.x}" cy="${n.y}" r="${n.kind === 'goal' ? 46 : 38}"/>
        <text x="${n.x}" y="${n.y + 12}" text-anchor="middle" class="ic">${icon(n)}</text>
        <text x="${n.x}" y="${n.y + (n.kind === 'goal' ? 72 : 62)}" text-anchor="middle" class="lbl">${esc(n.label)}</text>
        ${n.rule && !solved ? `<text x="${n.x + 28}" y="${n.y - 24}" class="lamp">●</text>` : ''}
      </g>`;
    })
    .join('');
  const me = node(w, w.at);
  return `<div class="screen map">
    <div class="topbar"><button class="ib" data-act="home" aria-label="Start">⌂</button>
      <div class="tb-mid"><b>${esc(a.name)}</b><small>Tippe auf einen Ort in deiner Nähe.</small></div>
      <button class="ib" data-act="openJournal" aria-label="Forscherbuch">📖</button></div>
    <svg class="island" viewBox="0 0 1000 600">
      <path class="land" d="M40 300 C 40 90, 300 40, 520 70 C 760 90, 980 130, 960 320 C 940 520, 760 580, 520 570 C 300 560, 40 520, 40 300 Z"/>
      ${edges}${nodes}
      <g class="me" style="transform:translate(${me.x}px,${me.y - 58}px)"><circle r="16"/><text y="6" text-anchor="middle">Du</text></g>
    </svg>
    ${S.mapMsg ? `<div class="bubble">${robotSVG()}<p>${esc(S.mapMsg)}</p></div>` : ''}
  </div>`;
}

function stepperHTML(phase) {
  const idx = phase === 'done' ? PHASES.length : PHASES.findIndex((p) => p.id === phase);
  return `<div class="stepper">${PHASES.map((p, i) => `<span class="step ${i < idx ? 'done' : i === idx ? 'cur' : ''}">${i < idx ? '✓ ' : ''}${p.label}</span>`).join('')}</div>`;
}

function stationHTML() {
  const s = st();
  const r = rule();
  // A prediction stays on screen until the child taps "Weiter", even when it finished the phase.
  const shownPhase = S.predictShown ? 'predict' : s.phase;
  const body = {
    observe: observeHTML,
    test: testHTML,
    plan: planHTML,
    predict: predictHTML,
    apply: applyHTML,
    done: doneHTML,
  }[shownPhase]();
  return `<div class="screen station">
    <div class="topbar"><button class="ib" data-act="toMap" aria-label="Zur Karte">←</button>
      <div class="tb-mid"><b>${esc(stationLabel(S.station))}</b><small>${esc(r.name)} · Stufe ${s.level}</small></div>
      <button class="ib" data-act="openJournal" aria-label="Forscherbuch">📖</button></div>
    ${stepperHTML(shownPhase)}
    <div class="bubble">${robotSVG(S.say?.mood)}<p>${esc(S.say?.text || '')}</p>
      ${s.phase !== 'done' && s.phase !== 'observe' ? '<button class="btn small" data-act="hint">Hilfe</button>' : ''}</div>
    ${body}
    ${s.phase !== 'observe' ? notesHTML() : ''}
  </div>`;
}

// What the machine just did, big in the middle.
function stageHTML(show) {
  const s = st();
  const id = s.ruleId;
  if (id === 'gears') {
    if (!show) return '<div class="stage empty">Starte ein Testgerät.</div>';
    return `<div class="stage">${gearRowSVG(show.input.rig, { dirs: show.output, spin: true })}</div>`;
  }
  const kind = id === 'gate' ? 'gate' : 'machine';
  if (id === 'chain') {
    const inp = show?.input;
    const mid = inp && inp.m !== 'b' ? RULES.property.apply(s.spec.a, inp.x) : null;
    const m1in = inp && inp.m !== 'b' ? itemSVG(inp.x) : '';
    const m2in = inp ? (inp.m === 'b' ? itemSVG(inp.x) : inp.m === 'ab' ? itemSVG(mid) : '') : '';
    const m1out = inp && inp.m === 'a' ? itemSVG(show.output) : '';
    const m2out = inp && inp.m !== 'a' ? itemSVG(show.output) : '';
    return `<div class="stage chain">
      <div class="slot">${m1in}</div><div class="mach">${machineSVG('machine')}<small>Maschine 1</small></div><div class="slot">${m1out || (inp?.m === 'ab' ? '→' : '')}</div>
      <div class="slot">${m2in}</div><div class="mach">${machineSVG('machine')}<small>Maschine 2</small></div><div class="slot">${m2out}</div></div>`;
  }
  return `<div class="stage">
    <div class="slot">${show ? inputHTML(id, show.input, 56) : '<small>rein</small>'}</div>
    <div class="mach ${show ? 'run' : ''}">${machineSVG(kind)}</div>
    <div class="slot out">${show ? outputHTML(id, show.output, 56) : '<small>raus</small>'}</div></div>`;
}

function observeHTML() {
  return `${stageHTML(null)}
    <div class="actions"><button class="btn go big" data-act="observe">Maschine anschauen</button></div>`;
}

function testHTML() {
  const s = st();
  const r = rule();
  const id = s.ruleId;
  let tray = '';
  if (id === 'gears') {
    tray = `<div class="rigs">${s.lab.rigs
      .map((rig, i) => `<div class="rig">${gearRowSVG(rig)}<div class="row">
        <button class="btn small ${S.highlight === outKey({ rig, dir: CW }) ? 'pulse' : ''}" data-act="testGear" data-i="${i}" data-dir="1">${dirGlyph(CW)} so drehen</button>
        <button class="btn small ${S.highlight === outKey({ rig, dir: CCW }) ? 'pulse' : ''}" data-act="testGear" data-i="${i}" data-dir="-1">${dirGlyph(CCW)} so drehen</button></div></div>`)
      .join('')}</div>`;
  } else if (id === 'chain') {
    tray = `<div class="tray">${s.lab.items
      .map((x, i) => `<button class="tile ${S.sel === i ? 'sel' : ''} ${S.highlight && JSON.parse(S.highlight).x && outKey(JSON.parse(S.highlight).x) === outKey(x) ? 'pulse' : ''}" data-act="selItem" data-i="${i}" aria-label="${itemName(x)}">${itemSVG(x, 44)}</button>`)
      .join('')}</div>
      <div class="row center">${['a', 'b', 'ab']
        .map((m) => `<button class="btn small" data-act="testChain" data-m="${m}" ${S.sel === null ? 'disabled' : ''}>${m === 'ab' ? 'Durch beide' : `In ${chainModeLabel[m]}`}</button>`)
        .join('')}</div>`;
  } else {
    tray = `<div class="tray">${s.lab.inputs
      .map((x, i) => `<button class="tile ${S.highlight === outKey(x) ? 'pulse' : ''}" data-act="testItem" data-i="${i}" aria-label="${itemName(x)} hineinlegen">${itemSVG(x, 44)}</button>`)
      .join('')}</div>`;
  }
  const plan = canPlan(s);
  return `${stageHTML(S.last)}${tray}
    <div class="actions">
      <button class="btn blue ${plan && isIdentified(r, s) ? 'pulse' : ''}" data-act="startPlan" ${plan ? '' : 'disabled'}>Bauplan schreiben</button>
      <button class="btn" data-act="skip">Ich kenne die Regel schon</button>
    </div>
    ${plan ? '' : `<p class="small center">Mach mindestens 2 eigene Versuche, dann kannst du den Bauplan schreiben. (${ownTests(s)}/2)</p>`}`;
}

function planHTML() {
  const s = st();
  const r = rule();
  const parts = r.parts(s.level);
  return `<div class="plan"><h3>Bauplan: Wie funktioniert die Maschine?</h3>
    ${parts
      .map((p) => `<div class="part"><b>${esc(p.label)}</b><div class="cards">${s.plan.cards[p.id]
        .map((c) => `<button class="card ${s.plan.picks[p.id] === c.key ? 'sel' : ''}" data-act="pick" data-part="${p.id}" data-key="${esc(c.key)}">${esc(c.text)}</button>`)
        .join('')}</div></div>`)
      .join('')}
    <div class="actions"><button class="btn" data-act="backToTest">Weiter testen</button>
      <button class="btn go" data-act="checkPlan" ${parts.every((p) => s.plan.picks[p.id]) ? '' : 'disabled'}>Bauplan prüfen</button></div></div>`;
}

function predictOptionHTML(o) {
  const s = st();
  if (s.ruleId === 'gears') return `<span class="glyph">${dirGlyph(o)}</span>`;
  return outputHTML(s.ruleId === 'chain' ? 'chain' : s.ruleId, o, 48);
}

function predictHTML() {
  const s = st();
  const t = s.predict.task;
  const claim = s.predict.claim;
  let shown;
  if (s.ruleId === 'gears') {
    const dirs = t.input.rig.map(() => null);
    shown = gearRowSVG(t.input.rig, { dirs: [t.input.dir, ...dirs.slice(0, -1).map(() => null), null].map((d, i) => (i === 0 ? t.input.dir : null)) });
  } else if (s.ruleId === 'chain') {
    shown = `<div class="stage"><div class="slot">${itemSVG(t.input.x, 56)}</div><div class="mach">${machineSVG('machine')}<small>Maschine 1</small></div><span class="arrow">→</span><div class="mach">${machineSVG('machine')}<small>Maschine 2</small></div><div class="slot out">?</div></div>`;
  } else {
    shown = `<div class="stage"><div class="slot">${itemSVG(t.input, 56)}</div><div class="mach">${machineSVG(s.ruleId === 'gate' ? 'gate' : 'machine')}</div><div class="slot out">?</div></div>`;
  }
  const question = s.ruleId === 'gears' ? 'Wie dreht sich das letzte Rad?' : s.ruleId === 'gate' ? 'Darf es durch?' : 'Was kommt heraus?';
  if (S.predictShown) {
    const real = rule().apply(s.spec, t.input);
    const after =
      s.ruleId === 'gears'
        ? gearRowSVG(t.input.rig, { dirs: real, spin: true })
        : `<div class="stage"><div class="slot">${inputHTML(s.ruleId, t.input, 56)}</div><div class="mach run">${machineSVG(s.ruleId === 'gate' ? 'gate' : 'machine')}</div><div class="slot out">${outputHTML(s.ruleId, real, 56)}</div></div>`;
    return `<h3 class="center">${question}</h3>${after}<div class="actions"><button class="btn go big" data-act="nextPredict">Weiter</button></div>`;
  }
  return `<h3 class="center">${question}</h3>${s.ruleId === 'gears' ? `<div class="stage">${shown}</div>` : shown}
    <div class="options">${t.options
      .map((o) => `<button class="tile big ${outKey(o) === claim ? 'claim' : ''}" data-act="predict" data-key="${esc(outKey(o))}">${predictOptionHTML(o)}${outKey(o) === claim ? '<span class="tag">Rix</span>' : ''}</button>`)
      .join('')}</div>`;
}

function applyHTML() {
  const s = st();
  const p = s.puzzle;
  if (s.ruleId === 'gears') return gearApplyHTML();
  const goal =
    s.ruleId === 'gate'
      ? '<p class="goal">Nur eines dieser Dinge darf durch das Tor. Schick genau das richtige zum Frosch!</p>'
      : `<p class="goal">Die Tür öffnet sich nur mit diesem Schlüssel: <span class="target">${itemSVG(p.target, 56)}</span><br>Was musst du ${s.ruleId === 'chain' ? 'vorne in die Kette' : 'in die Maschine'} legen?</p>`;
  return `${goal}${stageHTML(S.last)}
    <div class="tray">${p.candidates
      .map((x, i) => `<button class="tile" data-act="apply" data-i="${i}" aria-label="${itemName(x)}">${itemSVG(x, 52)}</button>`)
      .join('')}</div>`;
}

function gearApplyHTML() {
  const s = st();
  const p = s.puzzle;
  const a = S.gearAnswer;
  const marks = {};
  for (const [i, d] of Object.entries(p.targets)) marks[i] = `${+i === p.slots ? '🌉' : '🔒'} ${dirGlyph(d)}`;
  const used = {};
  for (const c of a.rig) if (c) used[c] = (used[c] || 0) + 1;
  const crate = Object.entries(p.parts)
    .map(([k, n]) => `<span class="part-count">${esc(CONN[k].short)}: ${n - (used[k] || 0)} übrig</span>`)
    .join('');
  const motor = p.chooseMotor
    ? `<div class="row center"><span>Motor:</span>
        <button class="btn small ${a.motor === CW ? 'on' : ''}" data-act="motor" data-dir="1">${dirGlyph(CW)}</button>
        <button class="btn small ${a.motor === CCW ? 'on' : ''}" data-act="motor" data-dir="-1">${dirGlyph(CCW)}</button></div>`
    : `<p class="small center">Der Motor dreht das gelbe Rad ${dirName(p.motor)} ${dirGlyph(p.motor)}.</p>`;
  const res = S.last;
  const dirs = res ? res.dirs : [p.chooseMotor ? a.motor : p.motor, ...a.rig.map(() => null)];
  const goalText =
    p.level <= 1
      ? 'Die Zugbrücke 🌉 senkt sich nur, wenn das letzte Rad richtig herum dreht. Wie muss der Motor drehen?'
      : 'Fülle die Lücken mit Teilen aus der Kiste (tippe auf eine Lücke). Das Rad mit 🌉 muss richtig drehen, das Rad mit 🔒 auch, sonst klemmt die Brücke.';
  return `<p class="goal">${goalText}</p>
    <div class="stage">${gearRowSVG(a.rig, { dirs, marks, wrong: res?.wrong || [], spin: !!res, onSlot: !p.chooseMotor })}</div>
    ${p.chooseMotor ? '' : `<div class="row center">${crate}</div>`}
    ${motor}
    <div class="actions"><button class="btn go big" data-act="runGears" ${a.rig.some((c) => !c) || (p.chooseMotor && !a.motor) ? 'disabled' : ''}>Start</button></div>`;
}

function doneHTML() {
  const s = st();
  return `<div class="done"><h3>Geschafft! Der Weg ist frei.</h3>
    <p>Diese Regel kommt ins Forscherbuch:</p><p class="rulecard">${esc(rule().describe(s.spec, s.level))}</p>
    <div class="actions"><button class="btn go big" data-act="toMap">Weiter zur Karte</button></div></div>`;
}

// The child's own tests at this station: the evidence to compare against.
function notesHTML() {
  const s = st();
  if (!s.tests.length) return '';
  const row = (t, i) => {
    let a;
    if (s.ruleId === 'gears') a = `<span class="mini">${t.output.map(dirGlyph).join(' ')}</span><small>${t.input.rig.map((c) => CONN[c].short[0]).join('·')}</small>`;
    else if (s.ruleId === 'chain') a = `${itemSVG(t.input.x, 26)}<small>${chainModeLabel[t.input.m]}</small>→${itemSVG(t.output, 26)}`;
    else a = `${itemSVG(t.input, 26)}→${outputHTML(s.ruleId, t.output, 26)}`;
    return `<li class="${S.markTest === i ? 'mark' : ''} ${t.demo ? 'demo' : ''}"><span class="num">${t.demo ? 'Demo' : i}</span>${a}</li>`;
  };
  return `<div class="notes"><b>Forscherheft</b><ol>${s.tests.map(row).join('')}</ol></div>`;
}

function journalHTML() {
  const j = S.data.journal;
  return `<div class="screen journal">
    <div class="topbar"><button class="ib" data-act="closeJournal" aria-label="Zurück">←</button>
      <div class="tb-mid"><b>Forscherbuch</b><small>${j.length} gefundene Regeln</small></div><span></span></div>
    ${j.length ? `<ul class="entries">${j
      .slice()
      .reverse()
      .map((e) => `<li><b>${esc(e.name)}</b> <small>Stufe ${e.level}</small><p>${esc(e.text)}</p></li>`)
      .join('')}</ul>` : '<p class="center">Noch leer. Löse eine Maschine, dann steht ihre Regel hier.</p>'}
  </div>`;
}

function endHTML() {
  const recs = S.data.records.slice(-Object.keys(S.world.stations).length);
  const solved = S.world.solved.length;
  const tests = recs.reduce((n, r) => n + r.ownTests, 0);
  const pr = recs.reduce((n, r) => n + r.predictRight, 0);
  const pw = recs.reduce((n, r) => n + r.predictWrong, 0);
  return `<div class="screen title">
    <h1>Die Werkstatt des Erfinders!</h1>
    <div class="intro">${robotSVG('happy')}<p>Wir sind da! Der Erfinder ist nicht hier, aber auf seinem Tisch liegt eine Karte zum nächsten Gebiet.</p></div>
    <p>Gelöste Maschinen: <b>${solved}</b> · eigene Versuche: <b>${tests}</b> · Vorhersagen richtig: <b>${pr}</b> von <b>${pr + pw}</b></p>
    <button class="btn go big" data-act="newExpedition">Neue Expedition</button>
    <button class="btn" data-act="openJournal">Forscherbuch</button>
  </div>`;
}

// ---------------------------------------------------------------- actions
function openStation(id) {
  S.station = id;
  S.screen = 'station';
  S.last = null;
  S.sel = null;
  S.highlight = null;
  S.markTest = null;
  S.predictShown = false;
  const s = st();
  if (s.phase === 'observe') say('Schau zuerst zu, was die Maschine von selbst macht.');
  else if (s.phase === 'apply') enterApply();
  else say('Weiter geht’s!');
}

function enterApply() {
  const s = st();
  S.last = null;
  if (s.ruleId === 'gears') S.gearAnswer = { rig: Array(s.puzzle.slots).fill(s.puzzle.chooseMotor ? 'mesh' : null), motor: null };
  say(s.skipped ? 'Mutig! Dann zeig mal, dass du die Regel kennst.' : 'Jetzt kommt das Rätsel. Denk zuerst nach, dann probier.');
}

function afterTest(res) {
  const s = st();
  const r = rule();
  S.last = res.test;
  S.highlight = null;
  S.markTest = null;
  if (res.repeated) say('Das hast du schon getestet. Ein neuer Versuch verrät mehr.', 'unsure');
  else if (res.ruledOut === 0) say('Hm, das wusstest du eigentlich schon. Probier etwas ganz anderes!', 'unsure');
  else if (canPlan(s) && isIdentified(r, s)) say('Deine Versuche verraten schon eine Menge. Traust du dich an den Bauplan?', 'happy');
  else say('Neue Erkenntnis! Schau, was sich verändert hat.', 'happy');
}

function finishStation() {
  const s = st();
  const r = rule();
  markSolved(S.world, S.station);
  S.data.journal.push({ name: stationLabel(S.station), rule: s.ruleId, level: s.level, text: r.describe(s.spec, s.level), at: new Date().toISOString() });
  S.data.records.push({ station: S.station, ...summary(s) });
  save(S.data);
  say(s.apply.attempts === 1 ? 'Gleich beim ersten Versuch! Du hast vorher nachgedacht.' : 'Geschafft! Dranbleiben hat sich gelohnt.', 'happy');
}

const actions = {
  newExpedition() {
    S.rng = makeRng();
    S.world = createWorld(WERKSTATT, S.rng);
    S.data.expeditions++;
    save(S.data);
    S.mapMsg = 'Tippe auf die Farbmaschine. Sie sperrt den ersten Weg.';
    S.screen = 'map';
  },
  home() {
    S.screen = 'title';
  },
  openJournal() {
    S.back = S.screen;
    S.screen = 'journal';
  },
  closeJournal() {
    S.screen = S.back || 'title';
  },
  toMap() {
    S.screen = atGoal(S.world) ? 'end' : 'map';
    S.mapMsg = '';
  },
  tapNode(el) {
    const id = el.dataset.id;
    const t = moveTarget(S.world, id);
    if (t.station) return openStation(t.station);
    if (t.walk) {
      walk(S.world, t.walk);
      S.mapMsg = '';
      if (atGoal(S.world)) return (S.screen = 'end');
      const here = S.world.stations[t.walk];
      if (here && !isSolved(S.world, t.walk)) return openStation(t.walk);
      return;
    }
    S.mapMsg = t.reason === 'locked' ? 'Die Maschine hier sperrt den Weg. Löse sie zuerst, oder geh zurück.' : 'Dahin führt von hier kein Weg. Geh Schritt für Schritt.';
  },
  tapEdge(el) {
    const id = el.dataset.id;
    const e = S.world.area.edges.find((x) => edgeId(x) === id);
    if (!isSolved(S.world, id) && (S.world.at === e.a || S.world.at === e.b)) return openStation(id);
    S.mapMsg = isSolved(S.world, id) ? 'Die Brücke hält. Tippe auf den Ort dahinter.' : 'Geh erst zu einem Ufer der Brücke.';
  },
  observe() {
    const t = observe(rule(), st());
    S.last = t;
    say(st().ruleId === 'gears' ? 'So dreht sich das Testgerät. Jetzt teste du: Starte die Geräte in beide Richtungen.' : 'Das hat die Maschine gemacht. Jetzt bist du dran: Teste selbst!');
  },
  testItem(el) {
    afterTest(runTest(rule(), st(), st().lab.inputs[+el.dataset.i]));
  },
  selItem(el) {
    S.sel = +el.dataset.i;
  },
  testChain(el) {
    if (S.sel === null) return;
    afterTest(runTest(rule(), st(), { m: el.dataset.m, x: st().lab.items[S.sel] }));
  },
  testGear(el) {
    const rig = st().lab.rigs[+el.dataset.i];
    afterTest(runTest(rule(), st(), { rig, dir: +el.dataset.dir }));
  },
  hint() {
    const h = hint(rule(), st());
    S.highlight = h.highlight ? outKey(h.highlight) : null;
    if (h.highlight && st().ruleId === 'chain') S.sel = st().lab.items.findIndex((x) => outKey(x) === outKey(h.highlight.x));
    say(h.middle ? `${h.text} Tipp: Aus Maschine 1 muss das hier kommen.` : h.text);
    if (h.middle) S.last = { input: { m: 'a', x: h.middle }, output: h.middle, hintMiddle: true };
  },
  startPlan() {
    startPlan(rule(), st(), S.rng);
    S.markTest = null;
    say('Welche Karte beschreibt die Maschine? Vergleiche jede Karte mit deinem Forscherheft.');
  },
  pick(el) {
    pickCard(st(), el.dataset.part, el.dataset.key);
  },
  backToTest() {
    backToTest(st());
    say('Gute Idee: lieber noch einmal genauer hinschauen.');
  },
  checkPlan() {
    const res = checkPlan(rule(), st());
    if (res.ok) {
      newPredict(rule(), st(), S.rng);
      S.predictShown = false;
      S.markTest = null;
      return say('Der Bauplan stimmt! Jetzt der Härtetest: Sag voraus, was passiert.', 'happy');
    }
    const w = res.wrong[0];
    if (w.counter) {
      S.markTest = st().tests.indexOf(w.counter);
      say('Eine Karte passt nicht zu deinem markierten Versuch im Forscherheft. Schau genau hin!', 'unsure');
    } else {
      S.markTest = null;
      say('Deine Versuche passen leider auch zu einer falschen Karte. Du brauchst noch einen Beweis: Geh zurück und teste weiter.', 'unsure');
      S.highlight = outKey(w.suggest);
    }
  },
  predict(el) {
    const res = answerPredict(rule(), st(), el.dataset.key);
    S.predictShown = true;
    S.lastPredict = res;
    if (res.ok && res.robotRight) say('Wir hatten beide recht!', 'happy');
    else if (res.ok) say('Du hattest recht und ich lag falsch. Gut, dass du nicht einfach auf mich gehört hast!', 'happy');
    else if (res.agreedWithRobot) say('Wir lagen beide falsch. Ich hätte dich nicht beeinflussen sollen. Schau, was wirklich passiert ist.', 'unsure');
    else say('Nicht ganz. Schau, was wirklich passiert ist, und vergleiche mit deinem Bauplan.', 'unsure');
  },
  nextPredict() {
    S.predictShown = false;
    if (st().phase === 'apply') return enterApply();
    newPredict(rule(), st(), S.rng);
    say('Noch eine Vorhersage. Diesmal ohne zu raten!');
  },
  skip() {
    skipToApply(st());
    enterApply();
  },
  apply(el) {
    const x = st().puzzle.candidates[+el.dataset.i];
    const res = tryApply(rule(), st(), x);
    const id = st().ruleId;
    S.last = { input: id === 'chain' ? { m: 'ab', x } : x, output: res.output };
    if (res.ok) return finishStation();
    if (id === 'gate') say('Der Frosch schickt es zurück. Prüf die anderen mit seiner Regel.', 'unsure');
    else say('Das passt nicht ins Schloss. Schau, was herauskam, und denk rückwärts.', 'unsure');
  },
  slot(el) {
    const p = st().puzzle;
    const i = +el.dataset.i;
    const kinds = Object.keys(p.parts);
    const order = [null, ...kinds];
    const cur = S.gearAnswer.rig[i];
    S.gearAnswer.rig[i] = order[(order.indexOf(cur) + 1) % order.length];
    S.last = null;
  },
  motor(el) {
    S.gearAnswer.motor = +el.dataset.dir;
    S.last = null;
  },
  runGears() {
    const res = tryApply(rule(), st(), S.gearAnswer);
    if (res.tooMany) return say('So viele Teile davon sind nicht in der Kiste. Schau, was noch übrig ist.', 'unsure');
    S.last = res;
    if (res.ok) return finishStation();
    say('Rot markiert: Dieses Rad dreht falsch herum. Verfolge die Drehung Rad für Rad.', 'unsure');
  },
};

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (!fn) return;
  fn(el);
  render();
});

render();

// A hook for tests and debugging in the browser console.
window.__thinklab = { S, render, actions };
