// 在独立浏览器中验证设计文件往返、打印、教学和无 WebGL 的使用流程。
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launchBrowser, url } from './browser.mjs';
import { checkTemperatureCharts } from './charts.mjs';
import { PRESETS } from '../src/params.js';

const browser = await launchBrowser();
const downloads = await mkdtemp(join(tmpdir(), 'kang-roundtrip-'));
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const click = selector => page.click(selector);
  const check = async (fn, label) => assert.ok(await page.evaluate(fn), label);
  const open = async hash => {
    await page.goto(url + hash);
    await page.waitForFunction(() => !!window.__kang);
  };
  await page.setViewport({ width: 1366, height: 768 });
  const params = {
    roomL: 4.5, climate: 'huabei', burns: 4, burnH: 8, stovePos: 'out', stoveW: 1, potSize: '65',
    prices: { fuelPrice: 0, brick: 1.23, transport: 108.01, stoveDoor: 0 }, optionalItems: { bedding: false },
  };
  await open('#heat=1&p=' + encodeURIComponent(JSON.stringify(params)));
  await page.waitForFunction(() => __kang.scene3d?.renderer.info.render.triangles > 0);
  await check(() => {
    const rects = [...document.querySelectorAll('[data-chart=day] svg rect')];
    const last = rects.at(-1);
    return rects.every(r => r.width.baseVal.value > 0) && rects.some(r => r.getAttribute('fill') === '#f6c88f') &&
      Math.abs(last.x.baseVal.value + last.width.baseVal.value - 392) < 0.2 &&
      !/NaN|Infinity|undefined/.test(document.querySelector('#tabBody').innerHTML);
  }, '重叠与跨午夜的时段应完整显示至 24:00');
  await checkTemperatureCharts(page);
  const original = await page.evaluateHandle(() => __kang.scene3d.groups.slab);
  await page.select('[data-key=climate] select', 'dongbei');
  await page.waitForFunction(() => __kang.state.r.econ.heatDays === 180);
  assert.ok(await page.evaluate(prev => __kang.scene3d.groups.slab === prev &&
    Math.abs(__kang.scene3d.displayedHeatMean - __kang.state.r.sim.statK.avg) < 1e-8, original));
  await original.dispose();
  await page.reload();
  await page.waitForFunction(() => window.__kang?.state.p.climate === 'dongbei');
  await check(() => !new URLSearchParams(location.hash.slice(1)).has('p') && __kang.state.p.roomL === 4.5,
    '修改后刷新不被原分享参数覆盖');
  console.log('通过：跨午夜、重叠点火、热图复用、气候联动与深链存档');

  const cdp = await page.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allowAndName', downloadPath: downloads, eventsEnabled: true });
  const download = async kind => {
    await click('#btnExport');
    const completed = new Promise((resolve, reject) => {
      const finish = event => {
        if (event.state !== 'completed') return;
        clearTimeout(timer);
        cdp.off('Browser.downloadProgress', finish);
        resolve(join(downloads, event.guid));
      };
      const timer = setTimeout(() => {
        cdp.off('Browser.downloadProgress', finish);
        reject(new Error('导出超时 ' + kind));
      }, 20000);
      cdp.on('Browser.downloadProgress', finish);
    });
    await click('#exportDlg [value=' + kind + ']');
    return completed;
  };
  const png = await readFile(await download('png'));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.ok(png.readUInt32BE(16) > 0 && png.readUInt32BE(20) > 0);
  const summary = await readFile(await download('summary'));
  assert.equal(summary.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(summary.readUInt32BE(16), 1080);
  assert.ok(summary.readUInt32BE(20) > 1300);
  for (const key of ['plan', 'a', 'b', 'axon']) {
    const svg = await readFile(await download('svg-' + key), 'utf8');
    assert.match(svg, /^<svg/);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity|(?:width|height)="-/);
    assert.ok(await page.evaluate(text => !new DOMParser().parseFromString(text, 'image/svg+xml').querySelector('parsererror'), svg));
  }
  const design = await download('json');
  const exported = JSON.parse(await readFile(design, 'utf8'));
  assert.equal(exported.params.potSize, '65');
  await click('#btnReset');
  const before = await page.evaluate(() => __kang.state.p);
  const upload = async path => (await page.$('#importFile')).uploadFile(path);
  await click('#btnImport');
  const badFile = join(downloads, 'damaged.json');
  await writeFile(badFile, '{');
  await upload(badFile);
  await page.waitForFunction(() => document.querySelector('#importStatus').textContent.includes('格式错误'));
  await check(() => document.querySelector('#importApply').disabled, '错误文件禁止提交');
  await upload(design);
  await page.waitForFunction(() => !document.querySelector('#importApply').disabled);
  assert.match(await page.$eval('#importStatus', el => el.textContent), /锅径 65 厘米/);
  await click('#importCancel');
  assert.deepEqual(await page.evaluate(() => __kang.state.p), before);
  await click('#btnImport');
  await upload(design);
  await page.waitForFunction(() => !document.querySelector('#importApply').disabled);
  await click('#importApply');
  await page.reload();
  await page.waitForFunction(() => !!window.__kang);
  assert.deepEqual(await page.evaluate(() => __kang.state.p), exported.params);
  assert.deepEqual(await page.evaluate(() => __kang.state.r.cost), exported.budget);
  console.log('通过：下载 PNG、4 张 SVG 和 JSON，损坏文件、取消导入、重新载入与刷新');

  // 测试文件只存在于独立浏览器的临时目录，校准只验证数据流。
  const csv = join(downloads, 'measurements.csv');
  await writeFile(csv, '时刻,炕面,室温\n00:00,30,15\n06:00,32,15\n12:00,34,16\n18:00,31,14');
  await click('#btnCalibrate');
  await (await page.$('#calFile')).uploadFile(csv);
  await page.waitForFunction(() => document.querySelectorAll('#calPreview table').length === 2);
  const draft = await page.$eval('#calData', el => el.value);
  await (await page.$('#calFile')).uploadFile(badFile);
  await page.waitForFunction(() => document.querySelector('#calStatus').textContent.includes('原草稿已保留'));
  assert.equal(await page.$eval('#calData', el => el.value), draft);
  await check(() => !document.querySelector('#calSave').disabled, '无效测温文件不应阻止保存原草稿');
  await click('#calSave');
  assert.match(await readFile(await download('measurements'), 'utf8'), /时刻,炕面,室温\r\n00:00,30,15/);
  await click('[data-tab=steps]');
  await click('.stepcard[data-step="0"]');
  await click('#stepDone');
  await click('#stepExit');
  const measured = await download('json');
  const snapshot = JSON.parse(await readFile(measured, 'utf8'));
  assert.equal(snapshot.calibration.samples.length, 4);
  assert.deepEqual(snapshot.done, ['survey']);
  await click('#btnImport');
  await upload(design);
  await page.waitForFunction(() => !document.querySelector('#importApply').disabled);
  await click('#importApply');
  await check(() => !__kang.state.calibration && !__kang.state.done.size, '载入无实测数据的方案应清除关联记录和步骤');
  await writeFile(badFile, JSON.stringify({ ...snapshot, calibration: { ...snapshot.calibration, samples: [] } }));
  await click('#btnImport');
  await upload(badFile);
  await page.waitForFunction(() => document.querySelector('#importStatus').textContent.includes('实测记录'));
  await check(() => document.querySelector('#importApply').disabled && !__kang.state.calibration, '实测记录损坏时拒绝整份文件');
  await upload(measured);
  await page.waitForFunction(() => !document.querySelector('#importApply').disabled);
  await click('#importApply');
  assert.deepEqual(await page.evaluate(() => __kang.state.calibration), snapshot.calibration);
  assert.deepEqual(await page.evaluate(() => [...__kang.state.done]), snapshot.done);
  await click('[data-tab=overview]');
  await click('#btnCalibrate');
  await click('#calClear');
  await click('#calSave');
  console.log('通过：测温 CSV、含实测与步骤的 JSON 往返、异常记录拒绝导入');

  for (const key of Object.keys(PRESETS)) {
    await page.select('#preset', key);
    await check(() => !__kang.state.g.layoutWarnings.length && __kang.scene3d.flowPts.length &&
      __kang.state.p.prices.transport === 108.01, '预设布局和报价 ' + key);
  }
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    await click('#seasonSel [data-season=' + season + ']');
    await check(() => {
      const { kangTable, winterBedding, summerBedding, g } = __kang.scene3d;
      const base = [winterBedding[0], summerBedding[0]].find(mesh => mesh.visible);
      base?.geometry.computeBoundingBox();
      const top = base ? base.position.y + base.geometry.boundingBox.max.y : g.kangH;
      return kangTable.children.slice(1).every(leg => {
        leg.geometry.computeBoundingBox();
        return Math.abs(kangTable.position.y + leg.position.y + leg.geometry.boundingBox.min.y - top) < 1e-6;
      });
    }, '桌脚与当前季节的铺面对齐 ' + season);
  }
  await click('#btnBuild');
  await click('#bbPlay');
  for (let i = 0; i < 18; i++) {
    assert.equal(await page.evaluate(() => __kang.state.step), i);
    await check(() => document.querySelector('.stepdetail') && document.querySelector('.bb-dot.cur') &&
      !/NaN|undefined|Infinity/.test(document.querySelector('.stepdetail').textContent), '搭建步骤 ' + (i + 1));
    await click('#bbNext');
  }
  await check(() => !__kang.state.build.on && __kang.state.step === -1, '完成后退出教学');
  // 直接触发浏览器打印，不走页面的打印按钮。
  const pdf = await page.pdf({ format: 'A4', printBackground: true });
  assert.equal(Buffer.from(pdf.subarray(0, 5)).toString(), '%PDF-');
  await check(() => document.querySelectorAll('#printable .print-sheet svg').length === 4 &&
    document.querySelectorAll('#printable .p-page').length === 25 &&
    !/NaN|undefined|Infinity|半关（锁热）|低一个量级/.test(document.querySelector('#printable').textContent) &&
    document.querySelector('#printable .estimate-table .total .num').textContent === __kang.state.r.cost.total.toFixed(2),
    '浏览器打印应生成当前设计、图纸、预算与所有步骤');
  console.log('通过：9 套预设、全部 18 步搭建、浏览器直接打印生成 PDF');

  // 模拟浏览器缺少图形加速，且本地存储受限。
  await page.evaluateOnNewDocument(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : getContext.call(this, kind, ...args);
    };
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled'); } });
  });
  await page.setViewport({width: 360, height: 740, isMobile: true, hasTouch: true});
  await open('?fallback#heat=1&step=4&season=summer');
  await check(() => !__kang.scene3d && !!document.querySelector('#fallbackPlan svg') &&
    document.querySelector('#exportDlg [value=png]').hidden && !document.querySelector('#storageWarning').hidden &&
    !document.querySelector('#errbar').textContent && __kang.state.step === 4, '无 WebGL 仍可使用平面图与教学');
  await page.tap('#stepNext');
  await check(() => __kang.state.step === 5, '二维模式切换步骤');
  await page.tap('#stepExit');
  await page.tap('[data-tab=overview]');
  await page.tap('#btnProjects');
  await check(() => document.querySelector('#projectSave').disabled && document.querySelector('#projectStatus').textContent,
    '禁用存储时给出明确的方案保存提示');
  await page.tap('#projectClose');
  await page.evaluate(() => {
    location.hash = 'p=' + encodeURIComponent(JSON.stringify({ indoorT: 10, outdoorT: 10 }));
  });
  await page.waitForFunction(() => __kang.state.r.heat.Qneed === 0);
  await check(() => [...document.querySelectorAll('#tabBody .fill')].every(el => el.style.width === '0%')
    && !document.querySelector('#tabBody').innerHTML.includes('NaN'), '零热负荷时占比显示 0%');
  await page.evaluate(() => {
    location.hash = 'p=' + encodeURIComponent(JSON.stringify({ indoorT: 22, outdoorT: -30, feedKg: 0.5, burnH: 8 }));
  });
  await page.waitForFunction(() => __kang.state.r.forecast.cold.rate1h < 0);
  assert.doesNotMatch(await page.$eval('#tabBody', el => el.textContent), /\+-/);
  await page.select('#preset', 'small');
  await page.tap('#fallbackPlan');
  await check(() => document.querySelector('#drawDlg').open && __kang.state.p.roomL === 3, '备用平面图随方案更新');
  await page.tap('#drawDlgClose');
  await page.tap('[data-tab=season]');
  await page.tap('.seasonbtn[data-season=spring]');
  await check(() => __kang.state.season === 'spring', '二维模式的四季切换');
  for (const tab of ['overview', 'checks', 'bom', 'draw', 'steps', 'season', 'local']) {
    await page.tap('[data-tab=' + tab + ']');
    await check(() => document.documentElement.scrollWidth <= innerWidth &&
      !/NaN|Infinity|undefined/.test(document.querySelector('#tabBody').innerHTML), '手机页面无溢出 ' + tab);
  }
  assert.deepEqual(errors, []);
  console.log('通过：无 WebGL、禁用存储、手机触控与全部 7 个面板');
} finally {
  await browser.close();
  await rm(downloads, {recursive: true, force: true});
}
