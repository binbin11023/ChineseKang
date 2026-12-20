// 报价、选购项与炕面板做法不改变热工模型。材料清单按当前做法重新计量。
import { FUEL_PRICES, FINISH, BRICK_VOL, CLIMATES, DEFAULT_PRICES } from './geom.js';

export const r2 = (v) => Math.round(v * 100) / 100;
export const r3 = (v) => Math.round(v * 1000) / 1000;

// 仅适用于 prices、optionalItems、slabType 变化。其他参数变动须先重新计算用量和温度。
export function reprice(p, g, previous) {
  const { econ, forecast } = previous;
  const fuelPrice = p.prices.fuelPrice ?? FUEL_PRICES[p.fuel];
  const seasonFuelCost = econ.kgNeedDay * econ.heatDays * fuelPrice;
  // 单价先转成分，半公斤投料遇到半分时，各视图统一四舍五入。
  const costSeason = Math.round(forecast.fuel.perSeason * Math.round(fuelPrice * 100)) / 100;
  const bom = buildBOM(p, g);
  return {
    ...previous,
    econ: { ...econ, fuelPrice, seasonFuelCost },
    forecast: { ...forecast, fuel: { ...forecast.fuel, fuelPrice, costSeason } },
    bom,
    cost: summarizeBudget(bom),
  };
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

export function buildBOM(p, g) {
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
  const buildStove = !p.existingStove && p.stoveKind !== 'heater';
  const vBrick = vol((b) => b.mat === 'brick' && (buildStove || b.group !== 'stove'));
  const vPart = vol((b) => b.group === 'partition');
  const vKangWall = vol((b) => b.group === 'kangWall');
  const vChim = vol((b) => (b.group === 'chimL' || b.group === 'chimR') && b.mat === 'brick');
  const vStove = buildStove ? vol((b) => b.group === 'stove' && b.mat === 'brick') : 0;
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
    ['cleanDoor', '清扫口门', '铸铁或铁皮 120×120', g.boxes.filter(b => b.id === 'cleanout').length,
      '个', '按图中清扫口数量估算，架空层通风口盖单独计价'],
    ['flashing', '屋面泛水', '烟囱根部防水', 1, '项', '烟囱穿屋面处必须做，防止漏水'],
    ['fibre', '麻刀 / 抗裂纤维', '抹面掺料', 3, 'kg', '防止炕面开裂漏烟'],
  ];
  // 停火期用品：夏季睡炕 + 冬季铺褥（可选，不计入土建造价）
  const optItems = [
    ['summerMat', '竹凉席', '与炕面同尺寸', kangArea, 'm²', '夏季铺在炕面上，架空透气、隔潮，是夏天睡炕的标配'],
    ['bedding', '炕褥 / 褥垫', '棉花褥 5~8cm 厚', Math.ceil(kangArea / 2), '床', '冬季铺在炕面上，不要直接睡硬炕面'],
  ];
  for (const item of optItems) push(...item, 'extra');
  if (buildStove) {
    miscItems.push(['grate', '铸铁炉篦', '配合灶膛尺寸', 1, '个', ''],
      ['pot', '铁锅', `Φ${g.pot.diameter * 10} mm 生铁`, g.pots.length, '口', g.pot.fits ? '按所选锅径核实当地单价' : '当前灶台放不下所选锅，请先调整尺寸']);
  } else if (!p.existingStove) {
    miscItems.push(['heater', '独立取暖炉', `${p.stoveL} × ${p.stoveW} m`, 1, '台', '整机待询价，实际接口及适配性另行核对']);
  }
  if (g.stoveOut) {
    miscItems.push(['lintel', '过墙烟道过梁', '∠50×5 角钢 / 钢筋砖', 2, '根', `穿房间墙 ${r3(g.roomWallT * 1000)}mm + 炕墙 ${r3(p.wallT * 1000)}mm，洞口上沿必须有过梁承重`]);
    miscItems.push(['shelter', '灶间防雨棚', '彩钢瓦 / 树脂瓦', 1, '项', '室外灶必须有遮蔽，灶膛淋湿就点不着']);
  }
  for (const item of miscItems) push(...item);
  if (buildStove) for (const [key, id, name] of [['stoveDoor', 'fireDoor', '灶门'], ['ashDoor', 'ashDoor', '灰坑门']]) {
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
