import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DEFAULTS, derive, ROOM_WALL_T } from '../src/geom.js';
import { toRoom } from '../src/layout.js';
import { axonSVG, planSVG, sectionASVG, sectionBSVG } from '../src/draw.js';
import { KangScene, placeLabels } from '../src/scene.js';
import { createFrameLoop } from '../src/scene/frame-loop.js';
import { GeometryPool } from '../src/scene/geometry.js';
import { advanceParticles, buildParticles } from '../src/scene/particles.js';
import { advanceCamera, cameraTransition } from '../src/scene/camera.js';

test('同帧输入只重绘一次，动画持续到结束，移出视口暂停并可重新唤醒', () => {
  const queue = [];
  let draws = 0;
  const loop = createFrameLoop(() => {
    draws++;
    loop.request(); // 渲染内的 controls.change
    return draws < 3;
  }, callback => queue.push(callback));
  loop.request();
  loop.request();
  assert.equal(queue.length, 1);
  queue.shift()();
  assert.equal(queue.length, 1);
  loop.setVisible(false);
  queue.shift()();
  loop.request();
  assert.equal(draws, 1);
  assert.equal(queue.length, 0);
  loop.setVisible(true);
  queue.shift()();
  queue.shift()();
  assert.equal(draws, 3);
  assert.equal(queue.length, 0);
  loop.request();
  queue.shift()();
  assert.equal(draws, 4);
});

test('切换相反视角时镜头沿圆弧移动，转向时可以从当前画面接续', () => {
  const pos = new Vector3(-6, 1, 0), target = new Vector3(0, 1, 0);
  let motion = cameraTransition(pos, target, { p: new Vector3(6, 1, 0), t: target.clone() }, 100);
  assert.ok(advanceCamera(motion, pos, target, 240));
  assert.ok(Math.abs(pos.distanceTo(target) - 6) < 1e-8 && Math.abs(pos.z) > 5);
  const before = pos.clone();
  const to = { p: new Vector3(-1, 4, -3), t: new Vector3(2, 1, 1) };
  motion = cameraTransition(pos, target, to, 240);
  advanceCamera(motion, pos, target, 240);
  assert.ok(pos.distanceTo(before) < 1e-8);
  assert.equal(advanceCamera(motion, pos, target, 950), false);
  assert.ok(pos.distanceTo(to.p) < 1e-8 && target.equals(to.t));
});

test('几何缓存跨重建复用相同尺寸，铰链偏移独立，过期顶点缓冲仅释放一次', () => {
  const pool = new GeometryPool();
  const plain = pool.box(1, 2, 3, 1, 1);
  const hinged = pool.box(1, 2, 3, 1, 1, true);
  const sheet = pool.rounded(2, 0.07, 1.5, 2, 0.026);
  assert.notEqual(plain, hinged);
  assert.equal(hinged.attributes.position.getX(0) - plain.attributes.position.getX(0), 0.5);
  let disposed = 0;
  plain.addEventListener('dispose', () => disposed++);
  pool.finishBuild();
  assert.equal(pool.box(1, 2, 3, 1, 1), plain);
  assert.equal(pool.box(1, 2, 3, 1, 1), plain);
  assert.equal(pool.rounded(2, 0.07, 1.5, 2, 0.026), sheet);
  pool.finishBuild();
  assert.equal(disposed, 0);
  pool.box(1, 2, 4, 1, 1);
  pool.finishBuild();
  pool.finishBuild();
  assert.equal(disposed, 1);
});

test('烟气粒子复用渲染对象，重算路线后到达新筒口，停用时释放', () => {
  const flow = new Group(), vent = new Group();
  const build = g => buildParticles(g, new Vector3(), new Vector3(), flow, vent, { glow: null, smoke: null });
  const first = build(derive(DEFAULTS));
  const g = derive({ ...DEFAULTS, chimH: 6 });
  const next = build(g);
  assert.equal(first.flowPts[0].sp, next.flowPts[0].sp);
  assert.equal(first.ventPts[0].sp, next.ventPts[0].sp);
  let disposed = 0;
  for (const points of [next.flowPts, next.ventPts]) {
    const p = points[0];
    p.sp.material.addEventListener('dispose', () => disposed++);
    p.off = p.len - 0.001;
    advanceParticles(points, 0.05);
    assert.deepEqual(p.sp.position.toArray(), g.chimOutlet);
  }
  build({ smokeRoutes: [], ventFlow: [] });
  assert.equal(disposed, 2);
  assert.equal(flow.children.length + vent.children.length, 0);
});

