import { describe, it, expect } from 'vitest';
import { STRAND } from '../src/data/strand.js';
import { tryIt, leverForce, rampForce, rampRun, barrowForce, wedgeForce, slipForce, solutions, outcomeKey } from '../src/sim/simple.js';
import { startSimple, choose, attempt, simpleHelp, simpleMarks, simpleStars, askSimpleHelp } from '../src/game/simplegame.js';

const byId = (id) => STRAND.find((p) => p.id === id);
const [lever, ramp] = [byId('s1'), byId('s2')];

describe('picture cards (easiest lever)', () => {
  const e1 = byId('e1');
  it('has three clearly different cards: only the one near the stone block works', () => {
    expect(e1.cards).toBe(true);
    expect(e1.choices).toHaveLength(3);
    expect(solutions(e1)).toEqual([2]);
  });
});

describe('lever with real numbers (step 3)', () => {
  const c1 = byId('c1');
  it('2 pieces is exactly your strength; 1 lifts too little; 3 or more is too heavy', () => {
    expect(tryIt(c1, 2)).toMatchObject({ ok: true, force: 15 });
    expect(tryIt(c1, 1).why).toBe('low');
    expect(tryIt(c1, 3).why).toBe('heavy');
    expect(solutions(c1)).toEqual([2]);
  });
});

describe('ramp with real numbers and the final task', () => {
  it('ramp: 4 m is exactly 15 kg; 3 m too heavy; 5 m does not fit', () => {
    const c2 = byId('c2');
    expect(tryIt(c2, 4)).toMatchObject({ ok: true, force: 15 });
    expect(tryIt(c2, 3).why).toBe('heavy');
    expect(tryIt(c2, 5).why).toBe('nofit');
    expect(solutions(c2)).toEqual([4]);
  });
  it('final: only the ramp brings the barrel up; the lever lifts it a little', () => {
    const f1 = byId('f1');
    expect(tryIt(f1, 'lever').why).toBe('low');
    expect(tryIt(f1, 'ramp').ok).toBe(true);
    expect(solutions(f1)).toEqual(['ramp']);
  });
});

describe('Brunnen-Dorf: wheel and pulley with numbers, final task', () => {
  it('wheel: 40 cm is exactly 10 kg; 30 cm too heavy; 50 cm hits the wall', () => {
    const c3 = byId('c3');
    expect(tryIt(c3, 40)).toMatchObject({ ok: true, force: 10 });
    expect(tryIt(c3, 30).why).toBe('heavy');
    expect(tryIt(c3, 50).why).toBe('nofit');
    expect(solutions(c3)).toEqual([40]);
  });
  it('pulley: 2 strands is 30 kg and 6 m of rope; 4 strands needs 12 m', () => {
    const c4 = byId('c4');
    expect(tryIt(c4, 2)).toMatchObject({ ok: true, force: 30 });
    expect(tryIt(c4, 1).why).toBe('heavy');
    expect(tryIt(c4, 4).why).toBe('short');
    expect(solutions(c4)).toEqual([2]);
  });
  it('final: in the narrow shed only the pulley works', () => {
    const f2 = byId('f2');
    expect(tryIt(f2, 'wheel').why).toBe('nofit');
    expect(solutions(f2)).toEqual(['pulley']);
  });
});

describe('Zahnrad-Bucht: strength and speed', () => {
  it('speed pictures: only big drives small gets the basket up 3× as fast', () => {
    const e6 = byId('e6');
    expect(tryIt(e6, 'down').ok).toBe(true);
    expect(tryIt(e6, 'same').why).toBe('slow');
    expect(solutions(e6)).toEqual(['down']);
  });
  it('strength with numbers: 8 teeth small needs 24 teeth big; 16 too heavy, 32 slower than needed', () => {
    const c5 = byId('c5');
    expect(tryIt(c5, 24)).toMatchObject({ ok: true, force: 20 });
    expect(tryIt(c5, 16).why).toBe('heavy');
    expect(tryIt(c5, 32).why).toBe('slow');
    expect(solutions(c5)).toEqual([24]);
  });
  it('speed with numbers: 24 teeth at the crank, 8 at the drum turns it exactly 3×', () => {
    const c6 = byId('c6');
    expect(tryIt(c6, 8).ok).toBe(true);
    expect(tryIt(c6, 12).why).toBe('slow');
    expect(tryIt(c6, 6).why).toBe('fast');
    expect(solutions(c6)).toEqual([8]);
  });
  it('final: the light lifebuoy needs speed', () => {
    expect(solutions(byId('f3'))).toEqual(['tempo']);
  });
});

