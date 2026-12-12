// 局部坐标始终以炕背为 z=0、灶台在左。实际房间的长和进深不随转向改变。
export const WALL_NAMES = { back: '后墙', front: '前墙', left: '左墙', right: '右墙' };
export const LAYOUT_DEFAULTS = {
  kangWall: 'back', stoveSide: 'left', stoveFacing: 'front',
  windowWall: 'auto', windowOffset: 0, doorWall: 'auto', doorOffset: 0.25, doorW: 0.9,
};
const EPS = 1e-9;
const wallFor = (x, z) => x ? (x < 0 ? 'left' : 'right') : (z < 0 ? 'back' : 'front');
const alongX = wall => wall === 'back' || wall === 'front';

export function roomLayout(p) {
  const back = p.kangWall ?? 'back';
  const [zx, zz] = { back: [0, 1], front: [0, -1], left: [1, 0], right: [-1, 0] }[back];
  const sign = p.stoveSide === 'right' ? -1 : 1;
  const xx = sign * zz, xz = -sign * zx;
  const ox = xx + zx < 0 ? p.roomL : 0, oz = xz + zz < 0 ? p.roomW : 0;
  const walls = { back, front: wallFor(zx, zz), left: wallFor(-xx, -xz), right: wallFor(xx, xz) };
  return {
    xx, xz, zx, zz, ox, oz, walls,
    roomL: zx ? p.roomW : p.roomL, roomW: zx ? p.roomL : p.roomW,
    kangWallName: WALL_NAMES[back], stoveWallName: WALL_NAMES[walls.left],
    chimneyWallName: WALL_NAMES[p.flueType === 'huidong' ? walls.left : walls.right],
    facingName: WALL_NAMES[p.stoveFacing === 'side' ? walls.left : walls.front],
  };
}

export function toRoom(f, x, z) {
  return [f.ox + x * f.xx + z * f.zx, f.oz + x * f.xz + z * f.zz];
}

export function toLocal(f, x, z) {
  return [(x - f.ox) * f.xx + (z - f.oz) * f.xz, (x - f.ox) * f.zx + (z - f.oz) * f.zz];
}

// 位移按实际房间坐标量取。面向平面图时，横墙从左往右、竖墙从后往前。
function opening(f, wall, start, width, y0, y1) {
  const localWall = Object.keys(f.walls).find(k => f.walls[k] === wall);
  const horizontal = alongX(localWall);
  const reversed = horizontal ? f.xx + f.xz < 0 : f.zx + f.zz < 0;
  const a = reversed ? (horizontal ? f.roomL : f.roomW) - start - width : start;
  const b = a + width;
  const x = localWall === 'right' ? f.roomL : 0, z = localWall === 'front' ? f.roomW : 0;
  return { wall, localWall, start: a, end: b, roomStart: start, width, y0, y1, reversed,
    x0: horizontal ? a : x, x1: horizontal ? b : x, z0: horizontal ? z : a, z1: horizontal ? z : b };
}

// 返回门扇从关到开时的端点，平面图和三维投影共用同一铰链。
export function doorPoint(door, angle) {
  const { localWall: wall, width, reversed } = door;
  const dx = (reversed ? -1 : 1) * Math.cos(angle) * width;
  const dz = (wall === 'right' || wall === 'front' ? -1 : 1) * Math.sin(angle) * width;
  return [(reversed ? door.x1 : door.x0) + (alongX(wall) ? dx : dz),
    (reversed ? door.z1 : door.z0) + (alongX(wall) ? dz : dx)];
}

