import test from 'node:test'; import assert from 'node:assert/strict';
import * as c from '../js/core.js'; import { ITEMS, TYPES, CHAINS, CATS, INCATS } from '../js/data.js'; import { SHOPS } from '../js/shops.js';
const eq = assert.deepEqual;
test('thuế theo ngày và làm tròn', () => {
  eq([c.taxRate('food','2026-12-28'), c.taxRate('food','2027-03-31'), c.taxRate('food','2027-04-01'), c.taxRate('food','2029-03-31'), c.taxRate('food','2029-04-01'), c.taxRate('std','2027-05-01')], [.08,.08,.01,.01,.08,.1]);
  eq([c.withTax(100,.1), c.withTax(100,.08), c.withTax(198,.08), c.withTax(300,.01), c.withTax(1100,.1)], [110,108,213,303,1210]);
});
test('khoản cố định: ngày 31 ở tháng ngắn, bù tháng thiếu', () => {
  eq(c.dueDates({ day: 31, last: '2027-01-15' }, '2027-03-05'), ['2027-01-31','2027-02-28']);
  eq(c.dueDates({ day: 28, last: '2026-12-27' }, '2026-12-28'), ['2026-12-28']);
  eq(c.dueDates({ day: 28, last: '2026-12-28' }, '2026-12-28'), []);
});
test('số tiền hôm nay', () => {
  const tx = [{type:'out',amt:10000,date:'2026-12-10',cat:'food'},{type:'out',amt:500,date:'2026-12-22',cat:'food'},{type:'in',amt:99999,date:'2026-12-01',cat:'work'}];
  const r = c.safeToday(tx, 40000, [{type:'out',amt:10000,day:27}], '2026-12-22');
  eq([r.perDay, r.left, r.daysLeft, r.reserved, r.remaining], [2000, 1500, 10, 10000, 29500]);
});
test('ca qua đêm, phụ cấp đêm', () => {
  const s = { start:'2026-12-01T20:00', end:'2026-12-02T02:00', brk:60, wage:1200 };
  const d = c.shiftDays(s); assert.ok(Math.abs(d['2026-12-01'] - 10/3) < 1e-9); assert.ok(Math.abs(c.sum(Object.values(d)) - 5) < 1e-9);
  const p = c.shiftPay(s); assert.ok(Math.abs(p.night - 10/3) < 1e-9); eq(p.pay, 7000);
});
test('giới hạn 28 giờ trượt và kỳ nghỉ', () => {
  const m = { '2026-12-01':8,'2026-12-03':8,'2026-12-05':8,'2026-12-07':4 };
  eq(c.workWarnings(m, []).length, 0);
  assert.ok(c.workWarnings({ ...m, '2026-12-07':4.5 }, []).length > 0);
  const five = {}; for (let i=1;i<=5;i++) five[`2026-08-1${i}`]=8;
  eq(c.workWarnings(five, [{from:'2026-08-01',to:'2026-08-31'}]).length, 0);
  eq(c.workWarnings({'2026-08-11':9}, [{from:'2026-08-01',to:'2026-08-31'}])[0].type, 'day');
});
test('giờ mở cửa', () => {
  const t = s => new Date(s);
  eq(c.isOpen('Mo-Su 10:00-21:00', t('2026-12-28T20:59')), true); eq(c.isOpen('Mo-Su 10:00-21:00', t('2026-12-28T21:00')), false);
  eq(c.isOpen('10:00-02:00', t('2026-12-28T01:00')), true); eq(c.isOpen('Mo-Fr 09:00-18:00; Sa 10:00-12:00', t('2026-12-27T11:00')), false);
  eq(c.isOpen('sunrise-sunset', t('2026-12-28T12:00')), null); eq(c.isOpen('24/7', t('2026-12-28T03:00')), true); eq(c.isOpen('', t('2026-12-28T03:00')), null);
});
test('tìm món bằng tiếng Việt có dấu, không dấu, tiếng Nhật', () => {
  const f = q => c.searchItems(ITEMS, q)[0]?.ja;
  const want = { 'nồi cơm điện':'家電','noi':'キッチン用品','nước mắm':'ベトナム食材','thuốc cảm':'風邪薬・痛み止め','áo khoác':'防寒着','xe đạp':'自転車','sạc':'充電器・イヤホン','お米':'お米','gạo':'お米','mua laptop':'パソコン','bàn học':'家具','ô':'傘・レインコート','giày':'靴','sách JLPT':'日本語の参考書','sim':'SIMカード','cá':'食料品','kem chống nắng':'化粧品' };
  for (const [q, ja] of Object.entries(want)) assert.equal(f(q), ja, q);
  eq(c.searchItems(ITEMS, 'zzqx').length, 0);
});
test('dữ liệu tham chiếu hợp lệ', () => {
  for (const i of ITEMS) { i.types.forEach(t => assert.ok(TYPES[t], t)); i.chains.forEach(x => assert.ok(CHAINS[x], x)); }
  for (const x of Object.values(CHAINS)) assert.ok(TYPES[x.t]);
  for (const s of SHOPS) assert.ok(CHAINS[s[0]] && s[2] > 35.4 && s[2] < 35.9 && s[3] > 139.2 && s[3] < 140);
});
test('CSV an toàn và khôi phục sao lưu', () => {
  const csv = c.toCSV([{date:'2026-12-01',type:'out',cat:'food',amt:100,note:'=HYPERLINK("x")'}], CATS, {});
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
  const base = { tx: [], settings: {} };
  assert.throws(() => c.cleanBackup({ foo: 1 }, base));
  const r = c.cleanBackup({ app:'yen-tam', data:{ tx:[{ id:'"><img>', type:'out', amt:'120', cat:'food"', date:'2026-12-01', note:'a' }, { date:'x' }] } }, base);
  eq(r.tx.length, 1); eq(r.tx[0].amt, 120); eq(r.tx[0].cat, 'food'); assert.ok(!r.tx[0].id.includes('<'));
});
test('định dạng', () => { eq(c.yen(-1200), '−¥1,200'); eq(c.parseNum('1.200 ¥'), 1200); eq(c.vndShort(1500000), '1,5 triệu ₫'); eq(c.fmtDist(1240), '1,2 km'); eq(c.fmtMin(3600), '1 giờ'); assert.ok(Object.keys({...CATS,...INCATS}).length === 17); });
test('nhắc sao lưu và thống kê dùng app', () => {
  const tx = Array.from({ length: 10 }, (_, i) => ({ date: `2026-12-${String(i + 1).padStart(2, '0')}` }));
  assert.equal(c.needsBackup(tx, '', '2026-12-30'), false);
  assert.equal(c.needsBackup(tx, '', '2026-12-31'), true);
  assert.equal(c.needsBackup(tx, '2026-12-20', '2026-12-31'), false);
  assert.equal(c.needsBackup(tx.slice(1), '', '2027-03-01'), false);
  assert.deepEqual(c.usage([...tx, { date: '2026-12-10' }, { date: '2026-12-11', rec: 'r' }, { date: '2027-01-01' }], '2026-12-31'), { count: 12, days: 7 });
});
