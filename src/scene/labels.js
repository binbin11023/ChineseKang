import * as THREE from 'three';

const svg = name => document.createElementNS('http://www.w3.org/2000/svg', name);

// 重建模型时只更新文案和锚点，转动相机时只改坐标。引线随首次显示创建。
export function buildLabels(labels, container, p, g) {
  let index = 0;
  function add(group, text, x, y, z, tone = '') {
    let label = labels[index++];
    if (!label) {
      const el = document.createElement('div');
      container.appendChild(el);
      label = { el, pos: new THREE.Vector3() };
      labels.push(label);
    }
    label.pos.set(x, y, z);
    label.group = group;
    label.tone = tone;
    label.el.className = tone ? 'lbl ' + tone : 'lbl';
    if (label.el.textContent !== text) label.el.textContent = text;
  }
  const kx = (g.kangX0 + g.kangX1) / 2;
  const finName = { tile: '地砖', vinyl: '地板革', cement: '水泥压光', mat: '竹炕席' }[p.finish];
  add('finish', `炕面装饰（${finName}）`, kx, g.kangH, g.kangW * 0.5, 'hot');
  add('plaster', `找平抹面 ${(p.plasterT * 1000).toFixed(0)}mm`, kx, g.slabTop + p.plasterT / 2, g.kangW * 0.78);
  add('slab', `炕面板 ${(p.slabT * 1000).toFixed(0)}mm`, kx, g.slabBottom + p.slabT / 2, g.kangW * 0.25);
  add('partition', `隔墙 ×${g.nCh - 1} · 道宽 ${(g.chW * 1000).toFixed(0)}mm`, kx, g.yFloor + p.flueH / 2, g.kangW * 0.5);
  add('kangWall', `炕墙 ${(p.wallT * 1000).toFixed(0)}mm`, kx, g.slabBottom / 2, g.kangW + 0.02);
  add('ins', `保温 ${(p.insT * 1000).toFixed(0)}mm · 坡差 ${(g.riseTotal * 1000).toFixed(0)}mm`, kx, g.yFloor / 2, g.kangW * 0.62);
  if (p.type === 'luodi') add('damp', '防潮层 30mm', kx, 0.015, g.kangW * 0.9);
  else add('base', '架空底板 100mm', kx, g.airGap + 0.05, g.kangW * 0.9);
  add('stove', `${g.stoveOut ? '室外' : '室内'}灶台 ${(g.stoveH * 1000).toFixed(0)}mm`, (g.stoveX0 + g.stoveX1) / 2, g.stoveH, (g.stoveZ0 + g.stoveZ1) / 2, 'hot');
  if (g.stoveOut) add('stove', `过墙烟道 ${(g.throatLen * 1000).toFixed(0)}mm`, (g.throatX0 + g.throatX1) / 2, g.inTop + 0.12, g.inZ, 'fire');
  add(g.chimLeft ? 'chimL' : 'chimR', `烟囱内径 ${(p.chimIn * 1000).toFixed(0)}mm · 高 ${p.chimH}m`, (g.chimX0 + g.chimX1) / 2, Math.min(p.chimH, p.roomH) * 0.72, g.chimZ1);
  add('port', `进火口 ${(p.inW * 1000).toFixed(0)}×${(p.inH * 1000).toFixed(0)}`, g.kangX0, (g.inBot + g.inTop) / 2, g.inZ, 'fire');
  add('port', `出烟口 ${(p.outW * 1000).toFixed(0)}×${(p.outH * 1000).toFixed(0)}`, g.chimLeft ? g.kangX0 : g.kangX1, (g.outBot + g.outTop) / 2, g.outZ, 'fire');
  add('cleanout', '清扫口', g.cleanX, g.yFloor + 0.09, g.kangZ1 + 0.03, 'cool');
  add(g.chimLeft ? 'chimL' : 'chimR', '烟囱口防雨帽 + 防鸟网', ...g.chimOutlet, 'cool');
  while (labels.length > index) {
    const label = labels.pop();
    label.el.remove();
    label.leader?.remove();
  }
}

