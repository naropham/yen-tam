// Logic thuần, không đụng DOM. Có test trong tests/core.test.mjs
export const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return ymd(d); };
export const daysInMonth = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
export const addMonths = (ym, n) => { const [y, m] = ym.split('-').map(Number); return ymd(new Date(y, m - 1 + n, 1)).slice(0, 7); };
export const dayDiff = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5);
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fold = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC').trim();

const nf = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
export const num = n => nf.format(Math.round(n));
export const yen = n => (n < 0 ? '−' : '') + '¥' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(Math.abs(n)));
export const vnd = n => num(n) + ' ₫';
export const vndShort = n => {
  const a = Math.abs(n), f = (v, d) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: d }).format(v);
  if (a >= 999.5e6) return f(n / 1e9, 2) + ' tỷ ₫';
  if (a >= 999.5e3) return f(n / 1e6, a < 1e7 ? 2 : 1) + ' triệu ₫';
  if (a >= 1000) return f(n / 1e3, 0) + ' nghìn ₫';
  return num(n) + ' ₫';
};
export const parseNum = s => { const d = String(s ?? '').replace(/[^\d]/g, ''); return d ? Number(d) : 0; };

/** Thuế suất theo ngày. Thực phẩm 8%, giảm còn 1% từ 01/04/2027 đến 31/03/2029. */
export const taxRate = (kind, day) => kind !== 'food' ? 0.10 : (day >= '2027-04-01' && day <= '2029-03-31') ? 0.01 : 0.08;
/** Giá gồm thuế, làm tròn xuống như đa số cửa hàng. Tính bằng số nguyên để tránh lỗi số thực. */
export const withTax = (amt, rate) => Math.floor(amt * (100 + Math.round(rate * 100)) / 100);

export const sum = (a, f = x => x) => a.reduce((s, x) => s + f(x), 0);
export const monthTx = (tx, ym) => tx.filter(t => t.date.startsWith(ym));
export function totals(tx) {
  const r = { in: 0, out: 0, cats: {} };
  for (const t of tx) if (t.type === 'in') r.in += t.amt; else { r.out += t.amt; r.cats[t.cat] = (r.cats[t.cat] || 0) + t.amt; }
  return r;
}

const clampDay = (ym, day) => `${ym}-${pad(Math.min(day, daysInMonth(ym)))}`;
/** Các ngày một khoản cố định cần ghi sổ: sau `last` cho tới `today`. */
export function dueDates(r, today) {
  const out = [];
  for (let ym = r.last.slice(0, 7); ym <= today.slice(0, 7); ym = addMonths(ym, 1)) {
    const d = clampDay(ym, r.day);
    if (d > r.last && d <= today) out.push(d);
  }
  return out;
}
/** Khoản cố định còn phải trả trong tháng này. */
export const upcoming = (recurring, today) => recurring.filter(r => r.type === 'out' && clampDay(today.slice(0, 7), r.day) > today)
  .map(r => ({ ...r, date: clampDay(today.slice(0, 7), r.day) }));

/** Hôm nay còn tiêu được bao nhiêu mà vẫn trong ngân sách tháng. */
export function safeToday(tx, budget, recurring, today) {
  const ym = today.slice(0, 7), out = monthTx(tx, ym).filter(t => t.type === 'out');
  const before = sum(out.filter(t => t.date < today), t => t.amt);
  const todaySpent = sum(out.filter(t => t.date === today && !t.rec), t => t.amt);
  const fixedToday = sum(out.filter(t => t.date === today && t.rec), t => t.amt);
  const later = sum(out.filter(t => t.date > today), t => t.amt);
  const reserved = sum(upcoming(recurring, today), r => r.amt) + later;
  const daysLeft = daysInMonth(ym) - Number(today.slice(8)) + 1;
  const pool = budget - before - fixedToday - reserved;
  const perDay = Math.floor(pool / daysLeft);
  return { perDay, left: perDay - todaySpent, todaySpent, reserved, daysLeft, remaining: budget - before - fixedToday - todaySpent };
}

