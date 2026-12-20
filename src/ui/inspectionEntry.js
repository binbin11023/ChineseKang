import { AIR_PARTS, PORT_FIELDS, SITE_STATES, SITE_NOTE_MAX, siteInfo, siteProgress, siteRecord } from '../siteRecords.js';
import { stoveReadings, stoveSizeKeys } from '../appliances.js';
import { measurementFields, measurementTrial, readMeasurement, readingField, trialSize } from '../measurements.js';
import { cm } from '../stove.js';
import { $, $$ } from './dom.js';
import { inspectionPicture } from './inspectionPicture.js';
import { roomPicture } from './quickGraphics.js';
import { summaryData } from './quickResult.js';

// 根据当前部位显示可直接填写的参数。草稿只做试算，确认后才交给主表单统一应用。
function fieldsHTML(fields) {
  return fields.map(({key,label,options,value,unit,min,max,step}) => {
    const control = options ? `<select name="${key}">${options.map(([k,name]) =>
      `<option value="${k}" ${value === k ? 'selected' : ''}>${name}</option>`).join('')}</select>` :
      `<span class="reading-value"><input type="number" name="${key}" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${value}" required><small>${unit}</small></span>`;
    return `<label>${label}${control}</label>`;
  }).join('');
}

function readFields(form, state, fields) {
  const patch = {};
  let error;
  for (const field of fields) {
    const input = form.elements[field.key];
    try {
      const value = readMeasurement(field, input.value);
      input.removeAttribute('aria-invalid');
      const current = field.key === 'kangL' ? state.g.kangL : state.p[field.key];
      if (typeof value === 'number' ? Math.abs(current - value) > 1e-8 : current !== value) patch[field.key] = value;
    } catch (e) {
      input.setAttribute('aria-invalid','true');
      error ||= e;
    }
  }
  if (error) throw error;
  if ('kangL' in patch && state.p.autoKang) patch.autoKang = false;
  return patch;
}

function statusChoice(key,label,status) {
  return `<fieldset class="site-choice"><legend>${label}</legend><div>${Object.entries(SITE_STATES).map(([value,text]) =>
    `<label><input type="radio" name="${key}" value="${value}" ${value === status ? 'checked' : ''}><span>${text}</span></label>`
  ).join('')}</div></fieldset>`;
}

function siteForm(body,state,topic) {
  const info = siteInfo(state,topic);
  const { values = {}, note = '', status = 'pending' } = info.record || {};
  const selected = value => !value || info.stale && value === 'checked' ? 'pending' : value;
  const input = (k, label, v, min) => `<label>${label}<span class="reading-value"><input name="${k}" type="number" inputmode="decimal" min="${min}" max="9999" step=".01" placeholder="未量" value="${v ?? ''}"><small>厘米</small></span></label>`;
  let content;
  if (topic === 'air') {
    body.innerHTML = Object.entries(AIR_PARTS).map(([k,label]) => statusChoice(k,label,selected(values[k]))).join('');
  } else {
    if (topic === 'roof') {
      const relation = values.rise === 0 ? 'even' : values.rise < 0 ? 'below' : 'above';
      content = `<div class="reading-grid"><label>烟囱口与屋脊<select name="relation">
        <option value="above">高于屋脊</option><option value="even">与屋脊齐平</option><option value="below">低于屋脊</option>
        </select></label>${input('rise','竖直高差',values.rise === undefined ? '' : Math.abs(values.rise),.01)}</div>
        <p>只填师傅量的高差。未量可留空，烟囱总高仍为 ${state.p.chimH} 米。</p>`;
      body.innerHTML = content;
      $('select',body).value = relation;
    } else {
      content = `<div class="reading-grid">${Object.entries(PORT_FIELDS).map(([key,label]) =>
        input(key,label,values[key],key === 'base' ? 0 : .01)).join('')}</div>
        <p>记设备出口实测值。图中进火口宽 ${cm(state.p.inW)}、高 ${cm(state.p.inH)}、下沿离地 ${cm(state.g.inBot)} 厘米，两侧需单独核对。</p>`;
      body.innerHTML = content;
    }
    body.insertAdjacentHTML('beforeend',statusChoice('result','现场结果',selected(status)));
  }
  if (info.stale) body.insertAdjacentHTML('afterbegin','<strong class="site-stale">方案有变，上次的读数供对照，请重新核对。</strong>');
  body.insertAdjacentHTML('beforeend',`<label class="site-note">现场备注 <small>选填</small><textarea name="note" rows="2" maxlength="${SITE_NOTE_MAX}" placeholder="哪里有问题、师傅怎么说、下次要做什么"></textarea></label>
    <p>没把握就选「待核对」。记录只用于跟进，不代表安全验收。</p>`);
  $('textarea',body).value = note;
}

