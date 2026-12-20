import { CLIMATES, FLUE_TYPES, FUELS, derive } from './geom.js';
import { compute } from './calc.js';
import { WALL_NAMES } from './layout.js';
import { stoveDimensions } from './stove.js';
import { stoveLabel, potLabel } from './appliances.js';
import { livingLabel } from './living.js';

export const PROJECTS_KEY = 'huokang-projects-v1';
const nameLimit = 40;

function projectName(input, items) {
  const name = typeof input === 'string' ? input.trim() : '';
  if (!name || name.length > nameLimit) throw new Error('请填写 1 到 40 个字符的方案名称。');
  if (name === '当前方案' || items.some(item => item.name === name)) {
    throw new Error('名称已使用。请换个名称，或在已保存的方案中选择“覆盖”。');
  }
  return name;
}

// 只存设计输入。写入前核实打开弹窗时的版本，写入成功后才更新列表。
export function projectLibrary(storage, normalizeSnapshot) {
  function read() {
    try { return storage.getItem(PROJECTS_KEY); }
    catch { throw new Error('无法读取本地方案，请检查浏览器的存储权限。'); }
  }
  let raw = read();
  let items = [];
  if (raw !== null) {
    try {
      const data = JSON.parse(raw);
      if (!Array.isArray(data)) throw new Error();
      for (const entry of data) {
        const name = projectName(entry.name, items);
        if (!Number.isFinite(entry.updatedAt) || !Number.isFinite(new Date(entry.updatedAt).getTime())) throw new Error();
        items.push({ name, updatedAt: entry.updatedAt, snapshot: normalizeSnapshot(entry.snapshot) });
      }
    } catch {
      throw new Error('方案库数据损坏或版本不兼容。已保留原始数据，请先导出当前设计。');
    }
  }
  function checkVersion() {
    if (read() !== raw) throw new Error('其他窗口已更改方案库，请关闭弹窗后重新打开。');
  }
  function commit(next) {
    checkVersion();
    const json = JSON.stringify(next);
    try { storage.setItem(PROJECTS_KEY, json); }
    catch { throw new Error('保存失败，原方案已保留。请检查存储权限和剩余空间，或导出 JSON 备份。'); }
    raw = json;
    items = next;
  }
  function find(name) {
    const item = items.find(entry => entry.name === name);
    if (!item) throw new Error('找不到指定方案，请重新打开方案库。');
    return item;
  }
  function create(name, snapshot) {
    return { name, updatedAt: Date.now(), snapshot: normalizeSnapshot(structuredClone(snapshot)) };
  }
  return {
    get items() { return items; },
    save(input, snapshot) {
      const item = create(projectName(input, items), snapshot);
      commit([item, ...items]);
      return item.name;
    },
    open(name) {
      checkVersion();
      return structuredClone(find(name).snapshot);
    },
    overwrite(name, snapshot) {
      const old = find(name);
      const updated = create(name, snapshot);
      commit(items.map(item => item === old ? updated : item));
    },
    rename(name, input) {
      const old = find(name);
      const nextName = projectName(input, items.filter(item => item !== old));
      commit(items.map(item => item === old ? { ...item, name: nextName } : item));
      return nextName;
    },
    remove(name) {
      const old = find(name);
      commit(items.filter(item => item !== old));
    },
  };
}

