// 主程序：参数表单、实时计算、三维联动、结果面板、导出与打印
import { DEFAULTS, DEFAULT_PRICES, derive, FLUE_TYPES, KANG_TYPES, FUELS, FUEL_PRICES, STOVE_POS, CLIMATES, SEASONS } from './geom.js';
import { BUDGET_GROUPS, compute, matchFuel, ENVELOPE, FEED_KG_RANGE, r1, r2, r3 } from './calc.js';
import { FIELDS, SCHEMA, MAX_PRICE, loadParams, importDesign, parseDesignFile, presetParams, applyClimateDefaults } from './params.js';
import { normalizeCalibration, openCalibration, calibrationSummary, measurementCSV } from './calibration.js';
import { initProjects } from './projects.js';
import { initDimensions } from './dimensions.js';
import { KangScene } from './scene.js';
import { planSVG, sectionASVG, sectionBSVG, axonSVG } from './draw.js';
import { STEPS, resolveStep, BUILD_LAYERS, buildLayersUpTo, buildNewNames } from './steps.js';
import { HEAT_RANGE, heatLegendCanvas, heatScalePosition } from './textures.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const STORE_KEY = 'huokang-designer-v1';

const NOTES = {
  type: () => KANG_TYPES[state.p.type].desc,
  flueType: () => FLUE_TYPES[state.p.flueType].desc,
  fuel: () => FUELS[state.p.fuel].note,
  stovePos: () => STOVE_POS[state.p.stovePos].desc,
  climate: () => `${CLIMATES[state.p.climate].name}：${CLIMATES[state.p.climate].cold}`,
};

// ================= 状态 =================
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

function completedSteps(done) {
  return Array.isArray(done) ? STEPS.map(step => step.id).filter(id => done.includes(id)) : [];
}

function loadStore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (s && s.p) {
      state.p = loadParams(s.p);
      state.done = new Set(completedSteps(s.done));
      if (typeof s.season === 'string' && Object.hasOwn(SEASONS, s.season)) state.season = s.season;
      try { state.calibration = normalizeCalibration(s.calibration); }
      catch { toast('测温记录格式异常，仅恢复了设计参数'); }
    }
  } catch { /* 忽略 */ }
}
function saveStore() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ p: state.p, calibration: state.calibration, done: [...state.done], season: state.season }));
    $('#storageWarning').hidden = true;
  } catch { $('#storageWarning').hidden = false; }
}

// 用户开始编辑后，刷新应读取最新存档，不能再用分享链接覆盖它。
function clearLinkParam(key) {
  if (!location.hash) return;
  const url = new URL(location.href);
  const query = new URLSearchParams(url.hash.slice(1));
  if (!query.has(key)) return;
  query.delete(key);
  url.hash = query.toString();
  history.replaceState(history.state, '', url);
}

const getP = (k) => k === 'prices.fuelPrice'
  ? state.p.prices.fuelPrice ?? FUEL_PRICES[state.p.fuel]
  : k.split('.').reduce((o, x) => o[x], state.p);
const setP = (k, v) => {
  const parts = k.split('.');
  let o = state.p;
  for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
  o[parts[parts.length - 1]] = v;
};

// ================= 表单 =================
function buildForm() {
  const root = $('#formRoot');
  root.innerHTML = '';
  for (const gdef of SCHEMA) {
    const d = document.createElement('details');
    d.className = 'fgroup';
    if (gdef.open) d.open = true;
    d.innerHTML = `<summary>${gdef.group}</summary><div class="fbody"></div>`;
    const body = d.querySelector('.fbody');
    for (const it of gdef.items) {
      const row = document.createElement('div');
      row.className = 'frow';
      row.dataset.key = it.k;
      if (it.dep) row.dataset.dep = it.dep;
      if (it.type === 'select') {
        row.innerHTML = `<div class="fl"><b>${it.label}</b></div>
          <select aria-label="${it.label}">${it.options.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
          <div class="fnote" data-note></div>`;
        const sel = row.querySelector('select');
        sel.value = getP(it.k);
        sel.addEventListener('change', () => { setP(it.k, sel.value); onParamChange(it.k); });
      } else if (it.type === 'check') {
        row.innerHTML = `<label class="fchk"><input type="checkbox"> ${it.label}</label>`;
        const c = row.querySelector('input');
        c.checked = !!getP(it.k);
        c.addEventListener('change', () => { setP(it.k, c.checked); onParamChange(it.k); });
      } else if (it.k.startsWith('prices.')) {
        row.innerHTML = `<label class="quote-field"><span>${it.label}（${it.unit}）</span>
          <input type="number" min="0" max="${MAX_PRICE}" step="0.01" required></label>`;
        const input = row.querySelector('input');
        input.value = getP(it.k);
        input.addEventListener('change', () => {
          if (input.validity.valid) { setP(it.k, input.valueAsNumber); onParamChange(it.k); }
          else {
            input.value = getP(it.k);
            toast('单价需为非负数，最多保留两位小数。已恢复原价。');
          }
        });
      } else if (it.type === 'button') {
        row.innerHTML = `<button class="ghost" style="width:100%">${it.text}</button>
          <div class="fnote" data-note role="status"></div>`;
        const feedback = row.querySelector('[role=status]');
        row.querySelector('button').addEventListener('click', () => {
          flushParamChange();
          const { matched, feedKg, avgT } = matchFuel(state.p, state.g, state.r);
          if (!matched) {
            const atMax = feedKg === FEED_KG_RANGE.max;
            const gap = Math.abs(state.p.surfT - avgT);
            const difference = gap < 0.1 ? '不足 0.1℃' : `约 ${r1(gap)}℃`;
            feedback.textContent = `按${atMax ? '上限' : '下限'} ${feedKg} kg/次试算，预测炕面均温 ${r1(avgT)}℃（目标 ${state.p.surfT}℃，相差${difference}）。已保留原投料量 ${state.p.feedKg} kg/次。`;
            return;
          }
          setP('feedKg', feedKg);
          clearLinkParam('p');
          syncForm();
          refresh(false);
          feedback.textContent = `已配为 ${feedKg} kg/次，预测炕面均温 ${r1(avgT)}℃。`;
        });
      } else {
        const sc = it.scale || 1;
        const val = getP(it.k) / sc;
        row.innerHTML = `<div class="fl"><b>${it.label}</b><span class="u">${it.unit || ''}</span></div>
          <div class="fctl"><input type="range" aria-label="${it.label}滑杆" min="${it.min}" max="${it.max}" step="${it.step}">
          <input type="number" aria-label="${it.label}（${it.unit}）" min="${it.min}" max="${it.max}" step="${it.step}"></div>
          ${it.note ? `<div class="fnote">${it.note}</div>` : ''}`;
        const rg = row.querySelector('input[type=range]'), nb = row.querySelector('input[type=number]');
        rg.value = val; nb.value = val;
        const apply = (raw) => {
          if (raw === '' || !Number.isFinite(Number(raw))) { nb.value = getP(it.k) / sc; return; }
          rg.value = raw;
          const v = rg.valueAsNumber;
          nb.value = rg.value;
          setP(it.k, v * sc);
          onParamChange(it.k);
        };
        rg.addEventListener('input', () => apply(rg.value));
        nb.addEventListener('change', () => apply(nb.value));
      }
      body.appendChild(row);
    }
    root.appendChild(d);
  }
  applyDeps();
  updateNotes();
}

function applyDeps() {
  for (const row of $$('.frow[data-dep]')) {
    const dep = row.dataset.dep;
    const neg = dep.startsWith('!');
    const k = neg ? dep.slice(1) : dep;
    const on = neg ? !getP(k) : !!getP(k);
    row.style.display = on ? '' : 'none';
  }
}

function updateNotes() {
  for (const row of $$('.frow')) {
    const n = row.querySelector('[data-note]');
    if (!n) continue;
    const f = NOTES[row.dataset.key];
    n.textContent = f ? f() : '';
  }
}

function syncForm() {
  for (const row of $$('.frow')) {
    const k = row.dataset.key;
    if (!k) continue;
    const it = FIELDS.get(k);
    if (!it) continue;
    if (it.type === 'select') row.querySelector('select').value = getP(k);
    else if (it.type === 'check') row.querySelector('input').checked = !!getP(k);
    else if (it.type !== 'button') {
      const v = getP(k) / (it.scale || 1);
      const range = row.querySelector('input[type=range]');
      if (range) range.value = v;
      row.querySelector('input[type=number]').value = v;
    }
  }
  applyDeps();
  updateNotes();
}

// ================= 计算与渲染 =================
let scene3d = null;
let dimensions = null;
let refreshTimer = null;
let geometryDirty = false;

// 只影响热工和造价的输入可复用几何、相机与动画。
const CALC_ONLY = new Set(['climate', 'envelope', 'outdoorT', 'outSwing', 'indoorT', 'ach',
  'fuel', 'feedKg', 'burnH', 'burns', 'surfT', 'slabType']);

function onParamChange(key) {
  clearLinkParam('p');
  if (key === 'climate') {
    const c = CLIMATES[state.p.climate];
    applyClimateDefaults(state.p);
    syncForm();
    toast(`已切换到${c.name}：采暖期约 ${c.heatDays} 天，室外设计温度 ${c.outdoorT}℃`);
  }
  if (key === 'type') {
    const cur = state.p.insT;
    if (state.p.type === 'jiakong' && cur > 0.12) state.p.insT = 0.05;
    if (state.p.type === 'luodi' && cur < 0.12) state.p.insT = 0.20;
    syncForm();
  }
  if (key === 'fuel') {
    const def = { wood: [10, 3], coal: [7, 3.5], charcoal: [4.5, 3.5] }[state.p.fuel];
    state.p.feedKg = def[0]; state.p.burnH = def[1];
    state.p.prices.fuelPrice = FUEL_PRICES[state.p.fuel];
    syncForm();
  }
  if (FIELDS.get(key)?.type === 'check') applyDeps();
  updateNotes();
  clearTimeout(refreshTimer);
  geometryDirty ||= !key.startsWith('prices.') && !CALC_ONLY.has(key);
  refreshTimer = setTimeout(flushParamChange, 90);
}

function flushParamChange() {
  if (refreshTimer !== null) refresh(geometryDirty);
}

