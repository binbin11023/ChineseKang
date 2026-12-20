import { SEASONS } from '../geom.js';
import { STEPS, resolveStep, DRY_IDX, BUILD_LAYERS, buildLayersUpTo, buildNewNames } from '../steps.js';
import { $, $$, clearLinkParam, toast } from './dom.js';

export function initLesson(state, scene3d, toolbar, renderTab, saveStore) {
  let beforeLesson = null;
  const LESSON_SEASONS = { sleep: 'winter', sealoff: 'spring', summer: 'summer', reopen: 'autumn' };

  function beginLesson() {
    toolbar?.cancelExplosion();
    if (beforeLesson || !scene3d) return;
    beforeLesson = {
      effects: { ...scene3d.state },
      layers: new Set(scene3d.hiddenLayers),
      view: scene3d._lastView,
      position: scene3d.camera.position.toArray(),
      target: scene3d.controls.target.toArray(),
    };
  }

  function endLesson() {
    toolbar?.cancelExplosion();
    scene3d?.clearStep();
    if (beforeLesson) {
      scene3d.hiddenLayers = beforeLesson.layers;
      scene3d.setState(beforeLesson.effects);
      toolbar.selectView(beforeLesson.view);
      scene3d.focus(beforeLesson.position, beforeLesson.target);
      beforeLesson = null;
    }
    state.step = -1;
    toolbar?.syncSceneControls();
  }

  function focusTeachingStep(s) {
    $('#stepTitle').textContent = `${s.title} · ${s.dur}`;
    if (!scene3d) return;
    const season = LESSON_SEASONS[s.id] || state.season;
    const view = lessonView(s);
    scene3d.setState({ season, fire: season === 'winter' && s.id !== 'sleep', heat: season === 'winter' && scene3d.state.heat });
    scene3d.focusStep({ ...s, view, highlight: highlightedLayers(s) });
    toolbar.markView(view.cam);
  }

  function highlightedLayers(s) {
    return (s.highlight || []).map(h => typeof h === 'function' ? h(state.g) : h);
  }

  function lessonView(s) {
    const view = { ...s.view };
    for (const k of ['pos', 'tgt']) if (typeof view[k] === 'function') view[k] = view[k](state.p, state.g);
    return view;
  }

  function gotoStep(i) {
    if (!Number.isInteger(i) || i < -1 || i >= STEPS.length) return;
    if (state.build.on) { gotoBuildStep(i); return; }
    const bar = $('#stepBar');
    if (i < 0) {
      bar.hidden = true;
      endLesson();
      if (state.tab === 'steps' || state.tab === 'season') renderTab();
      return;
    }
    beginLesson();
    state.step = i;
    const s = resolveStep(STEPS[i], state.p);
    bar.hidden = false;
    $('#stepNo').textContent = `第 ${i + 1}/${STEPS.length} 步`;
    $('#stepPrev').disabled = i === 0;
    $('#stepNext').textContent = i === STEPS.length - 1 ? '完成' : '下一步 →';

    focusTeachingStep(s);
    toolbar?.syncSceneControls();
    state.tab = 'steps';
    renderTab();
  }

  // ================= 从零搭建 =================
  const BUILD_STEP_SECONDS = 5.5;
  let returnToDesign = null;

  function startBuild(onExit = null) {
    returnToDesign = onExit;
    beginLesson();
    state.build.on = true;
    $('#stepBar').hidden = true;
    $('#buildBar').hidden = false;
    $('#btnBuild').classList.add('on');
    $('#btnBuild span').textContent = '搭建中…';
    state.tab = 'steps';
    buildTrack();
    gotoBuildStep(0, true);
    setBuildPlaying(true);
    $('#bbPlay').focus({ preventScroll: true });
    if (matchMedia('(max-width: 1040px)').matches) $('.canvas-wrap').scrollIntoView({ block: 'start' });
  }

  function exitBuild() {
    stopBuildTimer();
    state.build.on = false;
    state.build.playing = false;
    $('#buildBar').hidden = true;
    $('#btnBuild').classList.remove('on');
    $('#btnBuild span').textContent = '从零开始搭建';
    scene3d.setBuildMode(false);
    endLesson();
    if (returnToDesign) {
      const done = returnToDesign;
      returnToDesign = null;
      done();
      return;
    }
    renderTab();
    toast('已退出搭建模式');
  }

  function stopBuildTimer() {
    if (state.build.timer) { clearTimeout(state.build.timer); state.build.timer = null; }
  }

  function scheduleBuildNext() {
    stopBuildTimer();
    if (!state.build.on || !state.build.playing) return;
    state.build.timer = setTimeout(() => {
      if (!state.build.on || !state.build.playing) return;
      gotoBuildStep(state.step + 1);
      scheduleBuildNext();
    }, BUILD_STEP_SECONDS * 1000);
  }

  function setBuildPlaying(on) {
    if (on && state.step === STEPS.length - 1) gotoBuildStep(0, true);
    state.build.playing = on;
    const b = $('#bbPlay');
    if (b) b.textContent = on ? '⏸ 暂停' : state.step === STEPS.length - 1 ? '▶ 重新播放' : '▶ 继续播放';
    if (on) scheduleBuildNext(); else stopBuildTimer();
  }

  function buildTrack() {
    const el = $('#bbTrack');
    if (el.childElementCount) return;
    el.innerHTML = STEPS.map((s, i) => `<button class="bb-dot" data-i="${i}" title="第 ${i + 1} 步 · ${resolveStep(s, state.p).title}"><i></i><span>${i + 1}</span></button>`).join('');
    for (const d of $$('.bb-dot', el)) {
      d.addEventListener('click', () => {
        setBuildPlaying(false);
        gotoBuildStep(+d.dataset.i);
      });
    }
  }

  function gotoBuildStep(i, instant = false, restoring = false) {
    if (i < 0 || i >= STEPS.length) return;
    const prev = state.step;
    toolbar?.cancelExplosion();
    scene3d.clearStep();
    state.step = i;
    const s = resolveStep(STEPS[i], state.p);
    // 往回退时先清掉后面步骤才有的部件，再按当前步重新砌到位
    if (i < prev || instant) {
      scene3d.setBuildMode(true);
      scene3d.buildReveal(buildLayersUpTo(i, state.g), true);
      const fresh = (BUILD_LAYERS[STEPS[i].id] || []).map((n) => (n === 'chim' ? (state.g.chimLeft ? 'chimL' : 'chimR') : n));
      if (!instant) for (const n of fresh) { scene3d.bst.shown.delete(n); }
      scene3d.buildReveal(fresh, instant);
    } else {
      scene3d.buildReveal(buildLayersUpTo(i, state.g), false);
    }

    // 视角：沿用该步的机位，但不做展开、不隐藏图层（未砌的部件本来就不可见）
    const view = lessonView(s);
    const season = LESSON_SEASONS[s.id] || 'winter';
    const heating = season === 'winter' && i >= DRY_IDX;
    scene3d.setState({ explode: 0, xray: !!view.xray, season, fire: heating && s.id !== 'sleep', heat: heating && scene3d.state.heat });
    if (view.pos) scene3d.focusLocal(view.pos, view.tgt);
    else scene3d.setView(view.cam || 'iso');
    scene3d.highlight = new Set(highlightedLayers(s));
    toolbar.markView(view.cam);

    $('#bbNo').textContent = `第 ${i + 1}/${STEPS.length} 步`;
    $('#bbTitle').textContent = returnToDesign ? s.title : `${s.title} · ${s.dur}`;
    const names = buildNewNames(STEPS[i].id);
    $('#bbNew').textContent = returnToDesign || (s.id === 'stove' && (state.p.existingStove || state.p.stoveKind === 'heater')) ? s.goal : names.length ? `本步砌出：${names.join('、')}` : '本步不新增部件（检查 / 烘炕 / 使用）';
    $('#bbPrev').disabled = i === 0;
    $('#bbNext').textContent = i === STEPS.length - 1 ? '完成' : '下一步 →';
    for (const d of $$('#bbTrack .bb-dot')) {
      const k = +d.dataset.i;
      d.classList.toggle('done', k < i);
      d.classList.toggle('cur', k === i);
    }
    if (i === STEPS.length - 1) setBuildPlaying(false);
    else if (!state.build.playing) $('#bbPlay').textContent = '▶ 继续播放';
    if (!restoring) {
      toolbar.syncSceneControls();
      if (!returnToDesign && (state.tab === 'steps' || state.tab === 'season')) renderTab();
    }
  }

  function bindBuildBar() {
    $('#btnBuild').addEventListener('click', () => (state.build.on ? exitBuild() : startBuild()));
    $('#bbPrev').addEventListener('click', () => { setBuildPlaying(false); gotoBuildStep(state.step - 1); });
    $('#bbNext').addEventListener('click', () => {
      setBuildPlaying(false);
      if (state.step >= STEPS.length - 1) { exitBuild(); return; }
      gotoBuildStep(state.step + 1);
    });
    $('#bbPlay').addEventListener('click', () => setBuildPlaying(!state.build.playing));
    $('#bbExit').addEventListener('click', exitBuild);
  }

  function setSeason(k, fromLink = false) {
    if (!Object.hasOwn(SEASONS, k) || state.build.on) return;
    if (!fromLink) clearLinkParam('season');
    state.season = k;
    saveStore();
    scene3d?.setState({ season: k, fire: k === 'winter', heat: k === 'winter' && scene3d.state.heat });
    if (beforeLesson) Object.assign(beforeLesson.effects, { season: k, fire: k === 'winter', heat: scene3d.state.heat });
    toolbar?.syncSceneControls();
    if (state.tab === 'season') renderTab();
  }

  function restoreStep() {
    if (state.build.on) gotoBuildStep(state.step, true, true);
    else if (state.step >= 0) focusTeachingStep(resolveStep(STEPS[state.step], state.p));
  }

  function selectStep(i) {
    if (state.build.on) setBuildPlaying(false);
    gotoStep(i);
    $('.stepdetail')?.scrollIntoView({ block: 'start' });
  }

  if (scene3d) bindBuildBar();
  $('#stepPrev').addEventListener('click', () => gotoStep(state.step - 1));
  $('#stepNext').addEventListener('click', () => gotoStep(state.step === STEPS.length - 1 ? -1 : state.step + 1));
  $('#stepExit').addEventListener('click', () => gotoStep(-1));
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || $('dialog[open]') || e.target.closest('input, select, textarea, [contenteditable="true"]') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (state.build.on) {
      if (e.key === ' ' && !e.target.closest('button, summary')) { e.preventDefault(); setBuildPlaying(!state.build.playing); return; }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setBuildPlaying(false);
        gotoBuildStep(state.step + (e.key === 'ArrowRight' ? 1 : -1));
      }
      return;
    }
    if (state.step >= 0 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      gotoStep(Math.max(0, state.step + (e.key === 'ArrowRight' ? 1 : -1)));
    }
  });

  return {
    gotoStep, selectStep, setSeason, restoreStep,
    toggleBuild: onExit => state.build.on ? exitBuild() : startBuild(onExit),
    pauseBuild: () => { if (state.build.playing) setBuildPlaying(false); },
  };
}
