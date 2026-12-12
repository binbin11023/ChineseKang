// 工程计算模块：热负荷、燃烧与烟气、炕体吸热、抽力、24 小时动态模拟、材料清单与造价
import { FUELS, FUEL_PRICES, FINISH, BRICK_VOL, CLIMATES, DEFAULT_PRICES } from './geom.js';

const CP_GAS = 1100;      // 烟气定压比热 J/(kg·K)
const RHO_STD = 1.293;    // 标准状态空气/烟气密度 kg/m³
const T_GAS_IN = { wood: 320, coal: 280, charcoal: 300 }; // 灶膛出口（喉眼）烟温 ℃
// 过墙烟道每超出常规 240mm 喉眼长度 1m，烟温约降 30℃（砖砌通道内壁抹光、未做保温的估算值）
const THROAT_LOSS = 30;
export const FEED_KG_RANGE = { min: 0.5, max: 40, step: 0.5 };

export const ENVELOPE = {
  raw: { name: '现状：240 砖墙无保温 + 单层玻璃 + 无吊顶保温', wallK: 1.5, roofK: 2.0, winK: 2.8 },
  roof: { name: '已做吊顶保温（推荐，性价比最高）', wallK: 1.5, roofK: 1.0, winK: 2.8 },
  full: { name: '外墙保温 + 吊顶保温 + 双层玻璃', wallK: 0.9, roofK: 0.8, winK: 2.2 },
};

const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
const r3 = (v) => Math.round(v * 1000) / 1000;

// 采暖期天数随气候区变化（南方约 75 天，东北约 180 天）
export function heatDaysOf(p) {
  return (CLIMATES[p.climate] || CLIMATES.nanfang).heatDays;
}

