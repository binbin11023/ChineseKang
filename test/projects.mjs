import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, derive } from '../src/geom.js';
import { compute } from '../src/calc.js';
import { importDesign, presetParams } from '../src/params.js';
import { createCalibration, normalizeCalibration } from '../src/calibration.js';
import { PROJECTS_KEY, projectLibrary, projectMetrics, comparisonHTML } from '../src/projects.js';

function memory() {
  const data = new Map();
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
}
const design = (preset = 'std') => ({ params: presetParams(preset, DEFAULTS), calibration: null });
const library = storage => projectLibrary(storage, input => ({
  params: importDesign(input), calibration: normalizeCalibration(input.calibration),
}));

test('保存、打开和重命名互相独立，重新读取时保留报价、选购和测温记录', () => {
  const storage = memory();
  storage.setItem('huokang-designer-v1', '当前设计');
  const projects = library(storage);
  const original = design();
  original.params.prices.brick = 1.56;
  original.params.optionalItems.bedding = false;
  original.calibration = createCalibration(original.params, [{ time: '08:00', surface: 27 }]);
  const copy = structuredClone(original);
  projects.save('  南方卧室  ', original);
  original.params.prices.brick = 2;
  original.calibration.samples[0].surface = 36;
  projects.save('第二版', original);
  projects.rename('南方卧室', '第一版');
  assert.deepEqual(projects.open('第一版'), copy);
  projects.open('第一版').params.prices.brick = 3;
  assert.deepEqual(projects.open('第一版'), copy);
  assert.deepEqual(library(storage).open('第二版'), original);
  projects.overwrite('第二版', design('elder'));
  projects.remove('第一版');
  assert.deepEqual(library(storage).open('第二版'), design('elder'));
  assert.equal(library(storage).items.length, 1);
  assert.equal(storage.getItem('huokang-designer-v1'), '当前设计');
});

test('空名称、重名、异常参数或测温数据均不会写入或覆盖', () => {
  const storage = memory();
  const projects = library(storage);
  projects.save('甲', design());
  projects.save('乙', design('big'));
  const before = storage.getItem(PROJECTS_KEY);
  for (const invalid of [' ', '甲 ', '当前方案', 'A'.repeat(41)]) {
    assert.throws(() => projects.save(invalid, design()));
    assert.throws(() => projects.rename('乙', invalid));
  }
  assert.throws(() => projects.overwrite('甲', { params: {} }), /缺少设计/);
  assert.throws(() => projects.overwrite('甲', { ...design(), calibration: {} }), /校准/);
  assert.throws(() => projects.remove('丙'), /找不到/);
  assert.equal(storage.getItem(PROJECTS_KEY), before);
});

test('跨窗口更新、存储中断或损坏时保留原内容', () => {
  const storage = memory();
  const first = library(storage);
  first.save('A', design());
  const second = library(storage);
  first.overwrite('A', design('north'));
  assert.throws(() => second.overwrite('A', design()), /其他窗口/);
  assert.throws(() => second.open('A'), /其他窗口/);
  assert.deepEqual(library(storage).open('A'), design('north'));
  const blocked = library({ ...storage, setItem() { throw new Error('quota'); } });
  assert.throws(() => blocked.remove('A'), /保存失败/);
  assert.deepEqual(blocked.open('A'), design('north'));
  assert.throws(() => library({ getItem() { throw new Error('denied'); } }), /存储权限/);
  for (const bad of ['{', '{}', '[null]', '[{"name":"A","updatedAt":1,"snapshot":{}}]']) {
    storage.setItem(PROJECTS_KEY, bad);
    assert.throws(() => library(storage), /数据损坏/);
    assert.equal(storage.getItem(PROJECTS_KEY), bad);
  }
});

