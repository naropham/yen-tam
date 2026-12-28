import * as c from './core.js';
import { CATS, INCATS, PAYS } from './data.js';
import { S, R, save, today, allCats, rate } from './store.js';
import { $, $$, icon, ring, toast, sheet, form, money, empty, art, cat } from './ui.js';
import { starter } from './about.js';
import { scene, train, daypart, HELLO } from './art.js';
const refresh = () => dispatchEvent(new Event('refresh'));
export const dayLabel = d => { const n = c.dayDiff(d, today()); const w = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][c.parseDay(d).getDay()]; return (n === 0 ? 'Hôm nay' : n === 1 ? 'Hôm qua' : w) + ', ' + dm(d); };
export const dm = d => `${+d.slice(8)}/${+d.slice(5, 7)}`, dmy = d => `${dm(d)}/${d.slice(0, 4)}`;
const both = (y, cls = '') => `<span class="${cls}">${c.yen(y)}</span> <small class="muted">≈ ${c.vndShort(y * rate())}</small>`;
export const rateText = v => v.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function txRow(t) {
  const v = t.orig || t.amt * rate();
  return `<button class="tx" data-tx="${t.id}">${ring(t.cat)}<span class="tx-main"><b>${c.esc(t.note || allCats[t.cat]?.n || 'Khác')}</b><small>${t.note ? c.esc(allCats[t.cat]?.n || '') + ' · ' : ''}${PAYS[t.pay] || ''}${t.rec ? ' · cố định' : ''}</small></span><span class="tx-amt"><b class="${t.type === 'in' ? 'pos' : ''}">${t.type === 'in' ? '+' : '−'}${c.yen(t.amt)}</b><small>${c.vndShort(v)}</small></span></button>`;
}

export function home() {
  const t = today(), ym = t.slice(0, 7), tot = c.totals(c.monthTx(S.tx, ym)), days = c.daysInMonth(ym), d = +t.slice(8);
  const b = S.budget.total, s = b && c.safeToday(S.tx, b, S.recurring, t);
  const used = b ? Math.min(100, tot.out / b * 100) : 0, pos = (d - .5) / days * 100;
  const rem = S.reminders.map(r => ({ ...r, n: c.dayDiff(t, r.date) })).filter(r => r.n <= 30).sort((a, z) => a.n - z.n);
  const recent = [...S.tx].filter(x => x.date <= t).sort((a, z) => z.date.localeCompare(a.date) || z.id.localeCompare(a.id)).slice(0, 5);
  const state = !b ? '' : s.remaining < 0 ? ['bad', `Đã vượt ngân sách tháng ${c.yen(-s.remaining)}.`] : s.left < 0 ? ['warn', `Hôm nay tiêu quá ${c.yen(-s.left)}. Các ngày sau sẽ giảm một chút.`] : used > pos + 12 ? ['warn', 'Đang tiêu nhanh hơn nhịp của tháng.'] : ['ok', 'Đang đúng nhịp của tháng.'];
  const hi = HELLO[daypart(new Date().getHours())], mood = !b ? 'ok' : { ok: 'joy', warn: 'warn', bad: 'bad' }[state[0]];
  return `<section class="sign" aria-label="Ngân sách tháng"><div class="scene">${scene()}<div class="bubble"><p class="hello"><span lang="ja">${hi[0]}</span> ${hi[1]}</p>
    ${b ? `<p class="sign-label">Hôm nay còn tiêu được</p><p class="hero">${c.yen(Math.max(0, s.left))}</p><p class="hero-sub">≈ ${c.vnd(Math.max(0, s.left) * rate())}</p>`
      : `<p class="sign-label">Tháng này đã chi</p><p class="hero">${c.yen(tot.out)}</p><p class="hero-sub">≈ ${c.vnd(tot.out * rate())}</p>`}</div>${cat(mood)}</div>
    <div class="sign-body"><div class="track" role="img" aria-label="Ngày ${d} trên ${days} của tháng"><i style="left:${pos}%">${train}</i></div>
    <div class="line-ends"><span>1/${+ym.slice(5)}</span><span>${days}/${+ym.slice(5)}</span></div>
    ${b ? `<div class="spent" role="img" aria-label="Đã dùng ${Math.round(tot.out / b * 100)}% ngân sách"><i style="width:${used}%"></i></div>
      <div class="sign-foot"><span>Đã chi ${c.yen(tot.out)} / ${c.yen(b)}</span><button class="link" data-act="budget">Sửa ngân sách</button></div>
      <p class="state ${state[0]}">${state[1]}${s.reserved ? ` Đã giữ riêng ${c.yen(s.reserved)} cho khoản cố định sắp tới.` : ''}</p>`
      : `<div class="sign-foot"><span>Đặt ngân sách để biết mỗi ngày được tiêu bao nhiêu.</span><button class="btn primary sm" data-act="budget">Đặt ngân sách</button></div>`}
  </div></section>
  ${starter()}
  ${c.needsBackup(S.tx, S.settings.lastBackup, t) ? `<section class="notes"><a href="#/settings">${art('box')}<span><b>Nên sao lưu sổ.</b> ${S.settings.lastBackup ? `Lần gần nhất: ${dmy(S.settings.lastBackup)}.` : 'Bạn chưa sao lưu lần nào.'} Mất máy là mất dữ liệu.</span></a></section>` : ''}
  ${rem.length ? `<section class="notes">${rem.map(r => `<a href="#/reminders" class="${r.n <= 7 ? 'soon' : ''}">${art('bell')}<span><b>${c.esc(r.name)}</b> ${r.n < 0 ? `quá hạn ${-r.n} ngày` : r.n === 0 ? 'hết hạn hôm nay' : `còn ${r.n} ngày`}</span></a>`).join('')}</section>` : ''}
  <div class="cols"><section class="card">${converter()}</section>
  <section class="card"><div class="head"><h2 class="h-art">${art('calendar')}Tháng ${+ym.slice(5)}</h2><a class="link" href="#/ledger">Xem báo cáo</a></div>
    <dl class="sum"><div><dt>Thu</dt><dd>${both(tot.in, 'pos')}</dd></div><div><dt>Chi</dt><dd>${both(tot.out)}</dd></div><div><dt>Còn lại</dt><dd>${both(tot.in - tot.out)}</dd></div></dl></section></div>
  <section class="card flush"><div class="head"><h2 class="h-art">${art('book')}Vừa ghi</h2>${S.tx.length ? '<a class="link" href="#/ledger">Tất cả</a>' : ''}</div>${recent.length ? recent.map(txRow).join('') : empty('Chưa có khoản nào. Ghi món đầu tiên bạn mua hôm nay.', `<button class="btn primary" data-act="add">Ghi khoản chi</button>`)}</section>`;
}

