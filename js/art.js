// Tranh vẽ của app: Mèo Yên, phong cảnh, icon. Tất cả là SVG tự vẽ, không dùng nhân vật có sẵn.
const K = '#4b2a4a', P = '#ff9dbb', P2 = '#ff7aa2', Y = '#ffd65c', B = '#8fd0ff', B2 = '#4f9fe8', M = '#9fe0b4', R = '#ff6b6b', W = '#fff', O = '#ffb36b', V = '#c9b0ff';
const p = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${x}/>`, ci = (x, y, r, f = W, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`, re = (x, y, w, h, r, f = W, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
const N = 'stroke="none"', eye = (x, y) => ci(x, y, 1.7, K, N);
// Mặt nhỏ dễ thương dùng chung cho các đồ vật
const face = (x, y, g = 5) => eye(x - g, y) + eye(x + g, y) + p(`M${x - 2} ${y + 2}q2 2.4 4 0`, 'none', 'stroke-width="1.6"') + ci(x - g - 3, y + 3, 1.7, P2, N + ' opacity=".7"') + ci(x + g + 3, y + 3, 1.7, P2, N + ' opacity=".7"');
const sakura = (x, y, s, f = P) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(a => p('M0 0C-7-4-7-12-3-15L0-12 3-15C7-12 7-4 0 0z', f, `transform="rotate(${a})"`)).join('')}${ci(0, 0, 2.6, Y, N)}</g>`;

const A = {
  // Điều hướng
  home: p('M9 22v19h30V22', '#fff3dc') + p('M4 23C12 20 19 13 24 6c5 7 12 14 20 17l-3 3H7z', R) + p('M17 41V30h14v11', B) + p('M15 28h18v5l-4.5-2L24 33l-4.5-2L15 33z', P) + ci(24, 18, 2.5, Y),
  book: p('M9 7h27a4 4 0 0 1 4 4v30H12a4 4 0 0 1-4-4V8z', P) + p('M12 35h28v6H12a3 3 0 0 1 0-6z', W) + p('M30 7v13l3.5-3 3.5 3V8', Y) + face(20, 21),
  bag: p('M17 17v-4a7 7 0 0 1 14 0v4') + p('M9 16h30l3 26H6z', B) + p('M9 16h30l.700 6H8.300z', W) + face(24, 30, 6),
  box: p('M10 18a14 12 0 0 1 28 0v20a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z', R) + p('M10 18a14 12 0 0 1 28 0v8q-14 6-28 0z', '#ff8f8f') + re(20, 25, 8, 8, 2, Y) + p('M6 27h4v10H6zM38 27h4v10h-4z', O) + p('M18 7a6 5 0 0 1 12 0'),
  // Danh mục chi
  food: p('M24 6c4 0 6 3 9 9l8 16c3 6 0 10-6 10H13c-6 0-9-4-6-10l8-16c3-6 5-9 9-9z', W) + p('M17 30h14v11H17z', '#3f4a5c') + eye(18, 23) + eye(30, 23) + p('M22 25q2 2.4 4 0') + ci(14.5, 26.5, 2, P2, N) + ci(33.5, 26.5, 2, P2, N),
  house: p('M10 22h28v19H10z', '#fff3dc') + p('M5 24 24 7l19 17-3 3L24 13 8 27z', B2) + p('M32 13V7h5v10', O) + face(24, 27) + p('M20 41v-5a4 4 0 0 1 8 0v5', P),
  util: p('M24 5a14 14 0 0 1 8 25c-2 1.5-2 3-2 5H18c0-2 0-3.5-2-5a14 14 0 0 1 8-25z', Y) + p('M18 35h12v4a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z', V) + face(24, 19) + p('M4 9l3 2M44 9l-3 2'),
  move: re(9, 6, 30, 30, 8, M) + re(13, 11, 22, 11, 3, '#e6f7ff') + eye(20, 17) + eye(28, 17) + p('M22.5 18.500q1.5 1.8 3 0') + ci(15.5, 29, 2.5, Y) + ci(32.5, 29, 2.5, Y) + p('M21 29h6M15 37l-4 6M33 37l4 6M13 41h22'),
  phone: re(13, 4, 22, 40, 5, V) + re(16.5, 9, 15, 27, 2, '#e6f7ff') + face(24, 20, 4) + p('M22 40h4M24 32c-4-2-5-5-2.5-5 1.5 0 2.5 1.5 2.5 1.500S25 27 26.5 27c2.5 0 1.5 3-2.5 5z', P2, 'stroke-width="1.4"'),
  school: p('M6 12c7-3 13-2 18 2 5-4 11-5 18-2v27c-7-3-13-2-18 2-5-4-11-5-18-2z', W) + p('M24 14v27') + p('M11 20c3-1 6-1 8 .5M11 27c3-1 6-1 8 .5M29 20.500c2-1.5 5-1.5 8-.5', 'none', `stroke="${B2}"`) + p('M31 38l-2-6L38 9l5 2-9 23z', Y) + p('M38 9l1-3 5 2-1 3z', P2),
  health: p('M24 42C10 33 4 26 5 17 6 8 18 5 24 14 30 5 42 8 43 17c1 9-5 16-19 25z', P) + p('M21 17h6v5h5v6h-5v5h-6v-5h-5v-6h5z', W),
  daily: p('M10 19h28l-3 21a3 3 0 0 1-3 2H16a3 3 0 0 1-3-2z', B) + p('M8 14h32v6H8z', W) + p('M15 14c0-6 4-8 9-8s9 2 9 8') + face(24, 29) + ci(37, 7, 3, W) + ci(42, 12, 2, W),
  shop: p('M17 7 5 14l5 9 4-2v20h20V21l4 2 5-9-12-7c-2 5-12 5-14 0z', P) + `<g stroke-width="1.4">${sakura(24, 27, .5, W)}</g>`,
  fun: p('M14 14h20c8 0 11 22 6 24-4 2-6-6-9-6H17c-3 0-5 8-9 6-5-2-2-24 6-24z', V) + p('M15 19v8M11 23h8') + ci(31, 21, 2.2, P2) + ci(36, 25, 2.2, Y) + p('M24 14V9q0-3 4-3') + p('M22.5 26.500q1.5 1.5 3 0'),
  send: re(5, 13, 38, 27, 4, W) + p('M5 16l19 14 19-14') + p('M24 25c-7-4-8-10-4-10 2.5 0 4 2.5 4 2.500S25.5 15 28 15c4 0 3 6-4 10z', P2),
  other: p('M24 5l5.5 12 13 1.5-9.5 9 2.5 13L24 34l-11.5 6.5 2.5-13-9.5-9 13-1.500z', Y) + face(24, 23, 4.5),
  // Danh mục thu
  ramen: p('M12 14c-2-3 2-4 0-8M24 13c-2-3 2-4 0-8M36 14c-2-3 2-4 0-8', 'none', 'opacity=".6"') + p('M7 24a17 6 0 0 1 34 0z', Y) + ci(17, 21.5, 3.5, W) + p('M27 24v-6h6v6z', '#3f4a5c') + p('M4 24h40c0 9-6 15-13 17H17C10 39 4 33 4 24z', R) + face(24, 30, 6),
  family: ci(16, 17, 8, '#ffe3d1') + p('M8 17c0-12 16-12 16 0-4 0-6-2-8-4-2 2-4 4-8 4z', K) + ci(33, 20, 7, '#ffe3d1') + p('M26 20c0-11 14-11 14 0-4 0-8-1-9-4-1 2-3 4-5 4z', '#a5633f') + p('M5 41c0-20 22-20 22 0z', B) + p('M24 41c0-17 19-17 19 0z', P) + eye(13.5, 19) + eye(18.5, 19) + eye(31, 22) + eye(36, 22),
  grant: p('M12 22v12c5 6 19 6 24 0V22', V) + p('M24 9 3 19l21 10 21-10z', B2) + p('M24 19l15 4v10') + ci(39, 35, 3, Y) + eye(19, 32) + eye(29, 32) + p('M22 34q2 2.4 4 0'),
  sell: p('M24 6h16a2 2 0 0 1 2 2v16L23 43a3 3 0 0 1-4 0L5 29a3 3 0 0 1 0-4z', M) + ci(34, 14, 3, W) + p('M17 21l6 7 2-8M23 28l-4 7M16 28l10 4', 'none'),
  gift: re(8, 20, 32, 22, 3, P) + re(5, 14, 38, 9, 3, P2) + p('M21 14h6v28h-6z', Y) + p('M24 14C10 14 13 2 24 14 35 2 38 14 24 14z', Y),
  // Tiện ích
  clock: p('M12 41l-3 4M36 41l3 4') + ci(12, 9, 5, P2) + ci(36, 9, 5, P2) + ci(24, 25, 18, Y) + ci(24, 25, 13.5, W) + p('M24 16v5') + face(24, 25) ,
  calendar: re(6, 9, 36, 33, 5, W) + p('M6 19v-5a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v5z', R) + p('M15 5v8M33 5v8') + face(24, 28, 6),
  daruma: p('M24 5c13 0 18 9 18 20S35 43 24 43 6 36 6 25 11 5 24 5z', R) + p('M24 13c9 0 12 4 12 9s-5 8-12 8-12-3-12-8 3-9 12-9z', '#fff3dc') + ci(18, 21, 3.4, W) + ci(18, 21, 1.6, K, N) + ci(30, 21, 3.4, W) + p('M13 16q4-3 8 0M27 16q4-3 8 0', 'none', 'stroke-width="2.6"') + p('M21 26.500q3 2 6 0M18 35h12M24 32v7', 'none', `stroke="${Y}"`),
  list: re(8, 7, 32, 36, 4, '#fff3dc') + re(17, 4, 14, 7, 3, O) + p('M14 18l2 2 4-4M14 27l2 2 4-4', 'none', `stroke="#2f9e63" stroke-width="2.6"`) + p('M24 19h10M24 28h10') + ci(16.5, 36, 2, P2) + p('M24 36h7'),
  bell: p('M18 7a6 5 0 0 1 12 0', 'none', `stroke="${R}" stroke-width="3"`) + ci(24, 24, 16, Y) + p('M8.5 26h31M9 21.500h30') + ci(24, 33, 2.5, K, N) + p('M24 35v5') + eye(18, 16) + eye(30, 16) + p('M22 17q2 2 4 0'),
  coins: ci(17, 18, 13, Y) + p('M12 11l5 7 5-7M17 18v8M12.5 19h9M12.5 23h9') + ci(33, 32, 12, P) + p('M35.5 25v12M31 28h7M28.5 40h9', 'none') + ci(32, 33.5, 3.6, 'none'),
  chat: p('M10 6h28a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H24l-9 8v-8h-5a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z', W) + p('M16 15h15M23 11c0 9 0 13 2 18M30 18c-3 9-12 13-13 8s14-10 16-3c1 4-3 6-6 6', 'none', `stroke="${P2}" stroke-width="2.6"`),
  omamori: p('M24 10c-6-8-9-6-7-2 1 2 4 2 7 2zM24 10c6-8 9-6 7-2-1 2-4 2-7 2z', Y) + p('M14 11h20l5 7v22a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V18z', B2) + re(18, 18, 12, 21, 2, W) + `<g stroke-width="1.4">${sakura(24, 25, .36, P2)}</g>` + p('M24 32v4'),
  siren: p('M12 32V21a12 12 0 0 1 24 0v11z', R) + re(7, 32, 34, 9, 3, W) + face(24, 21, 4.5) + p('M24 2v3M7 8l3 2M41 8l-3 2M3 19h3M42 19h3'),
  gear: p('M20 4h8l1 6 4 2 6-2 4 7-5 4v6l5 4-4 7-6-2-4 2-1 6h-8l-1-6-4-2-6 2-4-7 5-4v-6l-5-4 4-7 6 2 4-2z', V) + ci(24, 24, 9, W) + face(24, 23, 3.5),
};
export const art = n => `<svg class="art" viewBox="0 0 48 48" aria-hidden="true"><g stroke="${K}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${A[n] || A.other}</g></svg>`;
export const ARTS = Object.keys(A);
/** Daruma của mục tiêu: đủ tiền thì tô nốt mắt còn lại, đúng tục lệ Nhật. */
export const daruma = done => done ? art('daruma').replace('</g>', ci(30, 21, 1.6, K, N) + '</g>') : art('daruma');

