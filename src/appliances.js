// 灶型示例只是可编辑的绘图起点。双锅共用一个灶膛，两个锅孔等径。
export const STOVE_KINDS = {
  single: { name: '单锅灶', hint: '日常做饭', count: 1, diameter: 52, stoveL: .9, stoveW: .9 },
  double: { name: '双锅灶', hint: '并排两口锅', count: 2, diameter: 45, stoveL: 1.2, stoveW: .85 },
  large: { name: '大锅灶', hint: '一口大锅', count: 1, diameter: 75, stoveL: 1, stoveW: 1.05 },
  heater: { name: '独立取暖炉', hint: '只取暖', count: 0, diameter: 0, stoveL: .65, stoveW: .65 },
};

export function stoveLabel(p) {
  return (p.existingStove ? '已有' : '') + STOVE_KINDS[p.stoveKind ?? 'single'].name;
}

export function potLabel(g) {
  if (!g.pots.length) return '无锅孔';
  const suffix = !g.pot.fits ? '（放不下）' : g.pot.estimated ? '（暂估）' : '';
  return `${g.pots.length > 1 ? '双锅各 ' : '锅径 '}${g.pot.diameter} 厘米${suffix}`;
}

export function stovePreset(p, stoveKind) {
  if (p.existingStove) return { stoveKind };
  const { stoveL, stoveW } = STOVE_KINDS[stoveKind];
  return { stoveKind, stoveL, stoveW, potSize: 'auto', ...(stoveKind === 'heater' ? { stoveHeight: .65 } : {}) };
}

export function measuredStove(g) {
  return {
    existingStove: true, autoKang: true,
    stoveHeight: Math.max(.30, +g.stoveH.toFixed(2)),
    stoveOffset: g.stoveOut ? 0 : +Math.max(0, g.stoveX0).toFixed(2),
    stoveBack: +g.stoveZ0.toFixed(2),
  };
}

// 两个方案只共享房间、门窗等条件，切回去时用原来的灶位、炕尺寸和锅具。
export const setupKeys = [
  'existingStove', 'stoveKind', 'stoveL', 'stoveW', 'stoveHeight', 'stoveOffset', 'stoveBack', 'potSize',
  'stovePos', 'stoveFacing', 'stoveSide', 'kangWall', 'autoKang', 'kangL', 'kangW',
];

export const stoveSetup = p => Object.fromEntries(setupKeys.map(k => [k, p[k]]));

// 仅记录用户实际填过的字段。试排默认数值和旧存档都不能代替一次填写。
export function stoveSizeKeys(p) {
  const keys = ['stoveL', 'stoveW'];
  if (p.existingStove || p.stoveKind === 'heater') keys.push('stoveHeight');
  if (p.existingStove && p.stovePos === 'in') keys.push('stoveOffset');
  if (p.existingStove) keys.push('stoveBack');
  return keys;
}

// 同一份本地草稿只有一台已有灶。换灶型或换墙后，不能沿用另一种量法的填写标记。
export function stoveReadings(p, saved, filled = []) {
  const result = {};
  if (!p?.existingStove) return result;
  for (const key of stoveSizeKeys(p)) {
    const distance = key === 'stoveOffset' || key === 'stoveBack';
    const basis = [p.stoveKind, p[key]];
    if (distance) basis.push(p.kangWall, p.stoveSide, p.stovePos);
    const signature = basis.join('/');
    if (filled.includes(key) || saved?.[key] === signature) result[key] = signature;
  }
  return result;
}

export function otherSetup(p, g, saved) {
  if (saved && saved.existingStove !== p.existingStove) return stoveSetup(saved);
  return p.existingStove
    ? { existingStove: false, ...stovePreset({ existingStove: false }, p.stoveKind) }
    : { ...measuredStove(g), potSize: 'auto' };
}

// 在灶膛内按等宽分区放锅。每个分区四周保留 3 厘米的绘图余量。
export function cooktop(p, g, add) {
  const kind = STOVE_KINDS[p.stoveKind ?? 'single'];
  const { count } = kind;
  const pitch = (g.fbX1 - g.fbX0) / (count || 1);
  const capacity = span => Math.max(0, Math.floor((span - .06 + 1e-9) * 100));
  const alongCm = capacity(pitch), depthCm = capacity(g.fbZ1 - g.fbZ0);
  const maxCm = Math.min(alongCm, depthCm);
  const autoCm = Math.min(kind.diameter, maxCm);
  const automatic = !p.potSize || p.potSize === 'auto';
  const diameter = !count ? 0 : automatic ? autoCm : Number(p.potSize);
  const r = Math.min(diameter, maxCm) / 200;
  const x = (g.fbX0 + g.fbX1) / 2, z = (g.fbZ0 + g.fbZ1) / 2;
  g.pot = { x, z, r, depth: Math.min(r * .9, g.stoveH - g.grateY - .02),
    diameter, alongCm, depthCm, maxCm, autoCm, fits: diameter <= maxCm, estimated: !!count && p.existingStove && automatic };
  g.pots = Array.from({ length: count }, (_, i) => ({ ...g.pot, x: g.fbX0 + pitch * (i + .5) }));
  if (!g.pot.fits) g.stoveWarnings.push(`直径 ${diameter} 厘米的锅放不下，当前灶台${count > 1 ? '每口锅' : ''}最多容纳 ${maxCm} 厘米。`);
  const top = (id, x0, x1, z0, z1) => add('stoveTop' + id, 'stove', count ? 'mortar' : 'iron', x0, x1, g.stoveH - .06, g.stoveH, z0, z1);
  if (!count) return top('A', g.stoveX0, g.stoveX1, g.stoveZ0, g.stoveZ1);
  top('A', g.stoveX0, g.stoveX1, g.stoveZ0, z - r);
  top('B', g.stoveX0, g.stoveX1, z + r, g.stoveZ1);
  top('C', g.stoveX0, g.pots[0].x - r, z - r, z + r);
  if (count === 2) top('Mid', g.pots[0].x + r, g.pots[1].x - r, z - r, z + r);
  top('D', g.pots.at(-1).x + r, g.stoveX1, z - r, z + r);
}
