import { r1 } from './calc.js';

const WIDTH = 400, LEFT = 38, RIGHT = 392, TOP = 56;
const SURFACE = '#c2410c', ROOM = '#1a6fb4';

function burnBands(fire, x, height) {
  // 每个负荷值覆盖一分钟，最后一段的右端是 24:00。
  let bands = '', start = 0;
  for (let i = 1; i <= fire.length; i++) {
    const load = fire[start];
    if (fire[i] === load) continue;
    if (load) bands += `<rect x="${x(start)}" y="${TOP}" width="${(x(i) - x(start)).toFixed(2)}" height="${height}" fill="${load > 1 ? '#f6c88f' : '#fdecd9'}"/>`;
    start = i;
  }
  return bands;
}

function drawChart(el, surface, room, target, fire, minutes) {
  const daily = !!fire, step = daily ? 1 : 10, last = surface.length - 1;
  const height = daily ? 142 : 116, bottom = TOP + height;
  const temperatures = [...surface, ...room, target];
  if (daily) temperatures.push(12);
  const low = Math.min(...temperatures), high = Math.max(...temperatures);
  const span = Math.max(high - low, 1);
  const x = i => LEFT + i / last * (RIGHT - LEFT);
  const y = v => (TOP + 5 + (high - v) / span * (height - 10)).toFixed(1);
  const line = (arr, color) => `<path d="${arr.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v)}`).join('')}" fill="none" stroke="${color}" stroke-linejoin="round" stroke-width="2.6"/>`;
  const reference = (v, color, label, left) => `
    <path d="M${left} 37 h22 M${LEFT} ${y(v)} H${RIGHT}" fill="none" stroke="${color}" stroke-width="1.3" stroke-dasharray="5 4" opacity=".75"/>
    <text x="${left + 26}" y="41" fill="${color}">${label} ${v}℃</text>`;

  let grid = '';
  const interval = Math.max(5, Math.round(span / 25) * 5);
  for (let v = Math.ceil(low / interval) * interval; v <= high; v += interval) {
    grid += `<path stroke="#e8e3db" d="M${LEFT} ${y(v)} H${RIGHT}"/>
      <text x="${LEFT - 6}" y="${y(v)}" dy="4" text-anchor="end">${v}</text>`;
  }
  for (let i = 0; i <= last; i += (daily ? 6 : 2) * 60 / step) {
    const h = i * step / 60;
    grid += `<path stroke="#edeae4" d="M${x(i)} ${TOP} V${bottom}"/>
      <text x="${x(i)}" y="${bottom + 18}" text-anchor="${i === last ? 'end' : 'middle'}">${daily ? h + ':00' : h + 'h'}</text>`;
  }
  el.tabIndex = 0;
  el.setAttribute('role', 'slider');
  el.setAttribute('aria-label', daily ? '模拟第 4 天温度，按分钟查看' : '连续加热温度，每 10 分钟一个读数');
  el.setAttribute('aria-valuemin', 0);
  el.setAttribute('aria-valuemax', last * step);
  el.innerHTML = `<svg viewBox="0 0 ${WIDTH} ${bottom + 24}" aria-hidden="true" fill="#6a635b" font-size="13" style="font-variant-numeric:tabular-nums">
    <g font-size="15" font-weight="600">
      <text x="2" y="18" fill="#3e3832"></text>
      <circle cx="148" cy="13" r="4" fill="${SURFACE}"/><text x="160" y="18" fill="${SURFACE}"></text>
      <circle cx="278" cy="13" r="4" fill="${ROOM}"/><text x="290" y="18" fill="${ROOM}"></text>
    </g>
    <text x="${RIGHT}" y="41" text-anchor="end">滑动查看读数</text>
    ${daily ? burnBands(fire, x, height) : ''}${grid}
    ${reference(target, SURFACE, '目标炕温', 2)}
    ${daily ? reference(12, ROOM, '室温下限', 142) : ''}
    ${line(room, ROOM)}${line(surface, SURFACE)}
    <g class="chart-cursor">
      <path d="M0 ${TOP} V${bottom}" stroke="#817669" stroke-dasharray="3 3"/>
      <circle r="5" fill="${SURFACE}" stroke="white" stroke-width="2"/>
      <circle r="5" fill="${ROOM}" stroke="white" stroke-width="2"/>
    </g>
  </svg>`;

  const labels = el.querySelectorAll('g text');
  const cursor = el.querySelector('.chart-cursor');
  const dots = cursor.querySelectorAll('circle');
  bindChartInput(el, last, step, minutes, i => {
    const minutes = i * step, h = Math.floor(minutes / 60), m = String(minutes % 60).padStart(2, '0');
    const time = daily ? `${String(h).padStart(2, '0')}:${m}` : `${h} 小时 ${m} 分`;
    const values = [time, `炕面 ${r1(surface[i])}℃`, `室温 ${r1(room[i])}℃`];
    labels.forEach((label, j) => {
      if (label.textContent !== values[j]) label.textContent = values[j];
    });
    el.setAttribute('aria-valuenow', minutes);
    el.setAttribute('aria-valuetext', values.join('，'));
    cursor.setAttribute('transform', `translate(${x(i)} 0)`);
    dots[0].setAttribute('cy', y(surface[i]));
    dots[1].setAttribute('cy', y(room[i]));
  });
}

