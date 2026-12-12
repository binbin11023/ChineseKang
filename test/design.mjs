import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Ray, Vector3 } from 'three';
import { DEFAULTS, derive } from '../src/geom.js';
import { compute, matchFuel } from '../src/calc.js';
import { planSVG, sectionASVG, sectionBSVG, axonSVG } from '../src/draw.js';
import { sizeRegressionCases } from './sizes.mjs';

function design(overrides = {}) {
  const p = { ...DEFAULTS, ...overrides };
  const g = derive(p);
  return { p, g, ...compute(p, g) };
}

// 检查整段线与构件内部相交，避免采样恰好跳过一块薄挡砖。
function crossesBox(a, b, box, margin = -1e-8) {
  const bounds = new Box3(new Vector3(box.x0, box.y0, box.z0),
    new Vector3(box.x1, box.y1, box.z1)).expandByScalar(margin);
  const start = new Vector3(...a), end = new Vector3(...b);
  if (bounds.containsPoint(start)) return true;
  const ray = new Ray(start, end.clone().sub(start).normalize());
  const hit = ray.intersectBox(bounds, new Vector3());
  return !!hit && start.distanceTo(hit) <= start.distanceTo(end);
}

function assertSmokeRoutes(g, chimH) {
  const inlet = g.boxes.find(b => b.id === 'inPort');
  const outlet = g.boxes.find(b => b.id === 'outPort');
  const solids = g.boxes.filter(b => b.group === 'partition' || b.group === 'kangWall' ||
    b.group === 'stove' || (b.mat === 'brick' && ['chimL', 'chimR'].includes(b.group)));
  const firebox = { x0: g.fbX0, x1: g.fbX1, y0: g.grateY, y1: g.fireboxTop, z0: g.fbZ0, z1: g.fbZ1 };
  const visited = new Set();
  assert.equal(g.smokeRoutes.length, g.chimLeft ? g.nCh / 2 : g.nCh);
  for (const route of g.smokeRoutes) {
    assert.deepEqual(route.map(s => s.kind), g.chimLeft ? ['trunk', 'supply', 'return', 'chimney'] : ['trunk', 'supply', 'chimney']);
    for (let i = 1; i < route.length; i++) assert.deepEqual(route[i].pts[0], route[i - 1].pts.at(-1));
    const start = route[0].pts[0], end = route.at(-1).pts.at(-1);
    assert.ok(crossesBox(start, start, firebox), '路径应起自灶膛内部');
    assert.deepEqual(end, g.chimOutlet);
    assert.equal(end[1], chimH);
    for (const { kind, pts } of route) {
      assert.ok(pts.every(p => p.length === 3 && p.every(Number.isFinite)));
      const legs = pts.slice(1).map((b, i) => [pts[i], b]);
      for (const box of solids) {
        assert.ok(!legs.some(([a, b]) => crossesBox(a, b, box, 1e-9)), `${kind} 碰撞 ${box.id}`);
      }
      if (kind === 'trunk') assert.ok(legs.some(([a, b]) => crossesBox(a, b, inlet)));
      if (kind === 'chimney') assert.ok(legs.some(([a, b]) => crossesBox(a, b, outlet)));
      if (kind !== 'supply' && kind !== 'return') continue;
      // 从实体隔墙中段的一张薄截面确认每条烟道都以正确方向通过。
      const mid = (g.xA + g.xB) / 2;
      const lanes = g.channels.filter(c => legs.some(([a, b]) =>
        (kind === 'supply' ? a[0] < b[0] : a[0] > b[0]) && crossesBox(a, b, {
          x0: mid - 0.001, x1: mid + 0.001, z0: c.z0, z1: c.z1, y0: g.yFlueMax, y1: g.slabBottom,
        })));
      assert.equal(lanes.length, 1);
      const lane = lanes[0];
      // 由砖实体反推净空，逐块检查烟气确实从空着的半侧经过。
      for (const brick of g.boxes.filter(b => b.id.startsWith(`baffle${lane.i}_`))) {
        const x = (brick.x0 + brick.x1) / 2;
        const atBack = Math.abs(brick.z0 - lane.z0) < 1e-8;
        const gap = { x0: x - 0.001, x1: x + 0.001, y0: g.yFlueMax, y1: g.slabBottom,
          z0: atBack ? brick.z1 : lane.z0, z1: atBack ? lane.z1 : brick.z0 };
        assert.ok(legs.some(([a, b]) => a[0] < b[0] && crossesBox(a, b, gap)), `烟气未绕过 ${brick.id}`);
      }
      if (g.chimLeft) assert.equal(lane.i >= g.nCh / 2, kind === 'supply');
      assert.ok(!visited.has(lane.i));
      visited.add(lane.i);
    }
  }
  assert.equal(visited.size, g.nCh);
}

