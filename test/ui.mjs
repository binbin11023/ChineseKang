// 先启动本地服务。复用截图工具的可选依赖 puppeteer-core，可用 CHROME_PATH 指定浏览器。
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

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
