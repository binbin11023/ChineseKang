// 调试用：直接渲染二维图纸 SVG 为 PNG（不经过页面，便于核对标注）
import puppeteer from 'puppeteer-core';
import { writeFileSync, mkdirSync } from 'node:fs';
import { derive, DEFAULTS } from '../src/geom.js';
import { planSVG, sectionASVG, sectionBSVG } from '../src/draw.js';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'C:/Users/binbin/AppData/Local/Temp/shots';
mkdirSync(OUT, { recursive: true });

const over = process.env.P ? JSON.parse(process.env.P) : {};
const p = { ...DEFAULTS, ...over };
const g = derive(p);

const which = (process.argv[2] || 'plan,a,b').split(',');
const map = { plan: ['plan', planSVG], a: ['a', sectionASVG], b: ['b', sectionBSVG] };

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));

for (const k of which) {
  const [name, fn] = map[k];
  const svg = fn(p, g);
  const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const w = +m[1], h = +m[2];
  const scale = Math.min(1400 / w, 1000 / h);
  await page.setViewport({ width: Math.round(w * scale), height: Math.round(h * scale) });
  await page.setContent(`<html><body style="margin:0;background:#fff"><div style="width:${w * scale}px">${svg.replace('width="100%"', `width="${w * scale}"`)}</div></body></html>`);
  await new Promise((r) => setTimeout(r, 400));
  const f = `${OUT}/svg-${name}.png`;
  await page.screenshot({ path: f });
  console.log('saved', f, `${w}x${h}`);
}
await browser.close();
