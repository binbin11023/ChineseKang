import { cm, stoveFit } from '../stove.js';
import { FIELDS } from '../params.js';
import { WALL_NAMES } from '../layout.js';
import { plainIssue } from './quickPlan.js';

// 按检查项给出下一步。字段名只用于定位完整表单，简易编辑器用专门的入口。
const advice = {
  '烟道高度': ['炕下烟道高度超出范围', '请师傅核对炕下通道从底面到炕板下方的高度。', 'flueH'],
  '烟道坡度': ['烟道两端高差偏小', '请师傅复测烟道两端的高度，核对图上的坡度。', 'slope'],
  '进火口上檐距炕面板底': ['进火口上方的空隙不合适', '请核对进火口上沿到炕板底面的距离。', 'inTopGap'],
  '灶台高度': ['新灶高度超出模型范围', '图中灶高随炕高变化。请师傅对照炕体各层厚度，复核灶台高度。', 'insT'],
  '喉眼（进火口）流速': ['灶和炕之间的烟气速度', '请核对灶通向炕的开口宽、高和设备资料。', 'inW'],
  '烟囱出口流速': ['烟囱出口的烟气速度', '请核对图中烟囱内径与现场是否一致，实际排烟要现场检查。', 'chimIn'],
  '烟气在炕洞内停留时间': ['烟气经过炕下的时间', '核对炕长和炕宽，再请师傅对照图纸检查烟气路线。', 'kang'],
  '烟囱出口烟温': ['烟囱口的烟气温度超出范围', '请师傅核对设备资料和烟道布置，确认实际排烟情况。', 'flueType'],
  '炕体吸热占比': ['炕吸收的热量比例偏低', '先核对模拟选用的燃料是否与设备一致。', 'fuel'],
  '烟囱抽力': ['模拟排烟能力不足', '请专业人员复核烟囱尺寸和整条排烟路径。', 'chimH'],
  '烟囱总高': ['烟囱总高偏低', '请核对从烟囱底部到出口的总高度，屋顶以上的高度需要另量。', 'chimH'],
  '炕面平均温度（24h 模拟）': ['炕面平均温度偏低', '核对所在地区、房间大小和实际保温情况，再比较模拟均温。', 'envelope'],
  '炕面昼夜温差': ['炕面昼夜温差偏大', '对照一天的温度曲线，核对模拟时长和炕体材料。', 'burnH'],
  '炕面最高温度': ['炕面最高温度偏高', '核对模拟输入和当天的最高温度，不能只看平均温度。', 'feedKg'],
  '室温达标小时数（≥12℃）': ['屋里达到 12℃ 的时间偏短', '核对当地气候和房屋保温情况，请师傅评估房间的供暖需求。', 'envelope'],
  '烟道条数与宽度': ['炕下通道宽度不合适', '先核对炕宽，交给师傅复核每条烟道的宽度和布置。', 'kang'],
  '烟囱底部内径': ['烟囱内径超出模型范围', '核对烟囱底部内侧尺寸，量的时候不要算上两边的墙厚。', 'chimIn'],
  '过墙烟道长度': ['穿墙的烟道偏长', '请师傅核对房间墙和炕墙的实际厚度。', 'wallT'],
};

const quickActions = { kang: '改炕尺寸', living: '重新摆家具', openings: '查看门窗', stove: '试配灶和炕' };

export function metricText({ reading, unit, min, max }) {
  const n = reading.toFixed(unit === '米/秒' || unit === '倍' ? 3 : 1);
  // 临界值取整后可能恰好落在参考线上。
  const prefix = min !== null && reading < min && +n >= min ? '略低于 ' : max !== null && reading > max && +n <= max ? '略高于 ' : '';
  return `${prefix}${+n}${unit}`;
}

function reference(c) {
  if (!c.metric) return /\d/.test(c.req) ? plainIssue(c.req) : '';
  const { min, max, unit } = c.metric;
  const rule = min === null ? `不超过 ${max}` : max === null ? `至少 ${min}` : `${min}～${max}`;
  return `${rule}${unit}`;
}

