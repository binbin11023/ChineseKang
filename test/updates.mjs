import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, derive } from '../src/geom.js';
import { compute } from '../src/calc.js';
import { createUpdates } from '../src/updates.js';

function setup() {
  const state = { p: structuredClone(DEFAULTS) };
  const renders = [];
  const frames = new Set(), timers = new Set();
  const schedule = queue => callback => {
    queue.add(callback);
    return callback;
  };
  const run = queue => {
    for (const callback of [...queue]) {
      queue.delete(callback);
      callback();
    }
  };
  const updates = createUpdates(state, flags => renders.push(flags), {
    requestAnimationFrame: schedule(frames),
    cancelAnimationFrame: fn => frames.delete(fn),
    setTimeout: schedule(timers),
    clearTimeout: fn => timers.delete(fn),
  });
  updates.refresh();
  renders.length = 0;
  return { state, updates, frames, timers, renders, run };
}

test('持续拖动定期预览，在下一帧应用本轮最后一个值，松手提前提交尾值', () => {
  const { state, updates, frames, timers, renders, run } = setup();
  const previous = state.g;
  for (let i = 0; i < 30; i++) {
    state.p.roomL = 3 + i / 10;
    updates.change('roomL', true);
  }
  assert.equal(state.g, previous);
  assert.equal(timers.size, 1);
  run(timers);
  assert.equal(frames.size, 1);
  run(frames);
  assert.equal(state.g.layout.roomL, 5.9);
  state.p.roomL = 4;
  updates.change('roomL', true);
  updates.finish();
  assert.equal(timers.size, 0);
  run(frames);
  assert.equal(state.g.layout.roomL, 4);
  assert.equal(renders.length, 2);
  assert.equal(updates.pending, false);
});

test('报价、热工、几何依次扩大刷新范围，同一帧只计算一次', () => {
  const { state, updates, frames, renders, run } = setup();
  const { g, r } = state;
  state.p.prices.brick = 2;
  updates.change('prices.brick');
  state.p.slabType = 'precast';
  updates.change('slabType');
  run(frames);
  assert.equal(state.g, g);
  assert.equal(state.r.sim, r.sim);
  assert.deepEqual(state.r, compute(state.p, g));

  state.p.feedKg = 5;
  updates.change('feedKg', true);
  state.p.prices.fuelPrice = 0;
  updates.change('prices.fuelPrice');
  run(frames);
  assert.equal(state.g, g);
  assert.notEqual(state.r.sim, r.sim);
  assert.deepEqual(state.r, compute(state.p, g));

  state.p.roomW = 3;
  updates.change('roomW', true);
  state.p.indoorT = 17;
  updates.change('indoorT');
  updates.change('prices');
  assert.equal(frames.size, 1);
  run(frames);
  assert.deepEqual(state.g, derive(state.p));
  assert.deepEqual(renders, [
    { geometry: false, simulation: false },
    { geometry: false, simulation: true },
    { geometry: true, simulation: true },
  ]);
});

test('保存、打印或更换方案时可立即提交，旧的定时任务不会再执行', () => {
  const { state, updates, frames, timers, renders, run } = setup();
  state.p.roomL = 4.6;
  updates.change('roomL', true);
  updates.flush();
  assert.equal(state.g.layout.roomL, 4.6);
  assert.equal(timers.size, 0);
  updates.flush();
  state.p.kangW = 1.6;
  updates.change('kangW');
  updates.refresh(false);
  assert.equal(state.g.kangW, 1.6);
  assert.equal(frames.size, 0);
  updates.change('prices');
  state.p = structuredClone(DEFAULTS);
  updates.refresh();
  run(timers);
  run(frames);
  assert.equal(renders.length, 3);
  assert.deepEqual(state.g, derive(DEFAULTS));
  assert.deepEqual(state.r, compute(DEFAULTS, state.g));
});
