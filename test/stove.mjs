import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULTS, derive } from '../src/geom.js';
import { importDesign } from '../src/params.js';
import { compute } from '../src/calc.js';
import { buildBOM, summarizeBudget } from '../src/budget.js';
import { sectionASVG, planSVG } from '../src/draw.js';
import { cm, stoveFit, stoveAlternatives } from '../src/stove.js';
import { summaryData } from '../src/ui/quickResult.js';
import { projectMetrics } from '../src/projects.js';

function tryOptions(changes) {
  const p = Object.freeze({ ...DEFAULTS, ...changes });
  const options = stoveAlternatives(p, derive(p));
  return options.map(({ label, patch }) => {
    const params = { ...p, ...patch };
    assert.deepEqual(importDesign(JSON.stringify({ params })), params);
    const g = derive(params);
    assert.deepEqual(stoveFit(params, g).conflicts, [], label);
    assert.ok(!g.smokePauseReason);
    return { params, g, label };
  });
}

test('差 10 厘米可保留炕长或灶长，旋转后按侧墙长度重新计算', () => {
  const p = { ...DEFAULTS, stoveL: 1.3 };
  assert.equal(cm(derive(p).wallSpan.remaining), -10);
  const [stove, kang] = tryOptions({ stoveL: 1.3 });
  assert.deepEqual([stove.params.stoveL, stove.g.kangL, stove.params.autoKang], [1.2, 2.4, false]);
  assert.deepEqual([kang.params.stoveL, cm(kang.g.kangL), kang.params.autoKang], [1.3, 230, true]);
  // 取消自动适配可以恢复原来的手填炕长。
  assert.equal(kang.params.kangL, p.kangL);
  for (const kangWall of ['left', 'right']) for (const stoveSide of ['left', 'right']) {
    const [s, k] = tryOptions({ kangWall, stoveSide, stoveL: 1.3 });
    assert.equal(cm(s.g.wallSpan.length), 330);
    assert.equal(s.params.stoveL, .9);
    assert.equal(cm(k.g.kangL), 200);
  }
});

test('墙外灶不占用室内墙长，烟囱仅在另一端时单列宽度', () => {
  for (const flueType of ['huidong', 'zhidong', 'huadong']) for (const stovePos of ['in', 'out']) {
    const p = { ...DEFAULTS, stovePos, flueType, stoveL: 1.1, autoKang: true };
    const g = derive(p);
    const s = stovePos === 'in' ? 110 : 0, chimney = flueType === 'huidong' ? 0 : 34;
    assert.equal(cm(g.wallSpan.stove), s);
    assert.equal(cm(g.wallSpan.chimney), chimney);
    assert.equal(cm(g.wallSpan.kang), 360 - s - chimney);
  }
  const [stove, kang] = tryOptions({ flueType: 'zhidong' });
  assert.equal(stove.params.stoveL, .85);
  assert.equal(cm(kang.g.kangL), 236);
});

test('自动锅适配灶膛的两个方向，材料、图纸、导入和对比使用同一锅径', () => {
  const old = { ...DEFAULTS };
  delete old.potSize;
  assert.equal(importDesign(JSON.stringify({ params: old })).potSize, 'auto');
  for (const [stoveL, stoveW, diameter] of [[.9, .9, 52], [.7, .75, 45], [.6, 1, 42], [1.3, .6, 30]]) {
    const p = { ...DEFAULTS, stoveL, stoveW, autoKang: true };
    const g = derive(p);
    assert.equal(g.pot.diameter, diameter);
    assert.equal(cm(2 * g.pot.r), diameter);
    assert.ok(g.pot.fits && g.pot.depth > 0 && g.stoveH - g.pot.depth > g.grateY);
    assert.equal(buildBOM(p, g).find(i => i.key === 'pot').spec, `Φ${diameter * 10} mm 生铁`);
    assert.ok(sectionASVG(p, g).includes(`铁锅 Φ${diameter * 10}`));
    assert.equal(projectMetrics({ params: p }).pot, `${diameter} 厘米`);
  }
});

test('65 厘米锅放不下时保留原规格并显示冲突，可选配小锅或加大灶台', () => {
  const p = { ...DEFAULTS, stoveL: .7, stoveW: .75, potSize: '65' };
  const g = derive(p), r = compute(p, g);
  assert.equal(g.pot.maxCm, 45);
  assert.ok(!g.pot.fits);
  assert.ok(r.checks.some(c => c.level === 'warn' && c.title === '灶台与火炕匹配'));
  assert.match(r.bom.find(i => i.key === 'pot').spec, /Φ650/);
  assert.match(planSVG(p, g), /65 厘米的锅放不下/);
  assert.match(sectionASVG(p, g), /锅径待调/);
  assert.match(summaryData({ p, g, r }).stoveDetail, /65 厘米（放不下）/);
  const [pot, stove] = tryOptions(p);
  assert.equal(pot.g.pot.diameter, 45);
  assert.equal(stove.g.pot.diameter, 65);
  assert.deepEqual([stove.params.stoveL, stove.params.stoveW], [.85, .95]);
  const budget = summarizeBudget(buildBOM(stove.params, stove.g));
  assert.deepEqual(budget, compute(stove.params, stove.g).cost);
  assert.notEqual(budget.total, r.cost.total);
});

test('同时调整短墙、锅径和贴墙的灶口，修正后不再挡住进火口', () => {
  const [plan] = tryOptions({ roomL: 2.4, stoveL: 1.3, potSize: '65', stoveFacing: 'side' });
  assert.equal(plan.params.stoveL, 1);
  assert.equal(plan.params.stoveW, .95);
  assert.equal(plan.params.stoveFacing, 'front');
  assert.equal(cm(plan.g.kangL), 140);
  assert.match(plan.label, /100 × 95.*140.*前墙/);
  const partial = { ...DEFAULTS, kangW: 1.2, stoveW: 1.2, wallT: .37 };
  const g = derive(partial);
  assert.ok(g.inlet.overlap > 0 && g.inlet.overlap < partial.inW);
  assert.match(g.stoveWarnings[0], /进火口/);
  const [shallower] = tryOptions(partial);
  assert.equal(shallower.params.stoveW, .7);
  assert.equal(cm(shallower.g.inlet.overlap), cm(partial.inW));
});
