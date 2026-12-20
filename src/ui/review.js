import { findOptimization } from '../optimizer.js';
import { $, toast } from './dom.js';
import { icon } from './quickGraphics.js';
import { describeChanges, metricText } from './advice.js';
import { summaryData } from './quickResult.js';
import { quoteMoney } from './quotes.js';

const simulationOnly = '用量和时长仅供模拟，请勿照此烧火。';
const adjustable = plan => plan.patch.feedKg !== undefined || plan.patch.burnH !== undefined;

function changeRows(lines) {
  return lines.map(({ label, from, to }) => `<div class="change-row"><span>${label}</span><b>${from}</b>${icon('arrow')}<strong>${to}</strong></div>`).join('');
}

function proposal(state, plan, applied) {
  const count = plan.fixed.length;
  const head = applied ? `已优化 ${count} 项` : `预计改善 ${count} 项`;
  const remaining = plan.left.length;
  const changes = describeChanges(state, plan);
  const from = state.r.cost.total, to = plan.after.r.cost.total;
  if (from !== to) changes.push({ label: '已报价合计', from: quoteMoney(from), to: quoteMoney(to) });
  const scope = adjustable(plan) ? simulationOnly : '可撤销这次调整。施工前仍需专业人员复核。';
  return `<div class="proposal">
    <b>${head}${remaining ? `，另有 ${remaining} 项要手动核对` : ''}</b>
    ${changeRows(changes)}
    <p>${state.p.existingStove ? '保留已有灶实测值。' : ''}${scope}</p>
  </div>`;
}

function inspectButton(item) {
  return `<button class="see-position" data-inspect="${item.number}" aria-haspopup="dialog">${icon('map')}看位置和图解${icon('arrow')}</button>`;
}

function diagnosis(state, data, plan, applied, items) {
  const fixed = new Set(plan?.fixed.map(c => c.title));
  const manual = data.review.filter(c => !fixed.has(c.rawTitle));
  const resolved = (applied ? summaryData(state) : data).review.filter(c => fixed.has(c.rawTitle));
  const shownActions = new Set();
  function renderItem(item, ok) {
    const showAction = !ok && !shownActions.has(item.edit);
    if (showAction) shownActions.add(item.edit);
    const result = plan?.after.r.checks.find(c => c.title === item.rawTitle);
    const after = result?.metric ? metricText(result.metric) : '模型复查通过';
    const compare = ok ? `<span class="metric-change">${icon('arrow')}<strong>${after}</strong></span>` : '';
    return `<li class="${ok ? 'fixable' : 'manual'}">
      <div class="issue-title"><b>${item.title}</b>${showAction ? `<button data-edit-check="${item.edit}">${item.action}${icon('arrow')}</button>` : ''}</div>
      <div class="issue-value">${item.value}${compare}</div>
      ${item.goal ? `<p>模型参考　${item.goal}</p>` : ''}
      ${ok ? '' : `<p>${item.tip}</p>${inspectButton(items.find(i => i.key === item.rawTitle))}`}
    </li>`;
  }
  const group = (label, items, ok) => items.length ?
    `<h4>${label}</h4><ul class="advice-list">${items.map(item => renderItem(item, ok)).join('')}</ul>` : '';
  return `${plan ? proposal(state, plan, applied) :
    manual.length ? `<p class="manual-note">${state.p.existingStove ? '已保留灶台实测值。' : ''}请按下面的提示核对，改完会自动复查。</p>` : ''}
    ${group(plan ? '还需要手动核对' : '建议这样调整', manual, false)}
    ${group(applied ? '优化前后对比' : '预计变化', resolved, true)}`;
}

function siteChecklist(data, items) {
  return `<section class="review-site">
    <h4>${data.progress.started ? data.progress.title : `${data.site.length} 项需专业人员现场确认`}</h4>
    <ol>${data.siteItems.map((title, i) => `<li><b>${title}</b> <small data-state="${data.progress.entries[i].status}">${data.progress.entries[i].label}</small><p>${data.progress.entries[i].warning || data.site[i].note}</p>${inspectButton(items.find(item => item.key === data.site[i].title))}</li>`).join('')}</ol>
    <p>软件无法检测实际排烟和一氧化碳风险。请勿直接按模拟结果施工。</p>
  </section>`;
}