function assertVentPath(g, chimH) {
  assert.equal(g.ventFlow.length, 1, '清扫口应有一条贯通的通风路径');
  const { pts } = g.ventFlow[0];
  assert.ok(pts.every(pt => pt.length === 3 && pt.every(Number.isFinite)));
  const segments = pts.slice(1).map((b, i) => [pts[i], b]);
  const door = g.boxes.find(b => b.id === 'cleanout');
  assert.ok(pts[0][2] > door.z1 && crossesBox(...segments[0], door));
  const channel = g.chimLeft ? g.channels[0] : g.channels.at(-1);
  const cavity = { x0: g.inX0, x1: g.inX1, y0: g.yFloor, y1: g.slabBottom,
    z0: channel.z0, z1: channel.z1 };
  const inCavity = segments.findIndex(([a, b]) => a[0] !== b[0] && crossesBox(a, b, cavity));
  assert.ok(inCavity > 0, '进门后应沿炕洞流动');
  const masonry = g.boxes.filter(b => b.group === 'partition' || b.group === 'kangWall' ||
    (b.mat === 'brick' && ['chimL', 'chimR'].includes(b.group)));
  for (const box of masonry) {
    assert.ok(!segments.some(([a, b]) => crossesBox(a, b, box)), `气流穿过 ${box.id}`);
  }
  // 清扫口的净宽、净高必须贯穿前墙全厚，门板背后也不能有砖。
  const frontWall = masonry.filter(b => b.group === 'kangWall' && b.z1 === g.kangZ1);
  assert.ok(frontWall.length > 0);
  for (const box of frontWall) {
    const overlapsDoor = box.x0 < door.x1 && box.x1 > door.x0 && box.y0 < door.y1 && box.y1 > door.y0;
    assert.equal(overlapsDoor, false, `清扫口内有砖：${box.id}`);
  }
  const port = g.boxes.find(b => b.id === 'outPort');
  const atPort = segments.findIndex(([a, b]) => crossesBox(a, b, port));
  assert.ok(atPort > inCavity && atPort < segments.length - 1, '穿过炕洞后应经出烟口进入烟囱');
  const [base, outlet] = pts.slice(-2);
  assert.deepEqual(outlet, g.chimOutlet);
  assert.equal(outlet[1], chimH);
  assert.ok(base[0] === outlet[0] && base[2] === outlet[2] && base[1] < outlet[1]);
}

for (const [flueType, name] of [['huidong', '回洞式'], ['zhidong', '直洞式'], ['huadong', '花洞式']]) {
  test(`${name}烟气路径连续，烟囱竖段终点位于当前筒口中心`, () => {
    for (const stovePos of ['in', 'out']) for (const chimIn of [0.13, 0.26]) {
      for (const chimH of [2.5, 4.2, 5.8, 7]) {
        const g = derive({ ...DEFAULTS, roomL: 4, flueType, stovePos, chimIn, chimH });
        assertSmokeRoutes(g, chimH);
        const chimney = g.flow.find(f => f.kind === 'chimney');
        const incoming = g.flow.filter(f => f.kind === (g.chimLeft ? 'return' : 'supply'));
        assert.ok(incoming.length > 0);
        for (const { pts } of incoming) assert.deepEqual(pts.at(-1), chimney.pts[0]);

        const [bottom, outlet] = chimney.pts.slice(-2);
        const wall = g.boxes.find(b => b.id === 'chimBack');
        assert.equal(outlet[1], wall.y1);
        assert.equal(outlet[1], chimH);
        assert.ok(Math.abs(outlet[0] - (g.chimInX0 + g.chimInX1) / 2) < 1e-10);
        assert.ok(Math.abs(outlet[2] - (g.chimInZ0 + g.chimInZ1) / 2) < 1e-10);
        assert.equal(bottom[0], outlet[0]);
        assert.equal(bottom[2], outlet[2]);
        assert.ok(bottom[1] < outlet[1]);
      }
    }
  });

  test(`${name}停火通风从清扫口经炕洞和出烟口到达筒口`, () => {
    for (const layout of [{}, { kangW: 2, type: 'jiakong' }, { kangL: 1.4, wallT: 0.37 }]) {
      for (const stovePos of ['in', 'out']) for (const chimIn of [0.13, 0.26]) {
        for (const chimH of [2.5, 4.2, 5.8, 7]) {
          const g = derive({ ...DEFAULTS, roomL: 4, ...layout, flueType, stovePos, chimIn, chimH });
          assertVentPath(g, chimH);
        }
      }
    }
  });
}

