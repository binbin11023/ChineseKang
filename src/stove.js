import { derive } from './geom.js';
import { FIELDS } from './params.js';
import { WALL_NAMES } from './layout.js';
import { STOVE_KINDS } from './appliances.js';

// 尺寸示例只改灶长和进深，保留用户选择的锅、灶口与室内外位置。
export const stoveExamples = [
  { name: '紧凑', stoveL: .7, stoveW: .75 },
  { name: '标准', stoveL: .9, stoveW: .9 },
  { name: '宽台', stoveL: 1.1, stoveW: 1 },
];

export const cm = m => Number((m * 100).toFixed(2));

export function stoveDimensions(p, g) {
  return `${cm(p.stoveL)} × ${cm(p.stoveW)} × ${cm(g.stoveH)} 厘米`;
}

// 算式和占墙条都读取模型扣除的长度，避免在同一端重复扣掉烟囱。
export function kangLengthNote(p, g) {
  const { length, offset, stove, chimney } = g.wallSpan;
  const available = length - offset - stove - chimney;
  const parts = [`墙长 ${cm(length)}`];
  if (offset) parts.push(`空隙 ${cm(offset)}`);
  if (stove) parts.push(`灶长 ${cm(stove)}`);
  if (chimney) parts.push(`烟囱 ${cm(chimney)}`);
  const amount = cm(available);
  if (amount < 0) return `还没摆炕就超出墙长 ${-amount} 厘米。`;
  const result = parts.length > 1 ? parts.join(' − ') + ` = ${amount} 厘米` : `墙外灶不占室内墙长，可用 ${amount} 厘米`;
  if (!p.autoKang) return result;
  if (amount < cm(g.kangL)) return `剩 ${amount} 厘米，放不下模型中最短的 ${cm(g.kangL)} 厘米炕`;
  if (amount > cm(g.kangL)) return `可用 ${amount} 厘米，模型最长可设 ${cm(g.kangL)} 厘米`;
  return result;
}

// 根据真实布置检查，避免旋转后仍使用房间原来的长度或把墙外灶算入室内。
export function stoveFit(p, g) {
  const span = g.wallSpan;
  const overflow = span.remaining < -1e-9;
  const blocked = !g.stoveOut && p.stoveFacing === 'side' && g.stoveX0 <= 1e-9;
  const incompatible = g.inlet.blocked || g.stoveWarnings.length > 0;
  const conflicts = [];
  if (overflow) conflicts.push(`${g.layout.kangWallName}长度不够，还差 ${cm(-span.remaining)} 厘米。`);
  if (blocked) conflicts.push(`灶口贴着${g.layout.stoveWallName}，没有添柴的位置。`);
  if (g.inlet.blocked) conflicts.push('灶膛通往炕下的进火口被挡住了。');
  conflicts.push(...g.stoveWarnings);
  const end = g.layout.walls.right;
  const endName = ({ back: '后沿', front: '前沿' })[end] ?? WALL_NAMES[end];
  for (const msg of g.layoutWarnings) {
    if (overflow && /^(炕体|烟囱外壁)超出房间/.test(msg) && msg.includes(endName)) continue;
    if (blocked && msg.startsWith('灶口紧贴')) continue;
    conflicts.push(msg);
  }
  if (!g.layout.door) conflicts.push('房门没有合适的位置，请检查门宽和位置。');
  if (g.smokePauseReason && !conflicts.length) conflicts.push(g.smokePauseReason);
  return { overflow, blocked, incompatible, conflicts };
}

