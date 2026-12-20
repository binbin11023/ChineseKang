import { Vector3 } from 'three';
import { projectLabels } from '../scene/labels.js';
import { $, $$ } from './dom.js';
import { icon } from './quickGraphics.js';
import { overviewPins } from './inspectionScene.js';

export function initPreview(scene, toolbar, editStove) {
  const root = $('#partLabels'), hint = $('#previewHint');
  if (!scene) {
    for (const node of [root, hint, $('.preview-tools'), $('.preview-zoom'), $('#quickBuild')]) node.hidden = true;
    return null;
  }

  const labels = ['灶台', '火炕', '烟囱'].map(name => {
    const el = document.createElement('button');
    el.style.visibility = 'hidden';
    el.innerHTML = name + icon('help');
    el.setAttribute('aria-label', `了解${name}`);
    el.addEventListener('click', () => {
      selected = selected === name ? null : name;
      explain();
    });
    root.append(el);
    return { el, name, pos: new Vector3() };
  });
  const labelLines = $('svg', root);
  let view = 'iso', selected = null, pendingView = false;
  let labelsBeforeRoom = null, drawChecks = null;
  const pins = $('#checkPins');

  function explain() {
    const { p, g, state } = scene;
    const burning = state.season === 'winter';
    const paused = burning ? g.smokePauseReason : g.ventPauseReason;
    const notes = {
      灶台: `灶台在${g.stoveOut ? '墙外' : '房间内'}。生火后，热烟从灶台进入炕下的烟道。`,
      火炕: `炕下有 ${g.nCh} 条烟道。热烟经过时，炕体吸热，炕面也会慢慢变暖。`,
      烟囱: `烟囱把烟气排到室外。模型中烟囱高 ${p.chimH} 米，实际排烟需现场复核。`,
    };
    for (const label of labels) label.el.setAttribute('aria-pressed', label.name === selected);
    const flow = burning ? '橙色表示热烟从灶台经过炕下烟道，最后进入烟囱。' : '停火季节，蓝色表示炕下的通风路径。';
    const gesture = matchMedia('(pointer: coarse)').matches ? '单指旋转，双指缩放' : '拖动旋转，滚轮缩放';
    const note = notes[selected] || (paused ? '布局或烟道有问题，气流动画已暂停。' : view === 'flue' ? flow : '');
    hint.classList.toggle('explaining', !!note);
    hint.innerHTML = note ? `<span>${note}</span>` : `${icon('mouse')}${gesture}${!pins.hidden ? '<span>点编号看核对图解</span>' : root.hidden ? '' : '<span>点标注认识火炕</span>'}`;
    if (selected) {
      if (selected === '灶台') {
        const edit = document.createElement('button');
        edit.className = 'edit-stove-link';
        edit.textContent = '设计灶台';
        edit.onclick = editStove;
        hint.append(edit);
      }
      const close = document.createElement('button');
      close.innerHTML = icon('close');
      close.setAttribute('aria-label', '关闭部件说明');
      close.onclick = () => {
        labels.find(l => l.name === selected).el.focus({ preventScroll: true });
        selected = null;
        explain();
      };
      hint.append(close);
    }
  }

  // 与完整模式的尺寸编辑共用渲染回调。两种模式互斥，旋转和缩放时只投影当前标注。
  function project() {
    if (!pins.hidden) return drawChecks(scene);
    if (!root.hidden) projectLabels({
      el: scene.el, groups: scene.groups, camera: scene.camera, clipPlanes: scene.clipPlanes,
      labels, labelLines, state: scene.state,
    }, true, scene.el.clientWidth < 600 ? Math.max(12,(scene.el.clientWidth - 390) / 2) : undefined);
  }

  function update() {
    const { g, p } = scene;
    const roomView = g.living && $('#quickResult').hidden;
    if (roomView && labelsBeforeRoom === null) {
      labelsBeforeRoom = !root.hidden;
      root.hidden = true;
      selected = null;
    } else if (!roomView && labelsBeforeRoom !== null) {
      root.hidden = !labelsBeforeRoom;
      labelsBeforeRoom = null;
    }
    $('#quickLabels').setAttribute('aria-pressed', !root.hidden);
    // 首次加载时，恢复的设计步骤可能先于三维场景就绪。
    if (pendingView) selectView(view, true);
    const [stove, kang, chimney] = labels;
    stove.group = 'stove';
    stove.pos.set(g.pot.x, g.stoveH, g.pot.z);
    kang.group = 'finish';
    kang.pos.set(g.kangX0 + g.kangL * 0.7, g.kangH, g.kangW * 0.65);
    chimney.group = g.chimLeft ? 'chimL' : 'chimR';
    chimney.pos.set((g.chimX0 + g.chimX1) / 2, p.chimH * 0.8, (g.chimZ0 + g.chimZ1) / 2);
    explain();
  }

  function selectView(next, instant = false) {
    view = next;
    selected = null;
    pendingView = !scene.g;
    for (const button of $$('[data-preview]')) button.setAttribute('aria-pressed', button.dataset.preview === view);
    if (pendingView) return;
    scene.setState({ xray: view === 'flue' });
    toolbar.selectView(view === 'iso' ? (scene.g.living && $('#quickResult').hidden ? 'living' : 'iso') : 'top', instant);
    explain();
  }

  for (const button of $$('[data-preview]')) button.onclick = () => selectView(button.dataset.preview);
  $('#quickLabels').onclick = e => {
    root.hidden = !root.hidden;
    pins.hidden = !drawChecks || root.hidden;
    e.currentTarget.setAttribute('aria-pressed', !root.hidden);
    selected = null;
    project();
    explain();
  };
  function zoom(factor) {
    scene.animTarget = null;
    scene._alignView = false;
    const delta = scene.camera.position.clone().sub(scene.controls.target);
    delta.setLength(Math.min(45, Math.max(0.6, delta.length() * factor)));
    scene.camera.position.copy(scene.controls.target).add(delta);
    scene.controls.update();
  }
  $('#quickZoomIn').onclick = () => zoom(0.8);
  $('#quickZoomOut').onclick = () => zoom(1.25);
  $('#quickFit').onclick = () => selectView(view);
  const expand = $('#quickExpand');
  const toggleExpanded = () => $('#btnExpandView').click();
  expand.onclick = toggleExpanded;
  // Esc 也可退出放大状态。
  new MutationObserver(() => {
    const expanded = document.body.classList.contains('expanded-view');
    expand.title = expanded ? '还原视图' : '放大视图';
    expand.setAttribute('aria-label', expand.title);
    expand.innerHTML = icon(expanded ? 'shrink' : 'expand');
    if (document.body.classList.contains('guided')) expand.focus({ preventScroll: true });
  }).observe($('#btnExpandView'), { attributes: true, attributeFilter: ['aria-pressed'] });

  function enter() {
    toolbar.cancelExplosion();
    if (!$('#dimensions').hidden) $('#dimClose').click();
    if ($('#cutOn').checked) $('#cutOn').click();
    scene.hiddenLayers.clear();
    scene.setState({ heat: false, night: false, labels: false, explode: 0, fire: scene.state.season === 'winter' });
    scene.onRendered = project;
    selectView('iso', true);
    if (scene.g) toolbar.syncSceneControls();
  }

  function leave() {
    if (document.body.classList.contains('expanded-view')) toggleExpanded();
    scene.onRendered = null;
    scene.setState({ xray: false });
    toolbar.selectView('iso', true);
    toolbar.syncSceneControls();
  }
  function showChecks(items, open) {
    if (!items && !drawChecks) return;
    drawChecks = items ? overviewPins(pins, items, open) : null;
    root.classList.toggle('replaced', !!drawChecks);
    pins.hidden = !drawChecks || root.hidden;
    selected = null;
    project();
    explain();
  }
  return { enter, leave, update, selectView, showChecks };
}
