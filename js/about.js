// Bản dùng thử: góp ý, riêng tư, điều khoản, hướng dẫn người mới.
import { esc, usage } from './core.js';
import { S, save, today } from './store.js';
import { $, $$, icon, art, cat, toast } from './ui.js';
export const VERSION = '1.0 thử nghiệm';
const REPO = 'https://github.com/naropham/yen-tam';
// Nếu có Google Form nhận góp ý, dán link vào đây, nút “Mở mẫu góp ý” sẽ tự hiện.
export const FORM_URL = '';
const installed = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;

/** Thẻ cho người mới, tự ẩn khi xong ba bước đầu */
export function starter() {
  const steps = [[S.budget.total, 'Đặt ngân sách tháng', 'Để biết mỗi ngày được tiêu bao nhiêu', 'data-act="budget"', 'coins'], [S.tx.length, 'Ghi khoản đầu tiên', 'Món bạn vừa mua hôm nay', 'data-act="add"', 'food'], [S.recurring.length, 'Thêm tiền nhà, điện thoại', 'App tự ghi mỗi tháng', 'data-act="recurring"', 'house']];
  if (S.settings.guideOff || S.tx.length > 15 || steps.every(s => s[0])) return '';
  const n = steps.filter(s => s[0]).length;
  return `<section class="card starter"><div class="head"><h2 class="h-art">${art('omamori')}Bắt đầu với Mèo Yên</h2><button class="link" data-act="guideoff">Ẩn</button></div><p class="muted small">Xong ${n}/3 bước. Dữ liệu chỉ lưu trên máy của bạn, không cần tài khoản.</p>
    ${steps.map(([ok, t, d, a, i]) => `<button class="step ${ok ? 'ok' : ''}" ${a}>${art(i)}<span class="tx-main"><b>${t}</b><small>${ok ? 'Đã xong' : d}</small></span>${icon(ok ? 'check' : 'right')}</button>`).join('')}
    ${installed() ? '' : '<p class="small muted">Muốn mở app như app thường và dùng khi mất mạng? <a class="link" href="#/settings">Cài lên điện thoại</a></p>'}</section>`;
}

