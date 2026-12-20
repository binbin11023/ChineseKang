import { CLIMATES, KANG_TYPES, FUELS } from '../geom.js';
import { BUDGET_GROUPS } from '../budget.js';
import { quoteMoney, totalLabel } from './quotes.js';
import { $ } from './dom.js';
import { icon } from './quickGraphics.js';
import { openings, plainIssue } from './quickPlan.js';
import { cm, kangLengthNote, stoveDimensions, stoveFit } from '../stove.js';
import { potLabel, stoveLabel, stoveSizeKeys, stoveReadings } from '../appliances.js';
import { livingLabel } from '../living.js';
import { siteProgress } from '../siteRecords.js';
import { issueAdvice } from './advice.js';

const temp = t => `${t.toFixed(1)}℃`;
const range = stats => `${temp(stats.min)} 至 ${temp(stats.max)}`;
const row = (label, value) => `<div class="simple-row"><span>${label}</span><b>${value}</b></div>`;

// 界面和下载图片使用同一组数字及复核项。只读取已有计算结果。
export function summaryData(state) {
  const { p, g, r } = state;
  const { cost, checks, sim } = r;
  const review = checks.filter(c => c.level === 'warn').map(c => issueAdvice(state, c));
  const site = checks.filter(c => c.level === 'site');
  const pending = r.bom.filter(i => i.included && i.price === null).map(i => i.name);
  const dimensions = `${p.roomL} × ${p.roomW} × ${p.roomH} 米`;
  const room = `${CLIMATES[p.climate].name} · ${dimensions}`;
  const kang = `${KANG_TYPES[p.type].name}靠${g.layout.kangWallName} · ${+g.kangL.toFixed(2)} × ${p.kangW} 米`;
  const stove = `${p.existingStove ? '' : '新建'}${stoveLabel(p)} · ${g.stoveOut ? '室外灶 · ' + g.layout.stoveWallName + '外' : '室内靠' + g.layout.stoveWallName}`;
  const stoveSize = stoveDimensions(p, g);
  const entered = stoveReadings(p,state.stoveReadings);
  const unfilled = p.existingStove ? stoveSizeKeys(p).filter(key => !entered[key]) : [];
  const stoveDetail = `灶口朝${g.layout.facingName} · ${potLabel(g)}`;
  const wallDistances = p.existingStove ? [
    !g.stoveOut && `灶侧到${g.layout.stoveWallName} ${cm(p.stoveOffset)} 厘米`,
    `灶背到${g.layout.kangWallName} ${cm(p.stoveBack)} 厘米`,
  ].filter(Boolean).join(' · ') : '';
  const lengthNote = p.autoKang ? kangLengthNote(p, g) : '';
  const needsFit = stoveFit(p, g).conflicts.length > 0;
  const needsReview = needsFit || review.length > 0;
  const temperatures = g.smokePauseReason ? '烟气路径不通，先复核布局和烟道' : `炕面 ${temp(sim.statK.avg)} · 室温 ${temp(sim.statR.avg)}`;
  const price = `${quoteMoney(cost.total)}${pending.length ? ` · ${pending.length} 项另计` : ''}`;
  const conditions = `室外设为 ${p.outdoorT}℃，${FUELS[p.fuel].name.split('（')[0]}每天 ${p.burns} 次，每次 ${p.feedKg} 千克`;
  const issues = [...new Set(g.warnings.filter(w => !w.startsWith('室外灶模型中')).map(plainIssue))];
  if (g.living) issues.push(...g.living.notes);
  const progress = siteProgress(state);
  const siteItems = site.map(c => c.siteKey === 'roof' ? '请师傅量烟囱口与屋脊的高差' :
    c.siteKey === 'air' ? '检查通风、烟道密封和一氧化碳报警器' : c.title);
  return { room, dimensions, kang, stove, stoveSize, stoveDetail, wallDistances, lengthNote, needsFit, needsReview, unfilled,
    doors: openings(g), temperatures, price, conditions, pending, review, site, siteItems, progress, issues };
}

