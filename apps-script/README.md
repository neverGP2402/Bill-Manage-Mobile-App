# Apps Script Backend

## Cấu hình

1. Tạo Google Spreadsheet với 6 sheet: `Trips`, `Users`, `Categories`, `Bills`, `BillDetails`, `PaymentHistory`.
2. Header từng sheet phải đúng `HEADERS` trong `Code.gs`.
3. Trong Apps Script project, mở Project Settings → Script Properties.
4. Tạo `SPREADSHEET_ID` bằng ID Google Spreadsheet.
5. Dán `Code.gs` vào Apps Script.
6. Deploy → New deployment → Web app.
7. Execute as: Me.
8. Who has access: chỉ người cần hoặc Anyone nếu mô hình public endpoint; ghi rõ giới hạn bảo mật.
9. Copy Web App URL vào app Settings.

## API

Request:

```json
{"action":"app.health","requestId":"uuid","payload":{}}
```

Response:

```json
{"success":true,"data":{},"error":null,"meta":{"requestId":"uuid","timestamp":"ISO"}}
```

## Upload ảnh bill

- App gửi ảnh thành các chunk POST 32 KiB; dữ liệu tạm được lưu trong thư mục Drive `Bill Manager Upload Temp`, không dùng `PropertiesService`.
- Khi finalize thành công, app ghép các chunk thành ảnh trong `Bill Manager Images` rồi dọn dữ liệu tạm. Nếu upload lỗi, app gọi action hủy; dữ liệu tạm quá 24 giờ cũng được dọn ở lần upload tiếp theo.
- Ảnh có thể được finalize với ID bill nháp trước khi hàng bill được tạo; thao tác tạo bill sau đó phải dùng đúng ID này.
- Không đặt giới hạn kích thước ảnh trong app, nhưng dung lượng Drive, thời gian chạy và hạn mức dịch vụ của Google vẫn áp dụng.
- Sau khi sửa `Code.gs`, cần cập nhật Web app deployment sang version mới; nếu không, endpoint vẫn chạy mã cũ.

## Actions

- `app.health`
- `trip.list/create/update`
- `user.list/create/update/softDelete/restore`
- `category.list`
- `bill.list/get/create/update/softDelete/restore`
- `payment.confirmDetail/confirmBill/history`
- `billImage.list/uploadChunk/uploadFinalize/uploadAbort/delete/deleteByBill`
- `report.summary/expenses`

## Bảo mật

- Apps Script public endpoint có giới hạn bảo mật; không chứa secret trong mobile.
- Không cấp Viewer quyền Editor.
- Không log token/secret.
- Production nên dùng token/secret hoặc cơ chế xác thực phù hợp.
- Script Properties `SPREADSHEET_ID` không được commit vào source.

## Idempotency

Các write action dùng `requestId` và `PropertiesService`. Retry cùng requestId trả cached result. `LockService` bảo vệ thao tác ghi.

## Header

Header phải đúng schema `PROJECT_REQUIREMENTS.md`. Không đổi tên cột sau khi deploy.
