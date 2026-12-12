import { FLUE_TYPES, SEASONS } from '../geom.js';
import { r1 } from '../calc.js';
import { DRY_IDX } from '../steps.js';
import { KangScene } from '../scene.js';
import { initDimensions } from '../dimensions.js';
import { HEAT_RANGE, heatLegendCanvas, heatScalePosition } from '../textures.js';
import { $, $$, syncRange } from './dom.js';

const LAYERS = [
  ['room', '房间'], ['kangWall', '炕墙'], ['partition', '烟道隔墙'], ['slab', '炕面板'],
  ['plaster', '找平层'], ['finish', '装饰面'], ['ins', '保温层'], ['damp', '防潮层'],
  ['stove', '灶台'], ['port', '火口'], ['kangyan', '炕沿木'], ['furniture', '家具'],
];

export function createScene() {
  const canvas = document.createElement('canvas');
  if (canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })) {
    return new KangScene($('#canvas3d'), $('#labels3d'), canvas);
  }
  for (const el of $$('.toolbar, #btnBuild, #canvas3d, #exportDlg [value=png]')) el.hidden = true;
  $('#fallbackView').hidden = false;
  return null;
}

function bindExpandedView() {
  // 仅放大工作区，继续使用原画布、测距工具和尺寸编辑对话框。
  const button = $('#btnExpandView');
  let scrollY = 0;
  function toggle() {
    const expanded = document.body.classList.toggle('expanded-view');
    button.setAttribute('aria-pressed', expanded);
    button.title = expanded ? '还原视图（Esc）' : '放大视图';
    button.setAttribute('aria-label', button.title);
    if (expanded) {
      window.scrollTo(0, 0);
      $('.stage').scrollTop = 0;
    } else window.scrollTo(0, scrollY);
    button.focus({ preventScroll: true });
  }
  button.onclick = () => {
    if (!document.body.classList.contains('expanded-view')) scrollY = window.scrollY;
    toggle();
  };
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || $('dialog[open]') || !document.body.classList.contains('expanded-view')) return;
    toggle();
  });
}

