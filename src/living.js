import { doorPoint } from './layout.js';

// 房间、门与家具在同一个局部坐标系。50 厘米仅是示意人物占宽，不是施工标准。
const radius = .25, step = .1, eps = 1e-8;
const distance = (x, z, b) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));
const touches = (a, b, gap) => a.x0 < b.x1 + gap && a.x1 > b.x0 - gap && a.z0 < b.z1 + gap && a.z1 > b.z0 - gap;

function doorSpace(d) {
  if (!d) return null;
  const [x, z] = d.reversed ? [d.x1, d.z1] : [d.x0, d.z0];
  const [a, b] = doorPoint(d, 0), [c, e] = doorPoint(d, Math.PI / 2);
  const swing = { x0: Math.min(x,a,c), x1: Math.max(x,a,c), z0: Math.min(z,b,e), z1: Math.max(z,b,e) };
  return {
    hits: box => touches(box, swing, .02) && distance(x, z, box) < d.width + .02,
    leaf: { x0: Math.min(x,c), x1: Math.max(x,c), z0: Math.min(z,e), z1: Math.max(z,e) },
  };
}

// 从实际门洞向内搜索，避开完全打开的门扇。每一步只沿一个轴移动。
function walkFromDoor(g, fixed, door) {
  const { roomL, roomW, door: opening } = g.layout;
  if (!door || g.layoutWarnings.some(w => w.includes('房门'))) return [];
  const cols = Math.floor((roomL - 2 * radius + eps) / step) + 1;
  const rows = Math.floor((roomW - 2 * radius + eps) / step) + 1;
  const cells = new Array(cols * rows), entry = [];
  const horizontal = ['back', 'front'].includes(opening.localWall);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = radius + i * step, z = radius + j * step;
    if (distance(x, z, door.leaf) < radius - eps || fixed.some(b => distance(x,z,b) < radius - eps)) continue;
    const at = horizontal ? x : z;
    const cell = cells[j * cols + i] = { x, z, i, j };
    if (at >= opening.start + radius - eps && at <= opening.end - radius + eps &&
      distance(x,z,opening) < radius + step - eps) entry.push(cell);
  }
  const start = entry[Math.floor(entry.length / 2)];
  if (!start) return [];
  const queue = [start];
  start.prev = null;
  for (const v of queue) {
    for (const [i, j] of [[v.i,v.j-1],[v.i-1,v.j],[v.i+1,v.j],[v.i,v.j+1]]) {
      if (i < 0 || i >= cols || j < 0 || j >= rows) continue;
      const b = cells[j * cols + i];
      if (b && b.prev === undefined) {
        b.prev = v;
        queue.push(b);
      }
    }
  }
  return queue;
}

function trail(queue, valid, tx, tz) {
  let best = Infinity, last;
  for (const pt of queue) {
    const d = Math.hypot(pt.x - tx, pt.z - tz);
    if (d < best && valid(pt)) { last = pt; best = d; }
  }
  const points = [];
  for (let p = last; p; p = p.prev) points.push([p.x, p.z]);
  return points.reverse();
}

const furnishings = {
  storage: { name: '衣柜', width: .84, depth: .52, height: 1.82 },
  desk: { name: '桌凳', width: .94, depth: .68, height: .75 },
};

// 先保留两条通道，再试排不同墙面。桌凳按一组的完整占地计算。
function candidates(kind, p, g, fixed, door, walk) {
  const { roomL, roomW, window } = g.layout;
  const spec = furnishings[kind];
  const { width, depth, height } = spec;
  const side = p.furnitureSide === 'auto' ? (kind === 'storage' ? 'start' : 'end') : p.furnitureSide;
  const choices = [];
  for (const wall of ['left', 'right', 'front', 'back']) {
    const horizontal = wall === 'front' || wall === 'back';
    const length = horizontal ? roomL : roomW;
    for (let a = .04; a + width <= length - .02; a += .05) {
      if (window.localWall === wall && height > window.y0 && a < window.end && a + width > window.start) continue;
      const x0 = horizontal ? a : wall === 'left' ? .04 : roomL - depth - .04;
      const z0 = !horizontal ? a : wall === 'back' ? .04 : roomW - depth - .04;
      const box = { x0, x1: x0 + (horizontal ? width : depth), z0, z1: z0 + (horizontal ? depth : width) };
      if (door?.hits(box) || fixed.some(b => touches(b, box, .055))) continue;
      if (walk.some(([x,z]) => distance(x,z,box) < radius + .015)) continue;
      const x = (box.x0 + box.x1) / 2, z = (box.z0 + box.z1) / 2;
      const score = (side === 'start' ? x : roomL - x) + .2 * (roomW - z) + (horizontal ? .08 : 0);
      choices.push({ kind, ...spec, ...box, x, z, wall, score });
    }
  }
  return choices.sort((a,b) => a.score - b.score);
}

