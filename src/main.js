// 入口只负责装配各模块、提交设计变更和恢复分享链接。
import { loadParams } from './params.js';
import { loadState, saveState } from './session.js';
import { createUpdates } from './updates.js';
import { renderFallback } from './ui/drawings.js';
import { $, $$, toast } from './ui/dom.js';
import { initForm } from './ui/form.js';
import { initQuick } from './ui/quick.js';
import { createScene, initToolbar } from './ui/toolbar.js';
import { initLesson } from './ui/lesson.js';
import { initFiles } from './ui/files.js';
import { initPrint } from './ui/print.js';
import { initTabs } from './ui/tabs.js';
import { renderWarnings } from './ui/checks.js';

function init() {
  const state = loadState(toast);
  const updates = createUpdates(state, render);
  const { syncForm, applyDimension, change, revealField } = initForm(state, updates);
  const scene3d = createScene();
  const tabs = initTabs(state, scene3d, updates, saveStore);
  const toolbar = scene3d && initToolbar(state, scene3d, applyDimension, key => lesson.setSeason(key));
  const lesson = initLesson(state, scene3d, toolbar, tabs.renderTab, saveStore);
  const { exportAs, openProjects } = initFiles(state, scene3d, updates, syncForm, lesson.pauseBuild, () => quick.showResult());
  const showSheet = tabs.bindActions({ lesson, exportAs, syncForm });
  const quick = initQuick({ state, updates, change, revealField, scene3d, toolbar, lesson, tabs, showSheet, openProjects });
  initPrint(state, updates);

  function saveStore() {
    $('#storageWarning').hidden = saveState(state);
  }

  function render({ geometry, simulation }) {
    saveStore();
    if (geometry && scene3d) {
      scene3d.build(state.p, state.g, state.r.sim.statK.avg);
      toolbar.rebuild();
      lesson.restoreStep();
      toolbar.syncSceneControls();
    } else if (geometry) {
      renderFallback(state);
    } else if (simulation && scene3d) {
      scene3d.updateSimulation(state.r.sim.statK.avg);
      if (scene3d.state.heat) toolbar.updateHeatNow();
    }
    if (simulation) renderWarnings(state, geometry);
    if (quick.active) quick.render();
    else tabs.renderTab();
  }

  function applyHash(initial = false) {
    const q = new URLSearchParams(location.hash.slice(1));
    if (!initial && location.hash) quick.openFull();
    let changed = false;
    if (q.has('p')) {
      let params;
      try { params = JSON.parse(q.get('p')); }
      catch { toast('链接中的设计参数无效，已保留当前方案'); }
      if (params && typeof params === 'object' && !Array.isArray(params)) {
        state.p = loadParams(params, state.p);
        state.otherStove = null;
        state.stoveReadings = {};
        state.siteRecords = {};
        state.otherSiteRecords = {};
        syncForm();
        changed = true;
      }
    }
    const tab = q.get('tab');
    if (tab && $$('#tabs button').some(b => b.dataset.tab === tab)) state.tab = tab;
    if (initial || changed) updates.refresh();
    else updates.flush();
    if (!location.hash) return;
    if (q.has('season')) lesson.setSeason(q.get('season'), true);
    toolbar?.applyViewHash(q);
    if (q.has('step') && /^\d+$/.test(q.get('step'))) lesson.gotoStep(Number(q.get('step')));
    toolbar?.syncSceneControls();
    tabs.renderTab();
  }

  scene3d?.setState({ season: state.season, fire: state.season === 'winter' });
  applyHash(true);
  window.__kang = { state, scene3d, gotoStep: lesson.gotoStep, refresh: updates.refresh, setSeason: lesson.setSeason };
  window.addEventListener('hashchange', () => applyHash());
  window.addEventListener('pagehide', () => { if (updates.pending) saveStore(); });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
