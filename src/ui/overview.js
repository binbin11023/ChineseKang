import { siteProgress } from '../siteRecords.js';
import { stoveLabel, potLabel } from '../appliances.js';
import { livingLabel } from '../living.js';
import { CLIMATES, KANG_TYPES, FUELS } from '../geom.js';
import { r1, r2, r3 } from '../calc.js';
import { calibrationSummary } from '../calibration.js';
import { quoteMoney, totalLabel } from './quotes.js';
import { $ } from './dom.js';

export function fmtMoney(v) { return '¥' + Math.round(v).toLocaleString('zh-CN'); }
export function signedTemperature(v) { return (r1(v) > 0 ? '+' : '') + r1(v) + '℃'; }

const budgetLink = cost => `${totalLabel(cost)} <b>${quoteMoney(cost.total)}</b>`;
const seasonalCost = fuel => `约 ${Math.round(fuel.perSeason)} kg ≈ ${fmtMoney(fuel.costSeason)} <small>（${fuel.heatDays} 天，${r2(fuel.fuelPrice)} 元/kg）</small>`;

// 保留两张图表和当前读数，改价时只替换两处金额。
export function updateOverviewPrices(root, r) {
  $('[data-jump=bom]', root).innerHTML = budgetLink(r.cost);
  $('[data-season-cost]', root).innerHTML = seasonalCost(r.forecast.fuel);
}

