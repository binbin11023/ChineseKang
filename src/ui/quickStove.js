import { derive } from '../geom.js';
import { buildBOM, summarizeBudget } from '../budget.js';
import { FIELDS, normalizeNumber } from '../params.js';
import { WALL_NAMES, roomLayout } from '../layout.js';
import { cm, kangLengthNote, stoveExamples, stoveFit, stoveAlternatives } from '../stove.js';
import { $, $$, toast } from './dom.js';
import { icon } from './quickGraphics.js';
import { simplePlan, plainIssue } from './quickPlan.js';
import { quoteMoney, totalLabel } from './quotes.js';
import { stovePicture } from './stovePicture.js';
import { STOVE_KINDS, otherSetup, setupKeys, stoveSetup, stovePreset, stoveSizeKeys, stoveReadings } from '../appliances.js';
import { bindStoveGuide, stoveMeasureHint } from './stoveGuide.js';

const dimensions = { stoveL: '灶长', stoveW: '进深', stoveHeight: '灶高', stoveOffset: '侧面距墙', stoveBack: '灶背距墙' };

function kindPicture(key) {
  const heater = key === 'heater';
  const ring = (x, r) => `<ellipse cx="${x}" cy="10" rx="${r}" ry="${r*.64}" fill="#493d37" stroke="#fdf0da" stroke-width=".8"/>`;
  return `<svg viewBox="0 0 54 32" aria-hidden="true">
    <path d="M5 10v15l30 5V15z" fill="${heater ? '#5f5752' : '#c67850'}"/>
    <path d="M35 15v15l14-8V7z" fill="${heater ? '#474440' : '#90452f'}"/>
    <path d="M5 10l14-8 30 5-14 8z" fill="${heater ? '#91867d' : '#eac19b'}" stroke="#b98057" stroke-width=".6"/>
    <path d="M13 16l15 2v7l-15-2z" fill="#523d34"/><path d="M16 19l7 1" stroke="#ffc479" stroke-width="1.8"/>
    <g transform="translate(0 -1.5)">${heater ? '' : key === 'double' ? ring(20,5.6) + ring(33,5.6) : ring(27, key === 'large' ? 9.5 : 7)}</g>
  </svg>`;
}

function showSpan(p, g) {
  const { length, offset, stove, kang, chimney, remaining } = g.wallSpan;
  const over = remaining < -1e-9;
  $('#spanTitle').textContent = `${g.layout.kangWallName}长 ${cm(length)} 厘米`;
  $('#spanFree').textContent = over ? `超出 ${cm(-remaining)} 厘米` :
    remaining > 1e-9 ? `还剩 ${cm(remaining)} 厘米` : '墙长用满';
  $('#spanFree').classList.toggle('over', over);
  const parts = [
    [offset, '墙边', 'gap'], [stove, '灶', 'stove'], [kang, '炕', 'kang'], [chimney, '烟囱', 'chimney'],
  ].filter(([amount]) => amount > 0);
  const reverse = ['right', 'front'].includes(g.layout.walls.left);
  if (reverse) parts.reverse();
  // 按实际房间方向绘制。超长部分用红线标出，剩余空间分到各端。
  const span = Math.max(length, length - remaining);
  const start = g.stoveOut ? g.kangX0 : Math.max(0, g.stoveX0 - offset);
  const gap = Math.max(0, remaining - start);
  const first = reverse ? gap : start;
  $('#spanTrack').innerHTML = `<i style="width:${first / span * 100}%"></i>` +
    parts.map(([amount, , key]) => `<i class="${key}" style="width:${amount / span * 100}%"></i>`).join('') +
    (over ? `<i class="excess" style="${reverse ? 'left' : 'right'}:0;width:${-remaining / span * 100}%"></i>` : '');
  if (p.autoKang) $('#spanParts').textContent = kangLengthNote(p, g);
  else $('#spanParts').innerHTML = parts.map(([amount, label, key]) =>
    `<span><i class="${key}"></i>${label} ${cm(amount)}</span>`).join('') +
    (g.stoveOut ? '<span>灶台在墙外</span>' : '');
}

