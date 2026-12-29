# Phase 1 – Google Sheets Backend

Mục tiêu: tạo Google Spreadsheet template và Apps Script API đọc/ghi dữ liệu an toàn, validate server-side, có lock/idempotency và tài liệu deploy.

## 1.1. Spreadsheet template

- [ ] Tạo Google Spreadsheet mới cho development.
- [ ] Tạo sheet `Trips`.
- [ ] Tạo sheet `Users`.
- [ ] Tạo sheet `Categories`.
- [ ] Tạo sheet `Bills`.
- [ ] Tạo sheet `BillDetails`.
- [ ] Tạo sheet `PaymentHistory`.
- [ ] Header từng sheet đúng tên cột yêu cầu.
- [ ] Không thay đổi tên header sau khi API phụ thuộc vào nó.
- [ ] Đặt đúng thứ tự cột theo schema.
- [ ] Seed 6 categories: Ăn uống, Di chuyển, Khách sạn, Vui chơi, Mua sắm, Khác.
- [ ] Category seed có `id`, `name`, `icon`, `color`, `sort_order`, `is_active`.
- [ ] Tạo spreadsheet mẫu development riêng, không dùng production data làm demo.
- [ ] Ghi Spreadsheet ID vào tài liệu setup nhưng không commit secret.
- [ ] Kiểm tra quyền truy cập Spreadsheet.
- [ ] Kiểm tra Viewer/Editor sharing theo mô hình single-owner.

## 1.2. Apps Script structure

- [ ] Tạo `Code.gs` entry point.
- [ ] Tạo `Config.gs`.
- [ ] Tạo `Router.gs`.
- [ ] Tạo `Validators.gs`.
- [ ] Tạo `Repositories/`.
- [ ] Tạo `Services/`.
- [ ] Tạo `README.md` deploy.
- [ ] Tách route/action khỏi repository/data access.
- [ ] Tách validation khỏi business logic.
- [ ] Tách lock/idempotency khỏi CRUD đơn giản.
- [ ] Không log token, secret hoặc dữ liệu nhạy cảm.
- [ ] Không trả stack trace hoặc secret cho client.

## 1.3. API contract

- [ ] Request format có `action`, `requestId`, `payload`.
- [ ] Response success có `success`, `data`, `error`, `meta`.
- [ ] Response error có `code`, `message`, `meta.requestId`.
- [ ] `meta.timestamp` dùng ISO 8601 UTC.
- [ ] Tiền trả về luôn number integer.
- [ ] Không trả chuỗi tiền có dấu phân cách.
- [ ] Chuẩn hóa ISO date/datetime.
- [ ] `app.health` hoạt động.
- [ ] `trip.list/create/update` hoạt động.
- [ ] `user.list/create/update/softDelete/restore` hoạt động.
- [ ] `category.list` hoạt động.
- [ ] `bill.list/get/create/update/softDelete/restore` hoạt động.
- [ ] `payment.confirmDetail/confirmBill/history` hoạt động.
- [ ] `report.summary/expenses` hoạt động.
- [ ] Action không tồn tại trả error rõ ràng.
- [ ] Error phân biệt validation, not found, conflict, unauthorized, server error.
- [ ] API không phụ thuộc số thứ tự dòng làm ID.

## 1.4. Server-side validation

- [ ] Validate `action` và `requestId`.
- [ ] Validate payload object.
- [ ] Validate UUID.
- [ ] Validate required fields.
- [ ] Validate total amount > 0.
- [ ] Validate bill name không rỗng.
- [ ] Validate paid-by user tồn tại và chưa xóa mềm.
- [ ] Validate participants tồn tại và chưa xóa mềm.
- [ ] Validate split method `EQUAL`/`CUSTOM`.
- [ ] Validate tổng phân bổ bằng total amount.
- [ ] Validate không có phân bổ âm.
- [ ] Validate bill/trip/user/category relationship.
- [ ] Validate soft-delete/restore state.
- [ ] Validate payment detail tồn tại.
- [ ] Validate không xác nhận lại khoản đã PAID.
- [ ] Validate `amount_paid <= amount_due`.
- [ ] Validate request ID hợp lệ.
- [ ] Không chỉ validate ở mobile.

