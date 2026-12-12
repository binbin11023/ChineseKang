// 三维场景：参数化火炕模型、展开视图、剖切、点火/烟气/热成像效果、步骤聚焦
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as TX from './textures.js';
import { ROOM_WALL_T } from './geom.js';
import { doorPoint, toLocal, toRoom } from './layout.js';

// 各层在展开视图中的位移（米，展开系数=1 时）
const EXPLODE = {
  room: [0, 0, 0],
  damp: [0, 0, 0],
  base: [0, 0.03, 0],
  ins: [0, 0.22, 0],
  kangWall: [0, 0, 0],
  partition: [0, 0.95, 0],
  slab: [0, 1.75, 0],
  plaster: [0, 2.35, 0],
  finish: [0, 2.95, 0],
  kangyan: [0, 2.95, 0.4],
  port: [0, 0, 0],
  cleanout: [0, 0, 0.3],
  stove: [-0.75, 0.15, 0],
  door: [-0.75, 0.15, 0.3],
  grate: [-0.75, 0.15, 0],
  chimL: [-0.45, 0.9, -0.55],
  chimR: [0.45, 0.9, -0.55],
  furniture: [0, 2.95, 0],
  layout: [0, 0, 0],
};

// 从零搭建时各层的出现方式：rise=自地面向上砌起，drop=自上方落位，pop=直接出现
const BUILD_STYLE = {
  damp: 'rise', base: 'rise', ins: 'rise', kangWall: 'rise', partition: 'rise',
  chimL: 'rise', chimR: 'rise', stove: 'rise', door: 'rise', grate: 'rise',
  slab: 'drop', plaster: 'drop', finish: 'drop', kangyan: 'drop', furniture: 'drop',
  port: 'pop', cleanout: 'pop', layout: 'pop',
};

const NONCLIP = ['glass', 'frame', 'wall', 'wallGhost', 'floor', 'ceiling', 'quilt', 'sheet', 'pillow', 'table'];

function particlePath(points, stoveOffset, chimneyOffset) {
  const pts = points.map(q => new THREE.Vector3(...q));
  // 展开时灶膛、灶口和烟囱内的点分别跟随其图层，连接段在两端位移间插值。
  const offset = i => stoveOffset && i < 2 ? stoveOffset : i >= pts.length - 3 ? chimneyOffset : null;
  const segs = [];
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const d = a.distanceTo(b);
    if (d === 0) continue;
    segs.push({ a, b, d, shiftA: offset(i - 1), shiftB: offset(i) });
    len += d;
  }
  return { segs, len };
}

function advanceParticles(particles, dt) {
  for (const f of particles) {
    const next = f.off + f.speed * dt;
    f.off = next % f.len;
    if (f.chimneyAt !== undefined) {
      const inChimney = next >= f.chimneyAt;
      if (inChimney !== f.inChimney) {
        f.inChimney = inChimney;
        f.sp.material.color.set(inChimney ? '#ffd9a8' : '#ffb070');
        f.sp.scale.setScalar(inChimney ? 0.16 : 0.11);
      }
    }
    // 跨过末端的这一帧画在出口，下一帧再从路径起点继续。
    if (next >= f.len) {
      const last = f.segs[f.segs.length - 1];
      f.sp.position.copy(last.b);
      if (last.shiftB) f.sp.position.add(last.shiftB);
      continue;
    }
    let d = f.off;
    for (const sg of f.segs) {
      if (d <= sg.d) {
        const k = d / sg.d;
        f.sp.position.lerpVectors(sg.a, sg.b, k);
        if (sg.shiftA) f.sp.position.addScaledVector(sg.shiftA, 1 - k);
        if (sg.shiftB) f.sp.position.addScaledVector(sg.shiftB, k);
        break;
      }
      d -= sg.d;
    }
  }
}

export class KangScene {
  constructor(el, labelEl, canvas) {
    this.el = el;
    this.labelEl = labelEl;
    this.labelLines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.labelLines.setAttribute('aria-hidden', 'true');
    labelEl.appendChild(this.labelLines);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.domElement.addEventListener('webglcontextrestored', () => this._invalidate(true));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.localClippingEnabled = true;
    el.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.05, 200);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.497;
    this.controls.addEventListener('change', () => this._invalidate());
    this.controls.addEventListener('start', () => {
      this.animTarget = null;
      this._alignView = false;
    });

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.groups = {};
    this.M = {};
    this.clippables = [];
    this.labels = [];
    this.walls = {};
    this.state = { explode: 0, fire: true, heat: false, heatT: 1, xray: false, night: false, labels: false, ceiling: false, season: 'winter' };
    this.hiddenLayers = new Set();
    this.clip = { on: false, axis: 'z', pos: 0.5 };
    this.highlight = new Set();
    this.bst = { on: false, shown: new Set() };
    this.t0 = performance.now();
    this.animTarget = null;

