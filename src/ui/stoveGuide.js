import { stoveSizeKeys, STOVE_KINDS } from '../appliances.js';
import { readingField, readMeasurement } from '../measurements.js';
import { roomLayout } from '../layout.js';
import { derive } from '../geom.js';
import { cm } from '../stove.js';
import { $ } from './dom.js';

// 局部量法图只指明两个端点，零间距也能看出要量的是哪一侧。
function diagram(p, key, title, flush = false) {
  const { kangWallName, stoveWallName } = roomLayout(p);
  const high = key === 'stoveHeight', back = key === 'stoveBack', side = key === 'stoveOffset';
  const flip = side && p.stoveSide === 'right';
  const count = STOVE_KINDS[p.stoveKind].count;
  const x = side ? (flush ? 49 : 128) : 93, y = back ? (flush ? 23 : 74) : 42;
  const points = {
    stoveL:[x,y-18,x+146,y-18], stoveW:[x+166,y,x+166,y+68],
    stoveHeight:[259,42,259,110], stoveOffset:[49,77,x,77], stoveBack:[166,22,166,y],
  }[key];
  const [a,b,c,d] = points;
  const stroke = '#186684';
  const pot = cx => `<circle cx="${cx}" cy="34" r="22" fill="#746154" stroke="#fffaf2" stroke-width="3"/>
    <path d="M${cx-11} 23q10-8 21 0" fill="none" stroke="#b9a99e" stroke-width="3" stroke-linecap="round"/>`;
  const face = high ? `<path d="M0 19h146M0 37h146M0 55h146" stroke="#fce5d3" stroke-width="2"/>
    <rect width="150" height="9" x="-2" fill="#987562"/><rect x="49" y="23" width="48" height="29" rx="4" fill="#634b3f"/>` :
    count === 0 ? '<rect x="15" y="12" width="116" height="44" rx="4" fill="#6c6056"/>' :
      count === 2 ? pot(39)+pot(107) : pot(73);
  const zeroText = p.stovePos === 'out' ? '与延长线对齐 · 0 厘米' : '贴墙 · 0 厘米';
  return `<svg viewBox="0 0 332 152" role="img" aria-label="${title}，${flush ? zeroText : '量 A 到 B 之间的距离'}" text-anchor="middle" font-size="14">
    <g transform="${flip ? 'translate(332 0) scale(-1 1)' : ''}">
      ${high ? '<path d="M45 111H291" stroke="#9e8e7c" stroke-width="3"/>' : ''}
      ${back ? `<path d="M38 21H294" stroke="#b6a38e" stroke-width="4" ${p.stovePos === 'out' ? 'stroke-dasharray="7 4"' : ''}/>` : ''}
      ${side ? '<path d="M47 12V135" stroke="#b6a38e" stroke-width="5"/>' : ''}
      <g transform="translate(${x} ${y})"><rect width="146" height="68" rx="3" fill="${high ? '#d48a61' : '#ecc7a6'}" stroke="#b58968"/>${face}</g>
      <path stroke="${stroke}" stroke-width="3" d="M${a} ${b}L${c} ${d}"/>
      ${key==='stoveL' ? '<path stroke="#42859c" stroke-dasharray="3 2" d="M93 27V42M239 27V42"/>' :
        key==='stoveW'||high ? '<path stroke="#42859c" stroke-dasharray="3 2" d="M239 42H259M239 110H259"/>' : ''}
    </g>
    ${flush ? `<g transform="translate(${flip ? 332-a : a} ${b})">
      <rect x="-21" y="-12" width="42" height="24" rx="12" stroke="white" stroke-width="2" fill="${stroke}"/>
      <text fill="white" font-weight="700" y="5">A=B</text></g>`
      : [[a,b],[c,d]].map(([cx,cy],i)=>`<g transform="translate(${flip ? 332-cx : cx} ${cy})">
      <circle r="11.5" fill="${i ? stroke : '#b63c14'}" stroke="white" stroke-width="2"/>
      <text fill="white" font-weight="700" y="5">${i ? 'B' : 'A'}</text></g>`).join('')}
    <g fill="#655041" font-weight="600">
      ${side ? `<text x="${flip?309:23}" y="${flush?52:82}">${stoveWallName}</text>` : ''}
      ${flush ? `<text x="166" y="135" fill="${stroke}">${zeroText}</text>` :
        back ? `<text x="97" y="45">${kangWallName}${p.stovePos==='out'?'延长线':''}</text><text x="212" y="62">${count?'灶背':'炉背'}</text>`
        : high ? `<text x="167" y="29">${count?'台面':'炉顶'}</text><text x="167" y="136">地面</text>`
        : `<text x="${x+73}" y="135">${p.stoveKind==='heater'?'炉身':'灶台'}前沿</text>`}
    </g>
  </svg>`;
}

