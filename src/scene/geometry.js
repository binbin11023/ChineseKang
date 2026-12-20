import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// 仅保留本轮模型用到的形状。相同尺寸共享顶点和 GPU 缓冲，位置与材质仍由各自的 Mesh 控制。
export class GeometryPool {
  constructor() {
    this.current = new Map();
    this.next = new Map();
  }

  _get(kind, args, create) {
    const key = kind + ':' + args.join(',');
    if (!this.next.has(key)) this.next.set(key, this.current.get(key) ?? create(...args));
    return this.next.get(key);
  }

  box(...args) { return this._get('box', args, boxUV); }
  oval() { return this._get('oval', [], () => new THREE.SphereGeometry(1, 16, 12)); }
  wedge(...args) { return this._get('wedge', args, wedgeGeo); }
  rounded(...args) { return this._get('rounded', args, (...dims) => new RoundedBoxGeometry(...dims)); }
  pot(radius) {
    return this._get('pot', [radius], r => new THREE.SphereGeometry(r, 48, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5));
  }
  potSeat(radius) {
    // 补齐四块灶面板之间的方孔四角，锅沿落在圆孔边缘。
    return this._get('potSeat', [radius], r => {
      const top = new THREE.Shape();
      top.moveTo(-r, -r);
      top.lineTo(-r, r);
      top.lineTo(r, r);
      top.lineTo(r, -r);
      top.closePath();
      const hole = new THREE.Path();
      hole.absarc(0, 0, r - .00005, 0, Math.PI * 2, false);
      top.holes.push(hole);
      return new THREE.ExtrudeGeometry(top, { depth: .06, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2);
    });
  }
  potRim(radius) {
    return this._get('potRim', [radius], r => new THREE.TorusGeometry(r, .008, 8, 48).rotateX(-Math.PI / 2));
  }
  potHandle() {
    return this._get('potHandle', [], () => new THREE.TorusGeometry(.032, .006, 8, 18, Math.PI)
      .rotateZ(-Math.PI / 2).rotateX(Math.PI / 2).rotateZ(.45));
  }

  finishBuild() {
    for (const [key, geometry] of this.current) {
      if (!this.next.has(key)) geometry.dispose();
    }
    this.current = this.next;
    this.next = new Map();
  }
}

export function texSize(mat) {
  switch (mat) {
    case 'brick': return [1.0, 1.008];
    case 'tile': return [1.2, 1.2];
    case 'wood': return [0.8, 0.8];
    default: return [1.2, 1.2];
  }
}

function boxUV(w, h, d, tu, tv, hinged = false) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      uv.setXY(idx, uv.getX(idx) * dims[f][0] / tu, uv.getY(idx) * dims[f][1] / tv);
    }
  }
  if (hinged) g.translate(w / 2, 0, 0);
  return g;
}

// 楔形（三角棱柱）：底面水平，顶面从低端向高端抬高 rise
function wedgeGeo(x0, x1, y0, rise, z0, z1, lowAt) {
  const lo = lowAt === 'x0' ? x0 : x1;
  const hi = lowAt === 'x0' ? x1 : x0;
  const P = {
    a: [lo, y0, z0], b: [hi, y0, z0], c: [hi, y0 + rise, z0],
    d: [lo, y0, z1], e: [hi, y0, z1], f: [hi, y0 + rise, z1],
  };
  const cen = [(lo + hi) / 2, y0 + rise / 3, (z0 + z1) / 2];
  const tris = [
    [P.a, P.d, P.e], [P.a, P.e, P.b],
    [P.b, P.e, P.f], [P.b, P.f, P.c],
    [P.a, P.b, P.c],
    [P.d, P.f, P.e],
    [P.a, P.c, P.f], [P.a, P.f, P.d],
  ];
  const pos = [], uv = [];
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), n = new THREE.Vector3(), tc = new THREE.Vector3();
  for (const t of tris) {
    v1.set(t[1][0] - t[0][0], t[1][1] - t[0][1], t[1][2] - t[0][2]);
    v2.set(t[2][0] - t[0][0], t[2][1] - t[0][1], t[2][2] - t[0][2]);
    n.crossVectors(v1, v2);
    tc.set((t[0][0] + t[1][0] + t[2][0]) / 3 - cen[0], (t[0][1] + t[1][1] + t[2][1]) / 3 - cen[1], (t[0][2] + t[1][2] + t[2][2]) / 3 - cen[2]);
    const order = n.dot(tc) < 0 ? [t[0], t[2], t[1]] : t;
    for (const v of order) { pos.push(...v); uv.push(v[0] / 1.2, (v[2] + v[1]) / 1.2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
