import { DEFAULTS, DEFAULT_PRICES, FLUE_TYPES, KANG_TYPES, FUELS, FINISH, STOVE_POS, CLIMATES } from './geom.js';
import { ENVELOPE, FEED_KG_RANGE, r2 } from './calc.js';
import { WALL_NAMES } from './layout.js';
import { STOVE_KINDS } from './appliances.js';

const wallChoices = [['auto', '自动避让'], ...Object.entries(WALL_NAMES)];

// ================= 参数表单定义 =================
export const SCHEMA = [
  {
    group: '气候区与房间', open: true, items: [
      { k: 'climate', label: '气候区', type: 'select', options: Object.entries(CLIMATES).map(([v, o]) => [v, `${o.name}（${o.sub}）`]), noteKey: 'climate' },
      { k: 'roomL', label: '房间长', unit: 'm', min: 2.4, max: 8, step: .01, nudge: .1 },
      { k: 'roomW', label: '房间进深', unit: 'm', min: 2.2, max: 6, step: .01, nudge: .1 },
      { k: 'roomH', label: '层高', unit: 'm', min: 2.4, max: 4, step: .01, nudge: .05 },
      { k: 'windowW', label: '窗宽', unit: 'm', min: 0.6, max: 3, step: 0.01 },
      { k: 'windowH', label: '窗高', unit: 'm', min: 0.6, max: 2, step: 0.01 },
      {
        k: 'envelope', label: '围护结构条件', type: 'select',
        options: Object.entries(ENVELOPE).map(([v, o]) => [v, o.name]),
        note: '采暖期短的地区，做吊顶保温通常比加大火量更省钱。',
      },
      { k: 'outdoorT', label: '室外设计温度', unit: '℃', min: -30, max: 10, step: 0.5, note: '切换气候区时会自动带入该区典型值，可再手动调整。' },
      { k: 'outSwing', label: '昼夜温差', unit: '℃', min: 0, max: 12, step: 0.5 },
      { k: 'indoorT', label: '室内目标温度', unit: '℃', min: 10, max: 22, step: 1, note: '火炕房间靠辐射取暖，南方 12~16℃ 即可，北方可到 16~18℃。' },
      { k: 'ach', label: '换气次数', unit: '次/h', min: 0.2, max: 1.5, step: 0.1 },
    ],
  },
  {
    group: '户型与门窗', open: false, items: [
      { k: 'kangWall', label: '炕体靠墙', type: 'select', options: Object.entries(WALL_NAMES) },
      { k: 'stoveSide', label: '面向炕看灶台位置', type: 'select', options: [['left', '炕左端'], ['right', '炕右端']] },
      { k: 'stoveFacing', label: '灶口朝向', type: 'select', options: [['front', '朝炕前方'], ['side', '朝炕端外侧']] },
      { k: 'doorWall', label: '房门所在墙', type: 'select', options: wallChoices },
      { k: 'doorW', label: '房门宽度', unit: 'm', min: 0.6, max: 1.5, step: 0.01 },
      { k: 'doorOffset', label: '房门距墙端', unit: 'm', min: 0, max: 7.4, step: 0.05,
        note: '俯视图上方为后墙。横墙从右端量，竖墙从前端量。门高 2 m，按向内开启 90° 检查。' },
      { k: 'windowWall', label: '窗户所在墙', type: 'select', options: wallChoices },
      { k: 'windowOffset', label: '窗中心偏移', unit: 'm', min: -3.7, max: 3.7, step: 0.05,
        note: '0 表示居中，正数向右或向前。自动避让会调整位置，选定墙面后按输入值布置。' },
      { k: 'roomScene', label: '房间实景', type: 'select', options: [['off', '关闭'], ['both', '衣柜和桌凳'], ['desk', '桌凳'], ['storage', '衣柜'], ['empty', '只看空间']] },
      { k: 'furnitureSide', label: '家具优先位置', type: 'select', options: [['auto', '自动摆放'], ['start', '靠灶一端'], ['end', '远离灶一端']] },
      { k: 'personSpot', label: '人物位置', type: 'select', options: [['kang', '炕前'], ['stove', '灶前'], ['entry', '门口'], ['off', '隐藏人物']] },
      { k: 'showWalk', label: '显示通道示意', type: 'check' },
    ],
  },
  {
    group: '炕体', open: true, items: [
      { k: 'autoKang', label: '炕长自动适配房间', type: 'check' },
      { k: 'kangL', label: '炕长', unit: 'm', min: 1.4, max: 4.2, step: .01, nudge: .05, dep: '!autoKang' },
      { k: 'kangW', label: '炕宽', unit: 'm', min: 1.2, max: 2.6, step: .01, nudge: .05 },
      { k: 'type', label: '炕型', type: 'select', options: Object.entries(KANG_TYPES).map(([v, o]) => [v, o.name]), noteKey: 'type' },
      { k: 'insT', label: '保温层厚', unit: 'm', min: 0.03, max: 0.35, step: 0.01, note: '落地炕 200~300mm（干土/炉渣）；架空炕 50~80mm（炉渣板）。' },
      { k: 'flueH', label: '烟道高度', unit: 'm', min: 0.15, max: 0.45, step: 0.01, note: '规范 180~400mm。' },
      { k: 'slabT', label: '炕面板厚', unit: 'm', min: 0.06, max: 0.15, step: 0.01, note: '规范推荐 80~100mm。' },
      { k: 'plasterT', label: '找平抹面厚', unit: 'm', min: 0.02, max: 0.06, step: 0.005 },
      { k: 'wallT', label: '炕墙厚', unit: 'm', min: 0.12, max: 0.37, step: 0.01 },
      { k: 'slope', label: '烟道坡度', unit: '‰', min: 2, max: 20, step: 1, scale: 0.001, note: '规范 ≥5‰。底面沿烟气流动方向抬高，烟囱侧最高。' },
    ],
  },
  {
    group: '烟道形式', open: true, items: [
      { k: 'flueType', label: '烟道布置', type: 'select', options: Object.entries(FLUE_TYPES).map(([v, o]) => [v, o.name]), noteKey: 'flueType' },
    ],
  },
  {
    group: '灶台与进出火口', open: true, items: [
      { k: 'existingStove', label: '已有灶台，按实测位置配炕', type: 'check' },
      { k: 'stoveKind', label: '灶型', type: 'select', options: Object.entries(STOVE_KINDS).map(([key, v]) => [key, v.name]) },
      { k: 'stovePos', label: '灶台位置', type: 'select', options: Object.entries(STOVE_POS).map(([v, o]) => [v, o.name]), noteKey: 'stovePos' },
      { k: 'stoveL', label: '灶台长', unit: 'm', min: 0.6, max: 2, step: 0.01, note: '与炕长同方向。室内灶会占用这段墙长。' },
      { k: 'stoveW', label: '灶台宽', unit: 'm', min: 0.6, max: 1.2, step: 0.01, note: '灶台进深，与炕宽同方向。' },
      { k: 'stoveHeight', dep: 'existingStove', label: '实测灶面高', unit: 'm', min: .3, max: 1.2, step: .01 },
      { k: 'stoveOffset', dep: 'existingStove', label: '灶侧到端墙', unit: 'm', min: 0, max: 7.4, step: .01 },
      { k: 'stoveBack', dep: 'existingStove', label: '灶背到炕靠墙', unit: 'm', min: 0, max: 7.4, step: .01 },
      { k: 'potSize', label: '锅口直径', type: 'select', options: [
        ['auto', '按灶台自动配锅'],
        ...Array.from({length: 61}, (_, i) => [String(i + 30), `${i + 30} 厘米`]),
      ], note: '按锅口直径试配。锅沿、深度与灶面开孔需另行核对。' },
      { k: 'inW', label: '进火口宽（喉眼）', unit: 'm', min: 0.16, max: 0.36, step: 0.01, note: '规范 200~240mm。' },
      { k: 'inH', label: '进火口高', unit: 'm', min: 0.14, max: 0.30, step: 0.01, note: '规范 180~240mm。' },
      { k: 'inTopGap', label: '进火口上檐距板底', unit: 'm', min: 0.03, max: 0.15, step: 0.01, note: '规范 50~100mm。留出"火舌"空间，防止板底局部过热开裂。' },
      { k: 'outW', label: '出烟口宽', unit: 'm', min: 0.14, max: 0.30, step: 0.01 },
      { k: 'outH', label: '出烟口高', unit: 'm', min: 0.12, max: 0.30, step: 0.01 },
    ],
  },
  {
    group: '烟囱', open: true, items: [
      { k: 'chimIn', label: '烟囱内径', unit: 'm', min: 0.10, max: 0.26, step: 0.01, note: '上小下大，底部 120~240mm。' },
      { k: 'chimH', label: '烟囱总高', unit: 'm', min: 2.5, max: 7, step: 0.01, note: '总高 ≥3.5m 且高出屋脊 0.5m。不是越高越好。' },
    ],
  },
  {
    group: '燃料与运行', open: true, items: [
      { k: 'fuel', label: '燃料', type: 'select', options: Object.entries(FUELS).map(([v, o]) => [v, o.name]), noteKey: 'fuel' },
      { k: 'feedKg', label: '每次投料量', unit: 'kg', ...FEED_KG_RANGE },
      { k: 'burnH', label: '每次燃烧时长', unit: 'h', min: 0.5, max: 8, step: 0.5 },
      { k: 'burns', label: '每天烧火次数', unit: '次', min: 1, max: 4, step: 1 },
      { k: 'surfT', label: '目标炕面温度', unit: '℃', min: 25, max: 55, step: 1, note: '被褥下 30~45℃ 舒适；超过 60℃ 会烫伤并加速开裂。' },
      { k: '_match', label: '', type: 'button', text: '按目标炕温自动配燃料' },
    ],
  },
  {
    group: '面层与炕面板', open: false, items: [
      { k: 'finish', label: '炕面装饰', type: 'select', options: Object.entries(FINISH).map(([v, o]) => [v, o.name]) },
      { k: 'slabType', label: '炕面板做法', type: 'select', options: [['cast', '现浇 C25 钢筋混凝土板'], ['precast', '预制空心板（省工省钢筋）']] },
    ],
  },
  {
    group: '参考单价（可按当地实际改）', open: false, items: [
      { k: 'prices.brick', label: '页岩实心砖', unit: '元/块' },
      { k: 'prices.cement', label: '水泥 P.O42.5', unit: '元/kg' },
      { k: 'prices.sand', label: '中粗砂', unit: '元/m³' },
      { k: 'prices.gravel', label: '碎石', unit: '元/m³' },
      { k: 'prices.steel', label: '螺纹钢 Φ8', unit: '元/kg' },
      { k: 'prices.slag', label: '炉渣 / 干土', unit: '元/m³' },
      { k: 'prices.labor', label: '瓦工', unit: '元/工日' },
      { k: 'prices.labor2', label: '小工', unit: '元/工日' },
      { k: 'prices.fuelPrice', label: '燃料', unit: '元/kg', note: '柴自砍可填 0；外购松柴约 0.4~0.6 元/kg。' },
    ],
  },
];

