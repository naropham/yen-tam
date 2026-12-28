import { esc, parseNum } from './core.js';
import { allCats } from './store.js';
import { art, cat } from './art.js';
export { art, cat };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', book: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6', plus: 'M12 5v14M5 12h14',
  map: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6 6 18', refresh: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',
  aim: 'M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 2v4M12 18v4M2 12h4M18 12h4', out: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5', sound: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', repeat: 'M4 11V9a2 2 0 0 1 2-2h13l-3-3M20 13v2a2 2 0 0 1-2 2H5l3 3', flag: 'M6 21V4h11l-2 4 2 4H6', list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  swap: 'M7 4 3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7', chat: 'M4 5h16v11H9l-5 4z', shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', phone: 'M6 3h4l1 5-2 2a12 12 0 0 0 5 5l2-2 5 1v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  check: 'M5 12l5 5 9-10', walk: 'M13 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM9 21l2-6-2-3 1-5 3 1 2 3 3 1M11 15l3 2 1 4M10 7l-3 2-1 3', bike: 'M6 19a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18 19a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM6 15.500l4-7h5l3 7M10 8.500l3 7M14 5h2', train: 'M7 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM5 10h14M8.500 13.500h.01M15.500 13.500h.01M8 17l-2 4M16 17l2 4',
};
export const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
export const ring = c => { const x = allCats[c] || allCats.other; return `<span class="ring ${x.g}" aria-hidden="true">${art(x.a)}</span>`; };
export function toast(msg, act, fn) {
  const t = $('#toast'); t.innerHTML = `${cat('joy')}<span>${esc(msg)}</span>${act ? `<button>${esc(act)}</button>` : ''}`; t.hidden = false;
  // dialog nằm ở top layer nên toast phải vào trong dialog đang mở mới nhìn thấy
  ($('dialog[open]') || document.body).append(t);
  if (act) $('button', t).onclick = () => { t.hidden = true; fn(); };
  clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, act ? 7000 : 3500);
}
export function sheet(title, body, init) {
  const d = document.createElement('dialog'); d.className = 'sheet'; d.setAttribute('aria-label', title);
  d.innerHTML = `<header><h2${/[\u3040-\u9fff]/.test(title) ? ' class="jp"' : ''}>${esc(title)}</h2><button class="icon-btn" data-close aria-label="Đóng">${icon('x')}</button></header><div class="sheet-body">${body}</div>`;
  document.body.append(d);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => { const t = $('#toast'); if (d.contains(t)) document.body.append(t); d.remove(); });
  init?.(d); d.showModal(); return d;
}
/** Biểu mẫu nhanh. fields: [name, nhãn, type, value, opts] */
export function form(title, fields, onSave, onDelete, note = '') {
  const f = ([n, l, t, v = '', o = {}]) => {
    if (t === 'select') return `<label class="field"><span>${l}</span><select name="${n}">${Object.entries(o.options).map(([k, x]) => `<option value="${k}" ${k === String(v) ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
    const m = t === 'money';
    return `<label class="field"><span>${l}</span><input name="${n}" type="${m ? 'text' : t}" ${m ? 'inputmode="numeric" data-money' : ''} value="${esc(m && v ? parseNum(v).toLocaleString('en-US') : v)}" ${o.required ? 'required' : ''} ${o.attr || ''} maxlength="120"></label>`;
  };
  return sheet(title, `<form class="stack">${note ? `<p class="muted">${note}</p>` : ''}${fields.map(f).join('')}<p class="err" role="alert" hidden></p><div class="row-btns">${onDelete ? `<button type="button" class="btn danger" data-del>${icon('trash')}Xoá</button>` : ''}<button class="btn primary">Lưu</button></div></form>`, d => {
    money(d);
    $('form', d).onsubmit = e => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); for (const [n, , t] of fields) if (t === 'money' || t === 'number') v[n] = parseNum(v[n]);
      const err = onSave(v); if (err) { const p = $('.err', d); p.textContent = err; p.hidden = false; } else d.close();
    };
    if (onDelete) $('[data-del]', d).onclick = () => { d.close(); onDelete(); };
  });
}
export const money = r => $$('[data-money]', r).forEach(i => i.addEventListener('input', () => { const n = parseNum(i.value.slice(0, 18)); i.value = i.value.trim() && /\d/.test(i.value) ? n.toLocaleString(i.dataset.money === 'vnd' ? 'vi-VN' : 'en-US') : ''; }));
export function speak(t) {
  if (!('speechSynthesis' in window)) return toast('Trình duyệt này không hỗ trợ đọc thành tiếng.');
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; u.rate = .85;
  u.voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('ja')) || null; speechSynthesis.speak(u);
}
export function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); }
export const empty = (t, b = '') => `<div class="empty">${cat(b ? 'ok' : 'sleep')}<p>${t}</p>${b}</div>`;
