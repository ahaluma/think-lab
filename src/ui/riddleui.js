// A secret machine (from the Think Lab) as a Yantra stop: observe, test, blueprint, predict, puzzle.
// The screen is built from S.rd; the actions change S.rd and return what the app should do next.
import { t } from '../i18n/index.js';
import { RULES } from '../riddle/index.js';
import { outKey } from '../riddle/hypotheses.js';
import { itemName } from '../riddle/items.js';
import {
  PHASES, createInquiry, observe, runTest, canPlan, isIdentified, ownTests, startPlan, pickCard, checkPlan, backToTest,
  newPredict, answerPredict, skipToApply, tryApply, hint,
} from '../riddle/inquiry.js';
import { itemSVG, machineSVG } from './itemsvg.js';
import { sfx } from './sound.js';

const partBadge = (k) => ({ gs: '⚙️ S', gm: '⚙️ M', gl: '⚙️ L', ps: '🛞 S', pl: '🛞 L' })[k] || '⚙️';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function startRiddle(stop, rng) {
  const rule = RULES[stop.rule];
  return {
    stop,
    rule,
    st: createInquiry(rule, stop.level, rng),
    last: null,
    sel: null,
    highlight: null,
    markTest: null,
    predictShown: false,
    say: { text: t('riddle.watchHello'), mood: '' },
  };
}

const say = (rd, text, mood = '') => (rd.say = { text, mood });

function outHTML(rd, out, size = 48) {
  if (rd.rule.id === 'gate') return out ? `<span class="verdict yes">${t('riddle.through')}</span>` : `<span class="verdict no">${t('riddle.back')}</span>`;
  return itemSVG(out, size);
}
const inHTML = (rd, input, size = 48) => itemSVG(rd.rule.id === 'chain' ? input.x : input, size);
const kind = (rd) => (rd.rule.id === 'gate' ? 'gate' : 'machine');

function stepper(phase) {
  const idx = phase === 'done' ? PHASES.length : PHASES.findIndex((p) => p.id === phase);
  return `<div class="stepper">${t('riddle.phases')
    .map((p, i) => `<span class="step ${i < idx ? 'done' : i === idx ? 'cur' : ''}">${i < idx ? '✓ ' : ''}${p}</span>`)
    .join('')}</div>`;
}

function stageHTML(rd, show) {
  const s = rd.st;
  if (rd.rule.id === 'chain') {
    const inp = show?.input;
    const mid = inp && inp.m !== 'b' ? RULES.property.apply(s.spec.a, inp.x) : null;
    const m1in = inp && inp.m !== 'b' ? itemSVG(inp.x, 40) : '';
    const m2in = inp ? (inp.m === 'b' ? itemSVG(inp.x, 40) : inp.m === 'ab' ? itemSVG(mid, 40) : '') : '';
    const m1out = inp && inp.m === 'a' ? itemSVG(show.output, 40) : '';
    const m2out = inp && inp.m !== 'a' ? itemSVG(show.output, 40) : '';
    return `<div class="rstage chain ${show ? 'go' : ''}">
      <div class="slot">${m1in}</div><div class="mach">${machineSVG('machine', '', !!show)}<small>${t('riddle.machine1')}</small></div><div class="slot">${m1out || (inp?.m === 'ab' ? '→' : '')}</div>
      <div class="slot">${m2in}</div><div class="mach">${machineSVG('machine', '', !!show)}<small>${t('riddle.machine2')}</small></div><div class="slot out">${m2out}</div></div>`;
  }
  return `<div class="rstage ${show ? 'go' : ''}">
    <div class="slot">${show ? inHTML(rd, show.input, 52) : `<small>${t('riddle.in')}</small>`}</div>
    <div class="mach">${machineSVG(kind(rd), '', !!show)}</div>
    <div class="slot out">${show ? outHTML(rd, show.output, 52) : `<small>${t('riddle.out')}</small>`}</div></div>`;
}

