// 先启动本地服务。复用截图工具的可选依赖 puppeteer-core，可用 CHROME_PATH 指定浏览器。
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { heatRamp, heatScalePosition } from '../src/textures.js';

const url = process.argv[2] || 'http://127.0.0.1:8765/';
const executablePath = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find(path => path && existsSync(path));
assert.ok(executablePath, '请用 CHROME_PATH 指定 Chrome 或 Edge');
const browser = await puppeteer.launch({
  executablePath, headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const downloads = await mkdtemp(join(tmpdir(), 'kang-ui-'));
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.setViewport({width: 1440, height: 900});
  await page.goto(url);
  await page.waitForFunction(() => window.__kang?.scene3d.renderer.info.render.triangles > 0);
  const click = selector => page.click(selector);
  const check = async (predicate, message) => assert.ok(await page.evaluate(predicate), message);
  const flues = [['huidong', '回洞式'], ['zhidong', '直洞式'], ['huadong', '花洞式']];
  const setNumber = async (key, value) => {
    const input = `[data-key=${key}] input[type=number]`;
    if (await page.$eval(input, el => el.valueAsNumber) === value) return;
    await page.$eval(input, el => el.select());
    await page.keyboard.type(String(value));
    await page.keyboard.press('Tab');
  };
  const particleLayouts = [
    { stovePos: 'in', height: 4.2, roomL: 3.6 },
    { stovePos: 'in', height: 5.8, roomL: 6 },
    { stovePos: 'out', height: 5.8, roomL: 4.6 },
  ];
  const fitKang = async (type, stovePos, roomL, effect) => {
    await setNumber('kangW', 1.8);
    await setNumber('roomL', 3.6);
    if (await page.$eval('[data-key=stovePos] select', el => el.value) !== stovePos) {
      await page.select('[data-key=stovePos] select', stovePos);
    }
    const indoor = stovePos === 'in';
    const kangL = indoor ? (type === 'huidong' ? 3 : 2.4) : 4.2;
    const expected = indoor
      ? (type === 'huidong' ? '炕体超出房间右墙 300 mm' : '烟囱外壁超出房间右墙 40 mm')
      : '炕体超出房间右墙 600 mm';
    await setNumber('kangL', kangL);
    await page.waitForFunction((stovePos, effect, kangL, expected) => {
      const s = __kang.scene3d;
      const smoke = effect === 'smoke';
      const msg = smoke ? '烟气动画已暂停' : '通风动画已暂停';
      const note = document.querySelector('#canvasNote').textContent;
      return s.g.stoveOut === (stovePos === 'out') && s.g.kangL === kangL && s.p.roomL === 3.6 &&
        s.g.smokeHitsRightWall === s.g.stoveOut && s.g.ventHitsRightWall === s.g.stoveOut &&
        s.state.fire === smoke && !s.flow.visible && !s.vent.visible &&
        !s.flow.children.length && !s.flowPts.length && !s.vent.children.length && !s.ventPts.length &&
        s.smoke.every(sp => sp.material.opacity === 0) && note.includes(msg) && note.includes(expected);
    }, {}, stovePos, effect, kangL, expected);
    await setNumber('roomL', roomL);
    if (indoor) {
      await setNumber('kangW', 2.6);
      await setNumber('roomW', 2.2);
      await page.waitForFunction(effect => {
        const s = __kang.scene3d;
        const reason = '炕体超出房间前沿 400 mm';
        const note = document.querySelector('#canvasNote').textContent;
        return !s.g.stoveOut && s.p.roomL === 6 && s.p.roomW === 2.2 && s.g.kangW === 2.6 &&
          s.g.flowPauseReason === reason && document.querySelector('#geomWarn').textContent.includes(reason) &&
          note.includes(reason) && note.includes(effect === 'smoke' ? '烟气动画已暂停' : '通风动画已暂停') &&
          !s.flow.visible && !s.vent.visible && !s.flowPts.length && !s.ventPts.length &&
          s.smoke.every(sp => sp.material.opacity === 0);
      }, {}, effect);
      await setNumber('roomW', 3.3);
    }
  };

  await click('#btnXray');
  // 逐帧跟踪路径时缩小绘制缓冲，避免软件 WebGL 影响采样帧率。
  const pixelRatio = await page.evaluate(() => {
    const { renderer } = __kang.scene3d;
    const ratio = renderer.getPixelRatio();
    renderer.setPixelRatio(0.3);
    return ratio;
  });
  for (const [type, name] of flues) {
    if (await page.$eval('[data-key=flueType] select', el => el.value) !== type) {
      await page.select('[data-key=flueType] select', type);
    }
    for (const {stovePos, height, roomL} of particleLayouts) {
      if (roomL > 3.6) await fitKang(type, stovePos, roomL, 'smoke');
      else await setNumber('kangL', 2.2);
      await setNumber('chimH', height);
      await page.waitForFunction((type, height, stovePos, roomL) => {
        const s = __kang.scene3d;
        return JSON.parse(localStorage.getItem('huokang-designer-v1')).p.flueType === type &&
          s.p.stovePos === stovePos && s.p.roomL === roomL && s.chimTop.y === height && s.flow.visible &&
          s.g.kangL === (roomL === 3.6 ? 2.2 : s.p.kangL) && s.p.roomW === 3.3 && !s.g.flowPauseReason &&
          !document.querySelector('#canvasNote').textContent.includes('已暂停') &&
          s.flowPts.length > 0 && s.flowPts.every(f => f.sp.position.lengthSq() > 0);
      }, {}, type, height, stovePos, roomL);
      await check(() => __kang.scene3d.flowPts.every(f => Number.isFinite(f.len) && f.len > 0 &&
        Number.isFinite(f.off) && f.segs.every(seg => Number.isFinite(seg.d) && seg.d > 0) &&
        f.sp.position.toArray().every(Number.isFinite)), '烟气粒子坐标与路径长度须有效');
      const samples = await page.evaluateHandle(() => {
        const s = __kang.scene3d;
        if (!s.flowPts.length || !s.flowPts.every(f => f.segs.at(-1).b.equals(s.chimTop))) {
          throw new Error('有烟气粒子路径未接到当前出口');
        }
        s.root.updateWorldMatrix(true, true);
        const walls = [...s.walls.left.children, ...s.walls.right.children, ...s.ceilingMesh.children].map(m => {
          m.geometry.computeBoundingBox();
          return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
        });
        return { walls, particles: s.flowPts.map(f => ({ point: f.sp.position, previous: f.sp.position.clone(), stage: 'start' })) };
      });
      // 调高烟囱后跟踪同一粒子的整圈行程，花洞式在挡砖的厚度中段核对实际位置。
      const reached = await page.waitForFunction(({ particles, walls }, fullTrip) => {
        const { g, chimTop: top } = __kang.scene3d;
        const midX = (g.xA + g.xB) / 2, outletX = g.chimLeft ? g.kangX0 : g.kangX1;
        for (const sample of particles) {
          const { point, previous } = sample;
          if (walls.some(b => b.containsPoint(point))) return { collision: point.toArray() };
          if (point.x > g.fbX0 && point.x < g.fbX1 && point.z > g.fbZ0 && point.z < g.fbZ1 &&
              point.y > g.grateY && point.y < g.fireboxTop) sample.stage = 'firebox';
          const inPort = point.z > g.portZ0 && point.z < g.portZ1 && point.y > g.inBot && point.y < g.inTop;
          if (g.stoveOut && sample.stage === 'firebox' && inPort &&
              previous.x <= -g.roomWallT && point.x > -g.roomWallT) sample.stage = 'outerFace';
          if (sample.stage === 'outerFace' && inPort && previous.x <= 0 && point.x > 0) sample.stage = 'innerFace';
          if (sample.stage === (g.stoveOut ? 'innerFace' : 'firebox') && inPort &&
              previous.x <= g.inX0 && point.x > g.inX0) sample.stage = 'inlet';
          const lane = g.channels.find(c => c.z0 < point.z && point.z < c.z1);
          if (sample.stage === 'inlet' && lane) {
            const brick = lane.baffles[0];
            const x = brick ? brick.x : midX;
            if (previous.x <= x && point.x > x && (!brick || Math.abs(point.z - brick.gapZ) < 0.001)) sample.stage = 'lane';
          }
          if (sample.stage === 'lane' && g.chimLeft && previous.x >= midX && point.x < midX &&
              lane && lane.i < g.nCh / 2) sample.stage = 'return';
          const outPort = point.z > g.outZ0 && point.z < g.outZ1 && point.y > g.outBot && point.y < g.outTop;
          if (sample.stage === (g.chimLeft ? 'return' : 'lane') && outPort &&
              (g.chimLeft ? previous.x >= outletX && point.x < outletX : previous.x <= outletX && point.x > outletX)) sample.stage = 'outlet';
          if (g.chimOutside && sample.stage === 'outlet' && outPort &&
              previous.x >= -g.roomWallT && point.x < -g.roomWallT) sample.stage = 'outdoors';
          const rising = previous.x === top.x && previous.z === top.z &&
            previous.y < top.y && top.y - previous.y < 0.15;
          previous.copy(point);
          if (point.equals(top)) {
            if (rising && (!fullTrip || sample.stage === (g.chimOutside ? 'outdoors' : 'outlet'))) return point.y;
            sample.stage = 'start';
          }
        }
        return false;
      }, { timeout: 240000 }, samples, height === 5.8);
      const result = await reached.jsonValue();
      assert.equal(result, height, `${name}点火粒子未从预期出口排出：${JSON.stringify(result)}`);
      console.log(`${name}${stovePos === 'out' ? '室外灶过墙' : '室内灶'}（房长 ${roomL} m）点火：${height === 5.8 ? '同一粒子从灶膛经烟道到达' : '粒子上升至'} ${result.toFixed(3)} m 筒口`);
      await reached.dispose();
      await samples.dispose();
    }
    await setNumber('kangL', 2.4);
    await setNumber('roomL', 3.6);
    await page.select('[data-key=stovePos] select', 'in');
  }
  await click('#seasonSel [data-season=summer]');
  for (const [type, name] of flues) {
    await page.select('[data-key=flueType] select', type);
    for (const {stovePos, height, roomL} of particleLayouts) {
      if (roomL > 3.6) await fitKang(type, stovePos, roomL, 'vent');
      else await setNumber('kangL', 2.2);
      await setNumber('chimH', height);
      await page.waitForFunction((type, height, stovePos, roomL) => {
        const { p, g, vent, ventPts, flow, chimTop } = __kang.scene3d;
        return p.flueType === type && p.stovePos === stovePos && p.roomL === roomL && chimTop.y === height && vent.visible &&
          ventPts.length > 0 && ventPts.every(f => f.sp.position.lengthSq() > 0 && f.segs.at(-1).b.equals(chimTop)) &&
          !flow.visible && !g.flowPauseReason && p.roomW === 3.3 && g.kangL === (roomL === 3.6 ? 2.2 : p.kangL) &&
          document.querySelector('#canvasNote').textContent.includes('蓝色为炕洞通风气流');
      }, {}, type, height, stovePos, roomL);
      const samples = await page.evaluateHandle(() => {
        const s = __kang.scene3d;
        s.root.updateWorldMatrix(true, true);
        const meshes = [s.cleanoutDoor, ...s.groups.kangWall.children, ...s.walls.right.children,
          ...s.walls.left.children, ...s.ceilingMesh.children];
        const solids = meshes.map(m => {
          m.geometry.computeBoundingBox();
          return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
        });
        const particles = s.ventPts.map(f => ({ point: f.sp.position, previous: f.sp.position.clone(), stage: 0 }));
        return { particles, solids };
      });
      // 每个粒子单独记进度，须在同一圈内依次穿过门心、炕洞中段和当前筒口。
      const reached = await page.waitForFunction(({ particles, solids }) => {
        const { g, chimTop } = __kang.scene3d;
        const midX = (g.xA + g.xB) / 2;
        const lane = g.chimLeft ? g.channels[0] : g.channels.at(-1);
        for (const sample of particles) {
          const { point, previous } = sample;
          if (!point.toArray().every(Number.isFinite) || solids.some(s => s.containsPoint(point))) {
            return { invalidPosition: point.toArray() };
          }
          if (previous.z >= g.kangZ1 && point.z < g.kangZ1 &&
              Math.abs(point.x - g.cleanX) < 0.06 && Math.abs(point.y - (g.yFloor + 0.09)) < 0.06) sample.stage = 1;
          if (sample.stage === 1 && Math.abs(point.x - midX) < 0.05 && point.z > lane.z0 &&
              point.z < lane.z1 && point.y > g.yFloor && point.y < g.slabBottom) sample.stage = 2;
          const exitX = g.chimOutside ? -g.roomWallT : g.chimLeft ? g.kangX0 : g.kangX1;
          if (sample.stage === 2 && point.z > g.outZ0 && point.z < g.outZ1 &&
              point.y > g.outBot && point.y < g.outTop &&
              (g.chimLeft ? previous.x >= exitX && point.x < exitX : previous.x <= exitX && point.x > exitX)) sample.stage = 3;
          if (point.equals(chimTop)) {
            if (sample.stage === 3 && previous.x === point.x && previous.z === point.z &&
                previous.y < point.y && point.y - previous.y < 0.05) return point.y;
            sample.stage = 0;
          }
          previous.copy(point);
        }
        return false;
      }, { timeout: 240000 }, samples);
      const result = await reached.jsonValue();
      assert.equal(result, height, `${name}通风粒子位置异常：${JSON.stringify(result)}`);
      console.log(`${name}${stovePos === 'out' ? '室外灶' : '室内灶'}（房长 ${roomL} m）停火通风：同一粒子从清扫口穿过炕洞和出烟口，到达 ${result.toFixed(3)} m 筒口`);
      await reached.dispose();
      await samples.dispose();
    }
    await setNumber('kangL', 2.4);
    await setNumber('roomL', 3.6);
    await page.select('[data-key=stovePos] select', 'in');
  }
  await click('#seasonSel [data-season=winter]');
  await page.evaluate(ratio => __kang.scene3d.renderer.setPixelRatio(ratio), pixelRatio);
  await click('#btnXray');
  await click('#btnReset');

  const matchButton = '[data-key=_match] button';
  const matchMessage = '[data-key=_match] [role=status]';
  await page.select('[data-key=stovePos] select', 'out');
  for (const [key, value] of [['outdoorT', '-22'], ['burns', '1']]) {
    await page.$eval(`[data-key=${key}] input[type=number]`, el => el.select());
    await page.keyboard.type(value);
    await page.keyboard.press('Tab');
  }
  await click(matchButton);
  const limited = await page.$eval(matchMessage, el => el.innerText);
  for (const text of ['上限 40 kg/次', '预测炕面均温 29.5℃', '目标 35℃', '相差约 5.5℃', '已保留原投料量 10 kg/次']) {
    assert.ok(limited.includes(text), limited);
  }
  assert.deepEqual(await page.$$eval('[data-key=feedKg] input', inputs => inputs.map(el => el.valueAsNumber)), [10, 10]);
  await check(() => __kang.state.p.feedKg === 10 && JSON.parse(localStorage.getItem('huokang-designer-v1')).p.feedKg === 10, '试算保留当前方案和存档');
  await page.reload();
  await page.waitForFunction(() => window.__kang?.state.p.outdoorT === -22 && __kang.state.p.feedKg === 10);
  assert.equal(await page.$eval('[data-key=feedKg] input[type=number]', el => el.valueAsNumber), 10);
  await click('#btnReset');
  await page.select('[data-key=stovePos] select', 'out');
  await click(matchButton);
  assert.equal(await page.$eval('[data-key=feedKg] input[type=number]', el => el.valueAsNumber), 12);
  assert.ok((await page.$eval(matchMessage, el => el.innerText)).includes('预测炕面均温 34.8℃'));
  await click('#btnReset');
  console.log('通过：40 kg 上限试算为 29.5℃，原 10 kg 投料刷新后保留，可达方案正常应用');

  await click('#btnHeat');
  const sampleHeat = () => page.evaluate(() => {
    const { scene3d, state } = window.__kang;
    const { renderer, scene, camera, heatMesh } = scene3d;
    renderer.render(scene, camera);
    // 固定取炕面折返端同一位置，直接读取浏览器绘出的像素。
    const point = heatMesh.position.clone().set(state.g.kangL * 0.45, 0, 0);
    heatMesh.localToWorld(point).project(camera);
    const gl = renderer.getContext();
    const pixel = new Uint8Array(4);
    gl.readPixels(Math.floor((point.x + 1) / 2 * gl.drawingBufferWidth),
      Math.floor((point.y + 1) / 2 * gl.drawingBufferHeight), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return {
      mean: state.r.sim.statK.avg, indoor: state.p.indoorT, progress: scene3d.state.heatT,
      label: document.querySelector('#heatNow').textContent,
      marker: parseFloat(document.querySelector('#heatMarker').style.left) / 100,
      rgb: Array.from(pixel.slice(0, 3)),
    };
  });
  const verifyHeat = sample => {
    const temperature = sample.indoor + (sample.mean - sample.indoor) * sample.progress;
    assert.ok(sample.label.includes(Math.round(temperature * 10) / 10 + '℃'), sample.label);
    const position = heatScalePosition(temperature);
    assert.ok(Math.abs(sample.marker - position) < 0.00001, '图例标记应对应当前演示温度');
    const expected = heatRamp(position);
    assert.ok(sample.rgb.every((c, i) => Math.abs(c - expected[i]) < 12),
      `炕面折返端像素 ${sample.rgb} 应接近均温色 ${expected.map(Math.round)}`);
  };
  for (const [kg, mean] of [[2, '10.2'], [12, '40.6']]) {
    await page.$eval('[data-key=feedKg] input[type=number]', el => el.select());
    await page.keyboard.type(String(kg));
    await page.keyboard.press('Tab');
    await page.waitForFunction(value => document.querySelector('#heatNow').textContent ===
      `模拟炕面均温 ${value}℃`, {}, mean);
    const sample = await sampleHeat();
    assert.equal(sample.mean.toFixed(1), mean);
    verifyHeat(sample);
    console.log(`热成像：${kg} kg/次，${mean}℃，炕面采样 RGB(${sample.rgb.join(', ')})`);
  }
  await check(() => document.querySelector('#heatLegend').innerText.includes('沿烟道的局部温差为示意'), '局部温差说明');
  await click('#btnHeatPlay');
  await page.waitForFunction(() => __kang.scene3d.state.heatT > 0.1 && __kang.scene3d.state.heatT < 0.9);
  const duringAnimation = await sampleHeat();
  assert.ok(duringAnimation.progress < 1);
  verifyHeat(duringAnimation);
  await click('#btnHeat');
  await check(() => __kang.scene3d.groups.furniture.visible, '关闭热图应恢复原家具图层');
  await click('#btnReset');

  for (const tab of ['checks', 'bom', 'draw', 'steps', 'season', 'local', 'overview']) {
    await click(`[data-tab="${tab}"]`);
    await check(() => !!document.querySelector('#tabBody h3'), '结果页应有内容');
  }
  await click('#btnFire');
  await check(() => document.querySelector('#canvasNote').textContent.includes('已熄火'), '熄火提示');
  await click('#btnHeat');
  await click('#btnHeatPlay');
  await click('#seasonSel [data-season=summer]');
  await check(() => !__kang.scene3d.state.fire && !__kang.scene3d.state.heat &&
    document.querySelector('#btnHeat').disabled && document.querySelector('#heatLegend').hidden, '夏季停火');
  await click('#seasonSel [data-season=winter]');
  await check(() => !document.querySelector('#btnHeat').classList.contains('on') &&
    document.querySelector('#heatLegend').hidden && document.querySelector('#btnHeatPlay').disabled, '冬季图例');
  await click('[data-layer=slab]');
  await page.select('#preset', 'outdoor');
  await check(() => __kang.state.g.stoveOut && !__kang.scene3d.groups.slab.visible &&
    document.querySelector('[data-layer=slab]').getAttribute('aria-pressed') === 'false', '预设与图层');
  await click('[data-tab=steps]');
  await click('[data-step="17"]');
  await click('#stepDone');
  await click('#stepNext');
  await check(() => __kang.state.step === -1 && document.querySelector('#stepBar').hidden &&
    !__kang.scene3d.groups.slab.visible, '完成教学并恢复图层');
  await click('#btnBuild');
  await page.keyboard.press('Space');
  await check(() => __kang.state.step === 0 && !__kang.state.build.playing &&
    document.querySelector('#btnFire').disabled && !__kang.scene3d.groups.slab.visible, '暂停与初始搭建状态');
  await click('.bb-dot[data-i="6"]');
  await page.select('#preset', 'long');
  await check(() => __kang.scene3d.groups.chimR.visible && !__kang.scene3d.groups.slab.visible, '按新方案恢复搭建进度');
  await click('.bb-dot[data-i="16"]');
  await check(() => __kang.scene3d.state.season === 'summer' && !__kang.scene3d.state.fire, '夏季教学场景');
  await page.keyboard.press('ArrowRight');
  await check(() => __kang.state.step === 17 && !__kang.state.build.playing, '方向键跳步');
  await click('#bbNext');
  await click('#btnBuild');
  await check(() => __kang.state.build.playing && document.querySelector('#bbPlay').textContent.includes('暂停'), '重新进入自动播放');
  await page.waitForFunction(() => __kang.state.step === 1);
  await click('#bbExit');
  console.log('通过：结果页、季节与热成像、预设、教学、搭建和键盘操作');

  await click('#btnReset');
  const roomInput = '[data-key=roomL] input[type=number]';
  await page.evaluate(() => { window.print = () => {}; });
  await click('[data-tab=overview]');
  const cooling = '停火且不再添火，炕面 ≥25℃ 可维持约 11 小时';
  assert.ok((await page.$eval('#tabBody', el => el.textContent)).includes(cooling));
  await click('[data-tab=checks]');
  const defaultSummary = '18 项自动通过 · 0 项需调整 · 2 项需现场确认';
  assert.equal(await page.$eval('#tabBody h3 .tag', el => el.textContent), defaultSummary);
  assert.equal((await page.$$('#tabBody .check.site')).length, 2);
  await click('#btnPrint');
  const defaultPrint = await page.$eval('#printable', el => el.textContent);
  for (const text of [defaultSummary, cooling, '需现场确认 · 烟囱口与屋脊高差', '需现场确认 · 一氧化碳风险']) {
    assert.ok(defaultPrint.includes(text), text);
  }
  await page.$eval(roomInput, el => el.select());
  await page.keyboard.type('2.4');
  await page.keyboard.press('Tab');
  const overrun = '炕体超出房间右墙 900 mm';
  await page.waitForFunction(text => document.querySelector('#geomWarn').textContent.includes(text), {}, overrun);
  assert.ok((await page.$eval('#tabBody .check.warn', el => el.textContent)).includes(overrun));
  const smallSummary = '17 项自动通过 · 1 项需调整 · 2 项需现场确认';
  assert.equal(await page.$eval('#tabBody h3 .tag', el => el.textContent), smallSummary);
  await click('[data-tab=draw]');
  assert.ok((await page.$eval('#drawPlan svg', el => el.textContent)).includes(overrun));
  await click('#btnPrint');
  const smallPrint = await page.$eval('#printable .p-page', el => el.textContent);
  assert.ok(smallPrint.includes(smallSummary) && smallPrint.includes(overrun));
  await click('#btnReset');
  assert.equal(await page.$eval('#geomWarn', el => el.textContent), '');
  console.log('通过：默认方案的现场确认项与停火保温、2.4 米房间越界、图纸和打印摘要');
  await page.$eval(roomInput, el => el.select());
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Tab');
  assert.equal(await page.$eval(roomInput, el => el.value), '3.6');
  await page.$eval(roomInput, el => el.select());
  await page.keyboard.type('4.2');
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('huokang-designer-v1')).p.roomL === 4.2);
  await page.reload();
  await page.waitForFunction(() => window.__kang?.state.p.roomL === 4.2);
  assert.equal(await page.$eval('[data-key="prices.fuelPrice"] input[type=number]', el => el.value), '0.5');
  const slab = await page.evaluateHandle(() => __kang.scene3d.groups.slab);
  await click('.fgroup:last-child summary');
  const priceInput = '[data-key="prices.fuelPrice"] input[type=number]';
  await page.$eval(priceInput, el => el.select());
  await page.keyboard.type('0');
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => __kang.state.r.econ.fuelPrice === 0);
  assert.ok(await page.evaluate(previous => previous === __kang.scene3d.groups.slab, slab), '改价应复用现有模型');
  await slab.dispose();

  const enterPrice = async (key, value) => {
    const selector = '#quoteFields [data-price="' + key + '"]';
    await page.$eval(selector, el => el.select());
    await page.keyboard.type(String(value));
  };
  await click('[data-tab=bom]');
  await check(() => __kang.state.r.cost.unquoted === 2, '默认方案列出待报价的两扇门');
  await click('#editQuotes');
  await enterPrice('transport', 99);
  await click('#quoteCancel');
  await check(() => __kang.state.r.cost.transport === 0, '取消报价应保留原预算');
  await click('#editQuotes');
  for (const [key, price] of [['transport', 125.55], ['brick', 1.83], ['stoveDoor', 66], ['ashDoor', 0]]) await enterPrice(key, price);
  await click('#quoteFields [data-include=summerMat]');
  await click('#quoteForm button[type=submit]');
  await check(() => __kang.state.r.cost.unquoted === 0 && __kang.state.r.cost.transport === 125.55 &&
    __kang.state.p.optionalItems.summerMat === false && __kang.state.p.prices.brick === 1.83, '应用本地报价');
  await page.select('#preset', 'elder');
  await check(() => __kang.state.r.cost.unquoted === 1 && __kang.state.r.bom.some(i => i.key === 'ventCover' && i.qty === 2), '架空层配件');
  await page.select('#preset', 'outdoor');
  await check(() => __kang.state.r.bom.some(i => i.key === 'shelter') && __kang.state.p.prices.brick === 1.83, '切换预设沿用报价');
  await page.reload();
  await page.waitForFunction(() => window.__kang?.state.r.cost.transport === 125.55);
  await check(() => __kang.state.r.cost.unquoted === 0 && __kang.state.p.optionalItems.summerMat === false, '报价与选购状态持久化');

  // 捕获真实浏览器下载，再打开同一弹窗按 Esc，确认不会重复提交。
  const cdp = await page.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', {behavior: 'allowAndName', downloadPath: downloads, eventsEnabled: true});
  const started = [];
  cdp.on('Browser.downloadWillBegin', e => started.push(e));
  const nextFile = () => new Promise((resolve, reject) => {
    const handler = e => {
      if (e.state !== 'completed') return;
      clearTimeout(timer);
      cdp.off('Browser.downloadProgress', handler);
      resolve(readFile(join(downloads, e.guid), 'utf8'));
    };
    const timer = setTimeout(() => {
      cdp.off('Browser.downloadProgress', handler);
      reject(new Error('导出超时'));
    }, 20000);
    cdp.on('Browser.downloadProgress', handler);
  });
  const jsonFile = nextFile();
  await click('#btnExport');
  await click('#exportDlg [value=json]');
  const data = JSON.parse(await jsonFile);
  assert.equal(data.params.stovePos, 'out');
  assert.equal(data.cost, await page.evaluate(() => __kang.state.r.cost.total));
  assert.equal(data.budget.total, data.cost);
  assert.equal(data.budget.transport, 125.55);
  await click('#btnExport');
  await page.keyboard.press('Escape');
  await click('[data-tab=bom]');
  const csvFile = nextFile();
  await click('#saveEstimate');
  const csv = await csvFile;
  assert.ok(csv.includes('"预算合计","","","","","' + data.cost.toFixed(2) + '"'));
  assert.ok(csv.includes('"0.00","未选购"'));
  assert.equal(started.length, 2);
  await click('[data-tab=draw]');
  await click('#drawPlan');
  await check(() => document.querySelector('#drawDlg').open && document.querySelector('#drawDlgBody svg'), '图纸弹窗');
  await page.select('#drawSheet', 'axon');
  await click('#drawZoomIn');
  await check(() => document.querySelector('#drawZoom').textContent === '150%' &&
    document.querySelector('#drawDlgBody').scrollWidth > document.querySelector('#drawDlgBody').clientWidth, '图纸放大与平移范围');
  await click('#drawFit');
  const svgFile = nextFile();
  await click('#drawDlgSave');
  const svg = await svgFile;
  assert.ok(svg.includes('炕体构造分层轴测图') && svg.includes('<polygon'));
  await click('#drawDlgClose');
  assert.equal(started.length, 3);
  await page.evaluate(() => { window.print = () => { document.body.dataset.printed = 'yes'; }; });
  await click('#btnPrint');
  await check(() => document.body.dataset.printed === 'yes' && document.querySelectorAll('#printable .print-sheet svg').length === 4 &&
    document.querySelector('#printable .estimate-table .total .num').textContent === __kang.state.r.cost.total.toFixed(2), '打印图纸和预算');
  console.log('通过：报价、选购、刷新、分项汇总、真实 JSON/CSV/SVG 下载、图纸缩放与打印');

  await page.goto(url + '#tab=unknown&step=bad&season=summer&heat=1');
  await page.waitForFunction(() => window.__kang?.scene3d.state.season === 'summer');
  await check(() => !__kang.scene3d.state.heat && document.querySelector('#heatLegend').hidden, '分享链接状态');
  await page.setViewport({width: 390, height: 844, isMobile: true, hasTouch: true});
  await page.evaluate(() => scrollTo(0, 0));
  await check(() => document.documentElement.scrollWidth <= innerWidth &&
    document.querySelector('#canvas3d').getBoundingClientRect().top < innerHeight, '手机首屏可见模型');
  await page.tap('#paramsToggle');
  assert.ok(await page.$eval(roomInput, el => el.getBoundingClientRect().height > 0));
  await page.tap('#paramsToggle');
  assert.equal(await page.$eval(roomInput, el => el.getBoundingClientRect().height), 0);
  await page.tap('#seasonSel [data-season=winter]');
  await check(() => __kang.scene3d.state.season === 'winter', '触屏切换季节');
  await page.tap('[data-tab=draw]');
  await page.tap('#drawPlan');
  await page.tap('#drawZoomIn');
  await check(() => document.querySelector('#drawDlgBody').scrollWidth > document.querySelector('#drawDlgBody').clientWidth &&
    document.querySelector('#drawDlg').getBoundingClientRect().width <= innerWidth, '手机图纸可放大且弹窗在视口内');
  assert.deepEqual(errors, []);
  console.log('通过：异常链接、手机首屏、触控参数和季节切换；无浏览器错误');
} finally {
  await browser.close();
  await rm(downloads, {recursive: true, force: true});
}