test('桌面和手机全景视角均能完整显示墙顶、地坪、炕体、灶台与烟囱帽', () => {
  // 直接投影三维几何顶点，无需 WebGL 上下文。
  for (const aspect of [618 / 440, 390 / 523]) {
    const camera = new PerspectiveCamera(40, aspect, 0.05, 200);
    const controls = new OrbitControls(camera);
    const scene = Object.assign(Object.create(KangScene.prototype), { camera, controls, state: { explode: 0 } });
    for (const changes of [
      {}, { chimH: 7 }, { roomL: 4.2, kangL: 3, flueType: 'zhidong' },
      { stovePos: 'out', autoKang: true, flueType: 'huadong' },
      { kangWall: 'right', stoveSide: 'right', stovePos: 'out' },
    ]) {
      scene.p = { ...DEFAULTS, ...changes };
      scene.g = derive(scene.p);
      const { layout } = scene.g;
      const bounds = [...scene.g.boxes, { id: '房间', x0: -ROOM_WALL_T, x1: layout.roomL + ROOM_WALL_T,
        y0: -0.06, y1: scene.p.roomH, z0: -ROOM_WALL_T, z1: layout.roomW + ROOM_WALL_T }];
      if (scene.g.stoveOut) bounds.push({ ...bounds.at(-1), id: '室外地坪', x0: scene.g.stoveX0 - 0.35, y1: -0.02 });
      for (const view of ['iso', 'front', 'left', 'right', 'top', 'explode']) {
        scene.setView(view, true);
        camera.updateMatrixWorld();
        for (const b of bounds) {
          for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) {
            const [u, v] = toRoom(layout, x, z);
            const pt = new Vector3(u, y, v).project(camera);
            assert.ok(Math.max(Math.abs(pt.x), Math.abs(pt.y)) < 0.95 && Math.abs(pt.z) <= 1,
              `${aspect} · ${view} · ${b.id} 超出取景范围`);
          }
        }
      }
    }
  }
});

test('视角动画中改变宽高会更新目标取景，手动旋转后保持用户视角', () => {
  const camera = new PerspectiveCamera(40, 2, 0.05, 200);
  const scene = Object.assign(Object.create(KangScene.prototype), { camera, controls: new OrbitControls(camera),
    p: DEFAULTS, g: derive(DEFAULTS), state: { explode: 0 }, renderer: { setSize() {} },
    el: { clientWidth: 360, clientHeight: 580 } });
  scene.setView('iso');
  const before = scene.animTarget.to.p;
  scene.resize();
  assert.ok(scene.animTarget.to.p.z > before.z);
  scene.setView('iso', true);
  scene._alignView = false;
  const manual = camera.position.set(1, 2, 3).clone();
  scene.el.clientWidth = 900;
  scene.resize();
  assert.ok(camera.position.equals(manual));
});

test('同处一个锚点的中文标注在窄屏、矮屏及热图图例下分列避让', () => {
  for (const [width, height, top] of [[360, 496, 98], [618, 260, 98], [932, 600, 6]]) {
    const items = Array.from({ length: 14 }, (_, i) => ({
      x: width / 2 + i, y: i < 2 ? 0 : height - 10, w: 150, h: width === 360 && i % 3 === 0 ? 36 : 21,
    }));
    placeLabels(items, width, top, height - 6);
    for (const [i, a] of items.entries()) {
      assert.ok(a.top >= top && a.top + a.h <= height - 6 && a.left >= 0 && a.left + a.w <= width);
      for (const b of items.slice(i + 1)) {
        assert.ok(a.left + a.w <= b.left || b.left + b.w <= a.left || a.top + a.h <= b.top || b.top + b.h <= a.top);
      }
    }
  }
});

test('连续剖切与换轴复用平面，材质仅在启用和关闭时更新版本', () => {
  const mat = new MeshBasicMaterial();
  const scene = Object.assign(Object.create(KangScene.prototype), { clip: {}, clippables: [mat] });
  scene.setClip(true, 'x', 2);
  const plane = mat.clippingPlanes[0], version = mat.version;
  const point = new Vector3(1, 0, 3);
  assert.equal(plane.distanceToPoint(point), 1);
  scene.setClip(true, 'x', 0.5);
  assert.equal(plane.distanceToPoint(point), -0.5);
  scene.setClip(true, 'z', 1);
  assert.equal(plane.distanceToPoint(point), -2);
  assert.equal(mat.clippingPlanes[0], plane);
  assert.equal(mat.version, version);
  scene.setClip(false);
  assert.deepEqual(mat.clippingPlanes, []);
  assert.ok(mat.version > version);
});

test('进火口低于地面时剖面不输出负高度，净空不足的图纸均附提示并撤去烟气箭头', () => {
  const p = { ...DEFAULTS, stovePos: 'out', insT: 0.03, flueH: 0.15, inH: 0.3, inTopGap: 0.15 };
  const g = derive(p);
  assert.ok(g.inBot < 0 && g.clearanceWarnings.length);
  for (const draw of [planSVG, sectionASVG, sectionBSVG, axonSVG]) {
    const svg = draw(p, g);
    assert.ok(svg.includes(g.clearanceWarnings[0]));
    assert.doesNotMatch(svg, /(?:width|height)="-|marker-end=|NaN|Infinity/);
  }
  assert.match(sectionASVG(DEFAULTS, derive(DEFAULTS)), /marker-end=/);
});

test('炕体超出右墙时 A-A 全高示意仍完整落在图框内', () => {
  const p = { ...DEFAULTS, roomL: 2.4, roomH: 4, kangL: 4.2, stoveL: 1.4, chimH: 2.5, flueType: 'zhidong' };
  const svg = sectionASVG(p, derive(p));
  const width = Number(svg.match(/viewBox="0 0 (\d+)/)[1]);
  for (const [, x, w] of svg.matchAll(/<rect x="([\d.-]+)" y="[^"]+" width="([\d.]+)"/g)) {
    assert.ok(Number(x) + Number(w) <= width);
  }
});
