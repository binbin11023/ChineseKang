import { cm } from '../stove.js';

// 从灶台外角观察的局部轴测图。房间中的实际朝向由同一弹窗的俯视图呈现。
export function stovePicture(p, g) {
  const heater = !g.pots.length;
  const scale = Math.min(222 / (p.stoveL + .78 * p.stoveW), 134 / (.36 * p.stoveL + .43 * p.stoveW + g.stoveH));
  const L = p.stoveL * scale, W = p.stoveW * scale, H = g.stoveH * scale;
  const x = 164 - (L + .78 * W) / 2, y = 84 - (H + .43 * W - .36 * L) / 2;
  const edge = H - .06 * scale;
  function wall(length, side) {
    const face = side ? 'matrix(.78 .43 0 1 0 0)' : `matrix(1 -.36 0 1 ${.78 * W} ${.43 * W})`;
    const layers = Math.max(2, Math.round(edge / (scale * .075)));
    const h = edge / layers, w = .24 * scale;
    const joints = [];
    for (let i = 0; i < layers; i++) {
      const row = H - i * h;
      if (i) joints.push(`M0 ${row}h${length}`);
      for (let col = (i % 2 ? .5 : 1) * w; col < length; col += w) joints.push(`M${col} ${row}v${-h}`);
    }
    const doors = [];
    if ((p.stoveFacing === 'side') === side) {
      for (const part of g.boxes.filter(b => b.id === 'fireDoor' || b.id === 'ashDoor')) {
        const offset = ((side ? part.z0 - g.stoveZ0 : part.x0 - g.stoveX0)) * scale;
        const width = (side ? part.z1 - part.z0 : part.x1 - part.x0) * scale;
        const height = (part.y1 - part.y0) * scale;
        const fire = part.id === 'fireDoor';
        doors.push(`<g transform="translate(${offset} ${H - part.y1 * scale})">
          <rect width="${width}" height="${height}" fill="#312a26" rx="1.8" stroke="#64301e"/>
          <rect x="1.6" y="1.4" width="${width - 3.2}" height="${Math.max(.3, height - 2.8)}" rx="1.2" fill="${fire ? 'url(#doorFace)' : '#544942'}"/>
          ${fire ? `<path d="M${width * .17} ${height * .32}h${width * .48}" stroke="#f7ae68" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M${width * .8} ${height * .25}v${height * .47}" stroke="#201a18" stroke-width="3" stroke-linecap="round"/>` : ''}
        </g>`);
      }
    }
    return `<g transform="${face}">
      <rect width="${length}" height="${H}" fill="${heater ? (side ? '#433c39' : '#69605b') : side ? '#ae5738' : '#d87c50'}" stroke="#935435" stroke-width=".85"/>
      <path d="${joints.join('')}" fill="none" stroke="#ffe6cc" stroke-width=".9" opacity="${heater ? 0 : .65}"/>
      <rect width="${length}" height="${H-edge}" fill="${side ? '#ad9381' : '#cbb5a1'}"/>
      ${doors.join('')}
    </g>`;
  }

  const potZ = (g.pot.z - g.stoveZ0) * scale;
  const radius = g.pot.r * scale;
  const label = (x, y, degrees, name) => `<text transform="translate(${x} ${y}) rotate(${degrees})" y="14">${name}</text>`;
  const right = L + .78 * W, top = -.36 * L + .43 * W;
  return `<svg viewBox="0 0 340 202" role="img" aria-label="灶台长 ${cm(p.stoveL)}、进深 ${cm(p.stoveW)}、高 ${cm(g.stoveH)} 厘米，灶口朝${g.layout.facingName}">
    <defs>
      <radialGradient id="potBowl" cx=".4" cy=".25" r=".78"><stop stop-color="#665c56"/><stop offset=".7" stop-color="#332f2e"/><stop offset="1" stop-color="#514843"/></radialGradient>
      <linearGradient id="doorFace" x2="0" y2="1"><stop stop-color="#655450"/><stop offset="1" stop-color="#382e2a"/></linearGradient>
    </defs>
    <g transform="translate(${x} ${y})">
      <path d="M-4 ${H+1}l${.78*W+6} ${.43*W+6} ${L+6} ${-.36*L-1} ${-.78*W} ${-.43*W}Z" fill="#815237" opacity=".14"/>
      ${wall(W, true)}${wall(L, false)}
      <g transform="matrix(1 -.36 .78 .43 0 0)">
        <rect width="${L}" height="${W}" fill="${heater ? '#94877d' : '#eedbc6'}" stroke="#bca083"/>
        ${g.pots.map(pot => `<g transform="translate(${(pot.x - g.stoveX0) * scale} ${potZ})">
          <circle r="${radius+1.8}" fill="#706159" stroke="#fff7ea" stroke-width="1.4"/>
          <circle r="${radius}" fill="${g.pot.fits ? 'url(#potBowl)' : '#fcd3bf'}" stroke="${g.pot.fits ? '#282320' : '#c34317'}" stroke-width="2"/>
          ${g.pot.fits ? `<path d="M${-radius} -5h-5v10h5M${radius} -5h5v10h-5" stroke="#302824" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
          <path d="M${-radius*.72} 0a${radius*.72} ${radius*.72} 0 0 1 ${radius*.72} ${-radius*.72}" stroke="#b5a69a" stroke-width="1.3" opacity=".7" fill="none"/>`
          : '<path d="M-5 -5L5 5M-5 5L5 -5" stroke="#be4016" stroke-width="3"/>'}
        </g>`).join('')}
        ${heater ? `<rect x="4" y="4" width="${L-8}" height="${W-8}" rx="4" fill="#534c48"/>` : ''}
      </g>
      <g stroke="#b18c70" fill="none" stroke-width=".9">
        <path d="M-3 ${H+7}l${.78*W} ${.43*W}m7 0l${L} ${-.36*L}"/>
        <path d="M${right+7} ${top}h7m-3.5 0v${H}m-3.5 0h7"/>
      </g>
      <g fill="#764322" font-size="12" font-weight="600" text-anchor="middle">
        ${label(.39*W-7, H+.215*W+6, 28.9, `深 ${cm(p.stoveW)}`)}
        ${label(.78*W+L/2+7, H+.43*W-.18*L+6, -19.8, `长 ${cm(p.stoveL)}`)}
        <text x="${right+17}" y="${top+H/2+4}" text-anchor="start">高 ${cm(g.stoveH)}</text>
      </g>
    </g>
  </svg>`;
}
