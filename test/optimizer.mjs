import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, derive } from '../src/geom.js';
import { compute } from '../src/calc.js';
import { FIELDS, presetParams } from '../src/params.js';
import { stovePreset } from '../src/appliances.js';
import { findOptimization } from '../src/optimizer.js';
import { summaryData } from '../src/ui/quickResult.js';
import { describeChanges } from '../src/ui/advice.js';

const existing = { existingStove: true, roomL: 3.57, stoveL: .93, stoveW: .87, stoveHeight: .73,
  stoveOffset: .18, stoveBack: .75, autoKang: true };
const small = { roomL: 3, roomW: 2.7, roomH: 2.7, kangL: 2.1, kangW: 1.6,
  stoveKind: 'double', stoveL: 1.35, stoveW: .85, potSize: '55', autoKang: true };
function design(patch) {
  const p = { ...structuredClone(DEFAULTS), ...patch };
  const g = derive(p);
  return { p, g, r: compute(p, g) };
}

function verify(state) {
  const saved = structuredClone(state.p);
  const plan = findOptimization(state);
  assert.deepEqual(state.p, saved);
  assert.ok(plan, JSON.stringify(saved));
  assert.ok(plan.fixed.length > 0);
  const after = design({ ...saved, ...plan.patch });
  assert.equal(after.g.smokePauseReason, '');
  assert.deepEqual(plan.after.r.checks, after.r.checks);
  assert.deepEqual(plan.after.r.cost, after.r.cost);
  assert.deepEqual(plan.left, after.r.checks.filter(c => c.level === 'warn'));
  const sites = r => r.checks.filter(c => c.level === 'site').map(c => c.title);
  assert.deepEqual(sites(state.r), sites(after.r));
  for (const c of plan.left) {
    const original = plan.before.find(x => x.title === c.title);
    assert.ok(original);
    if (c.metric) assert.ok(c.metric.gap <= original.metric.gap + 1e-8);
  }
  for (const key of Object.keys(plan.patch)) {
    assert.ok(FIELDS.has(key));
    if (state.p.existingStove) assert.doesNotMatch(key, /^(stove|pot|existing)/);
    assert.match(key, /^(autoKang|kangW|stoveL|stoveW|stoveSide|stoveFacing|furnitureSide|feedKg|burnH)$/);
  }
  assert.ok(describeChanges(state, plan).length);
  assert.equal(summaryData(after).needsReview, !!plan.left.length);
  return plan;
}

test('同一个模拟输入同时改善小房间双锅灶的三项提示，保留锅径和温度目标', () => {
  const state = design(small);
  const plan = verify(state);
  assert.deepEqual(plan.patch, { feedKg: 7 });
  assert.equal(plan.left.length, 0);
  assert.equal(plan.fixed.length, 3);
  assert.equal(findOptimization(plan.after), null);
  const { review } = summaryData(state);
  assert.ok(review.every(c => c.value && c.goal && c.action && c.tip && !c.value.includes(' K')));
});

test('墙长和手选锅径同时冲突时，先试配再计算，不把新问题留给用户', () => {
  const state = design({ ...small, ...stovePreset(DEFAULTS, 'double'), autoKang: false, potSize: '55' });
  const plan = verify(state);
  assert.equal(plan.left.length, 0);
  assert.equal(plan.after.p.potSize, '55');
  assert.ok(plan.after.g.pot.fits);
  assert.ok(plan.after.g.wallSpan.remaining >= -1e-9);
  assert.ok(plan.after.g.layout.door);
});

test('已有灶保留实测数据，炕宽可试调，灶与烟囱重叠需手动复核', () => {
  const plan = verify(design({ ...existing, stoveBack: .45 }));
  assert.deepEqual(plan.patch, { kangW: 1.65 });
  const blocked = design({ ...existing, stoveBack: 0 });
  assert.equal(findOptimization(blocked), null);
  assert.ok(summaryData(blocked).review.some(c => c.edit === 'stove'));
  assert.ok(summaryData(blocked).needsReview);
  assert.equal(findOptimization(design(existing)), null);
});

test('按转向后的可用空间同时复核门扇和炕宽，不移动指定的门窗', () => {
  for (const p of [{ roomW: 2.2 }, { roomL: 2.4, roomW: 3.6, kangWall: 'left', kangW: 2.1 }]) {
    const state = design(p);
    const plan = verify(state);
    assert.ok(plan.after.g.layout.door);
    assert.ok(plan.after.p.kangW + state.p.doorW <= state.g.layout.roomW + 1e-8);
    assert.equal(plan.left.length, 0);
  }
  const fixedDoor = design({ doorWall: 'back' });
  assert.equal(findOptimization(fixedDoor), null);
  assert.equal(summaryData(fixedDoor).review[0].edit, 'openings');
});

test('保留家具、通道和测量值，不通过删家具、修改烟囱或目标来消除提示', () => {
  const state = design({ roomScene: 'both', roomW: 3 });
  const plan = verify(state);
  assert.equal(plan.after.g.living.items.length, 2);
  assert.deepEqual(plan.after.g.living.notes, []);
  for (const key of ['chimH', 'chimIn', 'flueH', 'slope', 'inTopGap']) {
    const field = FIELDS.get(key);
    const manual = design({ [key]: field.min * (field.scale || 1) });
    assert.equal(findOptimization(manual), null);
    assert.ok(summaryData(manual).review.some(c => c.edit === key));
  }
});

test('部分改善时仍显示待调整，未解决的室温偏差不可增大', () => {
  for (const name of ['north', 'dongbei']) {
    const state = design(presetParams(name, DEFAULTS));
    const plan = verify(state);
    assert.equal(plan.left.length, 1);
    assert.match(plan.left[0].title, /室温/);
    assert.ok(plan.after.r.sim.comfortHours >= state.r.sim.comfortHours);
  }
  for (const name of ['outdoor', 'big', 'long']) {
    const state = design(presetParams(name, DEFAULTS));
    assert.equal(verify(state).left.length, 0);
  }
});
