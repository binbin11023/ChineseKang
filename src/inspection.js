import { CLIMATES } from './geom.js';
import { STOVE_KINDS } from './appliances.js';
import { cm, stoveFit } from './stove.js';
import { WALL_NAMES } from './layout.js';

// 锚点一律使用构件的局部坐标。旋转房间、左右换灶、室外灶时由场景根节点统一变换。
const point = (name, x, y, z) => ({ name, pos: [x, y, z] });
const midpoint = (a, b) => (a + b) / 2;
function openingPoint(o, name) {
  return point(name, midpoint(o.x0, o.x1), midpoint(o.y0, o.y1), midpoint(o.z0, o.z1));
}

function topicFor(c, p, g) {
  const fit = stoveFit(p, g);
  switch (c.rawTitle) {
    case '平面布局边界':
      if (fit.overflow) return 'span';
      if (fit.blocked) return 'face';
      if (c.edit === 'openings') return 'opening';
      return c.edit === 'stove' ? 'size' : 'front';
    case '灶台与火炕匹配':
      if (p.existingStove && g.chimLeft && p.stoveBack < g.chimOuter - 1e-9) return 'back';
      return !g.pot.fits ? 'pot' : 'inlet';
    case '灶膛和烟口尺寸': return c.edit === 'outH' ? 'outlet' : 'inlet';
    case '进出烟口净空': return g.inlet.blocked ? 'inlet' : 'outlet';
    case '炕前活动空间': return 'front';
    case '家具与通道试摆': return 'walk';
    case '灶台高度': return 'height';
    case '进火口上檐距炕面板底': return 'gap';
    case '喉眼（进火口）流速':
    case '过墙烟道长度': return 'inlet';
    case '烟囱总高': return 'chimney';
    case '烟囱底部内径': return 'bore';
    case '烟囱抽力':
    case '烟囱出口流速':
    case '烟囱出口烟温': return 'exhaust';
    case '烟道高度': return 'channelHeight';
    case '烟道条数与宽度': return 'channelWidth';
    case '烟道坡度': return 'slope';
    case '室温达标小时数（≥12℃）': return 'room';
    case '炕面昼夜温差':
    case '炕面最高温度':
    case '炕面平均温度（24h 模拟）': return 'surface';
    default: return 'channel';
  }
}

