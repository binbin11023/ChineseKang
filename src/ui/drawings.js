import { planSVG, sectionASVG, sectionBSVG, axonSVG } from '../draw.js';
import { $ } from './dom.js';
import { simplePlan } from './quickPlan.js';
import { summaryData } from './quickResult.js';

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
const simpleSheet = { key: 'simple', title: '房间布置示意图', render: simplePlan };
const useSimplePlan = () => document.body.classList.contains('guided');
export function renderFallback(state) {
  const render = useSimplePlan() ? simplePlan : planSVG;
  $('#fallbackPlan').innerHTML = render(state.p, state.g);
}
const help = {
  plan: '从上面看烟道和尺寸。橙色箭头表示烟气流向。',
  a: '沿炕的长边切开看，了解灶台、炕下烟道和烟囱的位置。',
  b: '沿炕的短边切开看，了解炕面、烟道和底部各层的厚度。',
  axon: '把炕体各层分开看，了解从下到上分别用了什么材料。',
};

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
    const dlg = $('#drawDlg'), guided = document.body.classList.contains('guided');
    const simple = key === 'simple';
    const sheet = simple ? simpleSheet : SHEETS.find(s => s.key === key);
    if (!dlg.open) {
      const choices = guided ? [simpleSheet, ...SHEETS] : SHEETS;
      $('#drawSheet').replaceChildren(...choices.map(s => new Option(s.title, s.key)));
    }
    dlg.classList.toggle('simple-sheet', simple);
    $('#drawHelp').hidden = !guided;
    if (simple) {
      const data = summaryData(state);
      const port = state.g.inlet.blocked ? '红叉表示进火口受阻' : '箭头指向炕下进火口';
      $('#drawHelp').textContent = `房间长宽高　${data.dimensions}\n炕面长宽　　${data.kang}\n灶长、深、高　${data.stoveSize}\n${data.stove} · ${data.stoveDetail}\n${data.doors}。橙线是添柴口，${port}。`;
      if (data.wallDistances) $('#drawHelp').textContent += '\n' + data.wallDistances;
      if (data.lengthNote) $('#drawHelp').textContent += '\n' + data.lengthNote;
    } else if (guided) $('#drawHelp').textContent = help[key] + ' 未标单位的尺寸按毫米读，10 毫米等于 1 厘米。';
    $('#drawDlgSave').textContent = simple ? '下载方案图' : '下载 SVG';
    $('#drawSheet').value = key;
    $('#drawDlgBody').innerHTML = sheet.render(state.p, state.g);
    if (!dlg.open) dlg.showModal();
    zoomSheet(0);
  }
  $('#drawDlgClose').addEventListener('click', () => $('#drawDlg').close());
  $('#drawSheet').addEventListener('change', e => showSheet(e.target.value));
  $('#drawZoomOut').addEventListener('click', () => zoomSheet(zoomIndex - 1));
  $('#drawZoomIn').addEventListener('click', () => zoomSheet(zoomIndex + 1));
  $('#drawFit').addEventListener('click', () => zoomSheet(0));
  $('#drawDlgSave').addEventListener('click', () => {
    const key = $('#drawSheet').value;
    if (key === 'simple') $('#drawDlg').close();
    exportAs(key === 'simple' ? 'summary' : 'svg-' + key);
  });
  $('#drawDlg').addEventListener('click', (e) => { if (e.target.id === 'drawDlg') $('#drawDlg').close(); });
  $('#fallbackPlan').addEventListener('click', () => showSheet(useSimplePlan() ? 'simple' : 'plan'));
  return showSheet;
}
