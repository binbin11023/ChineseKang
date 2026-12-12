import * as THREE from 'three';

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

export function advanceParticles(particles, dt) {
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

// 路线随户型重算；数量不变的粒子继续使用相同的 Sprite 和材质。
function spriteAt(group, index, options) {
  if (index === group.children.length) group.add(new THREE.Sprite(new THREE.SpriteMaterial(options)));
  return group.children[index];
}

function trim(group, count) {
  while (group.children.length > count) {
    const sprite = group.children[group.children.length - 1];
    sprite.removeFromParent();
    sprite.material.dispose();
  }
}

export function buildParticles(g, stoveOffset, chimneyOffset, flow, vent, textures) {
  const flowPts = [], ventPts = [];
  const smokeOptions = {
    map: textures.glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85,
  };
  for (const route of g.smokeRoutes) {
    const sections = route.map(f => particlePath(f.pts,
      f.kind === 'trunk' ? stoveOffset : null, f.kind === 'chimney' ? chimneyOffset : null));
    const segs = sections.flatMap(s => s.segs);
    const len = sections.reduce((sum, s) => sum + s.len, 0);
    if (!len) continue;
    const chimneyAt = len - sections[sections.length - 1].len;
    const n = Math.ceil((14 + 7 * g.nCh) / g.smokeRoutes.length);
    for (let i = 0; i < n; i++) {
      const sp = spriteAt(flow, flowPts.length, smokeOptions);
      sp.material.color.set('#ffb070');
      sp.scale.setScalar(0.11);
      flowPts.push({ sp, segs, len, chimneyAt, inChimney: false,
        off: (i + Math.random()) / n * len, speed: 0.35 + Math.random() * 0.12 });
    }
  }
  trim(flow, flowPts.length);

  // 停火期通风粒子（蓝色，自清扫口进、烟囱口出）
  const ventOptions = {
    map: textures.smoke, depthWrite: false, depthTest: false, transparent: true, opacity: 0.9, color: '#2f8fe0',
  };
  for (const f of (g.ventFlow || [])) {
    const { segs, len } = particlePath(f.pts, null, chimneyOffset);
    if (!len) continue;
    for (let i = 0; i < 12; i++) {
      const sp = spriteAt(vent, ventPts.length, ventOptions);
      sp.scale.setScalar(0.16);
      sp.renderOrder = 5;
      ventPts.push({ sp, segs, len, off: (i / 12) * len, speed: 0.28 + Math.random() * 0.08 });
    }
  }
  trim(vent, ventPts.length);
  // 旧位置可能在新户型的墙内，首次绘制前先按新路线定位。
  advanceParticles(flowPts, 0);
  advanceParticles(ventPts, 0);
  return { flowPts, ventPts };
}
