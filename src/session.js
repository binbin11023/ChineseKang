import { DEFAULTS, SEASONS } from './geom.js';
import { loadParams, importDesign } from './params.js';
import { normalizeCalibration } from './calibration.js';
import { STEPS } from './steps.js';

const STORE_KEY = 'huokang-designer-v1';

function completedSteps(done) {
  return Array.isArray(done) ? STEPS.map(step => step.id).filter(id => done.includes(id)) : [];
}

export function normalizeSnapshot(data) {
  return { params: importDesign(data), calibration: normalizeCalibration(data.calibration), done: completedSteps(data.done) };
}

export function loadState(notify) {
  const state = {
    p: structuredClone(DEFAULTS),
    calibration: null,
    g: null, r: null,
    tab: 'overview',
    step: -1,
    done: new Set(),
    season: 'winter',
    build: { on: false, playing: false, timer: null },
  };
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (s && s.p) {
      state.p = loadParams(s.p);
      state.done = new Set(completedSteps(s.done));
      if (typeof s.season === 'string' && Object.hasOwn(SEASONS, s.season)) state.season = s.season;
      try { state.calibration = normalizeCalibration(s.calibration); }
      catch { notify('测温记录格式异常，仅恢复了设计参数'); }
    }
  } catch { /* 忽略 */ }
  return state;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ p: state.p, calibration: state.calibration, done: [...state.done], season: state.season }));
    return true;
  } catch {
    return false;
  }
}