// 每个方案独立推导几何、材料、报价和燃料开支，忽略存档中可能过期的结果。
export function projectMetrics({ params: p }) {
  const g = derive(p);
  const r = compute(p, g);
  const fuel = r.forecast.fuel;
  const qty = key => r.bom.find(item => item.key === key)?.qty ?? 0;
  const pending = r.bom.filter(item => item.included && item.price === null).map(item => item.name);
  // 自动避让可能改变所在墙或位置，对比图纸上的实际落点。
  function opening(o, size) {
    if (!o) return '未布置';
    const horizontal = o.wall === 'back' || o.wall === 'front';
    const gap = (horizontal ? p.roomL : p.roomW) - o.roomStart - o.width;
    return `${WALL_NAMES[o.wall]} · 距${horizontal ? '右' : '前'}端 ${Number(gap.toFixed(3))} · ${size}`;
  }
  return {
    climate: CLIMATES[p.climate].name, room: `${p.roomL} × ${p.roomW}`,
    kang: `${g.kangL.toFixed(2)} × ${g.kangW.toFixed(2)}`,
    layout: `${g.layout.kangWallName} · ${p.stoveSide === 'right' ? '右端' : '左端'} · 朝${g.layout.facingName}`,
    design: (g.stoveOut ? '室外灶' : '室内灶') + ' · ' + stoveLabel(p) + ' · ' + FLUE_TYPES[p.flueType].short,
    stove: stoveDimensions(p, g),
    pot: potLabel(g).replace(/^锅径 /, ''),
    living: livingLabel(g),
    position: p.existingStove ? `${g.stoveOut ? '墙外' : p.stoveOffset} / ${p.stoveBack}` : '自动',
    door: opening(g.layout.door, `宽 ${p.doorW}`),
    window: opening(g.layout.window, `${p.windowW} × ${p.windowH}`),
    warnings: r.checks.filter(item => item.level === 'warn').length,
    surface: r.sim.statK.avg, indoor: r.sim.statR.avg,
    fuel: FUELS[p.fuel].name, ...fuel,
    brick: qty('brick'), cement: qty('cement'), sand: qty('sand'),
    steel: qty('steel'), precast: qty('precast'),
    ...r.cost, pending: pending.length ? pending.join('、') : '无',
  };
}

const metrics = [
  ['climate', '气候区'], ['room', '房间长宽 (m)'], ['kang', '炕面长宽 (m)'],
  ['layout', '炕靠墙 · 灶位与朝向'], ['design', '灶台与烟道'],
  ['stove', '灶长 × 进深 × 高'], ['pot', '锅口直径'],
  ['position', '灶侧 / 灶背距墙 (m)'], ['living', '房间实景'],
  ['door', '房门位置与宽 (m)'], ['window', '窗户位置与宽高 (m)'],
  ['warnings', '需调整 (项)', 0], ['surface', '炕面均温 (℃)', 1], ['indoor', '室内均温 (℃)', 1],
  ['fuel', '燃料'], ['perDay', '日投料 (kg)', 1], ['heatDays', '采暖期 (天)', 0],
  ['perSeason', '采暖季用量 (kg)', 1], ['fuelPrice', '燃料单价 (元/kg)', 2], ['costSeason', '采暖季燃料费 (元)', 2],
  ['brick', '实心砖 (块)', 0], ['cement', '水泥 (kg)', 2], ['sand', '中粗砂 (m³)', 3],
  ['steel', '钢筋 (kg)', 2], ['precast', '预制板 (块)', 0],
  ['materials', '材料与配件 (元)', 2], ['labor', '人工 (元)', 2], ['transport', '运费 (元)', 2],
  ['extra', '已选用品 (元)', 2], ['total', '已报价合计 (元)', 2],
  ['unquoted', '待询价 (项)', 0], ['pending', '未计价配件'],
];

