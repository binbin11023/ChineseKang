export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function syncRange(input, value) {
  if (input.value !== String(value)) input.value = value;
  const percent = (input.valueAsNumber - input.min) / (input.max - input.min) * 100;
  input.style.setProperty('--fill', percent + '%');
}

let toastTimer = null;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
}

// 用户开始编辑后，刷新应读取最新存档，不能再用分享链接覆盖它。
export function clearLinkParam(key) {
  if (!location.hash) return;
  const url = new URL(location.href);
  const query = new URLSearchParams(url.hash.slice(1));
  if (!query.has(key)) return;
  query.delete(key);
  url.hash = query.toString();
  history.replaceState(history.state, '', url);
}