function notesHTML(rd) {
  const s = rd.st;
  if (!s.tests.length) return '';
  const label = { a: t('riddle.machine1'), b: t('riddle.machine2'), ab: t('riddle.both') };
  const row = (x, i) => {
    const a = rd.rule.id === 'chain'
      ? `${itemSVG(x.input.x, 24)}<small>${label[x.input.m]}</small>→${itemSVG(x.output, 24)}`
      : `${itemSVG(x.input, 24)}→${outHTML(rd, x.output, 24)}`;
    return `<li class="${rd.markTest === i ? 'mark' : ''}"><span class="num">${x.demo ? t('riddle.demo') : i}</span>${a}</li>`;
  };
  return `<div class="notes"><b>${t('riddle.notes')}</b><ol>${s.tests.map(row).join('')}</ol></div>`;
}

function testHTML(rd) {
  const s = rd.st;
  let tray;
  if (rd.rule.id === 'chain') {
    const hl = rd.highlight ? JSON.parse(rd.highlight) : null;
    tray = `<div class="tray">${s.lab.items
      .map((x, i) => `<button class="tile ${rd.sel === i ? 'sel' : ''} ${hl && outKey(hl.x) === outKey(x) ? 'pulse' : ''}" data-act="rdSel" data-i="${i}" aria-label="${itemName(x)}">${itemSVG(x, 40)}</button>`)
      .join('')}</div>
      <div class="row3">${['a', 'b', 'ab']
        .map((m) => `<button class="btn small" data-act="rdTestChain" data-m="${m}" ${rd.sel === null ? 'disabled' : ''}>${m === 'ab' ? t('riddle.both') : t('riddle.into', { m: t(`riddle.machine${m === 'a' ? 1 : 2}`) })}</button>`)
        .join('')}</div>`;
  } else {
    tray = `<div class="tray">${s.lab.inputs
      .map((x, i) => `<button class="tile ${rd.highlight === outKey(x) ? 'pulse' : ''}" data-act="rdTest" data-i="${i}" aria-label="${itemName(x)}">${itemSVG(x, 40)}</button>`)
      .join('')}</div>`;
  }
  const plan = canPlan(s);
  return `${stageHTML(rd, rd.last)}${tray}
    <div class="row2"><button class="btn blue ${plan && isIdentified(rd.rule, s) ? 'pulse' : ''}" data-act="rdPlan" ${plan ? '' : 'disabled'}>📐 ${t('riddle.plan')}</button>
      <button class="btn" data-act="rdSkip">${t('riddle.skip')}</button></div>
    ${plan ? '' : `<p class="fine center">${t('riddle.needTests', { n: ownTests(s) })}</p>`}`;
}

function planHTML(rd) {
  const s = rd.st;
  const parts = rd.rule.parts(s.level);
  return `<div class="plan"><h3>${t('riddle.planTitle')}</h3>
    ${parts
      .map((p) => `<div class="ppart">${parts.length > 1 ? `<b>${esc(p.label)}</b>` : ''}<div class="cards">${s.plan.cards[p.id]
        .map((c) => `<button class="pcard ${s.plan.picks[p.id] === c.key ? 'sel' : ''}" data-act="rdPick" data-part="${p.id}" data-key="${esc(c.key)}">${esc(c.text)}</button>`)
        .join('')}</div></div>`)
      .join('')}
    <div class="row2"><button class="btn" data-act="rdBack">${t('riddle.backToTest')}</button>
      <button class="btn go" data-act="rdCheck" ${parts.every((p) => s.plan.picks[p.id]) ? '' : 'disabled'}>${t('riddle.checkPlan')}</button></div></div>`;
}