function refresh(rebuild = true) {
  rebuild ||= geometryDirty;
  clearTimeout(refreshTimer);
  refreshTimer = null;
  geometryDirty = false;
  if (rebuild) state.g = derive(state.p);
  state.r = compute(state.p, state.g);
  saveStore();
  if (rebuild && scene3d) {
    scene3d.build(state.p, state.g, state.r.sim.statK.avg);
    dimensions?.rebuild();
    applyCut();
    if (state.build.on) gotoBuildStep(state.step, true);
    else if (state.step >= 0) focusTeachingStep(resolveStep(STEPS[state.step], state.p));
  } else if (scene3d) {
    scene3d.updateSimulation(state.r.sim.statK.avg);
  } else if (rebuild) {
    $('#fallbackPlan').innerHTML = planSVG(state.p, state.g);
  }
  renderWarnings();
  renderTab();
  syncSceneControls();
}

function renderWarnings() {
  const w = state.g.warnings;
  const count = state.r.checks.filter(c => c.level === 'warn').length;
  const badge = $('#warnCount');
  badge.hidden = !count;
  badge.textContent = count;
  badge.title = count + ' 项需调整';
  $('#geomWarn').innerHTML = w.length ? `<b>尺寸需要注意</b><ul>${w.map((x) => `<li>${x}</li>`).join('')}</ul>` : '';
}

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
  $('#canvasNote').innerHTML = `当前方案：<b>${FLUE_TYPES[p.flueType].name}</b> · ${KANG_TYPES[p.type].name} · ${g.stoveOut ? '室外灶' : '室内灶'} · ${CLIMATES[p.climate].name}<br>
    烟道 ${g.nCh} 条 × ${(g.chW * 1000).toFixed(0)}mm，炕靠${g.layout.kangWallName}，烟囱在${g.layout.chimneyWallName}一侧<br>
    <b>${seasonTxt}</b>　${matchMedia('(pointer: coarse)').matches ? '单指旋转 · 双指缩放或平移' : '鼠标左键拖动旋转 · 滚轮缩放'}`;
}

// ================= 右侧面板 =================
function renderTab() {
  const body = $('#tabBody');
  const sc = body.scrollTop;
  const fn = { overview: tabOverview, checks: tabChecks, bom: tabBom, draw: tabDraw, steps: tabSteps, season: tabSeason, local: tabLocal }[state.tab];
  body.innerHTML = fn();
  body.scrollTop = sc;
  if (state.tab === 'overview') $('#btnCalibrate').addEventListener('click', () => {
    flushParamChange();
    openCalibration($('#calibrationDialog'), state, data => {
      state.calibration = data;
      refresh(false);
      toast(data ? '已更新本方案的测温记录' : '已清除本方案的测温记录');
    }, download);
  });
  if (state.tab === 'draw') bindDrawEvents();
  if (state.tab === 'bom') {
    $('#editQuotes').addEventListener('click', openQuotes);
    $('#saveEstimate').addEventListener('click', () => exportAs('csv'));
  }
  if (state.tab === 'steps') bindStepEvents();
  if (state.tab === 'season') bindSeasonEvents();
}

function fmtMoney(v) { return '¥' + Math.round(v).toLocaleString('zh-CN'); }
function signedTemperature(v) { return (r1(v) > 0 ? '+' : '') + r1(v) + '℃'; }

function tabOverview() {
  const { p, g, r } = state;
  const s = r.sim;
  const ab = r.absorb;
  const stack = [
    ['锅具做饭', ab.ratioPot, '#8b5a2b'],
    [g.stoveOut ? '灶体散热（留在室外）' : '灶体向室内', ab.ratioStove, g.stoveOut ? '#7a8b99' : '#c0843c'],
    ['炕体吸收', ab.ratioK, '#c2410c'],
    ['烟囱排走', ab.ratioStack, '#9aa3ad'],
  ];
  return `
  ${g.smokePauseReason ? `<div class="safety"><b>${g.smokePauseReason}</b><p>请先复核尺寸。温度和燃料估算未计入该问题。</p></div>` : ''}
  <div class="card">
    <h3>核心结果 <span class="tag">${FLUE_TYPES[p.flueType].short} · ${KANG_TYPES[p.type].name} · ${g.stoveOut ? '室外灶' : '室内灶'}</span></h3>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px">
      <div><div class="sub">炕面平均温度</div><div class="big">${r1(s.statK.avg)}<small> ℃</small></div>
        <div class="sub">${r1(s.statK.min)}~${r1(s.statK.max)}℃ · 目标 ${p.surfT}℃</div></div>
      <div><div class="sub">室内平均温度</div><div class="big">${r1(s.statR.avg)}<small> ℃</small></div>
        <div class="sub">${r1(s.statR.min)}~${r1(s.statR.max)}℃ · 达标 ${r1(s.comfortHours)}h/天</div></div>
    </div>
  </div>

  <div class="card cal-entry">
    <div><b>实测温度校准${state.calibration ? ' · ' + state.calibration.samples.length + ' 个时刻' : ''}</b><button class="tbtn" id="btnCalibrate" aria-haspopup="dialog">${state.calibration ? '查看与编辑' : '录入测温数据'}</button></div>
    ${calibrationSummary(state, false) || '<p class="sub">录入同一方案的炕面温度或室温，检验预测误差。每项至少需要 4 个时刻。</p>'}
  </div>

  ${forecastCard()}

  <div class="card">
    <h3>24 小时温度曲线 <span class="tag">模拟第 4 天</span></h3>
    ${chartSVG(s, p)}
    <p class="sub">浅橙色为烧火时段。${s.fire.some(n => n > 1) ? '深橙色表示两批燃料的燃烧时段重叠，模拟按批次累加热量。' : ''}曲线为模拟值。</p>
  </div>

  <div class="card">
    <h3>燃料热量去向</h3>
    <div class="stack">${stack.map(([, v, c]) => `<div style="width:${(v * 100).toFixed(1)}%;background:${c}" title="${(v * 100).toFixed(0)}%">${v > 0.09 ? (v * 100).toFixed(0) + '%' : ''}</div>`).join('')}</div>
    <div class="legend">${stack.map(([n, v, c]) => `<span><i style="background:${c}"></i>${n} ${(v * 100).toFixed(0)}%</span>`).join('')}</div>
    <p class="sub">模型估算系统总热效率（含做饭）约 <b>${r1(ab.sysEta * 100)}%</b>，进入卧室的热量约占燃料热量的 <b>${r1(ab.roomEta * 100)}%</b>。${g.stoveOut ? '室外灶的散热未计入卧室。' : ''}</p>
  </div>

  <div class="card">
    <h3>房间需热量构成 <span class="tag">${r1(r.heat.Qneed)} W · ${r1(r.heat.perM2)} W/m²</span></h3>
    <div class="bars">
      ${r.heat.share.map(([n, v], i) => `<div class="bar"><span>${n}</span><div class="track"><div class="fill" style="width:${(v / (r.heat.Qneed || 1) * 100).toFixed(1)}%;background:${['#c2410c', '#c0843c', '#8b7b66', '#5b9bd5', '#9aa3ad'][i]}"></div></div><span class="val">${r1(v)} W</span></div>`).join('')}
    </div>
    <p class="sub">设计工况：室外 ${p.outdoorT}℃（昼夜 ±${p.outSwing}℃）/ 室内 ${p.indoorT}℃。屋面和地面往往是大头，先做吊顶保温最划算。</p>
  </div>

  <div class="card">
    <h3>关键尺寸</h3>
    <dl class="kv">
      <dt>炕 长×宽×高</dt><dd>${g.kangL.toFixed(2)} × ${g.kangW.toFixed(2)} × ${r3(g.kangH)} m</dd>
      <dt>户型</dt><dd>${g.layout.summary}</dd>
      <dt>烟道</dt><dd>${g.nCh} 条 × ${(g.chW * 1000).toFixed(0)}mm 宽 × ${(p.flueH * 1000).toFixed(0)}mm 高</dd>
      <dt>烟道底总抬升</dt><dd>${(g.riseTotal * 1000).toFixed(0)} mm（${(g.slope * 1000).toFixed(0)}‰）</dd>
      <dt>灶台</dt><dd>${g.stoveOut ? '室外' : '室内'} · ${p.stoveL}×${p.stoveW}×${r3(g.stoveH)} m</dd>
      ${g.stoveOut ? `<dt>过墙烟道</dt><dd>长 ${(g.throatLen * 1000).toFixed(0)} mm（房间墙 ${(g.roomWallT * 1000).toFixed(0)} + 炕墙 ${(p.wallT * 1000).toFixed(0)}）</dd>` : ''}
      <dt>进火口</dt><dd>${(p.inW * 1000).toFixed(0)} × ${(p.inH * 1000).toFixed(0)} mm，底标高 ${(g.inBot * 1000).toFixed(0)}mm</dd>
      <dt>出烟口</dt><dd>${(p.outW * 1000).toFixed(0)} × ${(p.outH * 1000).toFixed(0)} mm，底标高 ${(g.outBot * 1000).toFixed(0)}mm${g.chimOutside ? `，过墙长 ${(g.outPortLen * 1000).toFixed(0)}mm` : ''}</dd>
      <dt>烟囱</dt><dd>内径 ${(p.chimIn * 1000).toFixed(0)}mm × 高 ${p.chimH}m，在${g.layout.chimneyWallName}一侧${g.chimOutside ? '（室外）' : ''}</dd>
      <dt>烟气停留</dt><dd>${r1(r.flue.tRes)} 秒</dd>
      <dt>烟囱出口烟温</dt><dd>${r1(r.absorb.T_top)} ℃</dd>
    </dl>
  </div>`;
}

// ---------- 升温与燃料预测 ----------
function coolingText(burn) {
  if (burn.holdH === 0) return '停火时炕面未超过 25℃，保温时长为 0 小时';
  const duration = burn.holdAllDay ? '至少 24 小时' : `约 ${r1(burn.holdH)} 小时`;
  return `停火且不再添火，炕面 ≥25℃ 可维持${duration}`;
}

