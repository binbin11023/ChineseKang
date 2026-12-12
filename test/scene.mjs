import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DEFAULTS, derive } from '../src/geom.js';
import { axonSVG, planSVG, sectionASVG, sectionBSVG } from '../src/draw.js';
import { KangScene } from '../src/scene.js';

test('桌面和手机全景视角均能完整显示炕体、灶台与烟囱帽', () => {
  // 直接投影三维几何顶点，无需 WebGL 上下文。
  for (const aspect of [618 / 440, 390 / 523]) {
    const camera = new PerspectiveCamera(40, aspect, 0.05, 200);
    const controls = new OrbitControls(camera);
    const scene = Object.assign(Object.create(KangScene.prototype), { camera, controls, state: { explode: 0 } });
    for (const changes of [
      {}, { chimH: 7 }, { roomL: 4.2, kangL: 3, flueType: 'zhidong' },
      { stovePos: 'out', autoKang: true, flueType: 'huadong' },
    ]) {
      scene.p = { ...DEFAULTS, ...changes };
      scene.g = derive(scene.p);
      for (const view of ['iso', 'front', 'left', 'right', 'top']) {
        scene.setView(view, true);
        camera.updateMatrixWorld();
        for (const b of scene.g.boxes) {
          for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) {
            const pt = new Vector3(x, y, z).project(camera);
            assert.ok(Math.max(Math.abs(pt.x), Math.abs(pt.y)) < 0.95 && Math.abs(pt.z) <= 1,
              `${aspect} · ${view} · ${b.id} 超出取景范围`);
          }
        }
      }
    }
  }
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
