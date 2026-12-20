import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, derive } from '../src/geom.js';
import { importDesign } from '../src/params.js';
import { compute } from '../src/calc.js';
import { buildBOM } from '../src/budget.js';
import { cm, stoveAlternatives, stoveFit, kangLengthNote } from '../src/stove.js';
import { STOVE_KINDS, measuredStove, potLabel, stovePreset, otherSetup, stoveSetup } from '../src/appliances.js';
import { simplePlan } from '../src/ui/quickPlan.js';
import { planSVG, sectionASVG } from '../src/draw.js';
import { stovePicture } from '../src/ui/stovePicture.js';
import { livingLabel } from '../src/living.js';
import { doorPoint } from '../src/layout.js';
import { summaryData } from '../src/ui/quickResult.js';
import { resolveStep, STEPS } from '../src/steps.js';

const base = { ...DEFAULTS, ...measuredStove(derive(DEFAULTS)), stoveL: .93, stoveW: .87, stoveHeight: .73, stoveOffset: .18 };
const step = STEPS.find(s => s.id === 'stove');
const walls = ['back','front','left','right'];

test('房间与手动炕长保留厘米精度，已有灶与新灶切换只还原相关参数', () => {
  const source = { ...base, roomL:3.57, roomW:3.31, roomH:2.84, kangL:2.46, kangW:1.83 };
  const p = importDesign({params:source}), g = derive(p);
  assert.deepEqual(p, source);
  assert.equal(cm(g.kangL), 246);
  assert.match(kangLengthNote(p,g), /357.*18.*93.*246/);
  const temp = { ...DEFAULTS, ...stovePreset(DEFAULTS, 'double'), roomL:3.71, stoveSide:'right' };
  const restored = { ...temp, ...otherSetup(temp, derive(temp), stoveSetup(p)) };
  assert.deepEqual(restored, { ...temp, ...stoveSetup(p) });
  assert.equal(cm(derive(restored).kangL), 260);
  assert.equal(restored.stoveSide, p.stoveSide);
  const summary = summaryData({p,g,r:compute(p,g)});
  assert.match(summary.wallDistances, /左墙 18.*后墙 75/);
  assert.equal(summary.needsFit, false);
});

test('已有灶的开口偏位时可仅试改炕宽，无解时保留待调整标志', () => {
  const p = { ...base, stoveBack:.45 }, g = derive(p);
  const [fix] = stoveAlternatives(p, g);
  assert.deepEqual(fix.patch, { kangW:1.65 });
  const after = { ...p, ...fix.patch };
  assert.deepEqual(stoveFit(after, derive(after)).conflicts, []);
  const wall = { ...p, stoveBack:0 }, blocked = derive(wall);
  assert.deepEqual(stoveAlternatives(wall, blocked), []);
  assert.ok(summaryData({p:wall,g:blocked,r:compute(wall,blocked)}).needsFit);
});

test('小房间双锅灶同时超长和锅径过大时，明确可保留什么、要改什么', () => {
  const p = { ...DEFAULTS, ...stovePreset(DEFAULTS,'double'), roomL:3, kangL:2.1, kangW:1.6, potSize:'55' };
  const options = stoveAlternatives(p, derive(p));
  assert.match(options[0].label, /保留炕长.*90.*33/);
  assert.match(options[1].label, /保留锅径.*135.*165/);
  for (const { patch } of options) {
    const trial = { ...p, ...patch };
    assert.deepEqual(stoveFit(trial, derive(trial)).conflicts, []);
  }
});

test('已有灶台的实测坐标、尺寸和高度不随炕长、烟道和转向漂移', () => {
  for (const kangWall of walls) for (const stoveSide of ['left','right']) for (const flueType of ['huidong','zhidong']) {
    const p = { ...base, kangWall, stoveSide, flueType };
    const g = derive(p);
    const wall = ['left','right'].includes(kangWall) ? 330 : 360;
    assert.deepEqual([cm(g.stoveX0), cm(g.stoveZ0), cm(g.stoveH)], [18,75,73]);
    assert.equal(cm(g.kangL), wall - 18 - 93 - (g.chimLeft ? 0 : 34));
    const manual = derive({ ...p, autoKang: false, kangL: 1.9, flueH: .29 });
    assert.deepEqual([cm(manual.stoveX0), cm(manual.stoveZ0), cm(manual.stoveH)], [18,75,73]);
    const outdoor = derive({ ...p, stovePos: 'out' });
    assert.equal(cm(outdoor.kangL), wall - (g.chimLeft ? 0 : 34));
    assert.equal(outdoor.wallSpan.offset, 0);
    assert.deepEqual(importDesign(JSON.stringify({params:p})), p);
  }
  const p = { ...base, autoKang: false, kangL: 3.2 };
  const options = stoveAlternatives(p, derive(p));
  assert.equal(options.length, 1);
  assert.deepEqual(options[0].patch, { autoKang: true });
  const blocked = { ...base, stoveBack: .04, stoveHeight: .3 };
  assert.ok(derive(blocked).inlet.blocked);
  assert.ok(derive(blocked).stoveWarnings.some(w => w.includes('烟囱')));
  assert.deepEqual(stoveAlternatives(blocked, derive(blocked)), []);
});

