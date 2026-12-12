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
  console.log('通过：温度读数、零点与日末、按键步长和横轴文字完整显示');
}
