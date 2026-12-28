<div align="center">

<img src="icons/icon-192.png" width="112" alt="Mèo Yên, linh vật của app">

# Yên Tâm

**Sổ thu chi yên–đồng và cẩm nang mua sắm ở Tokyo cho du học sinh Việt Nam**

Cài được lên điện thoại · Ghi sổ khi mất mạng · Không cần tài khoản

### [Mở app](https://naropham.github.io/yen-tam/)

</div>

| Trang đầu | Sổ thu chi | Mua ở đâu | Tiện ích |
|:---:|:---:|:---:|:---:|
| <img src="docs/home.png" width="200" alt="Số tiền còn được tiêu hôm nay, hiện bằng yên và đồng"> | <img src="docs/ledger.png" width="200" alt="Chi tiêu tháng theo từng danh mục"> | <img src="docs/shop.png" width="200" alt="Bản đồ hiệu thuốc quanh ga Shibuya"> | <img src="docs/tools.png" width="200" alt="Danh sách tiện ích"> |

*Ảnh chụp dùng dữ liệu mẫu. App đang ở giai đoạn thử nghiệm.*

> **English:** Yên Tâm is an offline-capable budgeting PWA for Vietnamese students in Japan. It tracks spending in JPY and VND, monitors the 28-hour weekly work limit, and helps find shops in Tokyo. The interface is in Vietnamese. No account, no tracking; the ledger stays on the device.

## Tính năng

**Quản lý tiền**
- Ghi thu chi bằng yên hoặc đồng, tỷ giá cập nhật hằng ngày.
- Tính số tiền còn được tiêu hôm nay, sau khi giữ lại các khoản cố định sắp tới.
- Hạn mức theo danh mục, biểu đồ sáu tháng, mục tiêu tiết kiệm, xuất CSV.

**Mua sắm ở Tokyo**
- Gõ món cần mua để xem cửa hàng phù hợp, khoảng cách và đường đi.
- Quy định, thuế và lưu ý cho người nước ngoài theo từng loại cửa hàng.
- Lưu sẵn 3.265 cửa hàng chuỗi để tìm khi mất mạng.

**Cuộc sống ở Nhật**
- Theo dõi giới hạn làm thêm 28 giờ/tuần và tính lương, gồm phụ cấp đêm.
- Nhắc hạn visa, hộ chiếu, học phí khi mở app.
- Câu tiếng Nhật có đọc to, cẩm nang và số điện thoại khẩn cấp.

## Cài lên điện thoại

Mở **https://naropham.github.io/yen-tam/** rồi làm theo máy của bạn:

| Máy | Cách cài |
|---|---|
| iPhone, iPad | Dùng Safari, bấm **Chia sẻ**, chọn **Thêm vào MH chính** |
| Android | Dùng Chrome, bấm **⋮**, chọn **Cài đặt ứng dụng** |

### Khi mất mạng

| Vẫn dùng được | Cần mạng |
|---|---|
| Ghi sổ, báo cáo, ngân sách, giờ làm, mục tiêu | Lấy tỷ giá mới (mất mạng thì dùng tỷ giá đã lưu) |
| Đổi tiền, tính thuế | Xem vùng bản đồ chưa từng mở |
| Tìm cửa hàng chuỗi ở Tokyo, xem khoảng cách | Tìm cửa hàng nhỏ quanh bạn, chỉ đường chi tiết |
| Cẩm nang, câu tiếng Nhật, số khẩn cấp | Mở Google Maps |

## Dữ liệu và riêng tư

