import { CLIMATES } from '../geom.js';
import { STEPS, resolveStep, buildNewNames } from '../steps.js';

export function tabSteps(state, scene3d) {
  const cur = state.step;
  const detail = cur >= 0 ? stepDetailHTML(state, resolveStep(STEPS[cur], state.p), cur) : '';
  const bOn = state.build.on;
  return `
  <div class="card buildcard ${bOn ? 'on' : ''}" ${scene3d ? '' : 'hidden'}>
    <h3>🧱 从零开始搭建 <span class="tag">${STEPS.length} 步动画</span></h3>
    <p class="sub">${bOn
    ? '正在搭建：三维视图从空房间开始，每一步把对应的部件砌出来。右侧是这一步的做法、验收标准和常见错误。'
    : '点下面的按钮，三维视图会回到<b>空房间</b>，然后按施工顺序一步步把炕砌出来：放线 → 防潮 → 保温 → 炕墙 → 火口 → 烟道 → 烟囱 → 灶台 → 炕面板 → 抹面 → 气密 → 烘炕 → 面层 → 使用。'}</p>
    <button id="btnBuildInline" class="build big">${bOn ? '⏹ 退出搭建' : '▶ 从零开始搭建'}</button>
    ${bOn ? `<div class="buildtip">当前：第 ${cur + 1}/${STEPS.length} 步 · ${resolveStep(STEPS[cur], state.p).title}</div>` : ''}
  </div>
  ${detail}
  <div class="card">
    <h3>分步教学 <span class="tag">${STEPS.length} 步</span></h3>
    <p class="sub">点任意一步查看详情，可勾选“已完成”。${scene3d ? '三维视图会自动切换视角并高亮对应部件。' : ''}${bOn ? '搭建模式下点击会直接跳到该步的搭建进度。' : ''}</p>
  </div>
  <div class="card">
    <h3>全部步骤</h3>
    ${STEPS.map((s, i) => `<button class="stepcard ${i === cur ? 'active' : ''} ${state.done.has(s.id) ? 'done' : ''}" data-step="${i}">
      <span class="sh">
        <span class="no">${state.done.has(s.id) ? '✓' : i + 1}</span>
        <span class="st">${resolveStep(s, state.p).title}</span>
        <span class="ph">${s.phase}</span>
        <span class="sd">${resolveStep(s, state.p).dur}</span>
      </span>
    </button>`).join('')}
  </div>`;
}

function stepDetailHTML(state, s, i) {
  const names = s.id === 'stove' && (state.p.existingStove || state.p.stoveKind === 'heater') ? [] : buildNewNames(s.id);
  return `<div class="card stepdetail">
    <h3>第 ${i + 1} 步 · ${s.title} <span class="tag">${s.phase} · ${s.dur}</span></h3>
    <p><b>目标：</b>${s.goal}</p>
    ${names.length ? `<div class="box buildbox"><b>🧱 本步砌出：</b>${names.join('、')}</div>` : ''}
    <h4>工具</h4><div class="chips2">${s.tools.map((t) => `<span>${t}</span>`).join('')}</div>
    <h4>材料</h4><div class="chips2">${s.materials.map((t) => `<span>${t}</span>`).join('')}</div>
    <h4>做法要点</h4><ol>${s.points.map((t) => `<li>${t}</li>`).join('')}</ol>
    <div class="box ok"><b>✔ 验收标准：</b>${s.accept}</div>
    <div class="box bad"><b>✘ 常见错误：</b><ul style="margin:4px 0 0;padding-left:18px">${s.mistakes.map((t) => `<li>${t}</li>`).join('')}</ul></div>
    <div class="box loc"><b>📍 ${CLIMATES[state.p.climate].name}提醒：</b>${s.local}</div>
    <label class="fchk" style="margin-top:10px"><input type="checkbox" id="stepDone" ${state.done.has(s.id) ? 'checked' : ''}> 标记这一步已完成</label>
  </div>`;
}
