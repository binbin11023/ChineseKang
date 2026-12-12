// 校准只读取第 4 天的模拟曲线。保存观测值，重新打开时重新计算，不写回热工模型。
import { DEFAULTS } from './geom.js';
import { loadParams } from './params.js';

const channels = { surface: '炕面', room: '室温' };
const designKeys = Object.keys(DEFAULTS).filter(k => k !== 'prices' && k !== 'optionalItems');
const MAX_ROWS = 2880;
const MAX_BYTES = 256 * 1024;
const MIN_SAMPLES = 4;
const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const pad = n => String(n).padStart(2, '0');

// 记录本地时刻，不经 UTC 换算。跨天记录必须都带日期。
function timeOf(value, row) {
  const match = typeof value === 'string' &&
    /^(?:(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T])?(\d{1,2}):(\d{2})(?::00)?$/.exec(value.trim());
  if (!match || +match[4] > 23 || +match[5] > 59) {
    throw new Error(`第 ${row} 行时刻无效，请用 HH:mm 或 YYYY-MM-DD HH:mm，精确到分钟`);
  }
  const [, year, month, day, h, m] = match;
  const clock = pad(h) + ':' + m;
  if (!year) return clock;
  if (+month < 1 || +month > 12 || +day < 1 || +day > new Date(Date.UTC(+year, +month, 0)).getUTCDate() || +year < 1000) {
    throw new Error(`第 ${row} 行日期无效`);
  }
  return `${year}-${pad(month)}-${pad(day)} ${clock}`;
}

function cleanSamples(samples, text = false) {
  if (!Array.isArray(samples) || !samples.length || samples.length > MAX_ROWS) {
    throw new Error(`请提供 1 至 ${MAX_ROWS} 行实测记录`);
  }
  const seen = new Set();
  let dated;
  const records = Array.from(samples, (sample, i) => {
    const row = text && sample?.line || i + 1;
    if (!isObject(sample)) throw new Error(`第 ${row} 行记录无效`);
    const time = timeOf(sample.time, row);
    dated ??= time.length > 5;
    if (dated !== (time.length > 5)) throw new Error(`第 ${row} 行日期格式不一致，跨天记录请全部带日期`);
    if (seen.has(time)) throw new Error(`第 ${row} 行时刻重复，请将同一时刻的两项温度填在一行`);
    seen.add(time);
    const record = { time };
    for (const [key, name] of Object.entries(channels)) {
      let value = sample[key];
      if (value == null || (text && value === '')) value = null;
      else {
        // 很小的读数经 JS 写入 CSV 时会自动使用科学计数法。
        if (text && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value)) value = Number(value);
        if (!Number.isFinite(value) || value < -100 || value > 200) {
          throw new Error(`第 ${row} 行${name}读数无效，请填 −100 至 200 之间的摄氏温度数值`);
        }
      }
      record[key] = value;
    }
    if (record.surface === null && record.room === null) throw new Error(`第 ${row} 行至少填写一项温度`);
    return record;
  });
  return records.sort((a, b) => a.time < b.time ? -1 : a.time > b.time ? 1 : 0);
}

const headers = {
  time: /^(时间|时刻|日期时间|time|datetime|timestamp)$/i,
  surface: /^(炕面|炕温|炕面温度|surface|tk)$/i,
  room: /^(室温|室内温度|room|tr)$/i,
};

export function parseMeasurements(text) {
  if (typeof text !== 'string' || text.length > MAX_BYTES) throw new Error('实测文本过长或格式无效');
  // 保留文件中的行号，跳过空行时不能把后续报错行号提前。
  const rows = [];
  for (const [i, line] of text.split(/\r\n?|\n/).entries()) {
    if (!line.trim()) continue;
    const cells = line.split(/[,，;\t；]/).map(cell => cell.trim().replace(/^"(.*)"$/, '$1').trim());
    rows.push({ line: i + 1, cells });
  }
  if (!rows.length) throw new Error('请填写实测记录');
  const fields = rows[0].cells.map(cell => {
    const label = cell.replace(/\s|[()（）]|℃|°C/gi, '');
    return Object.keys(headers).find(k => headers[k].test(label));
  });
  const hasHeader = fields.some(Boolean);
  if (hasHeader) {
    if (fields.some(k => !k) || !fields.includes('time') || fields.length < 2 || new Set(fields).size !== fields.length) {
      throw new Error('表头需包含时刻，以及炕面或室温，列名不能重复');
    }
    rows.shift();
  }
  const keys = hasHeader ? fields : ['time', 'surface', 'room'];
  return cleanSamples(rows.map(({ line, cells }) => {
    if (cells.length < 2 || cells.length > keys.length || (hasHeader && cells.length !== keys.length)) {
      throw new Error(`第 ${line} 行列数不符，请用逗号或制表符分隔，缺测项留空`);
    }
    const sample = { line };
    cells.forEach((val, j) => { sample[keys[j]] = val; });
    return sample;
  }), true);
}