function roomObstacles(p, g) {
  const leftWall = g.roomLeftWall.map(b => ({ ...b, x0: -g.roomWallT, x1: 0 }));
  const ceiling = g.ceilingPanels.map(b => ({ ...b, y0: p.roomH, y1: p.roomH + 0.05 }));
  const rightWall = { x0: p.roomL, x1: p.roomL + g.roomWallT, y0: 0, y1: p.roomH, z0: -g.roomWallT, z1: p.roomW };
  return { leftWall, ceiling, rightWall };
}

function pathsHitBox(paths, box) {
  return paths.some(pts => pts.slice(1).some((b, i) => crossesBox(pts[i], b, box, 1e-9)));
}

function assertCombinedRoomBounds(stovePos, rooms) {
  for (const room of rooms) {
    const { roomL, roomW } = room;
    let checked = 0, paused = 0, both = 0;
    for (const size of sizeRegressionCases()) {
      const p = { ...DEFAULTS, ...size, stovePos, autoKang: false, roomL, roomW };
      const g = derive(p);
      const label = JSON.stringify({ ...size, stovePos, roomL, roomW });
      assert.equal(g.stoveOut, stovePos === 'out', label);
      assert.equal(g.kangL, size.kangL, label);
      const kang = g.boxes.filter(b => b.group === 'kangWall');
      const chimney = g.boxes.filter(b => b.group === (g.chimLeft ? 'chimL' : 'chimR') && b.mat === 'brick');
      const rightKang = Math.round((Math.max(...kang.map(b => b.x1)) - roomL) * 1000);
      const rightChimney = Math.round((Math.max(...chimney.map(b => b.x1)) - roomL) * 1000);
      const front = Math.max(...kang.map(b => b.z1));
      assert.equal(front, size.kangW, label);
      const frontKang = Math.round((front - roomW) * 1000);
      const warnings = [];
      if (rightKang > 0) warnings.push(`炕体超出房间右墙 ${rightKang} mm`);
      if (rightChimney > 0) warnings.push(`烟囱外壁超出房间右墙 ${rightChimney} mm`);
      if (frontKang > 0) {
        assert.equal(frontKang, 400, label);
        if (warnings.length) both++;
        warnings.push(`炕体超出房间前沿 ${frontKang} mm`);
      }
      warnings.sort();
      assert.deepEqual([...g.layoutWarnings].sort(), warnings, label);
      assert.deepEqual(g.flowPauseReason ? g.flowPauseReason.split('、').sort() : [], warnings, label);
      if (warnings.length) {
        assert.deepEqual(g.smokeRoutes, [], label);
        assert.deepEqual(g.ventFlow, [], label);
        paused++;
      } else {
        assertSmokeRoutes(g, p.chimH);
        assertVentPath(g, p.chimH);
      }
      checked++;
    }
    assert.equal(checked, 630);
    assert.equal(paused, room.paused);
    assert.equal(both, room.both);
  }
}

test('室内灶 630 组：右墙和前沿越界须逐项提示，仅在全部消除后恢复两种路径', () => {
  assertCombinedRoomBounds('in', [
    { roomL: 3.6, roomW: 2.2, paused: 318, both: 48 },
    { roomL: 6,   roomW: 2.2, paused: 126, both: 0 },
    { roomL: 3.6, roomW: 3.3, paused: 240, both: 0 },
    { roomL: 6,   roomW: 3.3, paused: 0,   both: 0 },
  ]);
});

test('室外灶 630 组：单独调整房长或进深时保留剩余越界项，两处恢复后烟气和通风均到达筒口', () => {
  assertCombinedRoomBounds('out', [
    { roomL: 3.6, roomW: 2.2, paused: 198, both: 18 },
    { roomL: 4.6, roomW: 2.2, paused: 126, both: 0 },
    { roomL: 3.6, roomW: 3.3, paused: 90,  both: 0 },
    { roomL: 4.6, roomW: 3.3, paused: 0,   both: 0 },
  ]);
});

