import { derive } from './geom.js';
import { compute, reprice } from './calc.js';

// 同一帧内的修改按影响范围合并，未分类的新参数默认重建几何。
const PRICE = 1, THERMAL = 2, GEOMETRY = 3;
const thermalFields = new Set(['climate', 'envelope', 'outdoorT', 'outSwing', 'indoorT', 'ach',
  'fuel', 'feedKg', 'burnH', 'burns', 'surfT']);

function scope(key) {
  if (key === 'slabType' || key === 'optionalItems' || key === 'prices' || key.startsWith('prices.')) return PRICE;
  return thermalFields.has(key) ? THERMAL : GEOMETRY;
}

export function createUpdates(state, render, clock = window) {
  let pending = 0, timer = null, frame = null;

  function flush() {
    if (!pending) return;
    if (timer !== null) clock.clearTimeout(timer);
    if (frame !== null) clock.cancelAnimationFrame(frame);
    timer = frame = null;
    const geometry = !state.g || pending === GEOMETRY;
    const simulation = geometry || !state.r || pending >= THERMAL;
    pending = 0;

    if (geometry) state.g = derive(state.p);
    state.r = simulation ? compute(state.p, state.g) : reprice(state.p, state.g, state.r);
    render({ geometry, simulation });
  }

  function scheduleFrame() {
    if (timer !== null) clock.clearTimeout(timer);
    timer = null;
    if (pending && frame === null) frame = clock.requestAnimationFrame(flush);
  }

  function change(key, dragging = false) {
    pending = Math.max(pending, scope(key));
    // 拖动时表单立即跟手，模型定期预览。松手、单次编辑在下一帧提交。
    if (!dragging) scheduleFrame();
    else if (timer === null && frame === null) {
      timer = clock.setTimeout(scheduleFrame, pending === GEOMETRY ? 100 : 50);
    }
  }

  function refresh(rebuild = true) {
    pending = Math.max(pending, rebuild ? GEOMETRY : THERMAL);
    flush();
  }

  return { change, finish: scheduleFrame, flush, refresh, get pending() { return !!pending; } };
}