export function compute(p, g) {
  const fuel = FUELS[p.fuel];
  const env = ENVELOPE[p.envelope] || ENVELOPE.raw;
  const res = {};

  // ============ A. 房间需热量 ============
  const dT = Math.max(0, p.indoorT - p.outdoorT);
  const winArea = p.windowW * p.windowH;
  const wallArea = 2 * (p.roomL + p.roomW) * p.roomH - winArea;
  const roofArea = p.roomL * p.roomW;
  const floorArea = p.roomL * p.roomW;
  const V = p.roomL * p.roomW * p.roomH;

  const Qwall = env.wallK * wallArea * dT;
  const Qroof = env.roofK * roofArea * dT;
  const Qfloor = 0.8 * floorArea * dT;
  const Qwin = env.winK * winArea * dT;
  const Qinf = 0.28 * 1.005 * RHO_STD * p.ach * V * dT;
  const Qneed = Qwall + Qroof + Qfloor + Qwin + Qinf;

  res.heat = {
    dT, wallArea, roofArea, floorArea, winArea, V,
    Qwall, Qroof, Qfloor, Qwin, Qinf, Qneed,
    perM2: Qneed / floorArea,
    share: [
      ['外墙', Qwall], ['屋面/楼板', Qroof], ['地面', Qfloor], ['窗', Qwin], ['冷风渗透', Qinf],
    ].sort((a, b) => b[1] - a[1]),
  };

  // ============ B. 燃烧与烟气 ============
  const P_fuel = p.feedKg * fuel.hv / (p.burnH * 3.6);           // kW 燃料放热功率
  const burnRate = p.feedKg / p.burnH;                             // kg/h
  const Vg = burnRate * fuel.vg;                                   // m³/h（标态）
  const mDot = Vg / 3600 * RHO_STD;                                // kg/s
  const mCp = mDot * CP_GAS;                                       // W/K
  const A_throat = p.inW * p.inH;
  const A_chim = p.chimIn * p.chimIn;
  const A_flueAll = g.nCh * g.chW * p.flueH;
  const legCh = p.flueType === 'huidong' ? g.nCh / 2 : g.nCh;
  const A_leg = legCh * g.chW * p.flueH;
  const v_throat = Vg / 3600 / A_throat;
  const v_chim = Vg / 3600 / A_chim;
  const v_leg = Vg / 3600 / A_leg;
  const cavityVol = A_flueAll * g.partLen + (p.flueType === 'huidong' ? 2 : 1) * 0.24 * g.inW * p.flueH * 0.5;
  const tRes = cavityVol / (Vg / 3600);
  // 进入炕体的烟温：室外灶的过墙烟道更长，沿程要降一点温
  const T_g0 = T_GAS_IN[p.fuel] - THROAT_LOSS * Math.max(0, g.throatLen - 0.24);

  res.flue = {
    P_fuel, burnRate, Vg, mDot, mCp, A_throat, A_chim, A_flueAll, A_leg,
    v_throat, v_chim, v_leg, cavityVol, tRes,
    dailyKg: p.feedKg * p.burns,
    T_g0,
  };

  // ============ C. 炕体吸热能力 ============
  // 热量分配：锅具做饭 30% + 灶体散热 12%（室内灶进房间，室外灶留在室外）+ 炕体吸收（受烟气热容限制）+ 烟囱排走
  const TkAvg = (p.surfT + p.indoorT) / 2 + 8;
  const epsHx = 0.85;
  const QkMax = mCp * (T_g0 - TkAvg) * epsHx / 1000;           // kW，受烟气侧限制
  const Qk = QkMax;
  const Qstove = P_fuel * fuel.stove;                          // 灶体散热总量 kW
  const QstoveRoom = g.stoveOut ? 0 : Qstove;                  // 其中进入房间的部分
  const QstoveOut = g.stoveOut ? Qstove : 0;                   // 留在室外的部分
  const Qpot = P_fuel * fuel.pot;                              // 锅具做饭利用 kW
  const Qstack = Math.max(0, P_fuel - Qk - Qstove - Qpot);     // 烟囱带走 kW
  const T_g1 = T_g0 - Qk * 1000 / mCp;
  const T_top = Math.max(25, T_g1 - 0.08 * (T_g1 - 20));
  const sysEta = fuel.pot + fuel.stove + Qk / P_fuel;          // 系统热效率（规范口径，含做饭）
  const roomEta = Qk / P_fuel + QstoveRoom / P_fuel;           // 真正进入卧室的热量比例

  res.absorb = {
    QkMax, Qk, Qstove, QstoveRoom, QstoveOut, Qpot, Qstack, T_g1, T_top, sysEta, roomEta,
    ratioK: Qk / P_fuel, ratioStove: Qstove / P_fuel, ratioStoveRoom: QstoveRoom / P_fuel,
    ratioPot: Qpot / P_fuel, ratioStack: Qstack / P_fuel,
  };

  // ============ D. 炕体热容与升温 ============
  const kangArea = g.kangL * g.kangW;
  const mSlab = kangArea * (p.slabT + p.plasterT) * 2400;
  const mPartTop = g.boxes.filter((b) => b.group === 'partition').reduce((s, b) => s + (b.x1 - b.x0) * (b.z1 - b.z0) * 0.05 * 1800, 0);
  const mWallTop = g.boxes.filter((b) => b.group === 'kangWall' && b.y1 === g.slabBottom).reduce((s, b) => s + (b.x1 - b.x0) * (b.z1 - b.z0) * Math.min(0.05, b.y1 - b.y0) * 1800, 0);
  const Ckang = mSlab * 0.92 + (mPartTop + mWallTop) * 0.88;      // kJ/K
  const E_store = Ckang * (p.surfT - p.indoorT) / 1000;            // MJ 达到目标炕温所需蓄热
  const E_perBurn = Qk * p.burnH * 3.6;                             // MJ 每次烧火炕体可得
  const burnsToTarget = E_store / Math.max(0.01, E_perBurn);
  const dTperBurn = E_perBurn * 1000 / Ckang;
  res.warm = { kangArea, mSlab, mPartTop, mWallTop, Ckang, E_store, E_perBurn, burnsToTarget, dTperBurn,
    firstHours: burnsToTarget * p.burnH, firstFuelKg: burnsToTarget * p.feedKg };

  // ============ E. 烟囱抽力与系统阻力 ============
  const TchimGas = Math.max(60, T_top);
  const rhoOut = 353 / (273 + p.outdoorT);
  const rhoChim = 353 / (273 + TchimGas);
  const dP_avail = 9.81 * p.chimH * (rhoOut - rhoChim);            // Pa
  const rhoThroat = 353 / (273 + T_GAS_IN[p.fuel]);
  const rhoFlue = 353 / (273 + Math.max(80, (T_GAS_IN[p.fuel] + T_g1) / 2));
  const Dh = 2 * g.chW * p.flueH / (g.chW + p.flueH);
  const Dh_throat = 2 * p.inW * p.inH / (p.inW + p.inH);
  const Dh_out = 2 * p.outW * p.outH / (p.outW + p.outH);
  const v_out = Vg / 3600 / (p.outW * p.outH);
  const dP_chim = 0.05 * (p.chimH / p.chimIn) * rhoChim * v_chim * v_chim / 2;
  const dP_throat = 1.6 * rhoThroat * v_throat * v_throat / 2;
  const dP_throatLen = 0.05 * (g.throatLen / Dh_throat) * rhoThroat * v_throat * v_throat / 2;
  const dP_outPort = 0.05 * (g.outPortLen / Dh_out) * rhoFlue * v_out * v_out / 2;
  const dP_flue = 0.05 * (g.pathLen / Dh) * rhoFlue * v_leg * v_leg / 2;
  const dP_turn = 1.2 * rhoFlue * v_leg * v_leg / 2;
  const dP_chimIO = 2.0 * rhoChim * v_chim * v_chim / 2;
  const dP_req = dP_chim + dP_throat + dP_throatLen + dP_outPort + dP_flue + dP_turn + dP_chimIO;
  res.draft = { dP_avail, dP_req, dP_chim, dP_throat, dP_throatLen, dP_outPort, dP_flue, dP_turn, dP_chimIO,
    Dh, Dh_throat, Dh_out, TchimGas, rhoOut, rhoChim, ratio: dP_avail / Math.max(0.01, dP_req) };

  // ============ F. 24 小时动态模拟 ============
  res.sim = simulate(p, g, {
    Ckang: res.warm.Ckang * 1000,
    QkW: res.absorb.Qk * 1000,
    QstoveW: res.absorb.QstoveRoom * 1000,
    V: res.heat.V,
  });

  // ============ G. 燃料与经济性 ============
  const E_need_day = Qneed * 24 * 3.6 / 1000;                      // MJ/天
  const roomFrac = res.absorb.roomEta;                             // 燃料中真正进入卧室的热量比例
  const E_give_day = p.feedKg * p.burns * fuel.hv * roomFrac;      // MJ/天
  const kgNeedDay = E_need_day / (fuel.hv * roomFrac);
  const heatDays = heatDaysOf(p);
  const fuelPrice = p.prices.fuelPrice ?? FUEL_PRICES[p.fuel];
  const seasonFuelCost = kgNeedDay * heatDays * fuelPrice;
  const elecCost = 1.5 * 10 * 0.62 * heatDays;                     // 1.5kW 电暖器 每天 10h
  res.econ = { E_need_day, E_give_day, kgNeedDay, kgGiveDay: p.feedKg * p.burns, roomFrac,
    balance: E_need_day > 0 ? E_give_day / E_need_day : null, heatDays, fuelPrice, seasonFuelCost, elecCost };

  // ============ H. 升温与燃料预测 ============
  res.forecast = forecast(p, res);

  // ============ I. 校验清单 ============
  res.checks = buildChecks(p, g, res);

  // ============ J. 材料清单 ============
  res.bom = buildBOM(p, g);
  res.cost = summarizeBudget(res.bom);

  return res;
}

