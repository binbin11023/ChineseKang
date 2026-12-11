// 调试用：无头浏览器打开页面，收集控制台输出并截图
import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const url = process.argv[2] || 'http://127.0.0.1:8765/index.html';
const out = process.argv[3] || 'C:/Users/binbin/AppData/Local/Temp/shots/p.png';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1680,980'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1680, height: 980 });
page.on('console', (m) => console.log('[console.' + m.type() + ']', m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
page.on('requestfailed', (r) => console.log('[reqfail]', r.url()));
await page.goto(url, { waitUntil: 'domcontentloaded' });
await new Promise((r) => setTimeout(r, 6000));

const info = await page.evaluate(() => {
  const c = document.querySelector('#canvas3d canvas');
  const k = window.__kang;
  const sc = k && k.scene3d;
  return {
    dbg: sc ? {
      explode: sc.state.explode, cam: sc.camera.position.toArray().map((v) => +v.toFixed(2)),
      tgt: sc.controls.target.toArray().map((v) => +v.toFixed(2)),
      groups: Object.keys(sc.groups).length,
      rootChildren: sc.root.children.length,
      roomPos: sc.groups.room ? sc.groups.room.position.toArray() : null,
      slabPos: sc.groups.slab ? sc.groups.slab.position.toArray() : null,
      calls: sc.renderer.info.render.calls, tris: sc.renderer.info.render.triangles,
      visible: sc.groups.slab ? sc.groups.slab.visible : null,
    } : 'no __kang',
    canvas: c ? [c.width, c.height, c.clientWidth, c.clientHeight] : null,
    err: document.getElementById('errbar')?.hidden ? null : document.getElementById('errbar').textContent,
    labels: document.querySelectorAll('#labels3d .lbl').length,
    tab: document.getElementById('tabBody')?.children.length,
  };
});
console.log('[info]', JSON.stringify(info));
if (process.env.PRE) { console.log('[pre]', JSON.stringify(await page.evaluate(process.env.PRE))); }
if (process.env.CLICK) { await page.click(process.env.CLICK); await new Promise(r=>setTimeout(r,1200)); }
if (process.env.EVAL) { console.log('[eval]', JSON.stringify(await page.evaluate(process.env.EVAL))); await new Promise(r=>setTimeout(r,600)); }
if (process.env.CLIP) {
  const [x, y, w, h] = process.env.CLIP.split(',').map(Number);
  await page.screenshot({ path: out, clip: { x, y, width: w, height: h } });
} else if (process.env.FULL) { await page.screenshot({ path: out, fullPage: true }); } else { await page.screenshot({ path: out }); }
await browser.close();
console.log('saved', out);