export function projectLabels({ el, groups, labels, camera, clipPlanes, labelLines, state }, preview = false, inset) {
  const w = el.clientWidth, h = el.clientHeight;
  const legend = el.parentElement.querySelector('.heat-legend');
  const top = preview ? 6 : legend.offsetTop + legend.offsetHeight + 6;
  const v = new THREE.Vector3(), items = [];

  // 所有尺寸读取先于样式写入，避免逐个标注强制布局。
  for (const label of labels) {
    const group = groups[label.group];
    label.show = false;
    if (label.el.style.display === 'none' || !group?.visible) continue;
    v.copy(label.pos).applyMatrix4(group.matrixWorld);
    if (clipPlanes.some(plane => plane.distanceToPoint(v) < 0)) continue;
    v.project(camera);
    if (Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) > 1) continue;
    label.show = true;
    label.x = (v.x + 1) * w / 2;
    label.y = (1 - v.y) * h / 2;
    label.w = label.el.offsetWidth;
    label.h = label.el.offsetHeight;
    items.push(label);
  }
  // 简易视图只有三个部件，标签靠近模型，右边留出缩放按钮的位置。
  const margin = preview ? Math.max(w >= 600 ? 68 : 8, (w - h * 1.24) / 2) : 6;
  placeLabels(items, w, top, h - 6, inset ?? margin);
  const color = state.night ? '#e6edf5' : '#485766';
  labelLines.setAttribute('stroke', color);
  labelLines.setAttribute('fill', color);
  for (const label of labels) {
    const { el, x, y, left, top, show } = label;
    el.style.visibility = show ? '' : 'hidden';
    if (!show) {
      if (label.leader) label.leader.style.display = 'none';
      continue;
    }
    if (!label.leader) {
      label.leader = svg('g');
      label.path = svg('path');
      label.dot = svg('circle');
      label.dot.setAttribute('r', '2');
      label.leader.append(label.path, label.dot);
      labelLines.append(label.leader);
    }
    label.leader.style.display = '';
    el.style.transform = `translate(${left}px,${top}px)`;
    const end = left < w / 2 ? left + label.w : left;
    label.path.setAttribute('d', `M${x} ${y} L${end} ${top + label.h / 2}`);
    label.dot.setAttribute('cx', x);
    label.dot.setAttribute('cy', y);
  }
}

// 按锚点左右分列，以实际高度均分换行后的标注。每列按纵坐标排序，保持引线顺序。
export function placeLabels(items, width, top, bottom, margin = 6) {
  items.sort((a, b) => a.x - b.x);
  const height = list => list.reduce((sum, item) => sum + item.h, 0);
  const half = height(items) / 2;
  let split = 0, used = 0;
  for (const item of items) {
    const center = used + item.h / 2;
    if (center > half || (center === half && item.x > width / 2)) break;
    split++;
    used += item.h;
  }
  for (const [side, column] of [items.slice(0, split), items.slice(split)].entries()) {
    column.sort((a, b) => a.y - b.y);
    const gap = THREE.MathUtils.clamp(Math.floor((bottom - top - height(column)) / Math.max(1, column.length - 1)), 0, 7);
    // 先紧密排好，再按锚点计算每项希望下移的距离。相邻位移必须递增，否则合并取均值。
    const stacks = [];
    let cursor = top;
    for (const item of column) {
      item.left = side ? width - item.w - margin : margin;
      item.top = cursor;
      let offset = item.y - item.h / 2 - cursor, count = 1;
      while (stacks.length && stacks[stacks.length - 1].offset > offset) {
        const prev = stacks.pop();
        offset = (prev.offset * prev.count + offset * count) / (prev.count + count);
        count += prev.count;
      }
      stacks.push({ offset, count });
      cursor += item.h + gap;
    }
    let i = 0;
    for (const { offset, count } of stacks) {
      const dy = Math.round(THREE.MathUtils.clamp(offset, 0, bottom - cursor + gap));
      for (let j = 0; j < count; j++) column[i++].top += dy;
    }
  }
}