describe('lever', () => {
  it('force = load × load arm / your arm', () => {
    expect(leverForce(lever, 2)).toBe(15); // 0.5 m : 2 m
    expect(leverForce(lever, 1)).toBeCloseTo(6.67, 1);
    expect(leverForce(lever, 5)).toBe(60);
  });
  it('only a wooden block close to the stone works', () => {
    expect(solutions(lever)).toEqual([1, 2]);
    expect(tryIt(lever, 3).why).toBe('heavy');
    expect(outcomeKey(tryIt(lever, 1))).toBe('moves');
  });
});

describe('ramp', () => {
  it('force = load × height / length', () => {
    expect(rampForce(ramp, 2)).toBe(30);
    expect(rampForce(ramp, 3)).toBe(20);
  });
  it('the 2 m board is too steep, the 5 m board does not fit, the 3 m board works', () => {
    expect(tryIt(ramp, 2).why).toBe('heavy');
    expect(rampRun(5, 1)).toBeGreaterThan(ramp.space);
    expect(tryIt(ramp, 5).why).toBe('nofit');
    expect(solutions(ramp)).toEqual([3]);
  });
  it('nothing chosen does nothing', () => {
    expect(tryIt(ramp, null).why).toBe('none');
  });
});

describe('every puzzle', () => {
  it('has exactly its stated solution', () => {
    for (const p of STRAND) expect(solutions(p)).toContain(p.solution);
    for (const p of STRAND.filter((x) => !x.concept)) expect(solutions(p)).toEqual([p.solution]);
  });
});

describe('help ladder', () => {
  it('climbs with failed tries and shows the answer at the end', () => {
    const g = startSimple(lever);
    choose(g, 5);
    attempt(g);
    attempt(g);
    expect(simpleHelp(g)).toBe(1);
    choose(g, 3);
    attempt(g);
    expect(simpleMarks(g).crossed).toEqual([5, 3]);
    expect(simpleMarks(g).ghost).toBe(null);
    attempt(g);
    expect(simpleMarks(g).ghost).toBe(1);
    choose(g, 1);
    expect(attempt(g).ok).toBe(true);
    expect(simpleStars(g)).toBe(1);
  });
  it('gives 3 stars for a right first try without help', () => {
    const g = startSimple(ramp);
    choose(g, 3);
    attempt(g);
    expect(simpleStars(g)).toBe(3);
  });
  it('"?" climbs one level', () => {
    const g = startSimple(ramp);
    askSimpleHelp(g);
    expect(simpleHelp(g)).toBe(1);
  });
});

describe('new machines', () => {
  const [wheel, pulley, same, diff] = ['s3', 's4', 's5', 's6'].map(byId);
  it('wheel: 20 cm too heavy, 30 cm works, 50 cm hits the wall', () => {
    expect(tryIt(wheel, 20).why).toBe('heavy');
    expect(tryIt(wheel, 30).force).toBe(10);
    expect(tryIt(wheel, 50).why).toBe('nofit');
  });
  it('pulley: 1 strand too heavy, 2 works, 4 needs too much rope', () => {
    expect(tryIt(pulley, 1).why).toBe('heavy');
    expect(tryIt(pulley, 2).force).toBe(20);
    expect(tryIt(pulley, 4).why).toBe('short');
  });
  it('equal gears: only an odd count turns the mill your way', () => {
    expect(tryIt(same, 2).why).toBe('wrongway');
    expect(tryIt(same, 3).ok).toBe(true);
    expect(tryIt(same, 4).why).toBe('wrongway');
  });
  it('different gears: only small drives big lifts the sack', () => {
    expect(tryIt(diff, 'up').force).toBe(12);
    expect(tryIt(diff, 'same').why).toBe('heavy');
    expect(tryIt(diff, 'down').force).toBe(108);
  });
});