for (const [flueType, name] of [['huidong', '回洞式'], ['zhidong', '直洞式'], ['huadong', '花洞式']]) {
  test(`${name}室内灶 210 组：在 3.6、4.6、6 米房长分别核对点火和停火路径`, () => {
    let checked = 0, pausedAtDefault = 0, footprintOnly = 0;
    for (const size of sizeRegressionCases()) {
      if (size.flueType !== flueType) continue;
      const p = { ...DEFAULTS, ...size, stovePos: 'in', autoKang: false };
      const fitted = derive({ ...p, roomL: 6 });
      assert.deepEqual(fitted.layoutWarnings, []);
      assert.equal(fitted.ventFlow.length, 1);
      for (const roomL of [3.6, 4.6, 6]) {
        const g = roomL === 6 ? fitted : derive({ ...p, roomL });
        const label = JSON.stringify({ ...size, roomL });
        const { leftWall, ceiling, rightWall } = roomObstacles({ ...p, roomL }, g);
        const smoke = g.flow.map(f => f.pts);
        // 室内灶随整座炕居中。将宽房内的通风路径平移至当前炕位，复原被暂停的路线。
        const dx = g.kangX0 - fitted.kangX0;
        const vent = fitted.ventFlow[0].pts.map(([x, y, z]) => [x + dx, y, z]);
        assert.ok(Math.abs(vent[0][0] - g.cleanX) < 1e-9);
        assert.ok(Math.abs(vent.at(-1)[0] - g.chimOutlet[0]) < 1e-9);
        assert.ok(Math.abs(g.stoveX1 - g.stoveX0 - p.stoveL) < 1e-9 && g.stoveX0 >= -1e-9);

        const smokeHit = pathsHitBox(smoke, rightWall), ventHit = pathsHitBox([vent], rightWall);
        const longKang = size.kangL === 4.2 && roomL < 6;
        const mediumKang = roomL === 3.6 && size.kangL === 3 && (flueType !== 'huidong' || size.wallT <= 0.16);
        const pathBlocked = longKang || mediumKang;
        assert.deepEqual([smokeHit, ventHit], [pathBlocked, pathBlocked], label);
        assert.deepEqual([g.smokeHitsRightWall, g.ventHitsRightWall], [smokeHit, ventHit], label);

        const reasons = [];
        for (const [component, group] of [['炕体', 'kangWall'], ['烟囱外壁', g.chimLeft ? 'chimL' : 'chimR']]) {
          const brick = g.boxes.filter(b => b.group === group && b.mat === 'brick');
          const overrun = Math.round((Math.max(...brick.map(b => b.x1)) - roomL) * 1000);
          if (overrun > 0) reasons.push(`${component}超出房间右墙 ${overrun} mm`);
        }
        assert.equal(g.rightWallPauseReason, reasons.join('、'), label);
        for (const reason of reasons) assert.ok(g.layoutWarnings.includes(reason), label);
        if (reasons.length || pathBlocked) {
          assert.deepEqual(g.smokeRoutes, [], label);
          assert.deepEqual(g.ventFlow, [], label);
          if (roomL === 3.6) {
            pausedAtDefault++;
            if (!pathBlocked) {
              footprintOnly++;
              assert.deepEqual(reasons, [g.chimLeft ? '炕体超出房间右墙 300 mm' : '烟囱外壁超出房间右墙 40 mm'], label);
            }
          }
        } else {
          assertSmokeRoutes(g, p.chimH);
          assertVentPath(g, p.chimH);
          const paths = [...smoke, g.ventFlow[0].pts];
          assert.ok(![...leftWall, ...ceiling, rightWall].some(box => pathsHitBox(paths, box)), label);
        }
      }
      checked++;
    }
    assert.equal(checked, 210);
    assert.equal(pausedAtDefault, flueType === 'huidong' ? 60 : 90);
    assert.equal(footprintOnly, flueType === 'huidong' ? 20 : 30);
  });
}

function assertOutdoorSmoke(p, g) {
  assert.ok(g.stoveOut && g.fbX1 === -g.roomWallT && g.kangX0 === 0);
  assert.ok(Math.abs(g.throatLen - (g.roomWallT + p.wallT)) < 1e-9);
  if (g.smokeHitsRightWall) assert.equal(g.smokeRoutes.length, 0);
  else assertSmokeRoutes(g, p.chimH);
  const { leftWall, ceiling, rightWall } = roomObstacles(p, g);
  // 按设计段核对过墙截面，即使远端布局被右墙阻断也须核实左墙进、出烟口。
  const legs = g.flow.flatMap(({ kind, pts }) => pts.slice(1).map((b, i) => ({ kind, a: pts[i], b })));
  for (const box of [...leftWall, ...ceiling]) {
    assert.ok(!legs.some(({ a, b }) => crossesBox(a, b, box, 1e-9)), '烟气碰到进出洞口以外的房间墙体或天花板');
  }
  // 检查房间外墙两面和炕墙内皮；回洞式还须从独立的出烟口反向穿回室外。
  for (const x of [-g.roomWallT, 0, g.inX0]) {
    const crossings = [];
    for (const { kind, a, b } of legs) {
      const dx = b[0] - a[0];
      if (!(a[0] < x && x <= b[0]) && !(b[0] <= x && x < a[0])) continue;
      const t = (x - a[0]) / dx;
      const y = a[1] + t * (b[1] - a[1]), z = a[2] + t * (b[2] - a[2]);
      if (dx > 0) {
        assert.ok(y > g.inBot && y < g.inTop && z > g.portZ0 && z < g.portZ1);
      } else {
        assert.ok(y > g.outBot && y < g.outTop && z > g.outZ0 && z < g.outZ1);
      }
      crossings.push(kind);
    }
    assert.deepEqual(crossings, g.chimOutside ? ['trunk', 'chimney'] : ['trunk']);
  }
  assert.equal(g.smokeHitsRightWall, legs.some(({ a, b }) => crossesBox(a, b, rightWall, 1e-9)));
}

