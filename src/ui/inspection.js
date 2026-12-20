import { siteInfo, siteProgress } from '../siteRecords.js';
import { initInspectionEntry } from './inspectionEntry.js';
import { inspectionItems } from '../inspection.js';
import { inspectionScene } from './inspectionScene.js';
import { inspectionPicture } from './inspectionPicture.js';
import { simplePlan } from './quickPlan.js';
import { $, clearLinkParam } from './dom.js';
import { icon } from './quickGraphics.js';
import { download } from './files.js';

// 只保存本项图解和待核对的问题，绝不把看过图解当成已完成现场检查。
async function saveGuide(item, drawing, record) {
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawing.replace('<svg ', '<svg width="960" '));
  await image.decode();
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  const font = ' "Microsoft YaHei","PingFang SC",sans-serif';
  const content = [];
  let y = 28;
  function block(value, size, color = '#39332c', weight = 400) {
    ctx.font = weight + ' ' + size + 'px' + font;
    let line = '';
    function push() {
      content.push({ y, text: line, color, font: ctx.font });
      y += size + 9;
      line = '';
    }
    for (const word of value.match(/(?:\d+(?:\.\d+)?|.)[，。、！？：；）”]*/gu) || []) {
      if (line && ctx.measureText(line + word).width > 428) push();
      line += word;
    }
    if (line) push();
    y += 5;
  }
  block(`火炕核对单   /   ${item.source}   /   ${item.kind}`, 15, '#9e4015', 600);
  block(item.title, 23, '#322b24', 700);
  if (item.check) {
    block(item.check.value, 16, '#ac421b');
    if (item.check.goal) block('模型参考　' + item.check.goal, 15);
  }
  const box = drawing.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const pictureY = y, h = box ? 414 * Number(box[2])/Number(box[1]) : 182;
  y += h + 24;
  block(item.caption, 16, '#195d7c', 600);
  item.steps.forEach((step,i) => block(`${i+1}. ${step}`,16));
  if (item.check?.tip) block(item.check.tip, 16, '#9e4015');
  block('请师傅现场核对', 17, '#9e4015', 600);
  block(item.ask,16);
  if (record?.record) {
    block(`现场记录 · ${record.label}`, 17, '#195d7c', 600);
    for (const line of record.lines) block(line.replace(/\s+/g,' '),15);
  } else block('现场记录  ______________________________________', 15, '#625c54');
  block('位置和数值为设计示意，不能作为施工或安全验收依据。', 14, '#625c54');
  canvas.width = 960;
  canvas.height = Math.ceil(y+20)*2;
  ctx.scale(2,2);
  ctx.fillStyle = 'white';
  ctx.fillRect(0,0,480,y+20);
  ctx.fillStyle = '#fbf6ed';
  ctx.fillRect(24,pictureY,432,h+12);
  ctx.drawImage(image,33,pictureY+6,414,h);
  ctx.textBaseline = 'top';
  for (const line of content) {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    ctx.fillText(line.text,26,line.y);
  }
  const blob = await new Promise(resolve => canvas.toBlob(resolve));
  if (!blob) throw new Error('PNG');
  download(`火炕核对单-${item.source}-${item.pin}.png`,blob);
}