// ---- Ca làm thêm ----
/** Chia số giờ của ca theo từng ngày (ca qua đêm tính cho cả hai ngày). */
export function shiftDays(s) {
  const a = new Date(s.start), b = new Date(s.end), total = (b - a) / 36e5;
  if (!(total > 0)) return {};
  const work = Math.max(0, total - (s.brk || 0) / 60), out = {};
  for (let c = a; c < b;) {
    const next = new Date(c.getFullYear(), c.getMonth(), c.getDate() + 1), e = next < b ? next : b;
    out[ymd(c)] = (e - c) / 36e5 * work / total;
    c = e;
  }
  return out;
}
export function shiftPay(s) {
  const a = new Date(s.start), b = new Date(s.end), total = (b - a) / 6e4;
  if (!(total > 0)) return { hours: 0, night: 0, pay: 0 };
  let night = 0;
  for (let c = a.getTime(); c < b.getTime(); c += 6e4) { const h = new Date(c).getHours(); if (h >= 22 || h < 5) night++; }
  const ratio = Math.max(0, total - (s.brk || 0)) / total, hours = total * ratio / 60, nh = night * ratio / 60;
  return { hours, night: nh, pay: Math.round(hours * s.wage + nh * s.wage * 0.25) };
}
export function hoursByDay(shifts) {
  const m = {};
  for (const s of shifts) for (const [d, h] of Object.entries(shiftDays(s))) m[d] = (m[d] || 0) + h;
  return m;
}
export const inVacation = (day, vac) => vac.some(v => day >= v.from && day <= v.to);
/** Tổng giờ trong 7 ngày kết thúc tại `end`. */
export const weekHours = (byDay, end) => { let t = 0; for (let i = 0; i < 7; i++) t += byDay[addDays(end, -i)] || 0; return t; };
/** Tìm các cửa sổ 7 ngày vượt 28 giờ, và ngày nghỉ dài vượt 8 giờ. */
export function workWarnings(byDay, vac) {
  const w = [], EPS = 0.01, ends = new Set();
  for (const d of Object.keys(byDay)) for (let i = 0; i < 7; i++) ends.add(addDays(d, i));
  for (const e of [...ends].sort()) {
    const allVac = Array.from({ length: 7 }, (_, i) => addDays(e, -i)).every(d => inVacation(d, vac));
    const h = weekHours(byDay, e);
    if (!allVac && h > 28 + EPS) w.push({ type: 'week', from: addDays(e, -6), to: e, h });
  }
  for (const [d, h] of Object.entries(byDay)) if (inVacation(d, vac) && h > 8 + EPS) w.push({ type: 'day', from: d, to: d, h });
  return w;
}

// ---- Bản đồ ----
export function distance(a, b, c, d) {
  const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(x));
}
export const fmtDist = m => m < 995 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(m < 9950 ? 1 : 0).replace('.', ',') + ' km';
export const fmtMin = s => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? m + ' phút' : `${Math.floor(m / 60)} giờ ${m % 60 ? m % 60 + ' phút' : ''}`.trim(); };
export function bearing(a, b, c, d) {
  const r = Math.PI / 180, y = Math.sin((d - b) * r) * Math.cos(c * r), x = Math.cos(a * r) * Math.sin(c * r) - Math.sin(a * r) * Math.cos(c * r) * Math.cos((d - b) * r);
  return ['bắc', 'đông bắc', 'đông', 'đông nam', 'nam', 'tây nam', 'tây', 'tây bắc'][Math.round(((Math.atan2(y, x) / r + 360) % 360) / 45) % 8];
}
/** Mở cửa lúc `now`? true/false, hoặc null nếu lịch quá phức tạp để đọc chắc chắn. */
export function isOpen(oh, now) {
  if (!oh) return null;
  if (oh.trim() === '24/7') return true;
  const D = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const at = day => {
    let res = null;
    for (const rule of oh.split(';').map(x => x.trim()).filter(Boolean)) {
      if (/^PH( off)?$/.test(rule)) continue;
      const m = rule.match(/^(?:((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?,? ?)+) )?((?:\d\d?:\d\d-\d\d?:\d\d)(?:, ?\d\d?:\d\d-\d\d?:\d\d)*|off)$/);
      if (!m) return undefined;
      const hit = !m[1] || m[1].split(',').some(p => {
        const [a, b] = p.trim().split('-').map(x => D.indexOf(x));
        if (a < 0) return false;
        return b === undefined ? a === day : a <= b ? day >= a && day <= b : day >= a || day <= b;
      });
      if (hit) res = m[2] === 'off' ? [] : m[2].split(',').map(r => r.trim().split('-').map(t => { const [h, n] = t.split(':').map(Number); return h * 60 + n; }));
    }
    return res || [];
  };
  const mins = now.getHours() * 60 + now.getMinutes(), t = at(now.getDay()), y = at((now.getDay() + 6) % 7);
  if (t === undefined || y === undefined) return null;
  const over = ([a, b]) => b <= a ? b + 1440 : b;
  return t.some(r => mins >= r[0] && mins < over(r)) || y.some(r => mins + 1440 < over(r));
}

