import { cm } from './stove.js';

// 核对记录与模型检查分开保存。已核对只反映填表人的记录，不改变计算结果。
export const AIR_PARTS = { vent: '通风口', seal: '排烟和接缝', alarm: '一氧化碳报警器' };
export const SITE_STATES = { pending: '待核对', issue: '有问题', checked: '师傅已核对' };
export const PORT_FIELDS = { width: '出口宽', height: '出口高', base: '下沿离地' };
export const SITE_NOTE_MAX = 200;

function airStatus(parts) {
  const results = Object.values(parts);
  return results.includes('issue') ? 'issue' : results.every(v => v === 'checked') ? 'checked' : 'pending';
}

// 只比较与本项有关的几何和设备。调整报价、模拟用量不会让核对记录失效。
function basis({ p, g }, topic) {
  const position = [p.existingStove,p.stovePos,p.stoveSide,p.kangWall,p.roomL,p.roomW,p.roomH];
  const chimney = [p.chimH,p.chimIn,g.chimOutside,...g.chimOutlet];
  const stove = [p.stoveKind,p.stoveFacing,g.stoveX0,g.stoveZ0,p.stoveW,p.stoveL,g.stoveH,
    g.kangL,g.kangW,p.flueType,p.wallT,p.inW,p.inH,g.inBot,g.inZ];
  const w = g.layout.window;
  const air = [p.outW,p.outH,p.flueH,p.slope,p.fuel,w.wall,w.roomStart,w.width,w.y0,w.y1];
  const keys = topic === 'roof' ? chimney : topic === 'device' ? stove : [...stove,...chimney,...air];
  return JSON.stringify([...position,...keys].map(v => typeof v === 'number' ? +v.toFixed(6) : v));
}

const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
export function normalizeSiteRecords(input) {
  if (input == null) return {};
  function valid(ok) {
    if (!ok) throw new Error('现场核对记录格式不正确，请检查备份文件。');
  }
  valid(object(input));
  const result = {};
  for (const topic of ['device','roof','air']) {
    if (!Object.hasOwn(input,topic)) continue;
    const r = input[topic];
    valid(object(r) && typeof r.status === 'string' && Object.hasOwn(SITE_STATES,r.status));
    valid(typeof r.note === 'string' && r.note.length <= SITE_NOTE_MAX &&
      Number.isSafeInteger(r.updatedAt) && r.updatedAt > 0 && Number.isFinite(new Date(r.updatedAt).getTime()));
    valid(typeof r.basis === 'string' && r.basis.length <= 1024 && object(r.values));
    const values = {};
    if (topic === 'air') {
      for (const k of Object.keys(AIR_PARTS)) {
        valid(typeof r.values[k] === 'string' && Object.hasOwn(SITE_STATES,r.values[k]));
        values[k] = r.values[k];
      }
      valid(airStatus(values) === r.status);
    } else {
      for (const k of topic === 'roof' ? ['rise'] : Object.keys(PORT_FIELDS)) {
        const n = r.values[k];
        if (n === undefined) continue;
        valid(Number.isFinite(n) && Math.abs(n) <= 9999 && n === +n.toFixed(2) &&
          (k === 'rise' || (k === 'base' ? n >= 0 : n > 0)));
        values[k] = n;
      }
    }
    result[topic] = { values, note: r.note, status: r.status, basis: r.basis, updatedAt: r.updatedAt };
  }
  return result;
}

export function siteRecord(state, topic, values, status, note) {
  const record = { values, status: topic === 'air' ? airStatus(values) : status,
    note: note.trim(), updatedAt: Date.now(), basis: basis(state,topic) };
  return normalizeSiteRecords({ [topic]: record })[topic];
}

export function siteInfo(state, topic, record = state.siteRecords?.[topic]) {
  if (!record) return { topic, status:'pending', label:SITE_STATES.pending, text:'', warning:'', lines:[] };
  const { values, updatedAt, note } = record;
  const stale = record.basis !== basis(state,topic);
  let text, warning = '';
  if (topic === 'roof') {
    const rise = values.rise;
    text = rise === undefined ? '' : rise === 0 ? '烟囱口与屋脊齐平' : `烟囱口${rise > 0 ? '高' : '低'}于屋脊 ${Math.abs(rise)} 厘米`;
    const target = state.r.checks.find(c => c.siteKey === 'roof').minRiseCm;
    if (rise < target) warning = `低于方案参考高差 ${target} 厘米，请师傅复核。`;
  } else if (topic === 'device') {
    const port = { width: cm(state.p.inW), height: cm(state.p.inH), base: cm(state.g.inBot) };
    const keys = Object.keys(port).filter(k => values[k] !== undefined);
    text = keys.map(k => `${PORT_FIELDS[k]} ${values[k]} 厘米`).join('，');
    const diff = keys.filter(k => values[k] !== port[k]);
    if (diff.length) warning = `${diff.map(k => PORT_FIELDS[k]).join('、')}和图中进火口不同，请师傅复核连接方式。`;
  } else {
    text = Object.keys(AIR_PARTS).map(k => `${AIR_PARTS[k]}${SITE_STATES[values[k]]}`).join('，');
  }
  const status = record.status === 'issue' ? 'issue' : stale || warning ? 'review' : record.status;
  const label = status === 'review' ? '需复核' : SITE_STATES[status];
  const date = new Date(updatedAt).toLocaleDateString('zh-CN');
  const lines = [`${date} · ${SITE_STATES[record.status]}`,text,note && `备注　${note}`,
    stale && '相关尺寸或布局已改，请重新核对。',warning].filter(Boolean);
  return { topic, record, status, label, text, warning, stale, date, lines };
}

export function siteProgress(state) {
  const entries = state.r.checks.filter(c => c.level === 'site').map(c => siteInfo(state,c.siteKey));
  const checked = entries.filter(e => e.status === 'checked').length;
  const attention = entries.filter(e => ['issue','review'].includes(e.status)).length;
  const total = entries.length;
  const recorded = entries.filter(e => e.record).length;
  const started = recorded > 0;
  const title = started ? `现场确认 · 已核对 ${checked}/${total}${attention ? ` · ${attention} 项需处理` : ''}` : `${total} 项需现场确认`;
  return { entries, checked, total, attention, recorded, started, title };
}