test('对比基于各自几何、原始温度曲线、投料计划、报价和选购项重新计算', () => {
  const a = design();
  const b = design('dongbei');
  b.params.prices = { ...b.params.prices, brick: 1.22, fuelPrice: 0, stoveDoor: 0, transport: 200.01 };
  b.params.optionalItems.summerMat = false;
  b.calibration = createCalibration(b.params, [{ time: '08:00', surface: 100, room: 80 }]);
  b.cost = 1;
  const r = compute(b.params, derive(b.params));
  const result = projectMetrics(b);
  assert.equal(result.surface, r.sim.statK.avg);
  assert.equal(result.indoor, r.sim.statR.avg);
  assert.equal(result.brick, r.bom.find(row => row.key === 'brick').qty);
  assert.equal(result.perSeason, b.params.burns * b.params.feedKg * 180);
  assert.equal(result.costSeason, 0);
  assert.equal(result.total, r.cost.total);
  assert.equal(result.extra, r.bom.find(row => row.key === 'bedding').amount);
  assert.equal(result.unquoted, 1);
  assert.equal(result.pending, '灰坑门');
  assert.equal(projectMetrics(a).unquoted, 2);
  assert.equal(projectMetrics(design('elder')).unquoted, 3);
});

test('采暖季成本舍入半分时对比表与造价估算一致', () => {
  const a = design();
  Object.assign(a.params, { climate: 'jianghuai', burns: 1, feedKg: 11.5 });
  a.params.prices.fuelPrice = 0.51;
  assert.equal(projectMetrics(a).costSeason, 557.18);
  assert.match(comparisonHTML(a, []), /557\.18/);
});

test('多列对比以当前方案为基准，金额按分显示差值，名称只作文本', () => {
  const a = design(), b = design(), c = design();
  b.params.prices.transport = 0.01;
  c.params.prices.fuelPrice = 0;
  const html = comparisonHTML(a, [{ name: '<b>方案</b>', snapshot: b }, { name: 'C', snapshot: c }]);
  assert.match(html, /&lt;b&gt;方案&lt;\/b&gt;/);
  assert.match(html, /data-metric="total".*?<small>\+0\.01<\/small>/);
  assert.match(html, /<small>-750\.00<\/small>/);
  assert.doesNotMatch(html, /NaN|Infinity|undefined|<small>[+-]0\.00<\/small>/);
});

test('只看差异保留左右镜像与门窗实际位置，自动避让按最终落点比较', () => {
  const a = design(), mirror = design(), openings = design();
  mirror.params.stoveSide = 'right';
  Object.assign(openings.params, { doorOffset: 4.5, windowOffset: 2.1 });
  const html = comparisonHTML(a, [
    { name: '镜像', snapshot: mirror }, { name: '门窗移位', snapshot: openings },
  ], { differencesOnly: true });
  assert.match(html, /data-metric="layout".*左端.*右端/);
  assert.match(html, /data-metric="door".*右墙 · 距前端 0\.6 · 宽 0\.9/);
  assert.match(html, /data-metric="window".*后墙 · 距右端 0 · 1\.5 × 1\.2/);
  assert.doesNotMatch(html, /data-metric="(?:climate|room|total|surface)"/);
  Object.assign(openings.params, { doorW: 1.5, roomL: 2.4, roomW: 2.2, windowW: 2.3, kangW: 2.2, kangL: 2 });
  assert.equal(projectMetrics(openings).door, '未布置');
});

test('切换差异筛选可复用同一份设计，改价后重新计算，指标相同时提供提示', () => {
  const a = design(), b = design();
  const settings = { differencesOnly: true, cache: new Map() };
  const compare = () => comparisonHTML(a, [{ name: '备份', snapshot: b }], settings);
  b.calibration = createCalibration(b.params, [{ time: '08:00', room: 12 }]);
  assert.match(compare(), /均与当前方案一致/);
  assert.equal(settings.cache.size, 1);
  b.params.prices.transport += 0.01;
  const html = compare();
  assert.deepEqual([...html.matchAll(/data-metric="(\w+)"/g)].map(m => m[1]), ['transport', 'total']);
  assert.match(html, /<small>\+0\.01<\/small>/);
  settings.differencesOnly = false;
  assert.match(compare(), /data-metric="room"/);
  assert.equal(settings.cache.size, 2);
});