function readSite(form,state,topic) {
  const values = {}, controls = form.elements;
  if (topic === 'air') {
    for (const k of Object.keys(AIR_PARTS)) values[k] = controls[k].value;
  } else {
    const even = controls.relation?.value === 'even';
    if (controls.rise && even !== controls.rise.disabled) {
      if (even) controls.rise.dataset.previous = controls.rise.value;
      controls.rise.value = even ? '0' : Number(controls.rise.dataset.previous) ? controls.rise.dataset.previous : '';
      controls.rise.disabled = even;
    }
    for (const input of $$('input[type="number"]',form)) {
      input.removeAttribute('aria-invalid');
      if (even) values.rise = 0;
      else if (!input.validity.valid) {
        input.setAttribute('aria-invalid','true');
        throw new Error(`${input.name === 'rise' ? '高差填正数，齐平请选「与屋脊齐平」' : '请核对出口尺寸'}，最多两位小数`);
      } else if (input.value) {
        values[input.name] = input.valueAsNumber * (controls.relation?.value === 'below' ? -1 : 1);
      }
    }
  }
  return siteRecord(state,topic,values,controls.result?.value,controls.note.value);
}

function describeTrial(item, original, trial, patch) {
  const data = summaryData(trial);
  const target = data.review.find(c => c.rawTitle === item.key);
  const found = target || data.review[0];
  const hint = found ? `${data.review.length} 项需调整 · ${found.title}` : '模型暂无待调整项';
  const recheck = siteProgress(trial).entries.filter(e => e.stale && !siteInfo(original,e.topic).stale);
  const detail = patch.autoKang === false ? '手填后改为固定炕长' : trialSize(item,trial);
  const changed = item.check && !target ? '本项已消除。' : '';
  const note = recheck.length ? `。${recheck.length} 项现场记录需复核` : '';
  return { message:`${detail} · ${changed}${hint}${note}`, warn: !!found || !!recheck.length };
}

function numberFocus(event) {
  if (event.target.type === 'number') event.target.select();
}