export function searchItems(items, q) {
  const f = fold(q); if (!f) return [];
  const score = it => {
    if (it.ja.includes(q.trim())) return 90;
    let best = 0;
    for (const k of [...it.kw, ...fold(it.n).split(/, |: /)]) {
      let s = 0;
      if (k === f) s = 100;
      else if (new RegExp(`(^| )${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( |$)`).test(k)) s = 70;
      else if (` ${f} `.includes(` ${k} `)) s = 50 + Math.min(k.length, 20) - (k.length < 3 ? 20 : 0);
      else if (f.length > 1 && k.startsWith(f)) s = 40;
      best = Math.max(best, s);
    }
    return best;
  };
  return items.map(it => ({ it, s: score(it) })).filter(x => x.s).sort((a, b) => b.s - a.s).map(x => x.it);
}

// ---- Xuất dữ liệu ----
export function toCSV(tx, cats, pays) {
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s) && !/^-?\d+$/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = [['Ngày', 'Loại', 'Danh mục', 'Số tiền (JPY)', 'Tiền gốc', 'Tỷ giá lúc ghi', 'Thanh toán', 'Ghi chú']];
  for (const t of [...tx].sort((a, b) => a.date.localeCompare(b.date))) rows.push([t.date, t.type === 'in' ? 'Thu' : 'Chi', cats[t.cat]?.n || t.cat, t.amt, t.orig ? `${t.orig} VND` : '', t.rate ? t.rate.toFixed(2) : '', pays[t.pay] || '', t.note]);
  return '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n');
}
const DAY = /^\d{4}-\d\d-\d\d$/;
/** Kiểm tra và làm sạch file sao lưu. Ném lỗi nếu không phải file của app. */
/** Nhắc sao lưu khi đã có từ 10 khoản và 30 ngày chưa xuất file */
export function needsBackup(tx, last, today) {
  if (tx.length < 10) return false;
  const from = last || tx.reduce((m, t) => t.date < m ? t.date : m, today);
  return dayDiff(from, today) >= 30;
}
/** Mức dùng app để người dùng tự gửi kèm góp ý. Bỏ qua khoản tự ghi. */
export function usage(tx, today) {
  const own = tx.filter(t => !t.rec), d = own.filter(t => { const n = dayDiff(t.date, today); return n >= 0 && n < 28; });
  return { count: own.length, days: new Set(d.map(t => t.date)).size };
}
export function cleanBackup(o, base) {
  if (!o || o.app !== 'yen-tam' || !Array.isArray(o.data?.tx)) throw new Error('File này không phải bản sao lưu của app.');
  const d = o.data, S = (v, n = 200) => String(v ?? '').slice(0, n), N = v => Number.isFinite(+v) ? Math.max(0, +v) : 0;
  const arr = (a, f) => (Array.isArray(a) ? a : []).filter(x => x && typeof x === 'object').map(f).filter(Boolean);
  const id = x => /^[\w-]{1,40}$/.test(x.id) ? x.id : uid();
  const day = v => DAY.test(v) ? v : null;
  const dt = v => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v) ? v : null;
  const cats = {}; for (const [k, v] of Object.entries(d.budget?.cats || {})) if (/^\w+$/.test(k) && N(v)) cats[k] = N(v);
  return { ...structuredClone(base),
    tx: arr(d.tx, t => day(t.date) && { id: id(t), type: t.type === 'in' ? 'in' : 'out', amt: Math.round(N(t.amt)), cat: S(t.cat, 20).replace(/\W/g, ''), date: t.date, pay: S(t.pay, 10).replace(/\W/g, ''), note: S(t.note), ...(N(t.orig) && { orig: N(t.orig) }), ...(N(t.rate) && { rate: N(t.rate) }), ...(t.rec && { rec: S(t.rec, 40).replace(/[^\w-]/g, '') }) }),
    budget: { total: N(d.budget?.total), cats },
    recurring: arr(d.recurring, r => day(r.last) && { id: id(r), name: S(r.name), type: r.type === 'in' ? 'in' : 'out', amt: Math.round(N(r.amt)), cat: S(r.cat, 20).replace(/\W/g, ''), pay: S(r.pay, 10).replace(/\W/g, ''), day: Math.min(31, Math.max(1, Math.round(N(r.day)))), last: r.last }),
    shifts: arr(d.shifts, s => dt(s.start) && dt(s.end) && { id: id(s), start: s.start, end: s.end, brk: N(s.brk), wage: N(s.wage), place: S(s.place), booked: !!s.booked }),
    vacations: arr(d.vacations, v => day(v.from) && day(v.to) && { id: id(v), from: v.from, to: v.to }),
    goals: arr(d.goals, g => ({ id: id(g), name: S(g.name), target: N(g.target), saved: N(g.saved), date: day(g.date) || '' })),
    list: arr(d.list, l => ({ id: id(l), name: S(l.name), done: !!l.done })),
    reminders: arr(d.reminders, r => day(r.date) && { id: id(r), name: S(r.name), date: r.date }),
  };
}
