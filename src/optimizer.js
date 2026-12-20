import { compute, FEED_KG_RANGE, matchFuel } from './calc.js';
import { derive } from './geom.js';
import { FIELDS } from './params.js';
import { stoveAlternatives, stoveFit } from './stove.js';

// 仅在查看方案或主动打开检查表时试算。候选参数不会写进草稿、测温记录或备选灶台。
const warnings = r => r.checks.filter(c => c.level === 'warn');
const sameOrFewer = (next, before) => next.every(w => before.includes(w));
const geometryKeys = new Set(['kangW', 'autoKang', 'stoveL', 'stoveW', 'stoveSide', 'stoveFacing', 'furnitureSide']);
const stoveKeys = new Set(['stoveL', 'stoveW', 'stoveSide', 'stoveFacing']);

function layouts(p, g) {
  const trials = [];
  const fit = stoveFit(p, g);
  const width = Math.min(g.maxKangW, p.kangW);
  function tryLayout(changes) {
    const patch = Object.fromEntries(Object.entries(changes).filter(([key, value]) => p[key] !== value));
    const keys = Object.keys(patch);
    if (keys.some(k => !geometryKeys.has(k) || (p.existingStove && stoveKeys.has(k)))) return;
    if (trials.some(t => Object.keys(t.patch).length === keys.length && keys.every(k => t.patch[k] === patch[k]))) return;
    const next = { ...p, ...patch };
    const test = keys.length ? derive(next) : g;
    if (stoveFit(next, test).conflicts.length || test.smokePauseReason || test.stoveShift || next.kangW > test.maxKangW) return;
    if (!sameOrFewer(test.warnings.filter(w => !w.startsWith('室外灶模型中')), g.warnings)) return;
    if (test.living && !sameOrFewer(test.living.notes, g.living.notes)) return;
    trials.push({ patch, p: next, g: test });
  }

  const base = { kangW: width };
  tryLayout(base);
  if (fit.conflicts.length || width !== p.kangW) {
    const resized = { ...p, ...base };
    for (const { patch } of stoveAlternatives(resized, width === p.kangW ? g : derive(resized))) {
      tryLayout({ ...base, ...patch });
    }
  }
  // 前墙开门时，按原门宽再给门扇试留空间。始终保留指定的门位和门宽。
  if (!g.layout.door || g.layoutWarnings.some(w => w.includes('房门开启范围'))) {
    const kangW = +(g.layout.roomW - p.doorW).toFixed(2);
    if (kangW >= FIELDS.get('kangW').min && kangW < width) {
      tryLayout({ kangW, ...(fit.overflow ? { autoKang: true } : {}) });
    }
  }
  if (g.living?.notes.length && !fit.conflicts.length) {
    // 不移走任何家具，也不把实景关掉来消除通道提示。
    for (const furnitureSide of ['auto', 'start', 'end']) tryLayout({ ...base, furnitureSide });
    const field = FIELDS.get('kangW');
    for (let i = 1; i <= 4; i++) {
      const kangW = +(width - i * field.nudge).toFixed(2);
      if (kangW < field.min || trials.some(t => !t.g.living.notes.length)) break;
      tryLayout({ kangW });
    }
  }
  return trials;
}

// 此处只改变模型中的假设，保留燃料种类、每天次数、目标、气候、保温和通风条件。
function* simulations(p, g, r) {
  const { min, max, step } = FEED_KG_RANGE;
  const near = matchFuel(p, g, r).feedKg;
  const inputs = new Set([near, p.feedKg]);
  for (let i = 1; i <= 6; i++) {
    for (const v of [near, p.feedKg]) {
      inputs.add(v + step * i);
      inputs.add(v - step * i);
    }
  }
  for (const feedKg of inputs) {
    if (feedKg >= min && feedKg <= max && feedKg !== p.feedKg) yield { feedKg };
  }
  const hour = FIELDS.get('burnH');
  for (const n of [-1, 1, -2, 2]) {
    const burnH = p.burnH + n * hour.step;
    if (burnH < hour.min || burnH > hour.max) continue;
    yield { burnH };
    for (const feedKg of [p.feedKg - step, p.feedKg + step]) {
      if (feedKg >= min && feedKg <= max) yield { burnH, feedKg };
    }
  }
}

export function findOptimization({ p, g, r }) {
  const before = warnings(r);
  if (!before.length) return null;
  const original = new Map(before.map(c => [c.title, c]));
  const oldSites = r.checks.filter(c => c.level === 'site').map(c => c.title);
  let best = null;

  function evaluate(patch, next, test, result) {
    const left = warnings(result);
    if (left.length >= before.length || (best && left.length > best.left.length)) return;
    // 不能用新的问题换掉原有问题，未达标的读数也不允许偏离得更远。
    if (left.some(c => !original.has(c.title) || (c.metric && c.metric.gap > original.get(c.title).metric.gap + 1e-8))) return;
    if (result.checks.some(c => c.title === '燃烧时段重叠') && !r.checks.some(c => c.title === '燃烧时段重叠')) return;
    const sites = result.checks.filter(c => c.level === 'site').map(c => c.title);
    if (sites.length !== oldSites.length || !sameOrFewer(sites, oldSites)) return;
    const changed = Object.keys(patch);
    const tempGap = Math.abs(result.sim.statK.avg - p.surfT);
    // 优先解决更多项，然后少改设计。条件相同时尽量接近用户设置的目标均温。
    const score = [left.length, changed.length, changed.filter(k => stoveKeys.has(k)).length,
      Math.abs(test.kangL - g.kangL) + Math.abs(next.kangW - p.kangW), tempGap, Math.abs(next.feedKg - p.feedKg)];
    if (best) {
      const i = score.findIndex((n, j) => Math.abs(n - best.score[j]) > 1e-8);
      if (i === -1 || score[i] > best.score[i]) return;
    }
    const fixed = before.filter(c => !left.some(other => other.title === c.title));
    best = { patch, before, fixed, left, after: { p: next, g: test, r: result }, score };
  }

  for (const trial of layouts(p, g)) {
    const result = Object.keys(trial.patch).length ? compute(trial.p, trial.g) : r;
    const pending = warnings(result);
    if (result !== r) evaluate(trial.patch, trial.p, trial.g, result);
    if (!pending.some(c => c.metric) || pending.some(c => !c.metric && !original.has(c.title))) continue;
    // 烟口、烟囱等构造问题保留给现场复核，避免用模拟量掩盖尺寸问题。
    if (pending.some(c => !c.metric && c.title !== '家具与通道试摆')) continue;
    if (trial.g.living?.notes.length && Object.keys(trial.patch).length && trial.g.living.notes.length >= (g.living?.notes.length ?? 0)) continue;
    for (const sim of simulations(trial.p, trial.g, result)) {
      if (best && !best.left.length && Object.keys(best.patch).length < Object.keys(trial.patch).length + Object.keys(sim).length) continue;
      const next = { ...trial.p, ...sim };
      evaluate({ ...trial.patch, ...sim }, next, trial.g, compute(next, trial.g));
    }
  }
  return best;
}