const EYES = {
  ok: [74, 126].map(x => `<g class="blink"><ellipse cx="${x}" cy="94" rx="12" ry="15" fill="${K}" stroke="none"/><path d="M${x - 9} 99a9 10 0 0 0 18 0q-9-5-18 0z" fill="#5fb4f0" stroke="none"/><circle cx="${x + 4}" cy="87" r="5" fill="#fff" stroke="none"/><circle cx="${x - 5}" cy="101" r="2.6" fill="#fff" stroke="none"/><path d="M${x < 100 ? x - 11 : x + 11} 84q${x < 100 ? -4 : 4}-1-5-5" fill="none" stroke-width="3"/></g>`).join(''),
  joy: '<path d="M62 97q12-17 24 0M114 97q12-17 24 0" fill="none" stroke-width="5"/>', sleep: '<path d="M62 94q12 11 24 0M114 94q12 11 24 0" fill="none" stroke-width="4.5"/>',
};
const PROPS = {
  warn: '<path d="M160 50c9 12 8 20 0 20s-9-8 0-20z" fill="#8fd0ff"/><path d="M64 72l16-5M136 72l-16-5" stroke-width="3.5"/>',
  bad: '<path d="M64 72l16-7M136 72l-16-7" stroke-width="3.5"/><path class="tear" d="M66 111c6 8 5 14 0 14s-6-6 0-14zM134 111c6 8 5 14 0 14s-6-6 0-14z" fill="#8fd0ff"/>',
  sleep: '<g class="zzz" fill="none" stroke-width="4"><path d="M160 34h12l-12 14h12M180 10h9l-9 11h9"/></g>', joy: `<g stroke-width="3">${sakura(178, 40, 1)}</g>`, ok: '',
};
/** Mèo Yên. mood: ok | joy | warn | bad | sleep */
export const cat = (mood = 'ok', cls = '') => `<svg class="cat ${cls} m-${mood}" viewBox="0 0 210 226" aria-hidden="true"><g stroke="${K}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
  <path class="tail" d="M58 196C22 200 14 168 30 158c10-6 20 6 10 14" fill="none" stroke-width="20"/><path class="tail" d="M58 196C22 200 14 168 30 158c10-6 20 6 10 14" fill="none" stroke="${O}" stroke-width="11"/>
  <path d="M66 128c-16 24-20 58-12 80 3 8 10 10 18 10h56c8 0 15-2 18-10 8-22 4-56-12-80z" fill="#fff"/>
  <g class="wave"><path d="M134 160c18 0 34-16 38-42" fill="none" stroke-width="33"/><path d="M130 160c22 0 38-16 42-42" fill="none" stroke="#fff" stroke-width="24"/><ellipse cx="173" cy="112" rx="17" ry="16" fill="#fff"/><g fill="${P}" stroke="none"><ellipse cx="173" cy="116" rx="6.5" ry="5"/><circle cx="164" cy="107" r="3"/><circle cx="173" cy="104" r="3"/><circle cx="182" cy="107" r="3"/></g></g>
  <path d="M62 142c8-14 68-14 76 0l5 20c-12 8-26 8-43 24-17-16-31-16-43-24z" fill="#3f63b8"/><path d="M66 154c10 6 22 7 34 19 12-12 24-13 34-19" fill="none" stroke="#fff" stroke-width="3"/>
  <path d="M100 172c-10-8-22-6-20 4s12 8 20-2c8 10 18 12 20 2s-10-12-20-4z" fill="${R}"/><path d="M97 176l-7 18 9-4M103 176l7 18-9-4" fill="${R}"/>
  <path d="M50 74 45 24c-1-10 7-12 13-6l32 30zM150 74l5-50c1-10-7-12-13-6l-32 30z" fill="#fff"/><path d="M150 72l5-48c1-10-7-12-13-6l-30 28z" fill="${O}"/><path d="M56 48l-2-18 14 14zM144 48l2-18-14 14z" fill="${P}" stroke="none"/>
  <ellipse cx="100" cy="90" rx="65" ry="52" fill="#fff"/><path d="M112 40c28 3 49 20 52 42-20 2-46-10-52-42z" fill="${O}" stroke="none"/><path d="M100 38c36 0 65 23 65 52" fill="none"/>
  <path d="M84 41l5 13M100 38v14" stroke="${O}" stroke-width="6"/>
  <ellipse cx="53" cy="112" rx="10" ry="6" fill="${P}" stroke="none"/><ellipse cx="147" cy="112" rx="10" ry="6" fill="${P}" stroke="none"/><path d="M48 111l3 4M54 111l3 4M143 111l3 4M149 111l3 4" stroke="${P2}" stroke-width="2"/>
  ${EYES[mood] || EYES.ok}<path d="M96 106h8l-4 4z" fill="${P2}" stroke-width="3"/>${mood === 'bad' ? '<path d="M91 121q9-9 18 0" fill="none" stroke-width="3.5"/>' : mood === 'joy' ? `<path d="M88 113q12 5 24 0c0 20-24 20-24 0z" fill="${R}" stroke-width="3.5"/>` : '<path d="M89 113q5.5 7 11 0 5.5 7 11 0" fill="none" stroke-width="3.5"/>'}
  <path d="M22 96l18 3M22 112l18-2M178 90l-16 5" stroke-width="3"/>${PROPS[mood] ?? ''}
  <g><ellipse cx="78" cy="198" rx="19" ry="24" fill="${Y}" stroke-width="4"/><ellipse cx="78" cy="198" rx="13" ry="18" fill="none" stroke="#e79a2c" stroke-width="2"/><path d="M71 187l7 9 7-9M78 196v14M71 199h14M71 205h14" fill="none" stroke-width="3"/><path d="M54 176c10-4 20 2 18 11s-14 10-20 6" fill="#fff"/></g>
  <path d="M112 219c0-14 26-14 26 0z" fill="#fff"/></g></svg>`;

