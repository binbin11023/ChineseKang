import assert from 'node:assert/strict';
import { launchBrowser } from './browser.mjs';

const browser = await launchBrowser();
const url = process.env.KANG_URL || new URL('../index.html',import.meta.url).href;
const errors = [];
try {
  for (const mobile of [false,true]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewport(mobile ? { width: 360, height: 740, isMobile: true, hasTouch: true } : { width:1366, height:768 });
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    await page.goto(url);
    await page.waitForFunction(() => window.__kang?.scene3d?.g);
    const tap = async sel => {
      await page.waitForSelector(sel,{ visible:true, timeout:6000 });
      await (mobile ? page.tap(sel) : page.click(sel));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    };
    const read = sel => page.$eval(sel, el => el.textContent);
    const snapshot = () => page.evaluate(() => {
      const {state,scene3d:s} = __kang;
      return { p:state.p, checks:state.r.checks, visibility:[...s.hiddenLayers], clip:s.clip, settings:s.state,
        view:[...s.camera.position.toArray(),...s.controls.target.toArray()].map(n=>n.toFixed(5)) };
    });
    const checkStage = async () => {
      await page.waitForSelector('#inspectViewport #canvas3d canvas',{visible:true});
      await page.waitForSelector('#inspectPins span',{visible:true});
      assert.ok(await page.evaluate(() => {
        const dlg=document.querySelector('#inspectDlg'), body=document.querySelector('#inspectDetails');
        const btn=dlg.querySelector('#inspectNext').getBoundingClientRect();
        return dlg.scrollWidth<=dlg.clientWidth && body.scrollWidth<=body.clientWidth && btn.bottom<=innerHeight+1 &&
          document.elementFromPoint(btn.x+btn.width/2,btn.y+btn.height/2).id==='inspectNext' &&
          !!body.querySelector('svg') && !/undefined|NaN|Infinity/.test(body.textContent);
      }));
    };
    if (mobile) {
      await tap('#quickNext');
      await tap('#useExisting');
      await page.$eval('#quick-stoveBack', e=>e.select());
      await page.keyboard.type('0');
      await page.keyboard.press('Enter');
      await tap('#stoveApply');
      await tap('#quickNext');
      await tap('#quickReviewLink');
      await tap('.manual [data-inspect]');
      await checkStage();
      assert.match(await read('#inspectDetails'),/灶背.*0 厘米/);
      await tap('#inspectMore');
      assert.ok(await page.$eval('#inspectDetails', el => el.scrollTop > 0));
      if (!(await read('#inspectMore')).includes('回看图解')) await tap('#inspectMore');
      assert.match(await read('#inspectMore'),/回看图解/);
      await tap('#inspectMore');
      assert.equal(await page.$eval('#inspectDetails', el => el.scrollTop),0);
      await tap('#inspectEdit');
      assert.ok(await page.$('#stoveDlg[open]'));
      assert.ok(await page.$('.canvas-wrap #canvas3d'));
      await page.$eval('#quick-stoveBack', e=>e.select());
      await page.keyboard.type('75');
      await page.keyboard.press('Enter');
      await tap('#stoveApply');
      await tap('#quickSummary [data-living-edit]');
      await tap('#livingApply');
      await tap('#checkPins button');
      await checkStage();
      assert.match(await read('#inspectDetails'),/75 厘米/);
      await tap('#inspectNext');
      assert.match(await read('#inspectDetails'),/出口/);
      await tap('#inspectClose');
    } else {
      await tap('#btnFull');
      await page.select('#preset','north');
      await tap('[data-tab=checks]');
      await tap('[data-open-review]');
      await tap('#applyAdvice');
      await tap('.manual [data-inspect]');
      await checkStage();
      assert.match(await read('#inspectDetails'),/保温/);
      await page.keyboard.press('Escape');
      assert.ok(await page.$('#explainDlg[open]'));
      await tap('#closeDetail');
      await page.select('#preset','big');
      await tap('#btnGuide');
      await tap('#quickSteps [data-go="2"]');
      await tap('#quickOptimize');
      await tap('[data-preview=flue]');
      await tap('#startInspection');
      await checkStage();
      assert.match(await read('#inspectDetails'),/进深/);
      await tap('#inspectClose');
    }
    const before = await snapshot();
    await tap('#quickChecks [data-inspect]:nth-last-child(2)');
    await checkStage();
    assert.match(await read('#inspectDetails'),/屋脊/);
    assert.equal((await page.$$('#inspectPins span')).length,1);
    await tap('#inspectWide');
    await tap('#inspectReset');
    await tap('#inspectNext');
    await checkStage();
    assert.match(await read('#inspectDetails'),/报警器/);
    assert.equal((await page.$$('#inspectPins span')).length,2);
    await tap('#inspectPrev');
    await tap('#inspectClose');
    assert.deepEqual(await snapshot(),before);
    assert.ok(await page.$('.canvas-wrap #canvas3d canvas'));
    await tap('#quickBack');
    assert.ok(await page.$('#checkPins[hidden]'));
    await context.close();
    console.log(`${mobile?'已有灶手机':'新建灶桌面'}通过三维标注、逐项图解、视角与检查状态恢复测试`);
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