function forecastCard() {
  const { p, g, r } = state;
  const f = r.forecast;
  const fuelName = FUELS[p.fuel].name;
  const tT = f.cold.tTarget;
  const reach = (v) => (f.cold.reach[v] ? `${r1(f.cold.reach[v])}h` : '—');
  return `
  <div class="card">
    <h3>升温与燃料预测 <span class="tag">${fuelName}</span></h3>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px">
      <div><div class="sub">冷炕烧到目标 ${p.surfT}℃</div>
        <div class="big">${tT ? r1(tT) : '—'}<small> 小时</small></div>
        <div class="sub">${tT ? `连续烧约 ${r1(f.cold.firstKg)} kg` : '36 小时内到不了'} · 头 1 小时 ${signedTemperature(f.cold.rate1h)}</div></div>
      <div><div class="sub">末次投料时段炕面升温</div>
        <div class="big">+${r1(f.burn.riseK)}<small> ℃</small></div>
        <div class="sub">峰值 ${r1(f.burn.peakT)}℃ · ${coolingText(f.burn)}</div></div>
    </div>
    ${coldChartSVG(f, p)}
    <p class="sub" style="margin-top:4px">上图模拟炕面从 ${r1(f.cold.startT)}℃ 开始连续加热的前 12 小时。达到 25℃ / 30℃ / 35℃ 分别需要 ${reach(25)} / ${reach(30)} / ${reach(35)}。</p>
    <dl class="kv">
      <dt>每次投料</dt><dd>${r1(f.fuel.perBurn)} kg × ${p.burnH} 小时</dd>
      <dt>每天燃料</dt><dd>${r1(f.fuel.perDay)} kg <small>（${p.burns} 次）</small></dd>
      <dt>首次点火</dt><dd>${f.cold.firstKg ? `约 ${r1(f.cold.firstKg)} kg` : '—'} <small>（冷炕连续烧到目标温度）</small></dd>
      <dt>整个采暖季</dt><dd>约 ${Math.round(f.fuel.perSeason)} kg ≈ ${fmtMoney(f.fuel.costSeason)} <small>（${f.fuel.heatDays} 天，${r2(f.fuel.fuelPrice)} 元/kg）</small></dd>
      <dt>房间能升到</dt><dd>室温 ${r1(f.room.min)}~${r1(f.room.max)}℃（均 ${r1(f.room.avg)}℃），≥12℃ 达标 ${r1(f.room.comfortHours)} 小时/天</dd>
    </dl>
    ${g.stoveOut ? '<p class="sub">室外灶的灶体散热留在室外。可以用“按目标炕温自动配燃料”比较不同方案的模拟结果。</p>' : ''}
  </div>`;
}