/** Mùa và buổi trong ngày, theo giờ của máy */
export const season = m => m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
export const daypart = h => h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 16 ? 'noon' : h >= 16 && h < 19 ? 'evening' : 'night';
export const HELLO = { morning: ['おはよう！', 'Chào buổi sáng'], noon: ['こんにちは！', 'Xin chào'], evening: ['おつかれさま！', 'Hôm nay vất vả rồi'], night: ['こんばんは！', 'Chào buổi tối'] };
const FALL = { spring: `<svg viewBox="-9 -17 18 18"><path d="M0 0C-7-4-7-12-3-15L0-12 3-15C7-12 7-4 0 0z" fill="#ffb7cf"/></svg>`, summer: `<svg viewBox="-9 -9 18 18"><circle r="4" fill="#fff27a"/><circle r="8" fill="#fff27a" opacity=".35"/></svg>`,
  autumn: `<svg viewBox="-11 -13 22 24"><path d="M0-12l3 6 5-2-1 5 4 2-6 4 1 3-6-1-6 1 1-3-6-4 4-2-1-5 5 2z" fill="#f2703d"/><path d="M0 4v7" stroke="#b8482a" stroke-width="1.5"/></svg>`, winter: `<svg viewBox="-9 -9 18 18"><circle r="7" fill="#fff"/></svg>` };