test('已有灶高出炕面、伸出炕前时呈现侧面，自动锅径和实测锅径分开标识', () => {
  const g = derive(base);
  assert.ok(g.boxes.some(b => b.id === 'stoveUpperSide' && b.y0 === g.kangH && b.y1 === g.fireboxTop));
  const deeper = derive({ ...base, stoveW:1.2 });
  assert.ok(deeper.boxes.some(b => b.id === 'stoveOuterSide' && b.z0 === deeper.kangZ1 && b.z1 === deeper.fbZ1));
  assert.match(potLabel(g), /暂估/);
  assert.match(sectionASVG(base,g), /暂估/);
  assert.doesNotMatch(potLabel(derive({ ...base, potSize:'52' })), /暂估/);
  assert.match(simplePlan(base,g,{measureStove:true}), /后墙 75/);
});

test('四种灶型实物和图纸匹配，双锅按两口计价，取暖炉不含锅或做饭功率', () => {
  for (const [kind, { count, diameter }] of Object.entries(STOVE_KINDS)) {
    const p = { ...DEFAULTS, ...stovePreset(DEFAULTS, kind) }, g = derive(p), r = compute(p, g);
    assert.equal(g.pots.length, count);
    assert.equal(g.pot.diameter, diameter);
    assert.equal((r.bom.find(i => i.key === 'pot')?.qty ?? 0), count);
    for (const img of [simplePlan(p,g), planSVG(p,g), sectionASVG(p,g), stovePicture(p,g)]) assert.doesNotMatch(img, /undefined|NaN|Infinity/);
    if (kind === 'double') {
      assert.equal(g.pots[0].x + g.pots[0].r < g.pots[1].x - g.pots[1].r, true);
      assert.match(sectionASVG(p,g), /Φ450 × 2/);
      const large = { ...p, potSize:'55' };
      const fix = stoveAlternatives(large, derive(large)).find(o => o.patch.stoveL);
      assert.ok(fix && derive({...large, ...fix.patch}).pot.fits);
    } else if (kind === 'heater') {
      assert.equal(r.absorb.Qpot, 0);
      assert.equal(r.bom.find(i => i.key === 'heater').price, null);
      assert.match(potLabel(g), /无锅/);
      assert.doesNotMatch(sectionASVG(p,g), /铁锅/);
      assert.match(resolveStep(step, p).title, /取暖炉/);
    }
    const existing = { ...p, ...measuredStove(g) };
    const items = buildBOM(existing, derive(existing));
    assert.ok(!items.some(i => ['pot','heater','stoveDoor','ashDoor','grate'].includes(i.key)));
    assert.match(resolveStep(step, existing).title, /已有/);
  }
  assert.ok(buildBOM(base, derive(base)).find(i=>i.key==='brick').qty <
    buildBOM({...base, existingStove:false}, derive({...base, existingStove:false})).find(i=>i.key==='brick').qty);
});

test('家具和路线避开门扇、炕、灶与烟囱，旋转与镜像后的占地不越界', () => {
  for (const kangWall of walls) for (const stoveSide of ['left','right']) for (const stovePos of ['in','out']) {
    for (const furnitureSide of ['start','end','auto']) {
      const p = { ...DEFAULTS, roomScene:'both', kangWall, stoveSide, stovePos, furnitureSide };
      const g = derive(p), { living: r, layout: f } = g;
      const obstacles = ['kang','stove','chim'].map(k => ({ x0:g[k+'X0'], x1:g[k+'X1'], z0:g[k+'Z0'], z1:g[k+'Z1'] }));
      for (const item of r.items) {
        assert.ok(item.x0 >= 0 && item.z0 >= 0 && item.x1 <= f.roomL && item.z1 <= f.roomW);
        assert.ok(obstacles.every(b => b.x1 <= item.x0 || b.x0 >= item.x1 || b.z1 <= item.z0 || b.z0 >= item.z1));
        for (let i=0; f.door && i<=40; i++) {
          const [x,z] = doorPoint(f.door, Math.PI * i / 80);
          assert.ok(x < item.x0 || x > item.x1 || z < item.z0 || z > item.z1);
        }
        obstacles.push(item);
      }
      for (const [x,z] of [...r.kang,...r.stove]) {
        for (const b of obstacles) assert.ok(Math.hypot(Math.max(b.x0-x,0,x-b.x1), Math.max(b.z0-z,0,z-b.z1)) >= .25-1e-8);
      }
      assert.ok(!g.stoveOut || r.feed === null);
      assert.doesNotMatch(simplePlan(p,g), /undefined|NaN|Infinity/);
    }
  }
});

test('实景可切换人物和路线，家具不计价，空间不足明确提示', () => {
  const p = { ...DEFAULTS, roomScene:'both', personSpot:'stove' }, g = derive(p);
  assert.equal(g.living.items.length, 2);
  assert.deepEqual(g.living.notes, []);
  assert.deepEqual(g.living.person, g.living.stove.at(-1));
  assert.ok(g.living.front < g.layout.roomW - g.kangW);
  assert.match(livingLabel(g), /衣柜.*桌凳/);
  assert.match(simplePlan(p,g), /桌凳/);
  assert.deepEqual(buildBOM(p,g), buildBOM(DEFAULTS,derive(DEFAULTS)));
  assert.deepEqual(importDesign(JSON.stringify({params:p})), p);
  const hide = derive({ ...p, personSpot:'off', showWalk:false });
  assert.deepEqual(hide.living.route, []);
  assert.equal(hide.living.person, null);
  const tight = { ...p, roomW:2.2, kangW:2.1 }, small = derive(tight);
  assert.ok(small.living.notes.length);
  assert.ok(summaryData({ p:tight, g:small, r:compute(tight,small) }).issues.some(w => w.includes('通道')));
});