test('室外灶原 630 组核对过墙进出烟和实墙碰撞，越界组在容纳原炕的房间复测', () => {
  for (const flueType of ['huidong', 'zhidong', 'huadong']) {
    let checked = 0, refitted = 0;
    for (const size of sizeRegressionCases()) {
      if (size.flueType !== flueType) continue;
      const p = { ...DEFAULTS, ...size, stovePos: 'out' };
      const g = derive(p);
      assertOutdoorSmoke(p, g);
      assert.equal(g.smokeHitsRightWall, size.kangL === 4.2);
      if (g.smokeHitsRightWall) {
        assert.ok(g.warnings.some(w => w.includes('烟气动画已暂停')));
        const fitted = { ...p, roomL: 4.6 };
        const recovered = derive(fitted);
        assert.equal(recovered.kangL, size.kangL);
        assert.deepEqual(recovered.kangX0, g.kangX0);
        assert.equal(recovered.smokeHitsRightWall, false);
        assertOutdoorSmoke(fitted, recovered);
        refitted++;
      }
      checked++;
    }
    assert.equal(checked, 210);
    assert.equal(refitted, 30);
  }
});

for (const [flueType, name] of [['huidong', '回洞式'], ['zhidong', '直洞式'], ['huadong', '花洞式']]) {
  test(`${name}室外灶 210 组停火通风：原房长拦截 30 组穿墙路径，4.6 m 全部贯通`, () => {
    let checked = 0, blocked = 0;
    for (const size of sizeRegressionCases()) {
      if (size.flueType !== flueType) continue;
      const p = { ...DEFAULTS, ...size, stovePos: 'out' };
      const larger = { ...p, roomL: 4.6 };
      const fitted = derive(larger), original = derive(p);
      assert.equal(fitted.ventHitsRightWall, false);
      assertVentPath(fitted, larger.chimH);
      const { pts } = fitted.ventFlow[0];
      const hits = box => pts.slice(1).some((b, i) => crossesBox(pts[i], b, box, 1e-9));
      const walls = roomObstacles(larger, fitted);
      assert.ok(![...walls.leftWall, ...walls.ceiling, walls.rightWall].some(hits));

      // 室外灶贴左墙定位。把同一条实际通路与原房间的墙体相交，独立判定是否该暂停。
      assert.equal(original.cleanX, fitted.cleanX);
      assert.deepEqual(original.chimOutlet, fitted.chimOutlet);
      const { leftWall, ceiling, rightWall } = roomObstacles(p, original);
      assert.ok(![...leftWall, ...ceiling].some(hits));
      const collision = hits(rightWall);
      assert.equal(collision, size.kangL === 4.2);
      assert.equal(original.ventHitsRightWall, collision);
      if (collision) {
        assert.deepEqual(original.ventFlow, []);
        assert.ok(original.warnings.some(w => w.includes('通风动画已暂停')));
        blocked++;
      } else {
        assertVentPath(original, p.chimH);
        assert.deepEqual(original.ventFlow[0].pts, pts);
      }
      checked++;
    }
    assert.equal(checked, 210);
    assert.equal(blocked, 30);
  });
}

test('进火口与炕洞没有重叠净空时提示调整尺寸', () => {
  const p = { ...DEFAULTS, flueType: 'huidong', kangW: 1.2, wallT: 0.37, stoveW: 1.2, chimIn: 0.26 };
  const g = derive(p);
  assert.ok(g.portZ0 > g.inZ1);
  assert.equal(g.smokeRoutes.length, 0);
  assert.ok(g.warnings.some(w => w.includes('没有贯通净空')));
  assert.equal(g.smokePauseReason, '进火口没有贯通净空');
  assert.equal(g.ventPauseReason, '');
  assert.equal(compute(p, g).checks.find(c => c.title === '进出烟口净空').level, 'warn');
  assertVentPath(g, DEFAULTS.chimH);
  const long = { ...p, stovePos: 'out', kangL: 4.2 };
  const blocked = derive(long);
  assert.equal(blocked.smokeHitsRightWall, false, '点火已被进火口阻断');
  assert.equal(blocked.ventHitsRightWall, true, '清扫口起始的通风仍须独立检查右墙');
  assert.deepEqual(blocked.ventFlow, []);
  assertVentPath(derive({ ...long, roomL: 4.6 }), p.chimH);
});