const stamp = () => S.settings.manualRate ? 'Tỷ giá bạn tự đặt' : R.got ? `Tỷ giá ngày ${dmy(R.at)}${Date.now() - R.got > 2 * 864e5 ? ', chưa cập nhật được' : ''}` : 'Tỷ giá mẫu 28/12/2026, cần mạng để cập nhật';
export const converter = () => `<div class="head"><h2 class="h-art">${art('coins')}Đổi yên và đồng</h2><button class="icon-btn" data-act="rate" aria-label="Cập nhật tỷ giá">${icon('refresh')}</button></div>
  <div class="conv"><label><span>Yên Nhật</span><input id="cj" inputmode="numeric" data-money value="1,000" aria-label="Số yên" maxlength="18"><em>¥</em></label><label><span>Đồng Việt Nam</span><input id="cv" inputmode="numeric" data-money="vnd" value="${c.num(1000 * rate())}" aria-label="Số đồng" maxlength="18"><em>₫</em></label></div>
  <div class="chips">${[500, 1000, 5000, 10000, 100000].map(n => `<button class="chip" data-yen="${n}">${c.yen(n)}</button>`).join('')}</div>
  <p class="muted small">¥1 = ${rateText(rate())} ₫. ${stamp()}. <a class="link" href="#/rate">Biểu đồ và tuỳ chỉnh</a></p>`;
export function bindConverter(r) {
  const j = $('#cj', r), v = $('#cv', r); if (!j) return;
  money(r);
  j.addEventListener('input', () => v.value = j.value ? c.num(c.parseNum(j.value) * rate()) : '');
  v.addEventListener('input', () => j.value = v.value ? Math.round(c.parseNum(v.value) / rate()).toLocaleString('en-US') : '');
  $$('[data-yen]', r).forEach(b => b.onclick = () => { j.value = (+b.dataset.yen).toLocaleString('en-US'); j.dispatchEvent(new Event('input')); });
}

