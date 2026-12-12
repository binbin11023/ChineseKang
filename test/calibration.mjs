import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULTS, derive } from '../src/geom.js';
import { compute, matchFuel } from '../src/calc.js';
import { analyzeCalibration, calibrationSummary, createCalibration, measurementCSV, normalizeCalibration, parseMeasurements } from '../src/calibration.js';

function sampleState(text) {
  const p = structuredClone(DEFAULTS);
  const sim = { startTk: 30, startTr: 15, Tk: Array(1440).fill(30), Tr: Array(1440).fill(15) };
  return { p, r: { sim }, calibration: text ? createCalibration(p, parseMeasurements(text)) : null };
}

test('CSV 表头、带引号的数值、空列和乱序日期按本地时刻解析', () => {
  const values = parseMeasurements('\uFEFF"室温(℃)","时刻","炕面温度"\r\n"-1.5",2024/3/1 0:02,\r\n,2024-02-29T23:59:00,31.5\r\n');
  assert.deepEqual(values, [
    { time: '2024-02-29 23:59', surface: 31.5, room: null },
    { time: '2024-03-01 00:02', surface: null, room: -1.5 },
  ]);
  assert.deepEqual(parseMeasurements('time\troom\n9:00\t0'), [{ time: '09:00', surface: null, room: 0 }]);
  assert.deepEqual(parseMeasurements('8:30，31\n09:20,,16'), [
    { time: '08:30', surface: 31, room: null }, { time: '09:20', surface: null, room: 16 },
  ]);
});

test('缺测、重复、无效日期、异常温度和不明确的列均会报错', () => {
  for (const line of ['', '24:00,2', '08:60,3', '01:00:10,3', '2025-02-29 09:00,4', '08:00,,', '08:00,NaN',
    '08:00,Infinity', '08:00,201', '08:00,<svg>', '08:00,0x23', '08:00,30,20,5',
    '时刻,炕面,炕面\n08:00,20,12', '时间,备注\n08:00,12', 'time,room,surface\n06:00,15',
    '8:00,30\n08:00,35', '2026-01-01 08:00,20\n09:00,23']) {
    assert.throws(() => parseMeasurements(line), Error, line);
  }
  assert.throws(() => parseMeasurements('时刻,炕面\n08:00,20\n08:01,高温'), /第 3 行/);
  assert.throws(() => createCalibration(DEFAULTS, Array(2881)), /2880/);
});

test('粘贴和文件载入遇到空行仍按原始行号提示错误', () => {
  const prefix = '\uFEFF\r\n时刻,炕面,室温\r\n06:00,30,20\r\n  \r\n';
  assert.throws(() => parseMeasurements(prefix + '07:00,32,无'), /第 5 行室温读数无效/);
  assert.throws(() => parseMeasurements(prefix + '07:00,32'), /第 5 行列数不符/);
  assert.throws(() => parseMeasurements(prefix + '06:00,,15'), /第 5 行时刻重复/);
  assert.throws(() => parseMeasurements('\n\n25:01,12'), /第 3 行时刻无效/);
});

test('无数据不显示预测修正，样本少时可保存、仅显示实测和原始预测', () => {
  assert.equal(calibrationSummary(sampleState()), '');
  assert.equal(normalizeCalibration(null), null);
  assert.equal(normalizeCalibration(undefined), null);
  const state = sampleState('0:00,29\n0:01,31\n0:02,32');
  const result = analyzeCalibration(state);
  assert.equal(result.status, 'insufficient');
  assert.equal(result.surface.count, 3);
  assert.equal(result.surface.points[1].raw, 30);
  assert.equal(result.surface.offset, null);
  assert.equal(result.surface.corrected, null);
  assert.equal(result.room.count, 0);
  assert.doesNotMatch(calibrationSummary(state), /MAE|RMSE|NaN|undefined/);
});

test('原始和校准误差仅按留出时段计算，改变验证值不影响拟合温差', () => {
  const state = sampleState('20:00,31\n7:00,31\n08:00,33\n21:00,35');
  const { surface: c } = analyzeCalibration(state);
  assert.equal(c.fitCount, 2);
  assert.equal(c.testCount, 2);
  assert.equal(c.offset, 2);
  assert.equal(c.dayMean, 30);
  assert.equal(c.adjustedMean, 32);
  assert.deepEqual(c.points.map(p => p.validation), [false, false, true, true]);
  assert.deepEqual(c.raw, { mae: 3, rmse: Math.sqrt(13), bias: -3 });
  assert.deepEqual(c.corrected, { mae: 2, rmse: Math.sqrt(5), bias: -1 });
  assert.match(calibrationSummary(state), /修正 \+2.0 ℃/);
  state.calibration.samples[2].surface = 26;
  state.calibration.samples[3].surface = 27;
  const { surface: other } = analyzeCalibration(state);
  assert.equal(other.offset, c.offset);
  assert.ok(other.corrected.mae > other.raw.mae);
  assert.match(calibrationSummary(state), /平均绝对误差增大/);
});

test('测温空表不预填读数，测温 CSV 往返保留空列和零值', () => {
  const blank = measurementCSV();
  assert.match(blank, /06:00,,\r\n/);
  const readings = parseMeasurements('06:00,,0\n09:00,31,\n12:00,29.5,12');
  assert.deepEqual(parseMeasurements(measurementCSV(readings)), readings);
});

