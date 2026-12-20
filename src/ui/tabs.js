import { bindTemperatureCharts } from '../charts.js';
import { openCalibration } from '../calibration.js';
import { STEPS } from '../steps.js';
import { $, $$, toast } from './dom.js';
import { download } from './files.js';
import { tabOverview, updateOverviewPrices } from './overview.js';
import { tabChecks } from './checks.js';
import { initQuotes, tabBom } from './quotes.js';
import { initDrawings, tabDraw } from './drawings.js';
import { tabSteps } from './stepPanel.js';
import { tabSeason, tabLocal } from './guide.js';

// 每个页签只保留最近一次的节点。只挂载当前页，防止隐藏的图纸、表格参与布局。
const panels = {
  overview: { html: tabOverview, deps: s => [s.r.sim, s.calibration, s.p.slabType, s.siteRecords] },
  checks: { html: tabChecks, deps: s => [s.r.checks, s.siteRecords] },
  bom: { html: tabBom, deps: s => [s.r.cost] },
  draw: { html: tabDraw, deps: s => [s.g, s.p.slabType] },
  steps: { html: tabSteps, deps: s => [s.step, s.done, s.build.on, s.p.climate, s.p.stovePos, s.p.stoveKind, s.p.existingStove] },
  season: { html: tabSeason, deps: (s, scene) => [
    scene?.state.season ?? s.season, s.build.on, s.p.climate, s.p.feedKg, s.p.burnH, s.p.burns,
  ] },
  local: { html: tabLocal, deps: s => [s.p.climate, s.p.wallT, s.g.roomWallT] },
};

export function initTabs(state, scene3d, updates, saveStore) {
  const body = $('#tabBody');
  const nav = $('#tabs');
  const buttons = $$('[data-tab]', nav);
  const cache = new Map();
  let active, scrolled = false;
  // 未滚动时避免在刚挂载大量 SVG 后写 scrollTop，浏览器可以合并布局。
  body.addEventListener('scroll', () => { scrolled = body.scrollTop > 0; });

  function renderTab() {
    const { tab, r, p } = state;
    const panel = panels[tab];
    const deps = panel.deps(state, scene3d);
    let entry = cache.get(tab);
    if (!entry || deps.some((value, i) => value !== entry.deps[i])) {
      const root = document.createElement('div');
      root.innerHTML = panel.html(state, scene3d);
      if (tab === 'overview') bindTemperatureCharts(root, r, p, entry?.root);
      entry = { root, deps, cost: r.cost };
      cache.set(tab, entry);
    } else if (tab === 'overview' && entry.cost !== r.cost) {
      updateOverviewPrices(entry.root, r);
      entry.cost = r.cost;
    }
    if (tab !== active && scrolled) {
      body.scrollTop = 0;
      scrolled = false;
    }
    if (body.firstElementChild !== entry.root) body.replaceChildren(entry.root);
    if (tab === active) return;
    active = tab;
    for (const b of buttons) {
      const selected = b.dataset.tab === tab;
      b.classList.toggle('active', selected);
      b.setAttribute('aria-selected', selected);
      b.tabIndex = selected ? 0 : -1;
      if (selected) body.setAttribute('aria-labelledby', b.id);
    }
  }

  function select(tab, focus = false) {
    const button = buttons.find(b => b.dataset.tab === tab);
    if (!button) return;
    const changed = state.tab !== tab;
    state.tab = tab;
    // 切页和提交待处理输入合并，避免用旧结果绘制新页。
    if (updates.pending) updates.flush();
    else renderTab();
    if (focus) {
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    if (changed && matchMedia('(max-width: 1040px)').matches) {
      const pane = $('.side.right');
      if (pane.getBoundingClientRect().top < 0) pane.scrollIntoView({ block: 'start' });
    }
  }

  buttons.forEach((b, i) => {
    b.id = 'tab-' + b.dataset.tab;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', body.id);
    b.addEventListener('click', () => select(b.dataset.tab));
    b.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const n = buttons.length;
      const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 };
      if (!Object.hasOwn(next, e.key)) return;
      e.preventDefault();
      select(buttons[next[e.key]].dataset.tab, true);
    });
  });

  function bindActions({ lesson, exportAs, syncForm }) {
    const showSheet = initDrawings(state, updates, exportAs);
    const openQuotes = initQuotes(state, updates, syncForm);
    body.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const { jump, sheet, season, step } = b.dataset;
      if (jump) select(jump, true);
      else if (sheet) showSheet(sheet);
      else if (season) {
        lesson.setSeason(season);
        $('.seasonbtn.active', body)?.focus({ preventScroll: true });
      } else if (step !== undefined) lesson.selectStep(Number(step));
      else if (b.id === 'btnBuildInline') lesson.toggleBuild();
      else if (b.id === 'editQuotes') openQuotes();
      else if (b.id === 'saveEstimate') exportAs('csv');
      else if (b.id === 'btnCalibrate') {
        updates.flush();
        openCalibration($('#calibrationDialog'), state, data => {
          state.calibration = data;
          saveStore();
          renderTab();
          toast(data ? '已更新本方案的测温记录' : '已清除本方案的测温记录');
        }, download);
      }
    });
    body.addEventListener('change', e => {
      if (e.target.id !== 'stepDone') return;
      const { id } = STEPS[state.step];
      const done = e.target.checked;
      if (done) state.done.add(id);
      else state.done.delete(id);
      const card = $(`[data-step="${state.step}"]`, body);
      card.classList.toggle('done', done);
      $('.no', card).textContent = done ? '✓' : state.step + 1;
      saveStore();
    });
    return showSheet;
  }

  return { renderTab, bindActions, select };
}
