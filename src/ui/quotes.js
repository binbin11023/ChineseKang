import { DEFAULT_PRICES } from '../geom.js';
import { BUDGET_GROUPS, r2 } from '../calc.js';
import { MAX_PRICE } from '../params.js';
import { $, $$, clearLinkParam } from './dom.js';

const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' });
export const quoteMoney = value => currency.format(value);
export const totalLabel = cost => cost.unquoted ? '已报价合计' : '预算合计';

export function budgetTable(r) {
  return `<table class="bom estimate-table"><thead><tr><th>项目 / 规格</th><th>数量</th><th>单价（元）</th><th>合价（元）</th></tr></thead><tbody>
    ${Object.entries(BUDGET_GROUPS).map(([group, title]) => `<tr class="estimate-group"><th scope="rowgroup" colspan="3">${title}</th><th class="num">${r.cost[group].toFixed(2)}</th></tr>
      ${r.bom.filter(i => i.group === group).map(i => `<tr${i.included ? '' : ' class="omitted"'}><td><b>${i.name}</b><small>${i.spec}</small><small class="print-estimate-note">${i.note}</small>${!i.included ? '<small>未选购</small>' : ''}</td>
        <td class="num">${i.qty}<small>${i.unit}</small></td><td class="num">${i.price?.toFixed(2) ?? '待报价'}</td><td class="num">${i.price === null ? '—' : (i.included ? i.amount : 0).toFixed(2)}</td></tr>`).join('')}`).join('')}
    <tr class="total"><td colspan="3">${totalLabel(r.cost)}</td><td class="num">${r.cost.total.toFixed(2)}</td></tr></tbody></table>`;
}

export function tabBom(state) {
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

export function initQuotes(state, updates, syncForm) {
  function openQuotes() {
    updates.flush();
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
    updates.change('prices');
    updates.flush();
  }
  $('#quoteForm').addEventListener('submit', saveQuotes);
  $('#quoteCancel').addEventListener('click', () => $('#quoteDlg').close());
  return openQuotes;
}
