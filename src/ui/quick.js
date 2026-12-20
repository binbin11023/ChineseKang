import { CLIMATES, DEFAULTS, derive } from '../geom.js';
import { WALL_NAMES, roomLayout } from '../layout.js';
import { FIELDS, PRESETS, normalizeNumber } from '../params.js';
import { quoteMoney } from './quotes.js';
import { $, $$, clearLinkParam, toast } from './dom.js';
import { initPreview } from './quickPreview.js';
import { heatPicture, icon, roomPicture, wallPicture } from './quickGraphics.js';
import { bindOpenings, openings, plainIssue } from './quickPlan.js';
import { bindResult, renderSummary } from './quickResult.js';
import { initReview } from './review.js';
import { initInspection } from './inspection.js';
import { bindRoomMeasurement } from './inspectionEntry.js';
import { initStove } from './quickStove.js';
import { initLiving } from './quickLiving.js';
import { renderFallback } from './drawings.js';
import { livingLabel } from '../living.js';
import { STOVE_KINDS, stoveSizeKeys, stoveReadings } from '../appliances.js';
import { cm, stoveFit } from '../stove.js';

const samples = [
  ['小房间', PRESETS.small], ['标准间', PRESETS.std], ['大房间', PRESETS.big],
].map(([name, params]) => ({ name, ...DEFAULTS, ...params }));
const sizes = {
  roomL: ['房间长度', '左右'], roomW: ['房间宽度', '前后'], roomH: ['房间高度', '上下'],
  kangL: ['炕长', '沿墙'], kangW: ['炕宽', '向屋内伸出'],
};
const choices = {
  kangWall: FIELDS.get('kangWall').options,
  stovePos: [['in', '室内灶'], ['out', '室外灶']],
  stoveSide: FIELDS.get('stoveSide').options,
};
const sessionKey = 'huokang-workspace';
const fixed = n => Number(n.toFixed(2)).toString();
const unitScale = () => $('.quick-panel').dataset.unit === '厘米' ? 100 : 1;

// 部分手机只缩小可视区域，布局视口仍然是键盘弹出前的高度。
function bindMobileKeyboard() {
  const viewport = window.visualViewport;
  if (!viewport || !matchMedia('(pointer: coarse)').matches) return;
  const root = document.documentElement;
  let frame;
  function align() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const input = document.activeElement;
      const editing = input?.matches('input:not([type=checkbox],[type=radio]),textarea') && Math.abs(viewport.scale-1) < .01;
      const keyboard = editing && innerHeight-viewport.height > 100;
      root.classList.toggle('keyboard-open',keyboard);
      if (keyboard) {
        root.style.setProperty('--keyboard-space',Math.floor(viewport.height-12)+'px');
        root.style.setProperty('--keyboard-top',Math.round(viewport.offsetTop+6)+'px');
      } else {
        root.style.removeProperty('--keyboard-space');
        root.style.removeProperty('--keyboard-top');
      }
      if (!editing || !input.closest('.quick-content,#stoveDlg,#measureDlg,#inspectDlg,#stoveReadDlg,#projectsDlg')) return;
      const box = input.getBoundingClientRect();
      const parent = input.closest('.stove-body,#inspectEntry,.stove-read-body');
      const top = parent?.getBoundingClientRect().top ?? viewport.offsetTop;
      const bottom = parent?.getBoundingClientRect().bottom ??
        Math.min(viewport.offsetTop + viewport.height, input.closest('.quick-content') ? $('.quick-footer').getBoundingClientRect().top : Infinity);
      if (box.top < top + 6 || box.bottom > bottom - 6) input.scrollIntoView({ block: 'center' });
    });
  }
  viewport.addEventListener('resize',align);
  document.addEventListener('focusin',align);
  document.addEventListener('focusout',align);
}

