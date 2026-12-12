// 在离线包上验证输入合并、页签缓存、局部刷新与键盘操作，不依赖固定帧率。
import assert from 'node:assert/strict';
import { launchBrowser } from './browser.mjs';

const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(new URL('../index.html#fire=0', import.meta.url).href);
  await page.waitForFunction(() => window.__kang?.scene3d?.renderer.info.render.triangles > 0);

  const result = await page.evaluate(async () => {
    const { state, scene3d } = __kang;
    const $ = selector => document.querySelector(selector);
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const change = (selector, value, type = 'change') => {
      const control = $(selector);
      control.value = value;
      control.dispatchEvent(new Event(type, { bubbles: true }));
    };
    const click = tab => $(`[data-tab=${tab}]`).click();
    const day = '[data-chart=day]', cold = '[data-chart=cold]';
    $(day).dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    $(cold).dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));

    const slider = '[data-key=roomL] input[type=range]';
    const notes = new MutationObserver(() => {});
    notes.observe($('#formRoot'), { childList: true, subtree: true });
    const render = scene3d.build.bind(scene3d);
    let builds = 0;
    scene3d.build = (...args) => { builds++; return render(...args); };
    for (let i = 0; i < 100; i++) change(slider, 3.7 + i % 10 / 10, 'input');
    const writes = notes.takeRecords().length;
    notes.disconnect();
    const immediate = $('[data-key=roomL] input[type=number]').valueAsNumber;
    // 快速切页先完成最后一次变更，之后不会收到过期的重建。
    click('draw');
    const width = state.g.layout.roomL;
    const diagram = $('#drawAxon svg');
    click('overview');
    const chart = $(day), sim = state.r.sim;
    const initialPrice = $('[data-jump=bom]').textContent;
    change('[data-key="prices.brick"] input', 2);
    change('[data-key="prices.fuelPrice"] input', 0);
    await frame();
    const priceChanged = initialPrice !== $('[data-jump=bom]').textContent &&
      $('[data-season-cost]').textContent.includes('¥0');
    click('draw');
    const sameDiagram = diagram === $('#drawAxon svg');
    click('overview');
    const sameChart = chart === $(day);
    const sameSim = sim === state.r.sim;
    const times = [$(day), $(cold)].map(el => +el.getAttribute('aria-valuenow'));

    change('[data-key=slabType] select', 'precast');
    click('draw');
    const newDiagram = diagram !== $('#drawAxon svg') && $('#drawAxon').textContent.includes('预制空心板');
    const revised = state.r.bom.some(item => item.key === 'precast') && sim === state.r.sim;
    change('[data-key=feedKg] input[type=number]', 15);
    await frame();
    const newSim = sim !== state.r.sim;
    click('overview');
    const freshChart = chart !== $(day);
    await frame();
    return { writes, builds, immediate, width, priceChanged, sameDiagram, sameChart,
      sameSim, times, newDiagram, revised, newSim, freshChart };
  });
  assert.deepEqual(result, {
    writes: 0, builds: 1, immediate: 4.6, width: 4.6, priceChanged: true,
    sameDiagram: true, sameChart: true, sameSim: true, times: [0, 720],
    newDiagram: true, revised: true, newSim: true, freshChart: true,
  });

  await page.focus('[data-tab=overview]');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.tab), 'checks');
  assert.equal(await page.$eval('[aria-selected=true]', el => el.dataset.tab), 'checks');
  await page.click('#btnMeasure');
  const line = await page.evaluateHandle(() => document.querySelector('#dimensions path'));
  await page.click('[data-view=left]');
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  assert.ok(await page.evaluate(previous => previous === document.querySelector('#dimensions path') &&
    previous.getAttribute('d') && !__kang.scene3d.animTarget, line));
  await line.dispose();
  await page.click('#dimClose');
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.waitForFunction(() => !!window.__kang);
  await page.evaluate(() => {
    document.querySelector('[data-tab=overview]').click();
    document.querySelector('.side.right').scrollIntoView();
    window.scrollBy(0, 400);
  });
  await page.tap('[data-tab=bom]');
  assert.ok(await page.evaluate(() => document.querySelector('#estimateTotal').getBoundingClientRect().bottom < innerHeight &&
    document.querySelector('.side.right').getBoundingClientRect().top >= -1));
  assert.deepEqual(errors, []);
  console.log('通过：连续输入、按需刷新、图表与图纸复用、键盘与触屏切页、减少动态效果和测距引线');
} finally {
  await browser.close();
}
