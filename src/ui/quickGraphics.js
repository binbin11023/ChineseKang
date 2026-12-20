// 简易设计的线性图标和房间示意。所有图形内联，离线打开无需加载资源。

const paths = {
  room: 'M3 20V9l9-6 9 6v11zM6 20v-6h12v6M10 14v-4h4v4',
  cupboard: 'M4 3h16v17H4zM12 3v13M4 16h16M9 10v2m6-2v2M6 20v2m12-2v2',
  desk: 'M2 5h20v3H2zM4 8v12m16-12v12M7 14h10v2H7zm1 2v4m8-4v4',
  folder: 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 11h18',
  sliders: 'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm8 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  ruler: 'M2 15 15 2l7 7L9 22zM6 11l3 3m0-6 2 2m1-5 3 3',
  map: 'M20 10c0 5.3-8 12-8 12S4 15.3 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 16v-5m0-3v.1',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 2.83c-1 .4-1 1-1 2M12 17v.1',
  box: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
  plan: 'M9 21H3V3h18v18h-7M3 12h6m4 0h8M13 3v9',
  wind: 'M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M5 16h9a3 3 0 1 1-3 3',
  tag: 'M3 3h9l10 10-9 9L3 12ZM9.5 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
  expand: 'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5',
  shrink: 'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  check: 'M5 12l4 4L19 6',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
  area: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M7 17 17 7m-5 0h5v5',
  wall: 'M2 4h20v16H2zM2 12h20M8 4v8m8 0v8',
  stove: 'M12 2c0 5-4 7-4 11-2-2-2-3-2-4-2 2-2 4-2 5a8 8 0 0 0 16 0c0-4-3-9-8-12Zm0 10c0 3-3 4-3 7a3 3 0 0 0 6 0c0-3-1-4-3-7Z',
  bed: 'M3 18v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5zM5 11V6a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v5M3 20v-2m18 2v-2M8 11V9h3v2',
  temp: 'M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0ZM12 10v7m-1 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0M18 5h2m-2 4h2',
  wallet: 'M20 11V8a1 1 0 0 0-1-1H5a2 2 0 0 1 0-4h12v4M3 5v13a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-3m1-5h-5a2.5 2.5 0 0 0 0 5h5z',
  shield: 'M12 2 3 6c0 7 2 13 9 16 7-3 9-9 9-16ZM8 12l3 3 5-6',
  download: 'M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4',
  play: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM10 8v8l6-4Z',
  close: 'M6 6l12 12M18 6 6 18',
  save: 'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
};