// 复用完整表单的 change，气候联动、缓存失效、存档和报价统一处理。
function bindInputs(state, change, remember) {
  $('#roomSamples').innerHTML = samples.map((s, i) => `
    <button data-sample="${i}">
      ${roomPicture(i)}<b>${s.name}</b><span></span>
      ${icon('check')}
    </button>`).join('');
  for (const button of $$('[data-sample]')) {
    button.onclick = () => {
      const sample = samples[button.dataset.sample];
      for (const key of Object.keys(sizes)) {
        if (key === 'kangL' && state.p.autoKang) continue;
        if (state.p[key] !== sample[key]) change(key, sample[key]);
      }
    };
  }
  for (const [key, values] of Object.entries(choices)) {
    const group = $(`[data-choice=${key}]`);
    for (const [value, label] of values) {
      const button = document.createElement('button');
      button.innerHTML = (key === 'kangWall' ? wallPicture(value) : '') + label;
      button.value = value;
      button.onclick = () => { if (state.p[key] !== value) change(key, value); };
      group.append(button);
    }
  }
  const compact = matchMedia('(max-width: 500px)');
  function climateOptions() {
    const picker = $('#quickClimate');
    picker.replaceChildren();
    for (const [value, { name, sub }] of Object.entries(CLIMATES)) {
      const places = compact.matches ? sub.split('、').slice(0, 2).join('、') : sub;
      picker.add(new Option(`${name}（${places}）`, value));
    }
    picker.value = state.p.climate;
  }
  climateOptions();
  compact.addEventListener('change', climateOptions);
  $('#quickClimate').onchange = e => change('climate', e.target.value);
  $('#quickAuto').onchange = e => {
    if (!e.target.checked) change('kangL', +state.g.kangL.toFixed(2));
    change('autoKang', e.target.checked);
  };

  for (const group of $$('.quick-units')) {
    for (const name of ['米', '厘米']) {
      const button = document.createElement('button');
      button.textContent = name;
      button.onclick = () => {
        $('.quick-panel').dataset.unit = name;
        remember();
        syncInputs(state);
      };
      group.append(button);
    }
  }
  for (const [key, [name, axis]] of Object.entries(sizes)) {
    const row = $(`[data-size=${key}]`);
    const field = FIELDS.get(key);
    row.innerHTML = `<label for="quick-${key}">${name}<small>${axis}</small></label>
      <div class="step-input">
        <button aria-label="减小${name}">${icon('minus')}</button>
        <input id="quick-${key}" type="number" inputmode="decimal">
        <span>米</span>
        <button aria-label="增大${name}">${icon('plus')}</button>
      </div>`;
    const input = $('input', row);
    input.onfocus = () => input.select();
    const apply = raw => {
      if (!Number.isFinite(raw)) {
        input.value = fixed(state.p[key] * unitScale());
        toast(`请填写${name}，已恢复为 ${state.p[key]} 米`);
        return;
      }
      const value = normalizeNumber(field, raw);
      input.value = fixed(value * unitScale());
      if (Math.abs(value - raw) > 1e-8) {
        const scale = unitScale(), unit = scale === 1 ? '米' : '厘米';
        toast(`${name}范围 ${fixed(field.min * scale)}–${fixed(field.max * scale)} ${unit}，每次调整 ${fixed(field.step * scale)} ${unit}，已取 ${input.value} ${unit}`);
      }
      if (state.p[key] !== value) change(key, value);
    };
    input.onchange = () => {
      const raw = input.valueAsNumber, scale = unitScale();
      // 两个单位的允许区间完全不相交，只有另一单位明确可用时才换算。
      const other = scale === 1 ? raw / 100 : raw;
      if (other >= field.min && other <= field.max) {
        apply(other);
        toast(`已按 ${raw} ${scale === 1 ? '厘米' : '米'} 换算，${name}为 ${state.p[key]} 米`);
      } else apply(raw / scale);
    };
    input.onkeydown = e => {
      if (e.key === 'Enter') input.blur();
      if (e.key === 'Escape') { input.value = fixed(state.p[key] * unitScale()); input.blur(); }
    };
    const [minus, plus] = $$('button', row);
    // 点按保留大步调节，手填允许精确到厘米。
    minus.onclick = () => apply(Math.max(field.min, state.p[key] - field.nudge));
    plus.onclick = () => apply(Math.min(field.max, state.p[key] + field.nudge));
  }
}

