import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, derive } from '../src/geom.js';
import { compute } from '../src/calc.js';
import { measuredStove, stovePreset, STOVE_KINDS, stoveReadings, stoveSizeKeys } from '../src/appliances.js';
import { presetParams } from '../src/params.js';
import { inspectionItems } from '../src/inspection.js';
import { summaryData } from '../src/ui/quickResult.js';
import { inspectionPicture } from '../src/ui/inspectionPicture.js';
import { findOptimization } from '../src/optimizer.js';

import { siteRecord, siteInfo, siteProgress, normalizeSiteRecords } from '../src/siteRecords.js';
import { measurementFields, measurementTrial, readMeasurement, readingField } from '../src/measurements.js';
import { normalizeSnapshot } from '../src/session.js';
import { siteDetail } from '../src/ui/checks.js';

function design(params) {
  const p = { ...DEFAULTS, ...params }, g = derive(p);
  return { p, g, r:compute(p,g) };
}

test('已有灶预填值不算已填，贴墙填 0 和与预填相同的读数可保存，换墙后只重核墙距', () => {
  const current = design({ existingStove:true, stoveOffset:0, stoveBack:0 });
  const { p } = current;
  const keys = stoveSizeKeys(p);
  assert.equal(keys.length,5);
  assert.deepEqual(summaryData(current).unfilled,keys);
  const readings = stoveReadings(p,{},keys);
  const snapshot = normalizeSnapshot({params:p, stoveReadings:readings});
  assert.deepEqual(snapshot.stoveReadings,readings);
  assert.deepEqual(summaryData({...current,stoveReadings:readings}).unfilled,[]);
  assert.deepEqual(Object.keys(stoveReadings({...p,kangWall:'front'},readings)),keys.slice(0,3));
  assert.deepEqual(Object.keys(stoveReadings({...p,stovePos:'out'},readings)),keys.slice(0,3));
  assert.deepEqual(stoveSizeKeys({...p,stovePos:'out'}),keys.filter(k => k!=='stoveOffset'));
  assert.deepEqual(stoveReadings({...p,stoveKind:'double'},readings),{});
  assert.deepEqual(stoveReadings({...p,existingStove:false},readings),{});
  assert.deepEqual(Object.keys(stoveReadings({...p,stoveW:1.17},readings)), keys.filter(k=>k!=='stoveW'));
  assert.deepEqual(normalizeSnapshot({params:p,stoveReadings:{stoveL:1,other:true}}).stoveReadings,{});
});
function checked(state, proposed = []) {
  const data = summaryData(state), items = inspectionItems(state,data,proposed);
  const expected = data.review.filter(c => !proposed.some(other => c.rawTitle === other.title)).length;
  assert.equal(items.filter(i => i.kind === '手动核对').length,expected);
  assert.equal(items.filter(i => i.kind === '现场确认').length,data.site.length);
  assert.equal(new Set(items.map(i => i.key)).size,items.length);
  for (const item of items) {
    assert.ok(item.steps.length >= 2 && item.ask);
    assert.ok(item.marks.length && item.marks.every(m => m.pos.length === 3 && m.pos.every(Number.isFinite)));
    const svg = inspectionPicture(item,state);
    assert.match(svg,/^<svg/);
    assert.doesNotMatch(svg+JSON.stringify(item),/undefined|NaN|Infinity/);
  }
  return items;
}

test('房间旋转、左右镜像与墙外灶按当前几何标注，不把房间高度或窗户当成屋脊和报警器', () => {
  for (const kangWall of ['back','front','left','right']) for (const stoveSide of ['left','right']) {
    for (const stovePos of ['out','in']) for (const existing of [true,false]) for (const kind in STOVE_KINDS) {
      const p = { ...DEFAULTS,...stovePreset(DEFAULTS,kind),stovePos,stoveSide,kangWall,autoKang:true };
      if (existing) Object.assign(p,measuredStove(derive(p)),{stoveBack:.65,stoveHeight:.76});
      const state = design(p), {g} = state;
      const items = checked(state);
      const topic = t => items.find(i => i.topic === t);
      const roof = topic('roof');
      assert.equal(roof.marks.length,1);
      assert.deepEqual(roof.marks[0].pos,g.chimOutlet);
      assert.match(roof.caption,/现场/);
      assert.equal(topic('air').marks[0].pos[0],(g.layout.window.x0+g.layout.window.x1)/2);
      assert.match(topic('air').caption,/没有预设/);
      if (existing) {
        const [a,b] = topic('back').marks;
        assert.equal(b.pos[2]-a.pos[2],p.stoveBack);
        assert.equal(a.name,g.layout.kangWallName);
        assert.equal(topic('device').marks[0].pos[2],g.inZ);
      } else {
        const [a,b] = topic('size').marks;
        assert.ok(Math.abs(b.pos[0]-a.pos[0]-p.stoveL)<1e-8);
      }
    }
  }
});

test('图解的量尺与烟道和灶背的实际坐标一致', () => {
  const state = design({flueH:.15, inTopGap:.12});
  const items = checked(state), {g} = state;
  for (const [topic, expected] of [['gap',.12],['channelHeight',.15]]) {
    const {marks:[a,b]} = items.find(i=>i.topic===topic);
    assert.ok(Math.abs(b.pos[1]-a.pos[1]-expected)<1e-8);
  }
  const size = items.find(i=>i.topic==='size');
  assert.deepEqual(size.marks[0].pos, [g.stoveX0,g.stoveH,g.stoveZ0]);
  assert.deepEqual(size.marks[1].pos, [g.stoveX1,g.stoveH,g.stoveZ0]);
  assert.match(size.steps[0],/A 点/);
  assert.match(checked(design({stovePos:'out'})).find(i=>i.topic==='size').steps[0],/B 点/);
});

