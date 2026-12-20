import { $, $$, toast } from './dom.js';
import { livingPlan } from '../living.js';
import { FIELDS } from '../params.js';
import { WALL_NAMES } from '../layout.js';
import { cm } from '../stove.js';
import { simplePlan } from './quickPlan.js';

export function initLiving(state, updates, change, preview) {
  const dlg = $('#livingDlg');
  const keys = ['roomScene', 'personSpot', 'showWalk', 'furnitureSide'];
  let draft;
  const selected = key => draft.roomScene === 'both' || draft.roomScene === key;
  const options = $$('[data-room-field]');
  function render() {
    // 只重算陈设和路线。点应用前不移动主场景或覆盖已保存的草稿。
    const g = { ...state.g, living: livingPlan(draft, state.g) };
    const room = g.living;
    for (const button of $$('[data-item]')) button.setAttribute('aria-pressed', selected(button.dataset.item));
    for (const row of options) {
      const key = row.dataset.roomField;
      for (const b of $$('button', row)) {
        b.setAttribute('aria-pressed', draft[key] === b.value);
        b.disabled = key === 'furnitureSide' && draft.roomScene === 'empty';
        b.hidden = key === 'personSpot' && b.value === 'stove' && g.stoveOut;
        if (key === 'furnitureSide' && b.value !== 'auto') b.textContent = '靠' + WALL_NAMES[g.layout.walls[b.value === 'start' ? 'left' : 'right']];
      }
    }
    $('#livingPath').checked = draft.showWalk;
    $('#livingPlan').innerHTML = simplePlan(draft, g);
    $('#livingMeasures').innerHTML = `<div>炕前最窄<b>${cm(room.front)} 厘米</b></div>
      <div>灶口前方<b>${room.feed === null ? '室外另量' : cm(room.feed) + ' 厘米'}</b></div>`;
    const status = $('#livingStatus');
    status.classList.toggle('conflict', !!room.notes.length);
    const target = draft.personSpot === 'stove' ? '灶前' : '炕前';
    status.textContent = room.notes.length ? room.notes.join('。') + '。' :
      draft.showWalk ? `绿色虚线是门口到${target}的路线。已避开门扇和家具。` : '已为门扇和通道留出位置。';
  }
  for (const row of options) {
    const key = row.dataset.roomField;
    for (const [value, label] of FIELDS.get(key).options) {
      const b = document.createElement('button');
      b.value = value;
      b.textContent = value === 'off' ? '不显示' : label;
      b.onclick = () => { draft[key] = value; render(); };
      row.append(b);
    }
  }
  for (const button of $$('[data-item]')) button.onclick = () => {
    const key = button.dataset.item;
    const other = key === 'desk' ? 'storage' : 'desk';
    draft.roomScene = selected(key) ? (selected(other) ? other : 'empty') : (selected(other) ? 'both' : key);
    render();
  };
  $('#livingPath').onchange = e => { draft.showWalk = e.target.checked; render(); };
  $('#livingCancel').onclick = $('#livingClose').onclick = () => dlg.close();
  function apply(off) {
    if (off) draft.roomScene = 'off';
    for (const key of keys) if (draft[key] !== state.p[key]) change(key, draft[key]);
    updates.flush();
    dlg.close();
    preview?.selectView('iso');
    if (matchMedia('(max-width: 900px)').matches) window.scrollTo(0, 0);
    toast(off ? '已关闭实景' : preview ? '已应用，拖动房间可换个角度看' : '已更新房间平面图');
  }
  $('#livingApply').onclick = () => apply(false);
  $('#livingOff').onclick = () => apply(true);
  function open() {
    updates.flush();
    draft = { ...state.p };
    $('#livingOff').hidden = draft.roomScene === 'off';
    if (draft.roomScene === 'off') draft.roomScene = 'both';
    if (state.g.stoveOut && draft.personSpot === 'stove') draft.personSpot = 'kang';
    if (!preview) {
      $('#livingIntro').textContent = '当前使用平面图，可在图上检查家具和路线。';
      $('#livingApply').textContent = '应用到平面图';
    }
    render();
    dlg.showModal();
    $('.living-body').scrollTop = 0;
  }
  $('#roomLook').onclick = $('#fallbackLiving').onclick = open;
  return open;
}
