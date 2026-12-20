import { derive } from '../geom.js';
import { WALL_NAMES, doorPoint, toRoom } from '../layout.js';
import { FIELDS } from '../params.js';
import { $, toast } from './dom.js';

const openingWall = opening => opening ? WALL_NAMES[opening.wall] : '未布置';

// 菜单、方案图和门窗预览都按实际房间方向标记，不随观察角度旋转。
export function openings(g) {
  return `门${g.layout.door ? '在' : ''}${openingWall(g.layout.door)}，窗在${openingWall(g.layout.window)}`;
}

export function plainIssue(issue) {
  if (issue.startsWith('出烟口底标高') && issue.includes('低于烟道')) return '出烟口比烟道底部低，可能积灰。请让师傅复核两处的高度。';
  return issue.replace(/(\d+(?:\.\d+)?)(?:~(\d+(?:\.\d+)?))? ?mm/g, (_, a, b) =>
    `${Number(a) / 10}${b ? '～' + Number(b) / 10 : ''} 厘米`)
    .replace(/(\d+(?:\.\d+)?)m(?![m/])/g, '$1 米').replace('炕体超出', '火炕超出')
    .replace(/房门开启范围与(炕体|灶台|烟囱|窗户)重叠/g, '的门打开时会碰到$1');
}