// 用户命名仅出现在文本节点中。
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function comparisonHTML(current, selected, { differencesOnly = false, cache = new Map() } = {}) {
  // 对比只依赖设计和报价。同一弹窗内勾选、筛选和重命名均可复用已算过的列。
  const columns = [current, ...selected.map(item => item.snapshot)].map(snapshot => {
    const key = JSON.stringify(snapshot.params);
    if (!cache.has(key)) cache.set(key, projectMetrics(snapshot));
    return cache.get(key);
  });
  const head = selected.map(item => `<th scope="col">${esc(item.name)}</th>`).join('');
  const rows = metrics.map(([key, label, decimals]) => {
    // 筛选和差值共用显示精度，避免出现看不出差异的行。
    const scale = 10 ** (decimals ?? 0);
    const values = columns.map(c => decimals === undefined ? c[key] : Math.round(c[key] * scale));
    if (differencesOnly && values.every(value => value === values[0])) return '';
    const cells = values.map(value => {
      if (decimals === undefined) return `<td>${esc(value)}</td>`;
      const delta = value - values[0];
      const diff = delta ? `<small>${delta > 0 ? '+' : ''}${(delta / scale).toFixed(decimals)}</small>` : '';
      return `<td>${(value / scale).toFixed(decimals)}${diff}</td>`;
    }).join('');
    return `<tr data-metric="${key}"><th scope="row">${label}</th>${cells}</tr>`;
  }).join('');
  if (!rows) return '<p role="status">所选方案的表中指标均与当前方案一致。</p>';
  return `<table aria-label="方案对比"><thead><tr><th scope="col">指标</th><th scope="col">当前方案</th>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}

const actions = {
  open: ['打开', '将替换当前设计及实测数据，尚未另存的修改会丢失。'],
  overwrite: ['覆盖', '将用当前设计及实测数据替换已保存的版本，无法撤销。'],
  rename: ['重命名', ''],
  delete: ['删除', '将删除这个本地方案，无法撤销。'],
};

export function initProjects(dialog, { getSnapshot, loadSnapshot, normalizeSnapshot }) {
  const $ = selector => dialog.querySelector(selector);
  dialog.classList.add('projects-dlg');
  dialog.setAttribute('aria-labelledby', 'projectsTitle');
  dialog.innerHTML = `
    <header><h3 id="projectsTitle">我的方案</h3><button id="projectClose" class="ghost">关闭</button></header>
    <div class="project-body">
      <form id="projectForm">
        <input id="projectName" aria-label="方案名称" maxlength="${nameLimit}" placeholder="输入方案名称" autocomplete="off">
        <button id="projectSave" class="primary">保存当前方案</button>
      </form>
      <p>保存在当前浏览器。清除浏览器数据或换设备前，请先下载备份。</p>
      <p id="projectStatus" role="status"></p>
      <div class="project-files">
        <button id="projectImage">下载方案图</button>
        <button id="projectBackup">下载当前设计备份</button>
        <button id="projectImport">打开备份文件</button>
      </div>
      <h4 id="projectCount"></h4>
      <ul id="projectList" aria-labelledby="projectCount"></ul>
      <section id="projectResults" hidden>
        <div class="project-heading">
          <h4>方案对比</h4>
          <label class="fchk"><input type="checkbox" id="projectDifferences" aria-controls="projectComparison">只看差异</label>
        </div>
        <p>蓝字为所选方案与当前方案的差值。均温按原始模型模拟 24 小时，不含实测校准。燃料费按各自投料和采暖期估算，单独列出。预算仅计已报价项目，含运费和已选用品。</p>
        <div id="projectComparison" role="region" aria-label="左右滚动查看对比表" tabindex="0"></div>
      </section>
    </div>`;
  const list = $('#projectList'), status = $('#projectStatus'), input = $('#projectName');
  const differences = $('#projectDifferences'), cache = new Map();
  let library;
  const selected = new Set();
  function feedback(text, error = false) {
    status.textContent = text;
    status.classList.toggle('failed', error);
  }
  function compare() {
    const entries = library.items.filter(item => selected.has(item.name));
    $('#projectResults').hidden = !entries.length;
    $('#projectComparison').innerHTML = entries.length ? comparisonHTML(getSnapshot(), entries, {
      differencesOnly: differences.checked, cache,
    }) : '';
  }
  differences.onchange = compare;
  function render() {
    const { items } = library;
    $('#projectCount').textContent = items.length ? `已保存 ${items.length} 个方案 · 勾选后与当前方案对比` : '还没有保存方案';
    list.innerHTML = items.map(({ name, snapshot, updatedAt }, index) => {
      const p = snapshot.params;
      return `<li class="project-item" data-index="${index}">
        <label><input type="checkbox" ${selected.has(name) ? 'checked' : ''}>
          <span><b>${esc(name)}</b><small>${stoveLabel(p)} · ${p.roomL} × ${p.roomW} 米 · ${CLIMATES[p.climate].name} · ${new Date(updatedAt).toLocaleString('zh-CN')}${snapshot.calibration ? ' · 含测温' : ''}${Object.keys(snapshot.siteRecords || {}).length ? ' · 含现场记录' : ''}</small></span>
        </label>
        <div class="project-actions">${Object.entries(actions).map(([key, [label]]) =>
          `<button data-action="${key}">${label}</button>`).join('')}</div>
      </li>`;
    }).join('');
    compare();
  }
  $('#projectClose').onclick = () => dialog.close();
  $('#projectForm').onsubmit = event => {
    event.preventDefault();
    if (!library) return;
    try {
      const name = library.save(input.value, getSnapshot());
      input.value = '';
      render();
      list.scrollTop = 0;
      feedback(`已保存“${name}”。下次从“我的方案”打开。`);
      if (dialog.classList.contains('saving')) {
        dialog.classList.add('saved');
        $('#projectsTitle').textContent = dialog.classList.contains('draft') ? '草稿已保存' : '方案已保存';
        $('#projectClose').textContent = '完成';
        $('#projectClose').focus();
      }
    } catch (error) { feedback(error.message, true); }
  };
  list.onchange = event => {
    if (event.target.type !== 'checkbox') return;
    const { name } = library.items[event.target.closest('li').dataset.index];
    if (event.target.checked) selected.add(name);
    else selected.delete(name);
    compare();
  };
  list.onclick = event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const row = button.closest('li');
    const { name } = library.items[row.dataset.index];
    const action = button.dataset.action;
    const [label, note] = actions[action];
    feedback('');
    $('#projectPrompt')?.remove();
    const form = document.createElement('form');
    form.id = 'projectPrompt';
    form.innerHTML = `${action === 'rename'
      ? `<input id="projectRename" aria-label="新方案名称" maxlength="${nameLimit}" autocomplete="off">`
      : `<span>确认${label}“${esc(name)}”？${note}</span>`}
      <button type="button" id="projectCancel">取消</button>
      <button id="projectConfirm" class="primary">确认${label}</button>`;
    row.append(form);
    $('#projectCancel').onclick = () => { form.remove(); button.focus(); };
    if (action === 'rename') {
      $('#projectRename').value = name;
      $('#projectRename').select();
    } else $('#projectCancel').focus();
    form.scrollIntoView({ block: 'nearest' });
    form.onsubmit = e => {
      e.preventDefault();
      try {
        if (action === 'open') {
          loadSnapshot(library.open(name), `已打开“${name}”`);
          dialog.close();
          return;
        }
        if (action === 'overwrite') library.overwrite(name, getSnapshot());
        if (action === 'delete') { library.remove(name); selected.delete(name); }
        if (action === 'rename') {
          const next = library.rename(name, $('#projectRename').value);
          if (selected.delete(name)) selected.add(next);
        }
        render();
        feedback(`已${label}“${name}”。`);
      } catch (error) { feedback(error.message, true); }
    };
  };
  return (saving = false, draft = false) => {
    dialog.classList.toggle('saving', saving);
    dialog.classList.toggle('draft', draft);
    dialog.classList.remove('saved');
    $('#projectsTitle').textContent = draft ? '给草稿起个名字' : saving ? '给方案起个名字' : '我的方案';
    $('#projectClose').textContent = saving ? '取消' : '关闭';
    $('#projectSave').textContent = saving ? '保存' : '保存当前方案';
    input.value = '';
    selected.clear();
    cache.clear();
    differences.checked = false;
    feedback('');
    library = null;
    try {
      library = projectLibrary(window.localStorage, normalizeSnapshot);
      render();
      if (saving) {
        const p = getSnapshot().params;
        const flag = draft ? '草稿·' : '';
        const base = `${flag}${p.roomL}×${p.roomW}米·${p.existingStove ? '' : '新建'}${stoveLabel(p)}${p.stovePos === 'out' ? '·室外灶' : ''}`;
        const names = new Set(library.items.map(item => item.name));
        let candidate = base;
        for (let i = 2; names.has(candidate); i++) candidate = `${base} (${i})`;
        input.value = candidate;
      }
    } catch (error) {
      list.replaceChildren();
      $('#projectCount').textContent = '';
      $('#projectResults').hidden = true;
      feedback(error.name === 'SecurityError' ? '请允许浏览器本地存储，或导出 JSON 备份。' : error.message, true);
    }
    input.disabled = $('#projectSave').disabled = !library;
    dialog.showModal();
    // 手机先展示完整的默认名称和保存按钮，想改名时才唤起软键盘。
    if (saving && library) {
      if (matchMedia('(pointer: coarse)').matches) $('#projectSave').focus({preventScroll:true});
      else { input.focus(); input.select(); }
    }
    $('.project-body').scrollTop = list.scrollTop = 0;
  };
}
