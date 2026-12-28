import * as c from './core.js';
import { ITEMS, TYPES, CHAINS, AREAS } from './data.js';
import { S, today } from './store.js';
import { $, $$, icon, toast, sheet, speak, art, cat } from './ui.js';
import { editTx } from './money.js';

const ST = { 'Shinjuku': [35.6922, 139.7006], 'Shin-Okubo': [35.7013, 139.7002], 'Takadanobaba': [35.7126, 139.7039], 'Ikebukuro': [35.7281, 139.711], 'Otsuka': [35.7317, 139.7286], 'Sugamo': [35.7334, 139.7394], 'Oji': [35.7523, 139.7383], 'Akabane': [35.7781, 139.7207], 'Nippori': [35.7284, 139.771], 'Ueno': [35.7134, 139.7765], 'Akihabara': [35.6988, 139.7743], 'Asakusa': [35.712, 139.7984], 'Kita-Senju': [35.7495, 139.8051], 'Kinshicho': [35.6963, 139.815], 'Kameido': [35.6973, 139.8267], 'Koiwa': [35.7332, 139.8818], 'Kasai': [35.6636, 139.8727], 'Tokyo': [35.6813, 139.7667], 'Iidabashi': [35.7008, 139.744], 'Jimbocho': [35.695, 139.7583], 'Shimbashi': [35.6654, 139.7598], 'Shinagawa': [35.6281, 139.738], 'Kamata': [35.5624, 139.716], 'Meguro': [35.6325, 139.7158], 'Shibuya': [35.6581, 139.7018], 'Shimokitazawa': [35.6611, 139.6668], 'Toyosu': [35.6537, 139.7954], 'Nakano': [35.7058, 139.6655], 'Koenji': [35.7053, 139.65], 'Mitaka': [35.7027, 139.5609], 'Kichijoji': [35.7031, 139.5802], 'Tachikawa': [35.698, 139.4136], 'Hachioji': [35.6554, 139.3395], 'Machida': [35.544, 139.4451] };
const LK = 'yen-tam:loc';
let loc = { n: 'ga Shinjuku', lat: 35.6922, lon: 139.7006, def: true }; try { loc = JSON.parse(localStorage.getItem(LK)) || loc; } catch {}
let q = '', item = null, res = [], sort = 'best', token = 0, map, layer, routeLayer, me, SHOPS = [], live = '', root, route = null;
const chainRe = Object.entries(CHAINS).map(([k, v]) => [k, new RegExp(v.re, 'i')]);
const chainOf = n => chainRe.find(([, r]) => r.test(n || ''))?.[0];

export const setQuery = v => { q = v; };
export const view = () => `<div class="shop"><div class="shop-side"><h1 class="h-art">${art('bag')}Mua ở đâu?</h1>
  <form id="sf" class="search" role="search">${icon('search')}<input id="sq" type="search" placeholder="Ví dụ: nồi cơm điện" value="${c.esc(q)}" aria-label="Bạn cần mua gì" autocomplete="off" enterkeyhint="search"><button class="btn primary sm">Tìm</button></form>
  <button class="loc" id="locb">${icon('aim')}<span id="loct"></span><em>Đổi</em></button><div id="out"></div></div>
  <div class="map-wrap"><div id="map" aria-label="Bản đồ cửa hàng"></div><p id="mapmsg" class="mapmsg" hidden></p></div></div>`;

