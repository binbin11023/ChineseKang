// 程序化贴图：全部用 Canvas 生成，不依赖任何外部图片，离线可用
import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function rnd(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s % 100000) / 100000; };
}

function tex(c, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function noiseFill(ctx, w, h, base, amp, r, count = 4000) {
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h;
    const d = (r() - 0.5) * amp;
    ctx.fillStyle = `rgba(${d > 0 ? 255 : 0},${d > 0 ? 255 : 0},${d > 0 ? 255 : 0},${Math.abs(d) / 255})`;
    ctx.fillRect(x, y, 1 + r() * 2, 1 + r() * 2);
  }
}

// 页岩红砖：贴图代表 1.0m × 1.008m（4 块砖宽 × 16 皮砖高）
export function brickTexture() {
  const W = 512, H = 512;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(7);
  ctx.fillStyle = '#b9b2a6';
  ctx.fillRect(0, 0, W, H);
  const cols = 4, rows = 16;
  const bw = W / cols, bh = H / rows;
  const mortar = 3;
  for (let j = 0; j < rows; j++) {
    const off = (j % 2) * (bw / 2);
    for (let i = -1; i < cols + 1; i++) {
      const hue = 8 + r() * 14;
      const sat = 38 + r() * 18;
      const lig = 40 + r() * 14;
      ctx.fillStyle = `hsl(${hue},${sat}%,${lig}%)`;
      ctx.fillRect(i * bw + off + mortar / 2, j * bh + mortar / 2, bw - mortar, bh - mortar);
      // 砖面斑驳
      for (let k = 0; k < 26; k++) {
        ctx.fillStyle = `rgba(${r() > 0.5 ? 0 : 255},${r() > 0.5 ? 0 : 255},${r() > 0.5 ? 0 : 255},${0.03 + r() * 0.06})`;
        ctx.fillRect(i * bw + off + mortar / 2 + r() * (bw - mortar - 6), j * bh + mortar / 2 + r() * (bh - mortar - 4), 2 + r() * 6, 1 + r() * 3);
      }
    }
  }
  noiseFill(ctx, W, H, 0, 30, r, 5000);
  return tex(c);
}

export function concreteTexture(base = '#a8a8a4') {
  const W = 256, H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(21);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  noiseFill(ctx, W, H, 0, 46, r, 9000);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`;
    ctx.beginPath();
    ctx.arc(r() * W, r() * H, 2 + r() * 14, 0, 7);
    ctx.fill();
  }
  return tex(c);
}

export function slagTexture() {
  const W = 256, H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(33);
  ctx.fillStyle = '#6d6257';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) {
    const g = 60 + r() * 90;
    ctx.fillStyle = `rgb(${g + 12},${g + 4},${g - 6})`;
    ctx.fillRect(r() * W, r() * H, 2 + r() * 5, 2 + r() * 4);
  }
  return tex(c);
}

export function mortarTexture() {
  const W = 256, H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(45);
  ctx.fillStyle = '#9d9b95';
  ctx.fillRect(0, 0, W, H);
  noiseFill(ctx, W, H, 0, 34, r, 7000);
  return tex(c);
}

export function woodTexture() {
  const W = 256, H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(57);
  ctx.fillStyle = '#a9764a';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(${60 + r() * 40},${30 + r() * 20},${10 + r() * 15},${0.15 + r() * 0.25})`;
    ctx.lineWidth = 1 + r() * 3;
    ctx.beginPath();
    const y = r() * H;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 16, W * 0.7, y + (r() - 0.5) * 16, W, y + (r() - 0.5) * 8);
    ctx.stroke();
  }
  return tex(c);
}

export function tileTexture() {
  const W = 512, H = 512;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(69);
  ctx.fillStyle = '#8f8b84';
  ctx.fillRect(0, 0, W, H);
  const n = 2; // 贴图 = 1.2m × 1.2m，即 2×2 块 600 砖
  const s = W / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    ctx.fillStyle = `hsl(38,${14 + r() * 6}%,${82 + r() * 6}%)`;
    ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    const grd = ctx.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
    grd.addColorStop(0, 'rgba(255,255,255,0.18)');
    grd.addColorStop(1, 'rgba(0,0,0,0.06)');
    ctx.fillStyle = grd;
    ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  noiseFill(ctx, W, H, 0, 14, r, 3000);
  return tex(c);
}