export function initReview({ state, updates, change, edit, openFull, inspection }) {
  const dialog = $('#explainDlg'), body = $('#explainBody'), apply = $('#applyAdvice');
  const quick = $('#quickAdvice'), primary = $('#quickOptimize'), link = $('#quickReviewLink');
  let memo, history, presented;

  function current() {
    if (history && (history.ref !== state.p || history.signature !== JSON.stringify(state.p))) history = null;
    if (history) return history;
    if (memo?.r !== state.r) memo = { r: state.r, plan: findOptimization(state) };
    return memo;
  }

  function render(data) {
    const { plan, previous } = current();
    inspection.sync(data, previous ? [] : plan?.fixed);
    quick.hidden = !previous && !data.needsReview;
    if (quick.hidden) return;
    const left = data.review.length;
    const lines = plan ? describeChanges(previous || state, plan) : [];
    const first = data.review.find(c => c.rawTitle === '平面布局边界') ||
      data.review.find(c => c.rawTitle === '炕面最高温度' && !state.g.smokePauseReason) || data.review[0];
    const reason = first?.title || data.issues[0];
    const title = previous ? `已优化 ${plan.fixed.length} 项${left ? `，还有 ${left} 项待调整` : '，已重新检查'}` :
      plan ? `${left} 项需调整${plan.left.length ? ` · 可优化 ${plan.fixed.length} 项` : ''}` : `${left || 1} 项需手动核对`;
    const hint = previous ? left ? reason : `${data.progress.title}${adjustable(plan) ? '，请勿按模拟值烧火' : ''}` :
      plan ? (adjustable(plan) ? simulationOnly : state.p.existingStove ? '保留已有灶实测值，优化后可以撤销。' : '只调整图中布局，优化后可以撤销。') : reason;
    quick.classList.toggle('applied', !!previous && !left);
    $('#adviceStatus').innerHTML = `<b>${icon(previous && !left ? 'check' : 'shield')}${title}</b>
      ${!previous && plan && reason ? `<p>${reason}${left > 1 && !plan.left.length ? '等问题可一起优化' : ''}</p>` : ''}
      ${changeRows(lines)}<p>${hint}</p>`;
    primary.hidden = !plan;
    primary.classList.toggle('primary', !previous);
    primary.textContent = previous ? '撤销优化' : '一键优化';
    link.innerHTML = (previous ? left ? '查看剩余问题' : '看前后对比' : '查看调整建议') + icon('arrow');
  }

  function open() {
    updates.flush();
    const data = summaryData(state);
    const { plan, previous } = current();
    const active = document.body.classList.contains('guided');
    const count = data.review.length;
    presented = state.r;
    dialog.classList.add('review-dialog');
    $('#explainTitle').textContent = previous ? `优化结果 · ${count ? `还有 ${count} 项需调整` : '已重新检查'}` :
      count ? `调整建议 · ${count} 项需调整` : '方案检查';
    const original = previous || state;
    const items = inspection.sync(data, previous ? [] : plan?.fixed);
    const tour = `<button class="review-tour" data-inspect="1" aria-haspopup="dialog">${icon('map')}逐项看图核对${icon('arrow')}</button>`;
    body.innerHTML = (previous || !plan ? tour : '') + diagnosis(original, data, plan, !!previous, items) + siteChecklist(data, items);
    $('#closeDetail').textContent = !active ? '关闭' : $('#quickResult').hidden ? '继续设计' : '回到方案';
    $('#closeDetail').classList.toggle('primary', !plan || !!previous);
    $('#moreDetail').hidden = !active;
    $('#moreDetail').textContent = '完整检查表';
    $('#moreDetail').onclick = () => { dialog.close(); openFull('checks'); };
    apply.hidden = !plan;
    apply.classList.toggle('primary', !previous);
    apply.textContent = previous ? '撤销优化' : '一键优化';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = body.scrollTop = 0;
    $('#explainTitle').focus({ preventScroll: true });
  }

  function run(fromDialog) {
    const expected = fromDialog ? presented : state.r;
    updates.flush();
    if (expected !== state.r) {
      if (fromDialog) open();
      toast('方案已变化，请重新查看建议');
      return;
    }
    const { plan, previous } = current();
    if (!plan) return;
    const patch = plan.patch;
    // 仅记录改动前的值和对比所需的计算结果。后续编辑或打开其他方案时不再提供旧的撤销。
    history = previous ? null : {
      previous: { p: { ...state.p }, g: state.g, r: state.r },
      plan, ref: state.p, signature: JSON.stringify({ ...state.p, ...patch }),
    };
    for (const key of Object.keys(patch)) change(key, previous ? previous.p[key] : patch[key]);
    updates.flush();
    if (fromDialog) open();
    else primary.focus({ preventScroll: true });
  }

  link.onclick = open;
  primary.onclick = () => run(false);
  apply.onclick = () => run(true);
  $('#tabBody').addEventListener('click', event => {
    if (event.target.closest('[data-open-review]')) open();
  });
  body.addEventListener('click', event => {
    const button = event.target.closest('[data-edit-check]');
    if (!button) return;
    dialog.close();
    edit(button.dataset.editCheck);
  });
  return { render, open };
}
