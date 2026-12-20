// 几何推导模块
// 单位：米。坐标系：x 向右（房间长），z 向后墙=0、向室内为正（房间进深），y 向上。
// 所有部件最终表示成"盒子"列表，供三维场景和二维图纸共用。
import { LAYOUT_DEFAULTS, WALL_NAMES, placeOpenings, roomLayout } from './layout.js';
import { cooktop } from './appliances.js';
import { livingPlan } from './living.js';

export const FLUE_TYPES = {
  huidong: {
    name: '回洞式（倒卷帘）',
    short: '回洞',
    desc: '烟囱与灶同在一端。烟气先进外侧烟道走到炕尾，折返后从靠后墙的烟道回到烟囱。烟气行程最长、换热最充分、炕面最均匀，适合冬季间歇烧炕、要求蓄热的情况。',
  },
  zhidong: {
    name: '直洞式',
    short: '直洞',
    desc: '烟气由分烟板分配到各条平行烟道，直行到炕尾汇合后进烟囱。实际排烟效果和倒烟风险需现场评估。',
  },
  huadong: {
    name: '花洞式',
    short: '花洞',
    desc: '直洞布置，但在每条烟道内交错砌挡砖，让烟气蛇形绕行。换热面积最大、蓄热最强，阻力也最大，适合柴多、能长时间持续烧炕的家庭。',
  },
};

export const KANG_TYPES = {
  luodi: { name: '落地炕', desc: '炕洞底部铺 200~300mm 干土或炉渣做保温蓄热层，造价低、蓄热好，农村自建房首选。' },
  jiakong: { name: '架空炕', desc: '炕底架空，底部向室内散热，升温快、热效率高，但蓄热较弱、造价略高。' },
};

// 气候区：决定采暖期长短、设计温度、封炕与防潮的侧重
export const CLIMATES = {
  nanfang: {
    name: '南方湿冷区',
    sub: '赣州、湘赣、江南、闽西北',
    heatDays: 75,
    outdoorT: 4, outSwing: 3, indoorT: 14,
    period: '12 月中 ~ 2 月中',
    cold: '最冷月平均 7~9℃，极端最低可到 −5℃（赣州石城 2025-01-12 实测 −5.3℃）；年降水量 1400~1700mm，4—6 月占全年 45% 以上。',
    focus: [
      '<b>湿冷是主要矛盾。</b>绝对温度不算低，但湿度高、阴雨多，体感温度明显偏低。火炕的<b>辐射取暖</b>在这种气候下比空调、电暖器更舒服。',
      '<b>采暖期短 → 间歇运行。</b>推荐回洞式（倒卷帘）：烟气行程长、蓄热好、停火后凉得慢，最省柴。',
      '<b>防潮是第一位。</b>回南天、梅雨季地面返潮严重，炕底必须满铺防潮层，保温材料必须干燥。',
      '<b>无霜期长、冻土浅。</b>不需要深基础，落地炕即可。',
      '<b>注意倒烟风险。</b>烟囱出口流速为估算值，实际排烟情况需现场复核。',
    ],
    offSeason: '一年有 9~10 个月不烧炕，<b>封炕与通风防潮比烧炕本身更重要</b>——炕洞是空腔，长期封闭在湿热环境里必然发霉、返潮。',
  },
  jianghuai: {
    name: '江淮过渡区',
    sub: '合肥、南京、皖北、鄂北',
    heatDays: 95,
    outdoorT: 0, outSwing: 4, indoorT: 15,
    period: '11 月底 ~ 3 月初',
    cold: '最冷月平均 2~4℃，极端最低 −8℃ 左右；冬季干湿交替，兼顾防潮与保温。',
    focus: [
      '<b>冷热两头都要管。</b>采暖期比南方长约 20 天，但夏季同样湿热，封炕防潮不能省。',
      '<b>推荐回洞式或花洞式。</b>采暖期接近 3 个月，蓄热好的炕型更省柴。',
      '<b>围护结构比火量更值钱。</b>先把吊顶保温做上，比加大每次投料量划算得多。',
    ],
    offSeason: '春秋两季各 2~3 个月不烧炕，夏季必须通风防潮；冬季可连续烧，蓄热层可以薄一点。',
  },
  huabei: {
    name: '北方寒冷区',
    sub: '华北、关中、鲁西北',
    heatDays: 135,
    outdoorT: -10, outSwing: 6, indoorT: 16,
    period: '11 月中 ~ 3 月中',
    cold: '最冷月平均 −5~−1℃，极端最低 −18℃ 左右；空气干燥、雨雪少。',
    focus: [
      '<b>采暖期较长。</b>投料频率和时长只用于比较模拟结果，实际运行需遵循现场方案。',
      '<b>干燥少雨，防潮压力小。</b>防潮层仍要做（防止地面返潮），但不必按南方标准加厚。',
      '<b>保温层可以薄一些。</b>蓄热比保温更重要，落地炕 150~200mm 干土即可。',
      '<b>烟囱要保温。</b>室外段烟囱结露结霜会腐蚀，内壁要勾缝密实。',
    ],
    offSeason: '4~10 月不烧炕，气候干燥，<b>重点是防尘、防鸟筑巢、烟囱防雨</b>，而不是防潮。',
  },
  dongbei: {
    name: '东北严寒区',
    sub: '辽宁、吉林、黑龙江',
    heatDays: 180,
    outdoorT: -22, outSwing: 8, indoorT: 18,
    period: '10 月中 ~ 4 月中',
    cold: '最冷月平均 −18~−10℃，极端最低 −30℃ 以下；采暖期长达半年。',
    focus: [
      '<b>这是火炕的老家。</b>炕是主采暖设备而非补充，蓄热层要厚（250~300mm），炕面板配筋要足。',
      '<b>注意冬季通风。</b>勿因室外寒冷阻碍进风或排烟。',
      '<b>烟囱必须保温。</b>严寒地区烟囱外壁结霜、结焦很常见，室外段建议做保温或用双层烟道。',
      '<b>冻土深。</b>落地炕的地面必须做在冻土线以下或做防冻胀处理。',
    ],
    offSeason: '5~9 月不烧炕，气候干燥凉爽，<b>封炕以防尘、防虫鼠、防雨为主</b>；停火后要彻底清灰，防止残灰吸潮板结。',
  },
};