// ---------- 24 小时动态模拟 ----------
function outdoorAt(p, hour) {
  return p.outdoorT + (p.outSwing || 0) * Math.cos((hour - 14) / 24 * 2 * Math.PI);
}

// 炕体传给房间的热量同时从炕体扣除。三个模拟均以一分钟为步长。
function thermalMinute(model, Tk, Tr, Tout, load) {
  const transfer = model.kangRoomUA * (Tk - Tr);
  const loss = model.UA * (Tr - Tout);
  return [
    Math.max(model.minT, Tk + (load * model.QkW - transfer) * 60 / model.Ckang),
    Math.max(model.minT, Tr + (transfer + load * model.QstoveW - loss) * 60 / model.Croom),
  ];
}

// inp: { Ckang(J/K), QkW(W 炕体吸热功率), QstoveW(W 灶体向室内), V(m³) }
function simulate(p, g, inp) {
  const Ckang = inp.Ckang;
  const V = inp.V;
  const Croom = (V * 1.2 * 1005 + 60 * 0.02 * 1800 * 880); // J/K 空气 + 室内表面参与层
  const kangArea = g.kangL * g.kangW;
  const sideArea = (g.kangL + g.kangW) * g.kangH * 0.8;
  const Kk = p.type === 'jiakong' ? 8.5 : 7.0;
  const QkW = inp.QkW;
  const QstoveW = inp.QstoveW;
  const env = ENVELOPE[p.envelope] || ENVELOPE.raw;
  const winArea = p.windowW * p.windowH;
  const UA = env.wallK * (2 * (p.roomL + p.roomW) * p.roomH - winArea) + env.roofK * p.roomL * p.roomW
    + 0.8 * p.roomL * p.roomW + env.winK * winArea + 0.28 * 1.005 * RHO_STD * p.ach * V;
  let Tk = p.indoorT - 2;
  let Tr = p.indoorT - 3;
  // 夜间室外温度可低于设计均温。用均温限幅会在低投料时凭空补热。
  const minT = Math.min(Tk, Tr, p.outdoorT - (p.outSwing || 0));
  const model = { Ckang, Croom, UA, QkW, QstoveW, minT,
    kangRoomUA: Kk * kangArea + 1.5 * sideArea * 0.6 };

  const starts = { 1: [17], 2: [6, 17], 3: [6, 12, 18], 4: [6, 11, 16, 21] }[p.burns]
    || Array.from({ length: p.burns }, (_, i) => (6 + i * (16 / p.burns)) % 24);

  // 每批燃料各自贡献 burnH 小时的功率。重叠时按批次相加，跨午夜的部分计入次日。
  const fire = Array(24 * 60).fill(0);
  const duration = p.burnH * 60;
  for (const start of starts) {
    const first = Math.round(start * 60);
    for (let j = 0; j < duration; j++) fire[(first + j) % fire.length] += Math.min(1, duration - j);
  }

  const days = 4;
  const N = days * fire.length;
  const series = { t: [], Tk: [], Tr: [] };
  let startTk, startTr;
  for (let i = 0; i < N; i++) {
    const minute = i % fire.length;
    const h = minute / 60;
    // t 和 fire 对应分钟起点，Tk 和 Tr 存的是分钟末值。单独保留第 4 天零点。
    if (i === N - fire.length) {
      startTk = Tk;
      startTr = Tr;
    }
    [Tk, Tr] = thermalMinute(model, Tk, Tr, outdoorAt(p, h), fire[minute]);
    if (i >= N - fire.length) {
      series.t.push(h);
      series.Tk.push(Tk); series.Tr.push(Tr);
    }
  }
  const aTk = series.Tk, aTr = series.Tr;
  const stat = (a) => ({ max: Math.max(...a), min: Math.min(...a), avg: a.reduce((s, v) => s + v, 0) / a.length });
  const sk = stat(aTk), sr = stat(aTr);
  const okHours = aTk.filter((v) => v >= 35).length / 60;
  const comfortHours = aTr.filter((v) => v >= 12).length / 60;
  return {
    t: series.t, Tk: series.Tk, Tr: series.Tr, startTk, startTr, fire, starts,
    statK: sk, statR: sr, okHours, comfortHours, Kk, sideArea, ...model,
  };
}