export const FIELDS = new Map(SCHEMA.flatMap(group => group.items.map(item => [item.k, item])));

export const PRESETS = {
  std: {},
  outdoor: { stovePos: 'out', autoKang: true, flueH: 0.26, feedKg: 12 },
  small: { roomL: 3.0, roomW: 2.7, roomH: 2.7, kangL: 2.1, kangW: 1.6, windowW: 1.2 },
  big: { roomL: 4.5, roomW: 3.9, roomH: 3.0, kangW: 2.0, windowW: 2.0 },
  elder: { roomL: 3.3, roomW: 3.0, roomH: 2.7, kangW: 1.7, type: 'jiakong', insT: 0.05, windowW: 1.2 },
  long: { roomL: 4.2, roomW: 3.0, roomH: 2.8, kangW: 1.7, flueType: 'zhidong', kangL: 2.95 },
  flower: { flueType: 'huadong', kangL: 2.35, feedKg: 12, burnH: 4, burns: 2 },
  north: { climate: 'huabei', roomL: 3.9, roomW: 3.6, roomH: 2.8, kangW: 1.9, envelope: 'roof', burns: 3, feedKg: 12, insT: 0.18 },
  dongbei: { climate: 'dongbei', roomL: 4.2, roomW: 3.9, roomH: 2.8, kangW: 2.0, envelope: 'full', flueType: 'huadong', burns: 3, burnH: 4, feedKg: 14, insT: 0.26, chimH: 4.8 },
};