export function stoveMeasureHint(p, key) {
  const f = roomLayout(p);
  if (!p.existingStove) return {
    stoveL: `在地上沿${f.kangWallName}方向标出两端，填计划占用的长度。`,
    stoveW: '从背面的标线量到前沿，填计划占用的前后距离。',
    stoveHeight: '查看取暖炉的外形尺寸，填炉身高度，不含烟管。',
  }[key];
  const body = p.stoveKind === 'heater' ? '炉身' : '灶台';
  return {
    stoveL: `顺着${f.kangWallName}，量${body}两端之间的总长。`,
    stoveW: `从${body}背面量到前沿，别把墙边的空隙算进去。`,
    stoveHeight: `从地面量到${body}顶面，${p.stoveKind === 'heater' ? '不含排烟管' : '不含锅和锅盖'}。`,
    stoveOffset: `量${f.stoveWallName}到${body}外侧的空隙。贴墙填 0。`,
    stoveBack: `从${f.kangWallName}${p.stovePos==='out'?'的延长线':''}垂直量到${body}背面。${p.stovePos==='out'?'对齐':'贴墙'}填 0。`,
  }[key];
}

function previewText(p) {
  const g = derive(p);
  const { remaining } = g.wallSpan;
  if (remaining < -1e-9) return [`${g.layout.kangWallName}还差 ${cm(-remaining)} 厘米，返回灶台看调整建议。`,true];
  if (p.existingStove && g.chimLeft && p.stoveBack < g.chimOuter - 1e-9) {
    return ['灶台与图中烟囱重叠。读数无误请保留，交给师傅复核。',true];
  }
  if (!g.pot.fits) return ['选的锅放不下。返回灶台核对锅口直径。',true];
  if (g.inlet.blocked || g.stoveWarnings.length || g.layoutWarnings.length) return ['当前试排有冲突，返回灶台查看详情。',true];
  const space = g.stoveOut ? '灶在墙外，不占室内墙长' : remaining > 1e-9 ? `${g.layout.kangWallName}还剩 ${cm(remaining)} 厘米` : `${g.layout.kangWallName}正好用满`;
  return [`试排炕长 ${cm(g.kangL)} 厘米，${space}。`,false];
}

// 分项输入只写到试排草稿，用户仍可在外层取消整个试排。
export function bindStoveGuide(onFinish) {
  const dialog = $('#stoveReadDlg'), input = $('#stoveReadValue');
  const next = $('#stoveReadNext'), prev = $('#stoveReadPrev'), same = $('#stoveReadSame');
  const info = $('#stoveReadInfo');
  let fields, index, values, existing, draft;
  const current = () => fields[index];
  function changes() {
    const patch = {};
    for (const field of fields) {
      const raw = field === current() ? input.value : values[field.key];
      if (raw !== '') patch[field.key] = readMeasurement(field,String(raw));
    }
    return patch;
  }
  function validate() {
    const { label, min, max, value } = current();
    const skip = !input.value && !input.validity.badInput;
    let error = '';
    if (!skip) {
      try { readMeasurement(current(),input.value); }
      catch { error = `${label}请填 ${min}～${max} 的整数，单位是厘米。`; }
    }
    input.setAttribute('aria-invalid',!!error);
    const field = current();
    $('#stoveReadPicture').innerHTML = field.flushPicture && !error && input.valueAsNumber === 0 ?
      field.flushPicture : field.picture;
    const [message,warn] = error || skip ? [error || `没量到可以跳过，暂按 ${value} 厘米试排。`,!!error] :
      previewText({...draft,...changes()});
    info.textContent = message;
    info.classList.toggle('invalid',warn);
    next.disabled = !!error;
    next.textContent = index+1 === fields.length ? (skip ? '跳过，返回灶台' : '填好，返回灶台') :
      skip ? '跳过，下一项' : '下一项 · ' + fields[index+1].label;
    return !error;
  }
  function show(i) {
    index = i;
    const { label, min, max, key, value, hint } = current();
    $('#stoveReadTitle').textContent = label;
    $('#stoveReadIndex').textContent = `${i+1} / ${fields.length}`;
    $('#stoveReadHint').textContent = hint;
    input.min = min;
    input.max = max;
    input.value = values[key];
    input.placeholder = existing ? '填实测值' : '填计划尺寸';
    input.enterKeyHint = index === fields.length - 1 ? 'done' : 'next';
    same.textContent = min === 0 ? '间距为 0' : existing ? `实测也是 ${value}` : `恢复 ${value} 厘米`;
    prev.disabled = index === 0;
    validate();
    if (!dialog.open) dialog.showModal();
    input.focus({ preventScroll:true });
    input.select();
    $('.stove-read-body').scrollTop = 0;
  }
  input.oninput = validate;
  same.onclick = () => {
    input.value = current().min === 0 ? 0 : current().value;
    validate();
    input.focus();
    input.select();
  };
  $('#stoveReadCancel').onclick = () => dialog.close();
  prev.onclick = () => {
    if (validate()) values[current().key] = input.value;
    show(index-1);
  };
  $('form',dialog).onsubmit = e => {
    e.preventDefault();
    if (!validate()) return;
    values[current().key] = input.value;
    if (index < fields.length-1) return show(index+1);
    const patch = changes();
    dialog.close();
    onFinish(patch);
  };
  return (p, rows, entered, key) => {
    draft = p;
    existing = p.existingStove;
    values = {};
    fields = stoveSizeKeys(p).map(key => {
      const label = rows[key].label.textContent;
      const field = readingField(key,{p},label);
      values[key] = existing && !entered[key] ? '' : field.value;
      return { ...field, picture:diagram(p,key,label), flushPicture:field.min===0 && diagram(p,key,label,true),
        hint:stoveMeasureHint(p,key) };
    });
    const start = fields.findIndex(field => key ? field.key === key : values[field.key] === '');
    show(Math.max(0,start));
  };
}