export function livingPlan(p, g) {
  if (!p.roomScene || p.roomScene === 'off') return null;
  const door = doorSpace(g.layout.door), items = [], notes = [];
  const fixed = ['kang', 'stove', 'chim'].map(key => ({
    x0: g[key+'X0'], x1: g[key+'X1'], z0: g[key+'Z0'], z1: g[key+'Z1'],
  }));
  const queue = walkFromDoor(g, fixed, door);
  const kang = trail(queue, q => q.z >= g.kangW + radius - eps && q.z <= g.kangW + .65 &&
    q.x > g.kangX0 + .1 && q.x < g.kangX1 - .1, (g.kangX0 + g.kangX1) / 2, g.kangW + .45);
  const side = p.stoveFacing === 'side';
  const stove = g.stoveOut ? [] : trail(queue, q => side ?
    q.x < g.stoveX0 && q.x >= g.stoveX0 - .65 && Math.abs(q.z - g.pot.z) < .25 :
    q.z > g.stoveZ1 && q.z <= g.stoveZ1 + .65 && Math.abs(q.x - g.pot.x) < .25,
    side ? g.stoveX0 - .4 : g.pot.x, side ? g.pot.z : g.stoveZ1 + .4);
  if (!kang.length) notes.push('从门口到炕前未找到通道');
  if (!stove.length && !g.stoveOut) notes.push('从门口到灶前未找到通道');
  const paths = [...kang, ...stove];
  const wanted = ['storage', 'desk'].filter(kind => p.roomScene === 'both' || p.roomScene === kind);
  const [first, second] = wanted.map(kind => candidates(kind, p, g, fixed, door, paths));
  // 先找能放下整套家具的摆法，避免第一件占用了第二件唯一可用的位置。
  if (first?.length && second?.length) {
    for (const a of first) {
      const b = second.find(b => !touches(a, b, .055));
      if (b) { items.push(a, b); break; }
    }
  }
  if (!items.length && wanted.length) {
    const item = first[0] || second?.[0];
    if (item) items.push(item);
    for (const kind of wanted) if (kind !== item?.kind) notes.push(`${furnishings[kind].name}未找到空位，已略过`);
  }
  const route = p.personSpot === 'stove' && !g.stoveOut ? stove : kang;
  const person = p.personSpot === 'off' ? null : p.personSpot === 'entry' ? route[0] : route.at(-1);
  const clearance = (lo, hi, edge) => Math.max(0, Math.min(g.layout.roomW, ...items
    .filter(b => b.x0 < hi && b.x1 > lo && b.z0 >= edge).map(b => b.z0)) - edge);
  const front = clearance(g.kangX0, g.kangX1, g.kangW);
  const feed = g.stoveOut ? null : side ? Math.max(0, g.stoveX0 - Math.max(0, ...items
    .filter(b => b.z0 < g.stoveZ1 && b.z1 > g.stoveZ0 && b.x1 <= g.stoveX0).map(b => b.x1))) :
    clearance(g.stoveX0, g.stoveX1, g.stoveZ1);
  return { items, notes, front, feed, person: person ?? null, route: p.showWalk ? route : [], kang, stove };
}

export function livingLabel(g) {
  if (!g.living) return '未摆家具';
  const placed = g.living.items.map(i => i.name).join('、') || '未放家具';
  return `${placed} · 炕前最窄 ${Math.round(g.living.front * 100)} 厘米`;
}