function syncInputs({ p, g, otherStove, stoveReadings: entries }) {
  const scale = unitScale(), unit = scale === 1 ? '米' : '厘米';
  for (const button of $$('.quick-units button')) button.setAttribute('aria-pressed', button.textContent === unit);
  for (const button of $$('[data-sample]')) {
    const sample = samples[button.dataset.sample];
    $('span', button).textContent = scale === 1 ? `${sample.roomL.toFixed(1)} × ${sample.roomW.toFixed(1)} 米` :
      `${fixed(sample.roomL * scale)} × ${fixed(sample.roomW * scale)} 厘米`;
    const matches = Object.keys(sizes).every(k => (k === 'kangL' && p.autoKang) || p[k] === sample[k]);
    button.title = p.autoKang ? `炕长自动适配，炕宽 ${sample.kangW} 米` : `炕面 ${sample.kangL} × ${sample.kangW} 米`;
    button.setAttribute('aria-pressed', matches);
  }
  for (const group of $$('[data-choice]')) {
    for (const button of $$('button', group)) {
      button.setAttribute('aria-pressed', p[group.dataset.choice] === button.value);
      if (group.dataset.choice === 'stoveSide') {
        const facing = roomLayout({ ...p, stoveSide: button.value });
        button.textContent = g.stoveOut ? `${facing.stoveWallName}外` : `靠${facing.stoveWallName}一侧`;
        if (['left', 'back'].includes(facing.walls.left) && group.firstElementChild !== button) group.prepend(button);
      }
    }
  }
  $('#quickClimate').value = p.climate;
  $('#climateHint').textContent = `按室外 ${p.outdoorT}℃、每年供暖 ${CLIMATES[p.climate].heatDays} 天估算温度和燃料费。`;
  $('#quickAuto').checked = p.autoKang;
  $('#wallHint').textContent = `俯视图上方是后墙。${openings(g)}。`;
  for (const [id, existing] of [['#editStove', false], ['#useExisting', true]]) {
    const btn = $(id), active = p.existingStove === existing;
    btn.setAttribute('aria-pressed', active);
    const choice = active ? p : otherStove;
    const pending = existing && choice ? stoveSizeKeys(choice).length - Object.keys(stoveReadings(choice,entries)).length : 0;
    $('span', btn).textContent = !choice ? existing ? '按图量家里的灶' : '选灶型和尺寸' :
      pending ? `${STOVE_KINDS[choice.stoveKind].name} · ${pending} 项待量` :
      `${STOVE_KINDS[choice.stoveKind].name} · ${cm(choice.stoveL)} × ${cm(choice.stoveW)} 厘米`;
    btn.title = active ? '点这里修改当前灶台' : choice ? '查看之前试过的尺寸' : '点这里试配';
  }
  $('#livingHint').textContent = g.living ? livingLabel(g) : '摆家具，看看能不能走动';
  $('#roomLook').classList.toggle('is-on', !!g.living);
  const space = g.layout.roomW - g.kangW;
  const rest = g.wallSpan.remaining;
  const along = rest > 1e-9 ? `沿墙还剩 ${fixed(rest * scale)} ${unit}，` : Math.abs(rest) < 1e-9 ? '墙长已用满，' : '';
  $('#sizeHint').textContent = (p.autoKang ? '取消勾选可手动改炕长。' : along) +
    (space < 0 ? '炕宽超过房间，请调小。' : g.living ? `放好家具后，炕前最窄 ${cm(g.living.front)} 厘米。` :
      `炕前沿到${WALL_NAMES[g.layout.walls.front]}还有 ${fixed(space * scale)} ${unit}。`);
  for (const [key, [name]] of Object.entries(sizes)) {
    const row = $(`[data-size=${key}]`), input = $('input', row);
    const field = FIELDS.get(key);
    input.min = fixed(field.min * scale);
    input.max = fixed(field.max * scale);
    input.step = fixed(field.step * scale);
    input.setAttribute('aria-label', `${name}（${unit}）`);
    $('span', row).textContent = unit;
    const [minus, plus] = $$('button', row);
    const auto = key === 'kangL' && p.autoKang;
    const value = auto ? g.kangL : p[key];
    if (document.activeElement !== input || auto) input.value = fixed(value * scale);
    input.disabled = auto;
    minus.disabled = auto || value <= field.min;
    plus.disabled = auto || value >= field.max;
  }
}