function bindChartInput(el, last, step, minutes, render) {
  let index;
  function select(i) {
    i = Math.max(0, Math.min(last, i));
    if (index === i) return;
    index = i;
    render(i);
  }

  // 连续移动只在绘制前读取一次布局。点击、按键和手指松开立即生效。
  const svg = el.firstElementChild;
  let frame = null, latestX;
  function cancelMove() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }
  function point(clientX) {
    if (!svg.isConnected) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const px = (clientX - rect.left) / rect.width * WIDTH;
    select(Math.round((px - LEFT) / (RIGHT - LEFT) * last));
  }
  // 触屏点击在松手时取值。纵向滚动经过图表时保留上次读数。
  let touch;
  el.onpointerdown = e => {
    cancelMove();
    if (e.pointerType === 'touch') touch = e.isPrimary ? e : null;
    else point(e.clientX);
  };
  el.onpointermove = e => {
    if (e.pointerType === 'touch' && (!touch || Math.abs(e.clientX - touch.clientX) <= Math.abs(e.clientY - touch.clientY))) return;
    latestX = e.clientX;
    frame ??= requestAnimationFrame(() => {
      frame = null;
      point(latestX);
    });
  };
  el.onpointerup = e => {
    if (touch && e.pointerType === 'touch') {
      cancelMove();
      point(e.clientX);
    }
    touch = null;
  };
  el.onpointercancel = () => {
    cancelMove();
    touch = null;
  };
  el.onkeydown = e => {
    const next = { ArrowRight: index + 1, ArrowUp: index + 1, ArrowLeft: index - 1, ArrowDown: index - 1,
      PageUp: index + 60 / step, PageDown: index - 60 / step, Home: 0, End: last };
    if (!Object.hasOwn(next, e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    cancelMove();
    select(next[e.key]);
  };
  select(minutes == null ? last / 2 : Math.round(minutes / step));
}

export function bindTemperatureCharts(root, { sim, forecast }, { surfT }, previous) {
  // 调整参数后仍对照原来的时刻，两张曲线各自保留读数位置。
  const minutes = selector => previous?.querySelector(selector)?.getAttribute('aria-valuenow');
  const curve = forecast.cold.curve;
  drawChart(root.querySelector('[data-chart=cold]'), curve.map(v => v[1]), curve.map(v => v[2]),
    surfT, null, minutes('[data-chart=cold]'));
  // 第 4 天的温度数组按分钟末记录，补入零点后与每分钟初开始的燃烧色带对齐。
  drawChart(root.querySelector('[data-chart=day]'), [sim.startTk, ...sim.Tk], [sim.startTr, ...sim.Tr],
    surfT, sim.fire, minutes('[data-chart=day]'));
}
