import { totalLabel } from './quotes.js';
import { simplePlan } from './quickPlan.js';
import { livingLabel } from '../living.js';
import { summaryData } from './quickResult.js';

// 独立生成一张可转发的 PNG，不依赖三维截图或网络字体。先量出段落高度，
// 长户型、额外询价项和设计警告均保留。图中不含测温记录或个人存档名。
export async function summaryImage(state, date) {
  const data = summaryData(state), total = totalLabel(state.r.cost);
  const plan = new Image();
  plan.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(simplePlan(state.p, state.g));
  await plan.decode();

  const width = 540, pad = 28, content = width - 2 * pad;
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  const ink = '#302921', accent = '#bf461a', muted = '#70665b';
  const font = (size, bold) => `${bold ? '600' : '400'} ${size}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  const draw = [];
  let y = 28;
  function text(value, x, top, size, color = ink, bold = false, align = 'left') {
    draw.push(() => {
      ctx.fillStyle = color;
      ctx.font = font(size, bold);
      ctx.textAlign = align;
      ctx.fillText(value, x, top + size);
    });
  }
  function rect(left, top, w, h, color) {
    draw.push(() => { ctx.fillStyle = color; ctx.fillRect(left, top, w, h); });
  }
  function paragraph(value, color = muted, size = 16, indent = 0, lineWidth = content - indent) {
    let line = '';
    ctx.font = font(size, false);
    for (const c of value) {
      if (line && ctx.measureText(line + c).width > lineWidth) {
        text(line, pad + indent, y, size, color);
        line = '';
        y += size + 9;
      }
      line += c;
    }
    text(line, pad + indent, y, size, color);
    y += size + 11;
  }
  function row(label, value, highlight = false) {
    text(label, pad, y, 16, muted);
    paragraph(value, highlight ? accent : ink, 18, 116);
    y += 5;
  }
  function section(title) {
    y += 10;
    rect(pad, y, content, 1, '#e7e1d9');
    y += 15;
    text(title, pad, y, 19, ink, true);
    y += 34;
  }

  rect(0, 0, width, 6, '#d95120');
  text(data.needsReview ? '火炕方案 · 待调整' : data.progress.attention ? '火炕方案 · 待复核' : '火炕方案概览', pad, y, 27, ink, true);
  text(date, width - pad, y + 7, 16, muted, false, 'right');
  y += 38;
  paragraph('用于沟通布局和预算，施工前请专业人员现场复核。');
  y += 8;
  const top = y;
  rect(pad, top, content, 258, '#faf7f2');
  draw.push(() => ctx.drawImage(plan, (width - 400) / 2, top + 5, 400, 247));
  y += 278;
  row('房间长宽高', data.room);
  row('火炕长宽', data.kang);
  if (data.lengthNote) row('炕长怎么算', data.lengthNote);
  row('灶台', data.stove);
  row('灶长、深、高', data.stoveSize);
  row('灶口和锅', data.stoveDetail);
  if (data.wallDistances) row('灶台位置', data.wallDistances);
  if (data.unfilled.length) paragraph(`已有灶还有 ${data.unfilled.length} 项尺寸待量，暂按图中数值试排。`,accent);
  if (state.g.living) row('实景试摆', livingLabel(state.g));
  row('门窗', data.doors);
  section('温度与费用估算');
  row('模拟日均温', data.temperatures);
  if (state.p.existingStove || state.p.stoveKind !== 'single') paragraph('模拟采用基础热工参数，未按实际设备校准。');
  row(total, data.price, true);
  if (data.pending.length) paragraph(`还需另询价，未计入合计的有${data.pending.join('、')}。`, accent);
  paragraph('预算按方案中的单价估算，不含后续燃料费。');
  if (state.p.existingStove) paragraph('已有灶体和配件不再计价，改接费用另计。');
  if (state.g.living) paragraph('人物和通道仅作比例示意，家具不计入预算。');
  if (data.review.length || data.issues.length) {
    section('请先复核这些问题');
    for (const item of data.review) {
      paragraph(`${item.title} · ${item.value}`, accent);
      paragraph(item.tip);
    }
    if (!data.review.length) for (const issue of data.issues) paragraph(issue, accent);
  }
  section('请专业人员现场确认');
  data.siteItems.forEach((item, i) => paragraph(`${i + 1}. ${item} · ${data.progress.entries[i].label}`, ink, 17));
  paragraph('工具无法检测实际排烟和一氧化碳风险。此图不能用作施工图。', accent);
  canvas.width = width * 2;
  canvas.height = (y + 24) * 2;
  ctx.scale(2, 2);
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, y + 24);
  for (const paint of draw) paint();
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('图片生成失败')), 'image/png'));
}