    this._initLights();
    this._initTextures();
    this._initEffects();

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(el);
    this.resize();
    this._tick = this._tick.bind(this);
    this.renderer.setAnimationLoop(this._tick);
  }

  // 粒子和火光不投射阴影，只有构件位置、可见性等发生变化时才重绘阴影贴图。
  _invalidate(shadows = false) {
    this._dirty = true;
    if (shadows) this.renderer.shadowMap.needsUpdate = true;
  }

  // ---------------- 灯光 ----------------
  _initLights() {
    this.hemi = new THREE.HemisphereLight('#ffffff', '#8a7a66', 1.1);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff6e6', 2.0);
    this.sun.position.set(4.5, 7, 6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const s = this.sun.shadow.camera;
    s.left = -6; s.right = 6; s.top = 6; s.bottom = -6; s.near = 0.5; s.far = 30;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);
    this.fill = new THREE.DirectionalLight('#cfe0ff', 0.5);
    this.fill.position.set(-5, 4, 3);
    this.scene.add(this.fill);
  }

  _initTextures() {
    this.T = {
      day: TX.backdrop('#f5f7f9', '#d3dce5'), night: TX.backdrop('#243246', '#0e141e'),
      brick: TX.brickTexture(), concrete: TX.concreteTexture('#b4b2ac'), concreteDark: TX.concreteTexture('#8f8d88'),
      slag: TX.slagTexture(), mortar: TX.mortarTexture(), wood: TX.woodTexture(),
      tile: TX.tileTexture(), vinyl: TX.vinylTexture(), mat: TX.matTexture(),
      floor: TX.floorTexture(), wall: TX.wallTexture(),
      glow: TX.glowTexture(), flame: TX.glowTexture('rgba(255,190,70,1)', 'rgba(255,60,0,0)'),
      smoke: TX.smokeTexture(),
    };
  }

  // 每个图层一份独立材质，便于分组高亮与透视
  _mat(name, groupKey) {
    const key = groupKey ? `${groupKey}:${name}` : `_:${name}`;
    if (this.M[key]) return this.M[key];
    const T = this.T;
    const clip = (m) => { this.clippables.push(m); return m; };
    const S = (o) => clip(new THREE.MeshStandardMaterial(o));
    let m;
    switch (name) {
      case 'brick': m = S({ map: T.brick, roughness: 0.92 }); break;
      case 'concrete': m = S({ map: T.concrete, roughness: 0.85 }); break;
      case 'mortar':
        m = S({ map: T.mortar, roughness: 0.9 });
        // 灶面砂浆包覆砖墙的顶面和侧面，在共面处优先显示砂浆。
        if (groupKey === 'stove') {
          m.polygonOffset = true;
          m.polygonOffsetFactor = -1;
          m.polygonOffsetUnits = -2;
        }
        break;
      case 'slag': m = S({ map: T.slag, roughness: 1.0 }); break;
      case 'damp': m = S({ color: '#1c2a3a', roughness: 0.25, metalness: 0.1 }); break;
      case 'wood': m = S({ map: T.wood, roughness: 0.6 }); break;
      case 'tile': m = S({ map: T.tile, roughness: 0.25, metalness: 0.05 }); break;
      case 'vinyl': m = S({ map: T.vinyl, roughness: 0.45 }); break;
      case 'cement': m = S({ map: T.mortar, color: '#b8b8b4', roughness: 0.7 }); break;
      case 'mat': m = S({ map: T.mat, roughness: 0.75 }); break;
      case 'iron': m = S({ color: '#2b2c2e', roughness: 0.5, metalness: 0.75 }); break;
      case 'port': m = S({ color: '#120c08', roughness: 0.9, emissive: '#ff6a1a', emissiveIntensity: 0 }); break;
      // 以下不参与剖切
      case 'glass': m = new THREE.MeshStandardMaterial({ color: '#bfe0f5', roughness: 0.05, transparent: true, opacity: 0.32 }); break;
      case 'frame': m = new THREE.MeshStandardMaterial({ color: '#6b4a2e', roughness: 0.6 }); break;
      case 'wall': m = new THREE.MeshStandardMaterial({ map: T.wall, roughness: 0.95 }); break;
      // 室外灶时左墙做成半透明，隔着墙也能看到墙外的灶台
      case 'wallGhost': m = new THREE.MeshStandardMaterial({ map: T.wall, roughness: 0.95, transparent: true, opacity: 0.32, depthWrite: false }); break;
      case 'floor': m = new THREE.MeshStandardMaterial({ map: T.floor, roughness: 0.8 }); break;
      case 'ceiling': m = new THREE.MeshStandardMaterial({ color: '#f3f0e8', roughness: 0.95, side: THREE.DoubleSide }); break;
      case 'quilt': m = new THREE.MeshStandardMaterial({ map: TX.fabricTexture('#b94a32', true), roughness: 0.95 }); break;
      case 'sheet': m = new THREE.MeshStandardMaterial({ map: TX.fabricTexture('#e8e2d2'), roughness: 0.95 }); break;
      case 'pillow': m = new THREE.MeshStandardMaterial({ map: TX.fabricTexture('#f6f3ea'), roughness: 0.95 }); break;
      case 'table': m = new THREE.MeshStandardMaterial({ map: T.wood, roughness: 0.5, color: '#c99a66' }); break;
      case 'pot': m = S({ color: '#1b1c1e', roughness: 0.45, metalness: 0.8, side: THREE.DoubleSide }); break;
      default: m = S({ color: '#888888' });
    }
    m.userData.base = { transparent: m.transparent, opacity: m.opacity };
    m.userData.clip = !NONCLIP.includes(name);
    this.M[key] = m;
    if (name === 'port' && !this.Mport) this.Mport = m;
    return m;
  }

  _initEffects() {
    // 柔影独立于实体图层，避免将地坪外的投影当作可测量表面。
    this.floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshBasicMaterial({
      map: TX.floorShadow(), transparent: true, depthWrite: false, opacity: 0.36, toneMapped: false,
    }));
    this.floorShadow.rotation.x = -Math.PI / 2;
    this.root.add(this.floorShadow);
    this.fire = new THREE.Group();
    this.flames = [];
    for (let i = 0; i < 7; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.T.flame, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      this.fire.add(sp);
      this.flames.push(sp);
    }
    this.fireLight = new THREE.PointLight('#ff8a2a', 0, 3.4, 1.8);
    this.fire.add(this.fireLight);
    this.ember = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ff7a22', transparent: true, opacity: 0.9 }));
    this.ember.rotation.x = -Math.PI / 2;
    this.fire.add(this.ember);
    this.root.add(this.fire);

    this.smoke = [];
    for (let i = 0; i < 16; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.T.smoke, depthWrite: false, transparent: true, opacity: 0 }));
      this.root.add(sp);
      this.smoke.push(sp);
    }

    this.flow = new THREE.Group();
    this.root.add(this.flow);
    this.flowPts = [];
    // 停火期通风气流（蓝色）
    this.vent = new THREE.Group();
    this.root.add(this.vent);
    this.ventPts = [];
    this.heatMesh = null;
  }

  // ---------------- 构建 ----------------
  build(p, g, simulatedSurfaceMean) {
    this.p = p; this.g = g;
    this.simulatedSurfaceMean = simulatedSurfaceMean;
    const { root } = this;
    for (const k of Object.keys(this.groups)) {
      const gr = this.groups[k];
      root.remove(gr);
      gr.traverse((o) => {
        o.geometry?.dispose();
        if (o.isLineSegments) o.material.dispose();
      });
    }
    this.groups = {};
    this.clippables = Object.values(this.M).filter((m) => m.userData.clip);
    this._clearLabels();
    this.walls = {};

    const grp = (name) => {
      if (!this.groups[name]) {
        const gr = new THREE.Group();
        gr.name = name;
        gr.userData.explode = new THREE.Vector3(...(EXPLODE[name] || [0, 0, 0]));
        root.add(gr);
        this.groups[name] = gr;
      }
      return this.groups[name];
    };
    const addMesh = (parent, geo, mat, cast = true, receive = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = cast; m.receiveShadow = receive;
      parent.add(m);
      return m;
    };

    // —— 房间 ——
    const room = grp('room');
    const wt = ROOM_WALL_T;
    const f = g.layout;
    const { roomL, roomW } = f;
    const { roomH } = p;
    // 所有构件、粒子、放线共用局部坐标，转向和左右镜像只在根节点应用一次。
    root.matrixAutoUpdate = false;
    root.matrix.set(f.xx, 0, f.zx, f.ox, 0, 1, 0, 0, f.xz, 0, f.zz, f.oz, 0, 0, 0, 1);
    root.updateMatrixWorld(true);
    const floor = (x0, x1, y) => {
      const mesh = addMesh(room, boxUV(x1 - x0, 0.06, roomW + wt * 2, 1.2, 1.2), this._mat('floor'), false, true);
      mesh.position.set((x0 + x1) / 2, y - 0.03, roomW / 2);
    };
    floor(-wt, roomL + wt, 0);
    if (g.stoveOut) floor(g.stoveX0 - 0.35, -wt, -0.02);
    const startX = g.stoveOut ? g.stoveX0 - 0.35 : -wt;
    this.floorShadow.position.set((startX + roomL + wt) / 2, -0.085, roomW / 2);
    this.floorShadow.scale.set((roomL + wt - startX) * 4 / 3, (roomW + wt * 2) * 4 / 3, 1);

    // u 沿墙，v 从内皮向室外。门窗框、穿墙洞和实体墙共享开口边界。
    const wallBlock = (side, u0, u1, y0, y1, v0, v1, mat, name = '') => {
      if (u1 - u0 < 0.001 || y1 - y0 < 0.001) return;
      const horizontal = side === 'back' || side === 'front';
      const u = (u0 + u1) / 2, v = (v0 + v1) / 2;
      const w = horizontal ? u1 - u0 : v1 - v0, d = horizontal ? v1 - v0 : u1 - u0;
      const m = addMesh(this.walls[side], boxUV(w, y1 - y0, d, 1.5, 1.5), this._mat(mat), mat !== 'glass');
      m.position.set(horizontal ? u : side === 'left' ? -v : roomL + v, (y0 + y1) / 2,
        horizontal ? side === 'back' ? -v : roomW + v : u);
      m.name = name;
    };
    for (const [side, panels] of Object.entries(g.roomWalls)) {
      const wall = this.walls[side] = new THREE.Group();
      room.add(wall);
      const mat = g.stoveOut && side === 'left' ? 'wallGhost' : 'wall';
      for (const b of panels) wallBlock(side, b.z0, b.z1, b.y0, b.y1, 0, wt, mat);
    }
    const win = f.window;
    const { localWall: side, start: a, end: b, y0, y1 } = win;
    const middle = (a + b) / 2;
    wallBlock(side, a, b, y0, y0 + 0.05, 0.04, 0.2, 'frame');
    wallBlock(side, a, b, y1 - 0.05, y1, 0.04, 0.2, 'frame');
    wallBlock(side, a, a + 0.05, y0 + 0.05, y1 - 0.05, 0.04, 0.2, 'frame');
    wallBlock(side, b - 0.05, b, y0 + 0.05, y1 - 0.05, 0.04, 0.2, 'frame');
    wallBlock(side, middle - 0.02, middle + 0.02, y0 + 0.05, y1 - 0.05, 0.06, 0.18, 'frame');
    wallBlock(side, a + 0.05, b - 0.05, y0 + 0.05, y1 - 0.05, 0.115, 0.125, 'glass', 'windowGlass');
    const door = f.door;
    if (door) {
      wallBlock(door.localWall, door.start, door.end, 0, door.y1, 0.02, 0.07, 'frame', 'roomDoor');
      // 门所在的墙在剖视时会隐藏，仍保留地面的开启轨迹。
      const arc = [];
      const hinge = door.reversed ? [door.x1, door.z1] : [door.x0, door.z0];
      const addLine = ([x1, z1], [x2, z2]) => arc.push(x1, 0.004, z1, x2, 0.004, z2);
      for (let i = 0; i < 24; i++) addLine(doorPoint(door, i * Math.PI / 48), doorPoint(door, (i + 1) * Math.PI / 48));
      addLine(hinge, doorPoint(door, Math.PI / 2));
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(arc, 3));
      room.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#6b4a2e' })));
    }
    this.ceilingMesh = new THREE.Group();
    room.add(this.ceilingMesh);
    for (const b of g.ceilingPanels) {
      const panel = addMesh(this.ceilingMesh, boxUV(b.x1 - b.x0, 0.05, b.z1 - b.z0, 1, 1), this._mat('ceiling'), false, false);
      panel.position.set((b.x0 + b.x1) / 2, roomH + 0.025, (b.z0 + b.z1) / 2);
    }

    // —— 炕体各层 ——
    const finishMat = { tile: 'tile', vinyl: 'vinyl', cement: 'cement', mat: 'mat' }[p.finish] || 'tile';
    for (const b of g.boxes) {
      const parent = grp(b.group);
      const matName = b.mat === 'finish' ? finishMat : b.mat;
      const geo = b.wedge
        ? wedgeGeo(b.x0, b.x1, b.y0, b.y1 - b.y0, b.z0, b.z1, b.wedge.lowAt)
        : boxUV(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0, ...texSize(b.mat));
      const m = addMesh(parent, geo, this._mat(matName, b.group));
      if (!b.wedge) m.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
      if (b.id === 'cleanout') {
        // 左边缘作铰链。封炕期向室内打开，给门心的气流留出净空。
        geo.translate((b.x1 - b.x0) / 2, 0, 0);
        m.position.x = b.x0;
        this.cleanoutDoor = m;
      }
      m.userData.box = b;
      m.name = b.id;
    }

    // 铁锅
    const stove = grp('stove');
    const pot = new THREE.Mesh(
      new THREE.SphereGeometry(g.pot.r, 28, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      this._mat('pot', 'stove'),
    );
    pot.position.set(g.pot.x, g.stoveH + 0.005, g.pot.z);
    pot.castShadow = true;
    stove.add(pot);

    // 家具
    const fu = grp('furniture');
    const kx = (g.kangX0 + g.kangX1) / 2;
    const mat = addMesh(fu, new RoundedBoxGeometry(g.kangL * 0.94, 0.07, g.kangW * 0.86, 2, 0.026), this._mat('sheet'));
    mat.position.set(kx, g.kangH + 0.035, g.kangW * 0.5);
    const q = addMesh(fu, new RoundedBoxGeometry(g.kangL * 0.52, 0.12, g.kangW * 0.7, 3, 0.055), this._mat('quilt'));
    q.position.set(g.kangX1 - g.kangL * 0.31, g.kangH + 0.13, g.kangW * 0.48);
    const pl = addMesh(fu, new RoundedBoxGeometry(0.45, 0.11, 0.27, 3, 0.052), this._mat('pillow'));
    pl.position.set(q.position.x, g.kangH + 0.245, g.kangW * 0.30);
    // 小炕按左侧净宽缩短炕桌。整桌跟随铺面的季节厚度，桌脚始终落在表面。
    const table = this.kangTable = new THREE.Group();
    fu.add(table);
    const tableWidth = Math.min(0.62, g.kangL * 0.35);
    table.position.set(g.kangX0 + g.kangL * 0.23, g.kangH, g.kangW * 0.5);
    const tb = addMesh(table, new RoundedBoxGeometry(tableWidth, 0.04, 0.42, 1, 0.01), this._mat('table'));
    tb.position.y = 0.28;
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
      const leg = addMesh(table, boxUV(0.04, 0.26, 0.04, 1, 1), this._mat('table'));
      leg.position.set(dx * (tableWidth / 2 - 0.04), 0.13, dz * 0.17);
    }
    // 冬季被褥 / 夏季竹凉席（按季节切换显示）
    this.winterBedding = [mat, q, pl];
    const summerMat = addMesh(fu, boxUV(g.kangL * 0.96, 0.02, g.kangW * 0.9, 0.9, 0.9), this._mat('mat', 'furniture'));
    summerMat.position.set(kx, g.kangH + 0.012, g.kangW * 0.5);
    const summerPillow = addMesh(fu, new RoundedBoxGeometry(0.42, 0.09, 0.26, 2, 0.042), this._mat('pillow'));
    summerPillow.position.set(pl.position.x, g.kangH + 0.067, pl.position.z);
    this.summerBedding = [summerMat, summerPillow];

    // —— 放线（墨线）——
    {
      const ly = 0.006;
      const seg = [];
      const rect = (x0, x1, z0, z1) => seg.push(x0, ly, z0, x1, ly, z0, x1, ly, z0, x1, ly, z1, x1, ly, z1, x0, ly, z1, x0, ly, z1, x0, ly, z0);
      const line = (x0, z0, x1, z1) => seg.push(x0, ly, z0, x1, ly, z1);
      rect(g.kangX0, g.kangX1, g.kangZ0, g.kangZ1);
      rect(g.inX0, g.inX1, g.inZ0, g.inZ1);
      for (const zc of (g.parts || [])) line(g.xA, zc, g.xB, zc);
      rect(g.stoveX0, g.stoveX1, g.stoveZ0, g.stoveZ1);
      rect(g.chimX0, g.chimX1, g.chimZ0, g.chimZ1);
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
      const lm = new THREE.LineBasicMaterial({ color: '#c62828' });
      const ls = new THREE.LineSegments(lg, lm);
      ls.name = 'layoutLines';
      const lay = grp('layout');
      lay.add(ls);
      lay.visible = false;
    }

    // —— 效果定位 ——
    const fbx = (g.fbX0 + g.fbX1) / 2, fbz = (g.fbZ0 + g.fbZ1) / 2;
    this.ember.scale.set(Math.max(0.2, g.fbX1 - g.fbX0 - 0.06), Math.max(0.2, g.fbZ1 - g.fbZ0 - 0.06), 1);
    this.ember.position.y = 0.012;
    this.fireBox = { x: fbx, y: g.grateY, z: fbz, h: g.fireboxH };
    this.chimTop = new THREE.Vector3(...g.chimOutlet);
    this.chimney = this.groups[g.chimLeft ? 'chimL' : 'chimR'];

    // 烟气流动粒子
    for (const m of this.flow.children) m.material.dispose();
    this.flow.clear();
    this.flowPts = [];
    for (const route of g.smokeRoutes) {
      const sections = route.map(f => particlePath(f.pts,
        f.kind === 'trunk' ? stove.position : null, f.kind === 'chimney' ? this.chimney.position : null));
      const segs = sections.flatMap(s => s.segs);
      const len = sections.reduce((sum, s) => sum + s.len, 0);
      if (!len) continue;
      const chimneyAt = len - sections[sections.length - 1].len;
      const n = Math.ceil((14 + 7 * g.nCh) / g.smokeRoutes.length);
      for (let i = 0; i < n; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: this.T.glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85,
          color: '#ffb070',
        }));
        sp.scale.setScalar(0.11);
        this.flow.add(sp);
        this.flowPts.push({ sp, segs, len, chimneyAt, inChimney: false,
          off: (i + Math.random()) / n * len, speed: 0.35 + Math.random() * 0.12 });
      }
    }

    // 停火期通风粒子（蓝色，自清扫口进、烟囱口出）
    for (const m of this.vent.children) m.material.dispose();
    this.vent.clear();
    this.ventPts = [];
    for (const f of (g.ventFlow || [])) {
      const { segs, len } = particlePath(f.pts, null, this.chimney.position);
      if (!len) continue;
      for (let i = 0; i < 12; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: this.T.smoke, depthWrite: false, depthTest: false, transparent: true, opacity: 0.9,
          color: '#2f8fe0',
        }));
        sp.scale.setScalar(0.16);
        sp.renderOrder = 5;
        this.vent.add(sp);
        this.ventPts.push({ sp, segs, len, off: (i / 12) * len, speed: 0.28 + Math.random() * 0.08 });
      }
    }

    // 热成像面
    if (this.heatMesh) {
      this.root.remove(this.heatMesh);
      this.heatMesh.geometry.dispose();
      this.heatMesh.material.dispose();
    }
    this._lastHeatMean = undefined;
    const hg = new THREE.PlaneGeometry(g.kangL, g.kangW, 44, 30);
    hg.rotateX(-Math.PI / 2);
    this.heatOffsets = flueHeatOffsets(hg, p, g);
    hg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(hg.attributes.position.count * 3), 3));
    this.heatMesh = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, side: THREE.DoubleSide }));
    this.clippables.push(this.heatMesh.material);
    this.heatMesh.position.set((g.kangX0 + g.kangX1) / 2, g.kangH + 0.006, g.kangW / 2);
    this.heatMesh.visible = false;
    this.root.add(this.heatMesh);

    this._buildLabels();
    this._xrayApplied = undefined;
    this._lblApplied = undefined;
    this._clipSig = undefined;
    if (this.bst.on) this.bst.anim.clear();
    this.applyState();
    if (!this._lastView || this._alignView) this.setView(this._lastView || 'iso', true);
  }

  _buildLabels() {
    this._clearLabels();
    const g = this.g, p = this.p;
    const add = (group, text, x, y, z, tone) => {
      const d = document.createElement('div');
      d.className = 'lbl' + (tone ? ' ' + tone : '');
      d.textContent = text;
      this.labelEl.appendChild(d);
      this.labels.push({ el: d, group, pos: new THREE.Vector3(x, y, z), tone: tone || '' });
    };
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
  }

  _clearLabels() {
    for (const l of this.labels) l.el.remove();
    this.labels = [];
  }

  // ---------------- 状态 ----------------
  setState(patch) {
    Object.assign(this.state, patch);
    if (Object.keys(patch).every(key => key === 'heatT')) {
      this._applyHeat();
      this._invalidate();
    } else this.applyState();
  }

  applyState() {
    this._invalidate(true);
    const s = this.state;
    this._applyBuildTransforms();
    // 透视时淡化炕面和烟囱，使管内的粒子可见。
    if (this._xrayApplied !== s.xray) {
      this._xrayApplied = s.xray;
      for (const name of ['slab', 'plaster', 'finish', 'chimL', 'chimR']) {
        const gr = this.groups[name];
        if (!gr) continue;
        gr.traverse((o) => {
          if (!o.isMesh) return;
          const m = o.material;
          m.transparent = s.xray ? true : m.userData.base.transparent;
          m.opacity = s.xray ? 0.16 : m.userData.base.opacity;
          m.depthWrite = !s.xray;
          m.needsUpdate = true;
        });
      }
    }
    if (this.Mport) this.Mport.emissiveIntensity = s.fire ? 0.6 : 0.0;
    // 季节：冬季点火 + 被褥；其余三季熄火，夏季换竹凉席
    const burning = s.season === 'winter';
    if (this.cleanoutDoor) this.cleanoutDoor.rotation.y = burning ? 0 : -Math.PI / 2;
    for (const m of (this.winterBedding || [])) m.visible = burning;
    for (const m of (this.summerBedding || [])) m.visible = s.season === 'summer';
    if (this.kangTable) this.kangTable.position.y = this.g.kangH + (burning ? 0.07 : s.season === 'summer' ? 0.022 : 0);
    for (const [name, group] of Object.entries(this.groups)) {
      group.visible = this.layerAvailable(name) && !this.hiddenLayers.has(name);
    }
    this.floorShadow.visible = this.getLayerVisible('room');
    this._applyHeat();
    if (this.ceilingMesh) this.ceilingMesh.visible = s.ceiling;
    const showLbl = s.labels || s.explode > 0.12;
    const offSeason = s.season !== 'winter';
    const sig = `${showLbl}|${offSeason}|${s.explode > 0.12}`;
    if (this._lblApplied !== sig) {
      this._lblApplied = sig;
      this.labelLines.style.display = showLbl ? '' : 'none';
      // 停火期只留封炕相关的蓝色标注，避免与构造标注挤在一起
      for (const l of this.labels) {
        l.el.style.display = showLbl && (!offSeason || s.explode > 0.12 || l.tone === 'cool') ? '' : 'none';
      }
    }
    this._applyLight();
    this._applyClip();
  }

  _applyLight() {
    const night = this.state.night;
    this.scene.background = night ? this.T.night : this.T.day;
    this.hemi.intensity = night ? 0.38 : 1.1;
    this.hemi.color.set(night ? '#6f86b5' : '#ffffff');
    this.sun.intensity = night ? 0.25 : 2.0;
    this.sun.color.set(night ? '#8fa6d8' : '#fff6e6');
    this.fill.intensity = night ? 0.16 : 0.5;
    this.renderer.toneMappingExposure = night ? 1.25 : 1.05;
  }

  _applyClip() {
    const c = this.clip;
    const sig = c.on ? `${c.axis}:${c.pos.toFixed(4)}` : '';
    if (this._clipSig === sig) return;
    this._invalidate();
    // 拖动时只改变剖切平面方程，着色器的平面数量不变。
    if (c.on && this._clipSig) {
      this.clipPlanes[0].setComponents(c.axis === 'x' ? -1 : 0, 0, c.axis === 'x' ? 0 : -1, c.pos);
      this._clipSig = sig;
      return;
    }
    this._clipSig = sig;
    this.clipPlanes = c.on ? [new THREE.Plane(
      c.axis === 'x' ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(0, 0, -1), c.pos)] : [];
    for (const m of this.clippables) { m.clippingPlanes = this.clipPlanes; m.needsUpdate = true; }
  }

  setClip(on, axis, pos) {
    this.clip = { on, axis: axis || this.clip.axis, pos: pos ?? this.clip.pos };
    this._applyClip();
  }

  layerAvailable(name) {
    return !!this.groups[name] && (this.bst.on ? this.bst.shown.has(name) : name !== 'layout')
      && !((name === 'door' || name === 'grate') && this.hiddenLayers.has('stove'))
      && !(name === 'furniture' && (this.state.xray || this.state.heat));
  }
  setLayerVisible(name, vis) {
    if (!Object.hasOwn(this.groups, name)) return;
    if (vis) this.hiddenLayers.delete(name); else this.hiddenLayers.add(name);
    this.applyState();
  }
  getLayerVisible(name) { const gr = this.groups[name]; return gr ? gr.visible : false; }

  // ---------------- 从零搭建 ----------------
  // on=true：只保留空房间，其余部件全部隐藏，等待逐步"砌"出来
  setBuildMode(on) {
    this.bst = { on, shown: new Set(), anim: new Map() };
    this.hiddenLayers.clear();
    if (on) this.bst.shown.add('room');
    this.state.explode = 0;
    this.applyState();
  }

  // 把一组部件"砌"出来：砖石自地面升起，板类自上方落位；instant=true 时直接到位不动画
  buildReveal(names, instant = false) {
    const fresh = [];
    for (const n of names) {
      const gr = this.groups[n];
      if (!gr) continue;
      if (!this.bst.shown.has(n)) fresh.push(n);
      this.bst.shown.add(n);
      gr.visible = this.layerAvailable(n) && !this.hiddenLayers.has(n);
    }
    if (fresh.length) {
      this._invalidate(true);
      if (instant) {
        for (const n of fresh) this.bst.anim.delete(n);
        this._applyBuildTransforms();
      } else {
        for (const n of fresh) this.bst.anim.set(n, 0);
      }
    }
    return fresh;
  }

  _applyBuildTransforms() {
    const s = this.state;
    for (const [name, gr] of Object.entries(this.groups)) {
      const v = gr.userData.explode || { x: 0, y: 0, z: 0 };
      let dy = 0, sy = 1;
      const a = this.bst.on ? this.bst.anim.get(name) : undefined;
      if (a !== undefined && a < 1) {
        const k = 1 - Math.pow(1 - a, 3);
        const st = BUILD_STYLE[name] || 'pop';
        if (st === 'rise') sy = Math.max(0.02, k);
        else if (st === 'drop') dy = (1 - k) * 0.9;
      }
      gr.position.set(v.x * s.explode, v.y * s.explode + dy, v.z * s.explode);
      gr.scale.set(1, sy, 1);
    }
  }

  buildBusy() { return this.bst.on && this.bst.anim.size > 0; }

  // ---------------- 视角 ----------------
  setView(name, instant) {
    const p = this.p, g = this.g;
    if (!p) return;
    this._lastView = name;
    this._alignView = true;
    const f = g.layout;
    const extra = g.stoveOut ? -g.stoveX0 : 0;
    const cx = (p.roomL - extra * f.xx) / 2, cz = (p.roomW - extra * f.xz) / 2;
    const [chimX, chimZ] = toRoom(f, (g.chimX0 + g.chimX1) / 2, g.chimOutlet[2]);
    const H = Math.max(p.roomH, p.chimH);
    const cy = H * 0.47;
    const R = Math.max(f.roomL + extra, f.roomW, H) * 1.35;
    const localX = (g.kangX0 + g.kangX1) / 2;
    const [nearX, nearZ] = toRoom(f, localX + 0.35, f.roomW / 2 + R * 0.5);
    const [targetX, targetZ] = toRoom(f, localX, g.kangW * 0.45);
    const views = {
      iso: { pos: [cx + R * 0.30, H * 0.95 + R * 0.45, cz + R * 1.25], tgt: [cx, H * 0.41, cz * 0.7] },
      explode: { pos: [cx + R * 0.55, H * 0.6 + R * 1.05, cz + R * 1.75], tgt: [cx, H * 0.55, cz * 0.7] },
      top: { pos: [cx, R * 1.9, cz + 0.01], tgt: [cx, 0, cz] },
      front: { pos: [cx, cy * 1.35, cz + R * 1.5], tgt: [cx, cy, cz * 0.4] },
      left: { pos: [-R * 1.35, cy * 1.3, cz + R * 0.35], tgt: [cx, cy, cz * 0.7] },
      right: { pos: [cx + R * 1.35, cy * 1.3, cz + R * 0.35], tgt: [cx, cy, cz * 0.7] },
      inside: { pos: [nearX, g.slabBottom + 1.35, nearZ], tgt: [targetX, g.yFloor + 0.12, targetZ] },
      chimney: { pos: [cx + R * 0.55, p.chimH * 1.05, cz + R * 0.95], tgt: [chimX, p.chimH * 0.5, chimZ] },
    };
    const v = views[name] || views.iso;
    this._camTo(v.pos, v.tgt, instant, name);
  }

  focus(pos, tgt) {
    this._alignView = false;
    this._camTo(pos, tgt, false);
  }

  focusLocal(pos, tgt) {
    const point = ([x, y, z]) => {
      const [u, v] = toRoom(this.g.layout, x, z);
      return [u, y, v];
    };
    this.focus(point(pos), point(tgt));
  }

  _camTo(pos, tgt, instant, view) {
    const to = { p: new THREE.Vector3(...pos), t: new THREE.Vector3(...tgt) };
    if (view && view !== 'inside' && view !== 'chimney') {
      // 宽炕或窄屏时沿镜头轴后退，确保所有构件落在视锥内。局部特写保持原倍率。
      const direction = to.p.clone().sub(to.t).normalize();
      const right = new THREE.Vector3().crossVectors(this.camera.up, direction).normalize();
      const up = new THREE.Vector3().crossVectors(direction, right);
      const tanY = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 0.94;
      const tanX = tanY * this.camera.aspect;
      const point = new THREE.Vector3();
      const explode = view === 'explode' ? 1 : this.state.explode;
      let distance = to.p.distanceTo(to.t);
      const { roomL, roomW } = this.g.layout;
      // 斜视时墙顶比墙脚更接近镜头。室外灶的地坪单独计入，避免为不存在的外墙留白。
      const room = { group: 'room', x0: -ROOM_WALL_T, x1: roomL + ROOM_WALL_T,
        y0: -0.08, y1: this.p.roomH + 0.05, z0: -ROOM_WALL_T, z1: roomW + ROOM_WALL_T };
      const bounds = [...this.g.boxes, room];
      if (this.g.stoveOut) bounds.push({ ...room, x0: this.g.stoveX0 - 0.35, x1: -ROOM_WALL_T, y1: 0 });
      for (const b of bounds) {
        const [dx, dy, dz] = EXPLODE[b.group];
        for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) {
          const [u, v] = toRoom(this.g.layout, x + dx * explode, z + dz * explode);
          point.set(u, y + dy * explode, v).sub(to.t);
          const frame = Math.max(Math.abs(point.dot(right)) / tanX, Math.abs(point.dot(up)) / tanY);
          distance = Math.max(distance, point.dot(direction) + frame);
        }
      }
      to.p.copy(to.t).addScaledVector(direction, distance);
    }
    if (instant) {
      this.camera.position.copy(to.p);
      this.controls.target.copy(to.t);
      this.controls.update();
      this._invalidate();
      this.animTarget = null;
      return;
    }
    this.animTarget = { from: this.camera.position.clone(), fromT: this.controls.target.clone(), to, t: 0 };
  }

  // ---------------- 步骤聚焦 ----------------
  focusStep(step) {
    this.clearStep();
    this.hiddenLayers = new Set(step.view?.hide);
    const v = step.view || {};
    this.state.explode = v.explode || 0;
    this.state.xray = !!v.xray;
    this.applyState();
    if (v.cam) this.setView(v.cam);
    else if (v.pos) this.focusLocal(v.pos, v.tgt);
    this.highlight = new Set(step.highlight || []);
  }

  clearStep() {
    this._invalidate();
    this.highlight = new Set();
    for (const m of Object.values(this.M)) {
      if (!m.emissive) continue;
      if (m === this.Mport) { m.emissive.set('#ff6a1a'); continue; }
      m.emissive.set('#000000');
      m.emissiveIntensity = 0;
    }
  }

  // ---------------- 热成像 ----------------
  get displayedHeatMean() {
    return THREE.MathUtils.lerp(this.p.indoorT, this.simulatedSurfaceMean, this.state.heatT);
  }

  updateSimulation(mean) {
    this.simulatedSurfaceMean = mean;
    if (this.state.heat) {
      this._applyHeat();
      this._invalidate();
    }
  }

  _applyHeat() {
    if (!this.heatMesh) return;
    const s = this.state;
    const surface = ['finish', 'plaster', 'slab'].find(name => this.getLayerVisible(name));
    this.heatMesh.visible = s.heat && s.season === 'winter' && !!surface;
    if (!this.heatMesh.visible) return;
    const group = this.groups[surface];
    this.heatMesh.position.y = group.children[0].userData.box.y1 + group.position.y + 0.006;
    this.heatMesh.material.opacity = s.xray ? 0.55 : 1;
    const mean = this.displayedHeatMean;
    if (this._lastHeatMean !== mean || this._lastIndoorT !== this.p.indoorT) {
      this._updateHeat(mean);
      this._lastHeatMean = mean;
      this._lastIndoorT = this.p.indoorT;
    }
  }

  _updateHeat(mean) {
    const col = this.heatMesh.geometry.attributes.color;
    const spread = 0.36 * Math.abs(mean - this.p.indoorT);
    const color = new THREE.Color();
    for (let i = 0; i < col.count; i++) {
      const local = mean + this.heatOffsets[i] * spread;
      const [r, g, b] = TX.heatRamp(TX.heatScalePosition(local));
      color.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
      col.setXYZ(i, color.r, color.g, color.b);
    }
    col.needsUpdate = true;
  }

  // ---------------- 循环 ----------------
  _tick() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.t0) / 1000);
    this.t0 = now;
    const t = now / 1000;
    const s = this.state;

    if (this.animTarget) {
      const a = this.animTarget;
      a.t = Math.min(1, a.t + dt / 0.7);
      const k = 1 - Math.pow(1 - a.t, 3);
      this.camera.position.lerpVectors(a.from, a.to.p, k);
      this.controls.target.lerpVectors(a.fromT, a.to.t, k);
      if (a.t >= 1) this.animTarget = null;
    }
    this.controls.update();

    // 搭建动画：逐层升起 / 落位
    if (this.bst.on && this.bst.anim.size) {
      let moving = false;
      for (const [name, a] of this.bst.anim) {
        if (a >= 1) continue;
        const na = Math.min(1, a + dt / 1.1);
        this.bst.anim.set(name, na);
        if (na < 1) moving = true;
      }
      this._applyBuildTransforms();
      this._applyHeat();
      this._invalidate(true);
      if (!moving) this.bst.anim.clear();
    }

    if (this.p) {
      const burning = s.season === 'winter';
      const on = s.fire && burning;
      const showVent = !burning && this.ventPts.length > 0 && (s.xray || this._slabHidden() || s.labels);
      if (!this._dirty && !this.animTarget && !on && !showVent && !this.highlight.size) return;
      this._dollhouse();
      const fb = this.fireBox;
      this.fire.visible = on && this.groups.stove.visible;
      if (this.fire.visible) {
        this.fire.position.set(fb.x, fb.y, fb.z).add(this.groups.stove.position);
        const fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3) + 0.1 * Math.sin(t * 23);
        this.fireLight.intensity = 2.6 * fl;
        this.flames.forEach((sp, i) => {
          const ph = t * (2.2 + i * 0.35) + i * 1.7;
          const up = (ph % 1.6) / 1.6;
          sp.position.set((i - 3) * 0.06 + Math.sin(ph * 2) * 0.02, 0.05 + up * Math.min(0.3, fb.h * 0.9), Math.cos(i * 2.1) * 0.07);
          const sc = 0.14 + 0.1 * Math.sin(ph * 3) + up * 0.08;
          sp.scale.set(sc, sc * 1.5, 1);
          sp.material.opacity = 0.85 * (1 - up * 0.75);
        });
        this.ember.material.opacity = 0.7 + 0.25 * Math.sin(t * 7);
      }
      this.smoke.forEach((sp, i) => {
        sp.visible = on && this.chimney.visible && this.flowPts.length > 0;
        if (!sp.visible) { sp.material.opacity = 0; return; }
        const ph = (t * 0.32 + i / this.smoke.length) % 1;
        const ct = this.chimTop;
        sp.position.set(ct.x + Math.sin(ph * 5 + i) * 0.12 * ph + ph * 0.25, ct.y + 0.15 + ph * 1.5, ct.z + Math.cos(ph * 4 + i) * 0.1 * ph);
        sp.position.add(this.chimney.position);
        const sc = 0.22 + ph * 0.9;
        sp.scale.set(sc, sc, 1);
        sp.material.opacity = 0.5 * (1 - ph) * Math.min(1, ph * 6);
      });
      const showFlow = on && this.flowPts.length > 0 && (s.xray || this._slabHidden());
      this.flow.visible = showFlow;
      if (showFlow) advanceParticles(this.flowPts, dt);
      // 停火期通风气流：非采暖季且开启透视或隐藏炕面板时可见
      this.vent.visible = showVent;
      if (showVent) advanceParticles(this.ventPts, dt);
      if (this.highlight.size) {
        const pulse = 0.3 + 0.22 * Math.sin(t * 4);
        for (const name of this.highlight) {
          const gr = this.groups[name];
          if (!gr) continue;
          gr.traverse((o) => {
            if (!o.isMesh || !o.material.emissive || o.material === this.Mport) return;
            o.material.emissive.set('#ffb02e');
            o.material.emissiveIntensity = pulse;
          });
        }
      }
    }
    this.renderer.render(this.scene, this.camera);
    // render 后相机和各图层的世界矩阵才是本帧的值。只更新火焰、粒子时无需重排标注。
    if (this._dirty && (s.labels || s.explode > 0.12)) this._projectLabels();
    this.onRendered?.();
    this._dirty = false;
  }

  // 相机在墙外时自动隐藏该墙（"娃娃屋"透视）
  _dollhouse() {
    const c = this.camera.position;
    const f = this.g.layout;
    const [x, z] = toLocal(f, c.x, c.z);
    const visible = { back: z > -0.02, front: z < f.roomW + 0.02, left: x > -0.02, right: x < f.roomL + 0.02 };
    for (const [side, wall] of Object.entries(this.walls)) {
      if (wall.visible !== visible[side]) this._invalidate(true);
      wall.visible = visible[side];
    }
    if (this.ceilingMesh) this.ceilingMesh.visible = this.state.ceiling && c.y < this.p.roomH;
  }

  _slabHidden() { const gr = this.groups.slab; return gr && !gr.visible; }

  _projectLabels() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    const legend = this.el.parentElement.querySelector('.heat-legend');
    const top = legend.offsetTop + legend.offsetHeight + 6;
    const v = new THREE.Vector3(), items = [], hidden = [];
    for (const { group, el, pos } of this.labels) {
      const gr = this.groups[group];
      if (el.style.display === 'none') continue;
      if (!gr?.visible) { hidden.push(el); continue; }
      v.copy(pos).applyMatrix4(gr.matrixWorld);
      const clipped = this.clipPlanes.some(plane => plane.distanceToPoint(v) < 0);
      v.project(this.camera);
      const show = !clipped && Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) <= 1;
      if (show) items.push({ el, x: (v.x + 1) * w / 2, y: (1 - v.y) * h / 2, w: el.offsetWidth, h: el.offsetHeight });
      else hidden.push(el);
    }
    placeLabels(items, w, top, h - 6);
    for (const el of hidden) el.style.visibility = 'hidden';
    const lines = [];
    for (const item of items) {
      const { el, x, y, left, top } = item;
      el.style.visibility = '';
      el.style.transform = `translate(${left}px,${top}px)`;
      const end = left < w / 2 ? left + item.w : left;
      lines.push(`<path d="M${x} ${y} L${end} ${top + item.h / 2}"/><circle cx="${x}" cy="${y}" r="2"/>`);
    }
    const color = this.state.night ? '#e6edf5' : '#485766';
    this.labelLines.innerHTML = `<g stroke="${color}" fill="${color}" opacity=".8">${lines.join('')}</g>`;
  }

  resize() {
    const w = this.el.clientWidth || 800, h = this.el.clientHeight || 500;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this._alignView) this.setView(this._lastView, !this.animTarget);
    this._invalidate();
  }

  screenshot() {
    this._invalidate();
    this._tick();
    return this.renderer.domElement.toDataURL('image/png');
  }
}

