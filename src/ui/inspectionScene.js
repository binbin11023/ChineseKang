import { Vector3 } from 'three';
import { projectLabels } from '../scene/labels.js';
import { $ } from './dom.js';

// 预览和核对视图都从同一个局部坐标系投影，标记始终跟随相机。
function markers(container, entries, onPick) {
  const svg = $('svg', container);
  svg.replaceChildren();
  container.replaceChildren(svg);
  const labels = entries.map(({pos, name, badge, item}) => {
    const el = document.createElement(onPick ? 'button' : 'span');
    el.style.visibility = 'hidden';
    el.className = 'model-pin';
    el.innerHTML = `<b>${badge}</b>${name}`;
    if (onPick) {
      el.setAttribute('aria-label', `看图核对${item.title}`);
      el.setAttribute('aria-haspopup', 'dialog');
      el.onclick = () => onPick(item.key);
    }
    container.append(el);
    return { pos: new Vector3(...pos), el, group: 'anchor' };
  });
  const ruler = document.createElementNS('http://www.w3.org/2000/svg','path');
  ruler.setAttribute('class', 'pin-ruler');
  svg.append(ruler);
  return (scene, measure = false) => {
    projectLabels({ el: scene.el, camera: scene.camera, labels, labelLines: svg, groups: { anchor: scene.root },
      state: scene.state, clipPlanes: [] }, true, onPick && scene.el.clientWidth >= 600 ? undefined : 10);
    const [a,b] = labels;
    ruler.setAttribute('d', measure && a?.show && b?.show ? `M${a.x} ${a.y}L${b.x} ${b.y}` : '');
  };
}

// 方案页按位置去重，详细清单始终保留全部检查项。
export function overviewPins(container, items, open) {
  const pins = [];
  for (const item of items) {
    const mark = item.marks[0];
    if (pins.some(p => p.name === item.pin || Math.hypot(...mark.pos.map((v,i) => v - p.pos[i])) < .13)) continue;
    pins.push({ ...mark, name: item.pin, badge: item.number, item });
    if (pins.length === 4) break;
  }
  return markers(container, pins, open);
}

// 核对时临时借用原场景，关闭后恢复相机、剖切、展开、隐藏层和测距回调。
export function inspectionScene(scene, toolbar, lesson) {
  const viewport = $('#inspectViewport'), pins = $('#inspectPins');
  if (!scene) return null;
  let saved, item, project, wide;
  const { el, controls, camera } = scene;
  function aim() {
    if (!saved) return;
    scene.resize();
    const { g } = scene;
    const view = item.view;
    const inside = !wide && ['inside','section'].includes(view);
    scene.hiddenLayers = new Set(inside ? ['finish','slab','plaster','kangyan','furniture'] : []);
    scene.setState({ xray: inside, fire: false, heat: false, labels: false, explode: 0, night: false, ceiling: false });
    scene.animTarget = null;
    scene._alignView = false;
    // 清除上一次拖动剩下的阻尼，防止切换项目后镜头继续偏移。
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = saved.damping;
    if (wide) return scene.setView('iso', true);
    const axes = { detail:[.55,.72,1], top:[.07,1,.34], inside:[.22,1,.51], section:[.95,.6,1],
      roof:[.8,.55,1], tall:[.84,.48,1], room:[.55,1.1,1] };
    const direction = new Vector3(...axes[view]);
    // 沿烟道看向灶端，避免前墙挡住量尺的下端。
    if (item.topic === 'channelHeight') direction.set(1,.8,-.12);
    if (item.topic === 'face' && scene.p.stoveFacing === 'side') direction.set(-1,.6,.52);
    // 从房间内侧看窗，这样“娃娃屋”自动隐藏的近墙不会带走窗口。
    if (['air','room'].includes(item.topic)) {
      const side = g.layout.window.localWall;
      direction.set(...({ front:[.4,1,-1], back:[.4,1,1], left:[1,1,.4], right:[-1,1,.4] })[side]);
    }
    direction.transformDirection(scene.root.matrixWorld);
    const points = item.marks.map(m => new Vector3(...m.pos).applyMatrix4(scene.root.matrixWorld));
    const target = points.reduce((a,b) => a.add(b), new Vector3()).divideScalar(points.length);
    const extent = { detail:1.85, top:2.15, inside:1.95, section:1.35, roof:2.65, tall:1.6, room:3.9 }[view];
    if (view === 'roof') target.y -= .65;
    const side = new Vector3().crossVectors(camera.up, direction).normalize();
    const up = new Vector3().crossVectors(direction, side);
    const tan = Math.tan(camera.fov * Math.PI / 360);
    let distance = extent / (2 * tan * Math.min(1,camera.aspect));
    for (const point of points) {
      const diff = point.clone().sub(target);
      distance = Math.max(distance, diff.dot(direction) + Math.max(
        (Math.abs(diff.dot(side)) + .28) / (tan * camera.aspect * .76),
        (Math.abs(diff.dot(up)) + .24) / (tan * .82)));
    }
    controls.target.copy(target);
    camera.position.copy(target).addScaledVector(direction,distance);
    controls.update();
  }
  const observer = new ResizeObserver(aim);
  function mount() {
    lesson.pauseBuild();
    toolbar.cancelExplosion();
    const placeholder = document.createComment('三维画布原位');
    el.before(placeholder);
    saved = { placeholder, camera: camera.position.clone(), target: controls.target.clone(), damping: controls.enableDamping,
      state: { ...scene.state }, clip: scene.clip, hidden: scene.hiddenLayers, build: scene.bst, highlight: scene.highlight,
      rendered: scene.onRendered, align: scene._alignView, view: scene._lastView,
      selectedView: $('[data-view][aria-pressed=true]')?.dataset.view };
    viewport.prepend(el);
    scene.bst = { on:false, shown:new Set() };
    scene.highlight = new Set();
    scene.setClip(false);
    scene.onRendered = () => project?.(scene, ['size','back','height','front','span','chimney','gap','channelHeight','channelWidth'].includes(item.topic));
    observer.observe(viewport);
  }
  function show(entry) {
    if (!saved) mount();
    item = entry;
    wide = false;
    const marks = item.marks.map((m,i) => ({ ...m, badge: i === 0 ? 'A' : 'B' }));
    if (marks.length === 2 && marks[0].pos.every((v,i) => v === marks[1].pos[i])) {
      marks.pop();
      marks[0].name = `${entry.marks[0].name}与${entry.marks[1].name}重合`;
    }
    project = markers(pins, marks);
    $('#inspectWide').textContent = '看全屋';
    aim();
  }
  $('#inspectWide').onclick = () => {
    wide = !wide;
    $('#inspectWide').textContent = wide ? '看局部' : '看全屋';
    aim();
  };
  $('#inspectReset').onclick = () => show(item);
  function restore() {
    if (!saved) return;
    observer.disconnect();
    const original = saved;
    saved = null;
    original.placeholder.replaceWith(el);
    scene.onRendered = original.rendered;
    scene.bst = original.build;
    scene.highlight = original.highlight;
    scene.hiddenLayers = original.hidden;
    scene.clip = original.clip;
    scene.animTarget = null;
    scene._alignView = false;
    scene.resize();
    scene.setState(original.state);
    controls.enableDamping = false;
    controls.update();
    camera.position.copy(original.camera);
    controls.target.copy(original.target);
    controls.update();
    controls.enableDamping = original.damping;
    scene._alignView = original.align;
    scene._lastView = original.view;
    toolbar.markView(original.selectedView);
  }
  return { show, restore };
}