export async function mount(r) {
  root = r; $('#sf', r).onsubmit = e => { e.preventDefault(); $('#sq', r).blur(); search($('#sq', r).value); }; $('#locb', r).onclick = pickLoc;
  $('#sq', r).oninput = e => { if (!e.target.value) { q = ''; item = null; res = []; token++; clearRoute(); draw(); } };
  $('#out', r).onclick = e => { const b = e.target.closest('[data-i],[data-s],[data-sort],[data-area],[data-retry]'); if (!b) return;
    if (b.dataset.i) search(ITEMS[b.dataset.i].n, ITEMS[b.dataset.i]); if (b.dataset.s) detail(res[b.dataset.s]); if (b.dataset.sort) { sort = b.dataset.sort; order(); draw(); }
    if (b.dataset.area) detail(area(AREAS[b.dataset.area])); if ('retry' in b.dataset) search(q, item); };
  if (!SHOPS.length) SHOPS = (await import('./shops.js')).SHOPS;
  if (root !== r || !r.isConnected) return;
  draw(); await initMap(r); if (q && !res.length) search(q); else markers();
  if (loc.def && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then(p => p.state === 'granted' && root?.isConnected && locate(true)).catch(() => {});
}
export function unmount() { map?.remove(); map = layer = routeLayer = me = null; root = null; token++; }

async function initMap(r) {
  if (!window.L) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/leaflet/leaflet.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  if (root !== r || map) return;
  L.Icon.Default.imagePath = 'vendor/leaflet/images/';
  map = L.map('map', { zoomControl: false }).setView([loc.lat, loc.lon], 15); L.control.zoom({ position: 'topright', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
  map.attributionControl.setPrefix('');
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, crossOrigin: true, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
  const msg = $('#mapmsg', r); let bad = 0;
  tiles.on('tileerror', () => { if (++bad > 2) { msg.textContent = 'Không tải được nền bản đồ khi mất mạng. Danh sách và khoảng cách vẫn dùng được.'; msg.hidden = false; } }).on('tileload', () => { bad = 0; msg.hidden = true; });
  layer = L.layerGroup().addTo(map); routeLayer = L.layerGroup().addTo(map); pin();
  map.on('contextmenu', e => setLoc({ n: 'điểm bạn chọn trên bản đồ', lat: e.latlng.lat, lon: e.latlng.lng }));
}
function pin() { if (!map) return; me?.remove(); me = L.marker([loc.lat, loc.lon], { icon: L.divIcon({ className: 'me', html: cat('ok').replace('0 0 210 226', '22 8 156 142'), iconSize: [44, 40] }), title: 'Vị trí của bạn', zIndexOffset: 1000 }).addTo(map); }

function setLoc(l) { loc = l; try { localStorage.setItem(LK, JSON.stringify({ ...l, n: l.gps ? 'vị trí đã lưu lần trước' : l.n, gps: false })); } catch {} clearRoute(); pin(); map?.setView([l.lat, l.lon], 15); item || q ? search(q, item) : draw(); }
function locate(quiet) {
  if (!navigator.geolocation) return toast('Thiết bị này không hỗ trợ định vị. Hãy chọn một ga gần bạn.');
  if (!quiet) toast('Đang tìm vị trí của bạn…');
  navigator.geolocation.getCurrentPosition(p => { setLoc({ n: 'vị trí hiện tại', lat: p.coords.latitude, lon: p.coords.longitude, gps: true }); if (!quiet) toast(`Đã có vị trí, sai số khoảng ${c.fmtDist(p.coords.accuracy)}.`); },
    e => quiet || toast(e.code === 1 ? 'Bạn chưa cho phép định vị. Bật lại trong cài đặt trình duyệt, hoặc chọn một ga.' : 'Chưa lấy được vị trí. Ra chỗ thoáng rồi thử lại, hoặc chọn một ga.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}
function pickLoc() {
  sheet('Bạn đang ở đâu?', `<div class="stack"><button class="btn primary" id="gps">${icon('aim')}Dùng vị trí hiện tại</button><form class="search" id="lf">${icon('search')}<input type="search" placeholder="Tìm ga, trường, địa chỉ" aria-label="Tìm địa điểm"><button class="btn sm">Tìm</button></form><div id="lr"></div><p class="muted small">Hoặc chọn ga gần bạn. Trên bản đồ, nhấn giữ để đặt vị trí.</p><div class="chips wrap">${Object.keys(ST).map(s => `<button class="chip" data-st="${s}">${s}</button>`).join('')}</div></div>`, d => {
    $('#gps', d).onclick = () => { d.close(); locate(); };
    $$('[data-st]', d).forEach(b => b.onclick = () => { d.close(); const [lat, lon] = ST[b.dataset.st]; setLoc({ n: 'ga ' + b.dataset.st, lat, lon }); });
    $('#lf', d).onsubmit = async e => { e.preventDefault(); const v = $('input', e.target).value.trim(), o = $('#lr', d); if (!v) return; o.innerHTML = '<p class="muted">Đang tìm…</p>';
      try { const j = await (await fetch(`https://photon.komoot.io/api/?limit=6&lat=35.69&lon=139.73&q=${encodeURIComponent(v)}`, { signal: AbortSignal.timeout(9000) })).json();
        o.innerHTML = j.features.map((f, i) => `<button class="pick" data-f="${i}"><b>${c.esc(f.properties.name || f.properties.street || v)}</b><small>${c.esc([f.properties.district, f.properties.city, f.properties.state].filter(Boolean).join(', '))}</small></button>`).join('') || '<p class="muted">Không thấy. Thử tên tiếng Nhật hoặc tên ga gần đó.</p>';
        $$('[data-f]', o).forEach(b => b.onclick = () => { const f = j.features[b.dataset.f]; d.close(); setLoc({ n: f.properties.name || v, lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] }); });
      } catch { o.innerHTML = '<p class="err">Chưa tìm được địa điểm. Kiểm tra mạng hoặc chọn một ga bên dưới.</p>'; } };
  });
}

const mk = (name, lat, lon, chain, type, oh, extra = {}) => ({ name, lat, lon, chain, type, oh, dist: c.distance(loc.lat, loc.lon, lat, lon), ...extra });
const area = a => mk(a.n, a.lat, a.lon, null, 'mall', '', { area: a });
const rec = r => item?.chains.includes(r.chain);
const weight = r => (r.dist + 200) * (rec(r) ? .6 + item.chains.indexOf(r.chain) * .03 : 1) * (item && !rec(r) && item.types.indexOf(r.type) > 0 ? 1.3 : 1);
function order() { res.sort((a, b) => sort === 'near' ? a.dist - b.dist : weight(a) - weight(b)); }
function merge(list) { for (const r of list) if (!res.some(x => c.distance(x.lat, x.lon, r.lat, r.lon) < 70 && (x.chain ? x.chain === r.chain : x.name === r.name))) res.push(r); order(); res = res.slice(0, 60); }

async function search(text, it) {
  text = text.trim(); if (!text) return $('#sq', root)?.focus();
  q = text; item = it || c.searchItems(ITEMS, text)[0] || null; res = []; const my = ++token; clearRoute();
  const inp = $('#sq', root); if (inp) inp.value = text;
  const byName = chainOf(text) || Object.keys(CHAINS).find(k => c.fold(text).length > 1 && c.fold(CHAINS[k].n).split(/ \/ /).some(n => n.includes(c.fold(text)) || c.fold(text).includes(n)));
  if (byName) item = null;
  merge(SHOPS.filter(s => byName ? s[0] === byName : item && (item.chains.includes(s[0]) || item.types.includes(CHAINS[s[0]].t))).map(s => mk(s[1], s[2], s[3], s[0], CHAINS[s[0]].t, s[4])).filter(r => r.dist < 25000).sort((a, b) => a.dist - b.dist).slice(0, 80));
  live = navigator.onLine ? 'load' : 'off'; draw(); markers(true);
  if (live === 'off') return;
  try {
    const safe = text.replace(/["\\\n]/g, '').replace(/[.*+?^${}()|[\]]/g, '.');
    const sel = byName ? [`["shop"]["name"~"${CHAINS[byName].re.replace(/\^|\$/g, '')}",i]`] : item ? [...new Set(item.types.slice(0, 3).flatMap(t => TYPES[t].q))] : [`["shop"]["name"~"${safe}",i]`, `["shop"]["name:en"~"${safe}",i]`];
    let got = [];
    for (const rad of item ? [700, 2500] : [3000]) { got = await overpass(sel, rad); if (my !== token) return; if (got.length >= 8) break; }
    merge(got.map(e => { const t = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon, nm = t.name || t.brand; if (!nm || lat == null) return null;
      const ch = chainOf(nm) || chainOf(t.brand); return mk(t.branch && !nm.includes(t.branch) ? `${nm} ${t.branch}` : nm, lat, lon, ch, ch ? CHAINS[ch].t : typeOf(t), t.opening_hours, { en: t['name:en'], web: /^https?:\/\//.test(t.website || '') ? t.website : '' }); }).filter(Boolean));
    live = 'ok';
  } catch { if (my !== token) return; live = 'fail'; }
  draw(); markers(true);
}
function typeOf(t) {
  if (/ベトナム|アジア|ハラル|Viet|Việt|Asia|Halal/i.test(t.name || '')) return 'asian';
  const m = { convenience: 'conv', supermarket: 'super', chemist: 'drug', variety_store: 'hundred', furniture: 'furniture', houseware: 'kitchen', kitchen: 'kitchen', interior_decoration: 'furniture', bed: 'furniture', electronics: 'electro', computer: 'electro', camera: 'electro', hifi: 'electro', clothes: 'clothes', shoes: 'shoes', books: 'books', second_hand: 'used', charity: 'used', doityourself: 'diy', hardware: 'diy', mall: 'mall', department_store: 'mall', sports: 'sport', outdoor: 'sport', stationery: 'paper', optician: 'glasses', bicycle: 'bike', mobile_phone: 'mobile' };
  return m[t.shop] || (t.amenity === 'pharmacy' ? 'drug' : item?.types[0] || 'mall');
}
async function overpass(sel, rad) {
  const at = `(around:${rad},${loc.lat.toFixed(4)},${loc.lon.toFixed(4)})`, body = new URLSearchParams({ data: `[out:json][timeout:15];(${sel.map(s => `nwr${s}${at};`).join('')});out center tags 500;` });
  let err; for (const h of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter']) try {
    const r = await fetch(h, { method: 'POST', body, signal: AbortSignal.timeout(14000) }); if (!r.ok) throw new Error(r.status); return (await r.json()).elements; } catch (e) { err = e; }
  throw err;
}

const taxLine = () => { const f = Math.round(c.taxRate('food', today()) * 100); return item?.tax === 'food' ? `Thuế ${f}% khi mang về, 10% với đồ có cồn hoặc ăn tại chỗ` : item?.tax === 'mix' ? `Thuế ${f}% với đồ ăn, 10% với món khác` : 'Thuế 10%'; };
function draw() {
  if (!root) return; $('#loct', root).textContent = 'Tính từ ' + loc.n; const o = $('#out', root);
  if (!q) { const pend = S.list.filter(l => !l.done);
    o.innerHTML = `${pend.length ? `<h2>Trong danh sách cần mua</h2><div class="chips wrap">${pend.map(l => `<a class="chip" href="#/shop?q=${encodeURIComponent(l.name)}">${c.esc(l.name)}</a>`).join('')}</div>` : ''}<h2>Hay tìm</h2><div class="chips wrap">${ITEMS.map((i, n) => `<button class="chip" data-i="${n}">${i.n}</button>`).join('')}</div>
    <h2>Khu mua sắm nên biết</h2>${AREAS.map((a, i) => ({ a, i, d: c.distance(loc.lat, loc.lon, a.lat, a.lon) })).sort((x, y) => x.d - y.d).map(({ a, i, d }) => `<button class="place" data-area="${i}"><span class="tx-main"><b>${a.n}</b><small>${a.d}</small></span><span class="dist">${c.fmtDist(d)}</span></button>`).join('')}`; return; }
  const top = item ? item.chains.map(k => CHAINS[k]) : [];
  o.innerHTML = `${item ? `<section class="tipbox"><h2>${item.n} <span lang="ja">${item.ja}</span></h2><p>${item.tip}</p><p class="taxline">${taxLine()}</p>${top.length ? `<details><summary>Nên thử ${top.slice(0, 3).map(x => x.n).join(', ')}</summary><ul>${top.map(x => `<li><b>${x.n}</b> <span class="tier" title="Mức giá">${'¥'.repeat(x.tier)}</span> ${x.why}${x.note ? ' ' + x.note : ''}</li>`).join('')}</ul></details>` : ''}</section>` : ''}
  <div class="res-head"><b>${res.length ? `${res.length} nơi quanh ${loc.gps ? 'bạn' : loc.n}` : live === 'load' ? 'Đang tìm…' : 'Không thấy cửa hàng nào gần đây'}</b><span class="seg sm" role="group" aria-label="Sắp xếp"><button data-sort="best" aria-pressed="${sort === 'best'}">Đề xuất</button><button data-sort="near" aria-pressed="${sort === 'near'}">Gần nhất</button></span></div>
  <p class="muted small" role="status">${{ load: 'Đang tìm thêm cửa hàng quanh đây…', off: 'Đang ngoại tuyến: chỉ hiện các chuỗi đã lưu sẵn ở Tokyo.', fail: 'Chưa tải được dữ liệu trực tuyến, đang hiện các chuỗi đã lưu sẵn. <button class="link" data-retry>Thử lại</button>', ok: res.length ? 'Khoảng cách tính theo đường chim bay. Chạm vào cửa hàng để xem đường đi.' : 'Thử từ ngắn hơn, ví dụ “nồi” hoặc “áo”, hoặc đổi vị trí. Bạn cũng có thể tìm trên Google Maps bên dưới.' }[live] || ''}</p>
  ${res.map((r, i) => { const op = c.isOpen(r.oh, new Date()); return `<button class="place" data-s="${i}"><span class="n">${i + 1}</span><span class="tx-main"><b>${c.esc(r.name)}</b><small>${rec(r) ? '<span class="good">Nên thử</span> · ' : ''}${r.chain && !c.fold(r.name).includes(c.fold(CHAINS[r.chain].n)) ? CHAINS[r.chain].n + ' · ' : ''}${TYPES[r.type].n}${op === true ? ' · đang mở' : op === false ? ' · <span class="neg">đang đóng</span>' : ''}</small></span><span class="dist">${c.fmtDist(r.dist)}<small>${r.dist < 3000 ? 'bộ ~' + c.fmtMin(r.dist * 1.3 / 1.25) : 'nên đi tàu'}</small></span></button>`; }).join('')}
  <a class="btn block" target="_blank" rel="noopener" href="https://www.google.com/maps/search/${encodeURIComponent(item?.ja.split('・')[0] || q)}/@${loc.lat},${loc.lon},15z">${icon('out')}Tìm thêm trên Google Maps</a>`;
}
function markers(fit) {
  if (!map) return; layer.clearLayers();
  const list = q ? res : AREAS.map(area);
  list.forEach((r, i) => L.marker([r.lat, r.lon], { icon: L.divIcon({ className: 'pin' + (rec(r) ? ' rec' : ''), html: q ? i + 1 : '', iconSize: [28, 28] }), title: r.name, zIndexOffset: -i }).on('click', () => detail(r)).addTo(layer));
  if (fit && list.length) map.fitBounds(L.latLngBounds([[loc.lat, loc.lon], ...list.slice(0, 8).map(r => [r.lat, r.lon])]), { padding: [36, 36], maxZoom: 17, animate: false });
}
function clearRoute() { route = null; routeLayer?.clearLayers(); }
const gm = (r, m) => `https://www.google.com/maps/dir/?api=1&origin=${loc.lat},${loc.lon}&destination=${r.lat},${r.lon}&travelmode=${m}`;

function detail(r) {
  const t = TYPES[r.type], ch = CHAINS[r.chain], op = c.isOpen(r.oh, new Date()), far = r.dist > 2500;
  const ask = item ? `すみません、${item.ja.split('・')[0]}はどこにありますか？` : 'すみません、これはどこにありますか？';
  sheet(r.name, `<div class="stack detail">
    <p>${r.area ? r.area.d : ch ? `<b>${ch.n}</b> <span class="tier">${'¥'.repeat(ch.tier)}</span> ${ch.why}${ch.note ? ' ' + ch.note : ''}` : t.n + (r.en ? ` · ${c.esc(r.en)}` : '')}</p>
    <div class="fact"><b>${c.fmtDist(r.dist)}</b> về phía ${c.bearing(loc.lat, loc.lon, r.lat, r.lon)}, tính từ ${c.esc(loc.n)}</div>
    ${r.oh ? `<p class="small ${op === false ? 'neg' : 'muted'}">${op === true ? 'Đang mở cửa. ' : op === false ? 'Đang đóng cửa. ' : ''}Giờ: <span translate="no">${c.esc(r.oh)}</span></p>` : '<p class="small muted">Chưa có giờ mở cửa. Xem trên Google Maps trước khi đi, nhất là dịp Tết và ngày lễ.</p>'}
    <h3>Đường đi</h3><p class="small muted">${far ? 'Khá xa để đi bộ, nên đi tàu.' : 'Đủ gần để đi bộ.'}</p>
    <div class="modes"><button class="btn ${far ? '' : 'primary'}" data-go="foot">${icon('walk')}Đi bộ</button><button class="btn" data-go="bike">${icon('bike')}Xe đạp</button><a class="btn ${far ? 'primary' : ''}" target="_blank" rel="noopener" href="${gm(r, 'transit')}">${icon('train')}Tàu, xe buýt</a></div><div id="rt"></div>
    <h3>Quy định khi mua</h3><ul>${t.rules.map(x => `<li>${x}</li>`).join('')}</ul>
    <h3>Lưu ý cho người nước ngoài</h3><ul>${t.foreign.map(x => `<li>${x}</li>`).join('')}</ul>
    <h3>Thuế</h3><p>${item ? taxLine() : 'Thuế 10%, thực phẩm mang về ' + Math.round(c.taxRate('food', today()) * 100) + '%'}. Visa du học không được mua miễn thuế.</p>
    <h3>Hỏi nhân viên</h3><button class="say" data-say="${ask}">${icon('sound')}<span><b lang="ja">${ask}</b><small>Sumimasen, ${item ? item.romaji.split(',')[0] : 'kore'} wa doko ni arimasu ka?</small></span></button>
    <button class="btn block" data-spend>${icon('plus')}Ghi khoản chi ở đây</button>
    <p class="muted small">Quy định trên là thông lệ chung. Từng chi nhánh có thể khác, hãy hỏi lại tại quầy.</p></div>`, d => {
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) go(r, b.dataset.go, d); if (b.dataset.say) speak(b.dataset.say);
      if ('spend' in b.dataset) { d.close(); editTx({ note: ch?.n || r.name, cat: item?.tax === 'food' ? 'food' : { drug: 'health', books: 'school', paper: 'school', mobile: 'phone', furniture: 'daily', kitchen: 'daily', hundred: 'daily', discount: 'daily', super: 'food', conv: 'food', asian: 'food' }[r.type] || 'shop' }); }
      if ('map' in b.dataset) { d.close(); $('#map', root)?.scrollIntoView({ block: 'center' }); } });
  });
}
const DIR = { left: 'rẽ trái', right: 'rẽ phải', 'slight left': 'chếch sang trái', 'slight right': 'chếch sang phải', 'sharp left': 'ngoặt trái', 'sharp right': 'ngoặt phải', straight: 'đi thẳng', uturn: 'quay đầu' };
export const stepText = s => { const m = s.maneuver, n = s.name ? ` vào ${s.name}` : ''; if (m.type === 'depart') return 'Xuất phát' + (s.name ? ` trên ${s.name}` : ''); if (m.type === 'arrive') return 'Đến nơi'; if (/roundabout|rotary/.test(m.type)) return 'Đi qua vòng xoay' + n; const d = DIR[m.modifier] || 'đi tiếp'; return d[0].toUpperCase() + d.slice(1) + n; };
async function go(r, mode, d) {
  const o = $('#rt', d); o.innerHTML = '<p class="muted">Đang tìm đường…</p>';
  try {
    const j = await (await fetch(`https://routing.openstreetmap.de/routed-${mode}/route/v1/${mode}/${loc.lon},${loc.lat};${r.lon},${r.lat}?overview=full&geometries=geojson&steps=true`, { signal: AbortSignal.timeout(12000) })).json();
    if (j.code !== 'Ok') throw 0; route = j.routes[0]; const steps = []; let last = null;
    for (const s of route.legs[0].steps) { const tx = stepText(s); if (last && (tx === 'Đi thẳng' || tx === 'Đi tiếp')) { last.m += s.distance; continue; } last = { tx, m: s.distance }; steps.push(last); }
    if (map) { routeLayer.clearLayers(); const g = L.geoJSON(route.geometry, { style: { color: '#fff', weight: 9, opacity: .9 } }).addTo(routeLayer); L.geoJSON(route.geometry, { style: { color: '#ee5088', weight: 5 } }).addTo(routeLayer); map.fitBounds(g.getBounds(), { padding: [40, 40], animate: false }); }
    o.innerHTML = `<div class="fact"><b>${c.fmtMin(route.duration)}</b> ${mode === 'foot' ? 'đi bộ' : 'đạp xe'}, ${c.fmtDist(route.distance)} theo đường thật</div><div class="row-btns"><button class="btn primary" data-map>${icon('map')}Xem trên bản đồ</button><a class="btn" target="_blank" rel="noopener" href="${gm(r, mode === 'foot' ? 'walking' : 'bicycling')}">${icon('out')}Dẫn đường</a></div><details><summary>${steps.length} bước chỉ đường</summary><ol class="steps">${steps.map(s => `<li>${c.esc(s.tx)}${s.m > 5 ? `<small>${c.fmtDist(s.m)}</small>` : ''}</li>`).join('')}</ol></details><p class="muted small">Chỉ đường: FOSSGIS (OSRM), dữ liệu © OpenStreetMap. <a class="link" href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">Báo sai bản đồ</a></p>`;
  } catch { o.innerHTML = `<p class="err">Chưa tìm được đường. Cần có mạng để chỉ đường. Cửa hàng nằm về phía ${c.bearing(loc.lat, loc.lon, r.lat, r.lon)}, cách ${c.fmtDist(r.dist)} đường chim bay.</p>`; }
}