export function renderSummary(state) {
  const data = summaryData(state);
  const { room, kang, stove, stoveSize, stoveDetail, wallDistances, price, temperatures, unfilled } = data;
  const extra = value => value ? `<small>${value}</small>` : '';
  const scope = state.p.existingStove ? '已有灶不重复计价，改接另计' :
    state.p.stoveKind === 'heater' && state.r.bom.some(i => i.key === 'heater' && i.price === null) ? '取暖炉整机需另询价' : '';
  const rows = [
    ['房间', room, 'data-go="0"'], ['火炕', kang, 'data-go="1"'],
    ['灶台', stove + extra('长 × 深 × 高　' + stoveSize) + extra(wallDistances) + extra(stoveDetail) +
      (unfilled.length ? `<small class="stove-pending">还有 ${unfilled.length} 项待量，点此补填</small>` : ''), 'data-stove-edit aria-haspopup="dialog"'],
    ['实景', state.g.living ? livingLabel(state.g) : '摆家具，查看通道', 'data-living-edit aria-haspopup="dialog"'],
    ['模拟日均温', temperatures, 'data-detail="overview"'],
    [totalLabel(state.r.cost), price + extra(scope), 'data-detail="bom"'],
  ];
  $('#quickSummary').innerHTML = rows.map(([name, value, action]) =>
    `<button ${action}><span>${name}</span><b>${value}</b>${icon('arrow')}</button>`).join('');
  $('#quickReview [data-detail="checks"]').textContent = data.needsReview ? '查看调整建议' : '查看明细';
  return data;
}

function explainBudget(state, data) {
  const { cost } = state.r;
  return `<strong>${quoteMoney(cost.total)}</strong>
    <p>${data.pending.length ? `${data.pending.join('、')}还没有报价，未计入合计。` : '已合计所选项目的报价。'} 默认单价仅供参考，实际费用以当地报价为准。</p>
    ${Object.entries(BUDGET_GROUPS).map(([key, label]) => row(label, quoteMoney(cost[key]))).join('')}
    <p>${state.p.existingStove ? '已扣除现有灶体和配件，改接费用另计。' : state.p.stoveKind === 'heater' ? '取暖炉按整机询价。' : '锅具沿用方案单价，请按规格核价。'}家具和日后的燃料费另算。</p>`;
}

function explainTemp({ g, p, r }, data) {
  if (g.smokePauseReason) return `<p>${data.temperatures}。模型暂停显示温度估算。</p><p>${plainIssue(g.smokePauseReason)}</p>`;
  const { statK, statR } = r.sim;
  return `<p>炕面是人躺的地方，室温是屋里空气的温度。两者都随时间变化，方案里显示的是模拟一天的平均值。</p>
    ${p.existingStove || p.stoveKind !== 'single' ? '<p>沿用基础热工参数，未按实物、锅数或炉型校准。请勿用温度估算判断设备是否适配。</p>' : ''}
    ${row('炕面均温', `${temp(statK.avg)}（目标 ${p.surfT}℃）`)}
    ${row('一天内的炕面温度', range(statK))}
    ${row('房间均温', temp(statR.avg))}
    ${row('一天内的室温', range(statR))}
    <h4>按什么条件算的？</h4><p>${data.conditions}，每次燃烧 ${p.burnH} 小时。以上是模拟条件，不能作为实际投料指导。现场温度还受保温、通风等影响。</p>`;
}

export function bindResult(state, openFull, openChecks) {
  const dialog = $('#explainDlg');
  const sections = {
    overview: ['一天里有多暖？', '看完整温度曲线', explainTemp],
    bom: ['这笔钱包括什么？', '看清单和改报价', explainBudget],
  };
  $('#closeDetail').onclick = () => dialog.close();
  return key => {
    if (key === 'checks') return openChecks();
    dialog.classList.remove('review-dialog');
    $('#moreDetail').hidden = false;
    $('#closeDetail').classList.add('primary');
    $('#applyAdvice').hidden = true;
    const [title, more, explain] = sections[key];
    $('#explainTitle').textContent = title;
    $('#explainBody').innerHTML = explain(state, summaryData(state));
    $('#moreDetail').textContent = more;
    $('#moreDetail').onclick = () => { dialog.close(); openFull(key); };
    $('#closeDetail').textContent = $('#quickResult').hidden ? '继续设计' : '回到方案';
    dialog.showModal();
    dialog.scrollTop = 0;
    $('#explainBody').scrollTop = 0;
  };
}