- Sổ thu chi chỉ nằm trên thiết bị. App không có máy chủ riêng, quảng cáo hay công cụ theo dõi.
- Bản đồ, tìm cửa hàng và chỉ đường có gửi vị trí tới dịch vụ bên ngoài. Xem chi tiết trong [Chính sách riêng tư](https://naropham.github.io/yen-tam/#/privacy).
- Mất máy hoặc xoá dữ liệu trình duyệt là mất sổ. Hãy xuất bản sao lưu định kỳ trong **Cài đặt**.

## Dành cho người phát triển

App viết bằng HTML, CSS và JavaScript thuần (ES modules), không cần cài thư viện hay build. Để chạy trên máy, bạn cần Git và Node.js 22 trở lên:

```bash
git clone https://github.com/naropham/yen-tam.git
cd yen-tam
npm start
```

Mở http://localhost:8080. Trên Windows có thể bấm đúp `Mo app.bat`.

| Lệnh | Việc |
|---|---|
| `npm start` | Chạy app ở cổng 8080 |
| `npm test` | Chạy unit test |
| `npm run shops` | Tạo lại `js/shops.js` từ OpenStreetMap |

### Cấu trúc

```text
index.html, sw.js      Khung trang và service worker (chạy khi mất mạng)
css/app.css            Giao diện sáng, tối
js/app.js              Điều hướng và khởi động
js/core.js             Phép tính: tiền, thuế, giờ làm, khoảng cách
js/store.js            Lưu dữ liệu, tỷ giá, sao lưu
js/data.js             Danh mục, cửa hàng, cẩm nang, câu tiếng Nhật
js/shops.js            Vị trí cửa hàng (tự động tạo, không sửa tay)
js/money.js            Trang đầu, sổ, đổi tiền
js/shop.js             Bản đồ, tìm cửa hàng, chỉ đường
js/tools.js            Các tiện ích và cài đặt
js/about.js            Hướng dẫn người mới, góp ý, riêng tư, điều khoản
js/art.js, js/ui.js    Hình vẽ SVG và thành phần giao diện
tests/, tools/         Unit test, máy chủ thử, công cụ tạo dữ liệu
```

### Khi sửa app

1. Sửa nội dung trong `js/data.js`. Thuế suất nằm ở hàm `taxRate` trong `js/core.js`.
2. Chạy `npm test`.
3. Tăng số phiên bản `V` ở đầu `sw.js` (ví dụ `yen-tam-3` thành `yen-tam-4`) để máy đã cài nhận bản mới. Nếu thêm file mới, bổ sung vào danh sách `FILES`.
4. Đẩy lên nhánh `main`. GitHub Pages tự cập nhật sau vài phút.

## Góp ý và báo lỗi

Dùng mục **Tiện ích → Góp ý** trong app hoặc [tạo issue](https://github.com/naropham/yen-tam/issues). Issue là công khai, đừng ghi thông tin riêng tư.

## Lưu ý

Thông tin về thuế, visa, giờ làm và quy định cửa hàng chỉ để tham khảo, đối chiếu ngày 28/12/2026. Hãy kiểm tra với cơ quan có thẩm quyền trước khi quyết định. Xem [Điều khoản sử dụng](https://naropham.github.io/yen-tam/#/terms).

## Nguồn và giấy phép

| Thành phần | Nguồn |
|---|---|
| Bản đồ, cửa hàng | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL |
| Tìm kiếm | Overpass API, [Photon](https://photon.komoot.io) |
| Chỉ đường | [FOSSGIS](https://routing.openstreetmap.de), OSRM |
| Tỷ giá | [Rates By Exchange Rate API](https://www.exchangerate-api.com), dự phòng [currency-api](https://github.com/fawazahmed0/exchange-api) |
| Thư viện, font | Leaflet (BSD-2-Clause), Potta One và M PLUS Rounded 1c (OFL 1.1) |

Các dịch vụ bản đồ công cộng ở trên chỉ hợp với lượng dùng nhỏ. Khi phát hành rộng rãi hoặc thu phí, cần chuyển sang dịch vụ riêng.

Mã nguồn, Mèo Yên và bộ icon © 2026 naropham. Kho này chưa cấp giấy phép mã nguồn mở, vui lòng hỏi trước khi sử dụng lại.