export function initInspectionEntry(state, commit) {
  const dialog = $('#inspectDlg'), form = $('#inspectEntry'), apply = $('#inspectApply');
  const result = $('#inspectFeedback'), picture = $('#entryPicture'), body = $('#entryBody');
  let item, fields, site, dirty, timer, title;
  const touched = new Set();
  const picker = $('#inspectPicker'), jump = $('#entryJump');
  function checkScroll() {
    if (form.hidden) return;
    const bottom = form.getBoundingClientRect().bottom;
    const last = $('textarea',form) || $$('input,select',form).at(-1);
    jump.hidden = !last || last.getBoundingClientRect().bottom <= bottom + 3;
  }
  form.onscroll = checkScroll;
  new ResizeObserver(checkScroll).observe(form);
  jump.onclick = () => { form.scrollTop += form.clientHeight * .8; };
  function preview() {
    clearTimeout(timer);
    let data;
    try {
      if (site) {
        const record = readSite(form,state,item.topic);
        const info = siteInfo(state,item.topic,record);
        if (item.topic !== 'air') picture.innerHTML = inspectionPicture(item,state,{...record.values, measuring:true});
        data = { record, warn:!!info.warning || info.status === 'issue',
          message:info.warning || `本项记录 · ${info.label}。${info.status === 'issue' ? '请写下问题，方便跟进。' : '只保存记录，不改模型尺寸。'}` };
      } else {
        const patch = readFields(form,state,fields);
        const trial = Object.keys(patch).length ? measurementTrial(state,patch) : state;
        picture.innerHTML = inspectionPicture(item,trial);
        const pot = form.elements.potSize;
        if (pot) pot.options[0].text = `${trial.p.existingStove ? '暂估' : '自动'} ${trial.g.pot.autoCm} 厘米`;
        data = { patch, ...describeTrial(item,state,trial,patch) };
        if (state.p.existingStove) {
          const entered = stoveReadings(trial.p,state.stoveReadings,[...touched]);
          for (const key of stoveSizeKeys(state.p)) {
            const tag = form.elements[key]?.closest('label')?.querySelector('.reading-tag');
            if (tag) {
              tag.textContent = entered[key] ? '已填' : '待量';
              tag.toggleAttribute('data-filled',!!entered[key]);
            }
          }
          data.entered = entered;
        }
      }
      result.textContent = data.message;
      result.dataset.tone = data.warn ? 'warn' : 'ok';
    } catch (e) {
      result.textContent = e.message;
      result.dataset.tone = 'error';
    }
    apply.disabled = !data;
    checkScroll();
    return data;
  }
  function start(entry, drawing) {
    item = entry;
    site = entry.kind === '现场确认';
    dirty = false;
    touched.clear();
    form.hidden = result.hidden = false;
    dialog.classList.add('recording');
    title = picker.selectedOptions[0].text;
    picker.selectedOptions[0].text = item.title;
    picker.disabled = true;
    picture.innerHTML = drawing;
    if (site) {
      siteForm(body,state,item.topic);
      apply.textContent = '保存现场记录';
    } else {
      fields = measurementFields(item,state);
      const tech = ['height','gap','inlet','outlet','slope','channelHeight','channelWidth','bore','exhaust','chimney','channel'].includes(item.topic);
      const hint = tech ? '请对照师傅提供的尺寸或图纸填写。' :
        item.topic === 'size' && !state.p.existingStove ? '填试摆尺寸，灶背位置随布局计算。' :
          '只改量过的数字，其余保留方案值。';
      body.innerHTML = `<p>${hint}</p><div class="reading-grid">${fieldsHTML(fields)}</div>`;
      if (state.p.existingStove) for (const key of stoveSizeKeys(state.p)) {
        form.elements[key]?.closest('.reading-value')?.insertAdjacentHTML('beforebegin','<small class="reading-tag"></small>');
      }
      apply.textContent = '应用并复查';
    }
    form.scrollTop = 0;
    preview();
    form.focus({preventScroll:true});
  }
  function stop() {
    clearTimeout(timer);
    dialog.classList.remove('recording');
    if (picker.disabled) picker.selectedOptions[0].text = title;
    picker.disabled = false;
    jump.hidden = true;
    form.hidden = result.hidden = true;
    dirty = false;
  }
  form.oninput = event => {
    dirty = true;
    touched.add(event.target.name);
    clearTimeout(timer);
    if (site || apply.disabled || document.activeElement?.tagName === 'SELECT') preview();
    else timer = setTimeout(preview,160);
  };
  form.onchange = preview;
  form.onfocusin = numberFocus;
  form.onsubmit = e => {
    e.preventDefault();
    const data = preview();
    if (!data) return;
    stop();
    commit(item,data);
  };
  $('#inspectCancel').onclick = () => { stop(); $('#inspectFill').focus({preventScroll:true}); };
  return { start, stop, get dirty() { return dirty; }, get active() { return !form.hidden; } };
}

export function bindRoomMeasurement(state,updates,change,unitScale) {
  const dialog = $('#measureDlg'), form = $('form',dialog), message = $('#roomFeedback');
  let fields,scale;
  function preview() {
    try {
      const patch = readFields(form,state,fields);
      const trial = Object.keys(patch).length ? measurementTrial(state,patch) : state;
      $('#measureExample').innerHTML = roomPicture(2,trial.p,scale);
      const data = summaryData(trial);
      message.textContent = data.needsReview ? `按当前炕和灶试排 · ${data.review[0]?.title || data.issues[0]}` :
        `按当前布局，炕长 ${cm(trial.g.kangL)} 厘米。`;
      message.dataset.tone = data.needsReview ? 'warn' : 'ok';
      $('#roomApply').disabled = false;
      return patch;
    } catch (e) {
      message.textContent = e.message;
      message.dataset.tone = 'error';
      $('#roomApply').disabled = true;
    }
  }
  const unit = $('#roomUnit');
  function renderRoom(p) {
    fields = ['roomL','roomW','roomH'].map(k => readingField(k,{p},null,scale));
    $('#roomReadings').innerHTML = fieldsHTML(fields);
    preview();
  }
  unit.onchange = () => {
    const patch = preview();
    if (!patch) { unit.value = String(scale); return; }
    scale = Number(unit.value);
    renderRoom({ ...state.p, ...patch });
  };
  $('#measureHelp').onclick = () => {
    updates.flush();
    scale = unitScale();
    unit.value = String(scale);
    renderRoom(state.p);
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  form.onfocusin = numberFocus;
  form.oninput = preview;
  form.onsubmit = event => {
    event.preventDefault();
    const patch = preview();
    if (!patch) return;
    for (const [k,v] of Object.entries(patch)) change(k,v);
    updates.flush();
    dialog.close();
    if (unitScale() !== scale) $$('#quickRoom .quick-units button')[scale === 1 ? 0 : 1].click();
  };
  $('#roomCancel').onclick = () => dialog.close();
}
