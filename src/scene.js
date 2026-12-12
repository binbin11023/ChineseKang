// 三维场景：参数化火炕模型、展开视图、剖切、点火/烟气/热成像效果、步骤聚焦
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as TX from './textures.js';
import { ROOM_WALL_T } from './geom.js';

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

function particlePath(points) {
  const pts = points.map(q => new THREE.Vector3(...q));
  const segs = [];
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const d = a.distanceTo(b);
    if (d === 0) continue;
    segs.push({ a, b, d });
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
      f.sp.position.copy(f.segs[f.segs.length - 1].b);
      continue;
    }
    let d = f.off;
    for (const sg of f.segs) {
      if (d <= sg.d) {
        f.sp.position.lerpVectors(sg.a, sg.b, d / sg.d);
        break;
      }
      d -= sg.d;
    }
  }
}

export class KangScene {
  constructor(el, labelEl) {
    this.el = el;
    this.labelEl = labelEl;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.localClippingEnabled = true;
    el.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#dfe6ee');
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.05, 200);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.497;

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
      case 'quilt': m = new THREE.MeshStandardMaterial({ map: TX.fabricTexture('#c0543f'), roughness: 0.95 }); break;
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
    const { roomL, roomW, roomH } = p;
    const fl = addMesh(room, boxUV(roomL + wt * 2, 0.06, roomW + wt, 1.2, 1.2), this._mat('floor'), false, true);
    fl.position.set(roomL / 2, -0.03, roomW / 2);
    // 室外灶间地面
    if (g.stoveOut) {
      const ox0 = g.stoveX0 - 0.35, ox1 = -wt;
      const og = addMesh(room, boxUV(ox1 - ox0, 0.05, roomW + wt, 1.2, 1.2), this._mat('floor'), false, true);
      og.position.set((ox0 + ox1) / 2, -0.045, roomW / 2);
    }

    const wallMat = this._mat('wall');
    const wBack = new THREE.Group(), wLeft = new THREE.Group(), wRight = new THREE.Group();
    room.add(wBack, wLeft, wRight);
    this.walls = { back: wBack, left: wLeft, right: wRight };

    const wx0 = (roomL - p.windowW) / 2, wx1 = wx0 + p.windowW;
    const wy0 = Math.min(roomH - p.windowH - 0.12, Math.max(g.kangH + 0.22, 0.95)), wy1 = wy0 + p.windowH;
    const bw = (x0, x1, y0, y1) => {
      if (x1 - x0 < 0.001 || y1 - y0 < 0.001) return;
      const m = addMesh(wBack, boxUV(x1 - x0, y1 - y0, wt, 1.5, 1.5), wallMat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -wt / 2);
    };
    bw(-wt, wx0, 0, roomH); bw(wx1, roomL + wt, 0, roomH);
    bw(wx0, wx1, 0, wy0); bw(wx0, wx1, wy1, roomH);
    const fr = this._mat('frame');
    const addFrame = (x0, x1, y0, y1, z0, z1) => {
      const m = addMesh(wBack, boxUV(x1 - x0, y1 - y0, z1 - z0, 1, 1), fr);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    };
    addFrame(wx0, wx1, wy0, wy0 + 0.05, -0.2, -0.04);
    addFrame(wx0, wx1, wy1 - 0.05, wy1, -0.2, -0.04);
    addFrame(wx0, wx0 + 0.05, wy0, wy1, -0.2, -0.04);
    addFrame(wx1 - 0.05, wx1, wy0, wy1, -0.2, -0.04);
    addFrame((wx0 + wx1) / 2 - 0.02, (wx0 + wx1) / 2 + 0.02, wy0, wy1, -0.18, -0.06);
    const glass = addMesh(wBack, new THREE.PlaneGeometry(p.windowW, p.windowH), this._mat('glass'), false, false);
    glass.position.set((wx0 + wx1) / 2, (wy0 + wy1) / 2, -0.12);