## 1.5. Lock và idempotency

- [ ] Dùng `LockService` cho create/update/delete/restore payment.
- [ ] Dùng lock cho thao tác cập nhật nhiều sheet.
- [ ] Đọc lại dữ liệu hiện tại trong critical section.
- [ ] Kiểm tra trạng thái trước khi ghi.
- [ ] Tạo request ID/idempotency key cho thao tác ghi.
- [ ] Lưu hoặc kiểm tra request ID trước khi ghi.
- [ ] Retry cùng request ID không tạo record trùng.
- [ ] Retry cùng request ID trả cùng kết quả hợp lý.
- [ ] Không retry mù thao tác ghi không idempotent.
- [ ] Lock timeout có xử lý lỗi rõ ràng.
- [ ] Không giữ lock quá lâu.
- [ ] Có chiến lược phát hiện lỗi giữa chừng khi ghi nhiều sheet.
- [ ] Có chiến lược reconcile/recovery cho PaymentHistory/BillDetails.
- [ ] Có test retry/idempotency.

## 1.6. Repository and data access

- [ ] Đọc sheet theo header cố định.
- [ ] Map header sang object.
- [ ] Không dùng số thứ tự dòng làm ID.
- [ ] Parse boolean/number/date đúng.
- [ ] Dữ liệu sai kiểu trả validation/error rõ ràng.
- [ ] UUID trùng được phát hiện.
- [ ] Record không tồn tại trả not found.
- [ ] Soft-delete dùng `is_deleted`, `deleted_at`.
- [ ] Restore cập nhật `is_deleted`, `deleted_at`.
- [ ] `created_at`/`updated_at` được ghi đúng.
- [ ] Append-only PaymentHistory không bị sửa/xóa bởi UI API thông thường.
- [ ] `PaymentHistory.request_id` được lưu.
- [ ] BillDetails được tạo theo quy tắc không tạo nợ cho chính người thanh toán.

## 1.7. Security and deployment

- [ ] Apps Script Web App URL được deploy.
- [ ] Chọn cơ chế execute/access phù hợp single-owner.
- [ ] Ghi rõ giới hạn bảo mật của public endpoint.
- [ ] Apps Script kiểm tra token/secret hoặc cơ chế xác thực phù hợp nếu dùng.
- [ ] Không nhúng secret vào mobile.
- [ ] Không cấp quyền Editor cho viewer.
- [ ] Kiểm tra quyền Spreadsheet.
- [ ] Kiểm tra quyền execute Apps Script.
- [ ] Không log secret/token.
- [ ] Không expose stack trace.
- [ ] Tài liệu deploy mô tả version, access và rollback.
- [ ] Tài liệu mô tả cách rotate secret nếu có.

## 1.8. Backend test

- [ ] `app.health` trả success.
- [ ] CRUD trip hoạt động.
- [ ] CRUD user hoạt động.
- [ ] Soft delete/restore user hoạt động.
- [ ] Category list trả seed categories.
- [ ] Bill create tạo Bill và BillDetails đúng.
- [ ] Bill update reconcile đúng.
- [ ] Bill soft delete/restore hoạt động.
- [ ] Payment detail cập nhật BillDetail và PaymentHistory.
- [ ] Payment bill cập nhật tất cả khoản còn nợ.
- [ ] Retry payment không tạo record trùng.
- [ ] Double submit không tạo duplicate.
- [ ] Validation lỗi trả error code đúng.
- [ ] Sheet/header sai trả error rõ ràng.
- [ ] Spreadsheet ID/url sai trả error rõ ràng.
- [ ] Timeout xử lý được.
- [ ] Integration test Apps Script có thể chạy lại.
- [ ] Ghi deliverable: API đọc/ghi dữ liệu và tài liệu cấu hình.

