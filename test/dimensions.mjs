import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Plane, Vector3 } from 'three';
import { DEFAULTS, derive } from '../src/geom.js';
import { FIELDS } from '../src/params.js';
import { dimensionLines, pickSurface } from '../src/dimensions.js';

test('三维标注采用真实几何端点，转向和镜像后房间长宽、门窗宽高不互换', () => {
  for (const kangWall of ['back', 'front', 'left', 'right']) {
    for (const stoveSide of ['left', 'right']) {
      const p = { ...DEFAULTS, roomL: 4.7, roomW: 3.8, autoKang: true, kangWall, stoveSide, stoveW: 0.75,
        doorWall: 'back', doorW: 0.85, windowWall: 'left', windowW: 1.4, windowH: 1.1 };
      const g = derive(p);
      const lines = ['room', 'kang', 'stove', 'openings'].flatMap(key => dimensionLines(key, p, g));
      assert.equal(lines.length, 11);
      for (const { key, start, end, length } of lines) {
        assert.equal(FIELDS.get(key).unit, 'm');
        assert.equal(start.distanceTo(end), length);
        assert.ok(Math.abs(length - (key === 'kangL' ? g.kangL : p[key])) < 1e-8, key);
      }
    }
  }
});

test('射线按空间位置选最近的可见实体，跳过被隐藏和剖切掉的表面', () => {
  const camera = new PerspectiveCamera(40, 1, 0.05, 100);
  camera.position.set(0, 0, 5);
  camera.updateMatrixWorld();
  const layer = new Group(), inner = new Group();
  const box = z => {
    const obj = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
    obj.position.z = z;
    return obj;
  };
  const near = box(2), far = box(0);
  layer.add(inner, far);
  inner.add(near);
  layer.updateMatrixWorld();
  const pick = () => pickSurface({ camera, groups: { layer } }, { x: 0, y: 0 });
  assert.equal(pick().z, 2.5);
  inner.visible = false;
  assert.equal(pick().z, 0.5);
  inner.visible = true;
  near.material.clippingPlanes = [new Plane(new Vector3(0, 0, -1), 1)];
  assert.equal(pick().z, 0.5);
  far.material.visible = false;
  assert.equal(pick(), null);
  layer.visible = false;
  near.material.clippingPlanes = null;
  assert.equal(pick(), null);
});