// 按锚点左右分列，以实际高度均分换行后的标注。每列按纵坐标排序，保持引线顺序。
export function placeLabels(items, width, top, bottom) {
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
      item.left = side ? width - item.w - 6 : 6;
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

// ---------------- 几何工具 ----------------
// 进烟端偏暖、出烟端偏凉。按等面积三角形的顶点权重居中，使示意温差不改变整面均温。
function flueHeatOffsets(geometry, p, g) {
  const pos = geometry.attributes.position;
  const offsets = new Float32Array(pos.count);
  const returns = p.flueType === 'huidong';
  const divider = returns ? g.parts[g.nCh / 2 - 1] : 0;
  for (let i = 0; i < pos.count; i++) {
    const x = THREE.MathUtils.clamp((pos.getX(i) + g.kangL / 2 - p.wallT) / g.inL, 0, 1);
    const z = pos.getZ(i) + g.kangW / 2;
    let distance = x;
    if (returns) distance = z >= divider ? x / 2 : 1 - x / 2;
    offsets[i] = -distance;
  }
  const indices = geometry.index.array;
  const meanOffset = indices.reduce((sum, i) => sum + offsets[i], 0) / indices.length;
  for (let i = 0; i < offsets.length; i++) offsets[i] -= meanOffset;
  return offsets;
}

function texSize(mat) {
  switch (mat) {
    case 'brick': return [1.0, 1.008];
    case 'tile': return [1.2, 1.2];
    case 'wood': return [0.8, 0.8];
    default: return [1.2, 1.2];
  }
}

function boxUV(w, h, d, tu, tv) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      uv.setXY(idx, uv.getX(idx) * dims[f][0] / tu, uv.getY(idx) * dims[f][1] / tv);
    }
  }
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