let month = null, query = '', filter = '';
export const moveMonth = n => { month = c.addMonths(month || today().slice(0, 7), n); filter = ''; };
export function ledger() {
  const now = today().slice(0, 7), ym = month || now, tx = c.monthTx(S.tx, ym), tot = c.totals(tx), prev = c.totals(c.monthTx(S.tx, c.addMonths(ym, -1)));
  const rows = Object.entries(tot.cats).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...rows.map(r => r[1]));
  const need = c.sum(rows.filter(([k]) => CATS[k]?.g === 'need'), r => r[1]), diff = tot.out - prev.out;
  return `<div class="month"><button class="icon-btn" data-act="prev" aria-label="Tháng trước">${icon('left')}</button><h1>Tháng ${+ym.slice(5)}/${ym.slice(0, 4)}</h1><button class="icon-btn" data-act="next" aria-label="Tháng sau" ${ym >= now ? 'disabled' : ''}>${icon('right')}</button></div>
  <section class="card"><dl class="sum"><div><dt>Thu</dt><dd>${both(tot.in, 'pos')}</dd></div><div><dt>Chi</dt><dd>${both(tot.out)}</dd></div><div><dt>Còn lại</dt><dd>${both(tot.in - tot.out)}</dd></div></dl>
  ${prev.out && tot.out && ym < now ? `<p class="muted small">Chi ${diff > 0 ? 'nhiều hơn' : 'ít hơn'} tháng trước ${c.yen(Math.abs(diff))}.</p>` : ''}</section>
  ${tx.length ? `<div class="cols"><section class="card"><div class="head"><h2>Chi theo danh mục</h2><button class="link" data-act="budget">Hạn mức</button></div>
    ${rows.map(([k, v]) => { const lim = S.budget.cats[k]; return `<button class="bar-row" data-cat="${k}" aria-pressed="${filter === k}">${ring(k)}<span class="bar-main"><span class="bar-top"><b>${allCats[k]?.n || 'Khác'}<i lang="ja" aria-hidden="true">${allCats[k]?.k || ''}</i></b><span>${c.yen(v)}</span></span><span class="bar"><i style="width:${Math.max(1, v / max * 100)}%"></i></span><small class="${lim && v > lim ? 'neg' : ''}">${Math.round(v / tot.out * 100)}% · ${c.vndShort(v * rate())}${lim ? ` · ${v > lim ? `vượt hạn mức ${c.yen(v - lim)}` : `còn ${c.yen(lim - v)} trong hạn mức`}` : ''}</small></span></button>`; }).join('') || '<p class="muted">Chưa có khoản chi.</p>'}
    ${tot.out ? `<p class="split"><span class="dot need"></span>Thiết yếu ${Math.round(need / tot.out * 100)}% <span class="dot want"></span>Linh hoạt ${100 - Math.round(need / tot.out * 100)}%</p>` : ''}</section>
    <section class="card">${trend(ym)}</section></div>` : ''}
  <section class="card flush"><div class="head"><h2>${filter ? allCats[filter].n : 'Các khoản'}</h2>${filter ? '<button class="link" data-act="nofilter">Bỏ lọc</button>' : S.tx.length ? '<button class="link" data-act="csv">Xuất CSV</button>' : ''}</div>
    ${tx.length ? `<label class="search in">${icon('search')}<input id="txq" type="search" placeholder="Tìm trong tháng" value="${c.esc(query)}" aria-label="Tìm khoản thu chi"></label>` : ''}<div id="txlist">${list(tx)}</div></section>`;
}
function list(tx) {
  const f = c.fold(query), r = tx.filter(t => (!filter || t.cat === filter) && (!f || c.fold(`${t.note} ${allCats[t.cat]?.n} ${t.amt}`).includes(f))).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (!r.length) return empty(tx.length ? 'Không có khoản nào khớp.' : 'Tháng này chưa ghi gì.', tx.length ? '' : '<button class="btn primary" data-act="add">Ghi khoản chi</button>');
  let day = '', h = '';
  for (const t of r) { if (t.date !== day) { day = t.date; const o = c.sum(r.filter(x => x.date === day && x.type === 'out'), x => x.amt); h += `<h3 class="day"><span>${dayLabel(day)}</span>${o ? `<span>${c.yen(o)}</span>` : ''}</h3>`; } h += txRow(t); }
  return h;
}
export function bindLedger(r) {
  const q = $('#txq', r), ym = month || today().slice(0, 7);
  if (q) q.oninput = () => { query = q.value; $('#txlist', r).innerHTML = list(c.monthTx(S.tx, ym)); };
  $$('[data-cat]', r).forEach(b => b.onclick = () => { filter = filter === b.dataset.cat ? '' : b.dataset.cat; refresh(); });
  $$('[data-tip]', r).forEach(g => { const tip = $('.tip', r), on = () => { tip.innerHTML = g.dataset.tip; tip.hidden = false; const w = g.parentElement.getBoundingClientRect(), b = g.getBoundingClientRect(); tip.style.left = Math.min(Math.max(0, b.left - w.left + b.width / 2 - 80), w.width - 160) + 'px'; }; g.onpointerenter = g.onfocus = g.onclick = on; g.onpointerleave = g.onblur = () => tip.hidden = true; });
}
export const clearFilter = () => { filter = ''; };
function trend(ym) {
  const m = Array.from({ length: 6 }, (_, i) => { const k = c.addMonths(ym, i - 5), t = c.totals(c.monthTx(S.tx, k)); return { k, ...t }; });
  const max = Math.max(1, ...m.flatMap(x => [x.in, x.out])), step = 10 ** Math.floor(Math.log10(max)), top = [1, 2, 2.5, 5, 10].map(x => x * step).find(x => x >= max);
  const h = v => v / top * 100, ax = v => v >= 1e4 ? `${(v / 1e4).toLocaleString('vi-VN')} vạn` : v.toLocaleString('en-US');
  return `<h2>Sáu tháng gần đây</h2><p class="legend"><span class="key in"></span>Thu<span class="key out"></span>Chi</p>
  <div class="plot"><div class="grid"><span>${ax(top)}</span><span>${ax(top / 2)}</span><span>0</span></div><div class="cols6">${m.map(x => `<button class="mcol" data-tip="${c.esc(`<b>Tháng ${+x.k.slice(5)}</b><br>Thu ${c.yen(x.in)}<br>Chi ${c.yen(x.out)}`)}" aria-label="Tháng ${+x.k.slice(5)}: thu ${c.yen(x.in)}, chi ${c.yen(x.out)}"><span><i class="in" style="height:${h(x.in)}%"></i><i class="out" style="height:${h(x.out)}%"></i></span><em>T${+x.k.slice(5)}</em></button>`).join('')}<div class="tip" hidden></div></div></div>
  <details><summary>Xem dạng bảng</summary><table><tr><th>Tháng</th><th>Thu</th><th>Chi</th></tr>${m.map(x => `<tr><td>${+x.k.slice(5)}/${x.k.slice(0, 4)}</td><td>${c.yen(x.in)}</td><td>${c.yen(x.out)}</td></tr>`).join('')}</table></details>`;
}

