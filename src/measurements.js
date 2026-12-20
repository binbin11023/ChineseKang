import { FIELDS, normalizeNumber } from './params.js';
import { WALL_NAMES } from './layout.js';
import { derive } from './geom.js';
import { compute } from './calc.js';
import { cm } from './stove.js';

const plain = {
  roomL:'房间长',roomW:'房间宽',roomH:'房间高',stoveL:'灶长',stoveW:'灶台进深',stoveHeight:'灶面高',
  envelope:'墙和屋顶保温',stoveFacing:'添柴口朝向',inW:'进火口宽',inTopGap:'开口上方空隙',
  flueH:'烟道净高',chimIn:'烟囱内径',slope:'图纸烟道坡度',doorW:'门内宽',windowW:'窗内宽',
};
const insulation = [['raw','无保温、单层玻璃'],['roof','吊顶保温'],['full','外墙和吊顶保温、双层玻璃']];

// 输入和复查都使用原参数表的范围。实测值若超出模型范围，保留用户输入供修正，不自动取近似值。
export function readingField(key, state, label, scale = 100) {
  const { p, g } = state;
  const spec = FIELDS.get(key);
  label ||= plain[key] || spec.label;
  if (spec.type === 'select') {
    let options = key === 'envelope' ? insulation : spec.options;
    if (key === 'stoveFacing') options = [['front',`朝${WALL_NAMES[g.layout.walls.front]}`], ['side',`朝${g.layout.stoveWallName}方向`]];
    if (key === 'potSize') options = [['auto',`${p.existingStove ? '暂估' : '自动'} ${g.pot.autoCm} 厘米`], ...options.slice(1)];
    return { key, label, value:p[key], options };
  }
  const slope = key === 'slope';
  if (slope) scale = 1000;
  const unit = slope ? '‰' : scale === 1 ? '米' : '厘米';
  const convert = x => Number((x * (spec.scale || 1) * scale).toFixed(5));
  const value = key === 'kangL' ? g.kangL : p[key];
  return { key,label,unit,scale,value: +(value * scale).toFixed(5),
    min:convert(spec.min),max:convert(spec.max),step:convert(spec.step) };
}

export function measurementFields({topic}, state) {
  const { p, g } = state, f = g.layout;
  const along = ['back','front'].includes(p.kangWall) ? 'roomL' : 'roomW';
  const across = along === 'roomL' ? 'roomW' : 'roomL';
  const existing = p.existingStove, heater = p.stoveKind === 'heater';
  const stove = ['stoveL','stoveW',(existing || heater) && 'stoveHeight',!heater && 'potSize'];
  const position = existing ? ['stoveBack',!g.stoveOut && 'stoveOffset'] : [];
  const fields = {
    back:[...position,...stove],
    size:[...stove,...position,!existing && !g.stoveOut && along,'stoveFacing'],
    height:['flueH','insT','slabT','plasterT'],
    pot:['potSize','stoveL','stoveW'],
    face:['stoveFacing',...position],
    gap:['inTopGap','inH'], channelHeight:['flueH'],channelWidth:['kangW','wallT'],
    inlet:['inW','inH',...position,'stoveW','kangW'],outlet:['outW','outH','flueH'],
    chimney:['chimH','chimIn'],bore:['chimIn'],exhaust:['chimH','chimIn'],
    span:[along,!g.stoveOut && 'stoveL',existing && !g.stoveOut && 'stoveOffset','kangL'],
    opening:['doorW','windowW','windowH','doorWall','windowWall'],
    walk:['doorW',across,'kangW','furnitureSide'],front:[across,'kangW'],
    surface:['kangL','kangW','finish','envelope'],room:['roomL','roomW','roomH','windowW','envelope'],
    slope:['slope'],channel:['kangL','kangW','flueH','wallT'],
  }[topic] || [];
  const labels = {
    stoveL: heater ? '炉身长' : '灶长', stoveW: heater ? '炉身进深' : '灶台进深',
    stoveHeight: heater ? '炉身高' : '灶面高',
    stoveOffset:`灶侧到${f.stoveWallName}`, stoveBack:`灶背到${f.kangWallName}${g.stoveOut ? '延长线' : ''}`,
    potSize:g.pots.length === 2 ? '每口锅直径' : '锅口直径',
  };
  if (['size','span'].includes(topic)) labels[along] = `${f.kangWallName}全长`;
  if (['walk','front'].includes(topic)) labels[across] = '两墙间全宽';
  return fields.filter(Boolean).map(k => readingField(k, state, labels[k]));
}

export function readMeasurement(field, raw) {
  const { key, options, label, min, max, step, scale, unit } = field;
  if (options) {
    if (!options.some(([k]) => k === raw)) throw new Error(`请选择${label}`);
    return raw;
  }
  const n = Number(raw);
  if (!/^\d+(?:\.\d+)?$/.test(raw) || !Number.isFinite(n) || n < min || n > max) {
    throw new Error(`${label}请填 ${min}～${max} ${unit}${min === 0 ? '，贴墙填 0' : ''}`);
  }
  const value = normalizeNumber(FIELDS.get(key), n / scale);
  if (Math.abs(n - value * scale) > 1e-7) throw new Error(`${label}按 ${step} ${unit}填写，原值未改动`);
  return value;
}

export function measurementTrial(state, patch) {
  const p = { ...state.p, ...patch };
  const g = derive(p);
  return { p,g,r:compute(p,g),siteRecords:state.siteRecords };
}

export function trialSize(item,{ g, p, r }) {
  if (item.topic === 'height') return `灶高 ${cm(g.stoveH)} 厘米`;
  if (item.topic === 'channelWidth') return `每道净宽 ${cm(g.chW)} 厘米`;
  if (item.topic === 'slope') return `总抬升 ${cm(g.riseTotal)} 厘米`;
  if (item.topic === 'front') return `炕前剩 ${cm(g.layout.roomW - g.kangW)} 厘米`;
  if (item.topic === 'room') return `室温模拟达标 ${r.sim.comfortHours.toFixed(1)} 小时`;
  return `${p.autoKang ? '自动算得' : ''}炕长 ${cm(g.kangL)} 厘米`;
}
