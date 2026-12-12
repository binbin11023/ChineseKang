// 真实浏览器验证户型、三维编辑、测温和方案快照之间的联动。仅在临时浏览器中构造测试读数。
import assert from 'node:assert/strict';
import { launchBrowser, url } from './browser.mjs';

const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const click = selector => page.click(selector);
  const text = selector => page.$eval(selector, el => el.textContent);
  const input = (selector, value) => page.$eval(selector, (el, value) => {
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
  const ready = () => page.waitForFunction(() => window.__kang?.scene3d?.renderer.info.render.triangles > 0);
  await page.setViewport({width: 1366, height: 768});
  await page.goto(url + '#p=' + encodeURIComponent(JSON.stringify({ roomL: 4.6, roomW: 4, autoKang: true })));
  await ready();
  const fits = () => page.evaluate(() => ['.toolbar', '.stage', '.topbar'].every(selector => {
    const el = document.querySelector(selector);
    return el.scrollWidth <= el.clientWidth;
  }));
  assert.ok(await fits(), '窄桌面应能完整显示工具栏');
  await page.select('#paramJump', '1');
  assert.ok(await page.$eval('[data-key=kangWall]', el => el.closest('details').open &&
    el.getBoundingClientRect().top >= document.querySelector('.pane-head').getBoundingClientRect().bottom));
  await click('[data-jump=bom]');
  assert.ok(await page.$('#estimateTotal'));
  await click('[data-tab=overview]');
  await click('[data-jump=checks]');
  assert.equal(await page.$eval('.check', el => el.classList.contains('ok')), false);
  await click('[data-tab=overview]');
  await click('#btnLayers');
  await click('[data-layer=room]');
  assert.ok(await page.evaluate(() => !__kang.scene3d.floorShadow.visible && !__kang.scene3d.groups.room.visible));
  await click('#showLayers');
  assert.ok(await page.evaluate(() => __kang.scene3d.floorShadow.visible && __kang.scene3d.groups.room.visible));
  await click('#btnLayers');
  await click('#btnExpandView');
  await page.waitForFunction(() => document.querySelector('#canvas3d').clientWidth === innerWidth);
  await click('#btnMeasure');
  await click('[data-dimension=kangL]');
  assert.match(await text('#dimHelp'), /自动适配/);
  await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(() => document.body.classList.contains('expanded-view') &&
    !document.querySelector('#dimensionDialog').open));
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#canvas3d').clientWidth < innerWidth &&
    !document.querySelector('#dimensions').hidden);
  await click('[data-dimension=kangL]');
  console.log('通过：参数定位、概览跳转、恢复图层、放大视图与尺寸弹窗分级退出');
  await input('#dimValue', '2.321');
  await click('#dimensionDialog [type=submit]');
  assert.ok(await page.evaluate(() => document.querySelector('#dimensionDialog').open && __kang.state.p.autoKang));
  await input('#dimValue', '2.35');
  await click('#dimensionDialog [type=submit]');
  assert.ok(await page.evaluate(() => !__kang.state.p.autoKang && __kang.state.g.kangL === 2.35 &&
    document.querySelector('[data-key=kangL] input[type=number]').valueAsNumber === 2.35));
  await click('[data-measure=distance]');
  await click('[data-view=top]');
  await page.waitForFunction(() => !__kang.scene3d.animTarget);
  // 在未被炕和灶占用的地面上取两个已知点，浏览器鼠标坐标存在像素取整。
  const points = await page.evaluate(() => {
    const { scene3d: scene } = __kang;
    const r = scene.renderer.domElement.getBoundingClientRect();
    return [1.5, 2.5].map(x => {
      const v = scene.camera.position.clone().set(x, 0, 3).project(scene.camera);
      return [r.left + r.width * (1 + v.x) / 2, r.top + r.height * (1 - v.y) / 2];
    });
  });
  for (const [x, y] of points) await page.mouse.click(x, y);
  const measured = await text('.dim-status span');
  assert.ok(Math.abs(Number(measured.match(/(\d+) mm/)?.[1]) - 1000) < 30, measured);
  assert.match(measured, /高差 0 mm/);
  await click('#dimClear');
  await click('#dimClose');
  console.log('通过：三维改炕长、非法步长、切换手动、俯视图 1 米地面实测');

  await click('#btnLayout');
  for (const [k, v] of Object.entries({kangWall:'right', stoveSide:'right', stoveFacing:'side', doorWall:'left', windowWall:'back'})) {
    await page.select('[data-key=' + k + '] select', v);
  }
  await page.waitForFunction(() => __kang.state.g.layout.door?.wall === 'left' && __kang.state.g.layout.kangWallName === '右墙');
  await click('#btnMeasure');
  await click('[data-measure=openings]');
  await click('[data-dimension=doorW]');
  await input('#dimValue', '0.8');
  await click('#dimensionDialog [type=submit]');
  assert.match(await text('[data-dimension=doorW]'), /800 mm/);
  await click('#dimClose');
  const initial = await page.evaluate(() => {
    const { p, g, r } = __kang.state;
    const data = [0, 360, 361, 720, 1020, 1439].map(t => {
      const tk = t ? r.sim.Tk[t - 1] : r.sim.startTk;
      const tr = t ? r.sim.Tr[t - 1] : r.sim.startTr;
      return [String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'),
        (tk + 1.5).toFixed(3), (tr - 0.5).toFixed(3)].join(',');
    }).join('\n');
    return { p, data, avg: r.sim.statK.avg, cost: r.cost.total, layout: g.layout.summary };
  });
  assert.equal(initial.p.doorW, 0.8);
  await click('#btnCalibrate');
  await input('#calData', '01:00,20,15\n01:00,30,16');
  assert.ok(await page.$eval('#calSave', el => el.disabled));
  await input('#calData', initial.data);
  assert.match(await text('#calPreview'), /炕面修正 \+1\.5 ℃/);
  assert.match(await text('#calPreview'), /室温修正 -0\.5 ℃/);
  await click('#calSave');
  assert.equal(await page.evaluate(() => __kang.state.r.sim.statK.avg), initial.avg);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  assert.ok((await text('#printable')).includes(initial.layout));
  assert.match(await text('#printable .cal-summary'), /验证 2 条/);
  await page.reload();
  await ready();
  assert.match(await text('#tabBody .cal-summary'), /修正 \+1\.5/);
  console.log('通过：镜像户型与门宽、重复记录校验、两项温差、打印和刷新恢复');

  await click('#btnProjects');
  await input('#projectName', '甲 <A>');
  await click('#projectSave');
  await click('#projectClose');
  await click('#btnMeasure');
  await click('[data-dimension=kangW]');
  await input('#dimValue', '1.65');
  await click('#dimensionDialog [type=submit]');
  await click('#dimClose');
  assert.match(await text('#tabBody .cal-summary'), /参数已改变/);
  await click('#btnCalibrate');
  assert.ok(await page.$eval('#calSave', el => el.disabled));
  await click('#calConfirm');
  await click('#calSave');
  await click('#btnProjects');
  await input('#projectName', '乙');
  await click('#projectSave');
  await click('#projectList li:last-child input[type=checkbox]');
  assert.match(await text('#projectComparison'), /甲 <A>/);
  assert.ok((await text('#projectComparison [data-metric=total]')).includes(initial.cost.toFixed(2)));
  await click('#projectDifferences');
  assert.ok(await page.$('#projectComparison [data-metric=kang]'));
  assert.equal(await page.$('#projectComparison [data-metric=climate]'), null);
  await click('#projectList li:last-child [data-action=open]');
  await click('#projectConfirm');
  assert.deepEqual(await page.evaluate(() => __kang.state.p), initial.p);
  assert.match(await text('#tabBody .cal-summary'), /修正 \+1\.5/);
  await page.setViewport({ width: 360, height: 800, hasTouch: true, isMobile: true });
  await ready();
  assert.ok(await fits(), '手机应能完整显示工具栏');
  await page.select('#paramJump', '6');
  await page.tap('#paramsToggle');
  assert.ok(await page.evaluate(() => {
    const rect = document.querySelector('#canvas3d').getBoundingClientRect();
    return rect.top >= 0 && rect.bottom <= innerHeight;
  }), '从靠后的参数组收起时应回到模型');
  await page.tap('#btnLabels');
  await page.waitForFunction(() => document.querySelectorAll('#labels3d path').length > 5);
  assert.ok(await page.evaluate(() => {
    const canvas = document.querySelector('#canvas3d').getBoundingClientRect();
    const labels = [...document.querySelectorAll('.lbl')].filter(el => el.checkVisibility({ visibilityProperty: true }))
      .map(el => el.getBoundingClientRect());
    return labels.length > 5 && labels.every((a, i) => a.left >= canvas.left && a.right <= canvas.right &&
      a.top >= canvas.top && a.bottom <= canvas.bottom && labels.slice(i + 1).every(b =>
        a.left >= b.right || a.right <= b.left || a.top >= b.bottom || a.bottom <= b.top));
  }), '手机窄屏标注在画布内且无相互遮挡');
  await page.tap('#btnLabels');
  await page.tap('#btnMeasure');
  await page.tap('[data-measure=room]');
  await page.tap('[data-dimension=roomW]');
  await page.tap('#dimCancel');
  await page.tap('#dimClose');
  await page.tap('#btnProjects');
  assert.equal(await page.$$eval('#projectList li', els => els.length), 2);
  await page.tap('#projectList li:first-child [data-action=delete]');
  await page.tap('#projectConfirm');
  await page.tap('#projectClose');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && !document.querySelector('#errbar').textContent));
  assert.deepEqual(errors, []);
  console.log('通过：方案快照与差价、切换参数后重新确认校准、手机编辑与删除');
} finally {
  await browser.close();
}