test('出烟口与找坡垫层相接或重叠时，两种动画都暂停，恢复净空后两者都能通过', () => {
  const params = { kangL: 3.5, roomL: 5, wallT: 0.25, slope: 0.02 };
  // 回洞往返共 6m，底面抬升 120mm，出烟口上檐在板底下 50mm。
  for (const flueH of [0.16, 0.17]) {
    const { g, checks } = design({ ...params, flueH });
    assert.ok(g.yFlueMax >= g.outTop - 1e-9);
    assert.deepEqual(g.smokeRoutes, []);
    assert.deepEqual(g.ventFlow, []);
    assert.equal(g.smokePauseReason, '出烟口没有贯通净空');
    assert.equal(g.ventPauseReason, g.smokePauseReason);
    assert.equal(checks.find(c => c.title === '进出烟口净空').value, g.smokePauseReason);
  }
  const { g, p } = design({ ...params, flueH: 0.18 });
  assert.equal(g.smokePauseReason, '');
  assert.equal(g.ventPauseReason, '');
  assertSmokeRoutes(g, p.chimH);
  assertVentPath(g, p.chimH);
});

test('原堵塞的六组花洞式保留清扫口全宽，调高烟囱后仍可排出', () => {
  for (const [wallT, widths] of [[0.16, [1.2, 1.8, 2]], [0.36, [1.6, 1.8, 2.6]]]) {
    for (const kangW of widths) for (const chimH of [4.2, 5.8]) {
      const g = derive({ ...DEFAULTS, flueType: 'huadong', kangL: 1.4, kangW, wallT, chimH });
      assertVentPath(g, chimH);
      const door = g.boxes.find(b => b.id === 'cleanout');
      const front = g.channels.at(-1);
      const row = g.boxes.filter(b => b.id.startsWith(`baffle${front.i}_`));
      assert.equal(row.length, wallT === 0.16 ? 2 : 1);
      for (const [i, brick] of row.entries()) {
        assert.ok(Math.abs(brick.x1 - brick.x0 - 0.12) < 1e-8);
        if (i > 0) assert.ok(row[i - 1].x1 < brick.x0, '交错挡砖之间应有转弯空间');
        if (brick.z1 > front.zc + 1e-8) {
          assert.ok(brick.x1 <= door.x0 + 1e-8 || brick.x0 >= door.x1 - 1e-8, '门后净宽应全部畅通');
        }
      }
      assert.equal(g.ventFlow[0].pts[0][0], g.cleanX, '气流可从门中心进入');
    }
  }
});

test('烟囱总高独立校验，屋脊高差与一氧化碳风险在室内外均待确认', () => {
  for (const stovePos of ['in', 'out']) {
    for (const chimH of [3.4, 3.5, 4.2]) {
      const { checks } = design({ stovePos, chimH });
      const site = checks.filter(c => c.level === 'site');
      assert.deepEqual(site.map(c => c.title), ['烟囱口与屋脊高差', '一氧化碳风险（灶台位置）']);
      assert.equal(checks.find(c => c.title === '烟囱总高').level, chimH < 3.5 ? 'warn' : 'ok');
      assert.equal(checks.find(c => c.title === '房间需热量').level, 'info');
    }
  }
});

test('2.4 m 房间的右墙越界量同步出现在参数提醒、校验和四张图纸', () => {
  const { p, g, checks } = design({ roomL: 2.4 });
  const warning = '炕体超出房间右墙 900 mm';
  assert.equal(g.kangX1, 3.3);
  assert.deepEqual(g.layoutWarnings, [warning]);
  assert.ok(g.warnings.includes(warning));
  const layout = checks.find(c => c.title === '平面布局边界');
  assert.equal(layout.level, 'warn');
  assert.equal(layout.value, warning);
  for (const draw of [planSVG, sectionASVG, sectionBSVG, axonSVG]) {
    assert.ok(draw(p, g).includes(warning));
  }
});

