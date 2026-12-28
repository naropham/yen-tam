# Yên Tâm: thu chi cho du học sinh Nhật

Web app cài được lên điện thoại, chạy ngoại tuyến, không cần tài khoản. Dữ liệu nằm trên máy người dùng.

## Xem thử trên máy tính
Bấm đúp `Mo app.bat` (cần Node.js), hoặc chạy `node tools/serve.mjs` rồi mở http://localhost:8080

## Đưa lên điện thoại
Cài app, chạy ngoại tuyến và định vị đều cần địa chỉ `https://`. App là file tĩnh nên hosting miễn phí nào cũng được:

- **Netlify Drop**: mở https://app.netlify.com/drop, kéo cả thư mục này vào, nhận link https.
- **GitHub Pages** hoặc **Cloudflare Pages**: đưa thư mục lên, không cần lệnh build.

Mở link trên điện thoại:
- iPhone: Safari, nút Chia sẻ, “Thêm vào MH chính”.
- Android: Chrome, menu ⋮, “Cài đặt ứng dụng”.

## Cái gì chạy khi mất mạng
| Chạy được | Cần mạng |
|---|---|
| Ghi sổ, báo cáo, ngân sách, giờ làm, mục tiêu | Lấy tỷ giá mới (mất mạng thì dùng tỷ giá lưu gần nhất) |
| Đổi yên và đồng, tính thuế | Nền bản đồ ở vùng chưa từng xem |
| Tìm 3.265 cửa hàng chuỗi ở Tokyo, khoảng cách, hướng | Cửa hàng nhỏ lẻ quanh bạn, chỉ đường theo đường thật |
| Cẩm nang, câu tiếng Nhật, số khẩn cấp | Mở Google Maps để đi tàu |

## Sửa nội dung
- `js/about.js`: hướng dẫn người mới, góp ý, riêng tư, điều khoản. Dán link Google Form vào `FORM_URL` để nhận góp ý qua mẫu.
- `js/art.js`: Mèo Yên, phong cảnh, icon (SVG tự vẽ).
- `js/data.js`: món đồ, chuỗi cửa hàng, quy định, cẩm nang, câu tiếng Nhật.
- `taxRate` trong `js/core.js`: thuế suất theo ngày.
- `npm run shops`: tải lại danh sách cửa hàng từ OpenStreetMap. `npm test`: chạy test.
- Sau mỗi lần sửa, tăng số `yen-tam-…` ở đầu `sw.js` để máy đã cài nhận bản mới.

## Nguồn
Bản đồ và cửa hàng © OpenStreetMap contributors (ODbL). Tìm kiếm: Overpass, Photon. Chỉ đường: FOSSGIS OSRM. Tỷ giá: ExchangeRate-API, dự phòng currency-api. Leaflet (BSD-2), font Potta One và M PLUS Rounded 1c (OFL). Các dịch vụ này miễn phí cho lượng dùng nhỏ; nếu phát hành cho đông người thì cần thuê dịch vụ bản đồ riêng.