export function placeOpenings(p, g) {
  const f = g.layout;
  const length = wall => alongX(wall) ? p.roomL : p.roomW;
  const obstacles = [
    ['炕体', g.kangX0, g.kangX1, 0, g.kangW, g.kangH],
    ['灶台', g.stoveX0, g.stoveX1, g.stoveZ0, g.stoveZ1, g.stoveH],
    ['烟囱', g.chimX0, g.chimX1, g.chimZ0, g.chimZ1, p.chimH],
  ].map(([name, x0, x1, z0, z1, height]) => {
    const [a, b] = toRoom(f, x0, z0), [c, d] = toRoom(f, x1, z1);
    return { name, height, x0: Math.min(a, c), x1: Math.max(a, c), z0: Math.min(b, d), z1: Math.max(b, d) };
  });
  // 以门铰链为圆心，检查 90° 内开的扇形。窗只检查触墙且高于窗台的部件。
  const blocked = (wall, width, sill, door) => {
    const intervals = [];
    for (const b of obstacles) {
      if (sill >= b.height - EPS) continue;
      const d = { back: b.z0, front: p.roomW - b.z1, left: b.x0, right: p.roomL - b.x1 }[wall];
      const far = d + (alongX(wall) ? b.z1 - b.z0 : b.x1 - b.x0);
      if (far < -g.roomWallT - EPS || (door ? d >= width - EPS : d > EPS)) continue;
      const reach = door && d > 0 ? Math.sqrt(width ** 2 - d ** 2) : width;
      intervals.push({ lo: (alongX(wall) ? b.x0 : b.z0) - reach, hi: alongX(wall) ? b.x1 : b.z1, name: b.name });
    }
    if (door && f.window.wall === wall && f.window.y0 < 2 - EPS) {
      intervals.push({ lo: f.window.roomStart - width, hi: f.window.roomStart + f.window.width, name: '窗户' });
    }
    if (!door && p.windowWall === 'auto' && p.doorWall === wall && sill < 2 - EPS) {
      const end = length(wall) - p.doorOffset;
      intervals.push({ lo: end - p.doorW - width, hi: end, name: '房门' });
    }
    return intervals;
  };
  const place = (door, width, sill, top, choice, offset) => {
    const automatic = choice === 'auto';
    const sides = automatic ? (door ? ['right', 'front', 'left', 'back'] : ['back', 'left', 'right', 'front']) : [choice];
    for (const wall of sides) {
      const max = length(wall) - width;
      const preferred = door ? max - offset : max / 2 + offset;
      const conflicts = blocked(wall, width, sill, door);
      const at = x => conflicts.filter(({lo, hi}) => x > lo + EPS && x < hi - EPS);
      let start = preferred;
      if (automatic && !(wall === 'back' && !door && max < -EPS)) {
        const candidates = [preferred, 0, max, ...conflicts.flatMap(i => [i.lo, i.hi])];
        start = candidates.filter(x => x >= -EPS && x <= max + EPS && !at(x).length)
          .sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred))[0];
        if (start === undefined) continue;
      }
      const label = door ? '房门' : '窗户';
      const outside = (edge, distance) => {
        if (distance > EPS) g.layoutWarnings.push(`${label}超出房间${edge} ${Math.round(distance * 1000) || '不足 1'} mm`);
      };
      outside(alongX(wall) ? '左墙' : '后沿', -start);
      outside(alongX(wall) ? '右墙' : '前沿', start - max);
      if (!automatic) for (const {name} of at(start)) {
        g.layoutWarnings.push(`${WALL_NAMES[wall]}${door ? '房门开启范围' : '窗户'}与${name}重叠`);
      }
      return opening(f, wall, start, width, sill, top);
    }
    return null;
  };
  const sill = Math.min(p.roomH - p.windowH - 0.12, Math.max(g.kangH + 0.22, 0.95));
  f.window = place(false, p.windowW, sill, sill + p.windowH, p.windowWall, p.windowOffset);
  if (!f.window) {
    g.layoutWarnings.push('窗户无法自动避开构件，请调整窗宽或位置');
    f.window = opening(f, 'back', (p.roomL - p.windowW) / 2, p.windowW, sill, sill + p.windowH);
  }
  f.door = place(true, p.doorW, 0, 2, p.doorWall, p.doorOffset);
  // 与旧方案一致，无可用开口时不凭空画一扇门。单独提醒，不并入已布置构件的越界距离。
  if (!f.door) g.warnings.push('房门无法自动避开构件，未布置房门。请调整门宽或位置。');
  if (!g.stoveOut && p.stoveFacing === 'side' && g.stoveX0 <= EPS) {
    g.layoutWarnings.push(`灶口紧贴${f.stoveWallName}，开口受阻`);
  }
  const desc = (name, o) => {
    if (!o) return `${name}未布置`;
    const edge = alongX(o.wall) ? '右' : '前';
    const gap = Number((length(o.wall) - o.roomStart - o.width).toFixed(3));
    return `${name}在${WALL_NAMES[o.wall]}，距${edge}端 ${gap} m`;
  };
  f.summary = `炕靠${f.kangWallName} · 灶在${p.stoveSide === 'right' ? '右' : '左'}端，灶口朝${f.facingName} · ${desc('门', f.door)} · ${desc('窗', f.window)}`;
}