export function initInspection({ state, scene3d, preview, toolbar, lesson, edit, updates, change, refreshReview }) {
  const dialog = $('#inspectDlg'), picker = $('#inspectPicker'), details = $('#inspectDetails');
  const more = $('#inspectMore');
  const model = inspectionScene(scene3d, toolbar, lesson);
  const entry = initInspectionEntry(state, commit);
  const fill = $('#inspectFill');
  let items = [], index, drawing, applying = false, undo;
  const planOnly = !model;
  $('#inspectWide').hidden = $('#inspectReset').hidden = planOnly;
  $('#inspectPlan').hidden = !!model;
  $('#inspectPins').hidden = planOnly;
  if (matchMedia('(pointer: coarse)').matches) $('#inspectGesture').textContent = '单指旋转 · 双指缩放';
  if (planOnly) {
    $('#inspectGesture').textContent = '当前使用平面图，请对照图解核对';
    $('#inspectModelTitle').textContent = '房间平面图';
    dialog.classList.add('plan-only');
  }
  // 小屏上图解可能占满首屏。保留三维定位和切换按钮，只滚动本项的说明。
  function guideScroll(advance = false) {
    if (more.hidden || entry.active || !dialog.open) return;
    const atEnd = details.scrollHeight - details.clientHeight - details.scrollTop < 4;
    const bounds = details.getBoundingClientRect();
    const heading = $('h4', details).getBoundingClientRect().top - bounds.top;
    const stepsVisible = $('ol',details).getBoundingClientRect().bottom <= bounds.bottom;
    const label = atEnd ? '回看图解 ↑' : stepsVisible ? '看师傅要核对什么 ↓' : heading > 24 ? '往下看核对步骤 ↓' : '继续看本项 ↓';
    if (label !== more.textContent) more.textContent = label;
    if (advance) {
      if (atEnd) details.scrollTop = 0;
      else if (stepsVisible) details.scrollTop = details.scrollHeight;
      else details.scrollTop += heading > 24 ? heading - 6 : details.clientHeight * .85;
    }
  }
  function fitGuide() {
    if (!dialog.open || entry.active) return;
    more.hidden = details.scrollHeight <= details.clientHeight + 4;
    guideScroll();
  }
  new ResizeObserver(fitGuide).observe(details.parentElement);
  details.onscroll = () => guideScroll();
  more.onclick = () => guideScroll(true);
  function show(i, message = '') {
    index = i;
    const item = items[index];
    picker.value = String(index);
    $('#inspectSource').textContent = item.source;
    $('#inspectIndex').textContent = `${index+1} / ${items.length}`;
    $('#inspectPrev').disabled = !index;
    $('#inspectNext').textContent = index === items.length-1 ? ($('#explainDlg').open ? '回到清单' : '回到方案') : '下一项';
    const site = item.kind === '现场确认' ? siteInfo(state,item.topic) : null;
    const stove = ['back','size','pot','face'].includes(item.topic);
    const label = site ? site.record ? '修改现场记录' : '记录现场结果' :
      stove ? state.p.existingStove ? '填实测尺寸' : '填试摆尺寸' : '填写核对数据';
    fill.innerHTML = icon(site ? 'save' : 'ruler') + label + icon('arrow');
    fill.onclick = () => entry.start(item,drawing);
    drawing = inspectionPicture(item, state);
    details.innerHTML = `<div id="inspectNotice" role="status" hidden></div>
      <div class="inspect-caption"><b>${item.kind}</b><span>${item.caption}</span></div>
      ${item.check ? `<div class="inspect-current">${item.check.value}${item.check.goal ? `<small>模型参考　${item.check.goal}</small>` : ''}</div>` : ''}
      <div class="inspect-picture">${drawing}</div>
      <div id="inspectLog" hidden></div>
      <h4>${item.kind === '现场确认' ? '你可以先准备' : '怎么核对'}</h4>
      <ol>${item.steps.map(step => `<li>${step}</li>`).join('')}</ol>
      ${item.check?.tip ? `<div class="inspect-tip">${item.check.tip}</div>` : ''}
      ${item.edit ? `<button id="inspectEdit">${item.edit === 'stove' ? '更多灶台设置' : item.action}${icon('arrow')}</button>` : ''}
      <div class="inspect-ask"><b>请师傅现场核对</b><p>${item.ask}</p></div>`;
    if (site?.record) {
      const log = $('#inspectLog');
      log.hidden = false;
      log.dataset.state = site.status;
      log.textContent = site.lines.join('\n');
    }
    if (message) {
      const notice = $('#inspectNotice');
      notice.hidden = false;
      notice.textContent = message;
      if (!site && state.r.checks.some(c => c.level === 'warn')) {
        const check = document.createElement('button');
        check.textContent = '查看调整建议';
        check.id = 'inspectReview';
        check.onclick = () => { close(); refreshReview(); };
        notice.append(check);
      }
      if (undo) {
        const button = document.createElement('button');
        button.textContent = '撤销本次';
        button.id = 'inspectUndo';
        button.onclick = () => {
          const previous = undo;
          undo = null;
          state.stoveReadings = previous.entered;
          apply(previous.item,previous.patch,previous.records,'已撤销本次填写，已重新检查。');
        };
        notice.append(button);
      }
    }
    details.scrollTop = 0;
    fitGuide();
    if (model) {
      $('#inspectModelTitle').textContent = ['inside','section'].includes(item.view) ? '透视看内部' : '三维定位';
      model.show(item);
    } else {
      $('#inspectPlan').innerHTML = simplePlan(state.p, state.g, { measureStove: ['back','size','device'].includes(item.topic) });
    }
  }
  function apply(item, patch, records, message) {
    // 场景重建前把画布还给原视图。复查完成后按检查项的键重新定位，不沿用可能已变化的序号。
    applying = true;
    try {
      model?.restore();
      clearLinkParam('p');
      state.siteRecords = records;
      for (const [key,value] of Object.entries(patch)) change(key,value);
      if (updates.pending) updates.flush();
      else updates.refresh(false);
      if ($('#explainDlg').open) refreshReview();
    } finally { applying = false; }
    const warnings = state.r.checks.filter(c => c.level === 'warn');
    if (!message) {
      const fixed = item.check && !warnings.some(c => c.title === item.key);
      const progress = siteProgress(state);
      const needs = progress.entries.filter(e=>e.stale).length;
      message = item.kind === '现场确认' ? `已存入草稿 · 现场记录 ${progress.recorded}/${progress.total}${progress.attention ? ` · ${progress.attention} 项待处理` : ''}` :
        `${fixed ? '这项已解决' : '已应用并复查'} · ${warnings.length ? '还有 ' + warnings.length + ' 项需调整' : '模型暂无待调整项'}${needs ? '，' + needs + ' 项现场记录需复核' : ''}`;
    }
    if (!$('#storageWarning').hidden) message += '。仅本次有效，请下载备份。';
    updatePicker();
    const current = items.find(i => i.key === item.key && i.topic === item.topic) ||
      items.find(i => i.topic === item.topic) || items.find(i => i.key === item.key) || items[0];
    show(items.indexOf(current),message);
    details.focus({preventScroll:true});
  }
  function commit(item, { patch = {}, record, entered }) {
    const before = Object.fromEntries(Object.keys(patch).map(k => [k,state.p[k]]));
    const added = entered && Object.keys(entered).some(k => state.stoveReadings[k] !== entered[k]);
    undo = record || added || Object.keys(patch).length ?
      { item, patch:before, records:state.siteRecords, entered:state.stoveReadings } : null;
    if (entered) state.stoveReadings = entered;
    const records = record ? { ...state.siteRecords, [item.topic]:record } : state.siteRecords;
    apply(item,patch,records);
  }
  function updatePicker() {
    picker.replaceChildren(...items.map((item,i) => {
      const site = item.kind === '现场确认' && siteInfo(state,item.topic);
      return new Option(item.title + (site ? ' · ' + site.label : ''),i);
    }));
  }
  function open(key) {
    if (!items.length) return;
    updatePicker();
    if (!dialog.open) dialog.showModal();
    show(Math.max(0,items.findIndex(item => item.key === key)));
    picker.focus({preventScroll:true});
  }
  function close() {
    if (entry.dirty && !confirm('刚才填写的内容还没有保存。要放弃这些填写吗？')) return;
    entry.stop();
    undo = null;
    model?.restore();
    dialog.close();
  }
  dialog.oncancel = e => { e.preventDefault(); if (entry.active && !entry.dirty) $('#inspectCancel').click(); else close(); };
  dialog.onclose = () => { if (!dialog.open) model?.restore(); };
  $('#inspectClose').onclick = close;
  $('#inspectPrev').onclick = () => show(index-1);
  $('#inspectNext').onclick = () => index === items.length-1 ? close() : show(index+1);
  picker.onchange = () => show(+picker.value);
  $('#inspectDownload').onclick = async () => {
    const item = items[index];
    try { await saveGuide(item, drawing, item.kind === '现场确认' && siteInfo(state,item.topic)); }
    catch { $('#inspectGesture').textContent = '图解未能保存，请重试或截屏留存。'; }
  };
  details.onclick = e => {
    if (!e.target.closest('#inspectEdit')) return;
    const { edit: key, topic } = items[index];
    close();
    if ($('#explainDlg').open) $('#explainDlg').close();
    edit(key, topic);
  };
  $('#startInspection').onclick = () => open();
  function sync(data, proposed) {
    items = inspectionItems(state, data, proposed);
    if (dialog.open && !applying) close();
    return items;
  }
  function overview(data) {
    preview?.showChecks(items,open);
    const site = items.filter(i => i.kind === '现场确认');
    const progress = siteProgress(state);
    const follow = $('#quickFollow');
    follow.hidden = !progress.started && data.needsReview;
    if (!follow.hidden) {
      const outstanding = progress.entries.find(e => !e.record) ||
        progress.entries.find(e => ['issue','review'].includes(e.status)) ||
        progress.entries.find(e => e.status === 'pending');
      const topic = outstanding || progress.entries[0];
      const action = !progress.started ? '逐项记录' : !outstanding ? '查看记录' :
        !outstanding.record ? '继续记录' : progress.attention ? `${progress.attention} 项待处理` : '继续核对';
      follow.classList.toggle('pending', !!progress.attention);
      const remaining = progress.attention && !outstanding?.record ? ` · ${progress.attention} 项待处理` : '';
      const status = progress.started ? `现场已记录 ${progress.recorded}/${progress.total}${remaining}` : `${progress.total} 项需师傅现场核对`;
      follow.innerHTML = `<span>${status}</span><b>${action}${icon('arrow')}</b>`;
      follow.onclick = () => open(site.find(item => item.topic === topic.topic).key);
    }
    $('#quickChecks').innerHTML = `<b>${progress.title}</b>${site.map((item,i) =>
      `<button data-inspect="${item.number}" aria-haspopup="dialog"><i>${item.number}</i>${item.title}<small data-state="${progress.entries[i].status}">${progress.entries[i].label}</small>${icon('arrow')}</button>`).join('')}`;
  }
  for (const region of [$('#quickChecks'),$('#explainBody')]) {
    region.addEventListener('click', event => {
      const button = event.target.closest('[data-inspect]');
      if (button) open(items[Number(button.dataset.inspect)-1]?.key);
    });
  }
  return { sync, overview, open };
}