    const sw = (parent, x0, y0, y1, z0, z1, mat = wallMat) => {
      if (z1 - z0 < 0.001 || y1 - y0 < 0.001) return;
      const m = addMesh(parent, boxUV(wt, y1 - y0, z1 - z0, 1.5, 1.5), mat);
      m.position.set(x0 + wt / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    };
    // 左墙：室外灶时要在过墙烟道（回洞式还有出烟口）处开洞，并整体做成半透明
    const leftMat = g.stoveOut ? this._mat('wallGhost') : wallMat;
    for (const b of g.roomLeftWall) sw(wLeft, -wt, b.y0, b.y1, b.z0, b.z1, leftMat);
    sw(wRight, roomL, 0, roomH, -wt, roomW);
    const dz0 = Math.max(g.kangW + 0.25, roomW - 1.15), dz1 = dz0 + 0.9;
    if (dz1 <= roomW + 0.01) {
      const d = addMesh(wRight, boxUV(0.05, 2.0, 0.9, 1, 1), fr);
      d.position.set(roomL - 0.02, 1.0, (dz0 + dz1) / 2);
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
    const mat = addMesh(fu, boxUV(g.kangL * 0.94, 0.07, g.kangW * 0.86, 1, 1), this._mat('sheet'));
    mat.position.set(kx, g.kangH + 0.035, g.kangW * 0.5);
    const q = addMesh(fu, boxUV(g.kangL * 0.55, 0.12, g.kangW * 0.7, 0.6, 0.6), this._mat('quilt'));
    q.position.set(g.kangX1 - g.kangL * 0.3, g.kangH + 0.13, g.kangW * 0.48);
    const pl = addMesh(fu, boxUV(0.42, 0.1, 0.26, 0.4, 0.4), this._mat('pillow'));
    pl.position.set(g.kangX1 - g.kangL * 0.3, g.kangH + 0.24, g.kangW * 0.48);
    const tb = addMesh(fu, boxUV(0.62, 0.04, 0.42, 1, 1), this._mat('table'));
    tb.position.set(g.kangX0 + g.kangL * 0.26, g.kangH + 0.3, g.kangW * 0.5);
    for (const [dx, dz] of [[-0.27, -0.17], [0.27, -0.17], [-0.27, 0.17], [0.27, 0.17]]) {
      const leg = addMesh(fu, boxUV(0.04, 0.26, 0.04, 1, 1), this._mat('table'));
      leg.position.set(g.kangX0 + g.kangL * 0.26 + dx, g.kangH + 0.17, g.kangW * 0.5 + dz);
    }
    // 冬季被褥 / 夏季竹凉席（按季节切换显示）
    this.winterBedding = [mat, q, pl];
    const summerMat = addMesh(fu, boxUV(g.kangL * 0.96, 0.02, g.kangW * 0.9, 0.9, 0.9), this._mat('mat', 'furniture'));
    summerMat.position.set(kx, g.kangH + 0.012, g.kangW * 0.5);
    const summerPillow = addMesh(fu, boxUV(0.42, 0.09, 0.26, 0.4, 0.4), this._mat('pillow'));
    summerPillow.position.set(g.kangX1 - g.kangL * 0.3, g.kangH + 0.07, g.kangW * 0.48);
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
    this.fire.position.set(fbx, g.grateY, fbz);
    this.ember.scale.set(Math.max(0.2, g.fbX1 - g.fbX0 - 0.06), Math.max(0.2, g.fbZ1 - g.fbZ0 - 0.06), 1);
    this.ember.position.y = 0.012;
    this.fireBox = { x: fbx, y: g.grateY, z: fbz, h: g.fireboxH };
    this.chimTop = new THREE.Vector3(...g.chimOutlet);

    // 烟气流动粒子
    for (const m of this.flow.children) m.material.dispose();
    this.flow.clear();
    this.flowPts = [];
    for (const route of g.smokeRoutes) {
      const sections = route.map(f => particlePath(f.pts));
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
      const { segs, len } = particlePath(f.pts);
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
    this.heatMesh.position.set((g.kangX0 + g.kangX1) / 2, g.kangH + 0.006, g.kangW / 2);
    this.heatMesh.visible = false;
    this.root.add(this.heatMesh);

    this._buildLabels();
    this._xrayApplied = undefined;
    this._lblApplied = undefined;
    this._clipSig = undefined;
    if (this.bst.on) this.bst.anim.clear();
    this.applyState();
    if (!this._lastView) this.setView('iso', true);
  }

  _isClippable() { return true; }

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
    add('partition', `烟道隔墙 ×${g.nCh - 1} · 烟道宽 ${(g.chW * 1000).toFixed(0)}mm`, kx, g.yFloor + p.flueH / 2, g.kangW * 0.5);
    add('kangWall', `炕墙 ${(p.wallT * 1000).toFixed(0)}mm`, kx, g.slabBottom / 2, g.kangW + 0.02);
    add('ins', `保温蓄热层 ${(p.insT * 1000).toFixed(0)}mm + 找坡 ${(g.riseTotal * 1000).toFixed(0)}mm`, kx, g.yFloor / 2, g.kangW * 0.62);
    if (p.type === 'luodi') add('damp', '防潮层 30mm', kx, 0.015, g.kangW * 0.9);
    else add('base', '架空底板 100mm', kx, g.airGap + 0.05, g.kangW * 0.9);
    add('stove', `${g.stoveOut ? '室外' : '室内'}灶台 ${(g.stoveH * 1000).toFixed(0)}mm`, (g.stoveX0 + g.stoveX1) / 2, g.stoveH, (g.stoveZ0 + g.stoveZ1) / 2, 'hot');
    if (g.stoveOut) add('stove', `过墙烟道 ${(g.throatLen * 1000).toFixed(0)}mm`, (g.throatX0 + g.throatX1) / 2, g.inTop + 0.12, g.inZ, 'fire');
    add(g.chimLeft ? 'chimL' : 'chimR', `烟囱 内径 ${(p.chimIn * 1000).toFixed(0)}mm × 高 ${p.chimH}m`, (g.chimX0 + g.chimX1) / 2, Math.min(p.chimH, p.roomH) * 0.72, g.chimZ1);
    add('port', `进火口 ${(p.inW * 1000).toFixed(0)}×${(p.inH * 1000).toFixed(0)}`, g.kangX0, (g.inBot + g.inTop) / 2, g.inZ, 'fire');
    add('port', `出烟口 ${(p.outW * 1000).toFixed(0)}×${(p.outH * 1000).toFixed(0)}`, g.chimLeft ? g.kangX0 : g.kangX1, (g.outBot + g.outTop) / 2, g.outZ, 'fire');
    add('cleanout', '清扫口（封炕期打开通风）', g.cleanX, g.yFloor + 0.09, g.kangZ1 + 0.03, 'cool');
    add(g.chimLeft ? 'chimL' : 'chimR', '烟囱口防雨帽 + 防鸟网', (g.chimX0 + g.chimX1) / 2, Math.min(p.chimH, p.roomH + 1.2) * 0.95, g.chimZ1, 'cool');
  }

  _clearLabels() {
    for (const l of this.labels) l.el.remove();
    this.labels = [];
  }

  // ---------------- 状态 ----------------
  setState(patch) { Object.assign(this.state, patch); this.applyState(); }

  applyState() {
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
    if (this.heatMesh) {
      this.heatMesh.visible = s.heat && burning;
      this.heatMesh.material.opacity = s.xray ? 0.55 : 1;
      this.heatMesh.position.y = this.g.kangH + 0.006 + (this.groups.finish?.position.y ?? 0);
      const mean = this.displayedHeatMean;
      if (this.heatMesh.visible && this._lastHeatMean !== mean) {
        this._updateHeat(mean);
        this._lastHeatMean = mean;
      }
    }
    for (const [name, group] of Object.entries(this.groups)) {
      group.visible = this.layerAvailable(name) && !this.hiddenLayers.has(name);
    }
    if (this.ceilingMesh) this.ceilingMesh.visible = s.ceiling;
    const showLbl = s.labels || s.explode > 0.12;
    const offSeason = s.season !== 'winter';
    const sig = `${showLbl}|${offSeason}|${s.explode > 0.12}`;
    if (this._lblApplied !== sig) {
      this._lblApplied = sig;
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
    this.scene.background.set(night ? '#0f141c' : '#dfe6ee');
    this.hemi.intensity = night ? 0.18 : 1.1;
    this.hemi.color.set(night ? '#6f86b5' : '#ffffff');
    this.sun.intensity = night ? 0.12 : 2.0;
    this.sun.color.set(night ? '#8fa6d8' : '#fff6e6');
    this.fill.intensity = night ? 0.08 : 0.5;
    this.renderer.toneMappingExposure = night ? 1.25 : 1.05;
  }

  _applyClip() {
    const c = this.clip;
    const sig = c.on ? `${c.axis}:${c.pos.toFixed(4)}` : '';
    if (this._clipSig === sig) return;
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
      && !(name === 'furniture' && (this.state.xray || this.state.heat));
  }
  setLayerVisible(name, vis) {
    if (!Object.hasOwn(this.groups, name)) return;
    if (vis) this.hiddenLayers.delete(name); else this.hiddenLayers.add(name);
    this.groups[name].visible = vis && this.layerAvailable(name);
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
    const xMin = g.stoveOut ? g.stoveX0 : 0;
    const span = p.roomL - xMin;
    const cx = (xMin + p.roomL) / 2, cz = p.roomW / 2;
    const H = Math.max(p.roomH, Math.min(p.chimH, p.roomH + 2.4));
    const cy = Math.max(0.9, p.roomH * 0.35);
    const R = Math.max(span, p.roomW, H) * 1.35;
    const views = {
      iso: { pos: [cx + R * 0.30, H * 0.95 + R * 0.45, cz + R * 1.25], tgt: [cx, H * 0.32, cz * 0.7] },
      explode: { pos: [cx + R * 0.55, H * 0.6 + R * 1.05, cz + R * 1.75], tgt: [cx, H * 0.55, cz * 0.7] },
      top: { pos: [cx, R * 1.9, cz + 0.01], tgt: [cx, 0, cz] },
      front: { pos: [cx, cy * 1.35, cz + R * 1.5], tgt: [cx, cy * 0.7, cz * 0.4] },
      left: { pos: [-R * 1.35, cy * 1.3, cz + R * 0.35], tgt: [cx, cy * 0.7, cz * 0.7] },
      right: { pos: [cx + R * 1.35, cy * 1.3, cz + R * 0.35], tgt: [cx, cy * 0.7, cz * 0.7] },
      inside: { pos: [cx + 0.35, g.slabBottom + 1.35, cz + R * 0.5], tgt: [cx, g.yFloor + 0.12, g.kangW * 0.45] },
      chimney: { pos: [cx + R * 0.55, p.chimH * 1.05, cz + R * 0.95], tgt: [(g.chimX0 + g.chimX1) / 2, p.chimH * 0.5, 0.2] },
    };
    const v = views[name] || views.iso;
    this._camTo(v.pos, v.tgt, instant);
  }

  focus(pos, tgt) { this._camTo(pos, tgt, false); }

  _camTo(pos, tgt, instant) {
    const to = { p: new THREE.Vector3(...pos), t: new THREE.Vector3(...tgt) };
    if (instant) {
      this.camera.position.copy(to.p);
      this.controls.target.copy(to.t);
      this.controls.update();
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
    else if (v.pos) this.focus(v.pos, v.tgt);
    this.highlight = new Set(step.highlight || []);
  }

  clearStep() {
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
      if (!moving) this.bst.anim.clear();
    }

    if (this.p) {
      this._dollhouse();
      const burning = s.season === 'winter';
      const on = s.fire && burning;
      const fb = this.fireBox;
      this.fire.visible = on;
      if (on) {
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
        if (!on || !this.flowPts.length) { sp.material.opacity = 0; return; }
        const ph = (t * 0.32 + i / this.smoke.length) % 1;
        const ct = this.chimTop;
        sp.position.set(ct.x + Math.sin(ph * 5 + i) * 0.12 * ph + ph * 0.25, ct.y + 0.15 + ph * 1.5, ct.z + Math.cos(ph * 4 + i) * 0.1 * ph);
        const sc = 0.22 + ph * 0.9;
        sp.scale.set(sc, sc, 1);
        sp.material.opacity = 0.5 * (1 - ph) * Math.min(1, ph * 6);
      });
      const showFlow = on && this.flowPts.length > 0 && (s.xray || this._slabHidden());
      this.flow.visible = showFlow;
      if (showFlow) advanceParticles(this.flowPts, dt);
      // 停火期通风气流：非采暖季且开启透视或隐藏炕面板时可见
      const showVent = !burning && this.ventPts.length > 0 && (s.xray || this._slabHidden() || s.labels);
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
      if (s.labels || s.explode > 0.12) this._projectLabels();
    }
    this.renderer.render(this.scene, this.camera);
  }

  // 相机在墙外时自动隐藏该墙（"娃娃屋"透视）
  _dollhouse() {
    const c = this.camera.position;
    const p = this.p;
    this.walls.back.visible = c.z > -0.02;
    this.walls.left.visible = c.x > -0.02;
    this.walls.right.visible = c.x < p.roomL + 0.02;
    if (this.ceilingMesh) this.ceilingMesh.visible = this.state.ceiling && c.y < p.roomH;
  }

  _slabHidden() { const gr = this.groups.slab; return gr && !gr.visible; }

  _projectLabels() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    const v = new THREE.Vector3();
    for (const l of this.labels) {
      v.copy(l.pos);
      const gr = this.groups[l.group];
      if (gr) v.add(gr.position);
      v.project(this.camera);
      if (v.z > 1 || v.z < -1) { l.el.style.opacity = '0'; continue; }
      l.el.style.opacity = gr && !gr.visible ? '0' : '1';
      l.el.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`;
    }
  }

  resize() {
    const w = this.el.clientWidth || 800, h = this.el.clientHeight || 500;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  screenshot() {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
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
