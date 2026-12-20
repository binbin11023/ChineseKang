import assert from 'node:assert/strict';
import test from 'node:test';
import { compute } from '../src/calc.js';
import { CLIMATES, DEFAULTS, derive } from '../src/geom.js';
import { PRESETS, MAX_PRICE, importDesign, loadParams, presetParams } from '../src/params.js';

test('9 套预设没有越界或堵塞，导出参数可以完整恢复', () => {
  assert.equal(Object.keys(PRESETS).length, 9);
  for (const name of Object.keys(PRESETS)) {
    const p = presetParams(name, DEFAULTS);
    const g = derive(p);
    assert.deepEqual(g.warnings, [], name);
    assert.deepEqual(g.layoutWarnings, [], name);
    assert.equal(g.smokePauseReason, '', name);
    assert.equal(g.ventPauseReason, '', name);
    assert.equal(p.outdoorT, CLIMATES[p.climate].outdoorT);
    assert.deepEqual(importDesign(JSON.stringify({ params: p })), p, name);
  }
});

test('导入时重新计算造价，保留零报价、待报价、自选项和架空底板的单独报价', () => {
  const p = presetParams('elder', DEFAULTS);
  Object.assign(p.prices, { brick: 1.83, fuelPrice: 0, stoveDoor: 0, transport: 125.55, baseConcrete: 250 });
  p.optionalItems.summerMat = false;
  const p2 = importDesign('\uFEFF' + JSON.stringify({ params: p, cost: -10, items: [] }));
  assert.deepEqual(p2, p);
  const r = compute(p2, derive(p2));
  assert.equal(r.cost.transport, 125.55);
  assert.equal(r.cost.unquoted, 2);
  assert.equal(r.econ.fuelPrice, 0);
  assert.equal(r.bom.find(i => i.key === 'baseConcrete').price, 250);
  assert.equal(r.bom.find(i => i.key === 'summerMat').included, false);
  assert.equal(presetParams('north', p2).prices.brick, 1.83);
  assert.equal(presetParams('std', { ...p2, fuel: 'coal' }).prices.fuelPrice, undefined);
});

test('存档和深链按表单范围与步长恢复，气候默认值和燃料报价随选择更新', () => {
  const p = loadParams({
    roomL: 3.684, roomH: 1, burns: 10, slope: 0.0073, climate: 'dongbei', outdoorT: -25,
    fuel: 'coal', partT: 1, finishT: 1e300, prices: { transport: 1e300, steel: -1 },
    optionalItems: { bedding: 'false' }, unknown: '忽略',
  }, { ...DEFAULTS, prices: { ...DEFAULTS.prices, fuelPrice: 0 } });
  assert.equal(p.roomL, 3.68);
  assert.equal(p.roomH, 2.4);
  assert.equal(p.burns, 4);
  assert.equal(p.slope, 0.007);
  assert.equal(p.outdoorT, -25);
  assert.equal(p.indoorT, CLIMATES.dongbei.indoorT);
  assert.equal(p.prices.fuelPrice, undefined);
  assert.deepEqual(p.prices, DEFAULTS.prices);
  assert.deepEqual(p.optionalItems, DEFAULTS.optionalItems);
  assert.equal(p.partT, DEFAULTS.partT);
  assert.equal(p.finishT, DEFAULTS.finishT);
  assert.ok(!Object.hasOwn(p, 'unknown'));
  assert.deepEqual(loadParams(p), p);
});

test('损坏、不完整、越界或单价无效的 JSON 被拒绝，不污染默认值', () => {
  const saved = structuredClone(DEFAULTS);
  for (const data of ['{', 'null', '[]', '{}', '{"params":{"roomL":3}}']) {
    assert.throws(() => importDesign(data), /设计|JSON/);
  }
  for (const invalid of [
    { roomL: 10 }, { partT: 5 }, { burns: 1.4 }, { fuel: 'bad' }, { autoKang: 1 },
    { prices: null }, { prices: { brick: -1 } }, { prices: { transport: MAX_PRICE + 1 } },
    { prices: { labor: 0.001 } }, { optionalItems: { bedding: 'false' } },
  ]) {
    assert.throws(() => importDesign(JSON.stringify({ params: { ...DEFAULTS, ...invalid } })), /参数无效/);
  }
  assert.deepEqual(DEFAULTS, saved);
});
