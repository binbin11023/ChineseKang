import assert from 'node:assert/strict';
import { launchBrowser } from './browser.mjs';

const browser = await launchBrowser();
const url = process.env.KANG_URL || new URL('../index.html', import.meta.url).href;
const errors = [];
try {
  for (const mobile of [false, true]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setViewport(mobile ? { width: 320, height: 640, isMobile: true, hasTouch: true } : { width: 1366, height: 768 });
    page.on('pageerror', e => errors.push(e.message));
    // 用平面图验证离线降级时的整条链路。三维预览另由 quick.mjs 验证。
    await page.evaluateOnNewDocument(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (key, ...args) {
        return key === 'webgl2' ? null : original.call(this, key, ...args);
      };
    });
    await page.goto(url);
    await page.waitForFunction(() => window.__kang);
    const tap = async selector => {
      await page.waitForSelector(selector, { visible: true, timeout: 5000 });
      await (mobile ? page.tap(selector) : page.click(selector));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    };
    const read = selector => page.$eval(selector, el => el.innerText);
    const params = () => page.evaluate(() => __kang.state.p);
    const warns = () => page.evaluate(() => __kang.state.r.checks.filter(c => c.level === 'warn').length);
    const fill = async (key, value) => {
      await page.$eval('#quick-' + key, el => el.select());
      await page.keyboard.type(String(value));
      await page.keyboard.press('Enter');
    };
    const dialogFits = async () => assert.ok(await page.evaluate(() => {
      const dlg = document.querySelector('#explainDlg');
      const btn = dlg.querySelector('#closeDetail').getBoundingClientRect();
      return dlg.open && btn.bottom <= innerHeight && dlg.scrollWidth <= dlg.clientWidth &&
        dlg.querySelector('#explainBody').scrollWidth <= dlg.querySelector('#explainBody').clientWidth &&
        document.documentElement.scrollWidth <= innerWidth;
    }));
    await tap('[data-sample="2"]');
    await tap('#quickNext');
    await tap('#quickNext');
    const before = await params();
    assert.ok(await warns());
    assert.match(await read('#quickNext'), /草稿/);
    await tap('#quickReviewLink');
    await dialogFits();
    assert.equal(await page.$$eval('.advice-list .fixable', nodes => nodes.length), await warns());
    assert.deepEqual(await params(), before);
    await tap('#applyAdvice');
    assert.equal(await warns(), 0);
    assert.match(await read('#explainBody'), /报警器/);
    assert.match(await read('#applyAdvice'), /撤销/);
    await tap('#closeDetail');
    assert.match(await read('#quickNext'), /保存方案/);
    await tap('#quickOptimize');
    assert.deepEqual(await params(), before);
    await tap('#quickOptimize');
    const saved = await params();
    assert.equal(await warns(), 0);
    assert.equal(await page.$eval('[data-key=feedKg] input[type=number]', e => e.valueAsNumber), saved.feedKg);
    await tap('#quickNext');
    await tap('#projectSave');
    await tap('#projectClose');
    await tap('#quickOptimize');
    await tap('#quickProjects');
    await tap('#projectList [data-action=open]');
    await tap('#projectConfirm');
    assert.deepEqual(await params(), saved);
    assert.ok(await page.$('#quickAdvice[hidden]'));
    await tap('#btnFull');
    await page.select('#preset', 'north');
    await tap('[data-tab=checks]');
    await tap('[data-open-review]');
    await dialogFits();
    await tap('#applyAdvice');
    assert.equal(await warns(), 1);
    const hours = await page.evaluate(() => __kang.state.r.sim.comfortHours.toFixed(1));
    assert.ok((await read('.manual .issue-value')).includes(hours));
    await tap('#closeDetail');
    await tap('#btnGuide');
    assert.match(await read('#quickNext'), /草稿/);
    await tap('#quickReviewLink');
    await tap('[data-edit-check=envelope]');
    assert.ok(await page.evaluate(() => document.activeElement.closest('[data-key=envelope]') !== null));
    await page.select('#preset', 'std');
    await tap('#btnGuide');
    await tap('#quickSteps [data-go="1"]');
    await tap('#useExisting');
    for (const [key, number] of Object.entries({ stoveL: 93, stoveW: 87, stoveHeight: 73, stoveOffset: 18, stoveBack: 45 })) {
      await fill(key, number);
    }
    await tap('#stoveApply');
    await tap('#quickNext');
    const measured = await params();
    await tap('#quickOptimize');
    assert.deepEqual(await params(), { ...measured, kangW: 1.65 });
    await tap('#quickOptimize');
    assert.deepEqual(await params(), measured);
    await tap('[data-stove-edit]');
    await fill('stoveBack', 0);
    await tap('#stoveApply');
    await tap('#quickReviewLink');
    assert.ok(await page.$('#applyAdvice[hidden]'));
    await dialogFits();
    assert.equal((await page.$$('[data-edit-check=stove]')).length, 1);
    await tap('[data-edit-check=stove]');
    assert.ok(await page.$('#stoveDlg[open]'));
    assert.ok(await page.$('[data-stove-size=stoveBack]:focus'));
    await fill('stoveBack', 75);
    await tap('#stoveApply');
    assert.equal(await warns(), 0);
    assert.equal((await params()).stoveBack, .75);
    await context.close();
    console.log(`${mobile ? '手机' : '桌面'}通过方案优化、撤销、保存重开、部分改善、保留实测和跳转复核测试`);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