export function icon(name) {
  return `<svg class="quick-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

export function wallPicture(wall) {
  const edge = { back: 'M3 3h16', front: 'M3 15h16', left: 'M3 3v12', right: 'M19 3v12' }[wall];
  return `<svg viewBox="0 0 22 18" width="22" height="18" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="16" height="12" rx="1" stroke="currentColor" stroke-opacity=".4"/>
    <path d="${edge}" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`;
}

// 原理图只解释热量和烟气流向，不代表当前方案的烟道结构。
export function heatPicture() {
  return `<svg viewBox="0 0 348 152" role="img" aria-label="热烟从左边的灶台进入炕下，炕面吸热，烟气从烟囱排出">
    <path d="M10 123h328" stroke="#dfc2a3" stroke-width="2"/>
    <path d="M23 83h65V66h197V25h26v97H23Z" fill="#dc996e" stroke="#9d5435" stroke-linejoin="round"/>
    <path d="M25 113h283M25 94h283M89 75h221M285 56h26M285 37h26M41 94v19m36-19v19m36-19v19m36-19v19m36-19v19m36-19v19m36-19v19m36-19v19" stroke="#fff" opacity=".6"/>
    <path d="M46 107H298V21" fill="none" stroke="#834831" stroke-width="21" stroke-linejoin="round"/>
    <path d="M46 107H298V21" fill="none" stroke="#ffc472" stroke-width="14" stroke-linejoin="round"/>
    <path d="M64 107H298V18" stroke="#da4810" stroke-width="3" stroke-dasharray="6 6" fill="none" class="heat-path"/>
    <path d="M123 101l9 6-9 6m88-12 9 6-9 6m81-42 6-9 6 9" fill="none" stroke="#be4318" stroke-width="3.5"/>
    <rect x="83" y="61" width="201" height="9" rx="3" fill="#a04f37"/>
    <rect x="96" y="51" width="174" height="10" rx="5" fill="#f7974f"/>
    <rect x="103" y="43" width="44" height="11" rx="5" fill="#f7dbb8" stroke="#eab683"/>
    <g fill="none" stroke="#ea7637" stroke-width="2.6" stroke-linecap="round">
      <path d="M166 44c7-7-6-9 0-16m18 16c7-7-6-9 0-16m18 16c7-7-6-9 0-16"/>
    </g>
    <path d="M17 76h71v8H17zm8-14h52q-2 16-26 16T25 62" fill="#755144"/>
    <rect x="29" y="89" width="38" height="33" rx="5" fill="#6e4331"/>
    <path d="M47 89q16 11 12 22t-15 7q-11-4-5-18l5 5q5-6 3-16" fill="#fc7036"/>
    <path d="M50 103q11 16-3 15t3-15" fill="#ffda70"/>
    <path d="M280 22h36" stroke="#9b6045" stroke-width="7"/>
    <g fill="#713b24" font-size="13" font-weight="600" text-anchor="middle">
      <text x="52" y="49">灶台</text><text x="184" y="19">炕面</text>
      <text x="261" y="31">烟囱</text><text x="186" y="142">烟道里的热烟 →</text>
    </g>
  </svg>`;
}

// 保持同一投影，用墙长和地板格数表示示例大小，也用于量房说明。
export function roomPicture(index, dims, scale = 1) {
  const measure = value => scale === 1 ? `${value} 米` : `${Math.round(value * scale)} 厘米`;
  const w = [32, 39, 46][index], d = [24, 29, 34][index], h = 27;
  const x = 56 - (w - d) / 2, y = 25;
  const tile = (end, axis) => Array.from({ length: index + 3 }, (_, i) => {
    const pos = end * (i + 1) / (index + 4);
    return axis ? `<path d="M${pos} ${pos / 2}l${-d} ${d / 2}"/>`
      : `<path d="M${-pos} ${pos / 2}l${w} ${w / 2}"/>`;
  }).join('');
  return `<svg viewBox="${dims ? '-15 -10 135 94' : '0 0 112 74'}" aria-hidden="true">
    <g transform="translate(${x} ${y})" stroke-linejoin="round">
      <path fill="#8c5230" opacity=".12" d="M-3 0l${w + 10} ${w / 2 + 5} -${d + 4} ${d / 2 + 2} -${w + 6} ${-w / 2 - 3}Z" transform="translate(0 3)"/>
      <path fill="#bb8762" d="M${-d} ${d / 2}l${w} ${w / 2} ${d} ${-d / 2}v4l${-d} ${d / 2} ${-w} ${-w / 2}Z"/>
      <path fill="#f7d7b2" d="M0 0l${w} ${w / 2} ${-d} ${d / 2} ${-w} ${-w / 2}Z"/>
      <g stroke="#e4b68c" stroke-width=".7">${tile(w, true)}${tile(d, false)}</g>
      <g transform="skewY(-26.565)">
        <path fill="#c69972" d="M0 0h-${d}v-${h}H0z"/>
        <path fill="#d9b391" d="M0 -1h-${d}v-${h - 1}H0z"/>
        <path fill="#aa7b55" d="M-5 0v-19h-11V0Z"/>
        <path fill="#e7c098" d="M-6 0v-18h-9V0Z"/>
        <circle cx="-13" cy="-8" r=".9" fill="#946747"/>
      </g>
      <g transform="skewY(26.565)">
        <path fill="#f0d1af" d="M0 0h${w}v-${h}H0z"/>
        <path d="M0 0h${w}" stroke="#bf916c" stroke-width="1.5"/>
        <g transform="translate(${w / 2 - 9} -22)">
          <rect width="18" height="13" rx=".4" fill="#c9e2e6" stroke="#fff7e9" stroke-width="1.5"/>
          <path fill="#fff" opacity=".65" d="M1 1h6L1 7Zm9 0h4l-4 4Z"/>
          <path d="M9 0v13M-2 14h22" stroke="#fffaf0" stroke-width="1.7"/>
        </g>
      </g>
      <path fill="#efcaab" d="M${-d} ${d / 2 - h}v${h + 4}l-3-1.5v-${h + 4}Z"/>
      <path fill="#c59e7c" d="M${w} ${w / 2 - h}v${h + 4}l3-1.5v-${h + 4}Z"/>
      <path fill="#fff0de" stroke="#e4b992" stroke-width=".6" d="M0 -${h}l${w} ${w / 2} 3-1.5 -${w + 3} ${-w / 2 - 1.5} -${d + 3} ${d / 2 + 1.5} 3 1.5Z"/>
    </g>
    ${dims ? `<g fill="#9f421b" font-weight="600" font-size="5" text-anchor="middle">
      <text transform="translate(32 66) rotate(26.565)">长 ${measure(dims.roomL)}</text>
      <text transform="translate(88 68) rotate(-26.565)">宽 ${measure(dims.roomW)}</text>
      <text x="1" y="31">高 ${measure(dims.roomH)}</text>
      <path stroke="#c4602d" stroke-width=".5" fill="none" d="M-1 15h4m-2 0v10m0 8v10m-2 0h4M11 49l46 23m8 0 36-18"/>
    </g>` : ''}
  </svg>`;
}
