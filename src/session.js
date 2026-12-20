import { DEFAULTS, SEASONS } from './geom.js';
import { loadParams, importDesign } from './params.js';
import { normalizeCalibration } from './calibration.js';
import { STEPS } from './steps.js';
import { stoveSetup, stoveReadings } from './appliances.js';
import { normalizeSiteRecords } from './siteRecords.js';

const STORE_KEY = 'huokang-designer-v1';

function completedSteps(done) {
  return Array.isArray(done) ? STEPS.map(step => step.id).filter(id => done.includes(id)) : [];
}

export function normalizeSnapshot(data) {
  const params = importDesign(data);
  return { params, stoveReadings: stoveReadings(params, data.stoveReadings), siteRecords: normalizeSiteRecords(data.siteRecords), calibration: normalizeCalibration(data.calibration), done: completedSteps(data.done) };
}

export function loadState(notify) {
  const state = {
    p: structuredClone(DEFAULTS),
    siteRecords: {}, otherSiteRecords: {}, stoveReadings: {},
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
      // 另一套试排只留在本地工作草稿中，分享和导出只包含已选方案。
      if (s.otherStove?.existingStove === !state.p.existingStove) {
        state.otherStove = stoveSetup(loadParams(s.otherStove));
      }
      state.stoveReadings = stoveReadings(state.p.existingStove ? state.p : state.otherStove, s.stoveReadings);
      try {
        state.siteRecords = normalizeSiteRecords(s.siteRecords);
        if (state.otherStove) state.otherSiteRecords = normalizeSiteRecords(s.otherSiteRecords);
      } catch { notify('现场核对记录格式异常，请对照备份复核'); }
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
    localStorage.setItem(STORE_KEY, JSON.stringify({ p: state.p, siteRecords: state.siteRecords, stoveReadings: state.stoveReadings,
      otherSiteRecords: state.otherSiteRecords, otherStove: state.otherStove, calibration: state.calibration, done: [...state.done], season: state.season }));
    return true;
  } catch {
    return false;
  }
}