describe('quarry: pulley block and belt', async () => {
  const { STRAND } = await import('../src/data/strand.js');
  const { tryIt: run } = await import('../src/sim/simple.js');
  const P = Object.fromEntries(STRAND.map((p) => [p.id, p]));
  const only = (p) => p.choices.filter((c) => run(p, c).ok);
  it('every quarry station has exactly one answer', () => {
    for (const id of ['e7', 'e8', 's7', 's8', 'c7', 'c8', 'f4']) expect(only(P[id]), id).toEqual([P[id].solution]);
  });
  it('explains each wrong choice', () => {
    expect(run(P.e8, 'cross').why).toBe('wrongway');
    expect(run(P.e8, 'down').why).toBe('heavy');
    expect(run(P.s7, 8).why).toBe('short');
    expect(run(P.s7, 4).why).toBe('heavy');
    expect(run(P.c7, 6).why).toBe('short');
    expect(run(P.c8, 40).why).toBe('slow');
    expect(run(P.c8, 20).why).toBe('heavy');
    expect(run(P.f4, 'riemen').why).toBe('heavy');
  });
});

describe('wheelbarrow (one-sided lever)', () => {
  const P = Object.fromEntries(STRAND.map((p) => [p.id, p]));
  it('lifts at the handles weight × distance from the wheel : length', () => {
    expect(barrowForce({ weight: 60, length: 6 }, 1)).toBe(10);
    expect(barrowForce({ weight: 60, length: 6 }, 3)).toBe(30);
  });
  it('has exactly one working picture and one right number', () => {
    expect(solutions(P.e9)).toEqual([1]);
    expect(solutions(P.c9)).toEqual([2]);
  });
  it('works near the wheel and is too heavy from the middle on when building', () => {
    expect(solutions(P.s9)).toEqual([1, 2]);
    expect(tryIt(P.s9, 3).why).toBe('heavy');
  });
});

describe('wedge (a ramp you push)', () => {
  const P = Object.fromEntries(STRAND.map((p) => [p.id, p]));
  it('pushes weight × height : length', () => {
    expect(wedgeForce({ weight: 90, height: 10 }, 30)).toBe(30);
  });
  it('is too heavy when steep and hits the wall when too long', () => {
    expect(tryIt(P.e10, 20).why).toBe('heavy');
    expect(tryIt(P.e10, 80).why).toBe('nofit');
  });
  it('has exactly one answer at every stage', () => {
    for (const id of ['e10', 's10', 'c10', 'f5']) expect(solutions(P[id]), id).toEqual([P[id].solution]);
  });
});

describe('ramp and pulley block in one chain (slipway)', () => {
  const P = Object.fromEntries(STRAND.map((p) => [p.id, p]));
  it('multiplies the parts: weight × height : length : strands', () => {
    expect(slipForce({ weight: 300, height: 2, length: 6 }, 4)).toBe(25);
  });
  it('needs length × strands of rope', () => {
    expect(tryIt(P.s11, 4).why).toBe('short');
    expect(tryIt(P.s11, 2).why).toBe('heavy');
  });
  it('has exactly one answer at every stage', () => {
    for (const id of ['e11', 's11', 'c11']) expect(solutions(P[id]), id).toEqual([P[id].solution]);
  });
});

describe('gear and belt chain', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('only both together lift the anchor in the picture task', () => {
    expect(tryIt(P('e12'), 'gear').why).toBe('heavy');
    expect(tryIt(P('e12'), 'belt').why).toBe('heavy');
    expect(tryIt(P('e12'), 'both').force).toBe(15);
  });
  it('one part the wrong way round cancels the other', () => {
    const p = P('s12');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['upup']);
    expect(tryIt(p, 'gearback').force).toBe(135);
  });
  it('the factors multiply: 3 × 2 = 6', () => {
    const p = P('c12');
    expect(tryIt(p, 10).why).toBe('heavy');
    expect(tryIt(p, 20)).toMatchObject({ ok: true, force: 30 });
    expect(tryIt(p, 30).why).toBe('slow');
  });
  it('the final task needs the winch', () => {
    const p = P('f6');
    expect(tryIt(p, 'slip').why).toBe('nofit');
    expect(tryIt(p, 'chain').ok).toBe(true);
  });
});

