import { $, icon, art, toast, download } from './ui.js';
import { S, save, onExternal, postRecurring, refreshRate, allCats, today, R } from './store.js';
import { PAYS } from './data.js';
import { toCSV } from './core.js';
import * as M from './money.js';
import * as Shop from './shop.js';
import * as Tools from './tools.js';
const main = $('#main'); let cur = '';
const theme = () => { const t = S.settings.theme; if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; };
function render(keep) {
  const [path, qs] = location.hash.replace(/^#\/?/, '').split('?'), name = path || 'home', y = scrollY;
  if (keep && name === 'shop' && cur === 'shop') return; // giữ bản đồ khi chỉ dữ liệu sổ thay đổi
  if (cur === 'shop') Shop.unmount();
  const ok = name === 'home' || name === 'ledger' || name === 'shop' || Tools.views[name]; if (!ok) { location.replace('#/home'); return; }
  main.onclick = null; main.className = 'p-' + name;
  if (name === 'home') { main.innerHTML = M.home(); M.bindConverter(main); }
  else if (name === 'ledger') { main.innerHTML = M.ledger(); M.bindLedger(main); }
  else if (name === 'shop') { const q = new URLSearchParams(qs).get('q'); if (q) Shop.setQuery(q); main.innerHTML = Shop.view(); Shop.mount(main).catch(e => { console.error(e); toast('Chưa mở được bản đồ. Hãy tải lại trang.'); }); }
  else { main.innerHTML = Tools.views[name](); Tools.bind(name, main, M.editTx); }
  const tab = ['home', 'ledger', 'shop'].includes(name) ? name : 'tools';
  document.querySelectorAll('.nav a').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (cur !== name) { scrollTo(0, 0); if (cur) main.focus({ preventScroll: true }); } else scrollTo(0, y); cur = name;
}
const refresh = () => render(true);
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tx]'); if (t) return M.editTx(S.tx.find(x => x.id === t.dataset.tx));
  const a = e.target.closest('[data-act]')?.dataset.act; if (!a) return;
  if (a === 'add') M.editTx(); if (a === 'recurring') location.hash = '#/recurring'; if (a === 'budget') M.editBudget(); if (a === 'prev' || a === 'next') { M.moveMonth(a === 'prev' ? -1 : 1); refresh(); } if (a === 'nofilter') { M.clearFilter(); refresh(); }
  if (a === 'guideoff') { S.settings.guideOff = true; save(); refresh(); toast('Đã ẩn hướng dẫn.'); }
  if (a === 'csv') download(`thu-chi-${today()}.csv`, toCSV(S.tx, allCats, PAYS), 'text/csv');
  if (a === 'rate') { toast('Đang cập nhật tỷ giá…'); const ok = await refreshRate(true); if (ok) refresh(); toast(ok ? `Đã có tỷ giá mới nhất: ¥1 = ${M.rateText(R.v)} ₫.` : 'Chưa cập nhật được. Đang dùng tỷ giá đã lưu.'); }
});
addEventListener('hashchange', () => render()); addEventListener('refresh', refresh); addEventListener('theme', theme); addEventListener('due', () => { if (postRecurring()) refresh(); }); onExternal(refresh);
const net = () => $('#offline').hidden = navigator.onLine;
// Không vẽ lại khi người dùng đang gõ
const quiet = () => !document.querySelector('dialog[open]') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName);
let day = today();
async function wake() { net(); const n = postRecurring(); if (n) toast(`Đã tự ghi ${n} khoản cố định.`); const old = R.v; await refreshRate(); if ((n || R.v !== old || day !== today()) && quiet()) { day = today(); refresh(); } }
addEventListener('online', wake); addEventListener('offline', net); document.addEventListener('visibilitychange', () => document.hidden || wake());
document.querySelectorAll('[data-ic]').forEach(x => x.outerHTML = icon(x.dataset.ic)); document.querySelectorAll('[data-art]').forEach(x => x.outerHTML = art(x.dataset.art));
theme(); render(); wake(); navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let done = false;
  navigator.serviceWorker.register('sw.js').then(r => { const ask = w => toast('Có bản mới của app.', 'Cập nhật', () => w.postMessage('skip')); if (r.waiting && had) ask(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => w.state === 'installed' && navigator.serviceWorker.controller && ask(w)); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; location.reload(); } });
}
