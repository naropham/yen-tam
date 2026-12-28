import { ymd, uid, dueDates, cleanBackup } from './core.js';
import { CATS, INCATS } from './data.js';
const KEY = 'yen-tam:v1', RKEY = 'yen-tam:rate';
const BASE = { tx: [], budget: { total: 0, cats: {} }, recurring: [], shifts: [], vacations: [], goals: [], list: [], reminders: [], settings: { theme: 'auto', manualRate: 0, lastPay: 'cash', lastBackup: '', guideOff: false } };
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const load = () => { const s = read(KEY, {}); return { ...structuredClone(BASE), ...s, settings: { ...BASE.settings, ...s.settings }, budget: { ...structuredClone(BASE.budget), ...s.budget } }; };
export const S = load();
export const today = () => ymd(new Date());
export const allCats = { ...CATS, ...INCATS };
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch { alert('Không lưu được dữ liệu vì bộ nhớ trình duyệt đã đầy hoặc bị chặn. Hãy xuất bản sao lưu trong Cài đặt.'); return false; }
}
// Mở app ở hai tab: nhận dữ liệu mới từ tab kia
export const onExternal = fn => addEventListener('storage', e => { if (e.key === KEY) { Object.assign(S, load()); fn(); } });
export function postRecurring() {
  const t = today(); let n = 0;
  for (const r of S.recurring) for (const d of dueDates(r, t)) { S.tx.push({ id: uid(), type: r.type, amt: r.amt, cat: r.cat, date: d, pay: r.pay || 'bank', note: r.name, rec: r.id }); r.last = d; n++; }
  if (n) save(); return n;
}
export const exportBackup = () => JSON.stringify({ app: 'yen-tam', version: 1, date: today(), data: { ...S, settings: undefined } }, null, 1);
export function importBackup(text) { let o; try { o = JSON.parse(text); } catch { throw new Error('Không đọc được file. Hãy chọn đúng file .json đã xuất từ app.'); } const d = cleanBackup(o, BASE); d.settings = S.settings; Object.assign(S, d); return save(); }
export function wipe() { Object.assign(S, structuredClone(BASE)); try { localStorage.removeItem('yen-tam:loc'); } catch {} save(); }

// ---- Tỷ giá ----
export const R = read(RKEY, null) || { v: 160.06, at: '2026-12-28', got: 0, src: 'tỷ giá mẫu', hist: {} };
export const rate = () => S.settings.manualRate || R.v;
const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(9000), cache: 'no-store' }); if (!r.ok) throw 0; return r.json(); };
const CDN = d => [`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/jpy.min.json`, `https://${d}.currency-api.pages.dev/v1/currencies/jpy.min.json`];
const cdn = async d => { for (const u of CDN(d)) try { return await get(u); } catch {} throw 0; };
const ok = v => v > 50 && v < 600;
export async function refreshRate(force) {
  if (!force && Date.now() - R.got < 3 * 36e5) return true;
  for (const f of [
    async () => { const j = await get('https://open.er-api.com/v6/latest/JPY'); return { v: j.rates.VND, at: ymd(new Date(j.time_last_update_unix * 1000)), src: 'ExchangeRate-API' }; },
    async () => { const j = await cdn('latest'); return { v: j.jpy.vnd, at: j.date, src: 'currency-api' }; } ]) {
    try { const n = await f(); if (!ok(n.v)) continue; Object.assign(R, n, { got: Date.now() }); saveRate(); return true; } catch {}
  }
  return false;
}
const saveRate = () => { try { localStorage.setItem(RKEY, JSON.stringify(R)); } catch {} };
/** 30 ngày gần đây, mỗi 3 ngày một điểm. Ngày cũ không đổi nên chỉ tải một lần. */
export async function loadHistory() {
  const days = Array.from({ length: 11 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 1 - (10 - i) * 3); return ymd(d); });
  await Promise.all(days.filter(d => !R.hist[d]).map(async d => { try { const j = await cdn(d); if (ok(j.jpy.vnd)) R.hist[d] = j.jpy.vnd; } catch {} }));
  for (const k of Object.keys(R.hist).sort().slice(0, -60)) delete R.hist[k];
  saveRate();
  return Object.entries(R.hist).filter(([d]) => d >= days[0]).sort();
}