export function presetParams(name, current) {
  const preset = PRESETS[name];
  const p = { ...structuredClone(DEFAULTS), ...preset };
  if (preset.climate) applyClimateDefaults(p, preset);
  p.prices = { ...current.prices };
  if (p.fuel !== current.fuel) delete p.prices.fuelPrice;
  p.optionalItems = { ...current.optionalItems };
  return p;
}

export function applyClimateDefaults(p, explicit = {}) {
  for (const key of ['outdoorT', 'outSwing', 'indoorT']) {
    if (!Number.isFinite(explicit[key])) p[key] = CLIMATES[p.climate][key];
  }
}

// 保留以分计价的精度，避免大数运算溢出。表单、报价弹窗与文件读取共用上限。
export const MAX_PRICE = 99999999.99;
const isRecord = obj => obj !== null && typeof obj === 'object' && !Array.isArray(obj);

// 数值按与滑杆相同的范围与步长取整，输入和返回值均为模型单位。
export function normalizeNumber(field, value) {
  const scale = field.scale || 1;
  const units = Math.max(field.min, Math.min(field.max, value / scale));
  const steps = Math.round((units - field.min) / field.step + 1e-9);
  return Number(((field.min + steps * field.step) * scale).toFixed(6));
}

// 存档、链接按字段容错。文件导入则先校验整份参数，失败时不改动当前方案。
export function loadParams(params, base = DEFAULTS, strict = false) {
  const p = structuredClone(base);
  const invalid = key => {
    if (strict) throw new Error('参数无效或超出范围（' + key + '）');
  };
  if (!isRecord(params)) {
    invalid('params');
    return p;
  }
  if (typeof params.climate === 'string' && Object.hasOwn(CLIMATES, params.climate)) {
    p.climate = params.climate;
    applyClimateDefaults(p, params);
  }
  for (const [key, field] of FIELDS) {
    if (field.type === 'button' || key.startsWith('prices.') || !Object.hasOwn(params, key)) continue;
    const value = params[key];
    if (field.type === 'select') {
      if (field.options.some(([v]) => v === value)) p[key] = value;
      else invalid(key);
    } else if (field.type === 'check') {
      if (typeof value === 'boolean') p[key] = value;
      else invalid(key);
    } else if (Number.isFinite(value)) {
      const normalized = normalizeNumber(field, value);
      if (Math.abs(normalized - value) > 1e-9) invalid(key);
      p[key] = normalized;
    } else invalid(key);
  }
  // 旧设计的隐藏厚度使用对应墙、板的表单上限，避免后续缩小炕宽时隔墙占满内腔。
  for (const [key, limit] of [['partT', FIELDS.get('wallT').max], ['finishT', FIELDS.get('slabT').max]]) {
    if (!Object.hasOwn(params, key)) continue;
    const value = params[key];
    if (Number.isFinite(value) && value > 0 && value <= limit) p[key] = value;
    else invalid(key);
  }
  if (p.fuel !== base.fuel) delete p.prices.fuelPrice;
  if (Object.hasOwn(params, 'prices') && !isRecord(params.prices)) invalid('prices');
  if (isRecord(params.prices)) {
    for (const key of [...Object.keys(DEFAULT_PRICES), 'baseConcrete', 'fuelPrice']) {
      if (!Object.hasOwn(params.prices, key)) continue;
      const value = params.prices[key];
      if (value === null && DEFAULT_PRICES[key] === null) p.prices[key] = null;
      else if (value === null && DEFAULT_PRICES[key] === undefined) delete p.prices[key];
      else if (Number.isFinite(value) && value >= 0 && value <= MAX_PRICE) {
        if (Math.abs(r2(value) - value) > 1e-9) invalid('prices.' + key);
        p.prices[key] = r2(value);
      }
      else invalid('prices.' + key);
    }
  }
  if (Object.hasOwn(params, 'optionalItems') && !isRecord(params.optionalItems)) invalid('optionalItems');
  for (const key of Object.keys(DEFAULTS.optionalItems)) {
    if (!Object.hasOwn(params.optionalItems ?? {}, key)) continue;
    const value = params.optionalItems[key];
    if (typeof value === 'boolean') p.optionalItems[key] = value;
    else invalid('optionalItems.' + key);
  }
  return p;
}

export function parseDesignFile(text) {
  try { return JSON.parse(text.replace(/^\uFEFF/, '')); }
  catch { throw new Error('JSON 格式错误，请选择本工具导出的设计文件'); }
}

export function importDesign(input) {
  const data = typeof input === 'string' ? parseDesignFile(input) : input;
  if (!isRecord(data?.params) || !['roomL', 'roomW', 'kangL', 'kangW', 'flueType'].every(k => Object.hasOwn(data.params, k))) {
    throw new Error('缺少设计参数，请选择本工具导出的 JSON 文件');
  }
  return loadParams(data.params, DEFAULTS, true);
}
