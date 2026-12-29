# Release & Definition of Done

Mục tiêu: xác nhận MVP đủ điều kiện release và có bằng chứng kiểm thử, tài liệu setup/deploy và xử lý lỗi.

## 7.1. Functional release gate

- [ ] App chạy ổn định trên thiết bị mobile mục tiêu.
- [ ] Có 4 khu vực điều hướng chính.
- [ ] CRUD bill hoạt động.
- [ ] CRUD user hoạt động.
- [ ] Soft delete/restore user hoạt động.
- [ ] Soft delete/restore bill hoạt động.
- [ ] EQUAL split chính xác.
- [ ] CUSTOM split chính xác.
- [ ] Bill detail/full detail hoạt động.
- [ ] Quick View bottom sheet hoạt động.
- [ ] Confirm detail hoạt động.
- [ ] Confirm bill master hoạt động.
- [ ] PaymentHistory được ghi.
- [ ] Dashboard/report tính đúng.
- [ ] Google Sheets là source of truth.
- [ ] Apps Script API hoạt động.
- [ ] Không có hard delete UI.
- [ ] Không hỗ trợ partial payment trong MVP.
- [ ] Một paid-by cho mỗi bill.
- [ ] Một app owner.

## 7.2. Data integrity gate

- [ ] Tổng phân bổ bằng total amount.
- [ ] Người thanh toán không nợ chính mình.
- [ ] Không tạo BillDetail cho nợ tự trả.
- [ ] BillDetails reconcile đúng.
- [ ] Payment history không mất.
- [ ] `amount_paid <= amount_due`.
- [ ] Bill status tính từ BillDetails.
- [ ] Deleted bill loại khỏi report mặc định.
- [ ] Deleted user lịch sử giữ nguyên.
- [ ] No duplicate payment.
- [ ] Idempotency pass.
- [ ] Lock pass.
- [ ] Recovery/reconcile pass.
- [ ] Conflict update_at pass.
- [ ] No silent overwrite.

## 7.3. Security gate

- [ ] Không nhúng private key/service account key.
- [ ] Không nhúng secret/token trong source/build.
- [ ] Không log secret/token.
- [ ] Không log dữ liệu nhạy cảm.
- [ ] Viewer không có Editor quyền.
- [ ] Apps Script access phù hợp single-owner.
- [ ] Public endpoint limitation được ghi rõ.
- [ ] Spreadsheet permission đúng.
- [ ] Apps Script execute permission đúng.
- [ ] Secret rotation documented nếu có.
- [ ] Error không trả stack trace.

## 7.4. Error handling gate

- [ ] Không có internet.
- [ ] Apps Script timeout.
- [ ] Apps Script error.
- [ ] Spreadsheet ID sai.
- [ ] API URL sai.
- [ ] Không có quyền Spreadsheet.
- [ ] Sheet/header không tồn tại.
- [ ] Data sai kiểu.
- [ ] UUID trùng.
- [ ] Bill/user không tồn tại.
- [ ] User deleted.
- [ ] Tổng phân bổ sai.
- [ ] Confirm duplicate.
- [ ] Ghi nhiều sheet lỗi giữa chừng.
- [ ] App đóng lúc lưu.
- [ ] Error message tiếng Việt.
- [ ] Có retry/reload/cancel.
- [ ] Không hiện stack trace.

## 7.5. Test gate

- [ ] Unit test split equal.
- [ ] Unit test split custom.
- [ ] Unit test VND remainder.
- [ ] Unit test debt formula.
- [ ] Unit test member paid/outstanding.
- [ ] Unit test bill status.
- [ ] Unit test report calculation.
- [ ] Integration test Apps Script.
- [ ] Integration test create bill.
- [ ] Integration test edit/reconcile.
- [ ] Integration test payment detail.
- [ ] Integration test payment bill.
- [ ] Integration test retry/idempotency.
- [ ] Integration test concurrent payment.
- [ ] UI test core flow.
- [ ] Android device test.
- [ ] iOS device/simulator test nếu target.
- [ ] Small screen test.
- [ ] Large screen test.
- [ ] Keyboard test.
- [ ] Vietnamese text test.
- [ ] VND formatting test.
- [ ] Accessibility basic test.
- [ ] Test result được lưu hoặc ghi trong release note.

## 7.6. Documentation gate

- [ ] `PROJECT_REQUIREMENTS.md` cập nhật nếu requirement thay đổi.
- [ ] API contract document.
- [ ] Google Sheets setup document.
- [ ] Apps Script deploy document.
- [ ] Local development setup.
- [ ] Environment/config document.
- [ ] Test plan.
- [ ] Known issues.
- [ ] Release note.
- [ ] Rollback document.
- [ ] Secret rotation document nếu có.
- [ ] Phase report cho từng phase.

## 7.7. Release readiness

- [ ] Build Android thành công.
- [ ] Build iOS thành công nếu target.
- [ ] App version/build number đúng.
- [ ] Production Spreadsheet ID đúng.
- [ ] Production Apps Script URL đúng.
- [ ] Production permission đúng.
- [ ] Production category seed đúng.
- [ ] Production data không bị demo/mock.
- [ ] No debug log.
- [ ] No development endpoint.
- [ ] No test secret.
- [ ] Crash-free smoke test.
- [ ] Core flow smoke test.
- [ ] Backup/restore procedure documented.
- [ ] Known issue accepted.
- [ ] Owner xác nhận release.
- [ ] DoD tất cả checklist quan trọng đều pass.