// 只抽取模型的平面轮廓。室外灶、越界部件和偏移门窗也要留在可视区域内。
export function simplePlan(p, g, { measureStove = false } = {}) {
  const f = g.layout, points = [[0, 0], [p.roomL, p.roomW]];
  function box({ x0, x1, z0, z1 }) {
    const a = toRoom(f, x0, z0), b = toRoom(f, x1, z1);
    points.push(a, b);
    return [a, b];
  }
  const part = key => box({ x0: g[key + 'X0'], x1: g[key + 'X1'], z0: g[key + 'Z0'], z1: g[key + 'Z1'] });
  const kang = part('kang'), stove = part('stove'), chim = part('chim');
  const win = box(f.window), door = f.door && box(f.door);
  const xs = points.map(a => a[0]), ys = points.map(a => a[1]);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const scale = Math.min(268 / (right - left), 160 / (bottom - top));
  const x = u => 180 + (u - (left + right) / 2) * scale;
  const y = v => 110 + (v - (top + bottom) / 2) * scale;
  const point = ([u, v]) => `${x(u)} ${y(v)}`;
  function block([[u, v], [w, h]], fill, stroke, name = '') {
    const width = Math.abs(u - w) * scale, height = Math.abs(v - h) * scale;
    const size = Math.min(15, width / (name.length || 1) * .8, height * .72);
    return `<rect x="${x(Math.min(u, w))}" y="${y(Math.min(v, h))}" width="${width}" height="${height}"
      rx="2" fill="${fill}" stroke="${stroke}"/>` +
      (name ? `<text x="${x((u + w) / 2)}" y="${y((v + h) / 2) + size * .34}" fill="${stroke}" font-size="${size}" font-weight="bold">${name}</text>` : '');
  }
  function opening([a, b], color, name) {
    const cx = x((a[0] + b[0]) / 2), cy = y((a[1] + b[1]) / 2);
    return `<path d="M${point(a)}L${point(b)}" stroke="white" stroke-width="7"/>
      <path d="M${point(a)}L${point(b)}" stroke="${color}" stroke-width="5"/>
      <circle cx="${cx}" cy="${cy}" r="9" fill="${color}"/>
      <text x="${cx}" y="${cy + 4}" fill="white" font-size="12">${name}</text>`;
  }
  const wallLabels = [
    ['back', x(p.roomL / 2), y(top) - 14], ['front', x(p.roomL / 2), y(bottom) + 24],
    ['left', x(left) - 28, y(p.roomW / 2) + 4], ['right', x(right) + 28, y(p.roomW / 2) + 4],
  ];
  // 先在灶台的局部坐标中量两条垂直距离，再旋转到用户选择的墙面。
  const measures = {};
  const ruler = (wall, from, to, length, color) => {
    measures[wall] = { color, value: Math.round(100 * length) };
    const start = point(toRoom(f, ...from)), end = point(toRoom(f, ...to));
    return `<path d="M${start}L${end}" stroke="white" stroke-width="4" stroke-linecap="round"/>
      <path d="M${start}L${end}" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      ${[start, end].map(pos => `<circle transform="translate(${pos})" r="2.4" fill="${color}" stroke="white" stroke-width=".7"/>`).join('')}`;
  };
  let rulers = '';
  if (measureStove && p.existingStove) {
    const cx = (g.stoveX0 + g.stoveX1) / 2, cz = (g.stoveZ0 + g.stoveZ1) / 2;
    if (!g.stoveOut) rulers += ruler(f.walls.left, [0, cz], [g.stoveX0, cz], p.stoveOffset, '#116b63');
    rulers += ruler(f.walls.back, [cx, 0], [cx, g.stoveZ0], p.stoveBack, '#3557aa');
  }
  function wallLabel([wall, cx, cy]) {
    const m = measures[wall];
    const name = WALL_NAMES[wall];
    if (!m) return `<text x="${cx}" y="${cy}" fill="${wall === p.kangWall ? '#b54015' : '#645e54'}">${name}</text>`;
    const vertical = wall === 'left' || wall === 'right';
    return `<text x="${cx}" y="${cy - (vertical ? 9 : 0)}" fill="${m.color}" font-size="15" font-weight="bold">${name}${vertical ?
      `<tspan x="${cx}" dy="18">${m.value}</tspan>` : ' ' + m.value}</text>`;
  }
  let swing = '';
  const side = p.stoveFacing === 'side';
  const mark = offset => point(toRoom(f, side ? g.stoveX0 : g.pot.x + offset, side ? g.pot.z + offset : g.stoveZ1));
  const mouth = (side ? g.fbZ1 - g.fbZ0 : g.fbX1 - g.fbX0) * .33;
  const [px, pz] = toRoom(f, g.pot.x, g.pot.z);
  function roomDetail(living) {
    if (!living) return '';
    const route = living.route.map(([u,v]) => point(toRoom(f, u, v)));
    const person = living.person && toRoom(f, ...living.person);
    const figure = person ? `<g transform="translate(${x(person[0])} ${y(person[1])})">
      <circle r="${.25 * scale}" fill="#e2f7f1" stroke="#438678" stroke-dasharray="2 2"/>
      <ellipse rx="${.22 * scale}" ry="${.12 * scale}" fill="#2a827c"/>
      <circle r="${.115 * scale}" fill="#503629" stroke="white"/>
    </g>` : '';
    return living.items.map(i => block(box(i), '#ead6bb', '#846040', i.name)).join('') +
      (route.length ? `<path d="M${route.join('L')}" stroke="#268678" fill="none" stroke-width="2.5" stroke-dasharray="4 3"/>` : '') + figure;
  }
  const [tx, tz] = toRoom(f, (g.stoveX1 + g.kangX0) / 2, g.inZ);
  const reach = Math.min(9, scale * .12) + (g.kangX0 - g.stoveX1) * scale / 2;
  const port = g.inlet.blocked ? 'M-4 -4L4 4M-4 4L4 -4' :
    `M${-reach} 0H${reach}m-4 -4l4 4 -4 4`;
  if (door) {
    const arc = Array.from({ length: 13 }, (_, i) => point(toRoom(f, ...doorPoint(f.door, i * Math.PI / 24))));
    swing = `<path d="M${arc.join('L')}" fill="none" stroke="#996336" stroke-dasharray="3 2"/>
      <path d="M${point(f.door.reversed ? door[1] : door[0])}L${arc.at(-1)}" stroke="#996336" stroke-width="2"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 222" role="img"
    aria-label="房间平面示意，火炕靠${f.kangWallName}，灶在${f.stoveWallName}一侧，${openings(g)}" text-anchor="middle" font-size="13">
    <rect x="6" y="6" width="10" height="10" rx="2" fill="#93897e"/><text x="34" y="16" fill="#645e54" font-size="12">烟囱</text>
    <rect x="${x(0)}" y="${y(0)}" width="${p.roomL * scale}" height="${p.roomW * scale}" fill="#fff" stroke="#b8aa97" stroke-width="6"/>
    ${block(kang, '#ffe1c0', '#ad4519', '火炕')}
    ${block(stove, '#fec891', '#843510')}
    ${g.pots.map(pot => {
      const [u,v] = toRoom(f, pot.x, pot.z);
      return `<circle cx="${x(u)}" cy="${y(v)}" r="${pot.r * scale}" fill="${pot.fits ? '#654a3a' : '#ab3815'}"/>`;
    }).join('')}
    ${g.pots.length === 2 && g.pot.fits ? '' : `<text x="${x(px)}" y="${y(pz)+3.8}" fill="#fff" stroke="${g.pot.fits ? '#654a3a' : '#ab3815'}" stroke-width="2" paint-order="stroke" font-size="11">${!g.pots.length ? '炉' : g.pot.fits ? '灶' : '×'}</text>`}
    <path d="M${mark(-mouth)}L${mark(mouth)}" stroke="#e95413" stroke-width="4" stroke-linecap="round"/>
    <g transform="matrix(${f.xx} ${f.xz} ${f.zx} ${f.zz} ${x(tx)} ${y(tz)})" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${port}" stroke="#fff" stroke-width="4.5"/>
      <path d="${port}" stroke="${g.inlet.blocked ? '#b02c10' : '#ad400f'}" stroke-width="2.4"/>
    </g>
    ${block(chim, '#93897e', '#645f59')}
    ${roomDetail(g.living)}
    ${swing}${opening(win, '#39758e', '窗')}${door ? opening(door, '#966035', '门') : ''}
    ${rulers}${wallLabels.map(wallLabel).join('')}
  </svg>`;
}

// 先试排，取消时无需回滚已保存的草稿。
export function bindOpenings(state, updates, change, more) {
  const dialog = $('#layoutDlg'), fields = { doorWall: $('#quickDoor'), windowWall: $('#quickWindow') };
  for (const [key, select] of Object.entries(fields)) {
    for (const [wall, label] of FIELDS.get(key).options) select.add(new Option(wall === 'auto' ? '自动安排' : label, wall));
    select.onchange = preview;
  }
  function preview() {
    const p = { ...state.p, doorWall: fields.doorWall.value, windowWall: fields.windowWall.value };
    const g = derive(p);
    $('#layoutPlan').innerHTML = simplePlan(p, g);
    const status = $('#layoutStatus');
    const issues = g.layoutWarnings.filter(w => /房门|窗户/.test(w));
    if (!g.layout.door) issues.push('没有找到合适的门位，请调整门宽或位置');
    status.classList.toggle('conflict', !!issues.length);
    status.textContent = issues.length ? issues.map(plainIssue).join('。') + '。' : `${openings(g)}。`;
    if (issues.length && (p.doorWall !== 'auto' || p.windowWall !== 'auto')) {
      const reset = document.createElement('button');
      reset.textContent = '试试自动安排';
      reset.onclick = () => { fields.doorWall.value = fields.windowWall.value = 'auto'; preview(); };
      status.append(reset);
    }
  }
  $('#editLayout').onclick = () => {
    updates.flush();
    for (const [key, select] of Object.entries(fields)) select.value = state.p[key];
    preview();
    dialog.showModal();
  };
  $('#cancelLayout').onclick = () => dialog.close();
  function apply() {
    for (const [key, select] of Object.entries(fields)) {
      if (select.value !== state.p[key]) change(key, select.value);
    }
    updates.flush();
    dialog.close();
  }
  $('#applyLayout').onclick = () => { apply(); toast(`已应用门窗位置，${openings(state.g)}`); };
  $('#moreLayout').onclick = () => { apply(); more(); };
}