// ---------- 升温与燃料预测 ----------
// 1) 冷启动：从室内温度起连续烧火，炕面升到 25/30/35/目标 各档需要多久、耗多少柴
// 2) 单次烧火：稳态下一次烧火能把炕面抬升多少度，停火后在 25℃ 以上还能撑多久
// 3) 燃料：每次 / 每天 / 首次点火 / 整个采暖季
function forecast(p, res) {
  const s = res.sim;
  const dt = 60;

  // —— 冷启动：连续烧火 ——
  let Tk = p.indoorT - 2, Tr = p.indoorT - 3;
  const T0 = Tk;
  const marks = [25, 30, 35, p.surfT];
  const reach = {};
  const curve = [[0, Tk, Tr]];
  let rate1h = 0;
  for (let i = 0; i < 36 * 60; i++) {
    [Tk, Tr] = thermalMinute(s, Tk, Tr, p.outdoorT, 1);
    const h = (i + 1) * dt / 3600;
    for (const m of marks) if (reach[m] === undefined && Tk >= m) reach[m] = h;
    if (Math.abs(h - 1) < 1e-6) rate1h = Tk - T0;
    if ((i + 1) % 10 === 0 && h <= 12) curve.push([h, Tk, Tr]);
  }
  const tTarget = reach[p.surfT];
  const firstKg = tTarget ? tTarget / p.burnH * p.feedKg : null;

  // —— 单次烧火（取稳态第 4 天的最后一次烧火）——
  const n = s.t.length;
  // 相邻批次可能连续或重叠，不能从点火区间倒推末次投料时刻。
  // 数组保存每分钟末的温度，基准应取投料前一分钟的末值。
  const first = Math.round(s.starts[s.starts.length - 1] * 60);
  const end = first + Math.ceil(p.burnH * 60);
  const startK = s.Tk[first - 1];
  let peak = Math.max(...s.Tk.slice(first - 1, end));
  const last = Math.min(end, n) - 1;
  Tk = s.Tk[last];
  Tr = s.Tr[last];
  for (let minute = n; minute < end; minute++) {
    [Tk, Tr] = thermalMinute(s, Tk, Tr, outdoorAt(p, minute / 60), s.fire[minute - n]);
    peak = Math.max(peak, Tk);
  }
  let holdMinutes = 0;
  for (let k = 0; k < 24 * 60 && Tk >= 25; k++) {
    const previous = Tk;
    [Tk, Tr] = thermalMinute(s, Tk, Tr, outdoorAt(p, (end + k) / 60), 0);
    // 在跨过 25℃ 的最后一分钟内线性插值。
    holdMinutes += Tk < 25 ? (previous - 25) / (previous - Tk) : 1;
  }
  const riseK = peak - startK;

  // —— 燃料 ——
  const fuelPrice = res.econ.fuelPrice;
  const perDay = p.feedKg * p.burns;
  const HD = heatDaysOf(p);
  const perSeason = perDay * HD;
  // 单价先转成分，半公斤投料遇到半分时，各视图统一四舍五入。
  const costSeason = Math.round(perSeason * Math.round(fuelPrice * 100)) / 100;
  return {
    cold: { reach, tTarget, firstKg, rate1h, curve, startT: T0 },
    burn: { riseK, peakT: peak, holdH: holdMinutes / 60, holdAllDay: holdMinutes === 24 * 60, burnH: p.burnH },
    fuel: { perBurn: p.feedKg, perDay, perSeason, costSeason, fuelPrice, heatDays: HD, firstKg },
    room: { ...s.statR, comfortHours: s.comfortHours },
  };
}

