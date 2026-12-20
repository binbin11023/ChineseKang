import { Matrix4, Raycaster, Vector3 } from 'three';
import { FIELDS } from './params.js';

// 锚点以模型内皮为准。房间尺寸使用固定世界坐标，其余尺寸跟随炕体旋转和镜像。
export function dimensionLines(mode, p, g) {
  const lines = [];
  function add(key, title, a, b) {
    const start = new Vector3(...a), end = new Vector3(...b);
    lines.push({ key, title, start, end, length: start.distanceTo(end) });
  }
  if (mode === 'kang') {
    const { kangX0: x0, kangX1: x1, kangZ0: z0, kangZ1: z1, kangH: y } = g;
    add('kangL', '炕长', [x0, y, z1], [x1, y, z1]);
    add('kangW', '炕宽', [x1, y, z0], [x1, y, z1]);
  } else if (mode === 'room') {
    add('roomL', '房长', [0, 0, p.roomW], [p.roomL, 0, p.roomW]);
    add('roomW', '进深', [p.roomL, 0, 0], [p.roomL, 0, p.roomW]);
    add('roomH', '层高', [0, 0, 0], [0, p.roomH, 0]);
  } else if (mode === 'stove') {
    const { stoveX0: x0, stoveX1: x1, stoveZ0: z0, stoveZ1: z1, stoveH: y } = g;
    add('stoveL', '灶长', [x0, y, z1], [x1, y, z1]);
    add('stoveW', '灶宽', [x0, y, z0], [x0, y, z1]);
    add('chimH', '烟囱高', [g.chimX1, 0, g.chimZ1], [g.chimX1, p.chimH, g.chimZ1]);
  } else if (mode === 'openings') {
    const { window: win, door } = g.layout;
    if (win) {
      add('windowW', '窗宽', [win.x0, win.y1, win.z0], [win.x1, win.y1, win.z1]);
      add('windowH', '窗高', [win.x0, win.y0, win.z0], [win.x0, win.y1, win.z0]);
    }
    if (door) add('doorW', '门宽', [door.x0, 0, door.z0], [door.x1, 0, door.z1]);
  }
  return lines;
}

// 只测量实体图层。动画粒子、热图和标注都不是实际表面。
export function pickSurface(scene, ndc) {
  const ray = new Raycaster();
  ray.setFromCamera(ndc, scene.camera);
  const meshes = [];
  for (const layer of Object.values(scene.groups)) {
    layer.traverseVisible(obj => { if (obj.isMesh) meshes.push(obj); });
  }
  for (const hit of ray.intersectObjects(meshes, false)) {
    const material = hit.object.material;
    const mat = Array.isArray(material) ? material[hit.face.materialIndex] : material;
    if (!mat.visible || mat.opacity === 0 || mat.clippingPlanes?.some(plane => plane.distanceToPoint(hit.point) < -1e-6)) continue;
    const depth = hit.point.clone().project(scene.camera).z;
    if (depth >= -1 && depth <= 1) return hit.point;
  }
  return null;
}

const mm = value => Math.round(value * 1000) + ' mm';
const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));