test('优化后按重算的剩余项核对，保留现场项，不恢复旧的温差警告', () => {
  const before = design(presetParams('north',DEFAULTS));
  const plan = findOptimization(before);
  const preview = checked(before,plan.fixed), after = checked(plan.after);
  assert.deepEqual(after.map(i=>i.key),preview.map(i=>i.key));
  assert.equal(after[0].topic,'room');
  assert.equal(after[0].check.metric.reading,plan.after.r.sim.comfortHours);
  assert.ok(after[0].edit);
  assert.equal(after.some(i=>i.topic === 'surface'),false);
});
test('极端布局、门窗冲突、烟口、通道和温度问题均提供可定位的图解', () => {
  for (const params of [
    {existingStove:true,stoveBack:0,roomScene:'both',stoveOffset:2.3},
    {roomL:2.4,roomW:2.2,kangW:2.6,doorWall:'front',roomScene:'both'},
    {chimIn:.1,chimH:2.5,flueH:.15,inTopGap:.15,slope:.002,feedKg:35},
    {stoveFacing:'side',autoKang:true,stoveL:.6,potSize:'90'},
    {flueType:'zhidong',outH:.3,feedKg:.5,doorWall:'back'},
  ]) {
    const state = design(params);
    const items = checked(state);
    assert.ok(items.some(item => item.check && item.edit));
  }
});

test('已有灶能量贴墙零值，室外不填侧墙距，新灶试摆沿实际墙长，尺寸不越界、不取整', () => {
  const existing = design({existingStove:true});
  const fields = measurementFields({topic:'back'},existing);
  const field = key => fields.find(f=>f.key===key);
  assert.equal(readMeasurement(field('stoveBack'),'0'),0);
  assert.equal(readMeasurement(field('stoveHeight'),'73'),.73);
  for (const raw of ['','-4','1000','77.5','abc','9e1']) assert.throws(()=>readMeasurement(field('stoveL'),raw));
  assert.ok(!measurementFields({topic:'back'},design({existingStove:true,stovePos:'out'})).some(f=>f.key==='stoveOffset'));
  const fresh = design({kangWall:'left',stoveSide:'right',stoveKind:'heater'});
  const keys = measurementFields({topic:'size'},fresh).map(f=>f.key);
  assert.ok(keys.includes('roomW') && keys.includes('stoveHeight') && !keys.includes('potSize') && !keys.includes('stoveBack'));
  assert.equal(readMeasurement(readingField('chimH',fresh),'483'),4.83);
  assert.equal(readMeasurement(readingField('slope',fresh),'7'),.007);
  const trial = measurementTrial(existing,{stoveBack:0});
  assert.ok(trial.g.stoveWarnings.length);
  assert.notEqual(existing.p.stoveBack,0);
  assert.equal(existing.g.stoveWarnings.length,0);
});

test('现场结果单独记，图上有偏差时提示复核，报价和投料不使记录失效', () => {
  const state = design({existingStove:true});
  state.siteRecords = {
    roof:siteRecord(state,'roof',{rise:55},'checked','师傅已量'),
    device:siteRecord(state,'device',{width:24,height:20},'checked','<img src=x>'),
    air:siteRecord(state,'air',{vent:'checked',seal:'checked',alarm:'pending'},null,''),
  };
  assert.equal(siteProgress(state).checked,2);
  assert.equal(siteInfo(state,'air').status,'pending');
  const device = state.r.checks.find(c=>c.siteKey==='device');
  assert.match(siteDetail(state,device).value,/&lt;img/);
  assert.equal(siteInfo(measurementTrial(state,{feedKg:12,prices:{...state.p.prices,brick:2}}),'device').status,'checked');
  const changed = measurementTrial(state,{inW:.25});
  assert.equal(siteInfo(changed,'device').status,'review');
  assert.equal(siteInfo(changed,'roof').status,'checked');
  assert.equal(siteInfo(changed,'air').stale,true);
  const roof = measurementTrial(state,{chimH:4.83});
  assert.equal(siteInfo(roof,'roof').status,'review');
  for (const rise of [-12.5,0,35]) {
    const record = siteRecord(state,'roof',{rise},'checked','');
    assert.equal(siteInfo(state,'roof',record).status,'review');
  }
  assert.equal(siteInfo(state,'device',siteRecord(state,'device',{width:25},'checked','')).status,'review');
  assert.equal(siteRecord(state,'air',{vent:'issue',seal:'checked',alarm:'checked'},null,'').status,'issue');
  assert.equal(siteProgress(state).total,3);
  assert.equal(state.r.checks.filter(c=>c.level==='site').length,3);
});

test('旧设计可直接打开，核对记录、备注和高差通过方案备份往返，异常导入会被拦住', () => {
  const state = design({});
  const record = siteRecord(state,'roof',{rise:-6.5},'issue','等师傅重新量');
  assert.deepEqual(normalizeSnapshot({params:state.p}).siteRecords,{});
  const data = {params:state.p,siteRecords:{roof:record}};
  const snapshot = normalizeSnapshot(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(snapshot.siteRecords,data.siteRecords);
  for (const invalid of [{note:'字'.repeat(201)},{values:{rise:'55'}},{status:'safe'},{updatedAt:-1},{basis:null}]) {
    assert.throws(()=>normalizeSiteRecords({roof:{...record,...invalid}}),/现场核对/);
  }
  assert.throws(()=>normalizeSiteRecords({air:record}),/现场核对/);
});