// 仅报价和选购项变化时保留原关联。用与设计导入一致的校验和步长，避免存档精度差异。
function designOf(p) {
  if (!isObject(p) || !designKeys.every(key => Object.hasOwn(p, key))) throw new Error('实测记录缺少原方案参数');
  const subset = obj => Object.fromEntries(designKeys.map(key => [key, obj[key]]));
  return subset(loadParams(subset(p), DEFAULTS, true));
}

export function createCalibration(p, samples) {
  return { version: 1, basis: designOf(p), samples: cleanSamples(samples) };
}

export function normalizeCalibration(input) {
  if (input == null) return null;
  if (!isObject(input) || input.version !== 1) throw new Error('实测校准数据版本无效');
  return createCalibration(input.basis, input.samples);
}

function metrics(points, key) {
  const errors = points.map(pt => pt[key] - pt.actual);
  const mean = f => errors.reduce((sum, error) => sum + f(error), 0) / errors.length;
  return { mae: mean(Math.abs), rmse: Math.sqrt(mean(e => e * e)), bias: mean(e => e) };
}

function analyzeChannel(samples, key, series, initial) {
  const points = samples.filter(s => s[key] != null).map(s => {
    const [h, m] = s.time.slice(-5).split(':').map(Number);
    // 模拟数组记录每分钟末的温度。06:00 对应 05:59 这一分钟的末值。
    const minute = h * 60 + m;
    const raw = minute === 0 ? initial : series[minute - 1];
    if (!Number.isFinite(raw)) throw new Error('缺少该时刻的模拟温度，请检查原方案');
    return { time: s.time, actual: s[key], raw };
  });
  const count = points.length;
  if (count < MIN_SAMPLES) return { points, count, fitCount: 0, testCount: 0, offset: null, raw: null, corrected: null };
  const fitCount = Math.floor(count * 2 / 3);
  // 固定温差 = 拟合段的平均实测值减平均预测值。后续时刻只用于独立核对。
  const offset = -metrics(points.slice(0, fitCount), 'raw').bias;
  for (const [i, pt] of points.entries()) {
    pt.validation = i >= fitCount;
    pt.corrected = pt.raw + offset;
  }
  const holdout = points.slice(fitCount);
  const dayMean = series.reduce((sum, v) => sum + v, 0) / series.length;
  return { count, points, fitCount, testCount: holdout.length, offset, dayMean, adjustedMean: dayMean + offset,
    raw: metrics(holdout, 'raw'), corrected: metrics(holdout, 'corrected') };
}

export function analyzeCalibration({ p, r, calibration }) {
  if (!calibration) return { status: 'empty', count: 0 };
  const { samples, basis } = calibration;
  const count = samples.length;
  const current = designOf(p);
  if (designKeys.some(k => basis[k] !== current[k])) return { status: 'stale', count };
  const surface = analyzeChannel(samples, 'surface', r.sim.Tk, r.sim.startTk);
  const room = analyzeChannel(samples, 'room', r.sim.Tr, r.sim.startTr);
  return { status: surface.testCount || room.testCount ? 'ready' : 'insufficient', count, surface, room };
}

const fixed = n => (Math.abs(n) < 0.05 ? 0 : n).toFixed(1);
const signed = n => (n >= 0.05 ? '+' : '') + fixed(n);
const tooFew = c => `已有 ${c.count} 条，还需 ${MIN_SAMPLES - c.count} 条才能拟合和验证。`;