export function initDimensions(scene, state, apply) {
  const canvas = scene.renderer.domElement;
  const panel = document.querySelector('#dimensions');
  const opener = document.querySelector('#btnMeasure');
  const tags = panel.querySelector('.dim-tags');
  const svg = panel.querySelector('svg');
  const tools = panel.querySelector('.dim-tools');
  // 所有尺寸共用两条 SVG 路径。转动镜头只改坐标，端点按需要增减。
  const stroke = document.createElementNS(svg.namespaceURI, 'path');
  const leaders = document.createElementNS(svg.namespaceURI, 'path');
  leaders.setAttribute('stroke-dasharray', '3 3');
  svg.append(stroke, leaders);
  const dots = [];
  const status = panel.querySelector('[role=status]');
  const clear = panel.querySelector('#dimClear');
  const editor = document.querySelector('#dimensionDialog');
  const field = editor.querySelector('#dimValue');
  let mode = 'kang', points = [], lines = [], down = null, editKey;
  const lastMatrix = new Matrix4(), matrix = new Matrix4();
  let lastW, lastH;

  // 仅在相机、画布或尺寸变化时更新 DOM。用引线错开重叠的标签。
  function draw(force = false) {
    if (panel.hidden) return;
    const { camera, root } = scene;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (mode !== 'room' && mode !== 'distance') matrix.multiply(root.matrixWorld);
    if (!force && lastW === w && lastH === h && lastMatrix.equals(matrix)) return;
    lastMatrix.copy(matrix);
    lastW = w;
    lastH = h;
    function project(v) {
      const { x, y, z } = v.clone().applyMatrix4(matrix);
      return z >= -1 && z <= 1 ? [(1 + x) * w / 2, (1 - y) * h / 2] : null;
    }
    let segments = '', guides = '';
    const endpoints = [], used = [];
    if (mode === 'distance') {
      const coords = points.map(project).filter(Boolean);
      if (coords.length === 2) segments = `M${coords[0]} L${coords[1]}`;
      endpoints.push(...coords);
    } else {
      const minY = tools.offsetHeight + 28;
      const maxY = h - status.parentElement.offsetHeight - 28;
      for (const { start, end, button } of lines) {
        const a = project(start), b = project(end);
        button.hidden = !a || !b;
        if (button.hidden) continue;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const x = clamp(mid[0], 60, w - 60);
        const y = [0, -36, 36, -72, 72, -108, 108].map(offset => clamp(mid[1], minY, maxY) + offset)
          .find(y => y >= minY && y <= maxY && !used.some(([u, v]) => Math.abs(x - u) < 116 && Math.abs(y - v) < 34))
          ?? clamp(mid[1], minY, maxY);
        used.push([x, y]);
        segments += `M${a} L${b}`;
        guides += `M${mid} L${x},${y}`;
        endpoints.push(a, b);
        button.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      }
    }
    stroke.setAttribute('d', segments);
    leaders.setAttribute('d', guides);
    while (dots.length > endpoints.length) dots.pop().remove();
    endpoints.forEach(([x, y], i) => {
      if (!dots[i]) {
        const dot = document.createElementNS(svg.namespaceURI, 'circle');
        dot.setAttribute('r', '3.5');
        svg.append(dot);
        dots.push(dot);
      }
      dots[i].setAttribute('cx', x);
      dots[i].setAttribute('cy', y);
    });
  }

  function edit({ key, length }) {
    const { min, max, step, label } = FIELDS.get(key);
    editKey = key;
    editor.querySelector('#dimTitle').textContent = `修改${label} · ${mm(length)}`;
    const auto = key === 'kangL' && state.p.autoKang;
    editor.querySelector('#dimHelp').textContent = `${min} 至 ${max} m，每次调节 ${step} m。` +
      (auto ? '应用后将关闭炕长自动适配。' : '');
    const value = auto ? min + Math.round((length - min) / step) * step : state.p[key];
    Object.assign(field, { min, max, step, value: Number(value.toFixed(6)) });
    editor.showModal();
    field.select();
  }
  editor.querySelector('#dimCancel').onclick = () => editor.close();
  editor.querySelector('form').onsubmit = event => {
    event.preventDefault();
    if (!field.checkValidity()) return;
    editor.close();
    apply(editKey, field.valueAsNumber);
  };

  function clearPoints() {
    down = null;
    points = [];
    clear.hidden = true;
    if (mode === 'distance' && !panel.hidden) {
      status.textContent = '依次点选两个模型表面，测量空间直线距离';
      draw(true);
    }
  }
  function rebuild() {
    if (panel.hidden) return;
    clearPoints();
    lines = dimensionLines(mode, state.p, state.g);
    tags.replaceChildren();
    for (const item of lines) {
      const button = item.button = document.createElement('button');
      button.textContent = `${item.title} ${mm(item.length)}`;
      button.dataset.dimension = item.key;
      button.title = '点击修改' + FIELDS.get(item.key).label;
      button.onclick = () => edit(item);
      tags.append(button);
    }
    if (mode !== 'distance') {
      status.textContent = '点击尺寸修改' + (mode === 'kang' ? ` · 炕高 ${mm(state.g.kangH)}（各层合计）`
        : mode === 'openings' && !state.g.layout.door ? ' · 当前没有可标注的房门' : ' · 可拖动旋转视角');
    }
    draw(true);
  }
  function choose(next) {
    mode = next;
    for (const button of panel.querySelectorAll('[data-measure]')) {
      button.classList.toggle('on', button.dataset.measure === mode);
      button.setAttribute('aria-pressed', button.dataset.measure === mode);
    }
    canvas.classList.toggle('picking', mode === 'distance');
    rebuild();
  }
  function toggle(on) {
    panel.hidden = !on;
    panel.parentElement.classList.toggle('measuring', on);
    opener.setAttribute('aria-pressed', on);
    opener.classList.toggle('on', on);
    scene.onRendered = on ? draw : null;
    if (on) {
      choose(mode);
      panel.scrollIntoView({ block: 'nearest' });
    } else {
      canvas.classList.remove('picking');
      clearPoints();
    }
  }
  opener.onclick = () => toggle(panel.hidden);
  panel.querySelector('#dimClose').onclick = () => toggle(false);
  for (const button of panel.querySelectorAll('[data-measure]')) button.onclick = () => choose(button.dataset.measure);
  clear.onclick = clearPoints;

  // 拖动旋转和双指缩放不能触发取点。
  canvas.addEventListener('pointerdown', e => {
    down = !canvas.closest('dialog') && !panel.hidden && mode === 'distance' && e.isPrimary && e.button === 0 ? e : null;
  });
  canvas.addEventListener('pointercancel', () => { down = null; });
  canvas.addEventListener('pointermove', e => {
    if (down && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 5) down = null;
  });
  canvas.addEventListener('pointerup', e => {
    if (!down || e.pointerId !== down.pointerId) return;
    down = null;
    const rect = canvas.getBoundingClientRect();
    const point = pickSurface(scene, {
      x: 2 * (e.clientX - rect.left) / rect.width - 1,
      y: 1 - 2 * (e.clientY - rect.top) / rect.height,
    });
    if (!point) {
      status.textContent = '未选中实体，请点击可见的模型表面';
      return;
    }
    if (points.length === 2) points = [];
    points.push(point);
    clear.hidden = false;
    status.textContent = points.length === 1 ? '已选起点，请点选终点'
      : `直线距离 ${mm(points[0].distanceTo(point))} · 高差 ${mm(Math.abs(points[0].y - point.y))}`;
    draw(true);
  });
  return {
    rebuild, clearPoints,
    setAvailable(available) {
      if (opener.disabled === !available && opener.title) return;
      if (!available && !panel.hidden) toggle(false);
      opener.disabled = !available;
      opener.title = available ? '修改模型尺寸或测量任意两点距离' : '请退出搭建或教学并将展开调至 0%';
    },
  };
}
