import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULTS, derive } from '../src/geom.js';
import { compute, reprice, BUDGET_GROUPS } from '../src/calc.js';
import { axonSVG, planSVG, sectionASVG, sectionBSVG } from '../src/draw.js';

for (const type of ['luodi', 'jiakong']) {
  for (const flueType of ['huidong', 'zhidong', 'huadong']) {
    test(`${type} / ${flueType} 的工程量、报价和图纸`, () => {
      for (const stovePos of ['in', 'out']) for (const slabType of ['cast', 'precast']) {
        const p = { ...structuredClone(DEFAULTS), type, flueType, stovePos, slabType };
        p.prices.transport = 125.55;
        p.prices.stoveDoor = 0;
        p.optionalItems.summerMat = false;
        const g = derive(p), { bom, cost } = compute(p, g);
        assert.equal(new Set(bom.map(i => i.key)).size, bom.length);
        for (const item of bom) {
          assert.ok(Number.isFinite(item.qty) && item.qty >= 0);
          assert.ok(item.price === null || (Number.isFinite(item.price) && item.price >= 0));
          const cents = Math.round(Math.round(item.qty * 1000) * Math.round((item.price ?? 0) * 100) / 1000);
          assert.equal(item.amount, cents / 100);
        }
        const sum = items => items.reduce((s, i) => s + Math.round(i.amount * 100), 0) / 100;
        const included = bom.filter(i => i.included);
        assert.equal(cost.total, sum(included));
        for (const group of Object.keys(BUDGET_GROUPS)) assert.equal(cost[group], sum(included.filter(i => i.group === group)));
        assert.equal(cost.unquoted, type === 'jiakong' ? 2 : 1);
        assert.equal(bom.some(i => i.key === 'shelter'), stovePos === 'out');
        assert.equal(bom.some(i => i.key === 'precast'), slabType === 'precast');
        assert.equal(bom.some(i => i.key === 'baseConcrete'), type === 'jiakong');
        assert.equal(bom.find(i => i.key === 'cleanDoor').qty, g.boxes.filter(b => b.id === 'cleanout').length);
        assert.equal(bom.find(i => i.key === 'cleanDoor').amount, 40, '清扫口门只计图中的一扇');
        assert.equal(bom.find(i => i.key === 'ventCover')?.qty ?? 0, type === 'jiakong' ? 2 : 0);
        assert.equal(bom.find(i => i.key === 'summerMat').included, false);
        const beams = g.boxes.filter(b => b.group === 'kangWall' && b.x0 === g.kangX0 && b.x1 === g.inX0);
        const entry = (g.portZ0 + g.portZ1) / 2;
        const bands = beams.filter(b => b.z0 < entry && b.z1 > entry);
        assert.ok(bands.some(b => b.y1 === g.inBot) && bands.some(b => b.y0 === g.inTop));
        assert.ok(bands.every(b => b.y1 <= g.inBot || b.y0 >= g.inTop));
        for (const draw of [planSVG, sectionASVG, sectionBSVG, axonSVG]) {
          const svg = draw(p, g);
          assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
          assert.ok([...svg.matchAll(/url\(#([^)]*)\)/g)].every(m => svg.includes(`id="${m[1]}"`)));
        }
      }
    });
  }
}

test('旧设计沿用内置单价，架空底板支持按原料联动或单独报价', () => {
  const p = { ...structuredClone(DEFAULTS), type: 'jiakong', prices: { cement: 0, sand: 200, gravel: 120 } };
  delete p.optionalItems;
  const g = derive(p);
  const price = () => compute(p, g).bom.find(i => i.key === 'baseConcrete').price;
  assert.equal(price(), 192);
  p.prices.baseConcrete = 0;
  assert.equal(price(), 0);
  delete p.prices.baseConcrete;
  assert.equal(price(), 192);
  assert.ok(compute(p, g).bom.filter(i => i.opt).every(i => i.included));
});

test('修改报价、选购项或炕面板做法时，复用热工结果并与整套重算一致', () => {
  const p = { ...structuredClone(DEFAULTS), climate: 'jianghuai', burns: 1, feedKg: 11.5, type: 'jiakong' };
  const g = derive(p);
  let result = compute(p, g);
  function update() {
    const previous = result, snapshot = structuredClone(previous);
    result = reprice(p, g, previous);
    assert.notEqual(result, previous);
    assert.deepEqual(previous, snapshot, '不修改旧报价或模拟结果');
    assert.deepEqual(result, compute(p, derive(p)));
    for (const key of ['heat', 'flue', 'absorb', 'warm', 'draft', 'sim', 'checks']) {
      assert.equal(result[key], previous[key], key);
    }
    for (const key of ['cold', 'burn', 'room']) assert.equal(result.forecast[key], previous.forecast[key], key);
  }

  Object.assign(p.prices, { cement: 0, fuelPrice: 0, stoveDoor: 0, transport: 123.45 });
  update();
  assert.equal(result.econ.seasonFuelCost, 0);
  assert.equal(result.forecast.fuel.costSeason, 0);

  p.prices.fuelPrice = 0.51;
  update();
  assert.equal(result.forecast.fuel.costSeason, 557.18, '半分进位');

  p.optionalItems.bedding = false;
  update();
  assert.equal(result.bom.find(i => i.key === 'bedding').included, false);

  for (const slabType of ['precast', 'cast']) {
    p.slabType = slabType;
    update();
    assert.equal(result.bom.some(i => i.key === 'precast'), slabType === 'precast');
    assert.equal(result.bom.some(i => i.key === 'steel'), slabType === 'cast');
  }

  delete p.prices.fuelPrice;
  update();
  assert.equal(result.econ.fuelPrice, 0.5, '清除自定义单价后使用木柴参考价');
});