test('贴墙和室外部件位置合法，进深越界和右侧烟囱分别报告', () => {
  for (const params of [{}, {roomL: 3.3}, {autoKang: true, roomL: 2.4},
    {autoKang: true, stovePos: 'out'}, {autoKang: true, stovePos: 'out', flueType: 'zhidong'}]) {
    const { g, checks } = design(params);
    assert.deepEqual(g.layoutWarnings, []);
    assert.equal(checks.find(c => c.title === '平面布局边界').level, 'ok');
  }
  const { g } = design({ roomL: 2.4, roomW: 2.2, kangW: 2.6, flueType: 'zhidong' });
  assert.deepEqual(g.layoutWarnings, [
    '炕体超出房间右墙 900 mm', '炕体超出房间前沿 400 mm', '烟囱外壁超出房间右墙 1240 mm',
  ]);
  for (const warning of g.layoutWarnings) assert.ok(g.flowPauseReason.includes(warning));
  const deeper = derive({ ...DEFAULTS, roomL: 2.4, roomW: 3.3, kangW: 2.6, flueType: 'zhidong' });
  assert.equal(deeper.flowPauseReason, deeper.rightWallPauseReason);
  assert.deepEqual(deeper.smokeRoutes, []);
  assert.deepEqual(deeper.ventFlow, []);
});

test('窗宽超出后墙时按居中位置提示两侧越界，不影响烟气和通风', () => {
  const params = { roomL: 2.4, autoKang: true };
  assert.deepEqual(design({ ...params, windowW: 2.4 }).g.layoutWarnings, []);
  const { p, g, checks } = design({ ...params, windowW: 3 });
  assert.deepEqual(g.layoutWarnings, ['窗户超出房间左墙 300 mm', '窗户超出房间右墙 300 mm']);
  assert.equal(checks.find(c => c.title === '平面布局边界').level, 'warn');
  assertSmokeRoutes(g, p.chimH);
  assertVentPath(g, p.chimH);
});

test('灶高及炕前活动空间正好在上下限时，忽略分层尺寸的浮点误差', () => {
  for (const [flueH, slabT, plasterT, height] of [[0.35, 0.06, 0.04, 400], [0.45, 0.15, 0.05, 600]]) {
    const { g, checks } = design({ roomW: 2.4, kangW: 1.8, insT: 0.06, flueH, slabT, plasterT });
    assert.ok(!g.warnings.some(w => w.includes('活动空间不足')));
    const stove = checks.find(c => c.title === '灶台高度');
    assert.equal(stove.value, height + ' mm');
    assert.equal(stove.level, 'ok');
  }
  assert.ok(design({ roomW: 2.3, kangW: 1.8 }).g.warnings.some(w => w.includes('活动空间不足')));
});

test('烟囱外壁贴右墙时可通行，实际越界时两种动画一起暂停', () => {
  const p = { ...DEFAULTS, flueType: 'zhidong', roomL: 3.64 };
  const flush = derive(p);
  assert.ok(Math.abs(flush.chimX1 - p.roomL) < 1e-9);
  assert.equal(flush.rightWallPauseReason, '');
  assertSmokeRoutes(flush, p.chimH);
  assertVentPath(flush, p.chimH);
  const slight = derive({ ...p, roomL: p.roomL - 0.0002 });
  assert.equal(slight.rightWallPauseReason, '烟囱外壁超出房间右墙 不足 1 mm');
  assert.deepEqual(slight.smokeRoutes, []);
  assert.deepEqual(slight.ventFlow, []);
});

test('炕体贴房间前沿时动画可运行，越界不足 1 mm 时也提示并暂停', () => {
  const p = { ...DEFAULTS, roomL: 6, roomW: 2.2, kangW: 2.2 };
  const flush = derive(p);
  assert.equal(flush.flowPauseReason, '');
  assertSmokeRoutes(flush, p.chimH);
  assertVentPath(flush, p.chimH);
  const beyond = derive({ ...p, kangW: 2.2002 });
  assert.equal(beyond.flowPauseReason, '炕体超出房间前沿 不足 1 mm');
  assert.deepEqual(beyond.smokeRoutes, []);
  assert.deepEqual(beyond.ventFlow, []);
});

test('默认方案停止添火约 11 小时降至 25℃，原定次日点火不延长保温', () => {
  const { sim, forecast } = design();
  // 原计划次日 6 时再点火，日曲线始终高于 25℃。独立停火对照约在次日 7:03 越过阈值。
  assert.ok(sim.statK.min > 25);
  assert.ok(Math.abs(forecast.burn.holdH - 11.05) < 1 / 60);
  assert.equal(forecast.burn.holdAllDay, false);
});

test('末次烧火跨过午夜时，从次日 1 时停火后计时', () => {
  const { forecast } = design({ burns: 1, burnH: 8, feedKg: 15 });
  assert.ok(Math.abs(forecast.burn.holdH - 8.15) < 1 / 60);
  assert.equal(forecast.burn.holdAllDay, false);
});