// 只返回可直接在表单中表示的值。每种修正都用完整模型试排，避免修好一个问题又挡住门窗。
export function stoveAlternatives(p, g) {
  const { overflow, blocked, incompatible, conflicts } = stoveFit(p, g);
  const options = [];
  if (!conflicts.length) return options;
  function offer(patch, text) {
    const candidate = { ...p, ...patch };
    const test = derive(candidate);
    if (stoveFit(candidate, test).conflicts.length || test.smokePauseReason) return false;
    if (test.warnings.some(w => !w.startsWith('室外灶模型中') && !g.warnings.includes(w))) return false;
    const room = test.living?.notes.some(n => !g.living.notes.includes(n)) ? '，需复核通道' : '';
    const resized = test.pots.length && test.pot.diameter !== g.pot.diameter && !patch.potSize;
    const pot = resized ? `，${test.pots.length > 1 ? '每口' : ''}锅径变为 ${test.pot.diameter} 厘米` : '';
    options.push({ patch, label: text(test) + pot + room });
    return true;
  }
  if (p.existingStove) {
    // 测量值、朝向和位置都来自现场，试配只允许修改炕。
    if (!p.autoKang && overflow) offer({ autoKang: true }, t => `灶不动，炕长调到 ${cm(t.kangL)} 厘米`);
    if (!options.length && !blocked && g.pot.fits && (g.inlet.blocked || g.stoveWarnings.length) &&
        (!g.chimLeft || p.stoveBack >= g.chimOuter - 1e-9)) {
      // 优先试离原炕宽最近的可用尺寸，不修改灶位、烟囱或门窗设定。
      const { min, max, nudge } = FIELDS.get('kangW');
      const widths = Array.from({ length: Math.round((max - min) / nudge) + 1 }, (_, i) => +(min + i * nudge).toFixed(2));
      for (const kangW of widths.sort((a, b) => Math.abs(a - p.kangW) - Math.abs(b - p.kangW))) {
        if (kangW === p.kangW || kangW > g.layout.roomW - .6 + 1e-9) continue;
        if (offer({ kangW, ...(overflow ? { autoKang: true } : {}) }, t =>
          `灶不动，炕宽改为 ${cm(kangW)} 厘米${overflow ? '，炕长调到 ' + cm(t.kangL) + ' 厘米' : ''}`)) break;
      }
    }
    return options;
  }
  // 调整时只改必要的参数，绝不替换房间、炉型、燃料或用户选择的墙。
  const face = blocked ? { stoveFacing: 'front' } : {};
  const turn = blocked ? `，灶口转向${WALL_NAMES[g.layout.walls.front]}` : '';
  if (blocked && !overflow && !incompatible) offer(face, t => `灶口转向${t.layout.facingName}`);
  let keepPot;
  if (!g.pot.fits) {
    if (overflow && !p.autoKang && !g.stoveOut) {
      // 墙长和手选的锅同时不合适时，也列出保留炕长的代价，让用户自己取舍。
      const stoveL = +Math.min(p.stoveL, g.wallSpan.length - g.wallSpan.chimney - p.kangL).toFixed(2);
      if (stoveL >= FIELDS.get('stoveL').min) {
        const patch = { ...face, stoveL, potSize: 'auto' };
        if (derive({ ...p, ...patch }).pot.diameter >= 30) {
          offer(patch, t => `保留炕长，灶长改为 ${cm(stoveL)} 厘米，${t.pots.length > 1 ? '每口' : ''}锅径改为 ${t.pot.diameter} 厘米${turn}`);
        }
      }
    }
    offer({ ...face, potSize: 'auto' }, t => `自动配 ${t.pot.diameter} 厘米锅${turn}`);
    // 从小到大找能保留所选锅的最接近尺寸，沿用几何模型的灶膛与锅孔边界。
    const length = FIELDS.get('stoveL'), width = FIELDS.get('stoveW');
    const grow = (v, available, count = 1) => {
      const steps = Math.max(0, Math.ceil((g.pot.diameter - available) * count / 5));
      return +(v + steps * .05).toFixed(2);
    };
    const stoveL = grow(p.stoveL, g.pot.alongCm, STOVE_KINDS[p.stoveKind ?? 'single'].count);
    const stoveW = grow(p.stoveW, g.pot.depthCm);
    if (stoveL <= length.max && stoveW <= width.max) {
      keepPot = { stoveW };
      const size = `保留锅径，灶改为 ${cm(stoveL)} × ${cm(stoveW)} 厘米`;
      if (!offer({ ...face, stoveL, stoveW }, () => size + turn) && !p.autoKang) {
        offer({ ...face, stoveL, stoveW, autoKang: true }, t => `${size}，炕长自动调到 ${cm(t.kangL)} 厘米${turn}`);
      }
    }
  }
  if (overflow) {
    const { min } = FIELDS.get('stoveL'), step = .05;
    const room = g.wallSpan.length - g.wallSpan.chimney;
    // 先尝试保持当前炕长，实在放不下再试灶、炕同时缩短。
    function shorten(kangL, autoKang) {
      if (g.stoveOut) return;
      const limit = Math.min(p.stoveL, room - kangL);
      for (let i = Math.floor((limit - min + 1e-9) / step); i >= 0; --i) {
        const stoveL = +(min + i * step).toFixed(2);
        const size = keepPot ? `灶改为 ${cm(stoveL)} × ${cm(keepPot.stoveW)} 厘米` : `灶长改为 ${cm(stoveL)} 厘米`;
        const desc = t => (autoKang ? '' : '保留炕长，') + size + (autoKang && !p.autoKang ? `，炕长自动调到 ${cm(t.kangL)} 厘米` : '') + turn;
        if (offer({ ...face, ...keepPot, stoveL, autoKang }, desc)) break;
      }
    }
    shorten(g.kangL, p.autoKang);
    if (!p.autoKang) offer({ ...face, autoKang: true }, t => `保留灶台，炕长调到 ${cm(t.kangL)} 厘米${turn}`);
    if (!options.length && !p.autoKang) shorten(FIELDS.get('kangL').min, true);
  }
  if ((g.inlet.blocked || (g.pot.fits && g.stoveWarnings.length)) && !overflow) {
    const { min } = FIELDS.get('stoveW'), step = .05;
    for (let n = Math.round((p.stoveW - min) / step) - 1; n >= 0; n--) {
      const stoveW = +(min + n * step).toFixed(2);
      if (offer({ ...face, stoveW }, () => `灶进深改为 ${cm(stoveW)} 厘米${turn}`)) break;
    }
  }
  if (!options.length && conflicts.some(w => /房门|窗户/.test(w))) {
    offer({ ...face, stoveSide: p.stoveSide === 'left' ? 'right' : 'left' }, t => `灶移到${t.layout.stoveWallName}一侧${turn}`);
  }
  return options;
}