export function editTx(t = {}) {
  let type = t.type || 'out', cat = t.cat || '', cur = t.orig ? 'vnd' : 'jpy';
  const old = t.id && S.tx.find(x => x.id === t.id);
  const start = t.orig ? t.orig.toLocaleString('vi-VN') : t.amt ? t.amt.toLocaleString('en-US') : '';
  sheet(old ? 'Sửa khoản đã ghi' : 'Ghi thu chi', `<form class="stack">
    <div class="seg" role="group" aria-label="Loại">${[['out', 'Chi'], ['in', 'Thu']].map(([k, n]) => `<button type="button" data-type="${k}">${n}</button>`).join('')}</div>
    <div class="amount"><button type="button" id="cur" aria-label="Đổi loại tiền"></button><input id="amt" inputmode="numeric" placeholder="0" value="${start}" aria-label="Số tiền" autocomplete="off" maxlength="16"></div>
    <p id="par" class="par" aria-live="polite"></p>
    <div class="taxes"><span>Giá chưa thuế (税抜)?</span><button type="button" class="chip" data-tax="food"></button><button type="button" class="chip" data-tax="std">+10%</button></div>
    <div class="cat-grid" role="group" aria-label="Danh mục"></div>
    <label class="field"><span>Ghi chú</span><input id="note" value="${c.esc(t.note || '')}" placeholder="Ví dụ: đi chợ Gyomu Super" maxlength="120"></label>
    <div class="two"><label class="field"><span>Ngày</span><input id="date" type="date" value="${t.date || today()}" required></label><label class="field"><span>Trả bằng</span><select id="pay">${Object.entries(PAYS).map(([k, n]) => `<option value="${k}" ${k === (t.pay || S.settings.lastPay) ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <p class="err" role="alert" hidden></p>
    <div class="row-btns">${old ? `<button type="button" class="btn danger" data-del>${icon('trash')}Xoá</button>` : ''}<button class="btn primary">Lưu</button></div></form>`, d => {
    const a = $('#amt', d), par = $('#par', d), date = $('#date', d), useRate = old?.rate && t.orig ? old.rate : rate();
    const fmt = n => n ? n.toLocaleString(cur === 'vnd' ? 'vi-VN' : 'en-US') : '';
    const draw = () => {
      $$('[data-type]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.type === type));
      const cs = type === 'in' ? INCATS : CATS; if (!cs[cat]) cat = type === 'in' ? 'work' : 'food';
      $('.cat-grid', d).innerHTML = Object.entries(cs).map(([k, x]) => `<button type="button" data-c="${k}" aria-pressed="${k === cat}">${ring(k)}<span>${x.n}</span></button>`).join('');
      $('.taxes', d).hidden = type === 'in' || cur === 'vnd'; $('#cur', d).textContent = cur === 'vnd' ? '₫' : '¥';
      $('[data-tax=food]', d).textContent = `+${Math.round(c.taxRate('food', date.value || today()) * 100)}% thực phẩm`; conv();
    };
    const conv = () => { const n = c.parseNum(a.value); par.textContent = cur === 'vnd' ? `= ${c.yen(n / useRate)}` : `≈ ${c.vnd(n * useRate)}`; };
    a.oninput = () => { $('.err', d).hidden = true; a.value = fmt(c.parseNum(a.value)); conv(); }; date.oninput = draw;
    $('#cur', d).onclick = () => { const n = c.parseNum(a.value); const v = cur === 'vnd' ? n / useRate : n * useRate; cur = cur === 'vnd' ? 'jpy' : 'vnd'; a.value = fmt(Math.round(v)); draw(); a.focus(); };
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.type) { type = b.dataset.type; draw(); } if (b.dataset.c) { cat = b.dataset.c; draw(); $(`[data-c=${cat}]`, d).focus(); }
      if (b.dataset.tax) { const n = c.parseNum(a.value); if (!n) return a.focus(); a.value = fmt(c.withTax(n, c.taxRate(b.dataset.tax, date.value || today()))); conv(); toast(`Đã cộng thuế ${b.textContent.replace('+', '')}`); }
      if ('del' in b.dataset) { const i = S.tx.indexOf(old); S.tx.splice(i, 1); save(); d.close(); refresh(); toast('Đã xoá.', 'Hoàn tác', () => { S.tx.push(old); save(); refresh(); }); } });
    $('form', d).onsubmit = e => { e.preventDefault(); const n = c.parseNum(a.value), amt = cur === 'vnd' ? Math.round(n / useRate) : n;
      if (!amt) { const p = $('.err', d); p.textContent = n ? 'Số tiền nhỏ hơn 1 yên.' : 'Nhập số tiền trước khi lưu.'; p.hidden = false; return a.focus(); }
      const v = { type, amt, cat, date: date.value, pay: $('#pay', d).value, note: $('#note', d).value.trim(), rate: old?.rate || +rate().toFixed(4), orig: cur === 'vnd' ? n : undefined };
      if (old) Object.assign(old, v); else S.tx.push({ id: c.uid(), ...v });
      S.settings.lastPay = v.pay; if (save()) { d.close(); refresh(); toast(old ? 'Đã lưu thay đổi.' : `Đã ghi ${type === 'in' ? 'thu' : 'chi'} ${c.yen(amt)}.`); } };
    draw(); setTimeout(() => a.focus(), 50);
  });
}
export function editBudget() {
  form('Ngân sách mỗi tháng', [['total', 'Tổng chi tối đa mỗi tháng (yên), gồm cả tiền nhà', 'money', S.budget.total || ''], ...Object.entries(CATS).map(([k, x]) => ['c_' + k, `${x.n}, hạn mức nếu muốn`, 'money', S.budget.cats[k] || ''])], v => {
    S.budget = { total: v.total, cats: Object.fromEntries(Object.keys(CATS).filter(k => v['c_' + k]).map(k => [k, v['c_' + k]])) }; save(); refresh();
  });
}
