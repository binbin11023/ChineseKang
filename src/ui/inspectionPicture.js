import { cm } from '../stove.js';
import { simplePlan } from './quickPlan.js';

// 局部图解用于辨认卷尺两端，房间朝向以三维标记与俯视图为准。
const orange = '#b84317', blue = '#1f628f', ink = '#443b32';
const text = (x, y, label, color = ink, size = 13) => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" font-weight="600">${label}</text>`;
const rect = (x, y, w, h, fill, stroke = '#957966', r = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const path = (d, stroke = '#8f7160', fill = 'none', width = 1.5, dash = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
function dot(x, y, label) {
  return `<circle cx="${x}" cy="${y}" r="10" fill="${label === 'A' ? orange : blue}" stroke="white" stroke-width="1.5"/>${text(x,y+4,label,'white',12)}`;
}
function measure(x, y, u, v, color = blue) {
  const ticks = x === u ? `M${x-5} ${y}h10M${x-5} ${v}h10` : `M${x} ${y-5}v10M${u} ${y-5}v10`;
  return path(`M${x} ${y}L${u} ${v}${ticks}`,color,'none',2);
}
function hotplate(p, x, y, w, h) {
  const heater = p.stoveKind === 'heater', double = p.stoveKind === 'double';
  return rect(x,y,w,h,heater ? '#6e7c80' : '#ebc7a3') + (heater ? rect(x+9,y+9,w-18,h-18,'#95a2a5','#465556') :
    (double ? [.26,.74] : [.5]).map(f => `<circle cx="${x+w*f}" cy="${y+h/2}" r="${Math.min(h*.37,w*(double ? .19 : .35))}" fill="#716357" stroke="#fff8ea" stroke-width="3"/>`).join(''));
}
function draw(topic, p, g, values = {}) {
  const f = g.layout;
  switch (topic) {
    case 'roof': {
      const rise = values.rise, top = rise === 0 ? 58 : rise < 0 ? 84 : 23;
      const label = rise === undefined ? '竖直量高差' : rise === 0 ? '与屋脊齐平' : `${rise < 0 ? '低' : '高'} ${Math.abs(rise)} 厘米`;
      return rect(56,99,156,45,'#f4e1c9') + rect(184,top,28,106-top,'#d99c7e') +
        path(`M179 ${top}h38M184 ${top+13}h28M198 ${top}v13`,'#8d5542') +
        path('M24 108L110 58L231 108H24Z','#795544','#b96a4e',2) +
        rect(73,113,35,31,'#ad8865') + rect(126,113,49,23,'#d3e6ee') +
        path('M150 113v23M126 124h49M21 144h223') +
        path(`M198 ${top}H311M110 58H311`,blue,'none',1.5,'4 3') +
        (rise === 0 ? '' : measure(280,top,280,58)) +
        dot(198,top,'A')+text(top === 23 ? 136 : 220,top === 23 ? 27 : top === 58 ? 39 : 74,'烟囱口',orange,12)+text(87,51,'屋脊',blue)+
        text(288,109,label,blue)+text(288,130,'请师傅测量',ink,12);
    }
    case 'air':
      return rect(22,30,71,73,'#d7eaf0','#7294a7')+path('M57 31v71M22 68h71','#7294a7')+
        path('M13 55H66l-6-5M29 77H105l-7-6','#337c7a','none',2.5)+
        rect(142,52,27,56,'#dbc3ae')+rect(152,67,60,22,'#eadbd1')+
        rect(170,62,9,32,'#b7bbb7','#626d6a')+path('M174 56V40H196',orange)+
        rect(261,32,73,75,'#fff','#9a958b',12)+rect(274,43,47,30,'#dddeda','#a8b2aa')+
        text(298,64,'CO',ink,17)+path('M279 83H315M279 90H315','#8c918a','none',3)+
        dot(23,30,'A')+dot(199,40,'B')+text(57,133,'通风口')+text(175,133,'接口接缝')+text(297,133,'核对报警器');
    case 'back': {
      const x = !g.stoveOut && !p.stoveOffset ? 47 : 119;
      const y = p.stoveBack ? 79 : 24;
      const middle = x+62;
      return rect(37,13,252,11,'#d3ccc1') + (g.stoveOut ? path('M37 24H9',blue,'none',1.5,'4 3') : rect(37,24,10,116,'#d3ccc1')) +
        hotplate(p,x,y,124,62) + text(p.stoveBack?249:285,41,f.kangWallName,ink,12) +
        (p.stoveBack ? path(`M${middle} 24V79`,blue,'none',2,'4 2') + dot(middle,24,'A') + dot(middle,79,'B') +
          text(254,65,`灶背到墙 ${cm(p.stoveBack)} 厘米`,blue,12) :
          dot(middle,24,'A') + text(189,108,'灶背贴墙 · 0 厘米',blue)) +
        (g.stoveOut ? text(69,125,'墙外灶') : p.stoveOffset ?
          measure(47,y+32,119,y+32)+text(84,y+21,`到${f.stoveWallName}`,blue,12)+text(84,y+53,`${cm(p.stoveOffset)} 厘米`,blue,12) :
          text(107,153,`灶侧贴${f.stoveWallName} · 0 厘米`,blue,11)) +
        text(288,y+58,'灶台前沿',ink,12);
    }
    case 'size':
      return (g.stoveOut ? path('M253 149V9H326','#ac9985','none',4)+path('M50 9H253',blue,'none',1.5,'4 3') :
        path(`M${cm(g.stoveX0) ? 50 : 75} 149V9H325`,'#ac9985','none',4)) +
        text(165,27,`灶背到${f.kangWallName}${g.stoveOut ? '延长线' : ''} ${cm(g.stoveZ0)} 厘米`,ink,12)+
        hotplate(p,75,58,178,76)+measure(75,58,253,58)+dot(75,58,'A')+dot(253,58,'B')+
        text(164,49,`灶长 ${cm(p.stoveL)} 厘米`,blue)+text(g.stoveOut ? 299 : 24,g.stoveOut ? 48 : 100,f.stoveWallName,ink,12)+
        measure(268,58,268,134)+text(309,90,'进深',blue)+text(309,109,`${cm(p.stoveW)} 厘米`,blue)+
        path(p.stoveFacing==='side'?'M75 81V111':'M137 134H191',orange,'none',5)+
        text(164,151,`添柴口朝${f.facingName}`,orange,12);
    case 'height':
    case 'face':
      return path('M33 134H317')+rect(73,50,142,84,'#e2b08f')+rect(67,42,154,12,'#f7e1cb')+
        rect(108,72,70,44,'#635851')+rect(120,81,46,26,'#443c38')+
        (topic==='face' ? path('M178 94H245',orange)+dot(178,94,'A')+text(283,99,'添柴口',orange) :
          measure(243,42,243,134)+dot(243,134,'A')+dot(243,42,'B')+text(297,83,'地面到台面',blue,12)+text(297,103,`${cm(g.stoveH)} 厘米`,blue));
    case 'pot':
      return hotplate(p,53,10,254,132)+measure(g.pots.length>1?71:131,76,g.pots.length>1?167:229,76,'#fff')+
        text(g.pots.length>1?119:180,66,'直径','#fff')+text(180,154,'经过圆心量最宽处',blue,12);
    case 'gap':
      return rect(38,16,271,19,'#bfa895')+text(119,30,'炕面板')+rect(78,35,56,45,'#cf916b')+
        rect(78,123,56,20,'#cf916b')+rect(78,80,56,43,'#fae3bd')+
        path('M38 101H164l-8-7',orange,'none',2)+text(52,89,'灶膛',ink,12)+
        path('M134 80H197',blue,'none',1.5,'4 3')+measure(196,80,196,35)+dot(196,80,'A')+dot(196,35,'B')+
        text(260,53,'板底',blue)+text(260,84,'开口上沿',orange)+text(239,126,'量两点间的竖直距离',ink,12);
    case 'channelHeight':
    case 'channelWidth': {
      const height = topic === 'channelHeight';
      return rect(21,28,318,106,'#d1a489')+rect(16,10,328,18,'#ac9580')+
        [0,1,2].map(i=>rect(34+102*i,28,87,85,'#fff3dd')).join('')+
        (height ? measure(180,113,180,28)+dot(180,113,'A')+dot(180,28,'B')+text(205,75,'净高',blue,12) :
          measure(136,75,223,75)+dot(136,75,'A')+dot(223,75,'B')+text(180,60,'净宽',blue))+
        text(180,152,'炕下横截面示意 · 不含砖和盖板',ink,12);
    }
    case 'inlet':
    case 'outlet':
    case 'device': {
      if (topic === 'device' && (values.measuring || Object.keys(values).length)) {
        const label = (name,n) => n === undefined ? name : `${name} ${n} 厘米`;
        return rect(95,36,151,99,'#e7c3a3') + rect(119,51,103,50,'#715445') +
          path('M40 136H315M119 49V28M222 49V28M224 51H266M224 101H266M117 101H75','#a2927e','none',1,'4 2') +
          measure(119,29,222,29) + text(171,18,label('出口宽',values.width),blue,12) +
          measure(257,51,257,101) + text(306,68,'出口高',blue,12) +
          text(306,86,values.height === undefined ? '上下量' : values.height + ' 厘米',blue,12) +
          measure(79,101,79,136,orange) + text(40,109,'下沿离地',orange,12) +
          text(40,126,values.base === undefined ? '从地面量' : values.base + ' 厘米',orange,11) +
          dot(170,76,'A') + text(171,151,'正对设备出口 · 宽高量内侧',ink,12);
      }
      const out = topic === 'outlet';
      const left = out ? '炕下' : '灶膛', right = out ? '烟囱' : '炕下';
      return rect(26,48,109,86,'#dba386')+rect(43,68,75,50,'#795546')+
        rect(213, out ? 12 : 33,125,out ? 122 : 101,'#e4c09d')+
        rect(228,out ? 11 : 56,94,out ? 108 : 63,'#806650')+
        rect(116,76,117,30,'#f8d29d',orange)+path('M119 91H229',orange,'none',2,'5 4')+
        path('M174 73V35',orange)+dot(174,58,'A')+
        text(175,24,out ? '炕下接烟囱' : g.stoveOut ? '穿墙接口' : '灶台接火炕',orange)+
        text(81,98,left,'white')+text(277,93,right,'white')+text(177,150,'请师傅核对开口、离地高度和接缝',ink,12);
    }
    case 'bore':
      return rect(122,15,116,116,'#cf9474')+rect(148,41,64,64,'#fff')+measure(148,74,212,74)+
        text(179,61,'内径',blue,12)+path('M123 26H70')+text(58,47,'外壁')+text(180,150,'从内侧量到另一边内侧',blue,12);
    case 'exhaust':
      return rect(164,17,62,117,'#d6997b')+rect(184,17,22,107,'#f8e0ba')+
        rect(41,103,145,21,'#f8e0ba')+path('M46 113H195V18',blue,'none',2,'5 4')+
        dot(164,113,'A')+dot(195,17,'B')+text(100,93,'炕下出烟口')+text(269,25,'烟囱口')+
        text(180,151,'排烟走向示意 · 实际排烟请师傅检查',ink,12);
    case 'chimney':
      return rect(124,16,62,120,'#d6997b')+rect(145,16,20,120,'#f8e0ba')+path('M49 136H295M119 16H191')+
        measure(213,16,213,136)+dot(213,136,'A')+dot(213,16,'B')+
        text(69,28,'出口')+text(70,122,'底部')+text(273,67,'烟囱总高',blue)+text(273,89,`${p.chimH} 米`,blue);
    case 'front':
    case 'walk':
      return rect(34,19,298,118,'#f6ead9')+rect(34,19,174,49,'#e8bc9d')+
        text(122,49,'炕面')+rect(221,19,111,72,'#e2ccb3')+text(277,59,'家具')+
        (topic==='front' ?
          measure(94,68,94,137)+dot(94,68,'A')+dot(94,137,'B')+text(153,109,'炕前净宽',blue) :
          path('M295 136V111H96V68','#347761','none',2,'5 4')+dot(295,136,'A')+dot(96,68,'B')+
          text(167,98,'沿通道走一遍',blue,12)+text(256,136,'起点',ink,12));
    case 'surface':
    case 'room':
      return rect(25,41,67,77,'#cfe4eb','#7393a1')+path('M58 41V118M25 80H92','#7393a1')+
        rect(122,102,204,27,'#deb192')+rect(116,93,216,11,'#f9e4cb')+
        path('M178 91V37a8 8 0 0 1 16 0V91','#968172','#fff')+
        path('M186 87V50',orange,'none',5)+dot(186,89,topic==='surface'?'A':'B')+
        (topic==='room'?dot(56,64,'A'):'')+text(267,66,'记录时间')+text(267,83,'和测温位置',ink,12)+text(226,147,'室温和炕面温度分开记录',blue,12);
    case 'slope':
      return rect(20,41,320,85,'#d1a489')+path('M30 52H330V74L30 113Z','#96775d','#fff4df')+
        path('M32 113H324',blue,'none',1,'4 2')+measure(310,75,310,113)+dot(35,111,'A')+dot(326,74,'B')+
        text(75,30,'进烟端')+text(297,30,'排烟端')+text(175,145,'沿烟道展开示意 · 高差已放大',blue,12);
    default:
      return rect(21,25,318,109,'#e0af90')+rect(16,19,328,17,'#ac9580')+
        [0,1,2].map(i=>rect(34+102*i,46,87,71,'#fff3dd')).join('')+
        measure(136,81,223,81)+measure(265,46,265,117)+text(179,69,'净宽',blue)+text(294,87,'净高',blue)+text(180,151,'炕下横截面示意 · 以现场为准',ink,12);
  }
}

export function inspectionPicture(item, {p,g,siteRecords}, values = siteRecords?.[item.topic]?.values) {
  if (['span','opening'].includes(item.topic)) return simplePlan(p,g);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 158" role="img" aria-label="${item.title}图解" font-family="Microsoft YaHei, PingFang SC, sans-serif">
    ${draw(item.topic,p,g,values)}
  </svg>`;
}
