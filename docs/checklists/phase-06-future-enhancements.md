# Phase 6 – Future Enhancements

Phần này không thuộc MVP. Chỉ bắt đầu sau khi MVP đạt Definition of Done và người quản lý xác nhận ưu tiên.

## 6.1. Offline cache and write queue

- [ ] Xác định offline behavior.
- [ ] Cache dữ liệu đã tải.
- [ ] Hiển thị stale/offline rõ ràng.
- [ ] Draft bill local.
- [ ] Write queue.
- [ ] Retry queue.
- [ ] Conflict resolution.
- [ ] Idempotency cho queued writes.
- [ ] Không giả lập lưu thành công khi chưa sync.
- [ ] Reconcile queue với Sheets.
- [ ] Test app đóng giữa queued write.

## 6.2. Export

- [ ] Xuất Excel.
- [ ] Xuất PDF.
- [ ] Export filters.
- [ ] Export bill detail.
- [ ] Export report.
- [ ] Unicode tiếng Việt trong file.
- [ ] VND formatting.
- [ ] File share.
- [ ] Permission storage.
- [ ] Test file mở được.

## 6.3. Backup and restore

- [ ] Sao lưu dữ liệu.
- [ ] Khôi phục dữ liệu có xác nhận.
- [ ] Backup chứa schema/version.
- [ ] Restore validation.
- [ ] Restore không ghi đè âm thầm.
- [ ] Restore conflict.
- [ ] Test backup/restore.
- [ ] Không xóa dữ liệu production ngoài xác nhận.

## 6.4. Receipt photo/OCR

- [ ] Chụp ảnh hóa đơn.
- [ ] Chọn ảnh từ gallery.
- [ ] Upload/attach ảnh.
- [ ] OCR optional.
- [ ] Không gửi dữ liệu nhạy cảm ngoài phạm vi.
- [ ] Storage policy.
- [ ] OCR accuracy không được làm thay đổi dữ liệu tài chính tự động.
- [ ] Review trước khi lưu.

## 6.5. Theme builder

- [ ] Chọn theme preset.
- [ ] Chọn primary.
- [ ] Chọn background.
- [ ] Chọn accent.
- [ ] Light/Dark.
- [ ] Avatar style.
- [ ] Mascot.
- [ ] Animation toggle.
- [ ] App icon customization nếu nền tảng hỗ trợ.
- [ ] Preview trước khi apply.
- [ ] Reset theme.
- [ ] Persist theme.

## 6.6. Shareable trip report

- [ ] Tổng kết chuyến đi.
- [ ] Summary.
- [ ] Debt settlement.
- [ ] Report chart.
- [ ] Share link/file.
- [ ] Privacy policy.
- [ ] Viewer permission.
- [ ] Không expose dữ liệu nhạy cảm.
- [ ] Test share.

## 6.7. Future enhancement gate

- [ ] MVP DoD đã đạt.
- [ ] Người quản lý xác nhận ưu tiên.
- [ ] Scope từng feature được xác định.
- [ ] Schema/business rule impact được review.
- [ ] Security/privacy impact được review.
- [ ] Test plan được tạo.
- [ ] Không triển khai feature ngoài yêu cầu đã xác nhận.

