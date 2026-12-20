// 二维施工图：平面图 / 纵剖面 / 横剖面（SVG，带尺寸标注）
import { FINISH, FLUE_TYPES, ROOM_WALL_T } from './geom.js';
import { WALL_NAMES, doorPoint, toRoom } from './layout.js';

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const mm = (v) => (v * 1000).toFixed(0);
let sheetSerial = 0;

class Svg {
  constructor(w, h) { this.w = w; this.h = h; this.o = []; }
  add(s) { this.o.push(s); }
  rect(x, y, w, h, fill = 'none', stroke = '#222', sw = 1, extra = '') {
    this.add(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`);
  }
  line(x1, y1, x2, y2, stroke = '#222', sw = 1, dash = '') {
    this.add(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`);
  }
  text(x, y, s, size = 11, fill = '#222', anchor = 'middle', weight = 'normal') {
    this.add(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif">${esc(s)}</text>`);
  }
  // 估算文字宽度（中文按字号，西文按 0.56 字号）
  static tw(s, size) {
    let w = 0;
    for (const ch of String(s)) w += ch.charCodeAt(0) > 255 ? size : size * 0.56;
    return w;
  }
  // 水平尺寸标注
  dimH(x1, x2, y, label, off = 0) {
    const yy = y + off;
    const w = Svg.tw(label, 10.5) + 8;
    this.line(x1, yy, x2, yy, '#c0392b', 0.9);
    this.line(x1, yy - 4, x1, yy + 4, '#c0392b', 0.9);
    this.line(x2, yy - 4, x2, yy + 4, '#c0392b', 0.9);
    this.add(`<rect x="${((x1 + x2) / 2 - w / 2).toFixed(1)}" y="${(yy - 8).toFixed(1)}" width="${w.toFixed(1)}" height="13" fill="#fff"/>`);
    this.text((x1 + x2) / 2, yy + 3.5, label, 10.5, '#c0392b');
  }
  dimV(x, y1, y2, label, off = 0) {
    const xx = x + off;
    const w = Svg.tw(label, 10.5) + 8;
    this.line(xx, y1, xx, y2, '#1a6fb4', 0.9);
    this.line(xx - 4, y1, xx + 4, y1, '#1a6fb4', 0.9);
    this.line(xx - 4, y2, xx + 4, y2, '#1a6fb4', 0.9);
    this.add(`<g transform="translate(${xx.toFixed(1)},${((y1 + y2) / 2).toFixed(1)}) rotate(-90)"><rect x="${(-w / 2).toFixed(1)}" y="-8" width="${w.toFixed(1)}" height="13" fill="#fff"/><text x="0" y="3.5" font-size="10.5" fill="#1a6fb4" text-anchor="middle" font-family="system-ui,'PingFang SC','Microsoft YaHei',sans-serif">${esc(label)}</text></g>`);
  }
  arrow(x1, y1, x2, y2, color = '#e67e22') {
    this.add(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="1.4" marker-end="url(#arr)"/>`);
  }
  // 带白底衬的文字（压在填充图案上也能看清）
  haloText(x, y, s, size = 11, fill = '#222', anchor = 'middle', weight = 'normal', pad = 2) {
    let w = 0;
    for (const ch of String(s)) w += ch.charCodeAt(0) > 255 ? size : size * 0.56;
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    this.add(`<rect x="${(x0 - pad).toFixed(1)}" y="${(y - size * 0.86).toFixed(1)}" width="${(w + pad * 2).toFixed(1)}" height="${(size * 1.16).toFixed(1)}" fill="#fff" fill-opacity="0.88" stroke="none"/>`);
    this.text(x, y, s, size, fill, anchor, weight);
  }
  // 竖排带白底衬的文字（用于狭窄的端部通道）
  haloVText(x, y, s, size = 9.5, fill = '#222') {
    const w = Svg.tw(s, size) + 6;
    this.add(`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(-90)"><rect x="${(-w / 2).toFixed(1)}" y="${(-size * 0.62).toFixed(1)}" width="${w.toFixed(1)}" height="${(size * 1.24).toFixed(1)}" fill="#fff" fill-opacity="0.9"/><text x="0" y="${(size * 0.36).toFixed(1)}" font-size="${size}" fill="${fill}" text-anchor="middle" font-family="system-ui,'PingFang SC','Microsoft YaHei',sans-serif">${esc(s)}</text></g>`);
  }
  // 编号圆圈（洞口索引）
  tag(x, y, n, color = '#b8542a') {
    this.add(`<circle cx="${x.toFixed(1)}" cy="${(y - 3.6).toFixed(1)}" r="8" fill="#fff" stroke="${color}" stroke-width="1.3"/>`);
    this.text(x, y, String(n), 10.5, color, 'middle', 'bold');
  }
  // 引出线
  leader(x1, y1, x2, y2, color = '#888') {
    this.line(x1, y1, x2, y2, color, 0.7, '2 2');
    this.add(`<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="1.6" fill="${color}"/>`);
  }
  hatch(x, y, w, h, id = 'hatch') {
    this.add(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#${id})" stroke="none"/>`);
  }
  render(g) {
    const prefix = 'sheet' + (++sheetSerial) + '-';
    const warnings = [...g.layoutWarnings, ...g.stoveWarnings, ...g.clearanceWarnings].map((message, i) =>
      `<text x="18" y="${this.h + i * 19 + 13}" font-size="12" font-weight="bold" fill="#9b321c">布局需调整 · ${esc(message)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h + warnings.length * 19}" width="100%" style="background:#fff;font-family:system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif">
<defs>
<marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#e67e22"/></marker>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#b8542a" stroke-width="1.6"/></pattern>
<pattern id="hatch2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#7d6b5a" stroke-width="1.2"/></pattern>
<pattern id="conc" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.8" fill="#777"/><circle cx="6" cy="6" r="0.9" fill="#777"/><circle cx="6" cy="2" r="0.5" fill="#999"/></pattern>
</defs>
${this.o.join('\n')}
${warnings.join('\n')}
</svg>`.replace(/(id="|url\(#)(arr|hatch2?|conc)(?=[" )])/g, '$1' + prefix + '$2');
  }
}

// 从三维模型的同一组构件生成轴测图，层间距只用于阅读。
export function axonSVG(p, g) {
  const svg = new Svg(860, 560);
  const raised = p.type === 'jiakong';
  const layers = [
    { groups: [raised ? 'base' : 'damp'], name: raised ? '架空底板' : '防潮层', detail: raised ? `底板 ${mm(g.baseSlabT)} mm · 架空 ${mm(g.airGap)} mm` : `构造厚 ${mm(g.dampT)} mm`, color: '#677985' },
    { groups: ['ins'], name: '保温与找坡', detail: `${raised ? '炉渣保温板' : '干土 / 炉渣'} ${mm(p.insT)} mm`, color: '#b6966d' },
    { groups: ['kangWall', 'partition'], name: '炕墙与烟道', detail: `${g.nCh} 条烟道 · 净宽 ${mm(g.chW)} mm`, color: '#bc7054' },
    { groups: ['slab'], name: '炕面板', detail: `${p.slabType === 'cast' ? '现浇混凝土' : '预制空心板'} ${mm(p.slabT)} mm`, color: '#94a5ab' },
    { groups: ['plaster'], name: '找平层', detail: `抹面厚 ${mm(p.plasterT)} mm`, color: '#cfb98d' },
    { groups: ['finish'], name: '装饰面', detail: `${FINISH[p.finish].name.split('（')[0]} · ${mm(p.finishT)} mm`, color: '#83a392' },
  ];
  const project = (x, y, z) => [0.86 * (x - g.kangX0) - 0.60 * z, 0.26 * (x - g.kangX0) + 0.40 * z - y];
  const gap = Math.max(g.kangW, g.kangL) * 0.13;
  const elevation = i => (i + (i >= 3 ? 2.5 : 0)) * gap;
  const bounds = [];
  const pieces = layers.map((layer, i) => {
    const boxes = g.boxes.filter(b => layer.groups.includes(b.group));
    for (const b of boxes) {
      for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) {
        for (const y of [b.y0, b.y1]) bounds.push(project(x, y + elevation(i), z));
      }
    }
    return boxes.sort((a, b) => a.z1 + a.x1 - b.z1 - b.x1);
  });
  const us = bounds.map(q => q[0]), vs = bounds.map(q => q[1]);
  const minX = Math.min(...us), maxX = Math.max(...us), minY = Math.min(...vs), maxY = Math.max(...vs);
  const scale = Math.min(495 / (maxX - minX), 418 / (maxY - minY));
  const originX = 314 - (minX + maxX) / 2 * scale, originY = 303 - (minY + maxY) / 2 * scale;
  const point = (x, y, z) => {
    const [u, v] = project(x, y, z);
    return [(originX + scale * u).toFixed(1), (originY + scale * v).toFixed(1)];
  };
  const face = (points, color, shade = 0) => {
    const coords = points.map(q => q.join(',')).join(' ');
    svg.add(`<polygon points="${coords}" fill="${color}" stroke="#514a40" stroke-width=".8" stroke-linejoin="round"/>`);
    if (shade) svg.add(`<polygon points="${coords}" fill="#282420" opacity="${shade}"/>`);
  };
  svg.text(28, 34, '炕体构造分层轴测图', 21, '#302c28', 'start', 'bold');
  svg.text(29, 57, `${raised ? '架空炕' : '落地炕'} · ${FLUE_TYPES[p.flueType].name}　 炕体 ${mm(g.kangL)} × ${mm(g.kangW)} × ${mm(g.kangH)} mm`, 12, '#655f56', 'start');
  svg.line(28, 74, 832, 74, '#d6cec2');
  svg.line(598, 94, 598, 508, '#e1dcd3');
  layers.forEach((layer, i) => {
    for (const b of pieces[i]) {
      const y0 = b.y0 + elevation(i), y1 = b.y1 + elevation(i);
      const left = b.wedge && b.wedge.lowAt === 'x0' ? y0 : y1;
      const right = b.wedge && b.wedge.lowAt !== 'x0' ? y0 : y1;
      const a = point(b.x0, left, b.z0), c = point(b.x1, right, b.z1);
      const back = point(b.x1, right, b.z0), front = point(b.x0, left, b.z1);
      face([a, back, c, front], layer.color);
      face([back, point(b.x1, y0, b.z0), point(b.x1, y0, b.z1), c], layer.color, 0.22);
      face([front, c, point(b.x1, y0, b.z1), point(b.x0, y0, b.z1)], layer.color, 0.10);
    }
    const y = 129 + (layers.length - 1 - i) * 63;
    svg.rect(621, y - 13, 16, 16, layer.color, '#655f56', 0.7);
    svg.text(648, y, layer.name, 15, '#302c28', 'start', 'bold');
    svg.text(648, y + 20, layer.detail, 11.5, '#655f56', 'start');
  });
  svg.line(28, 525, 832, 525, '#d6cec2');
  svg.text(28, 546, '各层沿竖向拉开展示，尺寸以标注为准。', 11, '#655f56', 'start');
  return svg.render(g);
}

// ============ 平面图 ============
// 构件按炕体局部坐标建模，再按实际房间的俯视方向投影。标注单独排版，避免跟着几何一起镜像。
export function planSVG(p, g) {
  const W = 760, H = 760, wt = ROOM_WALL_T, out = g.stoveOut;
  const svg = new Svg(W, H);
  const f = g.layout;
  const isHui = g.chimLeft;
  const minX = out ? g.stoveX0 - 0.12 : -wt;
  const maxX = Math.max(f.roomL + wt, g.kangX1, g.chimX1);
  const maxZ = Math.max(f.roomW + wt, g.kangW, g.stoveZ1);
  const bounds = [toRoom(f, minX, -wt), toRoom(f, maxX, maxZ)];
  for (const o of [f.window, f.door]) if (o) bounds.push(toRoom(f, o.x0, o.z0), toRoom(f, o.x1, o.z1));
  const xs = bounds.map(([x]) => x), zs = bounds.map(([,z]) => z);
  const left = Math.min(...xs), top = Math.min(...zs);
  const right = Math.max(...xs), bottom = Math.max(...zs);
  const s = Math.min((W - 165) / (right - left), (H - 300) / (bottom - top));
  const X = x => (W - 62) / 2 + (x - (left + right) / 2) * s;
  const Z = z => 94 + (z - top) * s;
  const point = (x, z) => {
    const [u, v] = toRoom(f, x, z);
    return [X(u), Z(v)];
  };
  const rect = (x0, z0, x1, z1, ...args) => {
    const [a,b] = point(x0, z0), [c,d] = point(x1, z1);
    svg.rect(Math.min(a,c), Math.min(b,d), Math.abs(c-a), Math.abs(d-b), ...args);
  };
  const polyline = (pts, extra) => {
    const coords = pts.map(([x,z]) => point(x,z).map(v => v.toFixed(1)).join(',')).join(' ');
    svg.add(`<polyline points="${coords}" fill="none" stroke-linejoin="round" ${extra}/>`);
  };
  const label = (x, z, text, color = '#333', vertical = false) => {
    const [a, b] = point(x, z);
    if (vertical) svg.haloVText(a, b, text, 9.5, color);
    else svg.haloText(a, b + 3.5, text, 9.5, color);
  };
  const tag = (x, z, text, color) => {
    const [a, b] = point(x, z);
    svg.tag(a, b + 3.6, text, color);
  };
  svg.text(W / 2, 23, `火炕平面图 · ${FLUE_TYPES[p.flueType].name} · ${p.type === 'luodi' ? '落地炕' : '架空炕'} · ${out ? '室外灶' : '室内灶'}`, 15, '#111', 'middle', 'bold');
  svg.text(W / 2, 42, `房间 ${p.roomL}×${p.roomW}m　炕 ${g.kangL.toFixed(2)}×${g.kangW}m　烟道 ${g.nCh} 条 × ${mm(g.chW)}mm　烟囱内径 ${mm(p.chimIn)}mm`, 11, '#555');
  svg.text(W / 2, 60, f.summary, 11, '#425969');
  svg.text(X(p.roomL / 2), Z(top) - 9, '后墙', 10, '#777');
  if (out) {
    rect(minX, -wt, -wt, f.roomW + wt, '#eef3f7', '#9fb2c4', 1, 'stroke-dasharray="5 3"');
    label((minX - wt) / 2, f.roomW - 0.1, '室外灶间', '#5b7a94');
  }
  rect(-wt, -wt, f.roomL + wt, f.roomW + wt, '#f2efe9', '#333', 1.2);
  rect(0, 0, f.roomL, f.roomW, '#fff', '#333', 1.2);

  // 门窗在实际所在墙面开口，弧线和三维中的向内开启轨迹共用端点。
  for (const o of [f.window, f.door]) {
    if (!o) continue;
    const win = o === f.window;
    const dx = ({left: -wt, right: wt})[o.localWall] || 0;
    const dz = ({back: -wt, front: wt})[o.localWall] || 0;
    const color = win ? '#1a6fb4' : '#6b4a2e';
    rect(o.x0, o.z0, o.x1 + dx, o.z1 + dz, win ? '#cfe6f7' : '#fff6de', color, 1.2, `data-opening="${win ? 'window' : 'door'}"`);
    label((o.x0 + o.x1 + dx) / 2, (o.z0 + o.z1 + dz) / 2, `${win ? '窗' : '门'} ${o.width}m`, color, o.wall === 'left' || o.wall === 'right');
    if (!win) {
      const hinge = o.reversed ? [o.x1, o.z1] : [o.x0, o.z0];
      svg.line(...point(...hinge), ...point(...doorPoint(o, Math.PI / 2)), color, 1.5);
      polyline(Array.from({length: 25}, (_, i) => doorPoint(o, i * Math.PI / 48)), 'stroke="#927655" stroke-dasharray="3 3"');
    }
  }

  rect(g.kangX0, 0, g.kangX1, g.kangW, '#fbf3e6', '#333', 1.6);
  rect(g.inX0, g.inZ0, g.inX1, g.inZ1, '#fff', '#b8542a', 1);
  for (const b of g.boxes.filter(b => b.group === 'partition')) {
    rect(b.x0, b.z0, b.x1, b.z1, 'url(#hatch)', '#8a3d1c', 0.8);
  }
  for (const { kind, pts } of g.flow) {
    if (kind === 'trunk') {
      const [a, b] = pts.slice(-2);
      svg.arrow(...point(a[0], a[2]), ...point(b[0], b[2]), '#d35400');
    } else if (kind === 'supply' || kind === 'return') {
      const lane = pts.slice(1, isHui && kind === 'supply' ? undefined : -1);
      polyline(lane.map(([x,,z]) => [x,z]), 'stroke="#e67e22" stroke-width="1.4" marker-end="url(#arr)"');
    }
  }
  const hx = g.inX0 + g.headT / 2, mx = g.inX1 - g.mergeT / 2;
  const chamber = (x, z, text) => label(x, z, text, '#8a3d1c', !!f.xx);
  if (isHui) {
    const middle = g.parts[g.nCh / 2 - 1];
    chamber(hx, Math.min(g.inZ1 - 0.1, g.inZ + 0.18), '分烟室');
    chamber(hx, (middle - p.partT / 2) / 2, '汇烟室');
    chamber(mx, g.inW / 2, '折返');
  } else {
    chamber(hx, g.inW * 0.78, '分烟室');
    chamber(mx, g.inW * 0.78, '汇烟室');
  }
  for (const ch of g.channels) label(g.xB - 0.13, ch.zc, mm(ch.z1 - ch.z0), '#8a3d1c', !!f.xz);

  rect(g.stoveX0, g.stoveZ0, g.stoveX1, g.stoveZ1, '#f0ece4', '#333', 1.4);
  rect(g.fbX0, g.fbZ0, g.fbX1, g.fbZ1, '#fff', '#8a3d1c', 0.8);
  if (!g.pots.length) label(g.pot.x, g.pot.z, '取暖炉', '#333', !!f.xz);
  for (const pot of g.pots) {
    const [potX, potZ] = point(pot.x, pot.z);
    svg.add(`<circle cx="${potX.toFixed(1)}" cy="${potZ.toFixed(1)}" r="${(g.pot.r * s).toFixed(1)}" fill="${g.pot.fits ? '#2c2c2c' : '#a33618'}" stroke="#111"/>`);
    svg.text(potX, potZ + 4, pot.fits ? '锅' : '×', 10, '#fff');
  }
  label((g.stoveX0 + g.stoveX1) / 2, g.stoveZ1 + 0.22, `灶台 ${p.stoveL}×${p.stoveW}`, '#333', !!f.xz);
  const side = p.stoveFacing === 'side';
  const doorX = side ? g.stoveX0 : g.pot.x, doorZ = side ? g.pot.z : g.stoveZ1;
  svg.line(...point(doorX, doorZ), ...point(doorX - (side ? 0.12 : 0), doorZ + (side ? 0 : 0.12)), '#c54313', 3);
  label(doorX, doorZ, '灶口', '#c54313', side ? !!f.xx : !!f.xz);
  rect(g.chimX0, g.chimZ0, g.chimX1, g.chimZ1, 'url(#hatch2)', '#333', 1.4);
  rect(g.chimInX0, g.chimInZ0, g.chimInX1, g.chimInZ1, '#fff', '#333', 1);
  label(g.chimOutlet[0], g.chimOutlet[2], '烟囱');

  const inX0 = g.throatX0 - 0.02, inX1 = g.throatX1 + 0.02;
  rect(inX0, g.portZ0, inX1, g.portZ1, '#ff9a3c', '#b8542a', 0.8);
  tag((inX0 + inX1) / 2, g.inZ, '1', '#b8542a');
  const outX0 = g.chimOutside ? g.chimInX1 - 0.02 : g.chimLeft ? g.kangX0 - 0.02 : g.inX1 - 0.02;
  const outX1 = g.chimLeft ? g.inX0 + 0.02 : g.kangX1 + 0.02;
  rect(outX0, g.outZ0, outX1, g.outZ1, '#5dade2', '#1a6fb4', 0.8);
  tag((outX0 + outX1) / 2, g.outZ, '2', '#1a6fb4');
  rect(g.cleanX - 0.06, g.kangZ1 - 0.02, g.cleanX + 0.06, g.kangZ1 + 0.02, '#333', '#333', 0.6);
  tag(g.cleanX, g.kangZ1 + 0.11, '3', '#333');

  const cut = (a,b,text) => {
    svg.line(...point(...a), ...point(...b), '#7d3c98', 1, '6 3');
    for (const [x,z] of [a,b]) label(x,z,text,'#7d3c98');
  };
  cut([g.kangX0 - 0.10, g.inZ], [g.kangX1 + 0.10, g.inZ], 'A');
  const bx = (g.inX0 + g.inX1) / 2;
  cut([bx, -wt - 0.06], [bx, g.kangZ1 + 0.06], 'B');
  const dx = X(right), dy = Z(bottom);
  svg.dimH(X(0), X(p.roomL), dy + 20, `房间长 ${p.roomL}m`);
  svg.dimV(dx + 18, Z(0), Z(p.roomW), `进深 ${p.roomW}m`);
  const dim = (x0,z0,x1,z1,gap,text) => {
    const [a,b] = point(x0,z0), [c,d] = point(x1,z1);
    if (Math.abs(a-c) > 0.1) svg.dimH(a,c,dy + gap,text);
    else svg.dimV(dx + gap,b,d,text);
  };
  dim(g.kangX0,0,g.kangX1,0,39,`炕长 ${g.kangL.toFixed(2)}m`);
  dim(g.kangX0,0,g.kangX0,g.kangW,39,`炕宽 ${g.kangW}m`);
  dim(g.inX0,0,g.inX1,0,58,`烟道净长 ${g.inL.toFixed(2)}m`);

  // 明细固定在图框下方，小房间也能完整读出每一行。
  const tx = 18, ty = H - 119, tw = W - 36;
  const outBot = g.outTop - p.outH;
  const rows = [
    ['1', `进火口（喉眼） ${mm(p.inW)}×${mm(p.inH)}，底距地 ${mm(g.inBot)}${out ? `，过墙长 ${mm(g.throatLen)}` : ''}`, '#b8542a'],
    ['2', `出烟口 ${mm(p.outW)}×${mm(p.outH)}，底距地 ${mm(outBot)}${g.chimOutside ? `，过墙长 ${mm(g.outPortLen)}` : ''}`, '#1a6fb4'],
    ['3', '清扫口 120×120，平时封堵', '#333'],
  ];
  svg.rect(tx, ty, tw, 22 + rows.length * 16, '#fcfaf6', '#d8d2c6', 1);
  svg.text(tx + 10, ty + 15, '洞口明细', 10.5, '#555', 'start', 'bold');
  svg.text(tx + tw - 10, ty + 15, '宽×高（mm）', 9.5, '#999', 'end');
  rows.forEach((r, i) => {
    const yy = ty + 34 + i * 16;
    svg.tag(tx + 18, yy, r[0], r[2]);
    svg.text(tx + 34, yy, r[1], 10.5, '#333', 'start');
  });

  // 图例
  const ly = H - 26;
  svg.rect(14, ly - 9, 14, 10, 'url(#hatch)', '#8a3d1c', 0.8); svg.text(34, ly, '砖砌烟道隔墙', 10.5, '#333', 'start');
  svg.rect(132, ly - 9, 14, 10, '#ff9a3c', '#b8542a', 0.8); svg.text(152, ly, '进火口', 10.5, '#333', 'start');
  svg.rect(210, ly - 9, 14, 10, '#5dade2', '#1a6fb4', 0.8); svg.text(230, ly, '出烟口', 10.5, '#333', 'start');
  svg.rect(288, ly - 9, 14, 10, 'url(#hatch2)', '#333', 0.8); svg.text(308, ly, '烟囱', 10.5, '#333', 'start');
  svg.line(352, ly - 4, 376, ly - 4, '#e67e22', 1.4); svg.text(382, ly, '烟气流向', 10.5, '#333', 'start');
  svg.line(452, ly - 4, 474, ly - 4, '#7d3c98', 1, '6 3'); svg.text(480, ly, '剖切位置', 10.5, '#333', 'start');
  svg.text(W - 12, ly, '单位：mm（除注明外）', 10, '#888', 'end');
  return svg.render(g);
}

// ============ 纵剖面 A-A ============
// 工程画法：主图为细部放大（墙体、烟囱在 1.2m 处折断），右上角附全高示意。
// 剖切面沿进火口中心线，故烟囱与出烟口位于剖面后方：烟囱用虚线示意且只画灶台以上，
// 出烟口不画实体块（见平面图 ② 与 B-B 剖面），避免与进火口重叠。
export function sectionASVG(p, g) {
  const W = 760, H = 500;
  const {roomL, walls} = g.layout;
  const wallT = ROOM_WALL_T;
  const out = !!g.stoveOut;
  const xL = Math.min(-0.32, g.stoveX0 - 0.25);
  const xR = Math.max(roomL, g.kangX1, g.chimX1, g.stoveX1) + 0.5;
  const yTop = 1.22, yBot = -0.16;
  const s = Math.min((W - 170) / (xR - xL), (H - 110) / (yTop - yBot));
  const ox = 60, oy = H - 56;
  const X = (x) => ox + (x - xL) * s;
  const Y = (y) => oy - y * s;
  const svg = new Svg(W, H);
  const isHui = p.flueType === 'huidong';

  svg.text(W / 2, 22, 'A-A 纵剖面图（沿进火口中心线剖开 · 细部放大）', 15, '#111', 'middle', 'bold');
  svg.text(W / 2, 40, `炕高 ${mm(g.kangH)}　灶台高 ${mm(g.stoveH)}　烟道高 ${mm(p.flueH)}　炕面板厚 ${mm(p.slabT)}　烟囱高 ${p.chimH}m`, 11, '#555');

  // 地面
  svg.line(X(xL), Y(0), X(xR), Y(0), '#333', 1.6);
  svg.hatch(X(xL), Y(0), (xR - xL) * s, 9, 'hatch2');
  svg.text(X(xR) - 2, Y(0) + 16, '±0.000', 10, '#888', 'end');

  // 墙体（1.22m 处折断）；室外灶时左墙在过墙烟道处断开
  svg.rect(X(roomL), Y(yTop), wallT * s, yTop * s, '#eee', '#333', 1);
  svg.text(X(roomL + wallT / 2), Y(yTop) + 14, WALL_NAMES[walls.right], 10, '#777');
  if (out) {
    if (g.inBot > 0) svg.rect(X(-wallT), Y(g.inBot), wallT * s, g.inBot * s, '#eee', '#333', 1);
    svg.rect(X(-wallT), Y(yTop), wallT * s, (yTop - g.inTop) * s, '#eee', '#333', 1);
    svg.text(X(-wallT / 2), Y(yTop) + 14, WALL_NAMES[walls.left], 10, '#777');
    svg.text(X(g.stoveX0 + 0.02), Y(yTop) + 14, '室外（灶间）', 10, '#5b7a94', 'start');
    svg.text(X(wallT + 0.06), Y(yTop) + 14, '室内', 10, '#888', 'start');
  } else {
    svg.rect(X(-wallT), Y(yTop), wallT * s, yTop * s, '#eee', '#333', 1);
    svg.text(X(-wallT / 2), Y(yTop) + 14, WALL_NAMES[walls.left], 10, '#777');
  }

  // 烟囱（位于剖面后方，虚线；只画灶台以上部分）
  svg.rect(X(g.chimX0), Y(yTop), g.chimOuter * s, (yTop - g.stoveH) * s, '#f7f5f1', '#aaa', 1, 'stroke-dasharray="6 3"');
  svg.rect(X(g.chimInX0), Y(yTop), (g.chimInX1 - g.chimInX0) * s, (yTop - g.stoveH) * s, '#fff', '#aaa', 0.8, 'stroke-dasharray="6 3"');
  const cx = (g.chimX0 + g.chimX1) / 2;
  if (g.flow.length) svg.arrow(X(cx), Y(g.stoveH + 0.14), X(cx), Y(yTop - 0.08));
  const chimLabel = `烟囱内径 ${mm(p.chimIn)}（位于剖面后方）`;
  if (!g.chimLeft) svg.text(X(g.chimX1), Y(yTop) - 18, chimLabel, 10.5, '#666', 'end');
  else if (out) svg.text(X(cx), Y(yTop) - 18, chimLabel, 10.5, '#666');
  else svg.text(X(g.chimX1) + 8, Y(0.95), chimLabel, 10.5, '#666', 'start');
  // 折断线
  const bz = (x0, x1) => {
    const y = Y(yTop), n = 5, w = (x1 - x0) / n;
    let d = `M${x0.toFixed(1)},${y.toFixed(1)}`;
    for (let i = 0; i < n; i++) d += ` L${(x0 + w * (i + 0.5)).toFixed(1)},${(y - 7).toFixed(1)} L${(x0 + w * (i + 1)).toFixed(1)},${y.toFixed(1)}`;
    svg.add(`<path d="${d}" fill="none" stroke="#333" stroke-width="1.2"/>`);
  };
  bz(X(g.chimX0) - 4, X(g.chimX1) + 4);
  bz(X(-wallT) - 3, X(0) + 3);
  bz(X(roomL) - 3, X(roomL + wallT) + 3);

  // 灶台
  svg.rect(X(g.stoveX0), Y(g.stoveH), p.stoveL * s, g.stoveH * s, '#f0ece4', '#333', 1.4);
  svg.rect(X(g.fbX0), Y(g.fireboxTop), (g.fbX1 - g.fbX0) * s, (g.fireboxTop - g.grateY) * s, '#fff', '#b8542a', 1);
  svg.rect(X(g.fbX0), Y(g.grateY), (g.fbX1 - g.fbX0) * s, g.grateY * s, '#fafafa', '#b8542a', 1, 'stroke-dasharray="4 2"');
  svg.line(X(g.fbX0), Y(g.grateY), X(g.fbX1), Y(g.grateY), '#333', 2.4);
  svg.text(X(g.fbX0) + 8, Y(g.grateY + (g.fireboxTop - g.grateY) * 0.36) + 4, '灶膛', 11, '#b8542a', 'start');
  svg.text(X(g.fbX0) + 4, Y(g.grateY) + 15, '炉篦', 10, '#555', 'start');
  svg.text(X((g.fbX0 + g.fbX1) / 2), Y(g.grateY / 2) + 4, '灰坑', 10.5, '#888');
  for (const pot of g.pots) if (pot.fits) {
    const r = pot.r * s, depth = g.pot.depth * s;
    svg.add(`<path d="M${X(pot.x) - r},${Y(g.stoveH)} a${r},${depth} 0 0 0 ${2*r},0" fill="#2c2c2c" stroke="#111" stroke-width="1.2"/>`);
  }
  const potNote = `铁锅 Φ${g.pot.diameter * 10}${g.pots.length === 2 ? ' × 2' : ''}${g.pot.estimated ? '（暂估）' : ''}`;
  svg.haloText(X(g.pot.x), Y(g.stoveH) - 7, !g.pots.length ? '独立取暖炉' : g.pot.fits ? potNote : '锅径待调', 10.5, g.pot.fits ? '#333' : '#a33618');

  // 炕体
  svg.rect(X(g.kangX0), Y(g.slabBottom), g.kangL * s, (g.slabBottom - g.yWall0) * s, '#fbf3e6', '#333', 1.4);
  svg.rect(X(g.inX0), Y(g.yFloor), g.inL * s, (g.yFloor - g.yIns0) * s, 'url(#hatch2)', '#7d6b5a', 0.8);
  svg.haloText(X((g.inX0 + g.inX1) / 2), Y((g.yFloor + g.yIns0) / 2) + 4, `保温蓄热层 ${mm(p.insT)}`, 10.5, '#5d4c3e');
  if (p.type === 'luodi') svg.rect(X(g.kangX0), Y(g.dampT), g.kangL * s, Math.max(1.5, g.dampT * s), '#1c2a3a', '#1c2a3a', 0.5);
  else {
    svg.rect(X(g.inX0), Y(g.airGap + g.baseSlabT), g.inL * s, g.baseSlabT * s, 'url(#conc)', '#333', 0.8);
    svg.haloText(X((g.inX0 + g.inX1) / 2), Y(g.airGap / 2), `架空层 ${mm(g.airGap)}`, 10, '#555');
  }
  svg.rect(X(g.inX0), Y(g.slabBottom), g.inL * s, p.flueH * s, '#fff', '#b8542a', 1);
  svg.line(X(g.inX0), Y(g.yFloor), X(g.inX1), Y(g.yFloor + g.rise1), '#e67e22', 1.8, '5 3');
  // 烟气流向（只画箭头，文字说明见左上角）
  const ya = Y(g.yFloor + p.flueH * 0.60);
  const xa = X(g.inX0 + 0.25), xb = X(g.inX1 - 0.2);
  if (g.flow.length) svg.arrow(xa, ya, xb, ya);

  svg.rect(X(g.kangX0), Y(g.slabTop), g.kangL * s, p.slabT * s, 'url(#conc)', '#333', 1.2);
  svg.rect(X(g.kangX0), Y(g.kangH), g.kangL * s, Math.max(2, (p.plasterT + p.finishT) * s), '#d9c9a8', '#333', 0.8);
  svg.haloText(X(g.kangX0 + 0.05), Y(g.slabBottom + p.slabT / 2) + 3.5, `炕面板 ${mm(p.slabT)}`, 9.5, '#333', 'start');

  // 进火口 / 过墙烟道
  const px0 = g.throatX0 - 0.02, px1 = g.throatX1 + 0.02;
  svg.rect(X(px0), Y(g.inTop), (px1 - px0) * s, p.inH * s, '#ff9a3c', '#b8542a', 0.8);
  svg.text(X((px0 + px1) / 2), Y((g.inBot + g.inTop) / 2) + 3.5, out ? '过墙烟道' : '进火口', 9.5, '#6b2408', 'middle', 'bold');
  if (g.flow.length) svg.arrow(X(g.throatX0 - 0.22), Y(g.inBot + p.inH * 0.55), X(g.throatX1 + 0.05), Y(g.inBot + p.inH * 0.55), '#d35400');

  // 尺寸
  const dx = X(roomL + wallT) + 40;
  svg.dimV(dx, Y(0), Y(g.kangH), `炕高 ${mm(g.kangH)}`);
  svg.dimV(dx + 38, Y(0), Y(g.stoveH), `灶台 ${mm(g.stoveH)}`);
  svg.dimV(dx + 76, Y(g.yFloor), Y(g.slabBottom), `烟道 ${mm(p.flueH)}`);
  svg.dimV(X(g.stoveX0) - 16, Y(g.inBot), Y(g.inTop), `进火口高 ${mm(p.inH)}`);
  svg.dimV(X(g.stoveX0) - 34, Y(0), Y(g.grateY), `灰坑 ${mm(g.grateY)}`);
  svg.dimH(X(g.stoveX0), X(g.stoveX1), Y(0) + 22, `灶台 ${p.stoveL}m`);
  svg.dimH(X(g.kangX0), X(g.kangX1), Y(0) + 22, `炕长 ${g.kangL.toFixed(2)}m`);
  svg.dimH(X(g.inX0), X(g.inX1), Y(0) + 42, `烟道净长 ${g.inL.toFixed(2)}m`);
  if (out) svg.dimH(X(g.throatX0), X(g.throatX1), Y(0) + 42, `过墙 ${mm(g.throatLen)}`);

  // 右上角：全高示意
  const iw = 128, ih = 190, ix = W - iw - 16, iy = 54;
  const ixMin = out ? g.stoveX0 : -0.3;
  const is = Math.min((iw - 20) / (xR - ixMin), (ih - 30) / (Math.max(p.roomH, p.chimH) + 0.4));
  const IX = (x) => ix + 10 + (x - ixMin) * is;
  const IY = (y) => iy + ih - 16 - y * is;
  svg.rect(ix, iy, iw, ih, '#fcfaf6', '#ccc', 1);
  svg.text(ix + iw / 2, iy + 14, '全高示意', 10.5, '#666');
  svg.line(IX(ixMin), IY(0), IX(roomL + 0.3), IY(0), '#333', 1);
  svg.rect(IX(-wallT), IY(p.roomH), wallT * is, p.roomH * is, '#eee', '#333', 0.8);
  svg.rect(IX(roomL), IY(p.roomH), wallT * is, p.roomH * is, '#eee', '#333', 0.8);
  svg.rect(IX(0), IY(p.roomH), roomL * is, p.roomH * is, '#fff', '#333', 0.8);
  svg.rect(IX(g.kangX0), IY(g.kangH), g.kangL * is, g.kangH * is, '#f7d9b0', '#b8542a', 0.8);
  if (out) svg.rect(IX(g.stoveX0), IY(g.stoveH), p.stoveL * is, g.stoveH * is, '#f0ece4', '#b8542a', 0.8);
  svg.rect(IX(g.chimX0), IY(p.chimH), g.chimOuter * is, p.chimH * is, '#f0ece4', '#333', 0.8);
  svg.text(IX(roomL + 0.3) - 2, IY(p.roomH) - 3, `层高 ${p.roomH}m`, 9, '#888', 'end');
  svg.text(IX(roomL + 0.3) - 2, IY(p.chimH) - 3, `烟囱 ${p.chimH}m`, 9, '#333', 'end');

  // 左上角说明
  const notes = [
    '单位：mm（除注明外）',
    `橙色虚线 = 烟道底找坡 ${(g.slope * 1000).toFixed(0)}‰，总抬升 ${mm(g.riseTotal)}`,
    `进火口顶距炕面板底 ${mm(p.inTopGap)}（规范要求 50~100）`,
    !g.flow.length ? '进出烟口净空不足，未绘制烟气流向。'
      : isHui ? '本剖面经过进烟道，烟气向炕尾流动；相邻回烟道的折返路径见平面图。'
      : p.flueType === 'huadong' ? '烟气沿挡砖空隙交错流向炕尾，再经汇烟室进入烟囱。'
        : '烟气流向：自进火口直通炕尾 → 汇烟室 → 烟囱',
    out ? `室外灶：灶膛在墙外，烟气经 ${mm(g.throatLen)}mm 过墙烟道进炕，内壁须抹光`
      : '烟囱、出烟口位于剖面后方；墙体与烟囱在 1.2m 处折断',
  ];
  notes.forEach((t, i) => svg.text(14, 58 + i * 15, t, 10, '#888', 'start'));
  return svg.render(g);
}

// ============ 横剖面 B-B ============
export function sectionBSVG(p, g) {
  const W = 640, H = 480;
  const x0 = 150;
  const s = Math.min((W - x0 - 100) / (g.kangW + 0.3), (H - 130) / (g.kangH + 0.5));
  const oy = H - 70;
  const Z = (z) => x0 + z * s;
  const Y = (y) => oy - y * s;
  const svg = new Svg(W, H);
  const isHui = p.flueType === 'huidong';

  svg.text(W / 2, 22, 'B-B 横剖面图（烟道排布）', 15, '#111', 'middle', 'bold');
  svg.text(W / 2, 40, `${g.nCh} 条烟道 × ${mm(g.chW)}mm，隔墙厚 ${mm(p.partT)}mm，烟道高 ${mm(p.flueH)}mm`, 11, '#555');

  // 地面
  svg.line(Z(-0.3), Y(0), Z(g.kangW + 0.2), Y(0), '#333', 1.6);
  svg.hatch(Z(-0.3), Y(0), (g.kangW + 0.5) * s, 8, 'hatch2');
  // 后墙（1.1m 处折断）
  const wallTop = 1.1;
  svg.rect(Z(-0.24), Y(wallTop), 0.24 * s, wallTop * s, '#eee', '#333', 1);
  svg.text(Z(-0.12), Y(wallTop * 0.62), g.layout.kangWallName, 10, '#666');
  {
    const y = Y(wallTop), xa = Z(-0.24), xb = Z(0), n = 4, w = (xb - xa) / n;
    let d = `M${xa.toFixed(1)},${y.toFixed(1)}`;
    for (let i = 0; i < n; i++) d += ` L${(xa + w * (i + 0.5)).toFixed(1)},${(y - 6).toFixed(1)} L${(xa + w * (i + 1)).toFixed(1)},${y.toFixed(1)}`;
    svg.add(`<path d="${d}" fill="none" stroke="#333" stroke-width="1.1"/>`);
  }

  // 炕墙
  svg.rect(Z(g.kangZ1 - p.wallT), Y(g.slabBottom), p.wallT * s, (g.slabBottom - g.yWall0) * s, 'url(#hatch)', '#8a3d1c', 1);
  // 保温层
  svg.rect(Z(0), Y(g.yFloor), g.inW * s, (g.yFloor - g.yIns0) * s, 'url(#hatch2)', '#7d6b5a', 0.8);
  if (p.type === 'luodi') svg.rect(Z(0), Y(g.dampT), g.inW * s, g.dampT * s, '#1c2a3a', '#1c2a3a', 0.5);
  else svg.rect(Z(0), Y(g.airGap + g.baseSlabT), g.inW * s, g.baseSlabT * s, 'url(#conc)', '#333', 0.8);
  // 烟道
  svg.rect(Z(0), Y(g.slabBottom), g.inW * s, p.flueH * s, '#fff', '#b8542a', 1);
  const cutX = (g.inX0 + g.inX1) / 2;
  for (const b of g.boxes.filter(b => b.x0 <= cutX && cutX < b.x1 &&
    (b.group === 'partition' || (b.group === 'ins' && b.y0 >= g.yFloor)))) {
    const t = (cutX - b.x0) / (b.x1 - b.x0);
    const fraction = b.wedge ? (b.wedge.lowAt === 'x0' ? t : 1 - t) : 1;
    const height = fraction * (b.y1 - b.y0);
    const brick = b.group === 'partition';
    svg.rect(Z(b.z0), Y(b.y0 + height), (b.z1 - b.z0) * s, height * s,
      brick ? 'url(#hatch)' : 'url(#hatch2)', brick ? '#8a3d1c' : '#7d6b5a', 0.8);
  }
  for (let i = 0; i < g.nCh; i++) {
    const c = g.channels[i];
    svg.text(Z(c.zc), Y(g.yFloor + p.flueH * 0.58), `${i + 1}`, 12, '#b8542a', 'middle', 'bold');
    if (isHui) svg.text(Z(c.zc), Y(g.yFloor + p.flueH * 0.24), i >= g.nCh / 2 ? '进烟' : '回烟', 9.5, '#d35400');
  }
  // 炕面板 + 面层 + 炕沿木
  svg.rect(Z(0), Y(g.slabTop), g.kangW * s, p.slabT * s, 'url(#conc)', '#333', 1.2);
  svg.rect(Z(0), Y(g.kangH), g.kangW * s, (p.plasterT + p.finishT) * s, '#d9c9a8', '#333', 0.8);
  svg.rect(Z(g.kangZ1 - 0.02), Y(g.kangH + 0.005), 0.07 * s, (g.kangH - g.slabBottom) * s, '#a9764a', '#5d3a1a', 0.8);

  // 层内标注（只标得下的）
  svg.haloText(Z(g.inW / 2), Y((g.yIns0 + g.yFloor) / 2) + 4, `保温蓄热层 ${mm(p.insT)}`, 10, '#5d4c3e');
  svg.haloText(Z(g.inW * 0.5), Y(g.slabBottom + p.slabT / 2) + 3.5, `炕面板 ${mm(p.slabT)}`, 9.5, '#333');
  svg.haloText(Z(g.kangZ1 - p.wallT / 2), Y((g.yWall0 + g.slabBottom) / 2) + 4, '炕墙', 9.5, '#8a3d1c');

  // 构造层次图例（左上）
  const lx = 14, ly = 54, lw = 232, lh = 24 + 7 * 15;
  svg.rect(lx, ly, lw, lh, '#fcfaf6', '#d8d2c6', 1);
  svg.text(lx + 10, ly + 15, '构造层次（自上而下）', 10.5, '#555', 'start', 'bold');
  const layers = [
    [`找平 ${mm(p.plasterT)} + ${FINISH[p.finish].name.split('（')[0]} ${mm(p.finishT)}`, '#d9c9a8', '#333'],
    [`${p.slabType === 'precast' ? '预制空心板' : '现浇钢筋混凝土板'} ${mm(p.slabT)}`, 'url(#conc)', '#333'],
    [`烟道 ${mm(p.flueH)}，砖砌隔墙 ${mm(p.partT)}`, '#fff', '#b8542a'],
    [`保温 ${mm(p.insT)}（${p.type === 'luodi' ? '干土 / 炉渣' : '炉渣保温板'}）`, 'url(#hatch2)', '#7d6b5a'],
    [p.type === 'luodi' ? '防潮层（塑料薄膜）' : '架空底板 + 通风口', p.type === 'luodi' ? '#1c2a3a' : 'url(#conc)', '#333'],
    [`炕墙 ${mm(p.wallT)}（实心砖）`, 'url(#hatch)', '#8a3d1c'],
    ['炕沿木', '#a9764a', '#5d3a1a'],
  ];
  layers.forEach((L, i) => {
    const yy = ly + 30 + i * 15;
    svg.rect(lx + 10, yy - 8, 14, 9, L[1], L[2], 0.8);
    svg.text(lx + 30, yy, L[0], 9.5, '#333', 'start');
  });

  // 尺寸
  svg.dimH(Z(0), Z(g.kangW), Y(0) + 18, `炕宽 ${g.kangW}m`);
  svg.dimH(Z(0), Z(g.inW), Y(0) + 36, `烟道总宽 ${g.inW.toFixed(2)}m`);
  svg.dimV(Z(g.kangW) + 20, Y(0), Y(g.kangH), `炕高 ${mm(g.kangH)}`);
  svg.dimV(Z(g.kangW) + 50, Y(g.yFloor), Y(g.slabBottom), `烟道高 ${mm(p.flueH)}`);
  svg.dimV(Z(-0.24) - 14, Y(g.yIns0), Y(g.yFloor), `保温 ${mm(p.insT)}`);
  svg.text(W - 12, H - 12, '单位：mm（除注明外）', 10, '#888', 'end');
  return svg.render(g);
}