export function tabOverview(state) {
  const { p, g, r } = state;
  const s = r.sim;
  const ab = r.absorb;
  const warnings = r.checks.filter(c => c.level === 'warn').length;
  const site = siteProgress(state);
  const stack = [
    ...(p.stoveKind === 'heater' ? [] : [['锅具做饭', ab.ratioPot, '#8b5a2b']]),
    [g.stoveOut ? '灶体散热（留在室外）' : '灶体向室内', ab.ratioStove, g.stoveOut ? '#7a8b99' : '#c0843c'],
    ['炕体吸收', ab.ratioK, '#c2410c'],
    ['烟囱排走', ab.ratioStack, '#9aa3ad'],
  ];
  return `
  ${g.smokePauseReason ? `<div class="safety"><b>${g.smokePauseReason}</b><p>请先复核尺寸。温度和燃料估算未计入该问题。</p></div>` : ''}
  <div class="card key-results">
    <h3>模拟结果 <span class="tag">${CLIMATES[p.climate].name} · ${KANG_TYPES[p.type].name} · ${g.stoveOut ? '室外灶' : '室内灶'}</span></h3>
    <div class="metrics">
      <div>炕面平均温度<div class="big">${r1(s.statK.avg).toFixed(1)}<small> ℃</small></div>
        <div class="sub">${r1(s.statK.min)}–${r1(s.statK.max)}℃ · 目标 ${p.surfT}℃</div></div>
      <div>室内平均温度<div class="big">${r1(s.statR.avg).toFixed(1)}<small> ℃</small></div>
        <div class="sub">${r1(s.statR.min)}–${r1(s.statR.max)}℃ · 达标 ${r1(s.comfortHours)}h</div></div>
    </div>
    <div class="result-links">
      <button data-jump="bom">${budgetLink(r.cost)}</button>
      <button data-jump="checks" class="${warnings ? 'needs-review' : ''}">${warnings ? warnings + ' 项需调整' : site.title}</button>
    </div>
  </div>

  <div class="card">
    <h3>24 小时温度曲线 <span class="tag">模拟第 4 天</span></h3>
    <div class="temp-chart" data-chart="day"></div>
    <p class="sub">浅橙色为烧火时段。${s.fire.some(n => n > 1) ? '深橙色表示两批燃料的燃烧时段重叠，模拟按批次累加热量。' : ''}曲线为模拟值。</p>
  </div>

  <div class="card cal-entry">
    <div><b>实测温度校准${state.calibration ? ' · ' + state.calibration.samples.length + ' 个时刻' : ''}</b><button class="tbtn" id="btnCalibrate" aria-haspopup="dialog">${state.calibration ? '查看与编辑' : '录入测温数据'}</button></div>
    ${calibrationSummary(state, false) || '<p class="sub">每项录入至少 4 个时刻的温度，即可核对预测误差。</p>'}
  </div>

  ${forecastCard(state)}

  <div class="card">
    <h3>燃料热量去向</h3>
    <div class="stack">${stack.map(([, v, c]) => `<div style="width:${(v * 100).toFixed(1)}%;background:${c}" title="${(v * 100).toFixed(0)}%">${v > 0.09 ? (v * 100).toFixed(0) + '%' : ''}</div>`).join('')}</div>
    <div class="legend">${stack.map(([n, v, c]) => `<span><i style="background:${c}"></i>${n} ${(v * 100).toFixed(0)}%</span>`).join('')}</div>
    <p class="sub">模型估算系统总热效率${p.stoveKind === 'heater' ? '' : '（含做饭）'}约 <b>${r1(ab.sysEta * 100)}%</b>，进入卧室的热量约占燃料热量的 <b>${r1(ab.roomEta * 100)}%</b>。${g.stoveOut ? '室外灶的散热未计入卧室。' : ''}</p>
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
      <dt>灶台</dt><dd>${stoveLabel(p)} · ${g.stoveOut ? '室外' : '室内'} · ${p.stoveL}×${p.stoveW}×${r3(g.stoveH)} m</dd>
      <dt>灶口与锅</dt><dd>朝${g.layout.facingName} · ${potLabel(g)}</dd>
      ${g.living ? `<dt>实景试摆</dt><dd>${livingLabel(g)}</dd>` : ''}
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
export function coolingText(burn) {
  if (burn.holdH === 0) return '停火时炕面未超过 25℃，保温时长为 0 小时';
  const duration = burn.holdAllDay ? '至少 24 小时' : `约 ${r1(burn.holdH)} 小时`;
  return `停火且不再添火，炕面 ≥25℃ 可维持${duration}`;
}

function forecastCard(state) {
  const { p, g, r } = state;
  const f = r.forecast;
  const fuelName = FUELS[p.fuel].name;
  const tT = f.cold.tTarget;
  const reach = (v) => (f.cold.reach[v] ? `${r1(f.cold.reach[v])}h` : '—');
  return `
  <div class="card">
    <h3>升温与燃料预测 <span class="tag">${fuelName}</span></h3>
    <div class="metrics">
      <div><div class="sub">冷炕烧到目标 ${p.surfT}℃</div>
        <div class="big">${tT ? r1(tT) : '—'}<small> 小时</small></div>
        <div class="sub">${tT ? `连续烧约 ${r1(f.cold.firstKg)} kg` : '36 小时内到不了'} · 头 1 小时 ${signedTemperature(f.cold.rate1h)}</div></div>
      <div><div class="sub">末次投料时段炕面升温</div>
        <div class="big">+${r1(f.burn.riseK)}<small> ℃</small></div>
        <div class="sub">峰值 ${r1(f.burn.peakT)}℃ · ${coolingText(f.burn)}</div></div>
    </div>
    <div class="temp-chart" data-chart="cold"></div>
    <p class="sub" style="margin-top:4px">上图模拟炕面从 ${r1(f.cold.startT)}℃ 开始连续加热的前 12 小时。达到 25℃ / 30℃ / 35℃ 分别需要 ${reach(25)} / ${reach(30)} / ${reach(35)}。</p>
    <dl class="kv">
      <dt>每次投料</dt><dd>${r1(f.fuel.perBurn)} kg × ${p.burnH} 小时</dd>
      <dt>每天燃料</dt><dd>${r1(f.fuel.perDay)} kg <small>（${p.burns} 次）</small></dd>
      <dt>首次点火</dt><dd>${f.cold.firstKg ? `约 ${r1(f.cold.firstKg)} kg` : '—'} <small>（冷炕连续烧到目标温度）</small></dd>
      <dt>整个采暖季</dt><dd data-season-cost>${seasonalCost(f.fuel)}</dd>
      <dt>房间能升到</dt><dd>室温 ${r1(f.room.min)}~${r1(f.room.max)}℃（均 ${r1(f.room.avg)}℃），≥12℃ 达标 ${r1(f.room.comfortHours)} 小时/天</dd>
    </dl>
    ${g.stoveOut ? '<p class="sub">室外灶的灶体散热留在室外。可以用“按目标炕温自动配燃料”比较不同方案的模拟结果。</p>' : ''}
  </div>`;
}