// 四季使用：采暖季怎么睡炕，其余三季怎么隔热防潮
export const SEASONS = {
  winter: {
    name: '冬季 · 采暖季',
    tag: '烧炕',
    color: '#c2410c',
    headline: '烧炕、睡炕、控温',
    sleep: [
      '<b>先确认燃料完全燃尽。</b>没有明火时，余烬仍可能产生一氧化碳（CO）。有余火或无法确认时，不要入睡，不要为保温限制排烟。',
      '<b>保持通风和排烟畅通。</b>请专业人员现场核实进风、排烟和烟道气密性。只留窗缝无法保证通风量。',
      '<b>安装并维护 CO 报警器。</b>按产品说明和当地要求确定位置、测试和更换。CO 无色无味，没闻到烟味或报警器未响都不能排除危险。',
      '<b>报警或怀疑中毒时，立即撤到室外空气新鲜处。</b>从室外呼叫救援，疑似中毒请拨打 120。未经救援人员确认安全，不要返回。',
      '留意被褥下的实际温度，避免长时间接触过热的炕面。',
    ],
    temp: [
      ['30~45℃', '舒适区，被褥下体感刚好'],
      ['45~50℃', '偏热，褥子加厚到 8~10cm'],
      ['>55℃', '过烫，必须减火或加褥子'],
      ['<25℃', '偏凉，勿靠限制排烟保温'],
    ],
    doList: [
      '请专业人员定期检查灶具、烟囱和烟道，及时处理堵塞、破损和接缝松动。',
      '发现漏烟、倒烟或排烟异常时，停止使用，撤到室外并求助。经专业人员检查处理后再使用。',
      '使用前核实设备适用的燃料。投料量和燃烧时长只用于模拟。',
    ],
    dont: [
      '为保温闷火过夜或阻碍排烟。',
      '仅凭火焰熄灭、闻不到烟味或报警器未响判断安全。',
      '用报警器代替日常通风和烟道检查。',
    ],
  },
  spring: {
    name: '春季 · 停火封炕',
    tag: '封炕',
    color: '#7a8b99',
    headline: '停用前确认无余火，检查积灰和防潮措施',
    when: '采暖季结束、准备长期停用时',
    doList: [
      '<b>先确认燃料完全燃尽、设备彻底冷却。</b>无法确认时不要清灰或封闭烟道，请专业人员检查。',
      '按维护方案清理灶膛、炕洞和烟囱的积灰，检查接缝、裂纹及防雨设施。',
      '请专业人员根据烟道结构和现场通风条件确定停用期间插板、清扫口和通风口的状态。',
      '清理炕面，保持干燥，检查是否有积水或返潮。',
    ],
    dont: [
      '把每天停火当作长期停用，未确认无余火就封闭烟道。',
      '只按季节或固定天数判断设备已冷却。',
    ],
  },
  summer: {
    name: '夏季 · 隔热防潮',
    tag: '隔热',
    color: '#1a6fb4',
    headline: '长期停用时检查通风与防潮',
    when: '停用期间，尤其是潮湿多雨的时段',
    core: '蓝色气流仅示意可能的通风路径。实际气流方向和通风量取决于现场条件。',
    doList: [
      '<b>确认设备已完全停用。</b>按现场维护方案检查通风、防雨和防潮措施。灶具仍在使用时，不能套用停用方案。',
      '<b>炕面铺竹凉席。</b>竹席架空透气，是南方夏天睡炕的标配；不要铺塑料布或不透气的垫子。',
      '<b>夏天可以继续睡炕。</b>砖石蓄热 + 炕洞通风，炕面比木床、板床凉快，是南方"夏天睡炕"的传统做法。',
      '<b>梅雨季每月查一次炕面。</b>摸一摸有没有返潮、闻一闻有没有霉味；发现霉点用酒精擦净并加强通风。',
      '<b>炕上不要堆杂物。</b>衣柜、纸箱压在炕面上会挡住通风，也容易发霉。',
      '室外灶还要检查灶间的通风、防雨和排水情况。',
    ],
    dont: [
      '按动画自行调整插板或打开烟道检修口。',
      '在炕面上铺塑料布、橡胶垫隔潮——潮气散不掉，反而全部凝结在垫子下面。',
      '往炕洞里喷杀虫剂或放樟脑丸——夏季烧炕时残留物会随烟气进屋。',
    ],
  },
  autumn: {
    name: '秋季 · 开炕准备',
    tag: '开炕',
    color: '#c0843c',
    headline: '重新启用前检查烟道和通风',
    when: '长期停用后、重新启用前',
    doList: [
      '<b>请专业人员检查排烟系统。</b>重点排查炕洞和烟囱内的积灰、杂物、鸟巢及接缝松动。',
      '由专业人员处理裂缝和损坏部件，并复核气密性、进风、排烟和防倒灌措施。',
      '按产品说明检查 CO 报警器的安装位置、供电、测试结果和使用期限。',
      '由专业人员按现场条件安排烘干和调试，确认可以使用后再启用。',
    ],
    dont: [
      '自行封堵排烟口试烟。',
      '仅凭肉眼观察或报警器自检结果判断排烟正常。',
    ],
  },
};

// 房间外墙/隔墙厚度（与三维、二维图纸共用）
export const ROOM_WALL_T = 0.24;

export const STOVE_POS = {
  in: {
    name: '室内灶',
    desc: '灶台位于卧室内，模型将灶体散热计入房间。明火、烟尘和一氧化碳风险需现场评估，请专业人员核实该布置是否适用。',
  },
  out: {
    name: '室外灶（灶在墙外）',
    desc: '灶台位于卧室外，模型不计灶体向卧室散热。穿墙烟道及接缝仍可能漏烟，请专业人员复核通风、排烟和气密性。',
  },
};

export const FUELS = {
  wood: { name: '木柴（松柴/杂木）', hv: 15.0, vg: 8.0, pot: 0.30, stove: 0.12, ash: 0.02, note: '林区松柴、杂木易得，热值约 15 MJ/kg，燃烧快、火力猛，需注意添柴节奏。' },
  coal: { name: '蜂窝煤 / 型煤', hv: 20.0, vg: 6.8, pot: 0.30, stove: 0.12, ash: 0.08, note: '火力稳、燃烧时间长、烟气量较小，但烟尘和二氧化硫较多，必须保证烟道密闭。' },
  charcoal: { name: '机制木炭', hv: 30.0, vg: 6.6, pot: 0.30, stove: 0.12, ash: 0.03, note: '木炭燃烧可能产生一氧化碳。此选项仅供模拟，切勿在室内烧木炭。' },
};

export const FUEL_PRICES = { wood: 0.5, coal: 0.9, charcoal: 2.2 };

export const FINISH = {
  tile: { name: '铺地砖（600×600）', price: 22, unit: 'm²' },
  vinyl: { name: '地板革 / 炕革', price: 18, unit: 'm²' },
  cement: { name: '水泥压光抹面', price: 6, unit: 'm²' },
  mat: { name: '竹炕席', price: 25, unit: 'm²' },
};