function predictHTML(rd) {
  const s = rd.st;
  const task = s.predict.task;
  const q = rd.rule.id === 'gate' ? t('riddle.qGate') : t('riddle.qOut');
  if (rd.predictShown) {
    const real = rd.rule.apply(s.spec, task.input);
    return `<h3 class="center">${q}</h3>${stageHTML(rd, { input: task.input, output: real })}
      <button class="btn go big" data-act="rdNextPredict">${t('ui.next')}</button>`;
  }
  const input = rd.rule.id === 'chain' ? task.input.x : task.input;
  return `<h3 class="center">${q}</h3>
    <div class="rstage"><div class="slot">${itemSVG(input, 52)}</div><div class="mach">${machineSVG(kind(rd))}${rd.rule.id === 'chain' ? `<small>1 → 2</small>` : ''}</div><div class="slot out big">?</div></div>
    <div class="popts">${task.options
      .map((o) => `<button class="tile big ${outKey(o) === s.predict.claim ? 'claim' : ''}" data-act="rdPredict" data-key="${esc(outKey(o))}">${outHTML(rd, o, 52)}${outKey(o) === s.predict.claim ? '<span class="tag">Rix</span>' : ''}</button>`)
      .join('')}</div>`;
}

function applyHTML(rd) {
  const s = rd.st;
  const p = s.puzzle;
  const goal = rd.rule.id === 'gate'
    ? `<p class="rgoal">${t('riddle.applyGate')}</p>`
    : rd.stop.gives
      ? `<p class="rgoal"><span class="keyitem">${itemSVG(p.target, 56)}<small>= ${partBadge(rd.stop.gives)}</small></span>${t('riddle.applyMake', { part: t(`bench.parts.${rd.stop.gives}`) })}</p>`
      : `<p class="rgoal"><span class="keyitem">${itemSVG(p.target, 56)}</span>${t('riddle.applyKey', { where: t(rd.rule.id === 'chain' ? 'riddle.whereChain' : 'riddle.whereOne') })}</p>`;
  return `${goal}${stageHTML(rd, rd.last)}
    <div class="tray">${p.candidates
      .map((x, i) => `<button class="tile" data-act="rdApply" data-i="${i}" aria-label="${itemName(x)}">${itemSVG(x, 48)}</button>`)
      .join('')}</div>`;
}

/** The middle of the stop screen (below the header and goal). rixHTML comes from the app. */
export function riddleBody(rd, rixHTML) {
  const s = rd.st;
  const shown = rd.predictShown ? 'predict' : s.phase;
  const body = {
    observe: () => `${stageHTML(rd, null)}<button class="btn go big" data-act="rdObserve">👀 ${t('riddle.watch')}</button>`,
    test: () => testHTML(rd),
    plan: () => planHTML(rd),
    predict: () => predictHTML(rd),
    apply: () => applyHTML(rd),
    done: () => `${stageHTML(rd, rd.last)}`,
  }[shown]();
  const help = s.phase !== 'done' && s.phase !== 'observe' ? `<button class="ib small" data-act="rdHint" aria-label="${t('riddle.hint')}">?</button>` : '';
  return `${stepper(shown)}
    <div class="rixrow">${rixHTML(rd.say.text, rd.say.mood)}${help}</div>
    ${body}
    ${s.phase !== 'observe' ? notesHTML(rd) : ''}`;
}

function afterTest(rd, res) {
  const s = rd.st;
  rd.last = res.test;
  rd.highlight = null;
  rd.markTest = null;
  sfx.place();
  if (res.repeated) say(rd, t('riddle.repeated'), 'sad');
  else if (res.ruledOut === 0) say(rd, t('riddle.nothingNew'), 'big');
  else if (canPlan(s) && isIdentified(rd.rule, s)) say(rd, t('riddle.ready'), 'happy');
  else say(rd, t('riddle.learned'), 'happy');
}

/** Stars for a solved secret machine: solved, blueprint without mistakes, puzzle on the first try. */
export function riddleStars(rd) {
  const s = rd.st;
  const plan = !s.skipped && s.plan.wrong === 0;
  const first = s.apply.attempts === 1;
  return { n: 1 + (plan ? 1 : 0) + (first ? 1 : 0), why: [[true, t('stars.s1')], [plan, t('stars.s2plan')], [first, t('stars.s3apply')]] };
}