function metricTable(c) {
  const row = (name, m) => `<tr><th scope="row">${name}</th><td>${fixed(m.mae)}</td><td>${fixed(m.rmse)}</td><td>${signed(m.bias)}</td></tr>`;
  return `<table class="cal-metrics"><thead><tr><th>验证集 · ℃</th><th>MAE</th><th>RMSE</th><th>偏差</th></tr></thead>
    <tbody>${row('原始', c.raw)}${row('校准后', c.corrected)}</tbody></table>`;
}

function channelSummary(name, c) {
  if (!c.testCount) return `<p><b>${name}</b>　${tooFew(c)}</p>`;
  const warning = c.corrected.mae - c.raw.mae > 1e-8 ? '<p class="cal-warning">校准后验证集平均绝对误差增大。</p>' : '';
  return `<p><b>${name}修正 ${signed(c.offset)} ℃</b>　拟合 ${c.fitCount} 条 · 验证 ${c.testCount} 条</p>
    <p>24 小时均温　原始 ${fixed(c.dayMean)} ℃ · 修正后 ${fixed(c.adjustedMean)} ℃</p>${metricTable(c)}${warning}`;
}

export function calibrationSummary(state, showTitle = true) {
  const result = analyzeCalibration(state);
  if (!result.count) return '';
  const content = result.status === 'stale'
    ? '<p class="cal-warning">设计参数已改变，实测记录仍保留。请先确认这些记录是否适用于当前方案。</p>'
    : Object.entries(channels).filter(([k]) => result[k].count).map(([k, name]) => channelSummary(name, result[k])).join('');
  return `<section class="cal-summary">${showTitle ? `<h3>实测校准 · ${result.count} 个时刻</h3>` : ''}${content}
    ${result.status === 'ready' ? '<p class="cal-muted">误差仅取未参与拟合的记录，偏差为预测减实测。校准仅供对照，未改动原模型。</p>' : ''}</section>`;
}

function chart(c, name) {
  const { points, count, fitCount } = c;
  const values = points.flatMap(p => [p.actual, p.raw, p.corrected ?? p.raw]);
  const lo = Math.floor(Math.min(...values)) - 1, hi = Math.ceil(Math.max(...values)) + 1;
  const x = i => count === 1 ? 192 : 36 + i * 314 / (count - 1);
  const y = value => 122 - (value - lo) * 110 / (hi - lo);
  const series = (key, color, dashed) => count === 1
    ? `<circle cx="192" cy="${y(points[0][key])}" fill="${color}" r="3"/>`
    : `<polyline stroke="${color}" stroke-width="1.8" fill="none" ${dashed ? 'stroke-dasharray="5 3"' : ''}
        points="${points.map((p, i) => x(i).toFixed(1) + ',' + y(p[key]).toFixed(1)).join(' ')}"/>`;
  const boundary = x(fitCount - 0.5);
  const grid = [lo, (hi + lo) / 2, hi].map(t =>
    `<line x1="34" x2="352" y1="${y(t)}" y2="${y(t)}" stroke="#e3dccf"/>
      <text x="29" y="${y(t) + 3}" text-anchor="end">${t}</text>`).join('');
  const label = (pt, x, align) => `<text x="${x}" y="155" text-anchor="${align}">${pt.time.slice(-11)}</text>`;
  const radius = count > 100 ? 1.4 : 3;
  return `<svg viewBox="0 0 362 163" class="cal-plot" role="img" aria-label="${name}实测与预测对照，按记录顺序等距排列，单位摄氏度">
    <g fill="#655c50" font-size="10">
      ${fitCount ? `<rect x="${boundary}" y="5" width="${355 - boundary}" height="123" fill="#edf4fb"/>
        <text x="${(boundary + 36) / 2}" y="140" text-anchor="middle">拟合</text>
        <text x="${(boundary + 350) / 2}" y="140" text-anchor="middle" fill="#1a6fb4">验证</text>` : ''}
      ${grid}
      ${series('raw', '#bd491b', true)}
      ${fitCount ? series('corrected', '#126db1', false) : ''}
      ${points.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.actual).toFixed(1)}" r="${radius}" fill="#29241e"><title>${p.time} 实测 ${p.actual} ℃</title></circle>`).join('')}
      ${count === 1 ? label(points[0], 192, 'middle') : label(points[0], 34, 'start') + label(points[count - 1], 352, 'end')}
    </g></svg>`;
}

function detailTable(c) {
  const rows = c.points.map(pt => `<tr><td>${pt.time}</td><td>${!c.fitCount ? '待补' : pt.validation ? '验证' : '拟合'}</td>
      <td>${pt.actual}</td><td>${fixed(pt.raw)}</td><td>${c.fitCount ? fixed(pt.corrected) : '—'}</td></tr>`).join('');
  return `<div class="cal-table-scroll"><table class="cal-metrics"><thead><tr><th>时刻</th><th>用途</th>
    <th>实测</th><th>原始</th><th>校准后</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function preview(result) {
  return Object.entries(channels).filter(([k]) => result[k].count).map(([key, name]) => {
    const c = result[key];
    return `<section class="cal-series">${channelSummary(name, c)}
      <div class="cal-legend"><span>● 实测</span><span>┄ 原始</span>${c.testCount ? '<span>━ 校准后</span>' : ''}<small>按采样顺序 · ℃</small></div>
      ${chart(c, name)}
      <details data-channel="${key}"><summary>查看 ${name} 逐条对照表（${c.count} 条）</summary></details></section>`;
  }).join('') + '<p class="cal-muted">MAE 为平均绝对误差，RMSE 为均方根误差。偏差是预测减实测的平均值，正值表示预测偏高。</p>';
}