function describeMatch(p, g, original) {
  const other = g.warnings.find(w => !w.startsWith('室外灶模型中'));
  if (other) return plainIssue(other);
  const moved = ['door', 'window'].filter(key => {
    const a = original.layout[key], b = g.layout[key];
    return b && (!a || a.wall !== b.wall || Math.abs(a.roomStart - b.roomStart) > 1e-9);
  }).map(key => key === 'door' ? '房门' : '窗户');
  if (moved.length) return `${moved.join('和')}的位置已自动调整，请对照家里的门窗核实。`;
  if (g.stoveOut) return `灶在${g.layout.stoveWallName}外，不占室内墙长。请现场核对墙外空间和穿墙连接。`;
  if (g.living) return g.living.notes[0] || `算上已摆的家具，灶口前方还有 ${cm(g.living.feed)} 厘米。请现场核对添柴空间。`;
  const clearance = p.stoveFacing === 'side' ? g.stoveX0 : g.layout.roomW - g.stoveZ1;
  return `灶口到${g.layout.facingName}有 ${cm(clearance)} 厘米。请现场核对添柴空间和排烟。`;
}

// 在弹窗中试排。每次预览仅重算几何和材料，点击应用后才一次性提交并刷新三维模型。
export function initStove(state, updates, change) {
  const dialog = $('#stoveDlg');
  const sizeInputs = {};
  const invalid = new Map();
  let draft, geometry, mode, other, kinds, undo, entered;
  const guide = bindStoveGuide(patch => {
    fillSizes(patch);
    $('#stoveSizes').scrollIntoView({block:'nearest'});
  });
  const measure = key => guide(draft, sizeInputs, stoveReadings(draft,entered), key);
  $('#stoveGuide').onclick = () => measure();
  function fillSizes(patch,note) {
    if (draft.existingStove) entered = stoveReadings({ ...draft, ...patch },entered,Object.keys(patch));
    update(patch,note);
  }
  let editing = null;
  const location = $('#stoveLocation'), placement = $('#stovePlacement');
  const locationAction = document.createElement('b');
  const wall = $('#stoveWall'), place = $('#stovePlace'), end = $('#stoveEnd');
  for (const [value, label] of Object.entries(WALL_NAMES)) wall.add(new Option(label, value));
  function togglePlacement(show) {
    placement.hidden = !show;
    locationAction.textContent = show ? '收起位置' : '修改位置';
    location.setAttribute('aria-expanded', show);
    if (show) {
      mode = 'plan';
      draw();
      $('.stove-body').scrollTop = 0;
    }
  }
  location.onclick = () => togglePlacement(placement.hidden);
  wall.onchange = () => update({ kangWall: wall.value });
  place.onchange = () => update({ stovePos: place.value });
  end.onchange = () => update({ stoveSide: end.value });
  function syncPlacement(p, g) {
    location.replaceChildren(`${g.stoveOut ? '室外' : '室内'} · ${g.layout.stoveWallName}${g.stoveOut ? '外' : '一侧'} · 炕靠${g.layout.kangWallName}`, locationAction);
    wall.value = p.kangWall;
    place.value = p.stovePos;
    const ends = ['left', 'right'].map(key => [key, roomLayout({ ...p, stoveSide: key }).walls.left]);
    if (['right', 'front'].includes(ends[0][1])) ends.reverse();
    end.replaceChildren(...ends.map(([key, name]) => new Option(WALL_NAMES[name] + (g.stoveOut ? '外' : '侧'), key)));
    end.value = p.stoveSide;
  }
  function draw() {
    const g = geometry, p = draft;
    for (const button of $$('[data-stove-view]')) button.setAttribute('aria-pressed', button.dataset.stoveView === mode);
    $('#stovePicture').dataset.view = mode;
    $('#stovePicture').innerHTML = mode === 'detail' ? stovePicture(p, g) : simplePlan(p, g, { measureStove: true });
    $('#stoveCaption').textContent = editing ? stoveMeasureHint(p,editing) : mode === 'detail'
      ? p.existingStove || p.stoveKind === 'heater' ? `高度从地面量到台面。当前炕高 ${cm(g.kangH)} 厘米。`
        : `模型中灶高 ${cm(g.stoveH)} 厘米，比炕面低 ${cm(g.kangH - g.stoveH)} 厘米。`
      : g.inlet.blocked ? '红叉表示进火口受阻，请核对灶台位置。' : p.existingStove ?
        `沿${g.layout.kangWallName}量灶长，垂直这面墙量进深。橙线是添柴口。` : '橙线是添柴口，箭头指向炕下进火口。';
  }
  function update(patch = {}, note = '', keepUndo = false) {
    if (!keepUndo) undo = null;
    $('#stoveUndo').hidden = !undo;
    Object.assign(draft, patch);
    const p = draft, g = geometry = derive(p);
    const { conflicts } = stoveFit(p, g);
    const cost = summarizeBudget(buildBOM(p, g));
    dialog.classList.toggle('measured', p.existingStove);
    dialog.classList.toggle('heater', p.stoveKind === 'heater');
    $('#stoveTitle').textContent = p.existingStove ? '已有灶配炕' : '新建灶台';
    for (const b of $$('#stoveOrigin button')) b.setAttribute('aria-pressed', (b.value === 'existing') === p.existingStove);
    for (const b of $$('[data-stove-kind]')) b.setAttribute('aria-pressed', p.stoveKind === b.dataset.stoveKind);
    $('#stoveExamples').hidden = p.existingStove || p.stoveKind !== 'single';
    $('.stove-pot').hidden = !g.pots.length;
    $('.stove-pot span').textContent = g.pots.length === 2 ? '每口锅直径' : '锅口直径';
    const filled = stoveReadings(p,entered);
    const count = Object.keys(filled).length, total = stoveSizeKeys(p).length;
    $('#stoveGuide span').textContent = !p.existingStove ? '按图改尺寸' : count && count < total ? '继续量灶' : '按图逐个量';
    $('#kindTip').textContent = p.existingStove ? `已填 ${count}/${total} 项 · ${count < total ? '待量的先用预填值' : '请对照家里的灶复查'}` :
      ({ single: '选大小，或直接填长和进深。', double: '两口锅一样大，填一口的直径。', large: '放一口大锅，量锅口最宽处。', heater: '只取暖，不配锅。整机另询价。' })[p.stoveKind];
    $('#stoveSizes').classList.toggle('out', g.stoveOut);
    sizeInputs.stoveOffset.row.hidden = !p.existingStove || g.stoveOut;
    sizeInputs.stoveBack.row.hidden = !p.existingStove;
    sizeInputs.stoveHeight.row.hidden = !p.existingStove && p.stoveKind !== 'heater';
    const heater = p.stoveKind === 'heater';
    sizeInputs.stoveL.label.textContent = heater ? '炉身长' : '灶长';
    sizeInputs.stoveW.label.textContent = '进深';
    sizeInputs.stoveHeight.label.textContent = heater ? '炉身高' : '灶高';
    sizeInputs.stoveOffset.label.textContent = `${heater ? '炉' : '灶'}侧到${g.layout.stoveWallName}`;
    sizeInputs.stoveBack.label.textContent = `${heater ? '炉' : '灶'}背到${g.layout.kangWallName}${g.stoveOut ? '延长线' : ''}`;
    syncPlacement(p, g);
    for (const b of $$('[data-stove-example]')) {
      const s = stoveExamples[b.dataset.stoveExample];
      b.setAttribute('aria-pressed', s.stoveL === p.stoveL && s.stoveW === p.stoveW);
    }
    for (const [key, { input, minus, plus, row }] of Object.entries(sizeInputs)) {
      if (sizeInputs[key].row.hidden || Object.hasOwn(patch, key)) invalid.delete(key);
      $('small', row).textContent = p.existingStove ? filled[key] ? '已填' : '待量' : '厘米';
      row.classList.toggle('entered',!!filled[key]);
      input.setAttribute('aria-label',sizeInputs[key].label.textContent + '（厘米）');
      if (!invalid.has(key) && (input !== document.activeElement || input.valueAsNumber !== cm(p[key]))) input.value = cm(p[key]);
      input.setAttribute('aria-invalid', invalid.has(key));
      minus.disabled = p[key] <= FIELDS.get(key).min;
      plus.disabled = p[key] >= FIELDS.get(key).max;
    }
    $('#stovePot').value = p.potSize;
    $('#stovePot').options[0].text = `${p.existingStove ? '还没量，暂估' : '自动配锅'} ${g.pot.autoCm} 厘米`;
    for (const b of $$('#stoveFacing button')) {
      const wall = g.layout.walls[b.value === 'side' ? 'left' : 'front'];
      b.textContent = `朝${WALL_NAMES[wall]}${g.stoveOut ? '方向' : ''}`;
      b.setAttribute('aria-pressed', p.stoveFacing === b.value);
    }
    $('#stoveAuto').checked = p.autoKang;
    const length = $('#stoveKangL');
    length.disabled = p.autoKang;
    if (p.autoKang || Object.hasOwn(patch, 'kangL')) invalid.delete('kangL');
    if (!invalid.has('kangL') && (length !== document.activeElement || length.valueAsNumber !== cm(g.kangL))) length.value = cm(g.kangL);
    length.setAttribute('aria-invalid', invalid.has('kangL'));
    draw();
    showSpan(p, g);
    if (invalid.size) conflicts.splice(0, conflicts.length, ...invalid.values());
    const fixes = invalid.size ? [] : stoveAlternatives(p, g);
    const feedback = $('.stove-feedback');
    feedback.hidden = !conflicts.length;
    $('#stoveNotice').hidden = !!conflicts.length;
    $('#stoveNotice').textContent = note || describeMatch(p, g, state.g);
    let message = conflicts.map(plainIssue);
    if (!invalid.size && p.existingStove) {
      if (g.chimLeft && p.stoveBack < g.chimOuter - 1e-9) {
        message = [`灶背到${g.layout.kangWallName} ${cm(p.stoveBack)} 厘米，图中灶台与烟囱重叠。若读数无误，请保留原值，让师傅复核布局。`, ...message.filter(t => !/灶膛通往|烟囱位置重叠/.test(t))];
      } else if (g.inlet.blocked) {
        message = message.map(t => t.includes('进火口被挡') ? '灶和炕下的进烟位置没对上。请核对灶高、进深和灶背到墙的距离。' : t);
      }
    }
    $('#stoveMatch').textContent = [note, ...message, fixes.length ? '点下方建议先试试。' : ''].filter(Boolean).join(' ');
    feedback.scrollTop = 0;
    $('#stoveAdjust').replaceChildren();
    if (!invalid.size && p.existingStove && g.chimLeft && p.stoveBack < g.chimOuter - 1e-9) {
      const check = document.createElement('button');
      check.textContent = '按图复量灶背距离';
      check.onclick = () => measure('stoveBack');
      $('#stoveAdjust').append(check);
    }
    for (const fix of fixes) {
      const button = document.createElement('button');
      button.textContent = fix.label;
      button.onclick = () => {
        undo = stoveSetup(draft);
        update(fix.patch, '', true);
      };
      $('#stoveAdjust').append(button);
    }
    const diff = Math.round((cost.total - state.r.cost.total) * 100) / 100;
    const delta = cost.unquoted ? ` · ${cost.unquoted} 项另计` : !p.existingStove && diff ? `<span class="delta">（${diff > 0 ? '+' : '−'}${quoteMoney(Math.abs(diff))}）</span>` : '';
    const was = cm(state.g.kangL), now = cm(g.kangL);
    const changedWidth = cm(state.g.kangW) !== cm(g.kangW);
    $('#stoveChange').innerHTML = `<b>炕长 ${was === now ? now : `${was} → ${now}`} 厘米</b>
      ${changedWidth ? `<b>炕宽 ${cm(state.g.kangW)} → ${cm(g.kangW)} 厘米</b>` : ''}
      <span>${cost.unquoted ? '已报价' : p.existingStove ? '不含已有灶' : totalLabel(cost)} ${quoteMoney(cost.total)}${delta}</span>`;
    $('#stoveApply').classList.toggle('primary', !conflicts.length);
    $('#stoveApply').disabled = !!invalid.size;
    $('#stoveApply').textContent = invalid.size ? '请检查尺寸' : conflicts.length ? '保留待调整' :
      p.existingStove && count < total ? '先试排' : '应用到方案';
  }
  $('#stoveUndo').onclick = () => update(undo);
  function switchSource(existing) {
    if (draft.existingStove === existing) return;
    const setup = otherSetup(draft, geometry, other);
    other = stoveSetup(draft);
    invalid.clear();
    mode = existing ? 'plan' : 'detail';
    update(setup);
    $('.stove-body').scrollTop = 0;
  }
  for (const b of $$('#stoveOrigin button')) b.onclick = () => switchSource(b.value === 'existing');
  $('#stoveKinds').innerHTML = Object.entries(STOVE_KINDS).map(([key, item]) =>
    `<button data-stove-kind="${key}" title="${item.hint}">${kindPicture(key)}<b>${item.name}</b></button>`).join('');
  for (const b of $$('[data-stove-kind]')) b.onclick = () => {
    const kind = b.dataset.stoveKind;
    if (kind === draft.stoveKind) return;
    if (draft.existingStove) return update({ stoveKind: kind });
    const { stoveKind, stoveL, stoveW, stoveHeight, potSize } = draft;
    kinds[stoveKind] = { stoveKind, stoveL, stoveW, stoveHeight, potSize };
    update(kinds[kind] || stovePreset(draft, kind));
  };
  $('#stoveExamples').innerHTML = stoveExamples.map((s, i) =>
    `<button data-stove-example="${i}"><b>${s.name}</b><span>${cm(s.stoveL)} × ${cm(s.stoveW)}</span></button>`).join('');
  for (const b of $$('[data-stove-example]')) b.onclick = () => {
    const { stoveL, stoveW } = stoveExamples[b.dataset.stoveExample];
    update({ stoveL, stoveW });
  };
  for (const [key, label] of Object.entries(dimensions)) {
    const field = FIELDS.get(key);
    const row = document.createElement('div');
    row.dataset.stoveSize = key;
    row.innerHTML = `<label for="quick-${key}"><span>${label}</span> <small>厘米</small></label>
      <div class="step-input">
        <button aria-label="减小${label}">${icon('minus')}</button>
        <input type="number" inputmode="decimal" aria-describedby="stoveCaption" id="quick-${key}">
        <button aria-label="增大${label}">${icon('plus')}</button>
      </div>`;
    $('#stoveSizes').append(row);
    const [minus, plus] = $$('button', row), input = $('input', row);
    sizeInputs[key] = { row, label: $('label span', row), input, minus, plus };
    const step = () => draft.existingStove ? field.step : .05;
    minus.onclick = () => fillSizes({ [key]: normalizeNumber(field, draft[key] - step()) });
    plus.onclick = () => fillSizes({ [key]: normalizeNumber(field, draft[key] + step()) });
    input.onfocus = () => {
      editing = key;
      mode = ['stoveBack', 'stoveOffset'].includes(key) ? 'plan' : 'detail';
      draw();
      input.select();
    };
    input.onblur = () => { editing = null; draw(); };
    bindNumber(input, key, label);
  }
  function bindNumber(input, key, label) {
    const field = FIELDS.get(key);
    input.min = cm(field.min);
    input.max = cm(field.max);
    input.step = cm(field.step);
    input.oninput = () => {
      if (input.value && input.validity.valid && (input.valueAsNumber !== cm(draft[key]) || invalid.has(key) ||
          draft.existingStove && sizeInputs[key] && !stoveReadings(draft,entered)[key])) {
        fillSizes({ [key]: input.valueAsNumber / 100 });
      }
    };
    input.onchange = () => {
      const raw = input.valueAsNumber;
      // 输入过程中已实时试排。失焦时重建按钮会吞掉用户紧接着的第一次点击。
      if (raw === cm(draft[key])) return;
      // 长、深、高的米和厘米范围不相交。离墙距离可以是 1 厘米，只接受明确的厘米值。
      const metres = field.min > 0 && raw >= field.min && raw <= field.max && raw < cm(field.min);
      if (metres && Math.abs(raw * 100 - Math.round(raw * 100)) < 1e-8) {
        return fillSizes({ [key]: raw }, `已按米换算，${label}为 ${cm(raw)} 厘米。`);
      }
      if (!input.value || !input.validity.valid) {
        invalid.set(key, `${sizeInputs[key]?.label.textContent ?? label}支持 ${input.min}～${input.max} 厘米，请填整数。预览仍用上次有效值。`);
        return update();
      }
      fillSizes({ [key]: raw / 100 });
    };
    input.onkeydown = event => { if (event.key === 'Enter') input.blur(); };
  }
  bindNumber($('#stoveKangL'), 'kangL', '炕长');
  $('#stoveKangL').onfocus = e => e.target.select();
  for (const [key, label] of FIELDS.get('potSize').options) $('#stovePot').add(new Option(label, key));
  $('#stovePot').onchange = e => update({ potSize: e.target.value });
  for (const b of $$('#stoveFacing button')) b.onclick = () => update({ stoveFacing: b.value });
  for (const b of $$('[data-stove-view]')) b.onclick = () => { mode = b.dataset.stoveView; draw(); };
  $('#stoveAuto').onchange = e => update(e.target.checked ? { autoKang: true } :
    { autoKang: false, kangL: +geometry.kangL.toFixed(2) });
  $('#stoveCancel').onclick = $('#stoveClose').onclick = () => dialog.close();
  $('#stoveApply').onclick = () => {
    if (invalid.size) return;
    state.otherStove = other;
    state.stoveReadings = stoveReadings(draft.existingStove ? draft : other,entered);
    for (const key of setupKeys) if (draft[key] !== state.p[key]) change(key, draft[key]);
    if (updates.pending) updates.flush();
    else updates.refresh(false);
    dialog.close();
    const fit = stoveFit(state.p, state.g);
    if (!fit.conflicts.length || !$('#quickResult').hidden) {
      toast(fit.conflicts.length ? '已保留，请看调整建议' : `已应用灶台，炕长 ${cm(state.g.kangL)} 厘米`);
    }
  };
  function open(existing = state.p.existingStove) {
    updates.flush();
    invalid.clear();
    draft = { ...state.p };
    entered = state.stoveReadings;
    other = state.otherStove;
    kinds = {};
    togglePlacement(false);
    mode = draft.existingStove ? 'plan' : 'detail';
    update();
    if (typeof existing === 'boolean') switchSource(existing);
    dialog.showModal();
    $('.stove-body').scrollTop = 0;
  }
  $('#editStove').onclick = () => open(false);
  $('#useExisting').onclick = () => open(true);
  return open;
}
