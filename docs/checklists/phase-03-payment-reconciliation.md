# Phase 3 – Payment & Reconciliation

Mục tiêu: xác nhận thanh toán từng BillDetail/toàn bill, ghi PaymentHistory, tính trạng thái/công nợ chính xác và reconcile bill đã có thanh toán khi sửa.

## 3.1. Payment confirmation – detail

- [ ] Mỗi BillDetail có nút xác nhận nếu còn nợ.
- [ ] Không yêu cầu nhập lại số tiền trong luồng thường.
- [ ] Confirm dialog hiển thị debtor, creditor, amount.
- [ ] Xác nhận đánh dấu đủ phần còn nợ.
- [ ] `amount_paid` sau confirm bằng `amount_due`.
- [ ] `status` chuyển UNPAID → PAID.
- [ ] `paid_at` được ghi.
- [ ] `updated_at` được ghi.
- [ ] Không xác nhận lại khoản đã PAID.
- [ ] Không cho `amount_paid > amount_due`.
- [ ] Chỉ cập nhật BillDetail được chọn.
- [ ] Thành viên khác không bị ảnh hưởng.
- [ ] Tạo PaymentHistory record riêng.
- [ ] PaymentHistory có request ID.
- [ ] Action source là `DETAIL`.
- [ ] Dashboard/cache cập nhật sau thành công.
- [ ] API error không cập nhật UI như success.

## 3.2. Payment confirmation – bill master

- [ ] Nút xác nhận toàn bộ chỉ hiện nếu còn nợ.
- [ ] Confirm dialog hiển thị số thành viên sẽ ghi nhận.
- [ ] Confirm dialog hiển thị tổng amount sẽ ghi nhận.
- [ ] Chỉ cập nhật BillDetails còn nợ.
- [ ] Không thay đổi BillDetails đã PAID.
- [ ] Tạo PaymentHistory riêng cho từng BillDetail chuyển sang PAID.
- [ ] Action source là `BILL_MASTER`.
- [ ] `amount_paid` bằng `amount_due` cho từng dòng.
- [ ] `paid_at` đúng thời điểm xác nhận.
- [ ] Bill status được tính lại.
- [ ] Dashboard/cache/công nợ/report cập nhật.
- [ ] Double submit không tạo duplicate.
- [ ] Retry cùng request ID không tạo duplicate.

## 3.3. PaymentHistory

- [ ] Record có ID.
- [ ] Record có bill_detail_id.
- [ ] Record có bill_id.
- [ ] Record có debtor_user_id.
- [ ] Record có creditor_user_id.
- [ ] Record có amount.
- [ ] Record có paid_at.
- [ ] Record có action_source.
- [ ] Record có request_id.
- [ ] Note optional.
- [ ] Append-only.
- [ ] Không sửa/xóa record qua UI thường.
- [ ] Payment history hiển thị đúng.
- [ ] Bill master tạo một record cho mỗi detail.
- [ ] Detail confirm tạo một record.
- [ ] Không tạo payment giả khi reconcile bill.

## 3.4. Bill status

- [ ] UNPAID khi chưa có khoản nào thanh toán.
- [ ] PARTIAL khi có ít nhất một PAID và một UNPAID.
- [ ] PAID khi tất cả active BillDetails PAID.
- [ ] NO_DEBT khi bill không có khoản nợ.
- [ ] Status được tính từ BillDetails.
- [ ] Không cho user sửa status thủ công.
- [ ] Bill soft deleted không tính dashboard mặc định.
- [ ] Bill status update sau detail payment.
- [ ] Bill status update sau bill payment.
- [ ] Bill status update sau edit/reconcile.

## 3.5. Member debt

- [ ] Member outstanding = sum(amount_due - amount_paid) theo debtor.
- [ ] Member paid = sum(amount_paid) theo debtor.
- [ ] Member obligation = sum(amount_due) theo debtor.
- [ ] Không cộng nợ của paid-by cho chính mình.
- [ ] Soft deleted bill loại khỏi dashboard mặc định.
- [ ] Soft deleted user vẫn giữ lịch sử.
- [ ] Member detail cập nhật sau payment.
- [ ] Member debt report không đếm trùng.
- [ ] Unit test công thức member debt.

## 3.6. Edit bill with payment history

- [ ] Edit bill chưa có payment pass.
- [ ] Edit bill đã có payment hiển thị cảnh báo.
- [ ] Cảnh báo nêu dữ liệu ảnh hưởng công nợ.
- [ ] Không âm thầm làm mất lịch sử payment.
- [ ] Reconcile BillDetails giữ lịch sử có thể đối chiếu.
- [ ] Reconcile cập nhật phần còn nợ.
- [ ] Không tạo payment giả.
- [ ] Nếu đổi paid-by, yêu cầu xác nhận rõ ràng hoặc chặn.
- [ ] Nếu đổi allocation khiến reconcile không an toàn, yêu cầu xác nhận hoặc chặn.
- [ ] Không cho reconcile làm `amount_paid > amount_due`.
- [ ] Không cho reconcile làm payment history không khớp.
- [ ] `updated_at` được ghi.
- [ ] Conflict `updated_at` được phát hiện.
- [ ] Conflict tải lại dữ liệu và yêu cầu xác nhận.
- [ ] Không ghi đè dữ liệu mới hơn âm thầm.

## 3.7. Atomicity and recovery

- [ ] Apps Script dùng LockService cho payment.
- [ ] Apps Script đọc lại dữ liệu trong critical section.
- [ ] Apps Script cập nhật BillDetails và PaymentHistory trong cùng critical section.
- [ ] Apps Script kiểm tra payment duplicate.
- [ ] Apps Script trả success/failure rõ ràng.
- [ ] Apps Script có request ID/idempotency.
- [ ] Nếu ghi nhiều sheet lỗi giữa chừng, phát hiện inconsistency.
- [ ] Có recovery/reconcile cho BillDetails và PaymentHistory.
- [ ] Không để UI hiện success khi backend chưa commit.
- [ ] App đóng trong lúc lưu không tạo success giả.
- [ ] Retry không tạo payment trùng.
- [ ] Test lỗi giữa chừng.
- [ ] Test lock timeout.
- [ ] Test concurrent confirm.

## 3.8. Payment validation

- [ ] Confirm detail pass.
- [ ] Confirm bill pass.
- [ ] Confirm bill chỉ cập nhật unpaid details.
- [ ] Confirm detail không ảnh hưởng detail khác.
- [ ] Confirm paid detail bị chặn.
- [ ] Double tap không duplicate.
- [ ] Retry cùng request ID không duplicate.
- [ ] PaymentHistory đúng số record.
- [ ] Bill status UNPAID → PARTIAL → PAID đúng.
- [ ] Dashboard update.
- [ ] Member debt update.
- [ ] Edit bill after payment reconcile đúng.
- [ ] Edit paid-by unsafe bị chặn/cảnh báo.
- [ ] Ghi deliverable: nghiệp vụ hoàn tiền chính xác và có thể truy vết.