/** Actions get (rd, el, rng). They return 'solved' when the puzzle is done. */
export const riddleActions = {
  rdObserve(rd) {
    rd.last = observe(rd.rule, rd.st);
    sfx.place();
    say(rd, rd.rule.id === 'chain' ? t('riddle.watchedChain') : t('riddle.watched'));
  },
  rdTest(rd, el) {
    afterTest(rd, runTest(rd.rule, rd.st, rd.st.lab.inputs[+el.dataset.i]));
  },
  rdSel(rd, el) {
    sfx.tap();
    rd.sel = +el.dataset.i;
  },
  rdTestChain(rd, el) {
    if (rd.sel === null) return;
    afterTest(rd, runTest(rd.rule, rd.st, { m: el.dataset.m, x: rd.st.lab.items[rd.sel] }));
  },
  rdHint(rd) {
    const h = hint(rd.rule, rd.st);
    rd.hints = (rd.hints || 0) + 1;
    rd.highlight = h.highlight ? outKey(h.highlight) : null;
    if (h.highlight && rd.rule.id === 'chain') rd.sel = rd.st.lab.items.findIndex((x) => outKey(x) === outKey(h.highlight.x));
    say(rd, h.middle ? `${h.text} ${t('riddle.middle')}` : h.text);
    if (h.middle) rd.last = { input: { m: 'a', x: h.middle }, output: h.middle };
  },
  rdPlan(rd, el, rng) {
    startPlan(rd.rule, rd.st, rng);
    rd.markTest = null;
    say(rd, t('riddle.planHello'));
  },
  rdPick(rd, el) {
    sfx.tap();
    pickCard(rd.st, el.dataset.part, el.dataset.key);
  },
  rdBack(rd) {
    backToTest(rd.st);
    say(rd, t('riddle.backHello'));
  },
  rdCheck(rd, el, rng) {
    const res = checkPlan(rd.rule, rd.st);
    if (res.ok) {
      newPredict(rd.rule, rd.st, rng);
      rd.predictShown = false;
      rd.markTest = null;
      sfx.win();
      return say(rd, t('riddle.planOk'), 'happy');
    }
    sfx.oops();
    const w = res.wrong[0];
    if (w.counter) {
      rd.markTest = rd.st.tests.indexOf(w.counter);
      say(rd, t('riddle.planCounter'), 'sad');
    } else {
      rd.markTest = null;
      backToTest(rd.st);
      rd.highlight = outKey(w.suggest);
      say(rd, t('riddle.planUnsure'), 'sad');
    }
  },
  rdPredict(rd, el) {
    const res = answerPredict(rd.rule, rd.st, el.dataset.key);
    rd.predictShown = true;
    if (res.ok) sfx.ding();
    else sfx.oops();
    if (res.ok && res.robotRight) say(rd, t('riddle.bothRight'), 'happy');
    else if (res.ok) say(rd, t('riddle.youRight'), 'happy');
    else if (res.agreedWithRobot) say(rd, t('riddle.bothWrong'), 'sad');
    else say(rd, t('riddle.wrong'), 'sad');
  },
  rdNextPredict(rd, el, rng) {
    rd.predictShown = false;
    if (rd.st.phase === 'apply') return enterApply(rd);
    newPredict(rd.rule, rd.st, rng);
    say(rd, t('riddle.morePredict'));
  },
  rdSkip(rd) {
    skipToApply(rd.st);
    enterApply(rd);
  },
  rdApply(rd, el) {
    const x = rd.st.puzzle.candidates[+el.dataset.i];
    const res = tryApply(rd.rule, rd.st, x);
    rd.last = { input: rd.rule.id === 'chain' ? { m: 'ab', x } : x, output: res.output };
    if (res.ok) return 'solved';
    sfx.oops();
    say(rd, rd.rule.id === 'gate' ? t('riddle.applyWrongGate') : t('riddle.applyWrong'), 'sad');
  },
};

function enterApply(rd) {
  rd.last = null;
  say(rd, rd.st.skipped ? t('riddle.applySkipped') : t('riddle.applyHello'));
}

export const ruleText = (rd) => rd.rule.describe(rd.st.spec, rd.st.level);