test('接近零的读数导出为科学计数法后可再次载入，非法和超范围指数仍拒绝', () => {
  const samples = parseMeasurements('06:00,0.0000001,-0.00000005');
  const file = measurementCSV(samples);
  assert.match(file, /1e-7,-5e-8/);
  assert.deepEqual(parseMeasurements(file), samples);
  for (const value of ['5e', 'e2', '2e3', '-11e1', '1e999']) {
    assert.throws(() => parseMeasurements(`06:00,${value}`), /读数无效/);
  }
});

test('两项温度按各自有效时刻独立拟合，跨午夜按同一日模型读取', () => {
  const state = sampleState('2026-12-01 23:59,30,14\n2026-12-02 00:00,,12\n2026-12-02 00:01,31,13\n2026-12-02 00:02,32,10\n2026-12-02 00:03,,11');
  state.r.sim.Tr[1438] = 16;
  state.r.sim.startTr = 13;
  const r = analyzeCalibration(state);
  assert.equal(r.status, 'ready');
  assert.equal(r.count, 5);
  assert.equal(r.surface.count, 3);
  assert.equal(r.surface.offset, null);
  assert.equal(r.room.fitCount, 3);
  assert.equal(r.room.testCount, 2);
  assert.equal(r.room.offset, -5 / 3);
  assert.equal(r.room.points[0].raw, 16);
  assert.equal(r.room.points[1].raw, 13);
});

test('JSON 往返只保留原方案和观测记录，拒绝异常导入', () => {
  const { calibration: source } = sampleState('0:00,29\n12:30,22,15');
  assert.equal(source.basis.prices, undefined);
  const restored = normalizeCalibration(JSON.parse(JSON.stringify({ ...source, offset: 500 })));
  assert.deepEqual(restored, source);
  restored.samples[0].surface = 20;
  assert.equal(source.samples[0].surface, 29);
  for (const invalid of [false, {}, { ...source, version: 2 }, { ...source, basis: {} },
    { ...source, basis: { ...source.basis, feedKg: 0 } }, { ...source, samples: [] },
    { ...source, samples: [{ time: '08:00', room: '12' }] },
    { ...source, samples: [{ time: '08:00', room: NaN }] }]) {
    assert.throws(() => normalizeCalibration(invalid));
  }
});

test('仅修改价格不影响结果，设计变化后停止展示原校准值，重新关联才恢复', () => {
  const state = sampleState('08:00,25\n09:00,30\n12:00,42\n14:00,33');
  state.p.prices.brick = 0;
  state.p.optionalItems.summerMat = false;
  assert.equal(analyzeCalibration(state).status, 'ready');
  state.p.burns = 3;
  assert.deepEqual(analyzeCalibration(state), { status: 'stale', count: 4 });
  assert.doesNotMatch(calibrationSummary(state), /修正|RMSE/);
  state.calibration = createCalibration(state.p, state.calibration.samples);
  assert.equal(analyzeCalibration(state).status, 'ready');
});

test('在真实模型上校准不改动原始曲线、校验、报价和燃料匹配', () => {
  const p = structuredClone(DEFAULTS);
  const g = derive(p);
  const r = compute(p, g);
  const snapshot = structuredClone({ p, r });
  const match = matchFuel(p, g, r);
  const samples = [0, 5, 7, 12, 18, 23].map(h => ({
    time: h + ':00', surface: (h ? r.sim.Tk[h * 60 - 1] : r.sim.startTk) + 1.5,
    room: (h ? r.sim.Tr[h * 60 - 1] : r.sim.startTr) - 1,
  }));
  const report = analyzeCalibration({ p, r, calibration: createCalibration(p, samples) });
  assert.equal(report.surface.fitCount, 4);
  assert.ok(report.surface.corrected.mae < 1e-9);
  assert.ok(report.room.corrected.rmse < 1e-9);
  assert.deepEqual({ p, r }, snapshot);
  assert.deepEqual(matchFuel(p, g, r), match);
});

test('真实模型按测温瞬间读取跨天零点和 06:00 投料前后的两项温度', () => {
  const p = structuredClone(DEFAULTS);
  const r = compute(p, derive(p)), s = r.sim;
  const times = ['2026-12-01 23:59', '2026-12-02 00:00', '2026-12-02 00:01', '2026-12-02 06:00', '2026-12-02 06:01'];
  const calibration = createCalibration(p, times.map(time => ({ time, surface: 30, room: 15 })));
  const report = analyzeCalibration({ p, r, calibration });
  assert.deepEqual(report.surface.points.map(pt => pt.raw), [s.Tk[1438], s.startTk, s.Tk[0], s.Tk[359], s.Tk[360]]);
  assert.deepEqual(report.room.points.map(pt => pt.raw), [s.Tr[1438], s.startTr, s.Tr[0], s.Tr[359], s.Tr[360]]);
  assert.deepEqual(s.fire.slice(359, 361), [0, 1]);
  assert.ok(s.Tk[360] > s.Tk[359]);
  // 第一天的初值或当天末值都不能代替第 4 天零点。按零点的热平衡单独复算首分钟。
  const transfer = s.kangRoomUA * (s.startTk - s.startTr);
  const outside = p.outdoorT + p.outSwing * Math.cos(-14 / 24 * 2 * Math.PI);
  assert.equal(s.Tk[0], s.startTk - transfer * 60 / s.Ckang);
  assert.equal(s.Tr[0], s.startTr + (transfer - s.UA * (s.startTr - outside)) * 60 / s.Croom);
});