// ---------- 校验 ----------
function buildChecks(p, g, res) {
  const c = [];
  const clim = CLIMATES[p.climate] || CLIMATES.nanfang;
  const record = (title, level, value, req, note) => c.push({ title, level, value, req, note });
  const add = (title, ok, value, req, note) => record(title, ok ? 'ok' : 'warn', value, req, note);

  const layoutIssues = g.layout.door ? g.layoutWarnings : [...g.layoutWarnings, '房门无法自动避开构件，未布置房门'];
  add('平面布局边界', !layoutIssues.length, layoutIssues.join('、') || '各部件均在设计区域内',
    '核对房间净尺寸、门窗开口和设备位置', '越界或重叠时请调整尺寸或位置。房门按向内开启 90° 检查。');
  if (g.clearanceWarnings.length) {
    record('进出烟口净空', 'warn', g.clearanceWarnings.join('、'), '模型中的开口与烟道应有重叠净空',
      '当前几何无法生成完整烟气路径。热工估算未模拟堵塞，请先复核尺寸。');
  }
  if (res.sim.fire.some(load => load > 1)) {
    record('燃烧时段重叠', 'info', `每天 ${p.burns} 次，每次 ${p.burnH} 小时`, '各批燃料按各自的燃烧时长计入',
      '模拟按批次叠加重叠时段的热量。末次投料后的升温也包括前一批尚未释放完的热量。');
  }
  add('烟道高度', p.flueH >= 0.18 && p.flueH <= 0.40, `${r3(p.flueH * 1000)} mm`, '180~400 mm（JGJ/T 358-2015）',
    p.flueH < 0.18 ? '过低：阻力大、积灰快，清掏困难。' : p.flueH > 0.40 ? '过高：炕面板跨度过大、易开裂，且升温变慢。' : '符合规范。');
  add('烟道坡度', g.slope >= 0.005, `${r1(g.slope * 1000)}‰（总抬升 ${r1(g.riseTotal * 1000)} mm）`, '≥5‰，烟囱侧高于灶台侧',
    g.slope < 0.005 ? '坡度不足，烟气易滞留、积灰。' : `施工时把烟道底面做成斜的，烟囱一端比灶台一端高约 ${r1(g.riseTotal * 1000)}mm。`);
  add('进火口上檐距炕面板底', p.inTopGap >= 0.05 && p.inTopGap <= 0.10, `${r3(p.inTopGap * 1000)} mm`, '50~100 mm',
    '留出这层"火舌"空间，可避免烟气一进炕就冲刷板底、局部过热开裂。');
  const stoveHeightMm = r3(g.stoveH * 1000);
  add('灶台高度', stoveHeightMm >= 400 && stoveHeightMm <= 600, `${stoveHeightMm} mm`, '本模型采用 400~600 mm 的设计范围',
    stoveHeightMm < 400 ? '灶台低于设计范围。' : stoveHeightMm > 600 ? '灶台高于设计范围。' : '符合设计范围。');
  add('喉眼（进火口）流速', res.flue.v_throat >= 0.08 && res.flue.v_throat <= 0.60, `${r3(res.flue.v_throat)} m/s`, '经验区间 0.08~0.60 m/s',
    res.flue.v_throat < 0.08 ? '烟气流速过低，容易倒烟、返味。可加大进火口或提高单位时间燃料量。'
      : res.flue.v_throat > 0.60 ? '流速过高，抽力过猛，柴烧得太快、热量被抽走。可缩小进火口或加灶门挡板。' : '流速合理。');
  add('烟囱出口流速', res.flue.v_chim >= 0.30 && res.flue.v_chim <= 1.00, `${r3(res.flue.v_chim)} m/s`, '经验区间 0.30~1.00 m/s',
    res.flue.v_chim < 0.30 ? `排烟偏慢，冬季阴雨逆温天容易倒灌。建议烟囱内径减到 ${r3(Math.max(0.12, Math.sqrt(res.flue.Vg / 3600 / 0.45)) * 1000)}mm 左右。`
      : res.flue.v_chim > 1.00 ? '排烟过快，抽力过强，热量损失大。建议加大烟囱内径或缩短高度。' : '排烟速度合理。');
  add('烟气在炕洞内停留时间', res.flue.tRes >= 40 && res.flue.tRes <= 400, `${r1(res.flue.tRes)} 秒`, '经验区间 40~400 秒',
    res.flue.tRes < 40 ? '停留时间太短，换热不充分，炕面热不匀。可增加烟道条数、降低烟道高度或用回洞式。'
      : res.flue.tRes > 400 ? '停留时间过长，阻力大、积灰多。可减少烟道条数或加大烟道高度。' : '换热时间充分。');
  add('烟囱出口烟温', res.absorb.T_top >= 60 && res.absorb.T_top <= 220, `${r1(res.absorb.T_top)} ℃`, '经验区间 60~220 ℃',
    res.absorb.T_top < 60 ? '烟温过低，会在烟囱内结露、结焦、腐蚀，湿冷地区更明显。可减少烟道条数或提高单位时间燃料量。'
      : res.absorb.T_top > 220 ? '烟温过高，大量热量从烟囱跑掉，浪费燃料。可增加烟道条数、加长烟道（回洞式）或降低火量。' : '烟温合理，热量利用充分。');
  add('炕体吸热占比', res.absorb.ratioK >= 0.15, `${r1(res.absorb.ratioK * 100)}%`, '木柴经验值 15~25%',
    res.absorb.ratioK < 0.15 ? '燃料热量进入炕体的比例偏低。烟气热容决定了换热上限——加大灶门进风（更多过量空气）、提高单位时间燃料量、增加烟道换热面积都能提高它。'
      : `受烟气热容限制，这是柴灶连炕的正常水平。系统总热效率（含做饭）约 ${r1(res.absorb.sysEta * 100)}%，其中真正进入卧室的约 ${r1(res.absorb.roomEta * 100)}%${g.stoveOut ? '（室外灶少了灶体那 12%）' : ''}。`);
  add('烟囱抽力', res.draft.dP_avail >= res.draft.dP_req * 1.5, `${r1(res.draft.dP_avail)} Pa（阻力 ${r2(res.draft.dP_req)} Pa）`, '抽力 ≥ 1.5 倍系统阻力',
    res.draft.dP_avail < res.draft.dP_req * 1.5 ? '抽力不足，会倒烟。请加高烟囱（高出屋脊 0.5m 以上，总高 ≥3.5m）或减小烟道阻力。'
      : `模型估算抽力为阻力的 ${r1(res.draft.ratio)} 倍。实际排烟情况需由专业人员现场复核。`);
  add('烟囱总高', p.chimH >= 3.5, `${r1(p.chimH)} m`, '总高 ≥3.5 m',
    p.chimH < 3.5 ? '设计总高偏低。' : '设计总高达到设定值。');
  record('烟囱口与屋脊高差', 'site', '尚无现场高差数据', '本方案的设计要求为高出屋脊至少 0.5 m',
    '请现场测量烟囱口与屋脊的高差，并按现场屋面条件复核。');
  const Tk = res.sim.statK;
  add('炕面平均温度（24h 模拟）', Tk.avg >= p.surfT - 3, `${r1(Tk.avg)} ℃（目标 ${p.surfT}℃）`, '平均 ≥ 目标 −3℃',
    Tk.avg < p.surfT - 3 ? `炕面烧不到目标温度。可点"按目标炕温配燃料"自动加大火量，或改善围护结构（吊顶保温最划算）。` : '炕面温度达标。');
  add('炕面昼夜温差', Tk.max - Tk.min <= 25, `${r1(Tk.max - Tk.min)} K（${r1(Tk.min)}~${r1(Tk.max)}℃）`, '≤25 K（蓄热稳定性）',
    Tk.max - Tk.min > 25 ? '昼夜温差大，说明蓄热不足、停火后凉得快。落地炕加厚保温层、或改用回洞式加长烟道可改善。' : '蓄热稳定，停火后能持续放热。');
  add('炕面最高温度', Tk.max <= 60, `${r1(Tk.max)} ℃`, '≤60℃（防烫伤、防开裂）',
    Tk.max > 60 ? '模拟峰值超过参考上限，请复核方案。' : '模拟峰值在参考范围内，局部实际温度需现场确认。');
  add('室温达标小时数（≥12℃）', res.sim.comfortHours >= 18, `${r1(res.sim.comfortHours)} 小时/天`, '≥18 小时/天',
    res.sim.comfortHours < 18 ? `室温达标时间不足。房间平均 ${r1(res.sim.statR.avg)}℃。火炕房间靠辐射取暖，室温 12~16℃ 即可，但低于 12℃ 就偏冷了。可加大火量或做吊顶保温。` : `室温平均 ${r1(res.sim.statR.avg)}℃，可以接受。`);
  record('房间需热量', 'info', `${r1(res.heat.Qneed)} W（${r1(res.heat.perM2)} W/m²）`, '设计工况：室外 ' + p.outdoorT + '℃ / 室内 ' + p.indoorT + '℃',
    `围护结构条件：${(ENVELOPE[p.envelope] || ENVELOPE.raw).name}。${clim.name}采暖期约 ${clim.heatDays} 天（${clim.period}），做吊顶保温通常比加大火量更省钱。`);
  add('烟道条数与宽度', g.chW >= 0.15 && g.chW <= 0.42, `${g.nCh} 条 × ${r3(g.chW * 1000)} mm`, '每条 150~420 mm',
    g.chW > 0.42 ? '烟道过宽，烟气易走中间、两侧换热差。可减小炕宽或改用更多烟道。' : g.chW < 0.15 ? '烟道过窄，阻力大、易积灰。' : '烟道宽度合理。');
  add('烟囱底部内径', p.chimIn >= 0.12 && p.chimIn <= 0.24, `${r3(p.chimIn * 1000)} mm`, '底部 120~240 mm',
    p.chimIn < 0.12 ? '内径过小，阻力大。' : p.chimIn > 0.24 ? '内径过大，抽力过剩且易倒灌。' : '符合要求。');
  record('一氧化碳风险（灶台位置）', 'site', g.stoveOut ? '室外灶' : '室内灶',
    '现场核实报警器、通风及烟道气密性',
    g.stoveOut ? '请同时检查过墙烟道及其接缝。' : '灶膛位于室内，请核实卧室的通风及报警条件。');
  if (g.stoveOut) {
    add('过墙烟道长度', g.throatLen <= 0.62, `${r3(g.throatLen * 1000)} mm（房间墙 ${r3(g.roomWallT * 1000)} + 炕墙 ${r3(p.wallT * 1000)}）`, '宜 ≤620 mm',
      g.throatLen > 0.62 ? '过墙烟道偏长，阻力大、易积灰、温降明显。可把炕墙减薄到 120mm，或把灶紧贴外墙。'
        : '长度合适。内壁必须用水泥麻刀砂浆抹光，不得有砖棱；顶部做过梁，底部不得做成落灰膛。');
  }
  return c;
}