export function initToolbar(state, scene3d, applyDimension, setSeason) {
  const dimensions = initDimensions(scene3d, state, applyDimension);
  const ex = $('#explode'), exOut = $('#explodeOut'), exButton = $('#btnExplodeAnim');
  const labelsButton = $('#btnLabels');
  const heatNow = $('#heatNow'), heatMarker = $('#heatMarker');
  const views = $$('[data-view]');
  let explodeFrame = 0;
  let heatFrame = 0;
  let previousNote, previousLabels;

  function updateCanvasNote() {
    const { p, g } = state;
    const {season, fire} = scene3d.state;
    const S = SEASONS[season];
    let seasonTxt;
    if (season === 'winter') {
      seasonTxt = `冬季 · ${fire ? '点火中' : '已熄火'}`;
      if (fire && g.smokePauseReason) seasonTxt += ` · ${g.smokePauseReason}，烟气动画已暂停`;
    } else {
      const visible = scene3d.state.xray || scene3d.state.labels || !scene3d.getLayerVisible('slab');
      const ventNote = g.ventPauseReason ? `${g.ventPauseReason}，通风动画已暂停`
        : visible ? '蓝色为炕洞通风气流' : '开启透视查看通风气流';
      seasonTxt = `${S.name.split(' · ')[0]} · 停火（${ventNote}）`;
    }
    const paused = season === 'winter' ? fire && g.smokePauseReason : g.ventPauseReason;
    const note = $('#canvasNote');
    note.classList.toggle('paused', !!paused);
    note.classList.toggle('burning', fire);
    const html = `<b>${seasonTxt}</b>
      <span>${FLUE_TYPES[p.flueType].short} · ${g.stoveOut ? '室外灶' : '室内灶'} · 炕靠${g.layout.kangWallName} · ${g.nCh} 条烟道</span>
      <span class="gestures">${matchMedia('(pointer: coarse)').matches ? '单指旋转 · 双指缩放或平移' : '拖动旋转 · 滚轮缩放'}</span>`;
    if (html !== previousNote) {
      note.innerHTML = html;
      previousNote = html;
    }
  }

  function buildLayerChips() {
    const el = $('#layerChips');
    for (const [key, name] of [...LAYERS, ['chimL', '烟囱'], ['chimR', '烟囱'], ['base', '架空底板']]) {
      const chip = document.createElement('button');
      chip.className = 'chip';
      chip.textContent = name;
      chip.dataset.layer = key;
      chip.addEventListener('click', () => {
        scene3d.setLayerVisible(key, !scene3d.getLayerVisible(key));
        syncChips();
        updateCanvasNote();
      });
      el.insertBefore(chip, $('#showLayers'));
    }
    $('#btnLayers').onclick = () => {
      const panel = $('#layerPanel');
      panel.hidden = !panel.hidden;
      $('#btnLayers').setAttribute('aria-expanded', !panel.hidden);
      if (!panel.hidden) panel.scrollIntoView({ block: 'nearest' });
    };
    $('#showLayers').onclick = () => {
      scene3d.hiddenLayers.clear();
      scene3d.applyState();
      syncChips();
      updateCanvasNote();
    };
  }

  function syncChips() {
    let visible = 0, total = 0;
    for (const chip of $$('#layerChips .chip')) {
      const key = chip.dataset.layer;
      const on = scene3d.getLayerVisible(key);
      chip.hidden = !scene3d.groups[key];
      chip.disabled = !scene3d.layerAvailable(key);
      chip.className = 'chip ' + (on ? 'on' : 'off');
      chip.setAttribute('aria-pressed', on);
      if (!chip.hidden && !chip.disabled) {
        total++;
        if (on) visible++;
      }
    }
    $('#layerCount').textContent = visible + '/' + total;
    $('#showLayers').disabled = visible === total;
  }

  function syncExplosion() {
    const { explode, labels } = scene3d.state;
    dimensions.setAvailable(state.step < 0 && !state.build.on && explode === 0);
    const percent = Math.round(explode * 100);
    if (exOut.textContent !== percent + '%' || !ex.style.getPropertyValue('--fill')) {
      syncRange(ex, percent);
      exOut.textContent = percent + '%';
    }
    const action = explode > 0.5 ? '合拢' : '演示';
    if (exButton.textContent !== action) exButton.textContent = action;
    const forced = explode > 0.12;
    if (previousLabels === labels && labelsButton.disabled === forced) return;
    previousLabels = labels;
    labelsButton.classList.toggle('on', labels || forced);
    labelsButton.setAttribute('aria-pressed', labels || forced);
    labelsButton.disabled = forced;
    labelsButton.title = forced ? '展开视图自动显示标注' : '';
  }

  function syncSceneControls() {
    const s = scene3d.state;
    const heating = s.season === 'winter' && (!state.build.on || state.step >= DRY_IDX);
    for (const b of $$('#seasonSel button')) {
      b.classList.toggle('active', b.dataset.season === s.season);
      b.setAttribute('aria-pressed', b.dataset.season === s.season);
      b.disabled = state.build.on;
    }
    for (const [id, key] of [['#btnFire', 'fire'], ['#btnHeat', 'heat'], ['#btnNight', 'night'], ['#btnXray', 'xray']]) {
      $(id).classList.toggle('on', s[key]);
      $(id).setAttribute('aria-pressed', s[key]);
    }
    $('#btnFire').disabled = !heating;
    $('#btnHeat').disabled = !heating;
    $('#heatLegend').hidden = !s.heat;
    $('#btnHeatPlay').disabled = !s.heat;
    if (s.heat) updateHeatNow();
    else cancelAnimationFrame(heatFrame);
    syncExplosion();
    syncChips();
    updateCanvasNote();
  }

  function markView(name) {
    for (const b of views) {
      const selected = b.dataset.view === name;
      b.classList.toggle('active', selected);
      b.setAttribute('aria-pressed', selected);
    }
  }

  function selectView(name, instant = false) {
    scene3d.setView(name, instant);
    markView(name);
  }

  function applyCut() {
    const axis = $('#cutAxis').value;
    const size = axis === 'x' ? state.p.roomL : state.p.roomW;
    const slider = $('#cutPos');
    syncRange(slider, slider.value);
    $('#cutOut').textContent = slider.value + '%';
    const enabled = $('#cutOn').checked;
    if (enabled || scene3d.clip.on) dimensions.clearPoints();
    scene3d.setClip(enabled, axis, slider.valueAsNumber / 100 * size);
  }

  function updateHeatNow() {
    const mean = scene3d.displayedHeatMean;
    const progress = scene3d.state.heatT;
    const text = progress >= 1 ? `模拟炕面均温 ${r1(mean)}℃`
      : `演示炕面均温 ${r1(mean)}℃（${Math.round(progress * 100)}%）`;
    if (heatNow.textContent !== text) heatNow.textContent = text;
    heatMarker.style.left = heatScalePosition(mean) * 100 + '%';
  }

  function applyViewHash(q) {
    const view = q.get('view');
    if (view === 'explode' || views.some(b => b.dataset.view === view)) selectView(view, true);
    const patch = {};
    for (const key of ['xray', 'heat', 'night', 'labels', 'fire']) {
      if (q.has(key)) patch[key] = q.get(key) === '1';
    }
    if (scene3d.state.season !== 'winter' || (state.build.on && state.step < DRY_IDX)) {
      patch.fire = false;
      patch.heat = false;
    }
    if (q.has('explode') && Number.isFinite(Number(q.get('explode')))) {
      cancelAnimationFrame(explodeFrame);
      patch.explode = Math.max(0, Math.min(100, Number(q.get('explode')))) / 100;
    }
    if (Object.keys(patch).length) scene3d.setState(patch);
    if (q.has('cut')) {
      const [axis, pos, on] = q.get('cut').split(',');
      if (['x', 'z'].includes(axis) && Number.isFinite(Number(pos))) {
        $('#cutAxis').value = axis;
        $('#cutPos').value = pos;
        $('#cutOn').checked = on === '1';
        applyCut();
      }
    }
    if (q.has('hide')) for (const n of q.get('hide').split(',')) scene3d.setLayerVisible(n, false);
  }

  function rebuild() {
    dimensions.rebuild();
    applyCut();
  }

  buildLayerChips();
  $('#heatBar').src = heatLegendCanvas();
  $('#heatMin').textContent = '≤' + HEAT_RANGE[0] + '℃';
  $('#heatMax').textContent = '≥' + HEAT_RANGE[1] + '℃';
  bindExpandedView();
  markView('iso');
  scene3d.controls.addEventListener('start', () => markView(null));
  for (const b of views) {
    b.addEventListener('click', () => selectView(b.dataset.view));
  }
  ex.addEventListener('input', () => {
    cancelAnimationFrame(explodeFrame);
    scene3d.setState({ explode: ex.valueAsNumber / 100 });
    syncExplosion();
  });
  exButton.addEventListener('click', () => {
    cancelAnimationFrame(explodeFrame);
    const from = scene3d.state.explode, to = from > 0.5 ? 0 : 1;
    selectView(to ? 'explode' : 'iso');
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / 1400));
      scene3d.setState({ explode: from + (to - from) * (1 - Math.pow(1 - k, 3)) });
      syncExplosion();
      if (k < 1) explodeFrame = requestAnimationFrame(step);
    };
    explodeFrame = requestAnimationFrame(step);
  });

  $('#cutOn').addEventListener('change', applyCut);
  $('#cutAxis').addEventListener('change', applyCut);
  $('#cutPos').addEventListener('input', applyCut);

  for (const [id, key] of [['#btnFire', 'fire'], ['#btnXray', 'xray'], ['#btnLabels', 'labels'], ['#btnNight', 'night'], ['#btnHeat', 'heat']]) {
    $(id).addEventListener('click', () => {
      const patch = { [key]: !scene3d.state[key] };
      if (key === 'heat') patch.heatT = 1;
      scene3d.setState(patch);
      syncSceneControls();
    });
  }
  for (const b of $$('#seasonSel .tbtn')) {
    b.addEventListener('click', () => setSeason(b.dataset.season));
  }

  $('#btnHeatPlay').addEventListener('click', () => {
    cancelAnimationFrame(heatFrame);
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / 7000));
      scene3d.setState({ heatT: k });
      updateHeatNow();
      if (k < 1) heatFrame = requestAnimationFrame(step);
    };
    heatFrame = requestAnimationFrame(step);
  });
  return {
    rebuild, applyViewHash, selectView, markView, syncSceneControls, updateHeatNow,
    cancelExplosion: () => cancelAnimationFrame(explodeFrame),
  };
}