const tree = { spring: ['#ffb7cf', '#ff9dbb'], summer: ['#7fcf8f', '#5cb877'], autumn: ['#ff9b54', '#ee7038'], winter: ['#f4fbff', '#d3e6f5'] };
export function scene(now = new Date()) {
  const s = season(now.getMonth() + 1), t = daypart(now.getHours()), [c1, c2] = tree[s];
  const cloud = (x, y, k, c = '') => `<g class="${c}"><g transform="translate(${x} ${y}) scale(${k})"><path d="M0 40c-16 0-20-20-4-24C-4-2 20-8 30 4c10-14 36-10 38 8 18-2 24 28 4 28z" class="cl2"/><path d="M2 34c-12 0-14-14-2-17C0 2 20-3 30 8c10-12 32-8 34 7 14-2 18 19 4 19z" class="cl1"/></g></g>`;
  return `<div class="scene-bg t-${t} s-${s}" aria-hidden="true"><svg viewBox="0 0 800 300" preserveAspectRatio="xMinYMax slice">
    <circle cx="300" cy="${t === 'evening' ? 190 : 60}" r="${t === 'night' ? 22 : 30}" class="sun"/>${t === 'night' ? [[40, 40], [90, 90], [150, 30], [230, 70], [340, 40], [380, 110], [450, 50], [520, 90], [600, 30], [680, 80], [760, 40]].map(([x, y], i) => `<path class="tw" style="animation-delay:-${i * .4}s" transform="translate(${x} ${y})" d="M0-5 1.2-1.2 5 0 1.2 1.2 0 5-1.2 1.2-5 0-1.2-1.200z" fill="#fff6c2"/>`).join('') : ''}
    ${cloud(20, 130, 1.3, 'drift')}${cloud(250, 105, .9, 'drift d2')}${cloud(420, 70, 1.2, 'drift')}${cloud(640, 110, 1.5, 'drift d2')}
    <path d="M10 262 104 158q14-10 28 0l94 104z" class="fuji"/><path d="M76 189 104 158q14-10 28 0l28 31-12-4-10 11-12-10-10 13-12-13-10 9-8-9z" fill="#fff"/>
    <path d="M0 262q60-34 130-10t150-8 160 4 170-6 190 8v60H0z" class="hill2"/><path d="M0 276q90-26 190-8t210-4 200 0 200-2v50H0z" class="hill1"/>
    <g stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><path d="M30 288v-40M24 246q-14-2-10-15 4-12 17-10 14-4 18 9 3 14-12 16z" fill="${c2}"/><path d="M20 232q2-9 11-8 8-3 12 4" fill="none" stroke="${c1}" stroke-width="5" stroke-linecap="round"/>
      <path d="M84 286v-44h6v44zM122 286v-44h6v44z" fill="${R}"/><path d="M78 252h56v5H78z" fill="${R}"/><path d="M72 236q34 6 68 0l3 8q-37 5-74 0z" fill="${R}"/><path d="M103 243h6v10h-6z" fill="${Y}" stroke-width="1.5"/>
      ${[[470, 1], [540, .8], [720, 1.1]].map(([x, k]) => `<g transform="translate(${x} 280) scale(${k})"><path d="M0 4v-30" /><path d="M-6-26q-20-2-14-20 6-16 22-13 18-5 23 11 4 19-15 22z" fill="${c2}"/><path d="M-12-42q3-10 13-9 9-4 14 4" fill="none" stroke="${c1}" stroke-width="6" stroke-linecap="round"/></g>`).join('')}</g>
  </svg><div class="fall f-${s}">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i};left:${(i * 37 + 6) % 100}%;animation-delay:-${i * 1.7}s;animation-duration:${9 + i % 4 * 2}s;width:${10 + i % 3 * 4}px">${FALL[s]}</i>`).join('')}</div></div>`;
}
export const train = `<svg viewBox="0 0 46 32" aria-hidden="true"><g stroke="${K}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9a6 6 0 0 1 6-6h24c7 0 10 8 10 14v7H3z" fill="${M}"/><path d="M3 17h40v4H3z" fill="#fff" stroke-width="1.4"/><rect x="8" y="7" width="8" height="7" rx="2" fill="#e6f7ff"/><rect x="20" y="7" width="8" height="7" rx="2" fill="#e6f7ff"/><path d="M32 7h3c3 2 4 5 4.5 7H32z" fill="#e6f7ff"/><circle cx="12" cy="26" r="3.5" fill="#fff"/><circle cx="33" cy="26" r="3.5" fill="#fff"/></g></svg>`;