describe('rack and pinion', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('only the small gear opens the gate', () => {
    const p = P('e13');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['small']);
    expect(tryIt(p, 'small').force).toBe(15);
  });
  it('the long crank hits the wall', () => {
    const p = P('s13');
    expect(tryIt(p, 'ls').why).toBe('nofit');
    expect(tryIt(p, 'kg').why).toBe('heavy');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['ks']);
  });
  it('40 : 5 = 8, 160 : 8 = 20', () => {
    const p = P('c13');
    expect(tryIt(p, 5)).toMatchObject({ ok: true, force: 20 });
    expect(tryIt(p, 4).why).toBe('slow');
    expect(tryIt(p, 8).why).toBe('heavy');
  });
});

describe('bevel gears', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('flat gears on a corner do not mesh', () => {
    const p = P('e14');
    expect(tryIt(p, 'spur').why).toBe('nofit');
    expect(tryIt(p, 'down').why).toBe('heavy');
    expect(tryIt(p, 'up').force).toBe(30);
  });
  it('the other side turns the drum the other way', () => {
    const p = P('s14');
    expect(tryIt(p, 'upR').why).toBe('wrongway');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['upL']);
  });
  it('120 : 20 = 6, so 60 teeth', () => {
    const p = P('c14');
    expect(tryIt(p, 60)).toMatchObject({ ok: true, force: 20 });
    expect(tryIt(p, 40).why).toBe('heavy');
    expect(tryIt(p, 80).why).toBe('slow');
  });
  it('the final task needs the rope on a drum', () => {
    const p = P('f7');
    expect(tryIt(p, 'rack').why).toBe('nofit');
    expect(tryIt(p, 'bevel').ok).toBe(true);
  });
});

describe('power pulley', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('each loose pulley halves the force', () => {
    const p = P('e15');
    expect([1, 2, 3].map((n) => tryIt(p, n).force)).toEqual([80, 40, 20]);
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual([3]);
  });
  it('each loose pulley doubles the rope', () => {
    const p = P('s15');
    expect(tryIt(p, 2)).toMatchObject({ ok: true, force: 40, rope: 12 });
    expect(tryIt(p, 3).why).toBe('short');
  });
  it('240 : 8 = 30 with 16 m of rope', () => {
    const p = P('c15');
    expect(tryIt(p, 3)).toMatchObject({ ok: true, force: 30, rope: 16 });
    expect(tryIt(p, 2).why).toBe('heavy');
    expect(tryIt(p, 4).why).toBe('short');
  });
});

describe('chain hoist (differential pulley)', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('the closer the wheels, the easier', () => {
    const p = P('e16');
    expect(p.choices.map((c) => tryIt(p, c).force)).toEqual([90, 60, 30]);
  });
  it('but the closer, the more chain', () => {
    const p = P('s16');
    expect(tryIt(p, 'c')).toMatchObject({ ok: true, force: 20, chain: 10 });
    expect(tryIt(p, 'd').why).toBe('short');
  });
  it('400 × (20 − 18) : 40 = 20', () => {
    const p = P('c16');
    expect(tryIt(p, 18)).toMatchObject({ ok: true, force: 20 });
    expect(tryIt(p, 16).why).toBe('heavy');
    expect(tryIt(p, 19).why).toBe('slow');
  });
  it('only the chain hoist holds the load', () => {
    const p = P('f8');
    expect(tryIt(p, 'potenz').why).toBe('nofit');
    expect(tryIt(p, 'diff').ok).toBe(true);
  });
});

describe('steam piston', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('a bigger piston gives more force', () => {
    const p = P('e17');
    expect(p.choices.map((c) => tryIt(p, c).force)).toEqual([100, 200, 400]);
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['big']);
  });
  it('too much fire opens the safety valve', () => {
    const p = P('s17');
    expect(tryIt(p, 'gs').why).toBe('nofit');
    expect(tryIt(p, 'kw').why).toBe('heavy');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['gw']);
  });
  it('480 : 6 = 80 cm²', () => {
    const p = P('c17');
    expect(tryIt(p, 80)).toMatchObject({ ok: true, force: 480 });
    expect(tryIt(p, 60).why).toBe('heavy');
    expect(tryIt(p, 120).why).toBe('slow');
  });
});

