import { CLIMATES, DEFAULTS, FLUE_TYPES, derive } from '../geom.js';
import { compute, BUDGET_GROUPS } from '../calc.js';
import { parseDesignFile, presetParams } from '../params.js';
import { normalizeSnapshot } from '../session.js';
import { measurementCSV } from '../calibration.js';
import { initProjects } from '../projects.js';
import { stoveDimensions } from '../stove.js';
import { stoveLabel, potLabel, stoveReadings } from '../appliances.js';
import { livingLabel } from '../living.js';
import { SHEETS } from './drawings.js';
import { summaryImage } from './summaryImage.js';
import { quoteMoney, totalLabel } from './quotes.js';
import { $, clearLinkParam, toast } from './dom.js';

export function download(name, data, mime) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function bindImport(loadSnapshot) {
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
      status.textContent += `\n${g.stoveOut ? '室外' : '室内'}${stoveLabel(params)} ${stoveDimensions(params, g)} · ${potLabel(g)}。`;
      if (g.living) status.textContent += `\n家具试摆 · ${livingLabel(g)}。`;
      status.textContent += calibration ? `\n含 ${calibration.samples.length} 条测温记录。` : '\n不含测温记录。';
      const sites = Object.keys(snapshot.siteRecords).length;
      if (sites) status.textContent += `\n含 ${sites} 条现场核对记录。`;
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

export function initFiles(state, scene3d, updates, syncForm, pauseBuild, showResult) {
  function getSnapshot() {
    updates.flush();
    return structuredClone({ params: state.p, stoveReadings: stoveReadings(state.p, state.stoveReadings),
      siteRecords: state.siteRecords, calibration: state.calibration, done: [...state.done] });
  }

  function loadSnapshot({ params, stoveReadings = {}, siteRecords = {}, calibration = null, done = [] }, message) {
    clearLinkParam('p');
    state.p = structuredClone(params);
    state.otherStove = null;
    state.stoveReadings = structuredClone(stoveReadings);
    state.siteRecords = structuredClone(siteRecords);
    state.otherSiteRecords = {};
    state.calibration = structuredClone(calibration);
    state.done = new Set(done);
    syncForm();
    updates.refresh();
    showResult();
    toast(message);
  }

  function replaceDesign(params, message) {
    if ((state.calibration || Object.keys(state.siteRecords).length || Object.keys(state.otherSiteRecords).length) &&
      !confirm('更换方案会清除当前草稿里的测温和现场核对记录。请先到「我的方案」保存需要保留的版本。确定继续吗？')) return;
    loadSnapshot({ params }, message);
  }

  function exportAs(kind) {
    updates.flush();
    const { p, g, r } = state;
    const today = new Date();
    const stamp = [today.getFullYear(), today.getMonth() + 1, today.getDate()].map(n => String(n).padStart(2, '0')).join('-');
    if (kind === 'summary') {
      summaryImage(state, stamp).then(blob => {
        download(`火炕方案概览_${stamp}.png`, blob, 'image/png');
        toast('已生成方案图片，请在下载记录中查看');
      }).catch(() => toast('图片生成失败，请先下载设计备份'));
      return;
    } else if (kind === 'json') {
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

  bindImport(loadSnapshot);
  const openProjects = initProjects($('#projectsDlg'), { getSnapshot, loadSnapshot, normalizeSnapshot });
  $('#projectImport').onclick = () => { $('#projectsDlg').close(); $('#btnImport').click(); };
  $('#projectImage').onclick = () => { $('#projectsDlg').close(); exportAs('summary'); };
  $('#projectBackup').onclick = () => { $('#projectsDlg').close(); exportAs('json'); };
  $('#btnProjects').addEventListener('click', () => {
    pauseBuild();
    openProjects();
  });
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
    $('#moreExports').open = !document.body.classList.contains('guided');
    $('#exportDlg').showModal();
  });
  $('#exportDlg form').addEventListener('submit', e => {
    const kind = e.submitter?.value;
    if (kind && kind !== 'cancel') exportAs(kind);
  });

  return { exportAs, openProjects };
}
