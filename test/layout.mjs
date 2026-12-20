import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULTS, derive } from '../src/geom.js';
import { doorPoint, toLocal, toRoom } from '../src/layout.js';
import { planSVG, sectionASVG, sectionBSVG, axonSVG } from '../src/draw.js';
import { importDesign } from '../src/params.js';
import { compute } from '../src/calc.js';
import { simplePlan, plainIssue } from '../src/ui/quickPlan.js';
import { summaryData } from '../src/ui/quickResult.js';

const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-8, `${value} ≠ ${expected}`);
const sides = ['back', 'front', 'left', 'right'];
const drawings = [planSVG, sectionASVG, sectionBSVG, axonSVG];

test('原有方案的居中窗、右墙房门、灶口方向和热工结果保持一致', () => {
  const params = { ...DEFAULTS };
  for (const key of ['kangWall', 'stoveSide', 'stoveFacing', 'windowWall', 'windowOffset', 'doorWall', 'doorOffset', 'doorW']) {
    delete params[key];
  }
  assert.deepEqual(importDesign(JSON.stringify({ params })), DEFAULTS);
  const { layout: f } = derive(params);
  near(f.window.x0, 1.05);
  near(f.window.x1, 2.55);
  near(f.door.x0, 3.6);
  near(f.door.z0, 2.15);
  near(f.door.z1, 3.05);
  assert.equal(f.facingName, '前墙');
  const base = compute(DEFAULTS, derive(DEFAULTS));
  for (const kangWall of sides) {
    const p = { ...DEFAULTS, kangWall, stoveSide: 'right' };
    const r = compute(p, derive(p));
    near(r.heat.Qneed, base.heat.Qneed);
    near(r.sim.statK.avg, base.sim.statK.avg);
    near(r.cost.total, base.cost.total);
  }
});

