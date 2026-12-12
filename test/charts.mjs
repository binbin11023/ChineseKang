import assert from 'node:assert/strict';
import { r1 } from '../src/calc.js';

export async function checkTemperatureCharts(page) {
  const day = '[data-chart=day]', cold = '[data-chart=cold]';
  const { startTk, startTr, first, end, curve } = await page.evaluate(() => {
    const { sim, forecast } = __kang.state.r;
    return { startTk: sim.startTk, startTr: sim.startTr, first: [sim.Tk[0], sim.Tr[0]],
      end: [sim.Tk.at(-1), sim.Tr.at(-1)], curve: forecast.cold.curve };
  });
  const check = async (selector, time, [surface, room]) => {
    const labels = await page.$eval(selector, el => {
      const svg = el.querySelector('svg');
      for (const t of svg.querySelectorAll('text')) {
        const box = t.getBBox();
        if (box.x < 0 || box.x + box.width > svg.viewBox.baseVal.width) throw Error('图表文字被裁切 ' + t.textContent);
      }
      return [...el.querySelectorAll('g text')].map(node => node.textContent);
    });
    assert.deepEqual(labels, [time, '炕面 ' + r1(surface) + '℃', '室温 ' + r1(room) + '℃']);
  };
  await page.click(day, { offset: { x: 1, y: 60 } });
  await check(day, '00:00', [startTk, startTr]);
  await page.keyboard.press('ArrowRight');
  await check(day, '00:01', first);
  await page.keyboard.press('End');
  await check(day, '24:00', end);
  await page.click(cold);
  await page.keyboard.press('Home');
  await page.keyboard.press('PageUp');
  await page.keyboard.press('ArrowLeft');
  await check(cold, '0 小时 50 分', curve[5].slice(1));
  await page.keyboard.press('End');
  await check(cold, '12 小时 00 分', curve.at(-1).slice(1));
  const moves = await page.$eval(day, async el => {
    const { left, right } = el.getBoundingClientRect();
    const pointer = (type, clientX, pointerType = 'mouse') =>
      el.dispatchEvent(new PointerEvent(type, { clientX, pointerType, isPrimary: true }));
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const minutes = () => Number(el.getAttribute('aria-valuenow'));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    let writes = 0;
    const observer = new MutationObserver(records => { writes += records.length; });
    observer.observe(el, { attributeFilter: ['aria-valuenow'] });
    for (let i = 32; i >= 0; i--) pointer('pointermove', left + (right - left) * i / 32);
    await frame();
    observer.disconnect();
    const afterMove = minutes();
    pointer('pointermove', right);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await frame();
    const afterKey = minutes();
    pointer('pointerdown', left, 'touch');
    pointer('pointermove', right, 'touch');
    pointer('pointercancel', right, 'touch');
    await frame();
    const afterCancel = minutes();
    pointer('pointerdown', left, 'touch');
    pointer('pointermove', (left + right) / 2, 'touch');
    pointer('pointerup', right, 'touch');
    const onRelease = minutes();
    await frame();
    return { writes, afterMove, afterKey, afterCancel, onRelease, afterRelease: minutes() };
  });
  assert.deepEqual(moves, { writes: 1, afterMove: 0, afterKey: 1, afterCancel: 1, onRelease: 1440, afterRelease: 1440 });
  console.log('通过：温度读数、按键步长、横轴文字、连续移动合帧和触屏操作');
}