function coldChartSVG(f, p) {
  const c = f.cold.curve;
  if (!c || c.length < 2) return '';
  const W = 400, H = 150, pad = { l: 34, r: 8, t: 10, b: 22 };
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const all = [...c.map((q) => q[1]), ...c.map((q) => q[2]), p.surfT];
  const lo = Math.floor(Math.min(...all) / 5) * 5 - 2, hi = Math.ceil(Math.max(...all) / 5) * 5 + 2;
  const tMax = c[c.length - 1][0];
  const X = (t) => pad.l + t / tMax * iw;
  const Y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * ih;
  const path = (i) => c.map((q, k) => `${k ? 'L' : 'M'}${X(q[0]).toFixed(1)},${Y(q[i]).toFixed(1)}`).join('');
  const stepH = tMax <= 6 ? 1 : 2;
  const ticks = [];
  for (let h = 0; h <= tMax + 1e-6; h += stepH) {
    ticks.push(`<line x1="${X(h).toFixed(1)}" y1="${pad.t}" x2="${X(h).toFixed(1)}" y2="${pad.t + ih}" stroke="#eee" stroke-width="1"/><text x="${X(h).toFixed(1)}" y="${H - 6}" font-size="9.5" fill="#999" text-anchor="middle">${h}h</text>`);
  }
  const yv = [];
  for (let v = lo; v <= hi; v += Math.max(5, Math.round((hi - lo) / 5 / 5) * 5)) {
    yv.push(`<line x1="${pad.l}" y1="${Y(v).toFixed(1)}" x2="${W - pad.r}" y2="${Y(v).toFixed(1)}" stroke="#f1ece2" stroke-width="1"/><text x="${pad.l - 4}" y="${(Y(v) + 3).toFixed(1)}" font-size="9.5" fill="#999" text-anchor="end">${v}</text>`);
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;margin-top:8px">
    ${ticks.join('')}${yv.join('')}
    <line x1="${pad.l}" y1="${Y(p.surfT).toFixed(1)}" x2="${W - pad.r}" y2="${Y(p.surfT).toFixed(1)}" stroke="#c2410c" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="${W - pad.r - 2}" y="${(Y(p.surfT) - 3).toFixed(1)}" font-size="9.5" fill="#c2410c" text-anchor="end">目标 ${p.surfT}℃</text>
    <path d="${path(2)}" fill="none" stroke="#1a6fb4" stroke-width="2"/>
    <path d="${path(1)}" fill="none" stroke="#c2410c" stroke-width="2.4"/>
    <text x="${pad.l + 4}" y="${pad.t + 10}" font-size="10" fill="#c2410c" font-weight="600">— 炕面</text>
    <text x="${pad.l + 52}" y="${pad.t + 10}" font-size="10" fill="#1a6fb4" font-weight="600">— 室温</text>
  </svg>`;
}

function chartSVG(s, p) {
  const W = 400, H = 190, pad = { l: 34, r: 8, t: 10, b: 24 };
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  // 燃烧区间从每分钟初开始，温度数组记录每分钟末，补入第 4 天零点。
  const tk = [s.startTk, ...s.Tk], tr = [s.startTr, ...s.Tr];
  const all = [...tk, ...tr, p.surfT, 12];
  const lo = Math.floor(Math.min(...all) / 5) * 5 - 2, hi = Math.ceil(Math.max(...all) / 5) * 5 + 2;
  const X = (t) => pad.l + t / 24 * iw;
  const Y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * ih;
  const path = (arr) => arr.map((v, i) => `${i ? 'L' : 'M'}${X(i / 60).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  let fire = '';
  let start = 0;
  for (let i = 1; i <= s.fire.length; i++) {
    const load = s.fire[start];
    if (s.fire[i] === load) continue;
    if (load) {
      const x = X(s.t[start]), end = X(s.t[i] ?? 24);
      fire += `<rect x="${x.toFixed(1)}" y="${pad.t}" width="${(end - x).toFixed(1)}" height="${ih}" fill="${load > 1 ? '#f6c88f' : '#fdecd9'}"/>`;
    }
    start = i;
  }
  const ticks = [];
  for (let h = 0; h <= 24; h += 6) ticks.push(`<line x1="${X(h)}" y1="${pad.t}" x2="${X(h)}" y2="${pad.t + ih}" stroke="#eee" stroke-width="1"/><text x="${X(h)}" y="${H - 8}" font-size="9.5" fill="#999" text-anchor="middle">${h}:00</text>`);
  const yv = [];
  for (let v = lo; v <= hi; v += Math.max(5, Math.round((hi - lo) / 5 / 5) * 5)) yv.push(`<line x1="${pad.l}" y1="${Y(v)}" x2="${W - pad.r}" y2="${Y(v)}" stroke="#f1ece2" stroke-width="1"/><text x="${pad.l - 4}" y="${Y(v) + 3}" font-size="9.5" fill="#999" text-anchor="end">${v}</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">
    ${fire}${ticks.join('')}${yv.join('')}
    <line x1="${pad.l}" y1="${Y(p.surfT)}" x2="${W - pad.r}" y2="${Y(p.surfT)}" stroke="#c2410c" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="${W - pad.r - 2}" y="${Y(p.surfT) - 3}" font-size="9.5" fill="#c2410c" text-anchor="end">目标炕温 ${p.surfT}℃</text>
    <line x1="${pad.l}" y1="${Y(12)}" x2="${W - pad.r}" y2="${Y(12)}" stroke="#1a6fb4" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="${pad.l + 2}" y="${Y(12) - 3}" font-size="9.5" fill="#1a6fb4">12℃ 舒适下限</text>
    <path d="${path(tr)}" fill="none" stroke="#1a6fb4" stroke-width="2"/>
    <path d="${path(tk)}" fill="none" stroke="#c2410c" stroke-width="2.4"/>
    <text x="${pad.l + 4}" y="${pad.t + 10}" font-size="10" fill="#c2410c" font-weight="600">— 炕面</text>
    <text x="${pad.l + 52}" y="${pad.t + 10}" font-size="10" fill="#1a6fb4" font-weight="600">— 室温</text>
  </svg>`;
}

const CHECK_LABELS = { ok: '自动通过', warn: '需调整', site: '需现场确认', info: '计算参考' };

function checkSummary(checks) {
  return ['ok', 'warn', 'site'].map(level =>
    `${checks.filter(c => c.level === level).length} 项${CHECK_LABELS[level]}`
  ).join(' · ');
}

const CO_NOTE = '一氧化碳无色无味。睡前要确认燃料完全燃尽、余火熄灭，保持通风和排烟通畅。不能凭看不见明火或没有烟味判断安全。';
const REVIEW_NOTE = '本工具不检测一氧化碳或实际排烟。施工和使用前，请专业人员现场复核通风、烟道气密性和报警器布置，按产品说明安装并测试报警器。';

function tabChecks() {
  const { r, g } = state;
  return `
  <div class="safety">
    <h3>⚠️ 安全须知（先看这一段）</h3>
    <ul class="note-list">
      <li>${CO_NOTE}</li>
      ${g.stoveOut
    ? '<li><b>当前为室外灶。</b>请同时核查过墙烟道和接缝。</li>'
    : '<li><b>当前为室内灶。</b>模型仅用于比较布局。请勿在卧室内使用煤炉、炭火等取暖设备。</li>'}
      <li>禁止用汽油、酒精等易燃液体助燃。</li>
      <li>${REVIEW_NOTE}</li>
    </ul>
  </div>
  <div class="card">
    <h3>设计校验 <span class="tag">${checkSummary(r.checks)}</span></h3>
    ${r.checks.map((c) => `<div class="check ${c.level}">
      <div class="ic" aria-hidden="true">${{ ok: '✔', warn: '⚠', site: '◇', info: 'ⓘ' }[c.level]}</div>
      <div><div class="t">${c.title} · ${CHECK_LABELS[c.level]}</div><div class="v">${c.value}</div><div class="r">${c.req}</div></div>
      <div class="n">${c.note}</div>
    </div>`).join('')}
  </div>
  <div class="card">
    <h3>计算依据</h3>
    <p class="sub">尺寸类要求依据《农村火炕系统通用技术规程》JGJ/T 358-2015 及《农村居住建筑节能设计标准》GB/T 50824。</p>
    <p class="sub">流速、烟温、停留时间等为经验区间，用于判断"是否明显偏离常规"，不是规范强条。</p>
    <p class="sub">热工部分采用：围护结构温差法 + 冷风渗透；烟气量按燃料工业分析成分与过量空气系数估算（木柴 α≈2.2，型煤 α≈1.6，木炭 α≈1.5）；炕体吸热受烟气热容限制；24 小时动态模拟步长 1 分钟。</p>
  </div>`;
}

const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' });
const quoteMoney = value => currency.format(value);
const totalLabel = cost => cost.unquoted ? '已报价合计' : '预算合计';

function budgetTable(r) {
  return `<table class="bom estimate-table"><thead><tr><th>项目 / 规格</th><th>数量</th><th>单价（元）</th><th>合价（元）</th></tr></thead><tbody>
    ${Object.entries(BUDGET_GROUPS).map(([group, title]) => `<tr class="estimate-group"><th scope="rowgroup" colspan="3">${title}</th><th class="num">${r.cost[group].toFixed(2)}</th></tr>
      ${r.bom.filter(i => i.group === group).map(i => `<tr${i.included ? '' : ' class="omitted"'}><td><b>${i.name}</b><small>${i.spec}</small><small class="print-estimate-note">${i.note}</small>${!i.included ? '<small>未选购</small>' : ''}</td>
        <td class="num">${i.qty}<small>${i.unit}</small></td><td class="num">${i.price?.toFixed(2) ?? '待报价'}</td><td class="num">${i.price === null ? '—' : (i.included ? i.amount : 0).toFixed(2)}</td></tr>`).join('')}`).join('')}
    <tr class="total"><td colspan="3">${totalLabel(r.cost)}</td><td class="num">${r.cost.total.toFixed(2)}</td></tr></tbody></table>`;
}

function tabBom() {
  const { r } = state;
  const { cost, econ, forecast } = r;
  const fuel = forecast.fuel;
  return `<div class="card estimate-summary">
    <div class="estimate-head"><h3>施工与采购预算</h3><button id="editQuotes" class="ghost">编辑报价</button></div>
    <div class="big" id="estimateTotal">${quoteMoney(cost.total)}</div>
    ${cost.unquoted ? `<p class="quote-pending">已报价合计 · ${cost.unquoted} 项待询价：${r.bom.filter(i => i.included && i.price === null).map(i => i.name).join('、')}</p>` : ''}
    <div class="cost-bar" aria-hidden="true">${Object.keys(BUDGET_GROUPS).map(k => `<i class="cost-${k}" style="flex-grow:${cost[k]}"></i>`).join('')}</div>
    <dl class="cost-breakdown">${Object.entries(BUDGET_GROUPS).map(([k, name]) => `<div><dt><i class="cost-${k}"></i>${name}</dt><dd>${quoteMoney(cost[k])}</dd></div>`).join('')}</dl>
    <p class="sub">土建小计 ${quoteMoney(cost.build)}。运输按整单报价计入，可选用品按勾选计入。</p>
  </div>
  <div class="card"><div class="estimate-head"><h3>分项清单</h3><button id="saveEstimate" class="ghost">下载 CSV</button></div>${budgetTable(r)}</div>
  <div class="card"><h3>采暖季运行费</h3><dl class="kv">
    <dt>每次投料 / 每日次数</dt><dd>${fuel.perBurn} kg × ${state.p.burns} 次</dd>
    <dt>采暖期 / 燃料单价</dt><dd>${econ.heatDays} 天 · ${quoteMoney(econ.fuelPrice)}/kg</dd>
    <dt>按当前投料方案</dt><dd>${r2(fuel.perSeason)} kg · ${quoteMoney(fuel.costSeason)}</dd>
    <dt>按房间需热量折算</dt><dd>${r2(econ.kgNeedDay * econ.heatDays)} kg · ${quoteMoney(econ.seasonFuelCost)}</dd>
    <dt>电暖器对照</dt><dd>${quoteMoney(econ.elecCost)}<small>（1.5 kW，每天 10 h）</small></dd>
  </dl></div>`;
}

function openQuotes() {
  flushParamChange();
  $('#quoteFields').innerHTML = Object.entries(BUDGET_GROUPS).map(([group, title]) =>
    `<fieldset><legend>${title}</legend>${state.r.bom.filter(i => i.group === group).map(i => {
      const auto = i.key === 'baseConcrete';
      const needsQuote = DEFAULT_PRICES[i.key] === null;
      const value = auto && state.p.prices.baseConcrete == null ? '' : i.price ?? '';
      return `<div class="quote-line"><label for="price-${i.key}"><b>${i.name}</b><small>${i.spec} · ${i.qty} ${i.unit}</small></label>
        <span><input id="price-${i.key}" data-price="${i.key}" type="number" min="0" max="${MAX_PRICE}" step="0.01" value="${value}"
          ${auto ? `placeholder="${i.price}"` : needsQuote ? 'placeholder="待报价"' : 'required'} aria-label="${i.name}单价"> 元/${i.unit}</span>
        ${i.opt ? `<label><input type="checkbox" data-include="${i.key}" ${i.included ? 'checked' : ''}> 计入预算</label>` : ''}
        ${auto ? '<small>留空时根据水泥、砂和碎石的单价计算。</small>' : ''}${i.note ? `<details><summary>估算说明</summary>${i.note}</details>` : ''}</div>`;
    }).join('')}</fieldset>`).join('');
  $('#quoteDlg').showModal();
  $('#quoteFields').scrollTop = 0;
}

function saveQuotes(event) {
  event.preventDefault();
  clearLinkParam('p');
  for (const input of $$('#quoteFields [data-price]')) {
    if (input.value === '') delete state.p.prices[input.dataset.price];
    else state.p.prices[input.dataset.price] = input.valueAsNumber;
  }
  for (const input of $$('#quoteFields [data-include]')) state.p.optionalItems[input.dataset.include] = input.checked;
  $('#quoteDlg').close();
  syncForm();
  refresh(false);
}

const SHEETS = [
  { key: 'plan', id: 'drawPlan', title: '火炕平面图', render: planSVG },
  { key: 'a', id: 'drawA', title: 'A-A 纵剖面图', render: sectionASVG },
  { key: 'b', id: 'drawB', title: 'B-B 横剖面图', render: sectionBSVG },
  { key: 'axon', id: 'drawAxon', title: '炕体构造分层轴测图', render: axonSVG },
];

function tabDraw() {
  return `<div class="card"><h3>设计图纸</h3><p class="sub">打开图纸可放大尺寸、切换图幅或下载 SVG。标注单位为 mm，另有注明的除外。</p></div>
    ${SHEETS.map(sheet => `<button class="drawbox sheet-preview" id="${sheet.id}" data-sheet="${sheet.key}" aria-label="查看${sheet.title}">
      <b>${sheet.title}</b>${sheet.render(state.p, state.g)}</button>`).join('')}`;
}

const ZOOM_LEVELS = [100, 150, 200, 300, 400];
let zoomIndex = 0;

function zoomSheet(index) {
  const body = $('#drawDlgBody'), svg = $('svg', body);
  const oldWidth = svg.getBoundingClientRect().width, oldHeight = svg.getBoundingClientRect().height;
  const cx = (body.scrollLeft + body.clientWidth / 2) / oldWidth;
  const cy = (body.scrollTop + body.clientHeight / 2) / oldHeight;
  zoomIndex = Math.max(0, Math.min(index, ZOOM_LEVELS.length - 1));
  const percent = ZOOM_LEVELS[zoomIndex];
  svg.style.width = percent + '%';
  $('#drawZoom').textContent = percent + '%';
  $('#drawZoomOut').disabled = zoomIndex === 0;
  $('#drawZoomIn').disabled = zoomIndex === ZOOM_LEVELS.length - 1;
  body.scrollLeft = zoomIndex ? cx * svg.getBoundingClientRect().width - body.clientWidth / 2 : 0;
  body.scrollTop = zoomIndex ? cy * svg.getBoundingClientRect().height - body.clientHeight / 2 : 0;
}

function showSheet(key) {
  const sheet = SHEETS.find(s => s.key === key);
  $('#drawSheet').value = key;
  $('#drawDlgBody').innerHTML = sheet.render(state.p, state.g);
  if (!$('#drawDlg').open) $('#drawDlg').showModal();
  zoomSheet(0);
}

function bindDrawEvents() {
  for (const button of $$('#tabBody [data-sheet]')) button.addEventListener('click', () => showSheet(button.dataset.sheet));
}

function tabSteps() {
  const cur = state.step;
  const detail = cur >= 0 ? stepDetailHTML(resolveStep(STEPS[cur], state.p), cur) : '';
  const bOn = state.build.on;
  return `
  <div class="card buildcard ${bOn ? 'on' : ''}" ${scene3d ? '' : 'hidden'}>
    <h3>🧱 从零开始搭建 <span class="tag">${STEPS.length} 步动画</span></h3>
    <p class="sub">${bOn
    ? '正在搭建：三维视图从空房间开始，每一步把对应的部件砌出来。右侧是这一步的做法、验收标准和常见错误。'
    : '点下面的按钮，三维视图会回到<b>空房间</b>，然后按施工顺序一步步把炕砌出来：放线 → 防潮 → 保温 → 炕墙 → 火口 → 烟道 → 烟囱 → 灶台 → 炕面板 → 抹面 → 气密 → 烘炕 → 面层 → 使用。'}</p>
    <button id="btnBuildInline" class="build big">${bOn ? '⏹ 退出搭建' : '▶ 从零开始搭建'}</button>
    ${bOn ? `<div class="buildtip">当前：第 ${cur + 1}/${STEPS.length} 步 · ${STEPS[cur].title}</div>` : ''}
  </div>
  ${detail}
  <div class="card">
    <h3>分步教学 <span class="tag">${STEPS.length} 步</span></h3>
    <p class="sub">点任意一步查看详情，可勾选“已完成”。${scene3d ? '三维视图会自动切换视角并高亮对应部件。' : ''}${bOn ? '搭建模式下点击会直接跳到该步的搭建进度。' : ''}</p>
  </div>
  <div class="card">
    <h3>全部步骤</h3>
    ${STEPS.map((s, i) => `<button class="stepcard ${i === cur ? 'active' : ''} ${state.done.has(s.id) ? 'done' : ''}" data-step="${i}">
      <span class="sh">
        <span class="no">${state.done.has(s.id) ? '✓' : i + 1}</span>
        <span class="st">${s.title}</span>
        <span class="ph">${s.phase}</span>
        <span class="sd">${s.dur}</span>
      </span>
    </button>`).join('')}
  </div>`;
}

function stepDetailHTML(s, i) {
  const names = buildNewNames(STEPS[i].id);
  return `<div class="card stepdetail">
    <h3>第 ${i + 1} 步 · ${s.title} <span class="tag">${s.phase} · ${s.dur}</span></h3>
    <p><b>目标：</b>${s.goal}</p>
    ${names.length ? `<div class="box buildbox"><b>🧱 本步砌出：</b>${names.join('、')}</div>` : ''}
    <h4>工具</h4><div class="chips2">${s.tools.map((t) => `<span>${t}</span>`).join('')}</div>
    <h4>材料</h4><div class="chips2">${s.materials.map((t) => `<span>${t}</span>`).join('')}</div>
    <h4>做法要点</h4><ol>${s.points.map((t) => `<li>${t}</li>`).join('')}</ol>
    <div class="box ok"><b>✔ 验收标准：</b>${s.accept}</div>
    <div class="box bad"><b>✘ 常见错误：</b><ul style="margin:4px 0 0;padding-left:18px">${s.mistakes.map((t) => `<li>${t}</li>`).join('')}</ul></div>
    <div class="box loc"><b>📍 ${CLIMATES[state.p.climate].name}提醒：</b>${s.local}</div>
    <label class="fchk" style="margin-top:10px"><input type="checkbox" id="stepDone" ${state.done.has(s.id) ? 'checked' : ''}> 标记这一步已完成</label>
  </div>`;
}

function bindStepEvents() {
  for (const c of $$('.stepcard')) {
    c.addEventListener('click', () => {
      const i = +c.dataset.step;
      if (state.build.on) { setBuildPlaying(false); gotoBuildStep(i); }
      else gotoStep(i);
      $('.stepdetail')?.scrollIntoView({ block: 'start' });
    });
  }
  const d = $('#stepDone');
  if (d) d.addEventListener('change', () => {
    const s = STEPS[state.step];
    if (d.checked) state.done.add(s.id); else state.done.delete(s.id);
    saveStore();
    renderTab();
  });
  const sb = $('#btnBuildInline');
  if (sb) sb.addEventListener('click', () => (state.build.on ? exitBuild() : startBuild()));
}

// ================= 四季使用 =================
const SEASON_ORDER = ['winter', 'spring', 'summer', 'autumn'];
const SEASON_ICON = { winter: '❄️', spring: '🌱', summer: '☀️', autumn: '🍂' };

function seasonTable(cur) {
  const stateRows = [
    ['烟道', '保持畅通', '停用后检查', '防潮检查', '复查排烟'],
    ['清扫口 / 通风口', '检查气密性', '按现场方案维护', '检查通风', '检查积灰和密封'],
    ['烟囱口', '检查畅通', '检查防雨设施', '防雨、防鸟', '排查堵塞'],
    ['灶膛 / 灰坑', '检查余火', '完全冷却后清灰', '保持干燥', '专业检修'],
    ['炕面', '检查实际温度', '清洁干燥', '注意防潮', '检查裂缝'],
  ];
  return `<table class="bom season-table">
      <thead><tr><th>部件</th><th>❄️ 冬</th><th>🌱 春</th><th>☀️ 夏</th><th>🍂 秋</th></tr></thead>
      <tbody>${stateRows.map((r) => `<tr><td><b>${r[0]}</b></td>${r.slice(1).map((c, i) => `<td class="${i === SEASON_ORDER.indexOf(cur) ? 'cur' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
}

function tabSeason() {
  const { p } = state;
  const cur = scene3d?.state.season ?? state.season;
  const S = SEASONS[cur];
  const clim = CLIMATES[p.climate];
  const nav = SEASON_ORDER.map((k) => {
    const s = SEASONS[k];
    return `<button class="seasonbtn ${k === cur ? 'active' : ''}" data-season="${k}" ${state.build.on ? 'disabled' : ''} style="--sc:${s.color}">
      <span class="si">${SEASON_ICON[k]}</span><span class="sn">${s.name.split(' · ')[0]}</span><span class="st">${s.tag}</span>
    </button>`;
  }).join('');

  const li = (arr) => `<ul class="note-list">${arr.map((t) => `<li>${t}</li>`).join('')}</ul>`;

  let body = '';
  if (cur === 'winter') {
    body = `
    <div class="card season-main">
      <h3 style="color:${S.color}">${S.name} · ${S.headline}</h3>
      <p class="sub">采暖期：<b>${clim.period}</b>，约 <b>${clim.heatDays}</b> 天。当前方案每次烧 ${p.feedKg}kg × ${p.burnH}h，每天 ${p.burns} 次。</p>
      <h4>怎么睡炕</h4>
      ${li(S.sleep)}
      <h4>炕面温度怎么控</h4>
      <table class="bom">
        <thead><tr><th>被褥下炕面温度</th><th>怎么办</th></tr></thead>
        <tbody>${S.temp.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody>
      </table>
      <h4>每天怎么做</h4>
      ${li(S.doList)}
      <h4>不要这样</h4>
      <div class="box bad"><ul style="margin:0;padding-left:18px">${S.dont.map((t) => `<li>${t}</li>`).join('')}</ul></div>
    </div>`;
  } else {
    body = `
    <div class="card season-main">
      <h3 style="color:${S.color}">${S.name} · ${S.headline}</h3>
      ${S.when ? `<p class="sub"><b>什么时候做：</b>${S.when}</p>` : ''}
      ${S.core ? `<div class="box key">${S.core}</div>` : ''}
      <h4>怎么做</h4>
      ${li(S.doList)}
      <h4>不要这样</h4>
      <div class="box bad"><ul style="margin:0;padding-left:18px">${S.dont.map((t) => `<li>${t}</li>`).join('')}</ul></div>
    </div>`;
  }

  return `
  <div class="card">
    <h3>四季使用 <span class="tag">${clim.name} · 采暖期 ${clim.heatDays} 天</span></h3>
    <p class="sub">${clim.offSeason}</p>
    <div class="seasonbar">${nav}</div>
    <p class="sub" style="margin-top:8px" ${scene3d ? '' : 'hidden'}>切换季节后，中间三维视图会同步变化。冬季点火并显示被褥，其余三季熄火。夏季炕面换成竹凉席，开启透视可查看蓝色的<b>炕洞通风气流</b>。</p>
  </div>
  ${body}
  <div class="card">
    <h3>四季检查要点</h3>
    ${seasonTable(cur)}
    <div class="box key">${CO_NOTE} 停用期的维护应在确认没有余火后进行。</div>
  </div>
  <div class="card">
    <h3>为什么夏天还要管炕</h3>
    <ul class="note-list">
      <li>炕洞是一个<b>封闭空腔</b>，夏季地面潮气往上走，如果烟道两头都堵死，潮气就闷在炕洞里，炕面返潮、被褥发霉。</li>
      <li>炕体里的干土、炉渣是<b>多孔吸湿材料</b>，吸饱了水之后冬天烧炕要先烤干水分，升温慢一半。</li>
      <li>南方"夏天睡炕"是传统做法：砖石蓄热 + 炕洞通风，炕面比木床、板床凉快。铺上竹凉席就能直接睡。</li>
      <li>北方停火期注意防尘、防鸟筑巢和防雨，请按现场情况维护。</li>
    </ul>
  </div>`;
}

function bindSeasonEvents() {
  for (const b of $$('.seasonbtn')) {
    b.addEventListener('click', () => setSeason(b.dataset.season));
  }
}

function setSeason(k, fromLink = false) {
  if (!Object.hasOwn(SEASONS, k) || state.build.on) return;
  if (!fromLink) clearLinkParam('season');
  state.season = k;
  saveStore();
  scene3d?.setState({ season: k, fire: k === 'winter', heat: k === 'winter' && scene3d.state.heat });
  if (beforeLesson) Object.assign(beforeLesson.effects, { season: k, fire: k === 'winter', heat: scene3d.state.heat });
  syncSceneControls();
  if (state.tab === 'season') renderTab();
}
function tabLocal() {
  const { p } = state;
  const clim = CLIMATES[p.climate];
  return `
  <div class="card">
    <h3>${clim.name}：火炕该怎么做 <span class="tag">${clim.sub}</span></h3>
    <dl class="kv">
      <dt>采暖期</dt><dd>约 ${clim.heatDays} 天（${clim.period}）</dd>
      <dt>设计室外温度</dt><dd>${clim.outdoorT} ℃（昼夜 ±${clim.outSwing}℃）</dd>
      <dt>气候特征</dt><dd>${clim.cold}</dd>
    </dl>
    <ul class="note-list">
      ${clim.focus.map((t) => `<li>${t}</li>`).join('')}
    </ul>
    <div class="box key"><b>停火期怎么办：</b>${clim.offSeason}详见"四季"标签页。</div>
  </div>
  <div class="card">
    <h3>其他气候区对比</h3>
    <table class="bom">
      <thead><tr><th>气候区</th><th class="num">采暖期</th><th class="num">设计室外温度</th><th>代表地区</th></tr></thead>
      <tbody>
        ${Object.entries(CLIMATES).map(([k, c]) => `<tr class="${k === p.climate ? 'cur' : ''}"><td><b>${c.name}</b></td><td class="num">${c.heatDays} 天</td><td class="num">${c.outdoorT} ℃</td><td>${c.sub}</td></tr>`).join('')}
      </tbody>
    </table>
    <p class="sub">在左侧"气候区与房间"里切换气候区，设计温度、采暖期、燃料估算和分步教学里的本地提醒会自动跟着变。</p>
  </div>
  <div class="card">
    <h3>参考材料价 <span class="tag">可按当地实际改</span></h3>
    <p class="sub">以下为 2025 年下半年南方某县住建部门公布的建设工程材料信息价（赣县、大余、崇义、石城四地取中值），各地差异较大，采购时以当地最新信息价为准。左侧"参考单价"里可以逐项改成你所在地的价格。</p>
    <table class="bom">
      <thead><tr><th>材料</th><th class="num">参考价</th><th>说明</th></tr></thead>
      <tbody>
        <tr><td>页岩实心砖 240×115×53</td><td class="num">340~436 元/千块</td><td>北方用烧结普通砖或粉煤灰砖</td></tr>
        <tr><td>水泥 P.O42.5 袋装</td><td class="num">365~410 元/吨</td><td>—</td></tr>
        <tr><td>中粗砂</td><td class="num">140~170 元/m³</td><td>—</td></tr>
        <tr><td>碎石 5~25mm</td><td class="num">80~113 元/m³</td><td>—</td></tr>
        <tr><td>螺纹钢 HRB400 Φ10 内</td><td class="num">3405~3473 元/吨</td><td>—</td></tr>
        <tr><td>矿石渣 / 炉渣</td><td class="num">69~80 元/m³</td><td>保温蓄热层用，各地价差大</td></tr>
        <tr><td>商品砼 C25</td><td class="num">约 437 元/m³</td><td>小方量可现场拌合</td></tr>
        <tr><td>竹凉席</td><td class="num">约 25 元/m²</td><td>夏季铺炕面用</td></tr>
      </tbody>
    </table>
    <p class="sub">信息来源：赣县区（2025-12）、大余县（2025-09）、崇义县（2025-04）、石城县（2025-09）住建部门公布的材料价格信息。</p>
  </div>
  <div class="card">
    <h3>燃料选择</h3>
    ${Object.entries(FUELS).map(([, f]) => `<p><b>${f.name}</b>　热值约 ${f.hv} MJ/kg<br><span class="sub">${f.note}</span></p>`).join('')}
  </div>
  <div class="card">
    <h3>灶砌在室内还是室外</h3>
    <p class="sub">两种布局可用于比较模型和预算。实际方案请专业人员现场复核。</p>
    <table class="bom">
      <thead><tr><th>对比项</th><th>室内灶</th><th>室外灶</th></tr></thead>
      <tbody>
        <tr><td>卧室里有无明火</td><td>有</td><td><b>无</b></td></tr>
        <tr><td>CO 中毒风险</td><td>需现场核实</td><td>仍需核实穿墙接缝及排烟</td></tr>
        <tr><td>烟尘、柴灰</td><td>落在卧室</td><td>留在灶间</td></tr>
        <tr><td>灶体 12% 散热</td><td>进房间</td><td>留在室外</td></tr>
        <tr><td>施工</td><td>简单</td><td>要砌过墙烟道，灶间要有防雨棚</td></tr>
      </tbody>
    </table>
    <p class="sub">室外灶模型把灶台放在卧室墙外。按当前参数，过墙烟道经过房间墙 ${r3(state.g.roomWallT * 1000)} mm 和炕墙 ${r3(p.wallT * 1000)} mm。回洞式烟囱也位于墙外。</p>
    <p class="sub">在左侧"灶台与进出火口"里切换"灶台位置"，三维模型、施工图、材料清单和造价会自动跟着变。</p>
  </div>
  <div class="card">
    <h3>什么时候不建议做火炕</h3>
    <ul class="note-list">
      <li>房屋已经做了地暖或中央空调——重复投资。</li>
      <li>房间面积很小（&lt;8m²）且无法设置独立烟囱——排烟条件差。</li>
      <li>住宅位于城区、无法砌筑穿屋面烟囱——可用"电热炕"替代，但舒适度不同。</li>
      <li>家人对烟尘敏感，或无法保障通风和排烟。</li>
      <li>一年里真正需要取暖的时间不到 30 天，且无法接受停火期的封炕维护——火炕的性价比不高。</li>
    </ul>
  </div>`;
}

// ================= 三维工具栏 =================
const LAYERS = [
  ['room', '房间'], ['kangWall', '炕墙'], ['partition', '烟道隔墙'], ['slab', '炕面板'],
  ['plaster', '找平层'], ['finish', '装饰面'], ['ins', '保温层'], ['damp', '防潮层'],
  ['stove', '灶台'], ['port', '火口'], ['kangyan', '炕沿木'], ['furniture', '家具'],
];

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
    el.appendChild(chip);
  }
}

function syncChips() {
  for (const chip of $$('#layerChips .chip')) {
    const key = chip.dataset.layer;
    const on = scene3d.getLayerVisible(key);
    chip.hidden = !scene3d.groups[key];
    chip.disabled = !scene3d.layerAvailable(key);
    chip.className = 'chip ' + (on ? 'on' : 'off');
    chip.setAttribute('aria-pressed', on);
  }
}

let explodeFrame = 0;
let heatFrame = 0;

function syncExplosion() {
  const {explode, labels} = scene3d.state;
  dimensions?.setAvailable(state.step < 0 && !state.build.on && explode === 0);
  const percent = Math.round(explode * 100);
  $('#explode').value = percent;
  $('#explodeOut').textContent = percent + '%';
  const forced = explode > 0.12;
  const button = $('#btnLabels');
  button.classList.toggle('on', labels || forced);
  button.setAttribute('aria-pressed', labels || forced);
  button.disabled = forced;
  button.title = forced ? '展开视图自动显示标注' : '';
}

function syncSceneControls() {
  if (!scene3d) return;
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

function selectView(name, instant = false) {
  scene3d.setView(name, instant);
  for (const b of $$('[data-view]')) b.classList.toggle('active', b.dataset.view === name);
}

function applyCut() {
  const axis = $('#cutAxis').value;
  const size = axis === 'x' ? state.p.roomL : state.p.roomW;
  scene3d.setClip($('#cutOn').checked, axis, $('#cutPos').valueAsNumber / 100 * size);
  dimensions?.clearPoints();
}

function bindToolbar() {
  $('#stepPrev').addEventListener('click', () => gotoStep(state.step - 1));
  $('#stepNext').addEventListener('click', () => gotoStep(state.step === STEPS.length - 1 ? -1 : state.step + 1));
  $('#stepExit').addEventListener('click', () => gotoStep(-1));
  if (!scene3d) return;
  dimensions = initDimensions(scene3d, state, (key, value) => {
    if (key === 'kangL') state.p.autoKang = false;
    setP(key, value);
    clearLinkParam('p');
    syncForm();
    refresh();
    if (state.g.layoutWarnings.length) toast(state.g.layoutWarnings[0]);
  });
  for (const b of $$('[data-view]')) {
    b.addEventListener('click', () => selectView(b.dataset.view));
  }
  const ex = $('#explode');
  ex.addEventListener('input', () => {
    cancelAnimationFrame(explodeFrame);
    scene3d.setState({ explode: ex.valueAsNumber / 100 });
    syncExplosion();
  });
  $('#btnExplodeAnim').addEventListener('click', () => {
    cancelAnimationFrame(explodeFrame);
    const from = scene3d.state.explode, to = from > 0.5 ? 0 : 1;
    selectView(to ? 'explode' : 'iso');
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 1400);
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
      const k = Math.min(1, (now - t0) / 7000);
      scene3d.setState({ heatT: k });
      updateHeatNow();
      if (k < 1) heatFrame = requestAnimationFrame(step);
    };
    heatFrame = requestAnimationFrame(step);
  });

}

function updateHeatNow() {
  const mean = scene3d.displayedHeatMean;
  const progress = scene3d.state.heatT;
  $('#heatNow').textContent = progress >= 1 ? `模拟炕面均温 ${r1(mean)}℃`
    : `演示炕面均温 ${r1(mean)}℃（${Math.round(progress * 100)}%）`;
  $('#heatMarker').style.left = heatScalePosition(mean) * 100 + '%';
}

// ================= 步骤教学 =================
let beforeLesson = null;
const LESSON_SEASONS = { sleep: 'winter', sealoff: 'spring', summer: 'summer', reopen: 'autumn' };

function beginLesson() {
  cancelAnimationFrame(explodeFrame);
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
  cancelAnimationFrame(explodeFrame);
  scene3d?.clearStep();
  if (beforeLesson) {
    scene3d.hiddenLayers = beforeLesson.layers;
    scene3d.setState(beforeLesson.effects);
    selectView(beforeLesson.view);
    scene3d.focus(beforeLesson.position, beforeLesson.target);
    beforeLesson = null;
  }
  state.step = -1;
  syncSceneControls();
}

function focusTeachingStep(s) {
  $('#stepTitle').textContent = `${s.title} · ${s.dur}`;
  if (!scene3d) return;
  const season = LESSON_SEASONS[s.id] || state.season;
  const view = lessonView(s);
  scene3d.setState({ season, fire: season === 'winter' && s.id !== 'sleep', heat: season === 'winter' && scene3d.state.heat });
  scene3d.focusStep({ ...s, view, highlight: highlightedLayers(s) });
  for (const b of $$('[data-view]')) b.classList.toggle('active', b.dataset.view === view.cam);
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
  syncSceneControls();
  state.tab = 'steps';
  for (const t of $$('#tabs button')) t.classList.toggle('active', t.dataset.tab === 'steps');
  renderTab();
}

// ================= 从零搭建 =================
const BUILD_STEP_SECONDS = 5.5;
const DRY_IDX = STEPS.findIndex((s) => s.id === 'dry');

function startBuild() {
  beginLesson();
  state.build.on = true;
  $('#stepBar').hidden = true;
  $('#buildBar').hidden = false;
  $('#btnBuild').classList.add('on');
  $('#btnBuild').textContent = '🧱 搭建中…';
  state.tab = 'steps';
  for (const t of $$('#tabs button')) t.classList.toggle('active', t.dataset.tab === 'steps');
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
  $('#btnBuild').textContent = '🧱 从零开始搭建';
  scene3d.setBuildMode(false);
  endLesson();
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
  if (!el) return;
  el.innerHTML = STEPS.map((s, i) => `<button class="bb-dot" data-i="${i}" title="第 ${i + 1} 步 · ${s.title}"><i></i><span>${i + 1}</span></button>`).join('');
  for (const d of $$('.bb-dot', el)) {
    d.addEventListener('click', () => {
      setBuildPlaying(false);
      gotoBuildStep(+d.dataset.i);
    });
  }
}

function gotoBuildStep(i, instant = false) {
  if (i < 0 || i >= STEPS.length) return;
  const prev = state.step;
  cancelAnimationFrame(explodeFrame);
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
  for (const b of $$('[data-view]')) b.classList.toggle('active', b.dataset.view === view.cam);

  $('#bbNo').textContent = `第 ${i + 1}/${STEPS.length} 步`;
  $('#bbTitle').textContent = `${s.title} · ${s.dur}`;
  const names = buildNewNames(STEPS[i].id);
  $('#bbNew').textContent = names.length ? `本步砌出：${names.join('、')}` : '本步不新增部件（检查 / 烘炕 / 使用）';
  $('#bbPrev').disabled = i === 0;
  $('#bbNext').textContent = i === STEPS.length - 1 ? '完成' : '下一步 →';
  for (const d of $$('#bbTrack .bb-dot')) {
    const k = +d.dataset.i;
    d.classList.toggle('done', k < i);
    d.classList.toggle('cur', k === i);
  }
  if (i === STEPS.length - 1) setBuildPlaying(false);
  else if (!state.build.playing) $('#bbPlay').textContent = '▶ 继续播放';
  syncSceneControls();
  if (state.tab === 'steps' || state.tab === 'season') renderTab();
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

// ================= 导入 / 导出 / 打印 =================
function getSnapshot() {
  flushParamChange();
  return structuredClone({ params: state.p, calibration: state.calibration, done: [...state.done] });
}

function normalizeSnapshot(data) {
  return { params: importDesign(data), calibration: normalizeCalibration(data.calibration), done: completedSteps(data.done) };
}

function loadSnapshot({ params, calibration = null, done = [] }, message) {
  clearLinkParam('p');
  state.p = structuredClone(params);
  state.calibration = structuredClone(calibration);
  state.done = new Set(done);
  syncForm();
  refresh();
  toast(message);
}

function replaceDesign(params, message) {
  if (state.calibration && !confirm('更换方案会清除当前的测温记录。请先用「保存与对比」保存需要保留的方案。确定继续吗？')) return;
  loadSnapshot({ params }, message);
}

function bindImport() {
  const dialog = $('#importDlg'), input = $('#importFile');
  const status = $('#importStatus'), apply = $('#importApply');
  let pending;
  $('#btnImport').addEventListener('click', () => {
    pending = null;
    input.value = '';
    status.textContent = '';
    apply.disabled = true;
    dialog.showModal();
  });
  input.addEventListener('change', async () => {
    pending = null;
    apply.disabled = true;
    const file = input.files[0];
    status.textContent = '';
    if (!file) return;
    if (file.size > 1024 * 1024) {
      status.textContent = '文件超过 1 MB，请检查是否为导出的设计 JSON。';
      return;
    }
    try {
      const snapshot = normalizeSnapshot(parseDesignFile(await file.text()));
      if (input.files[0] !== file) return;
      const { params, calibration } = snapshot;
      const g = derive(params);
      const result = compute(params, g);
      status.textContent = `${CLIMATES[params.climate].name} · 房间 ${params.roomL} × ${params.roomW} m · ${FLUE_TYPES[params.flueType].name}。\n${totalLabel(result.cost)} ${quoteMoney(result.cost.total)}，${result.checks.filter(c => c.level === 'warn').length} 项需调整。`;
      status.textContent += calibration ? `\n含 ${calibration.samples.length} 条测温记录。` : '\n不含测温记录。';
      pending = snapshot;
      apply.disabled = false;
    } catch (err) {
      if (input.files[0] === file) status.textContent = err.message || '无法读取设计文件。';
    }
  });
  $('#importCancel').addEventListener('click', () => dialog.close());
  $('#importForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!pending) return;
    dialog.close();
    loadSnapshot(pending, '已载入设计并重新计算');
  });
}

function download(name, data, mime) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function exportAs(kind) {
  flushParamChange();
  const { p, g, r } = state;
  const today = new Date();
  const stamp = [today.getFullYear(), today.getMonth() + 1, today.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  if (kind === 'json') {
    download(`火炕设计_${stamp}.json`, JSON.stringify({ ...getSnapshot(), derived: { kangH: g.kangH, nCh: g.nCh, chW: g.chW, riseTotal: g.riseTotal }, cost: r.cost.total, budget: r.cost, items: r.bom }, null, 2), 'application/json');
  } else if (kind === 'measurements') {
    download(`测温记录_${stamp}.csv`, measurementCSV(state.calibration.samples), 'text/csv;charset=utf-8');
  } else if (kind === 'csv') {
    const rows = [['类别', '名称', '规格', '数量', '单位', '单价(元)', '计入合价(元)', '状态', '备注']];
    for (const [key, title] of Object.entries(BUDGET_GROUPS)) {
      for (const i of r.bom.filter(i => i.group === key))
        rows.push([title, i.name, i.spec, i.qty, i.unit, i.price?.toFixed(2) ?? '', i.price === null ? '' : (i.included ? i.amount : 0).toFixed(2), !i.included ? '未选购' : i.price === null ? '待报价' : '已计入', i.note]);
      rows.push([title, '小计', '', '', '', '', r.cost[key].toFixed(2), '', '']);
    }
    rows.push(['', totalLabel(r.cost), '', '', '', '', r.cost.total.toFixed(2), '', r.cost.unquoted ? `${r.cost.unquoted} 项待报价` : '']);
    const csv = '\uFEFF' + rows.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    download(`火炕材料清单_${stamp}.csv`, csv, 'text/csv;charset=utf-8');
  } else if (kind.startsWith('svg-')) {
    const sheet = SHEETS.find(s => s.key === kind.slice(4));
    download(`${sheet.title}_${stamp}.svg`, sheet.render(p, g), 'image/svg+xml');
  } else if (kind === 'png') {
    const url = scene3d.screenshot();
    const a = document.createElement('a');
    a.href = url; a.download = `火炕效果图_${stamp}.png`; a.click();
  }
  toast('已导出');
}

function buildPrintable() {
  const { p, g, r } = state;
  const sec = (title, html) => `<div class="p-sec"><h2>${title}</h2>${html}</div>`;
  const kv = (rows) => `<table><tbody>${rows.map(([a, b]) => `<tr><th style="width:34%">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
  const el = $('#printable');
  el.innerHTML = `
  <div class="p-page">
    <div class="p-head"><h1>火炕施工说明书</h1>
      <p>生成日期 ${new Date().toLocaleDateString('zh-CN')}　·　${FLUE_TYPES[p.flueType].name}　·　${KANG_TYPES[p.type].name}　·　${g.stoveOut ? '室外灶' : '室内灶'}　·　房间 ${p.roomL}×${p.roomW}×${p.roomH}m</p></div>
    <div class="p-warn"><b>安全须知　</b>${CO_NOTE}${g.stoveOut ? '请同时核查过墙烟道和接缝。' : '请勿在卧室内使用煤炉、炭火等取暖设备。'}${REVIEW_NOTE}</div>
    ${sec('一、设计参数', kv([
    ['房间 长×进深×层高', `${p.roomL} × ${p.roomW} × ${p.roomH} m`],
    ['户型布置', g.layout.summary],
    ['围护结构', ENVELOPE[p.envelope].name],
    ['设计温度', `室外 ${p.outdoorT}℃（昼夜 ±${p.outSwing}℃）/ 室内 ${p.indoorT}℃`],
    ['炕 长×宽×高', `${g.kangL.toFixed(2)} × ${g.kangW.toFixed(2)} × ${r3(g.kangH)} m`],
    ['炕型 / 保温层', `${KANG_TYPES[p.type].name} / ${(p.insT * 1000).toFixed(0)} mm`],
    ['烟道', `${FLUE_TYPES[p.flueType].name}，${g.nCh} 条 × ${(g.chW * 1000).toFixed(0)}mm 宽 × ${(p.flueH * 1000).toFixed(0)}mm 高，坡度 ${(g.slope * 1000).toFixed(0)}‰（总抬升 ${(g.riseTotal * 1000).toFixed(0)}mm）`],
    ['炕面板', `${p.slabType === 'cast' ? '现浇 C25 钢筋混凝土' : '预制空心板'}，厚 ${(p.slabT * 1000).toFixed(0)}mm`],
    ['灶台', `${g.stoveOut ? '室外' : '室内'}，${p.stoveL}×${p.stoveW}×${r3(g.stoveH)} m${g.stoveOut ? `，过墙烟道长 ${(g.throatLen * 1000).toFixed(0)}mm` : ''}`],
    ['进火口（喉眼）', `${(p.inW * 1000).toFixed(0)} × ${(p.inH * 1000).toFixed(0)} mm，底标高 ${(g.inBot * 1000).toFixed(0)}mm，上檐距板底 ${(p.inTopGap * 1000).toFixed(0)}mm`],
    ['出烟口', `${(p.outW * 1000).toFixed(0)} × ${(p.outH * 1000).toFixed(0)} mm，底标高 ${(g.outBot * 1000).toFixed(0)}mm${g.chimOutside ? `，过墙长 ${(g.outPortLen * 1000).toFixed(0)}mm` : ''}`],
    ['烟囱', `内径 ${(p.chimIn * 1000).toFixed(0)}mm，高 ${p.chimH}m，位于${g.layout.chimneyWallName}一侧${g.chimOutside ? '（室外）' : ''}`],
    ['燃料与运行', `${FUELS[p.fuel].name}，每次 ${p.feedKg}kg × ${p.burnH}h，每天 ${p.burns} 次，目标炕面 ${p.surfT}℃`],
  ]))}
    ${sec('二、热工与排烟校核', kv([
    ['房间需热量', `${r1(r.heat.Qneed)} W（${r1(r.heat.perM2)} W/m²）`],
    ['燃料放热功率', `${r1(r.flue.P_fuel)} kW，烟气量 ${r1(r.flue.Vg)} m³/h`],
    ['炕体吸热功率', `${r1(r.absorb.Qk)} kW（占燃料 ${r1(r.absorb.ratioK * 100)}%）`],
    ['系统热效率（含做饭）', `${r1(r.absorb.sysEta * 100)}%，其中进入卧室 ${r1(r.absorb.roomEta * 100)}%`],
    ['烟囱出口烟温', `${r1(r.absorb.T_top)} ℃`],
    ['喉眼 / 烟囱 / 烟道流速', `${r3(r.flue.v_throat)} / ${r3(r.flue.v_chim)} / ${r3(r.flue.v_leg)} m/s`],
    ['烟气停留时间', `${r1(r.flue.tRes)} 秒`],
    ['烟囱抽力 / 系统阻力', `${r1(r.draft.dP_avail)} Pa / ${r2(r.draft.dP_req)} Pa`],
    ['24h 模拟结果', `炕面 ${r1(r.sim.statK.min)}~${r1(r.sim.statK.max)}℃（均 ${r1(r.sim.statK.avg)}℃），室温 ${r1(r.sim.statR.min)}~${r1(r.sim.statR.max)}℃（均 ${r1(r.sim.statR.avg)}℃）`],
  ]))}
    ${sec('三、升温与燃料预测', kv([
    ['冷炕烧到目标炕温', r.forecast.cold.tTarget ? `${r1(r.forecast.cold.tTarget)} 小时，约需 ${r1(r.forecast.cold.firstKg)} kg` : '36 小时内到不了'],
    ['头 1 小时温度变化', signedTemperature(r.forecast.cold.rate1h)],
    ['末次投料时段炕面升温', `+${r1(r.forecast.burn.riseK)} ℃，峰值 ${r1(r.forecast.burn.peakT)}℃${r.sim.fire.some(n => n > 1) ? '（重叠时段按批次累加热量）' : ''}`],
    ['停火后保温时间', coolingText(r.forecast.burn)],
    ['每天燃料', `${r1(r.forecast.fuel.perDay)} kg（每次 ${r1(r.forecast.fuel.perBurn)} kg × ${p.burns} 次）`],
    ['首次点火', r.forecast.cold.firstKg ? `约 ${r1(r.forecast.cold.firstKg)} kg` : '—'],
    ['整个采暖季', `约 ${Math.round(r.forecast.fuel.perSeason)} kg ≈ ${fmtMoney(r.forecast.fuel.costSeason)}（${r.forecast.fuel.heatDays} 天）`],
  ]))}
    <div class="p-warn"><b>设计校验　${checkSummary(r.checks)}</b>
      ${r.checks.filter(c => c.level === 'warn' || c.level === 'site').map(c =>
        `<div>${CHECK_LABELS[c.level]} · ${c.title}：${c.value}（${c.req}）。${c.note}</div>`).join('')}
    </div>
  </div>

  ${SHEETS.map(sheet => `<div class="p-page print-sheet">${sec(sheet.title, sheet.render(p, g))}</div>`).join('')}

  <div class="p-page">
    ${sec('五、四季使用与封炕', `
      <p><b>${CLIMATES[p.climate].name}（${CLIMATES[p.climate].sub}）采暖期约 ${CLIMATES[p.climate].heatDays} 天（${CLIMATES[p.climate].period}）。</b>${CLIMATES[p.climate].offSeason}</p>
      ${seasonTable()}
      <p>${CO_NOTE} 停用期的维护应在确认没有余火后进行。</p>
      ${SEASON_ORDER.map((k) => {
    const S = SEASONS[k];
    const list = k === 'winter' ? S.sleep : S.doList;
    return `<h3>${SEASON_ICON[k]} ${S.name} · ${S.headline}</h3>
      ${S.when ? `<p><b>什么时候做：</b>${S.when}</p>` : ''}
      ${S.core ? `<p>${S.core}</p>` : ''}
      <ul>${list.map((t) => `<li>${t}</li>`).join('')}</ul>
      <p><b>不要这样：</b>${S.dont.join('；')}</p>`;
  }).join('')}
    `)}
  </div>

  <div class="p-page">
    ${sec('六、施工与采购预算', budgetTable(r))}
    ${calibrationSummary(state)}
  </div>

  ${STEPS.map((raw, i) => {
    const s = resolveStep(raw, p);
    return `<div class="p-page">
    <div class="p-head"><h1>第 ${i + 1} 步 · ${s.title}</h1><p>${s.phase} · 预计 ${s.dur}</p></div>
    <p><b>目标：</b>${s.goal}</p>
    ${sec('工具', s.tools.join('、'))}
    ${sec('材料', s.materials.join('、'))}
    ${sec('做法要点', `<ol>${s.points.map((t) => `<li>${t}</li>`).join('')}</ol>`)}
    ${sec('验收标准', s.accept)}
    ${sec('常见错误', `<ul>${s.mistakes.map((t) => `<li>${t}</li>`).join('')}</ul>`)}
    ${sec(`${CLIMATES[p.climate].name}提醒`, s.local)}
  </div>`;
  }).join('')}`;
}

// ================= URL 哈希深链 =================
function applyHash(initial = false) {
  const q = new URLSearchParams(location.hash.slice(1));
  let changed = false;
  if (q.has('p')) {
    let params;
    try { params = JSON.parse(q.get('p')); }
    catch { toast('链接中的设计参数无效，已保留当前方案'); }
    if (params && typeof params === 'object' && !Array.isArray(params)) {
      state.p = loadParams(params, state.p);
      syncForm();
      changed = true;
    }
  }
  if (initial || changed) refresh();
  if (!location.hash) return;
  if (q.has('tab')) {
    const tab = $$('#tabs button').find(t => t.dataset.tab === q.get('tab'));
    if (tab) tab.click();
  }
  if (q.has('season')) setSeason(q.get('season'), true);
  if (scene3d) applyViewHash(q);
  if (q.has('step') && /^\d+$/.test(q.get('step'))) gotoStep(Number(q.get('step')));
  syncSceneControls();
  renderTab();
}

function applyViewHash(q) {
  const view = q.get('view');
  if (view === 'explode' || $$('[data-view]').some(b => b.dataset.view === view)) selectView(view, true);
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
  scene3d.setState(patch);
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

// ================= 启动 =================
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
}

function init() {
  loadStore();
  buildForm();
  const canvas = document.createElement('canvas');
  if (canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })) {
    scene3d = new KangScene($('#canvas3d'), $('#labels3d'), canvas);
    buildLayerChips();
    bindBuildBar();
    $('#heatBar').src = heatLegendCanvas();
    $('#heatMin').textContent = '≤' + HEAT_RANGE[0] + '℃';
    $('#heatMax').textContent = '≥' + HEAT_RANGE[1] + '℃';
  } else {
    for (const el of $$('.toolbar, #btnBuild, #canvas3d, #exportDlg [value=png]')) el.hidden = true;
    $('#fallbackView').hidden = false;
    $('#fallbackPlan').addEventListener('click', () => {
      flushParamChange();
      showSheet('plan');
    });
  }
  bindToolbar();
  bindImport();
  const openProjects = initProjects($('#projectsDlg'), { getSnapshot, loadSnapshot, normalizeSnapshot });
  $('#btnProjects').addEventListener('click', () => {
    if (state.build.playing) setBuildPlaying(false);
    openProjects();
  });
  $('#paramsToggle').addEventListener('click', e => {
    const open = $('#paramsPane').classList.toggle('params-open');
    e.currentTarget.textContent = open ? '收起参数' : '展开参数';
    e.currentTarget.setAttribute('aria-expanded', open);
  });
  $('#btnLayout').addEventListener('click', () => {
    if (matchMedia('(max-width: 1040px)').matches && !$('#paramsPane').classList.contains('params-open')) $('#paramsToggle').click();
    const control = $('[data-key=kangWall] select');
    control.closest('details').open = true;
    control.scrollIntoView({ block: 'center' });
    control.focus({ preventScroll: true });
  });

  for (const t of $$('#tabs button')) {
    t.addEventListener('click', () => {
      if (state.tab !== t.dataset.tab) $('#tabBody').scrollTop = 0;
      state.tab = t.dataset.tab;
      for (const x of $$('#tabs button')) x.classList.toggle('active', x === t);
      renderTab();
    });
  }
  $('#preset').addEventListener('change', (e) => {
    const v = e.target.value;
    if (!v) return;
    replaceDesign(presetParams(v, state.p), '已载入预设方案');
    e.target.value = '';
  });
  $('#btnReset').addEventListener('click', () => {
    replaceDesign(structuredClone(DEFAULTS), '已恢复默认');
  });
  $('#btnExport').addEventListener('click', () => {
    $('#exportDlg [value=measurements]').hidden = !state.calibration;
    $('#exportDlg').showModal();
  });
  $('#exportDlg form').addEventListener('submit', e => {
    const kind = e.submitter?.value;
    if (kind && kind !== 'cancel') exportAs(kind);
  });
  $('#drawDlgClose').addEventListener('click', () => $('#drawDlg').close());
  $('#quoteForm').addEventListener('submit', saveQuotes);
  $('#quoteCancel').addEventListener('click', () => $('#quoteDlg').close());
  $('#drawSheet').innerHTML = SHEETS.map(s => `<option value="${s.key}">${s.title}</option>`).join('');
  $('#drawSheet').addEventListener('change', e => showSheet(e.target.value));
  $('#drawZoomOut').addEventListener('click', () => zoomSheet(zoomIndex - 1));
  $('#drawZoomIn').addEventListener('click', () => zoomSheet(zoomIndex + 1));
  $('#drawFit').addEventListener('click', () => zoomSheet(0));
  $('#drawDlgSave').addEventListener('click', () => exportAs('svg-' + $('#drawSheet').value));
  $('#drawDlg').addEventListener('click', (e) => { if (e.target.id === 'drawDlg') $('#drawDlg').close(); });
  let printedResult;
  function preparePrint() {
    flushParamChange();
    if (printedResult === state.r) return;
    buildPrintable();
    printedResult = state.r;
  }
  window.addEventListener('beforeprint', preparePrint);
  window.addEventListener('afterprint', () => { printedResult = null; });
  $('#btnPrint').addEventListener('click', () => {
    preparePrint();
    window.print();
  });

  scene3d?.setState({ season: state.season, fire: state.season === 'winter' });
  applyHash(true);
  window.__kang = { state, scene3d, gotoStep, refresh, setSeason };
  window.addEventListener('hashchange', () => applyHash());
  window.addEventListener('pagehide', () => { if (refreshTimer !== null) saveStore(); });
  window.addEventListener('keydown', (e) => {
    if ($('dialog[open]') || e.target.closest('input, select, textarea, [contenteditable="true"]') || e.altKey || e.ctrlKey || e.metaKey) return;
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
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
