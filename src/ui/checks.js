import { siteInfo, siteProgress } from '../siteRecords.js';
import { $ } from './dom.js';
import { issueAdvice } from './advice.js';

export function renderWarnings(state, geometry) {
  const w = state.g.warnings;
  const count = state.r.checks.filter(c => c.level === 'warn').length;
  const badge = $('#warnCount');
  badge.hidden = !count;
  badge.textContent = count;
  badge.title = count + ' 项需调整';
  if (geometry) $('#geomWarn').innerHTML = w.length ? `<b>尺寸需要注意</b><ul>${w.map((x) => `<li>${x}</li>`).join('')}</ul>` : '';
}

export const CHECK_LABELS = { ok: '自动通过', warn: '需调整', site: '需现场确认', info: '计算参考' };

export function checkSummary(checks,state) {
  return ['ok', 'warn', 'site'].map(level =>
    level === 'site' && state ? siteProgress(state).title : `${checks.filter(c => c.level === level).length} 项${CHECK_LABELS[level]}`
  ).join(' · ');
}

export const CO_NOTE = '一氧化碳无色无味。睡前要确认燃料完全燃尽、余火熄灭，保持通风和排烟通畅。不能凭看不见明火或没有烟味判断安全。';
export const REVIEW_NOTE = '本工具不检测一氧化碳或实际排烟。施工和使用前，请专业人员现场复核通风、烟道气密性和报警器布置，按产品说明安装并测试报警器。';

export function siteDetail(state,check) {
  const info = siteInfo(state,check.siteKey);
  const text = info.record ? info.lines.join(' · ') : check.value;
  return { label: info.record ? info.label : CHECK_LABELS.site,
    value: text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') };
}

export function tabChecks(state) {
  const { r, g } = state;
  const checks = ['warn', 'site', 'info', 'ok'].flatMap(level => r.checks.filter(c => c.level === level));
  return `
  <div class="card review-entry">
    <h3>方案检查 <span class="tag">${checkSummary(r.checks,state)}</span></h3>
    <button class="primary" data-open-review aria-haspopup="dialog">${checks.some(c => c.level === 'warn') ? '看调整建议与一键优化' : '查看复核清单'}</button>
  </div>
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
    <h3>设计校验</h3>
    ${checks.map((c) => {
      const { label, value } = c.level === 'site' ? siteDetail(state,c) : { label: CHECK_LABELS[c.level], value: c.value };
      return `<div class="check ${c.level}">
      <div class="ic" aria-hidden="true">${{ ok: '✔', warn: '⚠', site: '◇', info: 'ⓘ' }[c.level]}</div>
      <div><div class="t">${c.title} · ${label}</div><div class="v">${value}</div><div class="r">${c.req}</div></div>
      <div class="n">${c.level === 'warn' ? issueAdvice(state, c).tip : c.note}</div>
    </div>`;
    }).join('')}
  </div>
  <div class="card">
    <h3>计算依据</h3>
    <p class="sub">尺寸类要求依据《农村火炕系统通用技术规程》JGJ/T 358-2015 及《农村居住建筑节能设计标准》GB/T 50824。</p>
    <p class="sub">流速、烟温、停留时间等为经验区间，用于判断"是否明显偏离常规"，不是规范强条。</p>
    <p class="sub">热工部分采用：围护结构温差法 + 冷风渗透；烟气量按燃料工业分析成分与过量空气系数估算（木柴 α≈2.2，型煤 α≈1.6，木炭 α≈1.5）；炕体吸热受烟气热容限制；24 小时动态模拟步长 1 分钟。</p>
  </div>`;
}