// A、B 与右侧的图解共用。屋脊和报警器没有实测位置，绝不为它们虚构三维锚点。
function guideFor(topic, p, g, check) {
  const f = g.layout, wall = f.kangWallName;
  const existing = p.existingStove, heater = p.stoveKind === 'heater';
  const stove = heater ? '炉体' : '灶台';
  const sx = midpoint(g.stoveX0, g.stoveX1), sz = midpoint(g.stoveZ0, g.stoveZ1);
  const kx = midpoint(g.kangX0, g.kangX1), kz = g.kangW / 2;
  const stoveTop = point(stove, sx, g.stoveH, sz);
  const bed = point('炕面', kx, g.kangH, kz);
  const chimney = point('烟囱口', ...g.chimOutlet);
  const foot = point('烟囱底部', g.chimOutlet[0], 0, g.chimOutlet[2]);
  const window = openingPoint(f.window, '窗户');
  const door = f.door && openingPoint(f.door, '房门');
  const inlet = point('灶炕接口', g.kangX0, midpoint(g.inBot, g.inTop), g.inZ);
  const outlet = point('出烟口', g.chimLeft ? g.kangX0 : g.kangX1, midpoint(g.outBot, g.outTop), g.outZ);
  const front = point('炕前沿', kx, g.kangH, g.kangW);
  const backWall = point(wall, sx, g.stoveH, 0);
  const back = point('灶背', sx, g.stoveH, g.stoveZ0);
  const edge = point('灶前沿', sx, g.stoveH, g.stoveZ1);
  const connection = g.stoveOut ? '穿墙连接处' : '灶和炕相接处';
  const doorY = midpoint(g.grateY + .04, g.fireboxTop);
  const facing = p.stoveFacing === 'side' ? point('添柴口', g.stoveX0, doorY, sz) :
    point('添柴口', midpoint(g.fbX0, g.fbX1), doorY, g.stoveZ1);
  const guide = (pin, marks, caption, steps, ask, view = 'detail') => ({ pin, marks, caption, steps, ask, view });
  switch (topic) {
    case 'back':
      return guide('灶背距墙', [backWall, back], `灶背到${wall}已填 ${cm(p.stoveBack)} 厘米`, [
        `从灶背垂直量到${wall}，贴墙才填 0。`,
        g.stoveOut ? '灶在屋外，按图中墙的延长线核对。不要把穿墙厚度加到这段距离。' :
          `再量灶侧到${f.stoveWallName}的空隙，已填 ${cm(p.stoveOffset)} 厘米。`,
        `再量${stove}两端的长度、从背面到前沿的进深和地面到台面的高度。已填 ${cm(p.stoveL)} × ${cm(p.stoveW)} × ${cm(g.stoveH)} 厘米。`,
      ], '请核实灶背和烟囱是否重叠。保留实测灶位，再评估布局。', 'top');
    case 'size': {
      const corner = `${f.stoveWallName}和${wall}的墙角`;
      const start = g.stoveOut ? `在${f.stoveWallName}外，从${wall}的延长线量 ${cm(g.stoveZ0)} 厘米，标出靠墙的 B 点。` :
        cm(g.stoveX0) === 0 ? `从${corner}出发，沿${f.stoveWallName}量 ${cm(g.stoveZ0)} 厘米，标出 A 点。` :
          `从${corner}出发，沿${wall}量 ${cm(g.stoveX0)} 厘米，再向${WALL_NAMES[f.walls.front]}量 ${cm(g.stoveZ0)} 厘米到 A 点。`;
      return guide(existing ? '已有灶' : '新灶占地', [point(g.stoveOut ? '灶外侧' : '靠墙端', g.stoveX0, g.stoveH, g.stoveZ0), point(g.stoveOut ? '靠墙端' : '靠炕端', g.stoveX1, g.stoveH, g.stoveZ0)],
        `${STOVE_KINDS[p.stoveKind].name} · ${cm(p.stoveL)} × ${cm(p.stoveW)} 厘米`, existing ? [
          `用卷尺沿${wall}方向量${stove}两端，再从背面量到前沿。分别填入灶长和进深。`,
          `从地面量到${heater ? '炉体顶部' : '灶面，不含锅盖'}。已填高度 ${cm(g.stoveH)} 厘米。`,
        ] : [
          start,
          `从${g.stoveOut ? 'B 向屋外' : 'A 向炕'}贴 ${cm(p.stoveL)} 厘米胶带，再向${WALL_NAMES[f.walls.front]}方向量 ${cm(p.stoveW)} 厘米，围成矩形。`,
          `添柴口朝${f.facingName}，站在这一侧试试是否挡门或过道。`,
        ], `请核实${heater ? '设备实物尺寸、厂家要求' : '灶体、锅口'}和${connection}。图上放得下，仍需现场评估是否适配。`, 'top');
    }
    case 'height':
      return guide('灶面高度', [point('地面', sx, 0, g.stoveZ1), edge], `模型灶高 ${cm(g.stoveH)} 厘米`, [
        '从灶前地面竖直量到灶台上表面，不含锅和锅盖。', '新灶还没砌时，在墙上标出预计灶高，和炕面高度分别记录。',
      ], '新灶高度随炕体各层厚度变化，请一起核对灶面、炕面和接口标高。');
    case 'pot':
      return guide('锅口', [point('锅口', g.pots[0].x, g.stoveH, g.pots[0].z)], `每口锅直径 ${g.pot.diameter} 厘米`, [
        '从锅口一边量到对边，经过中心，取最宽处。不要把把手算进去。', g.pots.length > 1 ? '两口锅分别量。模型假设两口锅同径。' : '对照灶台长和进深，核对选择的锅径。',
      ], '请核对实物锅沿、锅深和灶面开孔。', 'top');
    case 'face':
      return guide('添柴口', [facing], `添柴口朝${f.facingName}`, [
        '找平时添柴的小门，确认人站在哪一侧。', existing ? '对照实物核对灶口朝向和灶侧到墙的距离。' : '在地面标出灶台边界，站在开口前试一试是否被墙挡住。',
      ], '请核实操作空间与实际设备要求。');
    case 'gap':
      return guide('进火口上方', [
        point('开口上沿', g.inX0, g.inTop, g.inZ), point('炕板底面', g.inX0, g.slabBottom, g.inZ),
      ], '从进火口上沿竖直量到炕板底面', [
        '在剖面图上找到灶通往炕下的开口。A 在开口上边，B 在上方盖板的底面。',
        '对照施工图或照片，核对两点之间的空隙。不要把盖板和面层的厚度算进去。',
      ], '请复测进火口上方的净空。内部看不到时保留待确认，不自行拆炕。', 'section');
    case 'channelHeight':
    case 'channelWidth': {
      const channel = g.channels.at(-1);
      const height = topic === 'channelHeight';
      const marks = height ? [
        point('烟道底面',g.inX0,g.yFloor,channel.zc), point('炕板底面',g.inX0,g.slabBottom,channel.zc),
      ] : [
        point('通道内侧',kx,g.slabBottom,channel.z0), point('另一侧',kx,g.slabBottom,channel.z1),
      ];
      return guide(height ? '烟道净高' : '烟道净宽', marks, '炕下每条让烟通过的空隙就是一条烟道', [
        height ? '在剖面图找到靠灶的一端，从烟道底面竖直量到炕板底面，不含盖板。' :
          '在剖面图上数有几条通道。选一条从内侧量到对面内侧，不含两侧的砖墙。',
        '有施工照片或剖面图就带给师傅。遮住的部分不要自行拆开。',
      ], '请复测每条烟道的净宽和净高。底面有坡度时，分别记录两端的高度。', 'section');
    }
    case 'device':
    case 'inlet':
    case 'outlet': {
      const out = topic === 'outlet';
      const mark = out ? outlet : inlet;
      const port = out ? '出烟口' : '灶炕接口';
      return guide(port, [mark], out ? '炕下烟道通向烟囱的位置' : `${connection} · 图中为示意位置`, [
        out ? '先找到烟囱底部，图中标注的是炕下烟道与烟囱相接的地方。' :
          existing ? '找到灶台靠炕的那一侧。拍下能看到的出口、周围墙面和设备铭牌。' :
            '在灶台和炕的交界处做纸面标记，备好所选设备的尺寸图和出口说明。',
        '只记录外部看得到的信息。接口被遮挡就留空，不拆开、不点火试验。',
      ], `请测量${out ? '炕下出烟口' : '设备出口'}的宽、高和离地位置，核对${g.stoveOut ? '过墙段、接缝和' : ''}两侧开口能否对齐、密封。`, 'inside');
    }
    case 'roof':
      return guide('烟囱口', [chimney], '三维图只标烟囱口，屋脊位置需现场确认', [
        '从地面能看清的位置，拍一张同时包含烟囱口和屋顶最高处的照片。看不到就请师傅查勘，不要上屋顶。',
        '图中的两条虚线分别经过屋脊和烟囱口。请师傅量两线之间的竖直距离，并注明烟囱口更高还是更低。',
      ], `请记录烟囱口与屋脊的实际高差，核对屋面条件。方案里的 ${p.chimH} 米是烟囱总高，不能代替高差。`, 'roof');
    case 'air':
      return guide('通风核对', [window, inlet], '窗户和接口仅作定位，图中没有预设报警器位置', [
        `找到${WALL_NAMES[f.window.wall]}的窗，记下实际通风口位置。拍下${connection}和能看见的接缝。`,
        '找设备上“一氧化碳”或“CO”字样，备好型号和说明书。不确定是否配备就记为待核实。',
      ], '请现场检查通风、排烟和烟道密封，按产品说明核对一氧化碳报警器的位置与测试方法。模型无法判断是否安全。', 'room');
    case 'chimney':
    case 'bore':
    case 'exhaust': {
      const bore = topic === 'bore', height = topic === 'chimney';
      return guide(bore ? '烟囱内径' : height ? '烟囱总高' : '排烟路径', bore ? [foot] : height ? [foot, chimney] : [outlet, chimney],
        bore ? `图中底部内径 ${cm(p.chimIn)} 厘米` : `图中烟囱总高 ${p.chimH} 米`, [
          bore ? '内径是烟道内侧到对面内侧的净宽，不含砖墙厚度。' : '从地面找到烟囱底部和出口的大致方向。总高从底部算起，屋顶以上的高度另记。',
          '准备图纸或设备资料。看不清的尺寸交给师傅测，不攀高、不拆管。',
        ], '请核对烟囱内部尺寸、实际高度和排烟情况。仅凭外观无法判断抽力或烟温。', bore ? 'detail' : 'tall');
    }
    case 'span':
      return guide('可用墙长', [point('墙的一端', 0, .08, 0), point('墙的另一端', f.roomL, .08, 0)], `${wall}全长 ${cm(f.roomL)} 厘米`, [
        `沿${wall}从一端内墙面量到另一端内墙面。用胶带分别标出灶和炕的占地。`,
        `当前炕长 ${cm(g.kangL)} 厘米。${g.stoveOut ? '室外灶不占室内的墙长。' : existing ? '灶旁空隙也占墙长，保留实测灶位。' : '把灶长也算入占地，检查两端是否越墙。'}`,
      ], '请按实测墙长核对灶、炕和烟囱各自占用的空间。', 'top');
    case 'opening': {
      const isWindow = check.value.includes('窗') && !check.value.includes('门');
      const mark = isWindow ? window : door;
      return guide(isWindow ? '窗户位置' : '房门位置', [mark || front], !mark ? '模型中没有放下房门，先看炕前的空间' : `${mark.name}位于${WALL_NAMES[(isWindow ? f.window : f.door).wall]}`, [
        isWindow ? '量窗框内侧的宽度、窗台离地高度，记下窗户在哪面墙。' : '量门框内侧宽度，记下门轴在哪一边，向内开还是向外开。',
        '在平面图核对墙面和位置。门窗已固定时保留原位置，优先调整灶和炕。',
      ], '请核对门窗实际开启范围，看看是否碰到炕、灶或烟囱。', 'room');
    }
    case 'walk':
    case 'front': {
      const walk = topic === 'walk';
      return guide(walk ? '进门通道' : '炕前空间', walk ? [door || stoveTop, front] : [front, point('对面墙', kx, g.kangH, f.roomW)],
        walk ? '沿门口到炕前、灶前的路线逐段核对' : `炕宽 ${cm(p.kangW)} 厘米，房间这个方向共 ${cm(f.roomW)} 厘米`, [
          '用纸胶带把炕前沿标在地上，再把门扇、家具占的位置标出来。', '从门口走向炕前和灶前，量最窄处两侧边缘之间的净距离。',
        ], '请按实际门扇方向和家具尺寸复核通道。', 'room');
    }
    case 'surface':
    case 'room': {
      const insulation = { raw: '无保温、单层玻璃', roof: '吊顶保温', full: '外墙和吊顶保温、双层玻璃' }[p.envelope];
      return guide(topic === 'room' ? '室内温度' : '炕面温度', topic === 'room' ? [window, bed] : [bed],
        topic === 'room' ? `当前按${CLIMATES[p.climate].name}、${insulation}模拟` : '这是模拟温度，不能直接当成实测值', [
        topic === 'room' ? `先对照房间长宽 ${p.roomL} × ${p.roomW} 米和窗户宽度 ${cm(p.windowW)} 厘米。查装修资料，核对玻璃层数和墙、顶保温做法。` : '先核对炕长、炕宽和炕面材料。看一天内的最高和最低温度，不只看平均值。',
        '有现成的测温记录时，把测量时间、位置和读数放在一起比较。不要按模拟值试烧。',
      ], '请核对模拟条件是否符合实际，再评估温度和供暖需求。', topic === 'room' ? 'room' : 'top');
    }
    default: {
      const under = point('炕下烟道', kx, g.yFloor + p.flueH / 2, g.channels[0].zc);
      return guide('炕下烟道', topic === 'slope' ? [inlet, outlet] : [under], '透视示意，内部尺寸请师傅核对', [
        '对照图纸认清灶台一端、炕下通道和烟囱一端。先记录外部可量的炕长和炕宽。', '有施工照片或剖面图就一起提供。看不到的内部结构保持待核实，不自行拆炕。',
      ], topic === 'slope' ? '请核对烟道底面起点、终点的标高差及实际路线长度。' : '请核对烟道的净宽、净高、条数和实际走向。', 'inside');
    }
  }
}

export function inspectionItems({ p, g }, data, proposed = []) {
  const items = [];
  function add(topic, kind, title, key, check, edit, action) {
    items.push({ topic, kind, title, key, edit, action: edit === 'envelope' ? '核对房间保温' : action, check, number: items.length + 1, ...guideFor(topic, p, g, check) });
  }
  for (const c of data.review) {
    if (!proposed.some(x => x.title === c.rawTitle)) add(topicFor(c, p, g), '手动核对', c.title, c.rawTitle, c, c.edit, c.action);
  }
  const source = p.existingStove ? '已有灶台' : '新建灶台';
  if (!items.some(i => i.topic === 'size' || i.topic === 'back')) {
    add(p.existingStove ? 'back' : 'size', '尺寸核对', p.existingStove ? '量灶台到墙的距离' : '在地面标出新灶的位置', 'prepare', null, 'stove', p.existingStove ? '填写实测尺寸' : '调整新灶尺寸');
  }
  data.site.forEach(c => {
    const topic = c.siteKey;
    const title = { roof: '烟囱口比屋脊高多少', air: '通风、接缝和报警器', device: '核对设备和炕的接口' }[topic];
    add(topic, '现场确认', title, c.title, null);
  });
  return items.map(item => ({ ...item, source }));
}