// ---------- 材料清单 ----------
export const BUDGET_GROUPS = { materials: '材料与配件', labor: '施工人工', transport: '运输搬运', extra: '可选用品' };

export function summarizeBudget(items) {
  const cents = { materials: 0, labor: 0, transport: 0, extra: 0 };
  for (const item of items) if (item.included) cents[item.group] += Math.round(item.amount * 100);
  const build = cents.materials + cents.labor;
  return { materials: cents.materials / 100, labor: cents.labor / 100, build: build / 100,
    transport: cents.transport / 100, extra: cents.extra / 100, total: (build + cents.transport + cents.extra) / 100,
    unquoted: items.filter(i => i.included && i.price === null).length };
}

function buildBOM(p, g) {
  const pr = { ...DEFAULT_PRICES, ...p.prices };
  pr.baseConcrete ??= r2(pr.cement * 350 + pr.sand * 0.45 + pr.gravel * 0.85);
  const clim = CLIMATES[p.climate] || CLIMATES.nanfang;
  const isWet = p.climate === 'nanfang' || p.climate === 'jianghuai';
  const vol = (pred) => g.boxes.filter(pred).reduce((s, b) => s + (b.x1 - b.x0) * (b.y1 - b.y0) * (b.z1 - b.z0) * (b.wedge ? 0.5 : 1), 0);
  const items = [];
  const push = (key, name, spec, quantity, unit, note = '', group = 'materials') => {
    const qty = unit === 'm³' ? r3(quantity) : r2(quantity);
    const price = pr[key] == null ? null : r2(pr[key]);
    const opt = group === 'extra';
    const included = !opt || p.optionalItems?.[key] !== false;
    const cents = price === null ? 0 : Math.round(Math.round(qty * 1000) * Math.round(price * 100) / 1000);
    items.push({ key, name, spec, qty, unit, price, note, group, opt, included, amount: cents / 100 });
  };

  const kangArea = g.kangL * g.kangW;
  const vBrick = vol((b) => b.mat === 'brick');
  const vPart = vol((b) => b.group === 'partition');
  const vKangWall = vol((b) => b.group === 'kangWall');
  const vChim = vol((b) => (b.group === 'chimL' || b.group === 'chimR') && b.mat === 'brick');
  const vStove = vol((b) => b.group === 'stove' && b.mat === 'brick');
  const vIns = vol((b) => b.group === 'ins');
  const vBase = vol((b) => b.group === 'base');
  const vSlab = kangArea * p.slabT;
  const vPlaster = kangArea * p.plasterT;

  const brickN = Math.ceil(vBrick / BRICK_VOL * 1.05);
  push('brick', '页岩实心砖', '240×115×53 MU10', brickN, '块', `砌体总方量 ${r2(vBrick)} m³（炕墙 ${r2(vKangWall)}、烟道 ${r2(vPart)}、烟囱 ${r2(vChim)}、灶台 ${r2(vStove)}），含 5% 损耗`);

  const mortarV = vBrick * 0.25;
  const cemBrick = mortarV * 380;
  const cemSlab = p.slabType === 'cast' ? vSlab * 350 : 0;
  const cemPlaster = vPlaster * 400 + kangArea * 0.012 * 400 * 0.3;
  const cemMisc = 20;
  const cem = cemBrick + cemSlab + cemPlaster + cemMisc;
  push('cement', '水泥', 'P.O 42.5 袋装', cem, 'kg', '砌筑砂浆 1:3 + 炕面板混凝土 + 找平抹面');

  const sand = mortarV * 0.9 + (p.slabType === 'cast' ? vSlab * 0.45 : 0) + vPlaster * 0.9 + 0.05;
  push('sand', '中粗砂', '河砂', sand, 'm³', '');

  if (p.slabType === 'cast') {
    push('gravel', '碎石', '5~25mm', vSlab * 0.85, 'm³', '现浇炕面板用');
    push('steel', '螺纹钢筋', 'HRB400 Φ8', kangArea * 7.9 * 1.05, 'kg', 'Φ8@200 双层双向');
    push('formwork', '复合板模板', '15mm', kangArea * 1.2 * 0.5, 'm²', '支模用，按周转 2 次摊销 50%');
  } else {
    const n = Math.ceil(kangArea / 0.72 * 1.05);
    push('precast', '预制空心板', `1200×600×${Math.round(p.slabT * 1000)} mm`, n, '块', '按每块 0.72 m²、5% 余量取整，按选定厚度询价');
  }

  push('slag', p.type === 'luodi' ? '干土 / 炉渣' : '炉渣保温板', p.type === 'luodi' ? '夯实干土或炉渣' : `${Math.round(p.insT * 1000)}mm 炉渣板`,
    vIns, 'm³', p.type === 'luodi' ? '必须干燥、夯实，是炕体保温蓄热的关键' : '架空炕底板上的保温层');

  if (p.type === 'luodi') {
    push('film', '防潮塑料薄膜', '0.2mm 聚乙烯', kangArea * 1.15, 'm²', isWet ? `${clim.name}回南天、梅雨季返潮严重，务必满铺并上翻 150mm` : '防止地面返潮，满铺并上翻 150mm');
  } else {
    push('baseConcrete', '混凝土底板', 'C20 现场拌', vBase, 'm³', '架空炕底板');
  }

  const fin = FINISH[p.finish];
  push('finish_' + p.finish, '炕面装饰', fin.name, kangArea * 1.08, 'm²', isWet ? '湿度大，建议选防滑地砖或地板革' : '按喜好选择');

  push('wood', '炕沿木', '松木 100×40', (g.kangL + 0.1) * 0.1 * 0.04, 'm³', '安装前刷桐油防腐');

  const miscItems = [
    ['alarm', '一氧化碳报警器', '带数字显示', g.stoveOut ? 2 : 1, '个', '数量仅用于估价。请根据现场情况和产品说明确定数量与安装位置'],
    ['rainCap', '烟囱防雨帽', '镀锌铁皮或水泥预制', 1, '个', '防止雨水倒灌烟道'],
    ['birdMesh', '烟囱口防鸟网', '镀锌铁丝网 10mm 目', 1, '个', '封炕期防鸟筑巢、防鼠防虫掉进烟道，夏季必须装'],
    ['damper', '烟道插板阀', '铸铁 200×200', 1, '个', '是否适用及规格需由专业人员现场确认'],
    ['grate', '铸铁炉篦', '配合灶膛尺寸', 1, '个', ''],
    ['cleanDoor', '清扫口门', '铸铁或铁皮 120×120', g.boxes.filter(b => b.id === 'cleanout').length,
      '个', '按图中清扫口数量估算，架空层通风口盖单独计价'],
    ['pot', '铁锅', 'Φ500 生铁', 1, '口', '若家里已有可省'],
    ['flashing', '屋面泛水', '烟囱根部防水', 1, '项', '烟囱穿屋面处必须做，防止漏水'],
    ['fibre', '麻刀 / 抗裂纤维', '抹面掺料', 3, 'kg', '防止炕面开裂漏烟'],
  ];
  // 停火期用品：夏季睡炕 + 冬季铺褥（可选，不计入土建造价）
  const optItems = [
    ['summerMat', '竹凉席', '与炕面同尺寸', kangArea, 'm²', '夏季铺在炕面上，架空透气、隔潮，是夏天睡炕的标配'],
    ['bedding', '炕褥 / 褥垫', '棉花褥 5~8cm 厚', Math.ceil(kangArea / 2), '床', '冬季铺在炕面上，不要直接睡硬炕面'],
  ];
  for (const item of optItems) push(...item, 'extra');
  if (g.stoveOut) {
    miscItems.push(['lintel', '过墙烟道过梁', '∠50×5 角钢 / 钢筋砖', 2, '根', `穿房间墙 ${r3(g.roomWallT * 1000)}mm + 炕墙 ${r3(p.wallT * 1000)}mm，洞口上沿必须有过梁承重`]);
    miscItems.push(['shelter', '灶间防雨棚', '彩钢瓦 / 树脂瓦', 1, '项', '室外灶必须有遮蔽，灶膛淋湿就点不着']);
  }
  for (const item of miscItems) push(...item);
  for (const [key, id, name] of [['stoveDoor', 'fireDoor', '灶门'], ['ashDoor', 'ashDoor', '灰坑门']]) {
    const door = g.boxes.find(b => b.id === id);
    if (door) {
      const width = Math.max(door.x1 - door.x0, door.z1 - door.z0);
      push(key, name, `${Math.round(width * 1000)}×${Math.round((door.y1 - door.y0) * 1000)} mm`, 1, '扇', '按当前模型尺寸询价');
    }
  }
  const vents = g.boxes.filter(b => b.group === 'cleanout' && b.id.startsWith('vent'));
  if (vents.length) push('ventCover', '架空层通风口盖', '160×100 mm', vents.length, '个', '架空层前侧通风口');

  const labor = vBrick * 1.0 + 1.5;
  push('labor', '瓦工人工', '砌筑 + 浇筑 + 抹面', labor, '工日', `${r2(vBrick)} m³ 砌体 + 炕面板 + 抹面`, 'labor');
  push('labor2', '小工人工', '运料、拌灰', labor * 0.4, '工日', '', 'labor');
  push('transport', '运输及搬运费', '整单报价', 1, '项', '按现场送货和搬运报价填写', 'transport');

  return items;
}

// 在表单可选的投料档位上，寻找预测炕面均温最接近目标的一档。
export function matchFuel(p, g, res) {
  const { min, max, step } = FEED_KG_RANGE;
  const predict = (feedKg) => {
    // 燃料和烧火时长固定时，模型的两项输入热功率均与投料量成正比。
    const scale = feedKg / p.feedKg;
    const sim = simulate({ ...p, feedKg }, g, {
      Ckang: res.sim.Ckang, V: res.heat.V,
      QkW: res.sim.QkW * scale, QstoveW: res.sim.QstoveW * scale,
    });
    return { feedKg, avgT: sim.statK.avg };
  };
  let high = predict(max);
  if (high.avgT < p.surfT) return { matched: false, ...high };
  let low = predict(min);
  if (low.avgT > p.surfT) return { matched: false, ...low };

  while (high.feedKg - low.feedKg > step) {
    const stepsToMid = Math.floor((high.feedKg - low.feedKg) / (2 * step));
    const mid = predict(low.feedKg + stepsToMid * step);
    if (mid.avgT < p.surfT) low = mid;
    else high = mid;
  }
  const closest = p.surfT - low.avgT < high.avgT - p.surfT ? low : high;
  return { matched: true, ...closest };
}

export { r1, r2, r3 };
