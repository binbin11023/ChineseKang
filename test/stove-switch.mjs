// node test/stove-switch.mjs   使用本地离线包和 Chrome，可用 CHROME_PATH 指定浏览器。
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { sizeRegressionCases } from './sizes.mjs';

async function checkSize(size) {
  const scene = window.__kang.scene3d;
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const requireThat = (ok, message) => {
    if (!ok) throw new Error(JSON.stringify(size) + ' ' + scene.state.season + ' ' + scene.p.stovePos + ' ' + message);
  };
  const setField = (key, value) => {
    const input = document.querySelector(`[data-key="${key}"] select, [data-key="${key}"] input[type=number]`);
    if (input.value === String(value)) return;
    input.value = String(value);
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const waitForLayout = async stovePos => {
    const start = performance.now();
    while (scene.g.stoveOut !== (stovePos === 'out') || scene.g.kangL !== size.kangL ||
           scene.g.kangW !== size.kangW || scene.p.flueType !== size.flueType ||
           Math.abs(scene.g.inX0 - scene.g.kangX0 - size.wallT) > 1e-8 ||
           scene.p.roomL !== 4.6 || scene.p.roomW !== 3.3) {
      requireThat(performance.now() - start < 10000, '表单切换后场景尺寸未更新');
      await frame();
    }
    await frame();
  };
  const setStove = async pos => {
    setField('stovePos', pos);
    await waitForLayout(pos);
  };

  // 炕长固定。室内灶占 0.9 m，直洞式和花洞式的烟囱还在炕右侧占 0.34 m。
  const warnings = [];
  if (size.kangL === 4.2) {
    warnings.push('炕体超出房间右墙 500 mm');
    if (size.flueType !== 'huidong') warnings.push('烟囱外壁超出房间右墙 840 mm');
  }
  function checkState(expected, smoke) {
    const details = [...document.querySelectorAll('#geomWarn li')].map(li => li.textContent);
    const right = details.filter(line => line.includes('房间右墙'));
    requireThat(right.length === expected.length && expected.every(w => right.includes(w)), details.join('、'));
    const note = document.querySelector('#canvasNote').textContent;
    requireThat(note.includes(scene.g.stoveOut ? '室外灶' : '室内灶'), note);
    const paused = expected.length > 0;
    requireThat(scene.state.fire === smoke && scene.flow.visible === (smoke && !paused) &&
      scene.vent.visible === (!smoke && !paused), '粒子显示状态错误');
    if (paused) {
      requireThat(expected.every(w => note.includes(w)) &&
        note.includes(smoke ? '烟气动画已暂停' : '通风动画已暂停'), note);
      requireThat(!scene.flowPts.length && !scene.ventPts.length &&
        !scene.flow.children.length && !scene.vent.children.length &&
        scene.smoke.every(sp => sp.material.opacity === 0), '越界时仍有粒子');
    } else {
      requireThat(!/房间右墙|已暂停/.test(note) && !details.some(w => w.includes('已暂停')), note);
      requireThat(scene.flowPts.length && scene.ventPts.length, '恢复后缺少粒子');
    }
  }

  async function checkOutlet(smoke) {
    const g = scene.g;
    const particles = smoke ? scene.flowPts : scene.ventPts;
    const top = scene.chimTop;
    requireThat(top.y === scene.p.chimH && Math.abs(top.x - (g.chimInX0 + g.chimInX1) / 2) < 1e-8 &&
      Math.abs(top.z - (g.chimInZ0 + g.chimInZ1) / 2) < 1e-8, '筒口坐标错误');
    // 每条独立路线跟踪一个粒子，从路程零点加速跑完整圈。每帧最多前进半个烟囱竖段。
    const samples = [...new Map(particles.map(p => [p.segs, p])).values()];
    requireThat(samples.length === (smoke ? (g.chimLeft ? g.nCh / 2 : g.nCh) : 1), '粒子路线条数错误');
    for (const p of samples) {
      const first = p.segs[0].a;
      requireThat(smoke ? first.x > g.fbX0 && first.x < g.fbX1 && first.y > g.grateY &&
        first.y < g.fireboxTop && first.z > g.fbZ0 && first.z < g.fbZ1 :
        first.x === g.cleanX && first.z > g.kangZ1, '起点不在灶膛或清扫口');
      requireThat(p.segs.every(({ a, d }, i) => Number.isFinite(d) && d > 0 &&
        (!i || a.equals(p.segs[i - 1].b))) && p.segs.at(-1).b.equals(top), '路径中断或终点偏离筒口');
      const shaft = p.segs.at(-1);
      requireThat(shaft.a.x === top.x && shaft.a.z === top.z && shaft.a.y < top.y, '末段未沿烟囱上升');
      p.off = 0;
      p.speed = Math.min(p.len / 0.25, shaft.d / 0.1);
    }
    const beforeChimney = new Set();
    const rising = new Set();
    const pending = new Set(samples);
    const start = performance.now();
    while (pending.size) {
      await frame();
      for (const p of pending) {
        const pos = p.sp.position;
        requireThat(pos.toArray().every(Number.isFinite), '粒子坐标出现非有限值');
        if (pos.x !== top.x || pos.z !== top.z) beforeChimney.add(p);
        else if (pos.equals(top)) {
          requireThat(rising.has(p), '粒子未经过烟道并沿烟囱上升到筒口');
          pending.delete(p);
        } else if (beforeChimney.has(p) && pos.y > p.segs.at(-1).a.y && pos.y < top.y) {
          rising.add(p);
        }
      }
      requireThat(performance.now() - start < 5000, '粒子未到达筒口');
    }
  }

  setField('roomL', 4.6);
  setField('roomW', 3.3);
  for (const [key, value] of Object.entries(size)) setField(key, value);
  await setStove('out');
  for (const season of ['winter', 'summer']) {
    document.querySelector(`#seasonSel [data-season=${season}]`).click();
    await frame();
    const smoke = season === 'winter';
    checkState([], smoke);
    await setStove('in');
    checkState(warnings, smoke);
    await setStove('out');
    checkState([], smoke);
    await checkOutlet(smoke);
  }
  return warnings.length > 0;
}

async function checkFlue(browser, flueType) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(new URL('../index.html', import.meta.url).href);
  await page.waitForFunction(() => window.__kang?.scene3d.renderer.info.render.triangles > 0);
  await page.evaluate(() => {
    document.querySelector('#btnXray').click();
    const { renderer } = __kang.scene3d;
    renderer.setPixelRatio(0.1);
    renderer.shadowMap.enabled = false;
  });
  let tested = 0, paused = 0;
  for (const size of sizeRegressionCases()) {
    if (size.flueType !== flueType) continue;
    if (await page.evaluate(checkSize, size)) paused++;
    tested++;
    if (tested % 30 === 0) console.log(flueType, { tested, paused });
  }
  assert.equal(tested, 210);
  assert.equal(paused, 30);
  assert.deepEqual(errors, []);
  await context.close();
}

const browser = await puppeteer.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  await Promise.all(['huidong', 'zhidong', 'huadong'].map(flueType => checkFlue(browser, flueType)));
  console.log('630 组均通过：冬季点火和停火通风分别往返切换，室内各暂停 90 组，切回室外各有 630 组到达筒口。');
} finally {
  await browser.close();
}
