import assert from 'node:assert/strict';
import { launchBrowser } from './browser.mjs';

// 整条链路用触屏点击，检查实际落点，避免固定底栏遮住按钮却仍被脚本“点中”。
const browser = await launchBrowser();
const errors = [];
try {
  for (const existing of [true,false]) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    const viewport = { width:existing ? 320 : 390, height:existing ? 568 : 844, isMobile:true, hasTouch:true };
    page.on('pageerror',error => errors.push(error.message));
    await page.setViewport(viewport);
    await page.setOfflineMode(true);
    await page.emulateMediaFeatures([{ name:'prefers-reduced-motion',value:'reduce' }]);
    await page.goto(process.env.KANG_URL || new URL('../index.html',import.meta.url).href);
    await page.waitForFunction(()=>window.__kang);
    const settle = () => page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const state = () => page.evaluate(()=>({ p:__kang.state.p, readings:__kang.state.stoveReadings }));
    const text = s => page.$eval(s,e=>e.innerText);
    async function hit(s,scroll=false) {
      const point = await page.$eval(s,(el,scroll)=>{
        if (scroll) el.scrollIntoView({block:'center'});
        const r = el.getBoundingClientRect();
        const x = r.x + r.width/2, y = r.y + r.height/2;
        return { x,y,ok:r.bottom <= innerHeight+1 && r.top >= 0 && el.contains(document.elementFromPoint(x,y)) };
      },scroll);
      assert.ok(point.ok, s + ' 被遮挡 ' + JSON.stringify(point));
      return point;
    }
    async function tap(s,scroll) {
      const {x,y} = await hit(s,scroll);
      await page.touchscreen.tap(x,y);
      await settle();
    }
    async function readSize(n) {
      await page.$eval('#stoveReadValue',e=>{e.focus();e.select();});
      await page.keyboard.type(String(n));
      await settle();
    }
    await tap('#measureHelp');
    await tap('#roomApply');
    await tap('#quickNext');
    await tap(existing ? '#useExisting' : '#editStove');
    if (!existing) await tap('[data-stove-kind=double]');
    await tap('#stoveGuide');
    await readSize(999);
    assert.ok(await page.$('#stoveReadNext:disabled'));
    assert.match(await text('#stoveReadInfo'),/60～200/);
    await tap('#stoveReadCancel');
    assert.equal(await page.$eval('#quick-stoveL',el=>el.valueAsNumber),existing?90:120);
    await tap('#stoveGuide');
    await page.setViewport({...viewport,height:existing ? 334 : 418});
    await settle();
    await hit('#stoveReadValue');
    await readSize(existing?96:135);
    assert.match(await text('#stoveReadInfo'),existing?/试排炕长/:/还差 15 厘米/);
    await tap('#stoveReadNext');
    await tap('#stoveReadPrev');
    assert.equal(await page.$eval('#stoveReadValue',e=>e.valueAsNumber),existing?96:135);
    await tap('#stoveReadNext');
    if (existing) {
      await tap('#stoveReadSame');
      await tap('#stoveReadNext');
      assert.match(await text('#stoveReadTitle'),/灶高/);
      await tap('#stoveReadNext'); // 暂时没量到，保留预填值
      await tap('#stoveReadSame');
      assert.match(await text('#stoveReadPicture'),/贴墙 · 0 厘米/);
      await tap('#stoveReadNext');
      await readSize(75);
    }
    await tap('#stoveReadNext');
    await page.setViewport(viewport);
    await settle();
    assert.ok(await page.$('#stoveDlg[open]'));
    assert.ok(!await page.$('#stoveReadDlg[open]'));
    if (existing) {
      assert.match(await text('#kindTip'),/4\/5/);
      await tap('#stoveGuide',true);
      assert.match(await text('#stoveReadTitle'),/灶高/);
      await tap('#stoveReadCancel');
    } else assert.match(await text('#stoveMatch'),/还差 15 厘米/);
    await tap('#stoveApply');
    await tap('#quickNext');
    if (existing) {
      const {p,readings} = await state();
      assert.equal(p.stoveOffset,0);
      assert.equal(p.stoveL,.96);
      assert.equal(readings.stoveHeight,undefined);
      assert.equal(Object.keys(readings).length,4);
      assert.match(await text('#quickSummary'),/1 项待量/);
      assert.match(await text('#quickNext'),/草稿/);
      await tap('#startInspection');
      await tap('#inspectFill');
      const input = '#inspectEntry [name=stoveHeight]';
      await page.$eval(input,el=>{el.focus();el.select();});
      await page.keyboard.type('73');
      await tap('#inspectApply');
      assert.equal(Object.keys((await state()).readings).length,5);
      await tap('#inspectUndo',true);
      assert.deepEqual((await state()).readings,readings);
      await tap('#inspectClose');
    } else {
      await tap('#quickOptimize');
      assert.equal((await state()).p.stoveL,1.35);
      assert.deepEqual((await state()).readings,{});
      assert.match(await text('#quickFollow'),/逐项记录/);
    }
    await tap('#quickFollow',true);
    await tap('#inspectFill');
    if (existing) await tap('[name=result][value=issue]+span',true);
    await tap('#inspectApply');
    await tap('#inspectClose');
    await tap('#quickFollow',true);
    assert.match(await text('#inspectDetails'),existing?/屋脊/:/报警器/);
    await tap('#inspectClose');
    const expected = await state();
    await tap('#quickNext');
    assert.notEqual(await page.evaluate(()=>document.activeElement.id),'projectName');
    await tap('#projectSave');
    await tap('#projectClose');
    await page.reload();
    await page.waitForFunction(()=>window.__kang);
    assert.deepEqual(await state(),expected);
    await tap('#quickProjects',true);
    await tap('#projectList [data-action=open]',true);
    await tap('#projectConfirm',true);
    assert.deepEqual(await state(),expected);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await ctx.close();
    console.log((existing?'已有灶':'新灶')+'通过手机触屏逐项填写、键盘缩屏、复查、接续记录和保存重开测试');
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
