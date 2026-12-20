import { stoveLabel, potLabel, stoveSizeKeys, stoveReadings } from '../appliances.js';
import { livingLabel } from '../living.js';
import { CLIMATES, KANG_TYPES, FLUE_TYPES, FUELS, SEASONS } from '../geom.js';
import { ENVELOPE, r1, r2, r3 } from '../calc.js';
import { resolveStep, STEPS } from '../steps.js';
import { calibrationSummary } from '../calibration.js';
import { budgetTable } from './quotes.js';
import { fmtMoney, signedTemperature, coolingText } from './overview.js';
import { issueAdvice } from './advice.js';
import { CO_NOTE, REVIEW_NOTE, CHECK_LABELS, checkSummary, siteDetail } from './checks.js';
import { SEASON_ORDER, SEASON_ICON, seasonTable } from './guide.js';
import { SHEETS } from './drawings.js';
import { $ } from './dom.js';

function buildPrintable(state) {
  const { p, g, r } = state;
  const missing = stoveSizeKeys(p).length - Object.keys(stoveReadings(p,state.stoveReadings)).length;
  const sec = (title, html) => `<div class="p-sec"><h2>${title}</h2>${html}</div>`;
  const kv = (rows) => `<table><tbody>${rows.map(([a, b]) => `<tr><th style="width:34%">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
  const el = $('#printable');
  el.innerHTML = `
  <div class="p-page">
    <div class="p-head"><h1>火炕施工说明书</h1>
      <p>生成日期 ${new Date().toLocaleDateString('zh-CN')}　·　${FLUE_TYPES[p.flueType].name}　·　${KANG_TYPES[p.type].name}　·　${g.stoveOut ? '室外灶' : '室内灶'}　·　房间 ${p.roomL}×${p.roomW}×${p.roomH}m</p></div>
    <div class="p-warn"><b>安全须知　</b>${CO_NOTE}${g.stoveOut ? '请同时核查过墙烟道和接缝。' : '请勿在卧室内使用煤炉、炭火等取暖设备。'}${REVIEW_NOTE}</div>
    ${sec('一、设计参数', kv([
    ['房间 长×进深×层高', `${p.roomL} × ${p.roomW} × ${p.roomH} m`],
    ['户型布置', g.layout.summary],
    ['围护结构', ENVELOPE[p.envelope].name],
    ['设计温度', `室外 ${p.outdoorT}℃（昼夜 ±${p.outSwing}℃）/ 室内 ${p.indoorT}℃`],
    ['炕 长×宽×高', `${g.kangL.toFixed(2)} × ${g.kangW.toFixed(2)} × ${r3(g.kangH)} m`],
    ['炕型 / 保温层', `${KANG_TYPES[p.type].name} / ${(p.insT * 1000).toFixed(0)} mm`],
    ['烟道', `${FLUE_TYPES[p.flueType].name}，${g.nCh} 条 × ${(g.chW * 1000).toFixed(0)}mm 宽 × ${(p.flueH * 1000).toFixed(0)}mm 高，坡度 ${(g.slope * 1000).toFixed(0)}‰（总抬升 ${(g.riseTotal * 1000).toFixed(0)}mm）`],
    ['炕面板', `${p.slabType === 'cast' ? '现浇 C25 钢筋混凝土' : '预制空心板'}，厚 ${(p.slabT * 1000).toFixed(0)}mm`],
    ['灶台', `${stoveLabel(p)} · ${g.stoveOut ? '室外' : '室内'}，${p.stoveL}×${p.stoveW}×${r3(g.stoveH)} m${g.stoveOut ? `，过墙烟道长 ${(g.throatLen * 1000).toFixed(0)}mm` : ''}`],
    ['灶口与锅', `朝${g.layout.facingName}，${potLabel(g)}`],
    ...(p.existingStove ? [['已有灶位置', `${g.stoveOut ? '' : '侧面距端墙 ' + p.stoveOffset + ' m，'}灶背距墙 ${p.stoveBack} m。${missing ? `还有 ${missing} 项尺寸待量，暂按图中数值试排。` : ''}已有灶体及配件不重复计价，改接另计。`]] : []),
    ...(g.living ? [['实景试摆', livingLabel(g) + '。家具、人物和路线仅作示意。' + g.living.notes.join('。')]] : []),
    ['进火口（喉眼）', `${(p.inW * 1000).toFixed(0)} × ${(p.inH * 1000).toFixed(0)} mm，底标高 ${(g.inBot * 1000).toFixed(0)}mm，上檐距板底 ${(p.inTopGap * 1000).toFixed(0)}mm`],
    ['出烟口', `${(p.outW * 1000).toFixed(0)} × ${(p.outH * 1000).toFixed(0)} mm，底标高 ${(g.outBot * 1000).toFixed(0)}mm${g.chimOutside ? `，过墙长 ${(g.outPortLen * 1000).toFixed(0)}mm` : ''}`],
    ['烟囱', `内径 ${(p.chimIn * 1000).toFixed(0)}mm，高 ${p.chimH}m，位于${g.layout.chimneyWallName}一侧${g.chimOutside ? '（室外）' : ''}`],
    ['燃料与运行', `${FUELS[p.fuel].name}，每次 ${p.feedKg}kg × ${p.burnH}h，每天 ${p.burns} 次，目标炕面 ${p.surfT}℃`],
  ]))}
    ${sec('二、热工与排烟校核', kv([
    ['房间需热量', `${r1(r.heat.Qneed)} W（${r1(r.heat.perM2)} W/m²）`],
    ['燃料放热功率', `${r1(r.flue.P_fuel)} kW，烟气量 ${r1(r.flue.Vg)} m³/h`],
    ['炕体吸热功率', `${r1(r.absorb.Qk)} kW（占燃料 ${r1(r.absorb.ratioK * 100)}%）`],
    [p.stoveKind === 'heater' ? '系统热效率' : '系统热效率（含做饭）', `${r1(r.absorb.sysEta * 100)}%，其中进入卧室 ${r1(r.absorb.roomEta * 100)}%`],
    ['烟囱出口烟温', `${r1(r.absorb.T_top)} ℃`],
    ['喉眼 / 烟囱 / 烟道流速', `${r3(r.flue.v_throat)} / ${r3(r.flue.v_chim)} / ${r3(r.flue.v_leg)} m/s`],
    ['烟气停留时间', `${r1(r.flue.tRes)} 秒`],
    ['烟囱抽力 / 系统阻力', `${r1(r.draft.dP_avail)} Pa / ${r2(r.draft.dP_req)} Pa`],
    ['24h 模拟结果', `炕面 ${r1(r.sim.statK.min)}~${r1(r.sim.statK.max)}℃（均 ${r1(r.sim.statK.avg)}℃），室温 ${r1(r.sim.statR.min)}~${r1(r.sim.statR.max)}℃（均 ${r1(r.sim.statR.avg)}℃）`],
  ]))}
    ${sec('三、升温与燃料预测', kv([
    ['冷炕烧到目标炕温', r.forecast.cold.tTarget ? `${r1(r.forecast.cold.tTarget)} 小时，约需 ${r1(r.forecast.cold.firstKg)} kg` : '36 小时内到不了'],
    ['头 1 小时温度变化', signedTemperature(r.forecast.cold.rate1h)],
    ['末次投料时段炕面升温', `+${r1(r.forecast.burn.riseK)} ℃，峰值 ${r1(r.forecast.burn.peakT)}℃${r.sim.fire.some(n => n > 1) ? '（重叠时段按批次累加热量）' : ''}`],
    ['停火后保温时间', coolingText(r.forecast.burn)],
    ['每天燃料', `${r1(r.forecast.fuel.perDay)} kg（每次 ${r1(r.forecast.fuel.perBurn)} kg × ${p.burns} 次）`],
    ['首次点火', r.forecast.cold.firstKg ? `约 ${r1(r.forecast.cold.firstKg)} kg` : '—'],
    ['整个采暖季', `约 ${Math.round(r.forecast.fuel.perSeason)} kg ≈ ${fmtMoney(r.forecast.fuel.costSeason)}（${r.forecast.fuel.heatDays} 天）`],
  ]))}
    <div class="p-warn"><b>设计校验　${checkSummary(r.checks,state)}</b>
      ${r.checks.filter(c => c.level === 'warn' || c.level === 'site').map(c => {
        const {label,value} = c.level === 'site' ? siteDetail(state,c) : {label:CHECK_LABELS.warn,value:c.value};
        return `<div>${label} · ${c.title}　${value}（${c.req}）。${c.level === 'warn' ? issueAdvice(state, c).tip : c.note}</div>`;
      }).join('')}
    </div>
  </div>

  ${SHEETS.map(sheet => `<div class="p-page print-sheet">${sec(sheet.title, sheet.render(p, g))}</div>`).join('')}

  <div class="p-page">
    ${sec('五、四季使用与封炕', `
      <p><b>${CLIMATES[p.climate].name}（${CLIMATES[p.climate].sub}）采暖期约 ${CLIMATES[p.climate].heatDays} 天（${CLIMATES[p.climate].period}）。</b>${CLIMATES[p.climate].offSeason}</p>
      ${seasonTable()}
      <p>${CO_NOTE} 停用期的维护应在确认没有余火后进行。</p>
      ${SEASON_ORDER.map((k) => {
    const S = SEASONS[k];
    const list = k === 'winter' ? S.sleep : S.doList;
    return `<h3>${SEASON_ICON[k]} ${S.name} · ${S.headline}</h3>
      ${S.when ? `<p><b>什么时候做：</b>${S.when}</p>` : ''}
      ${S.core ? `<p>${S.core}</p>` : ''}
      <ul>${list.map((t) => `<li>${t}</li>`).join('')}</ul>
      <p><b>不要这样：</b>${S.dont.join('；')}</p>`;
  }).join('')}
    `)}
  </div>

  <div class="p-page">
    ${sec('六、施工与采购预算', budgetTable(r))}
    ${calibrationSummary(state)}
  </div>

  ${STEPS.map((raw, i) => {
    const s = resolveStep(raw, p);
    return `<div class="p-page">
    <div class="p-head"><h1>第 ${i + 1} 步 · ${s.title}</h1><p>${s.phase} · 预计 ${s.dur}</p></div>
    <p><b>目标：</b>${s.goal}</p>
    ${sec('工具', s.tools.join('、'))}
    ${sec('材料', s.materials.join('、'))}
    ${sec('做法要点', `<ol>${s.points.map((t) => `<li>${t}</li>`).join('')}</ol>`)}
    ${sec('验收标准', s.accept)}
    ${sec('常见错误', `<ul>${s.mistakes.map((t) => `<li>${t}</li>`).join('')}</ul>`)}
    ${sec(`${CLIMATES[p.climate].name}提醒`, s.local)}
  </div>`;
  }).join('')}`;
}

export function initPrint(state, updates) {
  let printedResult, printedCalibration;
  function preparePrint() {
    updates.flush();
    if (printedResult === state.r && printedCalibration === state.calibration) return;
    buildPrintable(state);
    printedCalibration = state.calibration;
    printedResult = state.r;
  }
  window.addEventListener('beforeprint', preparePrint);
  window.addEventListener('afterprint', () => { printedResult = printedCalibration = null; });
  $('#btnPrint').addEventListener('click', () => {
    preparePrint();
    window.print();
  });
}