const toText = samples => samples.map(s => [s.time, s.surface, s.room].join(',')).join('\n');

export function measurementCSV(samples) {
  const rows = samples?.length ? toText(samples) : '06:00,,\n09:00,,\n12:00,,\n15:00,,\n18:00,,\n21:00,,';
  return '\uFEFF时刻,炕面,室温\r\n' + rows.replaceAll('\n', '\r\n') + '\r\n';
}

export function openCalibration(dialog, state, onSave, download) {
  const previous = state.calibration;
  const stale = analyzeCalibration(state).status === 'stale';
  dialog.innerHTML = `
    <header><h3 id="calibrationTitle">实测校准</h3>
      <p>把实测温度与模拟第 4 天同一时刻对照。仅作误差分析，不影响参数、校验或自动配燃料。</p>
    </header>
    <div class="cal-body">
      <section class="cal-editor">
        <h4>录入实测温度</h4>
        <form id="calEntry">
          <label>时刻<input id="calTime" placeholder="HH:mm" autocomplete="off"></label>
          <label>炕面 ℃<input id="calSurface" inputmode="decimal" autocomplete="off"></label>
          <label>室温 ℃<input id="calRoom" inputmode="decimal" autocomplete="off"></label>
          <button id="calAdd" type="submit">添加</button>
        </form>
        <p class="cal-muted" id="calHelp">也可粘贴表格，用逗号或制表符分列。每行依次填时刻、炕面、室温。允许缺一项，保留空列。跨天时请每行都写日期，如 2026-01-15 06:30。</p>
        <label for="calData"><b>实测记录</b> · 可直接编辑或删除整行</label>
        <textarea id="calData" rows="6" spellcheck="false" aria-describedby="calHelp" placeholder="时刻,炕面,室温&#10;06:00,29.5,12&#10;08:30,,15"></textarea>
        <div class="cal-actions">
          <button type="button" id="calLoad">载入 CSV / TSV</button>
          <button type="button" id="calTemplate" class="ghost">下载空表</button>
          <input type="file" id="calFile" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" hidden>
          <button type="button" id="calClear" class="ghost">清空草稿</button>
        </div>
        <p class="cal-muted">载入会替换草稿，仅在本机处理。支持 UTF-8，最多 256 KB、${MAX_ROWS} 行。取消可保留原记录。</p>
        <label class="cal-confirm" ${stale ? '' : 'hidden'}><input id="calConfirm" type="checkbox">方案参数已改变。我确认这些记录适用于当前方案，同意重新校准。</label>
        <p id="calStatus" role="status" aria-live="polite"></p>
      </section>
      <section class="cal-results">
        <h4>留出验证</h4>
        <p class="cal-muted">每项至少 ${MIN_SAMPLES} 条。按时间先后，用前 2/3 的记录（向下取整）计算平均温差，作为固定修正值。其余记录只用于验证。跨天按相同日程比较，样本少时不能推断其他日期的表现。</p>
        <div id="calPreview"></div>
      </section>
    </div>
    <footer><button type="button" id="calCancel" class="ghost">取消</button>
      <button type="button" id="calSave" class="primary">保存实测</button></footer>`;
  const el = id => dialog.querySelector('#' + id);
  const data = el('calData'), file = el('calFile'), status = el('calStatus');
  const save = el('calSave'), output = el('calPreview'), confirm = el('calConfirm');
  const form = el('calEntry');
  const fields = ['calTime', 'calSurface', 'calRoom'].map(el);
  data.value = toText(previous?.samples ?? []);
  let pendingFile = null;

  function fail(message) {
    status.textContent = message;
    status.classList.add('cal-warning');
    save.disabled = true;
    output.replaceChildren();
  }

  function update(render = true) {
    const empty = !data.value.trim();
    save.textContent = empty && previous ? '保存并清除记录' : '保存实测';
    status.classList.remove('cal-warning');
    if (empty) {
      status.textContent = previous ? '保存后将清除本方案实测记录。' : '';
      output.innerHTML = '<p class="cal-empty">录入记录后，此处会显示实测点与原始预测。数据足够时可查看校准结果。</p>';
      save.disabled = !previous;
      return null;
    }
    try {
      const samples = parseMeasurements(data.value);
      const calibration = createCalibration(state.p, samples);
      save.disabled = stale && !confirm.checked;
      output.replaceChildren();
      if (save.disabled) {
        status.classList.add('cal-warning');
        status.textContent = '请核实方案与记录的关联后再保存。';
        return;
      }
      if (!render) return calibration;
      const result = analyzeCalibration({ ...state, calibration });
      status.textContent = `共 ${samples.length} 个时刻 · 炕面 ${result.surface.count} 条 · 室温 ${result.room.count} 条`;
      output.innerHTML = preview(result);
      for (const details of output.querySelectorAll('details')) {
        details.addEventListener('toggle', () => {
          if (details.open && !details.querySelector('table')) {
            details.insertAdjacentHTML('beforeend', detailTable(result[details.dataset.channel]));
          }
        });
      }
      return calibration;
    } catch (error) {
      fail(error.message);
    }
  }

  form.onsubmit = event => {
    event.preventDefault();
    pendingFile = null;
    try {
      const [time, surface, room] = fields.map(input => input.value.trim());
      const added = cleanSamples([{ time, surface, room }], true);
      const existing = data.value.trim() ? parseMeasurements(data.value) : [];
      data.value = toText(cleanSamples([...existing, ...added]));
      form.reset();
      fields[0].focus();
      update();
    } catch (error) {
      fail(error.message);
    }
  };
  function refresh() {
    pendingFile = null;
    if (fields.some(input => input.value.trim())) {
      fail('请先添加单条记录，或清空上方输入后再保存。');
    } else update();
  }
  form.oninput = data.oninput = confirm.onchange = refresh;
  el('calClear').onclick = () => {
    data.value = '';
    form.reset();
    refresh();
  };
  el('calLoad').onclick = () => file.click();
  el('calTemplate').onclick = () => download('测温记录模板.csv', measurementCSV(), 'text/csv;charset=utf-8');
  file.onchange = async () => {
    const selected = file.files[0];
    if (!selected) return;
    file.value = '';
    pendingFile = selected;
    // 读取期间新选文件、录入单条、编辑或清空草稿时，忽略旧请求的成功和失败结果。
    const active = () => pendingFile === selected && dialog.open && data.isConnected;
    save.disabled = true;
    status.classList.remove('cal-warning');
    status.textContent = '正在读取测温记录…';
    try {
      if (selected.size > MAX_BYTES) throw new Error('文件过大，请选择 256 KB 以内的实测文件');
      const text = await selected.text();
      if (!active()) return;
      data.value = toText(parseMeasurements(text));
      form.reset();
      refresh();
    } catch (error) {
      if (!active()) return;
      refresh();
      status.classList.add('cal-warning');
      status.textContent = `未载入文件，原草稿已保留。${error.message}`;
    }
  };
  el('calCancel').onclick = () => dialog.close();
  save.onclick = () => {
    const result = update(false);
    if (result === undefined || save.disabled) return;
    onSave(result);
    dialog.close();
  };
  update();
  dialog.showModal();
}