export function issueAdvice({ p, g }, c) {
  const fit = stoveFit(p, g);
  let [title, tip, edit] = advice[c.title] || [c.title, c.note, 'kang'];
  let value = c.metric ? metricText(c.metric) : plainIssue(c.value);
  let goal = reference(c);
  if (c.metric && c.metric.min !== null && c.metric.max !== null) {
    const low = c.metric.reading < c.metric.min;
    title += c.metric.unit === '秒' ? (low ? '偏短' : '偏长') : (low ? '偏慢' : '偏快');
  }
  switch (c.title) {
    case '炕前活动空间':
      title = '炕前留给人走动的地方太窄';
      if (g.layout.roomW < p.kangW) value = `炕宽超过房间 ${cm(p.kangW - g.layout.roomW)} 厘米`;
      tip = `把炕宽调到 ${cm(g.maxKangW)} 厘米以内，再看门能不能打开。`;
      break;
    case '家具与通道试摆':
      title = '家具或通道没摆好';
      tip = '在房间实景里换一侧摆家具，沿图上的虚线检查从门口到炕前和灶前的路线。';
      edit = 'living';
      break;
    case '平面布局边界':
      if (fit.overflow) {
        title = `${g.layout.kangWallName}还差 ${cm(-g.wallSpan.remaining)} 厘米`;
        const other = fit.conflicts.slice(1).map(plainIssue);
        value = [`墙长 ${cm(g.wallSpan.length)} 厘米，当前需要 ${cm(g.wallSpan.length - g.wallSpan.remaining)} 厘米`, ...other].join('。');
        const available = cm(g.kangL + g.wallSpan.remaining);
        tip = available >= 140 ? `试把炕长调到 ${available} 厘米以内，或开启“自动算炕长”。` :
          p.existingStove ? '按实测灶位放不下最短的炕。请复量灶侧到墙的距离，和师傅商量其他布局。' : '这面墙放不下最短的炕，试选更短的新灶或换一面墙。';
        edit = 'stove';
      } else if (fit.blocked) {
        title = '灶口贴着墙';
        tip = p.existingStove ? '按实物复核灶口朝向和灶侧到墙的距离。' : '在灶台设置里把灶口转向炕前方，再看平面图。';
        edit = 'stove';
      } else if (/房门|窗户/.test(c.value)) {
        title = '门窗和当前布局有冲突';
        tip = '打开平面图核对门窗位置。门窗已固定时，请保留实测位置，改炕尺寸或换一面墙。';
        edit = 'openings';
      } else if (/灶台/.test(c.value)) {
        title = '灶台超过可用空间';
        tip = '请核对灶台进深和灶背到墙的距离。';
        edit = 'stove';
      } else {
        title = '火炕超出房间';
        tip = '先核对炕宽和靠墙方向，确保整张炕都在房间里。';
      }
      break;
    case '灶台与火炕匹配':
      if (p.existingStove && g.chimLeft && p.stoveBack < g.chimOuter - 1e-9) {
        title = '灶背和图上的烟囱重叠';
        value = `灶背到${g.layout.kangWallName}填了 ${cm(p.stoveBack)} 厘米`;
        tip = `打开灶台图，沿蓝线复量灶背到${g.layout.kangWallName}的距离。如果量得没错，请师傅重新看布局。`;
        if (!g.pot.fits) tip += `当前灶台还放不下直径 ${g.pot.diameter} 厘米的锅，请一并核对。`;
      } else if (!g.pot.fits) {
        title = '灶台放不下选的锅';
        tip = p.existingStove ? '量锅口最宽处，再核对灶长和进深。按实测值填写。' : '在灶台设置里选能放下的锅，或保留锅径，试用更大的灶台。';
      } else {
        title = '灶和炕之间的开口没完全对齐';
        value = '只有一部分开口对准了炕下的烟道';
        tip = p.existingStove ? '复量灶台进深和灶背到墙的距离。保留实测灶位，试调炕宽。' : '打开灶台平面图，试调灶台进深或炕宽。';
      }
      edit = 'stove';
      break;
    case '进出烟口净空':
      title = '烟气在图里走不通';
      value = [g.inlet.blocked && '从灶通往炕下的开口被挡住了',
        g.clearanceWarnings.some(w => w.includes('出烟口')) && '炕下的烟道没有连到烟囱'].filter(Boolean).join('。') || value;
      tip = g.inlet.blocked ? '先核对灶背到墙的距离、灶台进深和炕宽。再请师傅核对接口。' : '请师傅对照剖面图检查出烟口和炕下通道的位置。';
      edit = g.inlet.blocked ? 'stove' : 'outH';
      break;
    case '灶膛和烟口尺寸':
      title = '灶膛或烟口尺寸需要复核';
      edit = c.value.startsWith('出烟口') ? 'outH' : 'inH';
      break;
  }
  if (c.metric && g.smokePauseReason) {
    value = '暂不显示模拟值';
    tip = '先处理布局或烟道开口问题，再查看重新计算的结果。';
    edit = g.clearanceWarnings.length && !g.inlet.blocked ? 'outH' : 'stove';
    goal = '';
  }
  const action = edit === 'stove' && p.existingStove ? '核对已有灶' : quickActions[edit] || `核对${FIELDS.get(edit).label}`;
  return { ...c, rawTitle: c.title, title, value, goal, tip, edit, action };
}

export function describeChanges({ p, g }, { after, patch }) {
  const next = after.g;
  const lines = [];
  function line(label, from, to, unit = '') {
    if (from !== to) lines.push({ label, from: `${from}${unit}`, to: `${to}${unit}` });
  }
  line(patch.autoKang ? '炕长改为自动' : '炕长', cm(g.kangL), cm(next.kangL), ' 厘米');
  line('炕宽', cm(p.kangW), cm(after.p.kangW), ' 厘米');
  line('新灶长度', cm(p.stoveL), cm(after.p.stoveL), ' 厘米');
  line('新灶进深', cm(p.stoveW), cm(after.p.stoveW), ' 厘米');
  line('自动配锅直径', g.pot.diameter, next.pot.diameter, ' 厘米');
  line('新灶位置', g.layout.stoveWallName, next.layout.stoveWallName);
  line('灶口朝向', g.layout.facingName, next.layout.facingName);
  const side = (params, layout) => params.furnitureSide === 'auto' ? '自动' : '靠' + WALL_NAMES[layout.walls[params.furnitureSide === 'start' ? 'left' : 'right']];
  if (patch.furnitureSide) line('家具位置', side(p, g.layout), side(after.p, next.layout));
  const where = opening => opening ? WALL_NAMES[opening.wall] : '未布置';
  for (const [key, name] of [['door', '门'], ['window', '窗']]) {
    if (p[key + 'Wall'] !== 'auto') continue;
    const a = g.layout[key], b = next.layout[key];
    if (where(a) !== where(b)) line(`自动排${name}`, where(a), where(b));
    else if (a && b && Math.abs(a.roomStart - b.roomStart) > 1e-8) {
      lines.push({ label: `自动排${name}`, from: where(a), to: `挪动 ${cm(Math.abs(a.roomStart - b.roomStart))} 厘米` });
    }
  }
  line('模拟燃料量 / 次', p.feedKg, after.p.feedKg, ' 千克');
  line('模拟每次时长', p.burnH, after.p.burnH, ' 小时');
  return lines;
}
