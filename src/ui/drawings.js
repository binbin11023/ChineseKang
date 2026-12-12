import { planSVG, sectionASVG, sectionBSVG, axonSVG } from '../draw.js';
import { $ } from './dom.js';

export const SHEETS = [
  { key: 'plan', id: 'drawPlan', title: '火炕平面图', render: planSVG },
  { key: 'a', id: 'drawA', title: 'A-A 纵剖面图', render: sectionASVG },
  { key: 'b', id: 'drawB', title: 'B-B 横剖面图', render: sectionBSVG },
  { key: 'axon', id: 'drawAxon', title: '炕体构造分层轴测图', render: axonSVG },
];

export function tabDraw(state) {
  return `<div class="card"><h3>设计图纸</h3><p class="sub">打开图纸可放大尺寸、切换图幅或下载 SVG。标注单位为 mm，另有注明的除外。</p></div>
    ${SHEETS.map(sheet => `<button class="drawbox sheet-preview" id="${sheet.id}" data-sheet="${sheet.key}" aria-label="查看${sheet.title}">
      <b>${sheet.title}</b>${sheet.render(state.p, state.g)}</button>`).join('')}`;
}

const ZOOM_LEVELS = [100, 150, 200, 300, 400];

export function initDrawings(state, updates, exportAs) {
  let zoomIndex = 0;

  function zoomSheet(index) {
    const body = $('#drawDlgBody'), svg = $('svg', body);
    const { width: oldWidth, height: oldHeight } = svg.getBoundingClientRect();
    const cx = (body.scrollLeft + body.clientWidth / 2) / oldWidth;
    const cy = (body.scrollTop + body.clientHeight / 2) / oldHeight;
    zoomIndex = Math.max(0, Math.min(index, ZOOM_LEVELS.length - 1));
    const percent = ZOOM_LEVELS[zoomIndex];
    svg.style.width = percent + '%';
    $('#drawZoom').textContent = percent + '%';
    $('#drawZoomOut').disabled = zoomIndex === 0;
    $('#drawZoomIn').disabled = zoomIndex === ZOOM_LEVELS.length - 1;
    body.scrollLeft = zoomIndex ? cx * svg.getBoundingClientRect().width - body.clientWidth / 2 : 0;
    body.scrollTop = zoomIndex ? cy * svg.getBoundingClientRect().height - body.clientHeight / 2 : 0;
  }

  function showSheet(key) {
    updates.flush();
    const sheet = SHEETS.find(s => s.key === key);
    $('#drawSheet').value = key;
    $('#drawDlgBody').innerHTML = sheet.render(state.p, state.g);
    if (!$('#drawDlg').open) $('#drawDlg').showModal();
    zoomSheet(0);
  }
  $('#drawDlgClose').addEventListener('click', () => $('#drawDlg').close());
  $('#drawSheet').innerHTML = SHEETS.map(s => `<option value="${s.key}">${s.title}</option>`).join('');
  $('#drawSheet').addEventListener('change', e => showSheet(e.target.value));
  $('#drawZoomOut').addEventListener('click', () => zoomSheet(zoomIndex - 1));
  $('#drawZoomIn').addEventListener('click', () => zoomSheet(zoomIndex + 1));
  $('#drawFit').addEventListener('click', () => zoomSheet(0));
  $('#drawDlgSave').addEventListener('click', () => exportAs('svg-' + $('#drawSheet').value));
  $('#drawDlg').addEventListener('click', (e) => { if (e.target.id === 'drawDlg') $('#drawDlg').close(); });
  $('#fallbackPlan').addEventListener('click', () => showSheet('plan'));
  return showSheet;
}