// 参考单价（2025 年下半年南方某县住建部门公布的建设工程材料信息价，取中值；可按当地实际调整）
export const DEFAULT_PRICES = {
  brick: 0.40,      // 元/块 页岩实心砖 240×115×53
  cement: 0.40,     // 元/kg PO42.5 袋装（约 400 元/吨）
  sand: 155,        // 元/m³ 中粗砂
  gravel: 105,      // 元/m³ 碎石
  steel: 3.45,      // 元/kg HRB400 Φ10 以内
  slag: 80,         // 元/m³ 炉渣（矿石渣）
  film: 3.0,        // 元/m² 防潮塑料薄膜
  formwork: 35.67,  // 元/m² 复合板模板 15mm
  wood: 1051,       // 元/m³ 松木
  precast: 50,      // 元/块 预制板 1200×600×100（估价）
  labor: 300,       // 元/工日 瓦工
  labor2: 220,      // 元/工日 小工
  misc: 550,        // 元 其它五金（CO报警器/烟囱帽/插板/炉篦/清扫口门等）
  alarm: 130, rainCap: 80, birdMesh: 25, damper: 60, grate: 60,
  cleanDoor: 40, pot: 120, flashing: 150, fibre: 12, lintel: 45, shelter: 320,
  summerMat: 25, bedding: 90, transport: 0,
  stoveDoor: null, ashDoor: null, ventCover: null, heater: null,
  ...Object.fromEntries(Object.entries(FINISH).map(([key, finish]) => ['finish_' + key, finish.price])),
};

export const DEFAULTS = {
  // —— 气候区 ——
  climate: 'nanfang',
  // —— 房间 ——
  roomL: 3.6, roomW: 3.3, roomH: 2.8,
  windowW: 1.5, windowH: 1.2,
  ...LAYOUT_DEFAULTS,
  roomScene: 'off', furnitureSide: 'auto', personSpot: 'kang', showWalk: true,
  outdoorT: 4, outSwing: 3, indoorT: 14, ach: 0.5,
  envelope: 'raw',
  // —— 炕体 ——
  autoKang: false,   // 默认按下面的 kangL 取值；勾选后炕长自动占满房间
  kangL: 2.4, kangW: 1.8,
  type: 'luodi',
  insT: 0.20,
  flueH: 0.25, slabT: 0.10, plasterT: 0.03, finishT: 0.01,
  wallT: 0.24, partT: 0.12,
  flueType: 'huidong',
  slabType: 'cast',
  finish: 'tile',
  // —— 灶与火口 ——
  stovePos: 'in',
  stoveKind: 'single', existingStove: false, stoveHeight: .47, stoveOffset: .15, stoveBack: .75,
  stoveL: 0.9, stoveW: 0.9, potSize: 'auto',
  inW: 0.24, inH: 0.20, inTopGap: 0.08,
  outW: 0.20, outH: 0.17,
  slope: 0.006,
  // —— 烟囱 ——
  chimIn: 0.13, chimH: 4.2,
  // —— 燃料 ——
  fuel: 'wood', feedKg: 10.0, burnH: 3.0, burns: 2,
  surfT: 35,
  // —— 单价 ——
  prices: { ...DEFAULT_PRICES },
  optionalItems: { summerMat: true, bedding: true },
};

const DIM_EPS = 1e-9; // 米，忽略各分层尺寸相加减产生的浮点误差
const BRICK_VOL = 0.24 * 0.115 * 0.053 + 0.01 * (0.24 * 0.053 + 0.115 * 0.053 + 0.24 * 0.115); // 含灰缝单砖体积 ≈ 0.00197

// 进火口背后的分烟板可能遮住口中心。取剩余最宽缝隙的中心进烟。
function inletCenter(lo, hi, splitters) {
  const cuts = splitters.flatMap(b => [b.z0, b.z1]).filter(z => lo < z && z < hi);
  const edges = [lo, ...cuts.sort((a, b) => a - b), hi];
  let widest = 0, center = null;
  for (let i = 1; i < edges.length; i++) {
    const width = edges[i] - edges[i - 1];
    const mid = (edges[i] + edges[i - 1]) / 2;
    if (width > Math.max(widest, DIM_EPS) && !splitters.some(b => b.z0 <= mid && mid <= b.z1)) {
      widest = width;
      center = mid;
    }
  }
  return center;
}