test('96 种靠墙、灶台、灶口与烟道组合，非方形房间中正逆变换和图纸一致', () => {
  let count = 0;
  for (const kangWall of sides) for (const stoveSide of ['left', 'right']) {
    for (const stovePos of ['in', 'out']) for (const stoveFacing of ['front', 'side']) {
      for (const flueType of ['huidong', 'zhidong', 'huadong']) {
        const p = { ...DEFAULTS, roomL: 4.5, roomW: 3.8, autoKang: true, kangWall, stoveSide, stovePos, stoveFacing, flueType };
        const g = derive(p), f = g.layout;
        const sideways = ['left', 'right'].includes(kangWall);
        near(f.roomL, sideways ? p.roomW : p.roomL);
        near(f.roomW, sideways ? p.roomL : p.roomW);
        near(g.kangL, Math.min(4.2, f.roomL - (g.stoveOut ? 0 : p.stoveL) - (g.chimLeft ? 0 : g.chimOuter)));
        for (const x of [0, f.roomL]) for (const z of [0, f.roomW]) {
          const [a,b] = toRoom(f,x,z);
          near(Math.min(Math.abs(a), Math.abs(a - p.roomL)), 0);
          near(Math.min(Math.abs(b), Math.abs(b - p.roomW)), 0);
          const [u,v] = toLocal(f,a,b);
          near(u,x);
          near(v,z);
        }
        const [x,z] = toRoom(f, g.kangX0, 0);
        near(({back: z, front: p.roomW-z, left: x, right: p.roomL-x})[kangWall], 0);
        const door = g.boxes.find(b => b.id === 'fireDoor');
        if (stoveFacing === 'side') near(door.x0, g.stoveX0 - 0.012);
        else near(door.z1, g.stoveZ1 + 0.012);
        const svg = planSVG(p,g);
        assert.ok(svg.includes(f.summary));
        assert.match(svg, /data-opening="window"/);
        assert.match(svg, /data-opening="door"/);
        assert.doesNotMatch(svg, /NaN|Infinity|undefined|(?:width|height)="-/);
        const simple = simplePlan(p, g);
        assert.ok(simple.includes(`火炕靠${f.kangWallName}，灶在${f.stoveWallName}一侧`));
        assert.doesNotMatch(simple, /NaN|Infinity|undefined|(?:width|height)="-/);
        count++;
      }
    }
  }
  assert.equal(count, 96);
});

test('简易方案与下载图片使用相同的询价清单，烟道越界时不展示估算温度', () => {
  const p = { ...DEFAULTS, roomL: 2.4 };
  const g = derive(p), r = compute(p, g);
  const data = summaryData({ p, g, r });
  assert.deepEqual(data.pending, r.bom.filter(i => i.included && i.price === null).map(i => i.name));
  assert.ok(g.smokePauseReason);
  assert.doesNotMatch(data.temperatures, /℃/);
  assert.ok(data.issues.some(issue => issue.includes('超出') && issue.includes('厘米')));
  assert.equal(plainIssue('间距 50~100mm，当前 72.5 mm'), '间距 5～10 厘米，当前 7.25 厘米');
});

test('指定门窗固定在实际墙面，转向和镜像后洞口不被墙板覆盖，门扇向内开', () => {
  for (const kangWall of sides) for (const stoveSide of ['left', 'right']) for (const wall of sides) {
    const p = { ...DEFAULTS, roomL: 5.2, roomW: 4.1, kangWall, stoveSide,
      doorWall: wall, doorOffset: 0.4, doorW: 1.1, windowWall: wall, windowOffset: -0.6 };
    assert.deepEqual(importDesign(JSON.stringify({params:p})), p);
    const {layout:f, roomWalls} = derive(p);
    const horizontal = wall === 'back' || wall === 'front';
    const length = horizontal ? p.roomL : p.roomW;
    near(f.door.roomStart, length - p.doorW - p.doorOffset);
    near(f.window.roomStart, (length - p.windowW) / 2 + p.windowOffset);
    for (const o of [f.door, f.window]) {
      const [x,z] = toRoom(f, (o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2);
      near(horizontal ? x : z, o.roomStart + o.width / 2);
      near(horizontal ? z : x, ({back:0, front:p.roomW, left:0, right:p.roomL})[wall]);
      for (const b of roomWalls[o.localWall]) {
        assert.ok(b.z1 <= o.start || b.z0 >= o.end || b.y1 <= o.y0 || b.y0 >= o.y1);
      }
    }
    const [x,z] = toRoom(f,...doorPoint(f.door,Math.PI/2));
    near(({back:z, front:p.roomW-z, left:x, right:p.roomL-x})[wall], p.doorW);
  }
});

test('按实际方位报告越界，门窗冲突和灶口被挡同时反映到校验与四张图纸', () => {
  for (const [patch, messages] of [
    [{ kangWall:'left', stoveSide:'right', roomL:4.5, roomW:2.4 }, ['炕体超出房间前沿 900 mm']],
    [{ kangWall:'front', roomL:2.4, roomW:2.2, kangW:2.6 }, ['炕体超出房间左墙 900 mm','炕体超出房间后沿 400 mm']],
    [{ doorWall:'back', windowWall:'back', doorOffset:0.9 }, ['后墙房门开启范围与炕体重叠','后墙房门开启范围与窗户重叠']],
    [{ windowWall:'left', windowOffset:-1.35, doorWall:'front', doorOffset:3.5 }, ['窗户超出房间后沿 450 mm','房门超出房间左墙 800 mm']],
    [{ roomL:3.3, stoveFacing:'side', stoveSide:'right' }, ['灶口紧贴右墙，开口受阻']],
  ]) {
    const p = {...DEFAULTS, ...patch}, g = derive(p);
    assert.deepEqual(g.layoutWarnings, messages);
    const check = compute(p,g).checks.find(c => c.title === '平面布局边界');
    assert.equal(check.level, 'warn');
    for (const message of messages) {
      assert.ok(check.value.includes(message));
      for (const draw of drawings) assert.ok(draw(p,g).includes(message));
    }
  }
});