export function initQuick({ state, updates, change, revealField, scene3d, toolbar, lesson, tabs, showSheet, openProjects }) {
  for (const el of $$('[data-icon]')) el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
  const editStove = initStove(state, updates, change);
  const preview = initPreview(scene3d, toolbar, editStove);
  const editLiving = initLiving(state, updates, change, preview);
  const pages = [$('#quickRoom'), $('#quickKang'), $('#quickResult')];
  const next = $('#quickNext'), back = $('#quickBack');
  let step = 0, active = true, needsReview = false;
  // 只在当前标签页记住工作模式和页码，分享链接仍直达完整视图。
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey));
    if (saved?.unit === '厘米') $('.quick-panel').dataset.unit = saved.unit;
    if (Number.isInteger(saved?.step) && pages[saved.step]) step = saved.step;
    if (saved?.active === false) active = false;
  } catch { /* 存储不可用时仍可完成简易设计 */ }
  if (location.hash) active = false;
  document.body.classList.toggle('guided', active);
  bindMobileKeyboard();
  bindInputs(state, change, remember);
  bindRoomMeasurement(state,updates,change,unitScale);
  bindOpenings(state, updates, change, () => { openFull(); $('#btnLayout').click(); });
  function editIssue(key, topic) {
    if (key === 'stove') {
      editStove();
      const { p, g } = state;
      if (p.existingStove && (topic === 'back' || (g.inlet.blocked || g.stoveWarnings.length) && g.pot.fits)) {
        const row = $('[data-stove-size=stoveBack]');
        row.tabIndex = -1;
        row.scrollIntoView({ block: 'nearest' });
        row.focus({ preventScroll: true });
      }
      return;
    }
    if (key === 'openings') return $('#editLayout').click();
    if (key === 'living') {
      if (!active) openGuide();
      return editLiving();
    }
    if (key === 'kang') {
      if (!active) openGuide();
      go(1);
      const input = $('#quick-kangW');
      input.scrollIntoView({ block: 'center' });
      input.focus({ preventScroll: true });
      return;
    }
    openFull('checks');
    revealField(key);
  }
  const inspection = initInspection({ state, scene3d, preview, toolbar, lesson, edit: editIssue, change, updates, refreshReview: () => review.open() });
  const review = initReview({ state, updates, change, edit: editIssue, openFull, inspection });
  const showDetail = bindResult(state, openFull, review.open);
  $('#heatPath').innerHTML = heatPicture();
  $('#quickIntro').onclick = () => $('#introDlg').showModal();
  $('#introClose').onclick = () => $('#introDlg').close();
  $('#introFlow').hidden = !scene3d;
  $('#introFlow').onclick = () => {
    $('#introDlg').close();
    $('[data-preview=flue]').click();
    window.scrollTo(0, 0);
  };
  if (active) preview?.enter();

  function remember() {
    try { sessionStorage.setItem(sessionKey, JSON.stringify({ active, step, unit: $('.quick-panel').dataset.unit })); }
    catch { /* 仅影响下次刷新 */ }
  }

  function renderWarning() {
    const { g, p } = state;
    const box = $('#quickWarning'), fix = $('#fixLayout');
    if (step === 2) { box.hidden = true; return; }
    const issue = g.layoutWarnings[0] || (!g.layout.door && '没有合适的位置放房门，请检查门宽和位置。') ||
      g.smokePauseReason || g.warnings.find(w => !w.startsWith('室外灶模型中'));
    box.hidden = !issue && !g.living?.notes.length;
    if (!issue && g.living?.notes.length) {
      $('span', box).textContent = g.living.notes[0];
      fix.textContent = '查看通道';
      fix.onclick = editLiving;
      return;
    }
    if (!issue) return;
    const message = $('span', box);
    message.textContent = plainIssue(issue);
    const fit = stoveFit(p, g);
    if (!fit.overflow && (!g.layout.door || p.kangW > g.maxKangW)) {
      message.textContent = !g.layout.door ? '房门没有空间向内打开。请先核对炕宽和门位。' :
        `炕前活动空间不足，先试把炕宽减到 ${cm(g.maxKangW)} 厘米以内。`;
      fix.textContent = '查看调整建议';
      fix.onclick = review.open;
      return;
    }
    if (/房门|窗户/.test(issue)) {
      fix.textContent = '调整门窗';
      fix.onclick = () => $('#editLayout').click();
      return;
    }
    if (fit.overflow) message.textContent = `沿墙布置超出${g.layout.kangWallName} ${cm(-g.wallSpan.remaining)} 厘米。`;
    if (fit.blocked || fit.incompatible || (p.existingStove && (fit.overflow || issue.startsWith('灶台'))) ||
        (fit.overflow && step === 1 && !g.stoveOut)) {
      const overlap = p.existingStove && g.chimLeft && p.stoveBack < g.chimOuter - 1e-9;
      message.textContent = overlap ? `灶背到${g.layout.kangWallName} ${cm(p.stoveBack)} 厘米，图中灶台与烟囱重叠。` :
        g.inlet.blocked ? '灶和炕下的进烟位置没对上。' : plainIssue(fit.conflicts[0] || issue);
      fix.textContent = overlap ? '看图核对' : '试配灶和炕';
      fix.onclick = overlap ? () => {
        go(2);
        inspection.open('灶台与火炕匹配');
      } : editStove;
      return;
    }
    // 只在自动适配确实能消除当前提示时提供快捷操作，不直接覆盖手填值。
    const trial = derive({ ...p, autoKang: !p.autoKang });
    if (trial.layout.door && !trial.layoutWarnings.length && !trial.smokePauseReason && trial.warnings.every(w =>
      w.startsWith('室外灶模型中') || (w !== issue && g.warnings.includes(w)))) {
      fix.textContent = `${p.autoKang ? '恢复手动炕长' : '自动调整炕长至'} ${fixed(trial.kangL)} 米`;
      fix.onclick = () => change('autoKang', !p.autoKang);
    } else if (step !== 1 && g.layoutWarnings.length) {
      fix.textContent = '调整布局';
      fix.onclick = () => go(1);
    } else {
      fix.textContent = '查看调整建议';
      fix.onclick = () => showDetail('checks');
    }
  }

  function render() {
    const { p, g, r } = state;
    syncInputs(state);
    renderWarning();
    preview?.update();
    $('#quickArea').innerHTML = `${fixed(p.roomL * p.roomW)} <small>m²</small>`;
    $('#quickSize').innerHTML = `${fixed(g.kangL)} × ${p.kangW} <small>米</small>`;
    $('#quickTemp').innerHTML = g.smokePauseReason ? '待复核' : `${r.sim.statK.avg.toFixed(1)} <small>℃</small>`;
    $('#quickCostTitle').textContent = r.cost.unquoted ? `参考造价 · ${r.cost.unquoted} 项另计` : '参考造价';
    $('#quickCost').textContent = quoteMoney(r.cost.total);
    const canSave = $('#storageWarning').hidden;
    if (step === 2) {
      const data = renderSummary(state);
      needsReview = data.needsReview || data.progress.attention > 0 || data.unfilled.length > 0;
      review.render(data);
      inspection.overview(data);
      $('#quickSaveHint').hidden = canSave && (data.progress.started || !$('#quickAdvice').hidden);
      $('#quickSaveHint').textContent = !canSave ? '请下载备份，下次从“我的方案”打开。' :
        '点「看图核对」填尺寸、记现场结果。点下方各行可修改方案。';
    }
    if (step !== 2) preview?.showChecks(null);
    const [label, symbol] = [['下一步，布置炕和灶', 'arrow'], ['下一步，查看方案', 'arrow'],
      canSave ? [needsReview ? '保存为草稿' : '保存方案', 'save'] : ['下载方案', 'download']][step];
    next.innerHTML = label + icon(symbol);
  }

  function go(index, focus = true) {
    updates.flush();
    $('#toast').hidden = true;
    const changeView = index !== step || index === 1;
    step = index;
    remember();
    pages.forEach((page, i) => {
      page.hidden = step !== i;
      const button = $(`#quickSteps [data-go="${i}"]`);
      if (step === i) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.classList.toggle('past', i < step);
      $('b', button).innerHTML = i < step ? icon('check') : i + 1;
    });
    if (changeView) preview?.selectView(index === 1 ? 'top' : 'iso', !focus);
    back.hidden = step === 0;
    $('.quick-content').scrollTop = 0;
    if (state.r) render();
    if (focus) {
      window.scrollTo(0, 0);
      $('h2', pages[step]).focus({ preventScroll: true });
    }
  }

  function openFull(tab) {
    if (!active) return;
    if (state.build.on) lesson.toggleBuild();
    updates.flush();
    preview?.leave();
    active = false;
    remember();
    document.body.classList.remove('guided');
    if (!scene3d) renderFallback(state);
    $('#quickReturn').hidden = !tab;
    tabs.select(tab || state.tab);
    window.scrollTo(0, 0);
    if (tab) {
      $('#tabBody').scrollTop = 0;
      $('.side.right').scrollIntoView({ block: 'start' });
      $(`#tab-${tab}`).focus({ preventScroll: true });
    } else $('#btnGuide').focus({ preventScroll: true });
  }

  function openGuide() {
    if (active && state.build.on) return lesson.toggleBuild();
    updates.flush();
    if (state.build.on) lesson.toggleBuild();
    else if (state.step >= 0) lesson.gotoStep(-1);
    // 用户主动离开分享视图，刷新时以已保存的设计和当前简易步骤为准。
    for (const key of ['p', 'tab', 'view', 'step', 'season', 'heat', 'labels', 'night', 'fire', 'xray', 'hide', 'cut', 'explode']) clearLinkParam(key);
    active = true;
    document.body.classList.add('guided');
    if (!scene3d) renderFallback(state);
    preview?.enter();
    go(step);
  }
  $('#btnGuide').onclick = $('#quickReturn').onclick = openGuide;
  $('#btnFull').onclick = () => openFull();
  $('#quickProjects').onclick = () => $('#btnProjects').click();
  $('#quickDraw').onclick = () => showSheet('simple');
  $('#quickExport').onclick = () => $('#btnExport').click();
  $('#quickBuild').onclick = () => {
    updates.flush();
    const tab = state.tab;
    preview.leave();
    document.body.classList.add('quick-demo');
    $('#btnGuide').textContent = '返回方案';
    lesson.toggleBuild(() => {
      document.body.classList.remove('quick-demo');
      $('#btnGuide').textContent = '简易模式';
      state.tab = tab;
      preview.enter();
      go(2);
    });
    window.scrollTo(0, 0);
  };
  for (const region of [$('#quickSteps'), $('.quick-content')]) {
    region.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-go')) go(+button.dataset.go);
      if (button.hasAttribute('data-stove-edit')) editStove();
      if (button.hasAttribute('data-living-edit')) editLiving();
      if (button.dataset.detail) showDetail(button.dataset.detail);
    });
  }
  back.onclick = () => go(step - 1);
  next.onclick = () => {
    if (step < 2) go(step + 1);
    else if ($('#storageWarning').hidden) openProjects(true, needsReview);
    else $('#btnExport').click();
  };
  if (active) go(step, false);
  else remember();
  return { get active() { return active; }, render, openFull, showResult() { if (active) go(2); } };
}