export function vinylTexture() {
  const W = 256, H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(81);
  ctx.fillStyle = '#8a6f4f';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(${40 + r() * 40},${25 + r() * 20},${10 + r() * 10},${0.1 + r() * 0.2})`;
    ctx.fillRect(0, r() * H, W, 1 + r() * 3);
  }
  return tex(c);
}

export function matTexture() {
  const W = 256, H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(93);
  ctx.fillStyle = '#c9a55e';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 64; i++) {
    ctx.fillStyle = `rgba(${90 + r() * 40},${65 + r() * 30},${20 + r() * 20},${0.25 + r() * 0.2})`;
    ctx.fillRect(0, i * 4, W, 2);
  }
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = 'rgba(70,45,15,0.35)';
    ctx.fillRect(i * 11, 0, 2, H);
  }
  return tex(c);
}

export function floorTexture() {
  const W = 512, H = 512;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(105);
  ctx.fillStyle = '#7d7a74';
  ctx.fillRect(0, 0, W, H);
  const n = 4;
  const s = W / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    ctx.fillStyle = `hsl(30,${5 + r() * 5}%,${52 + r() * 8}%)`;
    ctx.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3);
  }
  noiseFill(ctx, W, H, 0, 26, r, 8000);
  return tex(c);
}

export function wallTexture() {
  const W = 256, H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(117);
  ctx.fillStyle = '#e9e4d8';
  ctx.fillRect(0, 0, W, H);
  noiseFill(ctx, W, H, 0, 12, r, 4000);
  return tex(c);
}

export function fabricTexture(base, quilt = false) {
  const W = 256, H = 256;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const r = rnd(129);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < W; i += 4) {
    ctx.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`;
    ctx.fillRect(0, i, W, 1);
    ctx.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`;
    ctx.fillRect(i, 0, 1, H);
  }
  if (quilt) {
    // 菱形绗缝和两道织边。贴图按整床被面展开，不随炕体大小重复。
    ctx.strokeStyle = 'rgba(100,27,12,.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = -W; i <= W; i += 64) {
      ctx.moveTo(i, 0); ctx.lineTo(W + i, H);
      ctx.moveTo(i, H); ctx.lineTo(W + i, 0);
    }
    ctx.stroke();
    ctx.strokeStyle = '#e79865';
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.strokeRect(19, 19, W - 38, H - 38);
  }
  return tex(c);
}

// 渐变背景和地坪下的柔影只生成一次，也随三维截图导出。
export function backdrop(top, bottom) {
  const c = canvas(2, 256);
  const ctx = c.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, c.height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, c.width, c.height);
  return tex(c, false);
}

export function floorShadow() {
  const c = canvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.shadowBlur = 17;
  ctx.shadowColor = '#283341';
  ctx.fillStyle = '#283341';
  ctx.fillRect(32, 32, 192, 192);
  return tex(c, false);
}

// 柔光圆点：火焰 / 烟粒子
export function glowTexture(inner = 'rgba(255,220,120,1)', outer = 'rgba(255,120,20,0)') {
  const S = 128;
  const c = canvas(S, S);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, inner.replace(/[\d.]+\)$/, '0.55)'));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function smokeTexture() {
  const S = 128;
  const c = canvas(S, S);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(210,210,215,0.85)');
  g.addColorStop(0.6, 'rgba(190,190,195,0.35)');
  g.addColorStop(1, 'rgba(180,180,185,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// 所有方案共用绝对温标，超出色带的温度显示端点颜色。
export const HEAT_RANGE = [0, 60];
export function heatScalePosition(temperature) {
  return THREE.MathUtils.clamp((temperature - HEAT_RANGE[0]) / (HEAT_RANGE[1] - HEAT_RANGE[0]), 0, 1);
}

const HEAT_STOPS = [
  [0, [40, 70, 160]],
  [0.25, [50, 160, 210]],
  [0.5, [80, 200, 120]],
  [0.75, [245, 200, 70]],
  [1, [225, 55, 40]],
];

export function heatRamp(t) {
  for (let i = 0; i < HEAT_STOPS.length - 1; i++) {
    const [a, ca] = HEAT_STOPS[i], [b, cb] = HEAT_STOPS[i + 1];
    if (t <= b) {
      const k = (t - a) / (b - a);
      return [ca[0] + (cb[0] - ca[0]) * k, ca[1] + (cb[1] - ca[1]) * k, ca[2] + (cb[2] - ca[2]) * k];
    }
  }
  return HEAT_STOPS[HEAT_STOPS.length - 1][1];
}

export function heatLegendCanvas() {
  const c = canvas(220, 14);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 220, 0);
  for (const [position, rgb] of HEAT_STOPS) g.addColorStop(position, `rgb(${rgb.join(',')})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 220, 14);
  return c.toDataURL();
}
