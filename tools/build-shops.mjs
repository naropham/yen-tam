// Tạo lại js/shops.js từ OpenStreetMap:  node tools/build-shops.mjs
import fs from 'node:fs';
import { CHAINS } from '../js/data.js';
const strip = s => s.replace(/\^|\$/g, '');
const ids = Object.keys(CHAINS);
const half = Math.ceil(ids.length / 2);
const get = async part => {
  const re = part.map(i => strip(CHAINS[i].re)).join('|');
  const q = `[out:json][timeout:55][bbox:35.5,139.3,35.82,139.93];nwr["shop"]["name"~"${re}",i];out center tags;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: q }), headers: { 'User-Agent': 'student-budget-setup' }, signal: AbortSignal.timeout(58000) });
  if (!r.ok) throw new Error('Overpass ' + r.status);
  return (await r.json()).elements;
};
const els = (await Promise.all([get(ids.slice(0, half)), get(ids.slice(half))])).flat();
const seen = new Set(), out = [];
for (const e of els) {
  const t = e.tags, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
  const id = ids.find(i => new RegExp(CHAINS[i].re, 'i').test(t.name));
  const key = id + (lat * 3000 | 0) + ',' + (lon * 3000 | 0);
  if (!id || !lat || seen.has(key)) continue;
  seen.add(key);
  const name = t.branch && !t.name.includes(t.branch) ? `${t.name} ${t.branch}` : t.name;
  out.push([id, name, +lat.toFixed(5), +lon.toFixed(5), t.opening_hours || '']);
}
if (out.length < 500) throw new Error('Quá ít kết quả, giữ file cũ');
fs.writeFileSync(new URL('../js/shops.js', import.meta.url), `// © OpenStreetMap contributors, ODbL. Tạo ngày ${new Date().toISOString().slice(0, 10)}\nexport const SHOPS_DATE='${new Date().toISOString().slice(0, 10)}';\nexport const SHOPS=${JSON.stringify(out)};\n`);
const c = {}; out.forEach(o => c[o[0]] = (c[o[0]] || 0) + 1); console.log(out.length, c);
