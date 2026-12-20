import { FLUE_TYPES, KANG_TYPES, FUELS, FUEL_PRICES, STOVE_POS, CLIMATES } from '../geom.js';
import { matchFuel, FEED_KG_RANGE, r1 } from '../calc.js';
import { SCHEMA, MAX_PRICE, applyClimateDefaults } from '../params.js';
import { $, syncRange, clearLinkParam, toast } from './dom.js';
import { otherSetup, stoveSetup, stovePreset, stoveReadings, stoveSizeKeys } from '../appliances.js';

const NOTES = {
  type: p => KANG_TYPES[p.type].desc,
  flueType: p => FLUE_TYPES[p.flueType].desc,
  fuel: p => FUELS[p.fuel].note,
  stovePos: p => STOVE_POS[p.stovePos].desc,
  climate: p => `${CLIMATES[p.climate].name}：${CLIMATES[p.climate].cold}`,
};

export function initForm(state, updates) {
  const fields = new Map();
  const dependencies = [];
  let feedback;
  const getP = key => key === 'prices.fuelPrice'
    ? state.p.prices.fuelPrice ?? FUEL_PRICES[state.p.fuel]
    : key.startsWith('prices.') ? state.p.prices[key.slice(7)] : state.p[key];

  function syncForm(keys = fields.keys()) {
    for (const key of keys) fields.get(key)(getP(key));
    for (const { row, key, invert } of dependencies) row.hidden = !!getP(key) === invert;
    root.querySelector('[data-key=potSize]').hidden = state.p.stoveKind === 'heater';
    root.querySelector('[data-key=stoveHeight]').hidden = !state.p.existingStove && state.p.stoveKind !== 'heater';
    root.querySelector('[data-key=stoveOffset]').hidden = !state.p.existingStove || state.p.stovePos === 'out';
    for (const key of ['furnitureSide', 'personSpot', 'showWalk']) {
      root.querySelector(`[data-key=${key}]`).hidden = state.p.roomScene === 'off';
    }
    if (feedback.textContent) feedback.textContent = '';
  }

  function change(key, value, dragging = false) {
    if (key === 'existingStove' && value !== state.p.existingStove) {
      [state.siteRecords, state.otherSiteRecords] = [state.otherSiteRecords, state.siteRecords];
    }
    if (key.startsWith('prices.')) state.p.prices[key.slice(7)] = value;
    else state.p[key] = value;
    clearLinkParam('p');
    if (feedback.textContent) feedback.textContent = '';
    if (key === 'climate') {
      const c = CLIMATES[state.p.climate];
      applyClimateDefaults(state.p);
      syncForm([key, 'outdoorT', 'outSwing', 'indoorT']);
      toast(`已切换到${c.name}：采暖期约 ${c.heatDays} 天，室外设计温度 ${c.outdoorT}℃`);
    } else if (key === 'type') {
      const cur = state.p.insT;
      if (state.p.type === 'jiakong' && cur > 0.12) state.p.insT = 0.05;
      if (state.p.type === 'luodi' && cur < 0.12) state.p.insT = 0.20;
      syncForm([key, 'insT']);
    } else if (key === 'fuel') {
      const def = { wood: [10, 3], coal: [7, 3.5], charcoal: [4.5, 3.5] }[state.p.fuel];
      state.p.feedKg = def[0]; state.p.burnH = def[1];
      state.p.prices.fuelPrice = FUEL_PRICES[state.p.fuel];
      syncForm([key, 'feedKg', 'burnH', 'prices.fuelPrice']);
    } else if (!dragging) syncForm([key]);
    updates.change(key, dragging);
  }

  function match() {
    updates.flush();
    const { matched, feedKg, avgT } = matchFuel(state.p, state.g, state.r);
    if (!matched) {
      const atMax = feedKg === FEED_KG_RANGE.max;
      const gap = Math.abs(state.p.surfT - avgT);
      const difference = gap < 0.1 ? '不足 0.1℃' : `约 ${r1(gap)}℃`;
      feedback.textContent = `按${atMax ? '上限' : '下限'} ${feedKg} kg/次试算，预测炕面均温 ${r1(avgT)}℃（目标 ${state.p.surfT}℃，相差${difference}）。已保留原投料量 ${state.p.feedKg} kg/次。`;
      return;
    }
    state.p.feedKg = feedKg;
    clearLinkParam('p');
    syncForm(['feedKg']);
    updates.refresh(false);
    feedback.textContent = `已配为 ${feedKg} kg/次，预测炕面均温 ${r1(avgT)}℃。`;
  }

  function bindField(row, it) {
    const key = it.k;
    if (it.dep) {
      row.dataset.dep = it.dep;
      dependencies.push({ row, key: it.dep.replace(/^!/, ''), invert: it.dep.startsWith('!') });
    }
    if (it.type === 'select') {
      row.innerHTML = `<div class="fl"><b>${it.label}</b></div>
        <select aria-label="${it.label}">${it.options.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
        <div class="fnote" data-note></div>`;
      const sel = row.querySelector('select');
      const note = row.querySelector('[data-note]');
      sel.addEventListener('change', () => {
        if (key !== 'stoveKind') return change(key, sel.value);
        for (const [k, v] of Object.entries(stovePreset(state.p, sel.value))) change(k, v);
      });
      fields.set(key, value => {
        sel.value = value;
        if (NOTES[key]) note.textContent = NOTES[key](state.p);
        else if (it.note) note.textContent = it.note;
      });
    } else if (it.type === 'check') {
      row.innerHTML = `<label class="fchk"><input type="checkbox"> ${it.label}</label>`;
      const c = row.querySelector('input');
      c.addEventListener('change', () => {
        if (key === 'autoKang' && !c.checked) {
          updates.flush();
          change('kangL', +state.g.kangL.toFixed(2));
        }
        if (key !== 'existingStove') return change(key, c.checked);
        updates.flush();
        const setup = otherSetup(state.p, state.g, state.otherStove);
        state.otherStove = stoveSetup(state.p);
        for (const [k, v] of Object.entries(setup)) if (state.p[k] !== v) change(k, v);
      });
      fields.set(key, value => { c.checked = value; });
    } else if (key.startsWith('prices.')) {
      row.innerHTML = `<label class="quote-field"><span>${it.label}（${it.unit}）</span>
        <input type="number" min="0" max="${MAX_PRICE}" step="0.01" required></label>`;
      const input = row.querySelector('input');
      fields.set(key, value => { input.value = value; });
      input.addEventListener('change', () => {
        if (input.validity.valid) change(key, input.valueAsNumber);
        else {
          input.value = getP(key);
          toast('单价需为非负数，最多保留两位小数。已恢复原价。');
        }
      });
    } else if (it.type === 'button') {
      row.innerHTML = `<button class="ghost" style="width:100%">${it.text}</button>
        <div class="fnote" data-note role="status"></div>`;
      feedback = row.querySelector('[role=status]');
      row.querySelector('button').addEventListener('click', match);
    } else {
      const sc = it.scale || 1;
      row.innerHTML = `<div class="fl"><b>${it.label}</b><span class="u">${it.unit || ''}</span></div>
        <div class="fctl"><input type="range" aria-label="${it.label}滑杆" min="${it.min}" max="${it.max}" step="${it.step}">
        <input type="number" aria-label="${it.label}（${it.unit}）" min="${it.min}" max="${it.max}" step="${it.step}"></div>
        ${it.note ? `<div class="fnote">${it.note}</div>` : ''}`;
      const rg = row.querySelector('input[type=range]'), nb = row.querySelector('input[type=number]');
      fields.set(key, value => {
        syncRange(rg, value / sc);
        nb.value = rg.value;
      });
      const apply = (raw, dragging) => {
        if (raw === '' || !Number.isFinite(Number(raw))) { nb.value = rg.value; return; }
        syncRange(rg, raw);
        const v = rg.valueAsNumber;
        nb.value = rg.value;
        if (Math.abs(v - Number(raw)) > 1e-8) {
          toast(`${it.label}范围 ${it.min}–${it.max} ${it.unit}，步长 ${it.step}，已调整为 ${v} ${it.unit}`);
        }
        if (state.p.existingStove && stoveSizeKeys(state.p).includes(key) && Math.abs(v - Number(raw)) <= 1e-8) {
          state.stoveReadings = stoveReadings({...state.p,[key]:v*sc},state.stoveReadings,[key]);
          if (getP(key) === v * sc) return updates.refresh(false);
        }
        if (getP(key) === v * sc) return;
        change(key, v * sc, dragging);
      };
      rg.addEventListener('input', () => apply(rg.value, true));
      rg.addEventListener('change', updates.finish);
      nb.addEventListener('change', () => apply(nb.value, false));
    }
  }

  const root = $('#formRoot');
  root.innerHTML = '';
  for (const [index, gdef] of SCHEMA.entries()) {
    $('#paramJump').add(new Option(gdef.group, index));
    const d = document.createElement('details');
    d.className = 'fgroup';
    if (gdef.open) d.open = true;
    d.innerHTML = `<summary>${gdef.group}</summary><div class="fbody"></div>`;
    const body = d.querySelector('.fbody');
    for (const it of gdef.items) {
      const row = document.createElement('div');
      row.className = 'frow';
      row.dataset.key = it.k;
      bindField(row, it);
      body.appendChild(row);
    }
    root.appendChild(d);
  }
  syncForm();

  $('#paramsToggle').addEventListener('click', e => {
    const open = $('#paramsPane').classList.toggle('params-open');
    e.currentTarget.textContent = open ? '收起参数' : '展开参数';
    e.currentTarget.setAttribute('aria-expanded', open);
    // 从靠后的参数组收起时，页面高度锐减，浏览器会把视口留在结果页末尾。
    if (!open) $('#paramsPane').scrollIntoView({ block: 'nearest' });
  });
  function revealGroup(group) {
    if (matchMedia('(max-width: 1040px)').matches && !$('#paramsPane').classList.contains('params-open')) $('#paramsToggle').click();
    group.open = true;
    group.scrollIntoView({ block: 'start' });
    $('summary', group).focus({ preventScroll: true });
  }
  $('#btnLayout').addEventListener('click', () => revealGroup($('[data-key=kangWall]').closest('details')));
  $('#paramJump').addEventListener('change', e => {
    if (!e.target.value) return;
    revealGroup($('#formRoot').children[e.target.value]);
    e.target.value = '';
  });

  function applyDimension(key, value) {
    if (key === 'kangL') state.p.autoKang = false;
    state.p[key] = value;
    if (state.p.existingStove && stoveSizeKeys(state.p).includes(key)) {
      state.stoveReadings = stoveReadings(state.p,state.stoveReadings,[key]);
    }
    clearLinkParam('p');
    syncForm([key, 'autoKang']);
    updates.refresh();
    if (state.g.layoutWarnings.length) toast(state.g.layoutWarnings[0]);
  }

  function revealField(key) {
    const row = $(`[data-key="${key}"]`, root);
    revealGroup(row.closest('details'));
    row.scrollIntoView({ block: 'center' });
    $('input[type=number],select', row)?.focus({ preventScroll: true });
  }
  return { syncForm, applyDimension, change, revealField };
}