const device = () => (/iPhone|iPad/.test(navigator.userAgent) ? 'iPhone/iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'Máy tính') + (installed() ? ', đã cài app' : ', mở bằng trình duyệt');
const stats = () => { const u = usage(S.tx, today()); return `Phiên bản ${VERSION}. ${device()}. Đã ghi ${u.count} khoản, có ghi ${u.days} trong 28 ngày gần đây.`; };
export const feedback = () => `<div class="banner">${cat('ok')}<div class="bubble"><p>App đang thử nghiệm. Bạn thấy chỗ nào khó dùng, sai hoặc còn thiếu?</p></div></div>
  <form class="card stack" id="fb"><div class="seg" role="group" aria-label="Cảm nhận">${['Thích', 'Tạm được', 'Khó dùng'].map(x => `<button type="button" data-feel="${x}" aria-pressed="false">${x}</button>`).join('')}</div>
  <label class="field"><span>Góp ý của bạn</span><textarea id="fbt" rows="5" maxlength="1500" placeholder="Ví dụ: tôi muốn chia tiền nhà với bạn cùng phòng"></textarea></label>
  <label class="check"><input type="checkbox" id="fbs" checked><span>Kèm thông tin dùng app<small>${esc(stats())} Không có số tiền hay ghi chú.</small></span></label>
  <p class="err" role="alert" hidden></p><div class="row-btns"><button class="btn primary">${navigator.share ? 'Gửi' : 'Sao chép'}</button>${navigator.share ? '<button type="button" class="btn" data-copy>Sao chép</button>' : ''}</div>
  <p class="muted small">${navigator.share ? 'Chọn Zalo, Messenger hoặc email' : 'Dán vào Zalo, Messenger hoặc email'} rồi gửi cho người đã giới thiệu app cho bạn. App không tự gửi gì đi.</p></form>
  <section class="card stack"><h2>Cách khác</h2>${FORM_URL ? `<a class="btn" href="${FORM_URL}" target="_blank" rel="noopener">${icon('out')}Mở mẫu góp ý</a>` : ''}<a class="btn" href="${REPO}/issues/new" target="_blank" rel="noopener">${icon('out')}Viết trên GitHub</a><p class="muted small">Cần tài khoản GitHub. Nội dung ở đó ai cũng đọc được, đừng ghi thông tin riêng tư.</p></section>`;
export function bindFeedback(r) {
  let feel = ''; const err = $('.err', r);
  $$('[data-feel]', r).forEach(b => b.onclick = () => { feel = b.dataset.feel; err.hidden = true; $$('[data-feel]', r).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#fbt', r).oninput = () => err.hidden = true;
  const text = () => { const t = $('#fbt', r).value.trim(); if (!t && !feel) { err.textContent = 'Chọn cảm nhận hoặc viết vài chữ trước đã.'; err.hidden = false; return ''; } return ['Góp ý app Yên Tâm', feel && 'Cảm nhận: ' + feel, t, $('#fbs', r).checked && stats()].filter(Boolean).join('\n'); };
  const copy = async () => { const t = text(); if (!t) return; try { await navigator.clipboard.writeText(t); toast('Đã sao chép góp ý.'); } catch { toast('Không sao chép được. Hãy bôi đen và chép tay.'); } };
  if ($('[data-copy]', r)) $('[data-copy]', r).onclick = copy;
  $('#fb', r).onsubmit = async e => { e.preventDefault(); if (!navigator.share) return copy(); const t = text(); if (!t) return; try { await navigator.share({ text: t }); toast('Cảm ơn bạn đã góp ý!'); } catch (x) { if (x.name !== 'AbortError') copy(); } };
}

const sec = (t, ...b) => `<section class="card stack"><h2>${t}</h2>${b.join('')}</section>`, ul = (...x) => `<ul>${x.map(i => `<li>${i}</li>`).join('')}</ul>`;
const UPDATED = '<p class="muted">Áp dụng cho bản dùng thử, cập nhật 28/12/2026.</p>';
export const privacy = () => UPDATED + sec('Tóm tắt', ul('Sổ thu chi chỉ nằm trên máy của bạn. Người làm app không nhận và không xem được.', 'Không cần tài khoản, không quảng cáo, không công cụ theo dõi.', 'Tìm cửa hàng, bản đồ và chỉ đường cần gửi vị trí tới dịch vụ bên ngoài, nêu rõ bên dưới.'))
  + sec('Lưu trên máy của bạn', ul('Khoản thu chi, ngân sách, ca làm, mục tiêu, danh sách mua, nhắc hạn và cài đặt.', 'Vị trí chọn lần gần nhất, tỷ giá và những ô bản đồ đã xem.'))
  + sec('Gửi ra ngoài khi bạn dùng', '<p class="muted">Như mọi trang web, các dịch vụ này thấy địa chỉ IP và loại trình duyệt của bạn.</p>', ul('<b>Mở app:</b> GitHub Pages, nơi đặt trang web.', '<b>Tỷ giá:</b> ExchangeRate-API, dự phòng jsDelivr và Cloudflare Pages. Không gửi số tiền.', '<b>Xem bản đồ:</b> OpenStreetMap nhận khu vực bạn đang xem.', '<b>Tìm cửa hàng:</b> máy chủ Overpass (overpass-api.de, kumi.systems, private.coffee) nhận vị trí làm tròn khoảng 10 m, cùng loại cửa hàng hoặc từ khoá.', '<b>Tìm địa điểm:</b> Photon (komoot) nhận chữ bạn gõ.', '<b>Đi bộ, xe đạp:</b> FOSSGIS nhận điểm đi và điểm đến.', '<b>Google Maps:</b> chỉ nhận dữ liệu khi bạn bấm mở.', '<b>Đọc tiếng Nhật:</b> do máy hoặc trình duyệt của bạn xử lý, có thể dùng dịch vụ của hãng.'))
  + sec('Quyền của bạn', ul('Không cho định vị vẫn dùng được: hãy chọn một ga.', 'Xuất toàn bộ dữ liệu hoặc xoá sổ trong Cài đặt. Để xoá sạch cả ô bản đồ đã lưu, hãy xoá dữ liệu của trang trong trình duyệt.', 'File sao lưu không được mã hoá. Đừng gửi cho người khác.'))
  + sec('Liên hệ', `<p>Hỏi qua <a class="link" href="${REPO}/issues" target="_blank" rel="noopener">trang GitHub của app</a>. Trang này công khai, đừng ghi thông tin riêng tư.</p>`);
export const terms = () => UPDATED + sec('Bản dùng thử miễn phí', '<p>App đang được thử nghiệm, có thể có lỗi, thay đổi hoặc ngừng hoạt động. Hiện app không thu tiền.</p>')
  + sec('Thông tin để tham khảo', ul('Tỷ giá là giá giữa thị trường, khác với giá của ngân hàng hoặc dịch vụ chuyển tiền.', 'Số giờ làm, lương và thuế là ước tính. Cẩm nang không thay cho tư vấn pháp lý, thuế hay visa. Hãy hỏi trường, Cục Xuất nhập cảnh hoặc Cơ quan Thuế trước khi quyết định.', 'Giờ mở cửa, quy định và vị trí cửa hàng có thể đã đổi.', 'Khi đi đường, hãy theo biển báo và tình hình thực tế.'))
  + sec('Dữ liệu của bạn', '<p>Mất máy hoặc xoá dữ liệu trình duyệt là mất sổ, và không ai khôi phục giúp được. Hãy sao lưu thường xuyên.</p>')
  + sec('Trách nhiệm', '<p>App được cung cấp nguyên trạng. Trong phạm vi pháp luật cho phép, người làm app không chịu trách nhiệm cho thiệt hại do dựa vào thông tin trong app. Điều này không hạn chế những quyền mà pháp luật bảo đảm cho bạn.</p>')
  + sec('Nguồn và giấy phép', ul('Bản đồ, cửa hàng: © <a class="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, giấy phép ODbL.', 'Tỷ giá: <a class="link" href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a>.', 'Phần mềm và font: Leaflet (BSD-2), Potta One và M PLUS Rounded 1c (OFL).', 'Tên cửa hàng, nhãn hiệu thuộc về chủ sở hữu. App không liên kết với họ.'));