export function derive(params) {
  const actual = { ...LAYOUT_DEFAULTS, ...params };
  const layout = roomLayout(actual);
  const p = { ...actual, roomL: layout.roomL, roomW: layout.roomW };
  const g = { warnings: [], portWarnings: [], layout };
  const W = (msg) => g.warnings.push(msg);
  const portWarning = msg => { g.portWarnings.push(msg); W(msg); };

  const wallT = p.wallT;
  const partT = p.partT;

  // ---------- 竖向分层 ----------
  const isLuodi = p.type === 'luodi';
  const dampT = isLuodi ? 0.03 : 0;
  const airGap = isLuodi ? 0 : 0.10;
  const baseSlabT = isLuodi ? 0 : 0.10;
  g.dampT = dampT; g.airGap = airGap; g.baseSlabT = baseSlabT;
  g.insT = p.insT;
  g.yIns0 = dampT + airGap + baseSlabT;
  g.yFloor = g.yIns0 + p.insT;            // 炕洞底面
  g.slabBottom = g.yFloor + p.flueH;       // 炕面板底
  g.slabTop = g.slabBottom + p.slabT;
  g.kangH = g.slabTop + p.plasterT + p.finishT;
  g.stoveH = p.existingStove || p.stoveKind === 'heater' ? p.stoveHeight : g.kangH - .15;
  g.stoveWarnings = [];
  g.inTop = g.slabBottom - p.inTopGap;     // 规范：进烟口上檐低于炕面板下表面 50~100mm
  g.inBot = g.inTop - p.inH;
  g.grateY = Math.max(0.06, g.inBot - 0.02); // 炉篦标高 = 灶膛底
  if (p.existingStove || p.stoveKind === 'heater') g.grateY = Math.min(g.stoveH - .14, g.grateY);
  g.ashDepth = g.grateY;
  g.fireboxTop = g.stoveH - 0.06;
  g.fireboxH = g.fireboxTop - g.grateY;
  g.outTop = g.slabBottom - 0.05;
  g.outBot = g.outTop - p.outH;

  if (g.inBot < 0.08 - DIM_EPS) portWarning(`进火口底标高仅 ${(g.inBot * 1000).toFixed(0)}mm，低于模型参考值 80mm。请复核进火口及灰坑尺寸。`);
  if (g.fireboxH < 0.18 - DIM_EPS) portWarning(`灶膛净高仅 ${(g.fireboxH * 1000).toFixed(0)}mm，低于模型参考值 180mm。请复核灶台和炉篦标高。`);
  if (p.inTopGap < 0.05 || p.inTopGap > 0.10) W(`进火口上檐距炕面板底 ${(p.inTopGap * 1000).toFixed(0)}mm，规范要求 50~100mm。`);

  // ---------- 平面布局 ----------
  const chimOuter = p.chimIn + 0.21;        // 砖砌烟囱壁厚约 105mm
  g.chimOuter = chimOuter;
  const chimLeft = p.flueType === 'huidong';
  g.chimLeft = chimLeft;
  // 室外灶：灶台砌在房间左墙外，炕紧贴左墙内皮；回洞式的烟囱随灶一起出墙
  const stoveOut = p.stovePos === 'out';
  const rw = ROOM_WALL_T;
  g.stoveOut = stoveOut;
  g.roomWallT = rw;
  const chimOutside = stoveOut && chimLeft;
  g.chimOutside = chimOutside;
  const sideL = stoveOut ? 0 : Math.max(p.stoveL, chimLeft ? chimOuter : 0);
  const sideR = chimLeft ? 0 : chimOuter;
  const offset = p.existingStove && !stoveOut ? p.stoveOffset : 0;
  const usable = layout.roomL - sideL - sideR - offset;

  let kangL = p.kangL;
  if (p.autoKang) {
    kangL = usable;
    kangL = Math.max(1.4, Math.min(4.2, kangL));
    if (usable < 1.4 - DIM_EPS) W(`扣除灶台、墙边空隙和烟囱后，可用墙长 ${usable.toFixed(2)}m，小于最短炕长 1.4m。请重新核对布局。`);
  }
  g.kangL = kangL;
  g.kangW = p.kangW;
  g.maxKangW = +(p.roomW - 0.6).toFixed(2);
  if (p.kangW > g.maxKangW + DIM_EPS) W(`炕宽 ${p.kangW}m 过大，房间进深仅 ${p.roomW}m，炕前活动空间不足 0.6m。`);
  if (p.kangW < 1.2) W(`炕宽 ${p.kangW}m 偏小，烟道排布困难，建议不小于 1.5m。`);

  const total = offset + sideL + kangL + sideR;
  // 与自动炕长共用同一组占墙尺寸。灶旁的烟囱与灶共用一段墙，另一端的单独计入。
  g.wallSpan = { length: layout.roomL, offset, stove: sideL, kang: kangL, chimney: sideR, remaining: layout.roomL - total };
  // 室外灶时炕必须紧贴左墙（否则过墙烟道要横穿房间），右侧多出的空位可放家具
  g.kangX0 = stoveOut ? 0 : sideL + (p.existingStove ? offset : Math.max(0, (p.roomL - total) / 2));
  g.kangX1 = g.kangX0 + kangL;
  g.kangZ0 = 0;
  g.kangZ1 = p.kangW;
  if (stoveOut && !p.autoKang && g.kangX1 + sideR < p.roomL - 0.05) {
    W(`室外灶模型中炕体贴近${layout.stoveWallName}，另一端距${WALL_NAMES[layout.walls.right]}还有 ${(p.roomL - sideR - g.kangX1).toFixed(2)}m。可勾选“炕长自动适配房间”。`);
  }

  // 内腔
  g.inX0 = g.kangX0 + wallT;
  g.inX1 = g.kangX1 - wallT;
  g.inZ0 = 0;
  g.inZ1 = p.kangW - wallT;
  g.inL = g.inX1 - g.inX0;
  g.inW = g.inZ1 - g.inZ0;

  // 烟道坡度（规范：≥5‰）。底面沿烟气流动方向抬高；回洞式在折返通道处为次高点、烟囱进口处最高。
  g.slope = p.slope;
  g.rise1 = g.slope * Math.max(0.5, g.inL);
  g.riseTotal = p.flueType === 'huidong' ? g.rise1 * 2 : g.rise1;
  g.yFlueMax = g.yFloor + g.riseTotal;
  if (g.slope < 0.005) W(`烟道坡度 ${(g.slope * 1000).toFixed(1)}‰，规范要求不小于 5‰。`);
  if (g.outBot < g.yFlueMax - DIM_EPS) portWarning(`出烟口底标高 ${(g.outBot * 1000).toFixed(0)}mm 低于烟道最高底面 ${(g.yFlueMax * 1000).toFixed(0)}mm，会形成倒坡积灰。建议减小出烟口高度或加大烟道高度。`);

  // ---------- 烟道条数 ----------
  const wantEven = p.flueType === 'huidong';
  const cands = wantEven ? [2, 4, 6] : [2, 3, 4, 5, 6];
  let best = null;
  for (const n of cands) {
    const w = (g.inW - (n - 1) * partT) / n;
    if (w < 0.15 || w > 0.42) continue;
    const score = Math.abs(w - 0.24);
    if (!best || score < best.score) best = { n, w, score };
  }
  if (!best) {
    best = { n: 2, w: (g.inW - partT) / 2, score: 99 };
    W(`炕宽 ${p.kangW}m 下无法排布出宽度合理的烟道（15~42cm），已按 2 条烟道处理，请检查炕宽。`);
  }
  g.nCh = best.n;
  g.chW = best.w;
  g.channels = [];
  for (let i = 0; i < g.nCh; i++) {
    const z0 = i * (g.chW + partT);
    g.channels.push({ i, z0, z1: z0 + g.chW, zc: z0 + g.chW / 2, baffles: [] });
  }
  // 隔墙中心线
  g.parts = [];
  for (let j = 0; j < g.nCh - 1; j++) g.parts.push(g.channels[j].z1 + partT / 2);

  const headT = 0.24;  // 端部分烟室 / 汇烟室宽
  const mergeT = 0.24; // 尾部汇烟道宽
  g.headT = headT; g.mergeT = mergeT;
  g.xA = g.inX0 + headT;             // 烟道隔墙起点
  g.xB = g.inX1 - mergeT;            // 烟道隔墙终点
  g.partLen = g.xB - g.xA;

  // ---------- 火口位置 ----------
  const half = g.nCh / 2;
  let inZ;
  if (p.flueType === 'huidong') {
    const s = g.channels[half], e = g.channels[g.nCh - 1];
    inZ = (s.z0 + e.z1) / 2;
  } else {
    inZ = g.inW / 2;
  }
  // 灶台位置：让灶膛中心对准进火口
  let sz0 = inZ - p.stoveW / 2;
  const minZ = chimLeft ? chimOuter : 0;
  if (sz0 < minZ) { sz0 = minZ; inZ = sz0 + p.stoveW / 2; }
  let sz1 = sz0 + p.stoveW;
  if (p.existingStove) {
    sz0 = p.stoveBack;
    sz1 = sz0 + p.stoveW;
    inZ = (sz0 + sz1) / 2;
    if (sz0 < minZ - DIM_EPS) g.stoveWarnings.push('已有灶台和烟囱位置重叠，请核对灶背距离和烟囱位置。');
  } else if (sz1 > p.roomW - 0.5) {
    sz1 = p.roomW - 0.5;
    sz0 = Math.max(minZ, sz1 - p.stoveW);
    inZ = sz0 + p.stoveW / 2;
    g.stoveShift = true;
    W(`灶台超出房间活动区，模型已将灶背调整到距${layout.kangWallName} ${Math.round(sz0 * 100)} 厘米处。`);
  }
  // 室内灶：灶台在炕左墙外侧、房间内；室外灶：灶台在房间左墙外
  g.stoveX1 = stoveOut ? -rw : g.kangX0;
  g.stoveX0 = g.stoveX1 - p.stoveL;
  g.stoveZ0 = sz0; g.stoveZ1 = sz1;
  g.inZ = inZ;
  g.portZ0 = inZ - p.inW / 2;
  g.portZ1 = inZ + p.inW / 2;
  // 过墙烟道（喉眼）：自灶膛右壁穿过房间墙（室外灶时）和炕左墙，通到炕内腔
  g.throatX0 = g.stoveX1;
  g.throatX1 = g.inX0;
  g.throatLen = g.throatX1 - g.throatX0;

  // 出烟口：开在烟囱所在一侧的炕墙上，z 中心 = 烟囱中心
  g.outZ = Math.min(chimOuter / 2, 0.18);
  g.outZ0 = g.outZ - p.outW / 2;
  g.outZ1 = g.outZ + p.outW / 2;
  if (p.outW > chimOuter - 0.04 + DIM_EPS) portWarning(`出烟口宽 ${p.outW}m 超过模型可用宽度 ${(chimOuter - 0.04).toFixed(2)}m。`);
  if (g.outBot < 0.10 - DIM_EPS) portWarning(`出烟口底标高仅 ${(g.outBot * 1000).toFixed(0)}mm，过低易积灰，建议 ≥100mm。`);

  // 烟囱位置
  if (chimOutside) { g.chimX0 = -(rw + chimOuter); g.chimX1 = -rw; }
  else if (chimLeft) { g.chimX0 = g.kangX0 - chimOuter; g.chimX1 = g.kangX0; }
  else { g.chimX0 = g.kangX1; g.chimX1 = g.kangX1 + chimOuter; }
  g.chimZ0 = 0; g.chimZ1 = chimOuter;
  const cxm = (g.chimX0 + g.chimX1) / 2, czm = (g.chimZ0 + g.chimZ1) / 2;
  g.chimOutlet = [cxm, p.chimH, czm];

  // 以房间内皮为界。设计在左墙外的部件只检查是否侵入外墙以及沿墙方向的范围。
  g.layoutWarnings = [];
  const checkEdge = (name, edge, distance) => {
    if (!(distance > DIM_EPS)) return '';
    const mm = Math.round(distance * 1000);
    const warning = `${name}${edge} ${mm || '不足 1'} mm`;
    g.layoutWarnings.push(warning);
    return warning;
  };
  const checkFootprint = (name, x0, x1, z0, z1, outside) => {
    const edge = key => '超出房间' + ({ ...WALL_NAMES, back: '后沿', front: '前沿' })[layout.walls[key]];
    if (outside) checkEdge(name, '侵入房间' + layout.stoveWallName, x1 + rw);
    else checkEdge(name, edge('left'), -x0);
    const rightOverrun = outside ? '' : checkEdge(name, edge('right'), x1 - p.roomL);
    checkEdge(name, edge('back'), -z0);
    const frontOverrun = checkEdge(name, edge('front'), z1 - p.roomW);
    return { right: rightOverrun, front: frontOverrun };
  };
  const kangOverrun = checkFootprint('炕体', g.kangX0, g.kangX1, g.kangZ0, g.kangZ1, false);
  checkFootprint('灶台', g.stoveX0, g.stoveX1, g.stoveZ0, g.stoveZ1, stoveOut);
  const chimneyOverrun = checkFootprint('烟囱外壁', g.chimX0, g.chimX1, g.chimZ0, g.chimZ1, chimOutside);
  placeOpenings(actual, g);
  g.warnings.push(...g.layoutWarnings);
  if (stoveOut && g.stoveX0 < -(rw + 2.4)) W(`灶台离房间左墙 ${(rw + p.stoveL).toFixed(2)}m，室外灶间进深较大，注意防雨遮蔽。`);

  // 烟道总行程（按一条代表性通道计）
  g.pathLen = p.flueType === 'huidong' ? 2 * g.partLen + 2 * mergeT : g.partLen + headT + mergeT;

  // ---------- 部件盒子 ----------
  const B = [];
  const add = (id, group, mat, x0, x1, y0, y1, z0, z1, extra = {}) => {
    if (x1 - x0 < 1e-4 || y1 - y0 < 1e-4 || z1 - z0 < 1e-4) return;
    B.push({ id, group, mat, x0, x1, y0, y1, z0, z1, ...extra });
  };

  // 防潮层
  if (isLuodi) add('damp', 'damp', 'damp', g.kangX0, g.kangX1, 0, dampT, g.kangZ0, g.kangZ1);
  // 架空底板（仅内腔范围，四周为落地炕墙）
  if (!isLuodi) add('base', 'base', 'concrete', g.inX0, g.inX1, airGap, airGap + baseSlabT, g.inZ0, g.inZ1);
  // 保温层
  add('ins', 'ins', 'slag', g.inX0, g.inX1, g.yIns0, g.yFloor, g.inZ0, g.inZ1);

  // 前墙的清扫口贯穿整层砖，门扇和通风路径共用这个洞口。
  const yWall0 = dampT; // 落地炕的炕墙坐在防潮层上
  g.yWall0 = yWall0;
  const cleanX = chimLeft ? g.xB - 0.15 : g.xA + 0.15;
  g.cleanX = cleanX;
  const cleanLeft = cleanX - 0.06, cleanRight = cleanX + 0.06;
  const cleanBottom = g.yFloor + 0.03, cleanTop = g.yFloor + 0.15;
  const frontWall = (id, x0, x1, y0, y1) =>
    add(id, 'kangWall', 'brick', x0, x1, y0, y1, g.inZ1, g.kangZ1);
  frontWall('kangWallFrontLeft', g.kangX0, cleanLeft, yWall0, g.slabBottom);
  frontWall('kangWallFrontRight', cleanRight, g.kangX1, yWall0, g.slabBottom);
  frontWall('kangWallFrontSill', cleanLeft, cleanRight, yWall0, cleanBottom);
  frontWall('kangWallFrontLintel', cleanLeft, cleanRight, cleanTop, g.slabBottom);
  // 炕墙：左墙（带进火口 / 出烟口）
  const wallPanels = (y0, y1, z0, z1, ports) => {
    const panels = [];
    const cuts = ports.flatMap(pt => [pt.z0, pt.z1]).filter(z => z > z0 && z < z1);
    const zc = [z0, ...new Set(cuts), z1].sort((a, b) => a - b);
    for (let k = 0; k < zc.length - 1; k++) {
      const za = zc[k], zb = zc[k + 1];
      const openings = ports.filter(pt => pt.z0 < zb && pt.z1 > za).sort((a, b) => a.y0 - b.y0);
      let bottom = y0;
      for (const [j, pt] of openings.entries()) {
        const top = Math.min(pt.y0, y1);
        if (top > bottom) panels.push({ suffix: `${k}Below${j}`, y0: bottom, y1: top, z0: za, z1: zb });
        bottom = Math.max(bottom, pt.y1);
      }
      if (y1 > bottom) panels.push({ suffix: k, y0: bottom, y1, z0: za, z1: zb });
    }
    return panels;
  };
  const wallWithPorts = (id, group, x0, x1, y0, y1, z0, z1, ports) => {
    for (const panel of wallPanels(y0, y1, z0, z1, ports)) {
      add(id + panel.suffix, group, 'brick', x0, x1, panel.y0, panel.y1, panel.z0, panel.z1);
    }
  };
  const leftPorts = [{ z0: g.portZ0, z1: g.portZ1, y0: g.inBot, y1: g.inTop }];
  const outletPort = { z0: g.outZ0, z1: g.outZ1, y0: g.outBot, y1: g.outTop };
  if (chimLeft) leftPorts.push(outletPort);
  // 房间外墙与炕墙共用同一组开口。回洞式的室外烟囱单独占用回程洞口。
  g.roomWalls = {};
  for (const side of ['back', 'front', 'left', 'right']) {
    const openings = [layout.window, layout.door].filter(o => o?.localWall === side)
      .map(o => ({ z0: o.start, z1: o.end, y0: o.y0, y1: o.y1 }));
    if (side === 'left' && stoveOut) openings.push(...leftPorts);
    const alongX = side === 'back' || side === 'front';
    g.roomWalls[side] = wallPanels(0, p.roomH, alongX ? 0 : -rw, alongX ? p.roomL : p.roomW + rw, openings);
  }
  g.roomLeftWall = g.roomWalls.left;
  // 在天花板的 X-Z 平面上按筒身投影留洞，显示天花板时也能看到贯通的烟囱。
  const ceilingHoles = !chimOutside && p.chimH >= p.roomH && g.chimX0 < p.roomL + rw
    ? [{ y0: g.chimX0, y1: g.chimX1, z0: g.chimZ0, z1: g.chimZ1 }] : [];
  g.ceilingPanels = wallPanels(-rw, p.roomL + rw, -rw, p.roomW, ceilingHoles)
    .map(({ y0: x0, y1: x1, z0, z1 }) => ({ x0, x1, z0, z1 }));
  wallWithPorts('leftWall', 'kangWall', g.kangX0, g.inX0, yWall0, g.slabBottom, g.inZ0, g.inZ1, leftPorts);
  wallWithPorts('rightWall', 'kangWall', g.inX1, g.kangX1, yWall0, g.slabBottom, g.inZ0, g.inZ1, chimLeft ? [] : [outletPort]);

  // 烟道隔墙
  const partBox = (i, xa, xb) => {
    const zc = g.parts[i];
    add(`part${i}`, 'partition', 'brick', xa, xb, g.yFloor, g.slabBottom, zc - partT / 2, zc + partT / 2);
  };
  if (p.flueType === 'huidong') {
    for (let j = 0; j < g.nCh - 1; j++) {
      const isBoundary = j === half - 1;
      partBox(j, isBoundary ? g.inX0 : g.xA, g.xB);
    }
    // 分烟板（斜砌，导流用）
    add('splitBoard', 'partition', 'brick', g.inX0, g.inX0 + 0.12, g.yFloor, g.slabBottom, g.inZ - 0.03, g.inZ + 0.03, { wedge: true });
  } else {
    for (let j = 0; j < g.nCh - 1; j++) partBox(j, g.xA, g.xB);
    // 分烟板
    for (let j = 0; j < g.nCh - 1; j++) {
      const zc = g.parts[j];
      add(`split${j}`, 'partition', 'brick', g.inX0, g.inX0 + 0.12, g.yFloor, g.slabBottom, zc - 0.03, zc + 0.03, { wedge: true });
    }
    // 花洞挡砖
    if (p.flueType === 'huadong') {
      const step = Math.max(0.45, g.chW * 1.6);
      const brickLength = 0.12;
      const planned = Math.max(2, Math.floor(g.partLen / step));
      // 短炕内两块交错挡砖若相接，会把整道封死，此时每道只排一块。
      const n = g.partLen / planned > brickLength + 1e-8 ? planned : 1;
      const centers = Array.from({ length: n }, (_, k) => g.xA + (k + 0.5) * g.partLen / n);
      const atDoor = centers.findIndex(x => Math.abs(x - cleanX) <= brickLength / 2 + 1e-8);
      g.baffles = [];
      for (let i = 0; i < g.nCh; i++) {
        const c = g.channels[i];
        // 前排正对清扫口的挡砖靠烟道后侧，前侧留作进气；其余挡砖沿烟道交错。
        const firstAtBack = i === g.nCh - 1 && atDoor >= 0 ? atDoor % 2 === 0 : i % 2 === 1;
        for (const [k, x] of centers.entries()) {
          const atBack = k % 2 === 0 ? firstAtBack : !firstAtBack;
          const w = g.chW * 0.5;
          const x0 = x - brickLength / 2, x1 = x + brickLength / 2;
          const z0 = atBack ? c.z0 : c.z1 - w, z1 = atBack ? c.z0 + w : c.z1;
          add(`baffle${i}_${k + 1}`, 'partition', 'brick', x0, x1, g.yFloor, g.slabBottom, z0, z1);
          const baffle = { x, x0, x1, z0, z1, gapZ: atBack ? (z1 + c.z1) / 2 : (c.z0 + z0) / 2 };
          g.baffles.push(baffle);
          c.baffles.push(baffle);
        }
      }
    }
  }

  // 烟道找坡垫层（底面沿流动方向抬高）
  const zMidBound = p.flueType === 'huidong' ? g.parts[half - 1] : null;
  if (p.flueType === 'huidong') {
    // 前半程（进烟）：自进火口端向折返端抬高
    add('slopeSupply', 'ins', 'slag', g.inX0, g.inX1, g.yFloor, g.yFloor + g.rise1, zMidBound, g.inZ1, { wedge: { lowAt: 'x0' } });
    // 后半程（回烟）：先垫平到前半程末端标高，再自折返端向烟囱端继续抬高
    add('slopeReturnPad', 'ins', 'slag', g.inX0, g.inX1, g.yFloor, g.yFloor + g.rise1, g.inZ0, zMidBound);
    add('slopeReturn', 'ins', 'slag', g.inX0, g.inX1, g.yFloor + g.rise1, g.yFloor + g.rise1 * 2, g.inZ0, zMidBound, { wedge: { lowAt: 'x1' } });
  } else {
    add('slopeMain', 'ins', 'slag', g.inX0, g.inX1, g.yFloor, g.yFloor + g.rise1, g.inZ0, g.inZ1, { wedge: { lowAt: 'x0' } });
  }

  // 炕面板 / 找平 / 面层
  add('slab', 'slab', 'concrete', g.kangX0, g.kangX1, g.slabBottom, g.slabTop, g.kangZ0, g.kangZ1);
  add('plaster', 'plaster', 'mortar', g.kangX0, g.kangX1, g.slabTop, g.slabTop + p.plasterT, g.kangZ0, g.kangZ1);
  add('finish', 'finish', 'finish', g.kangX0, g.kangX1, g.slabTop + p.plasterT, g.kangH, g.kangZ0, g.kangZ1);
  // 炕沿木
  add('kangyan', 'kangyan', 'wood', g.kangX0, g.kangX1, g.slabBottom + 0.02, g.kangH + 0.005, g.kangZ1 - 0.02, g.kangZ1 + 0.05);

  // 清扫口（炕洞门）——开在前墙靠烟道端
  add('cleanout', 'cleanout', 'iron', cleanLeft, cleanRight, cleanBottom, cleanTop, g.kangZ1 - 0.005, g.kangZ1 + 0.02);
  // 架空炕通风口
  if (!isLuodi) {
    for (const fx of [0.3, 0.7]) {
      const x = g.kangX0 + g.kangL * fx;
      add(`vent${fx}`, 'cleanout', 'iron', x - 0.08, x + 0.08, 0.02, 0.12, g.kangZ1 - 0.005, g.kangZ1 + 0.02);
    }
  }

  // ---------- 灶台 ----------
  const sw = 0.12; // 灶壁厚
  const sx1 = g.stoveX1;                                   // 灶台右缘（室内灶=炕左墙，室外灶=房间墙外皮）
  g.fbX0 = g.stoveX0 + sw; g.fbX1 = sx1;                   // 灶膛 x 范围（右侧为炕左墙 / 房间墙）
  g.fbZ0 = g.stoveZ0 + sw; g.fbZ1 = g.stoveZ1 - sw;        // 灶膛 z 范围
  add('stoveBack', 'stove', 'brick', g.stoveX0, sx1, 0, g.stoveH, g.stoveZ0, g.fbZ0);
  if (p.stoveFacing === 'side') {
    add('stoveFront', 'stove', 'brick', g.stoveX0, sx1, 0, g.stoveH, g.fbZ1, g.stoveZ1);
    add('stoveLeftB', 'stove', 'brick', g.stoveX0, g.fbX0, g.fireboxTop, g.stoveH, g.fbZ0, g.fbZ1);
    add('stoveLeftC', 'stove', 'brick', g.stoveX0, g.fbX0, g.grateY, g.grateY + 0.04, g.fbZ0, g.fbZ1);
  } else {
    add('stoveLeft', 'stove', 'brick', g.stoveX0, g.fbX0, 0, g.stoveH, g.fbZ0, g.fbZ1);
    add('stoveFrontA', 'stove', 'brick', g.stoveX0, g.fbX0, 0, g.stoveH, g.fbZ1, g.stoveZ1);
    add('stoveFrontB', 'stove', 'brick', g.fbX0, sx1, g.fireboxTop, g.stoveH, g.fbZ1, g.stoveZ1);
    add('stoveFrontC', 'stove', 'brick', g.fbX0, sx1, g.grateY, g.grateY + 0.04, g.fbZ1, g.stoveZ1);
  }
  // 通常由炕侧面遮住灶膛。实测灶台高出炕面或伸出炕前沿时，补上外露部分的示意外壳。
  if (!stoveOut && (p.existingStove || p.stoveKind === 'heater')) {
    add('stoveUpperSide', 'stove', 'brick', sx1 - .02, sx1, g.kangH, g.fireboxTop, g.fbZ0, Math.min(g.fbZ1, g.kangZ1));
    add('stoveOuterSide', 'stove', 'brick', sx1 - .02, sx1, 0, g.fireboxTop, Math.max(g.fbZ0, g.kangZ1), g.fbZ1);
  }
  // 炉篦
  add('grate', 'grate', 'iron', g.fbX0, g.fbX1, g.grateY - 0.02, g.grateY, g.fbZ0, g.fbZ1);
  if (p.stoveKind === 'heater') {
    for (const b of B) if (b.group === 'stove') b.mat = 'iron';
  }
  cooktop(p, g, add);
  // 灶门 / 灰坑门
  for (const [id, bottom, top] of [['fireDoor', g.grateY + 0.04, g.fireboxTop], ['ashDoor', 0.02, g.grateY - 0.03]]) {
    if (p.stoveFacing === 'side') {
      add(id, 'door', 'iron', g.stoveX0 - 0.012, g.stoveX0 + 0.01, bottom, top, g.fbZ0 + 0.03, g.fbZ1 - 0.03, { open: true });
    } else add(id, 'door', 'iron', g.fbX0 + 0.03, g.fbX1 - 0.03, bottom, top, g.stoveZ1 - 0.01, g.stoveZ1 + 0.012, { open: true });
  }

  // ---------- 烟囱 ----------
  const cw = 0.105;
  const cx0 = g.chimX0, cx1 = g.chimX1, cz0 = g.chimZ0, cz1 = g.chimZ1;
  const ix0 = cx0 + cw, ix1 = cx1 - cw, iz0 = cz0 + cw, iz1 = cz1 - cw;
  g.chimInX0 = ix0; g.chimInX1 = ix1; g.chimInZ0 = iz0; g.chimInZ1 = iz1;
  const chimSide = chimLeft ? 'chimL' : 'chimR';
  add('chimBack', chimSide, 'brick', cx0, cx1, 0, p.chimH, cz0, iz0);
  add('chimFront', chimSide, 'brick', cx0, cx1, 0, p.chimH, iz1, cz1);
  // 朝炕的一侧与炕墙共用出烟口，喉道贯通到烟囱内皮。
  if (chimLeft) {
    add('chimLeft', chimSide, 'brick', cx0, ix0, 0, p.chimH, iz0, iz1);
    wallWithPorts('chimRight', chimSide, ix1, cx1, 0, p.chimH, iz0, iz1, [outletPort]);
  } else {
    wallWithPorts('chimLeft', chimSide, cx0, ix0, 0, p.chimH, iz0, iz1, [outletPort]);
    add('chimRight', chimSide, 'brick', ix1, cx1, 0, p.chimH, iz0, iz1);
  }
  // 烟囱帽
  add('chimCap', chimSide, 'concrete', cx0 - 0.05, cx1 + 0.05, p.chimH, p.chimH + 0.04, cz0 - 0.05, cz1 + 0.05);
  add('chimCap2', chimSide, 'concrete', cx0 - 0.02, cx1 + 0.02, p.chimH + 0.10, p.chimH + 0.14, cz0 - 0.02, cz1 + 0.02);
  add('chimCapPost', chimSide, 'iron', cxm - 0.02, cxm + 0.02, p.chimH + 0.04, p.chimH + 0.10, czm - 0.02, czm + 0.02);
  // 回风洞
  add('huifeng', chimSide, 'iron', cxm - 0.06, cxm + 0.06, 0.03, 0.13, cz1 - 0.005, cz1 + 0.02);
  // 出烟口（穿过炕墙进烟囱底；室外灶时还要再穿过房间墙）
  if (chimOutside) {
    add('outPort', 'port', 'port', g.chimInX1 - 0.02, g.inX0 + 0.02, g.outBot, g.outTop, g.outZ0, g.outZ1);
    g.outPortLen = wallT + rw + cw;
  } else if (chimLeft) {
    add('outPort', 'port', 'port', g.kangX0 - 0.02, g.inX0 + 0.02, g.outBot, g.outTop, g.outZ0, g.outZ1);
    g.outPortLen = wallT;
  } else {
    add('outPort', 'port', 'port', g.inX1 - 0.02, g.kangX1 + 0.02, g.outBot, g.outTop, g.outZ0, g.outZ1);
    g.outPortLen = wallT;
  }
  // 进火口 / 过墙烟道
  add('inPort', 'port', 'port', g.throatX0 - 0.02, g.throatX1 + 0.02, g.inBot, g.inTop, g.portZ0, g.portZ1);

  g.boxes = B;

  // 点火与停火共用炕洞净高、汇烟室和烟囱出口。
  const airY = (g.yFlueMax + g.slabBottom) / 2;
  const portY = (Math.max(g.yFlueMax, g.outBot) + g.outTop) / 2;
  const farX = g.xB + mergeT / 2;
  const collectorX = chimLeft ? g.xA - headT / 2 : farX;
  const chimney = { kind: 'chimney', pts: [[collectorX, portY, g.outZ],
    [chimLeft ? ix1 : ix0, portY, g.outZ], [cxm, portY, czm], g.chimOutlet] };

  // 穿过喉眼的可用缝隙后才横向分烟，以免从进火口直穿分烟板。
  const splitters = B.filter(b => b.group === 'partition' && b.wedge);
  const firstSupply = chimLeft ? half : 0;
  const entryStart = Math.max(g.fbZ0, g.portZ0, g.channels[firstSupply].z0);
  const entryEnd = Math.min(g.fbZ1, g.portZ1, g.inZ1);
  const entryZ = inletCenter(entryStart, entryEnd, splitters);
  const entryFloor = Math.max(g.grateY, g.yFloor, g.inBot);
  const entryCeiling = Math.min(g.fireboxTop, g.inTop);
  g.flow = [];
  g.smokeRoutes = [];
  // 清扫口通风绕过进火口，但与烟气共用出烟口。贴合时不能把浮点误差当成缝隙。
  const inletBlocked = entryZ === null || entryCeiling - entryFloor <= DIM_EPS;
  g.inlet = { blocked: inletBlocked, overlap: Math.max(0, entryEnd - entryStart) };
  if (!inletBlocked && g.inlet.overlap < p.inW - DIM_EPS) {
    g.stoveWarnings.push('进火口只有一部分对准炕下烟道，请复核灶台进深、炕宽和开口位置。');
  }
  g.warnings.push(...g.stoveWarnings);
  const outletBlocked = g.outTop - g.yFlueMax <= DIM_EPS;
  const inletReason = inletBlocked ? '进火口没有贯通净空' : '';
  const outletReason = outletBlocked ? '出烟口没有贯通净空' : '';
  g.clearanceWarnings = [inletReason, outletReason].filter(Boolean);
  if (g.clearanceWarnings.length) {
    W(g.clearanceWarnings.join('、') + (outletBlocked ? '，烟气和通风动画已暂停。' : '，烟气动画已暂停。'));
  } else {
    const entryY = (entryFloor + entryCeiling) / 2;
    const headX = (Math.max(...splitters.map(b => b.x1)) + g.xA) / 2;
    const trunk = { kind: 'trunk', pts: [
      [(g.fbX0 + g.fbX1) / 2, (g.grateY + g.fireboxTop) / 2, (g.fbZ0 + g.fbZ1) / 2],
      [g.stoveX1, entryY, entryZ], [g.inX0, entryY, entryZ], [headX, airY, entryZ],
    ] };
    g.flow.push(trunk);
    for (const c of g.channels.slice(firstSupply)) {
      const farEnd = [farX, airY, c.zc];
      const supply = { kind: 'supply', pts: [trunk.pts[3], [headX, airY, c.zc]] };
      // 同时经过挡砖前、后两面的空隙中心，两块之间才换边。
      for (const b of c.baffles) supply.pts.push([b.x0, airY, b.gapZ], [b.x1, airY, b.gapZ]);
      supply.pts.push(farEnd);
      const route = [trunk, supply];
      g.flow.push(supply);
      if (chimLeft) {
        const returnZ = g.channels[g.nCh - 1 - c.i].zc;
        const back = { kind: 'return', pts: [farEnd, [farX, airY, returnZ],
          [collectorX, airY, returnZ], chimney.pts[0]] };
        route.push(back);
        g.flow.push(back);
      } else {
        supply.pts.push(chimney.pts[0]);
      }
      route.push(chimney);
      g.smokeRoutes.push(route);
    }
    g.flow.push(chimney);
  }
  // 点火与停火的路径都在炕洞高度经过最右点（回洞式折返端，或右侧烟囱中心）。
  const reachesRightWall = (chimLeft ? farX : cxm) >= p.roomL - DIM_EPS;
  g.smokeHitsRightWall = g.smokeRoutes.length > 0 && reachesRightWall;
  const rightOverrun = [kangOverrun.right, chimneyOverrun.right].filter(Boolean).join('、');
  g.rightWallPauseReason = rightOverrun || (reachesRightWall ? `烟道与房间${WALL_NAMES[layout.walls.right]}相交` : '');
  g.flowPauseReason = [g.rightWallPauseReason, kangOverrun.front].filter(Boolean).join('、');
  g.smokePauseReason = [g.flowPauseReason, ...g.clearanceWarnings].filter(Boolean).join('、');
  g.ventPauseReason = [g.flowPauseReason, outletReason].filter(Boolean).join('、');
  if (g.flowPauseReason) {
    // 各烟道的几何尺寸仍供图纸和诊断使用，点火动画只接收可通行的完整路线。
    g.smokeRoutes = [];
    W('烟气动画已暂停，通风动画已暂停。修正越界尺寸后自动恢复。');
  }

  // 停火通风：从清扫口进入最前一道炕洞，只在端部无隔墙处横穿炕宽。
  const cleanY = (cleanBottom + cleanTop) / 2;
  const front = g.channels[g.nCh - 1];
  const frontZ = front.zc;
  const ahead = front.baffles.filter(b => b.x1 > cleanX);
  const ventZ = ahead.length && ahead[0].x0 <= cleanX ? ahead[0].gapZ : frontZ;
  const pts = [
    [cleanX, cleanY, g.kangZ1 + 0.06],
    [cleanX, cleanY, g.inZ1],
    [cleanX, airY, ventZ],
  ];
  for (const { x0, x1, gapZ } of ahead) {
    if (x0 > cleanX) pts.push([x0, airY, gapZ]);
    pts.push([x1, airY, gapZ]);
  }
  pts.push([farX, airY, frontZ]);
  if (chimLeft) {
    const returnZ = g.channels[0].zc;
    pts.push([farX, airY, returnZ], [collectorX, airY, returnZ]);
  }
  pts.push(...chimney.pts);
  g.ventHitsRightWall = !outletBlocked && reachesRightWall;
  g.ventFlow = g.ventPauseReason ? [] : [{ pts, kind: 'vent' }];

  // ---------- 关键尺寸（供图纸标注） ----------
  g.dim = {
    kangH: g.kangH, stoveH: g.stoveH, flueH: p.flueH, slabT: p.slabT,
    inBot: g.inBot, inTop: g.inTop, outBot: g.outBot, outTop: g.outTop,
    yFloor: g.yFloor, slabBottom: g.slabBottom, slabTop: g.slabTop,
    throatLen: g.throatLen, outPortLen: g.outPortLen,
  };

  g.living = livingPlan(p, g);
  return g;
}

export { BRICK_VOL };