// 由第 4 天各分钟的蓄热量变化和散热反算总供热量。第 0 分钟仅有末值，单独补入。
function assertDailyEnergy({ p, sim: s, econ }) {
  const stored = (s.Tk.at(-1) - s.Tk[0]) * s.Ckang + (s.Tr.at(-1) - s.Tr[0]) * s.Croom;
  const lost = s.Tr.slice(0, -1).reduce((sum, temp, i) => {
    const outdoor = p.outdoorT + p.outSwing * Math.cos(((i + 1) / 60 - 14) / 24 * 2 * Math.PI);
    return sum + s.UA * (temp - outdoor) * 60;
  }, 0);
  const first = s.fire[0] * (s.QkW + s.QstoveW) * 60;
  assert.ok(Math.abs((stored + lost + first) / 1e6 - econ.E_give_day) < 1e-8);
}

test('燃烧时段重叠或跨午夜时，每批燃料在模拟中的供热量与每日估算一致', () => {
  for (const burns of [1, 2, 3, 4]) for (const burnH of [0.5, 3, 5, 6, 7.5, 8]) {
    const result = design({ burns, burnH, outSwing: 0 });
    const { sim: s, checks } = result;
    assert.equal(s.fire.reduce((sum, load) => sum + load, 0), burns * burnH * 60);
    const overlap = burns === 3 && burnH > 6 || burns === 4 && burnH > 5;
    assert.equal(checks.some(c => c.title === '燃烧时段重叠'), overlap);
    assertDailyEnergy(result);
  }
});

test('低投料时夜间室温可低于室外日均温，模型无额外热源', () => {
  const result = design({ feedKg: 0.5, outSwing: 12 });
  const { sim, p, forecast } = result;
  assert.ok(sim.statR.min < p.outdoorT);
  assert.ok(sim.statR.min >= p.outdoorT - p.outSwing);
  assertDailyEnergy(result);
  assert.deepEqual(forecast.cold.curve[0], [0, forecast.cold.startT, p.indoorT - 3]);
});

test('室内外设计温度相等时需热量和按需燃料为零，实际投料费用保留', () => {
  const { heat, econ, forecast } = design({ indoorT: 10, outdoorT: 10 });
  assert.equal(heat.Qneed, 0);
  assert.equal(econ.kgNeedDay, 0);
  assert.equal(econ.seasonFuelCost, 0);
  assert.equal(econ.balance, null);
  assert.equal(forecast.fuel.costSeason, 750);
  assert.equal(design({ indoorT: 10, outdoorT: 9.5 }).heat.dT, 0.5);
});

test('连续多次燃烧的升温预测只取末次时段，并计入投料后第 1 分钟', () => {
  for (const burnH of [0.5, 3, 6]) {
    const { sim, forecast } = design({ burns: 3, burnH });
    const start = 18 * 60;
    const peak = Math.max(...sim.Tk.slice(start, start + burnH * 60));
    assert.equal(forecast.burn.peakT, peak);
    assert.equal(forecast.burn.riseK, peak - sim.Tk[start - 1]);
  }
});

test('停火时不足 25℃ 为零，满 24 小时仍达标则报告下限', () => {
  const cold = design({ feedKg: 0.5 }).forecast.burn;
  assert.equal(cold.holdH, 0);
  assert.equal(cold.holdAllDay, false);
  const hot = design({ feedKg: 40 }).forecast.burn;
  assert.equal(hot.holdH, 24);
  assert.equal(hot.holdAllDay, true);
});

test('室外 −22℃、室外灶、每天一次，目标 35℃ 超出上限时返回试算均温并保留投料', () => {
  for (const feedKg of [10, 7.5, 40]) {
    const r = design({ outdoorT: -22, stovePos: 'out', burns: 1, surfT: 35, feedKg });
    const result = matchFuel(r.p, r.g, r);
    const atLimit = compute({ ...r.p, feedKg: 40 }, r.g).sim.statK.avg;
    assert.equal(result.matched, false);
    assert.equal(result.feedKg, 40);
    assert.ok(Math.abs(result.avgT - atLimit) < 1e-9);
    assert.equal(result.avgT.toFixed(1), '29.5');
    assert.equal((r.p.surfT - result.avgT).toFixed(1), '5.5');
    assert.equal(r.p.feedKg, feedKg);
  }
});

test('可达时取最接近目标的投料档位，包括可达范围内的 40 kg 档', () => {
  for (const [params, expectedKg] of [
    [{ stovePos: 'out' }, 12],
    [{ stovePos: 'out', burns: 1, outdoorT: -25, surfT: 27 }, 40],
  ]) {
    const r = design(params);
    const result = matchFuel(r.p, r.g, r);
    assert.equal(result.matched, true);
    assert.equal(result.feedKg, expectedKg);
    const applied = compute({ ...r.p, feedKg: expectedKg }, r.g);
    assert.ok(Math.abs(result.avgT - applied.sim.statK.avg) < 1e-9);
  }
});
