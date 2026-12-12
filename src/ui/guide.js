import { CLIMATES, SEASONS, FUELS } from '../geom.js';
import { r3 } from '../calc.js';
import { CO_NOTE } from './checks.js';

export const SEASON_ORDER = ['winter', 'spring', 'summer', 'autumn'];
export const SEASON_ICON = { winter: '❄️', spring: '🌱', summer: '☀️', autumn: '🍂' };

export function seasonTable(cur) {
  const stateRows = [
    ['烟道', '保持畅通', '停用后检查', '防潮检查', '复查排烟'],
    ['清扫口 / 通风口', '检查气密性', '按现场方案维护', '检查通风', '检查积灰和密封'],
    ['烟囱口', '检查畅通', '检查防雨设施', '防雨、防鸟', '排查堵塞'],
    ['灶膛 / 灰坑', '检查余火', '完全冷却后清灰', '保持干燥', '专业检修'],
    ['炕面', '检查实际温度', '清洁干燥', '注意防潮', '检查裂缝'],
  ];
  return `<table class="bom season-table">
      <thead><tr><th>部件</th><th>❄️ 冬</th><th>🌱 春</th><th>☀️ 夏</th><th>🍂 秋</th></tr></thead>
      <tbody>${stateRows.map((r) => `<tr><td><b>${r[0]}</b></td>${r.slice(1).map((c, i) => `<td class="${i === SEASON_ORDER.indexOf(cur) ? 'cur' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
}

export function tabSeason(state, scene3d) {
  const { p } = state;
  const cur = scene3d?.state.season ?? state.season;
  const S = SEASONS[cur];
  const clim = CLIMATES[p.climate];
  const nav = SEASON_ORDER.map((k) => {
    const s = SEASONS[k];
    return `<button class="seasonbtn ${k === cur ? 'active' : ''}" data-season="${k}" ${state.build.on ? 'disabled' : ''} style="--sc:${s.color}">
      <span class="si">${SEASON_ICON[k]}</span><span class="sn">${s.name.split(' · ')[0]}</span><span class="st">${s.tag}</span>
    </button>`;
  }).join('');

  const li = (arr) => `<ul class="note-list">${arr.map((t) => `<li>${t}</li>`).join('')}</ul>`;

  let body = '';
  if (cur === 'winter') {
    body = `
    <div class="card season-main">
      <h3 style="color:${S.color}">${S.name} · ${S.headline}</h3>
      <p class="sub">采暖期：<b>${clim.period}</b>，约 <b>${clim.heatDays}</b> 天。当前方案每次烧 ${p.feedKg}kg × ${p.burnH}h，每天 ${p.burns} 次。</p>
      <h4>怎么睡炕</h4>
      ${li(S.sleep)}
      <h4>炕面温度怎么控</h4>
      <table class="bom">
        <thead><tr><th>被褥下炕面温度</th><th>怎么办</th></tr></thead>
        <tbody>${S.temp.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody>
      </table>
      <h4>每天怎么做</h4>
      ${li(S.doList)}
      <h4>不要这样</h4>
      <div class="box bad"><ul style="margin:0;padding-left:18px">${S.dont.map((t) => `<li>${t}</li>`).join('')}</ul></div>
    </div>`;
  } else {
    body = `
    <div class="card season-main">
      <h3 style="color:${S.color}">${S.name} · ${S.headline}</h3>
      ${S.when ? `<p class="sub"><b>什么时候做：</b>${S.when}</p>` : ''}
      ${S.core ? `<div class="box key">${S.core}</div>` : ''}
      <h4>怎么做</h4>
      ${li(S.doList)}
      <h4>不要这样</h4>
      <div class="box bad"><ul style="margin:0;padding-left:18px">${S.dont.map((t) => `<li>${t}</li>`).join('')}</ul></div>
    </div>`;
  }

  return `
  <div class="card">
    <h3>四季使用 <span class="tag">${clim.name} · 采暖期 ${clim.heatDays} 天</span></h3>
    <p class="sub">${clim.offSeason}</p>
    <div class="seasonbar">${nav}</div>
    <p class="sub" style="margin-top:8px" ${scene3d ? '' : 'hidden'}>切换季节后，中间三维视图会同步变化。冬季点火并显示被褥，其余三季熄火。夏季炕面换成竹凉席，开启透视可查看蓝色的<b>炕洞通风气流</b>。</p>
  </div>
  ${body}
  <div class="card">
    <h3>四季检查要点</h3>
    ${seasonTable(cur)}
    <div class="box key">${CO_NOTE} 停用期的维护应在确认没有余火后进行。</div>
  </div>
  <div class="card">
    <h3>为什么夏天还要管炕</h3>
    <ul class="note-list">
      <li>炕洞是一个<b>封闭空腔</b>，夏季地面潮气往上走，如果烟道两头都堵死，潮气就闷在炕洞里，炕面返潮、被褥发霉。</li>
      <li>炕体里的干土、炉渣是<b>多孔吸湿材料</b>，吸饱了水之后冬天烧炕要先烤干水分，升温慢一半。</li>
      <li>南方"夏天睡炕"是传统做法：砖石蓄热 + 炕洞通风，炕面比木床、板床凉快。铺上竹凉席就能直接睡。</li>
      <li>北方停火期注意防尘、防鸟筑巢和防雨，请按现场情况维护。</li>
    </ul>
  </div>`;
}

export function tabLocal(state) {
  const { p } = state;
  const clim = CLIMATES[p.climate];
  return `
  <div class="card">
    <h3>${clim.name}：火炕该怎么做 <span class="tag">${clim.sub}</span></h3>
    <dl class="kv">
      <dt>采暖期</dt><dd>约 ${clim.heatDays} 天（${clim.period}）</dd>
      <dt>设计室外温度</dt><dd>${clim.outdoorT} ℃（昼夜 ±${clim.outSwing}℃）</dd>
      <dt>气候特征</dt><dd>${clim.cold}</dd>
    </dl>
    <ul class="note-list">
      ${clim.focus.map((t) => `<li>${t}</li>`).join('')}
    </ul>
    <div class="box key"><b>停火期怎么办：</b>${clim.offSeason}详见"四季"标签页。</div>
  </div>
  <div class="card">
    <h3>其他气候区对比</h3>
    <table class="bom">
      <thead><tr><th>气候区</th><th class="num">采暖期</th><th class="num">设计室外温度</th><th>代表地区</th></tr></thead>
      <tbody>
        ${Object.entries(CLIMATES).map(([k, c]) => `<tr class="${k === p.climate ? 'cur' : ''}"><td><b>${c.name}</b></td><td class="num">${c.heatDays} 天</td><td class="num">${c.outdoorT} ℃</td><td>${c.sub}</td></tr>`).join('')}
      </tbody>
    </table>
    <p class="sub">在左侧"气候区与房间"里切换气候区，设计温度、采暖期、燃料估算和分步教学里的本地提醒会自动跟着变。</p>
  </div>
  <div class="card">
    <h3>参考材料价 <span class="tag">可按当地实际改</span></h3>
    <p class="sub">以下为 2025 年下半年南方某县住建部门公布的建设工程材料信息价（赣县、大余、崇义、石城四地取中值），各地差异较大，采购时以当地最新信息价为准。左侧"参考单价"里可以逐项改成你所在地的价格。</p>
    <table class="bom">
      <thead><tr><th>材料</th><th class="num">参考价</th><th>说明</th></tr></thead>
      <tbody>
        <tr><td>页岩实心砖 240×115×53</td><td class="num">340~436 元/千块</td><td>北方用烧结普通砖或粉煤灰砖</td></tr>
        <tr><td>水泥 P.O42.5 袋装</td><td class="num">365~410 元/吨</td><td>—</td></tr>
        <tr><td>中粗砂</td><td class="num">140~170 元/m³</td><td>—</td></tr>
        <tr><td>碎石 5~25mm</td><td class="num">80~113 元/m³</td><td>—</td></tr>
        <tr><td>螺纹钢 HRB400 Φ10 内</td><td class="num">3405~3473 元/吨</td><td>—</td></tr>
        <tr><td>矿石渣 / 炉渣</td><td class="num">69~80 元/m³</td><td>保温蓄热层用，各地价差大</td></tr>
        <tr><td>商品砼 C25</td><td class="num">约 437 元/m³</td><td>小方量可现场拌合</td></tr>
        <tr><td>竹凉席</td><td class="num">约 25 元/m²</td><td>夏季铺炕面用</td></tr>
      </tbody>
    </table>
    <p class="sub">信息来源：赣县区（2025-12）、大余县（2025-09）、崇义县（2025-04）、石城县（2025-09）住建部门公布的材料价格信息。</p>
  </div>
  <div class="card">
    <h3>燃料选择</h3>
    ${Object.entries(FUELS).map(([, f]) => `<p><b>${f.name}</b>　热值约 ${f.hv} MJ/kg<br><span class="sub">${f.note}</span></p>`).join('')}
  </div>
  <div class="card">
    <h3>灶砌在室内还是室外</h3>
    <p class="sub">两种布局可用于比较模型和预算。实际方案请专业人员现场复核。</p>
    <table class="bom">
      <thead><tr><th>对比项</th><th>室内灶</th><th>室外灶</th></tr></thead>
      <tbody>
        <tr><td>卧室里有无明火</td><td>有</td><td><b>无</b></td></tr>
        <tr><td>CO 中毒风险</td><td>需现场核实</td><td>仍需核实穿墙接缝及排烟</td></tr>
        <tr><td>烟尘、柴灰</td><td>落在卧室</td><td>留在灶间</td></tr>
        <tr><td>灶体 12% 散热</td><td>进房间</td><td>留在室外</td></tr>
        <tr><td>施工</td><td>简单</td><td>要砌过墙烟道，灶间要有防雨棚</td></tr>
      </tbody>
    </table>
    <p class="sub">室外灶模型把灶台放在卧室墙外。按当前参数，过墙烟道经过房间墙 ${r3(state.g.roomWallT * 1000)} mm 和炕墙 ${r3(p.wallT * 1000)} mm。回洞式烟囱也位于墙外。</p>
    <p class="sub">在左侧"灶台与进出火口"里切换"灶台位置"，三维模型、施工图、材料清单和造价会自动跟着变。</p>
  </div>
  <div class="card">
    <h3>什么时候不建议做火炕</h3>
    <ul class="note-list">
      <li>房屋已经做了地暖或中央空调——重复投资。</li>
      <li>房间面积很小（&lt;8m²）且无法设置独立烟囱——排烟条件差。</li>
      <li>住宅位于城区、无法砌筑穿屋面烟囱——可用"电热炕"替代，但舒适度不同。</li>
      <li>家人对烟尘敏感，或无法保障通风和排烟。</li>
      <li>一年里真正需要取暖的时间不到 30 天，且无法接受停火期的封炕维护——火炕的性价比不高。</li>
    </ul>
  </div>`;
}
