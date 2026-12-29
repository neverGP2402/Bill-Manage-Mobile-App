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

## Actions

- `app.health`
- `trip.list/create/update`
- `user.list/create/update/softDelete/restore`
- `category.list`
- `bill.list/get/create/update/softDelete/restore`
- `payment.confirmDetail/confirmBill/history`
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