describe('crank drive', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('the rod must sit on a pin, not on the axle', () => {
    const p = P('e18');
    expect(tryIt(p, 'center').why).toBe('heavy');
    expect(tryIt(p, 'pin').ok).toBe(true);
  });
  it('pin distance and flywheel', () => {
    const p = P('s18');
    expect(tryIt(p, 'nahF').why).toBe('slow');
    expect(tryIt(p, 'mitte').why).toBe('heavy');
    expect(tryIt(p, 'weitF').why).toBe('nofit');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['mitteF']);
  });
  it('stroke = 2 × crank radius: 60 : 2 = 30', () => {
    const p = P('c18');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual([30]);
    expect(tryIt(p, 15).why).toBe('slow');
    expect(tryIt(p, 45).why).toBe('nofit');
  });
  it('only the crank turns the saw', () => {
    const p = P('f9');
    expect(tryIt(p, 'piston').ok).toBe(false);
    expect(tryIt(p, 'crank').ok).toBe(true);
  });
});

describe('four-stroke engine', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('only the power stroke gives force', () => {
    const p = P('e19');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['P']);
  });
  it('only intake, compression, power, exhaust runs', () => {
    const p = P('s19');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['avpx']);
    expect(tryIt(p, 'apvx').why).toBe('weak');
    expect(tryIt(p, 'vapx').why).toBe('weak');
    expect(tryIt(p, 'axvp').why).toBe('nofuel');
  });
  it('10 turns : 2 = 5 ignitions', () => {
    const p = P('c19');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual([5]);
    expect(tryIt(p, 2).why).toBe('few');
    expect(tryIt(p, 10).why).toBe('many');
  });
});

describe('differential', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('a rigid axle scrapes in the curve', () => {
    const p = P('e20');
    expect(tryIt(p, 'stiff').why).toBe('scrape');
    expect(tryIt(p, 'diff').ok).toBe(true);
  });
  it('the outer wheel must turn faster', () => {
    const p = P('s20');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['aussen']);
    expect(tryIt(p, 'innen').why).toBe('veer');
    expect(tryIt(p, 'steht').why).toBe('tight');
  });
  it('(8 + 12) : 2 = 10', () => {
    const p = P('c20');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual([12]);
    expect(tryIt(p, 10).why).toBe('same');
  });
  it('a stronger engine does not stop the squeal', () => {
    const p = P('f10');
    expect(tryIt(p, 'otto').ok).toBe(false);
    expect(tryIt(p, 'differ').ok).toBe(true);
  });
});

describe('recoil', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('the opening must point backwards', () => {
    const p = P('e21');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['back']);
    expect(tryIt(p, 'front').why).toBe('backward');
  });
  it('about a third of water flies highest', () => {
    const p = P('s21');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['drittel']);
    expect(tryIt(p, 'leer').why).toBe('weak');
    expect(tryIt(p, 'voll').why).toBe('heavy');
  });
  it('8 kg × 5 m/s = 40 kg × 1 m/s', () => {
    const p = P('c21');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual([1]);
    expect(tryIt(p, 5).why).toBe('many');
  });
});

describe('jet or rocket', () => {
  const P = (id) => STRAND.find((q) => q.id === id);
  it('a fire needs fuel and air', () => {
    const p = P('e22');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['FA']);
    expect(tryIt(p, 'F').why).toBe('nooxy');
    expect(tryIt(p, 'A').why).toBe('nofuel');
  });
  it('only a rocket with both tanks reaches space', () => {
    const p = P('s22');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual(['FO']);
    expect(tryIt(p, 'jet').why).toBe('thin');
  });
  it('20 kg fuel × 3 = 60 kg oxygen', () => {
    const p = P('c22');
    expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual([60]);
  });
  it('only the rocket flies to the moon', () => {
    const p = P('f11');
    expect(tryIt(p, 'jet').ok).toBe(false);
    expect(tryIt(p, 'rocket').ok).toBe(true);
  });
});

describe('balloon lab', () => {
  it('has one working choice per test', () => {
    for (const id of ['l1', 'l2', 'l3', 'l4']) {
      const p = STRAND.find((q) => q.id === id);
      expect(p.choices.filter((c) => tryIt(p, c).ok)).toEqual([p.solution]);
    }
  });
});
