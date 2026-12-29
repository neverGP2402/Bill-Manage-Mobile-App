# Phase 2 – Core CRUD

Mục tiêu: hoàn thiện CRUD trip/user/bill, chia tiền EQUAL/CUSTOM, soft delete/restore, Quick View và Bill Detail.

## 2.1. Data models and schemas

- [ ] Tạo TypeScript types cho Trip, User, Category, Bill, BillDetail, PaymentHistory.
- [ ] Tạo Zod schemas cho input/output.
- [ ] Tiền là integer VND.
- [ ] Date/datetime dùng ISO 8601.
- [ ] `is_deleted`/`deleted_at` được map đúng.
- [ ] `created_at`/`updated_at` được map đúng.
- [ ] API response được normalize về cùng shape.
- [ ] Không dùng `any` để bypass type.
- [ ] Không dùng cast không cần thiết.
- [ ] Schema validation test được thêm cho input quan trọng.

## 2.2. API client and cache

- [ ] Tạo API client cho Apps Script Web App URL.
- [ ] Request có `action`, `requestId`, `payload`.
- [ ] Response parse và validate.
- [ ] Error map về user-friendly error.
- [ ] Timeout/retry hợp lý.
- [ ] Không retry mù thao tác ghi.
- [ ] TanStack Query dùng cho API/cache nếu đã chọn.
- [ ] Query key ổn định.
- [ ] Mutation invalidate/refetch đúng.
- [ ] Sau ghi thành công cập nhật cache tương ứng.
- [ ] API lỗi không hiển thị dữ liệu như đã lưu thành công.
- [ ] Có loading/error state.

## 2.3. Trip management

- [ ] Hiển thị danh sách trip.
- [ ] Tạo trip.
- [ ] Sửa trip.
- [ ] Chọn trip hiện tại.
- [ ] Trip có name, description, start/end date, currency.
- [ ] Currency mặc định VND.
- [ ] Validation name không rỗng.
- [ ] Trip soft delete/restore nếu UI có hỗ trợ.
- [ ] MVP có thể ưu tiên một trip đang hoạt động.
- [ ] Data model hỗ trợ nhiều trip.
- [ ] Trip đang chọn được lưu local preference nếu cần.

## 2.4. User management

- [ ] Hiển thị danh sách user.
- [ ] Avatar màu hoặc avatar fallback.
- [ ] Tạo user với name.
- [ ] Sửa name/avatar color/note.
- [ ] Validation name không rỗng.
- [ ] Soft delete user.
- [ ] Restore user.
- [ ] User đã xóa mềm không xuất hiện trong lựa chọn bill mới.
- [ ] User đã xóa mềm vẫn hiển thị trong lịch sử bill cũ.
- [ ] Lịch sử bill cũ vẫn hiển thị tên user đúng.
- [ ] Cảnh báo nếu user còn công nợ trước khi soft delete.
- [ ] Không có hard delete trên UI.
- [ ] User detail hiển thị tổng nghĩa vụ/đã trả/còn nợ.
- [ ] User detail hiển thị bill liên quan.
- [ ] User detail hiển thị lịch sử thanh toán.

## 2.5. Bill form – create/edit

- [ ] Dùng chung form CREATE/EDIT.
- [ ] Trip required.
- [ ] Name required.
- [ ] Category optional.
- [ ] Total Amount required và > 0.
- [ ] Paid By User required.
- [ ] Participants required ít nhất 1.
- [ ] Split Method required `EQUAL`/`CUSTOM`.
- [ ] Note optional.
- [ ] Bill Date required.
- [ ] Edit nạp dữ liệu hiện tại.
- [ ] Edit cập nhật `updated_at`.
- [ ] Không cho user đã xóa mềm tham gia bill mới.
- [ ] Không cho paid-by user đã xóa mềm.
- [ ] Không lưu trùng khi double tap.
- [ ] Submit disabled trong lúc đang lưu.
- [ ] Submit có request ID.
- [ ] Validation tiếng Việt dễ hiểu.
- [ ] Keyboard không che input.
- [ ] Form hỗ trợ màn hình nhỏ/lớn.

## 2.6. EQUAL split

- [ ] Chia đều tổng bill cho participants.
- [ ] Người thanh toán có thể là participant.
- [ ] Người thanh toán không tạo nợ cho chính mình.
- [ ] Tổng phần tất cả participants bằng total amount.
- [ ] Phần dư VND được xử lý ổn định.
- [ ] Tổng sau chia bằng đúng total amount.
- [ ] Quy tắc phân bổ phần dư được ghi rõ.
- [ ] Không tạo BillDetail cho người thanh toán tự trả.
- [ ] Nếu người thanh toán có phần chi phí của mình, phần đó được ghi nhận trong phân bổ nhưng không tạo nợ.
- [ ] Unit test chia đều.
- [ ] Unit test phần dư.
- [ ] Unit test paid-by participant.

## 2.7. CUSTOM split

- [ ] Cho nhập số tiền từng participant.
- [ ] Hiển thị tổng đã phân bổ.
- [ ] Hiển thị số còn thiếu/thừa realtime.
- [ ] Không cho phân bổ âm.
- [ ] Không cho lưu nếu tổng khác total amount.
- [ ] Người thanh toán có thể là participant.
- [ ] Người thanh toán không tạo nợ cho chính mình.
- [ ] Tổng participant bằng total amount.
- [ ] Unit test custom split hợp lệ.
- [ ] Unit test custom split thiếu/thừa.
- [ ] Unit test custom split âm.

## 2.8. Bill CRUD and soft delete

- [ ] Bill list hiển thị bill active.
- [ ] Bill detail hiển thị thông tin chung.
- [ ] Bill detail hiển thị phân bổ.
- [ ] Bill detail hiển thị BillDetails.
- [ ] Bill detail hiển thị trạng thái từng người.
- [ ] Tạo bill.
- [ ] Sửa bill.
- [ ] Soft delete bill.
- [ ] Restore bill.
- [ ] Bill đã xóa không tính dashboard mặc định.
- [ ] Restore bill làm bill tính lại báo cáo nếu hợp lệ.
- [ ] Không có hard delete.
- [ ] Soft delete có confirm dialog.
- [ ] Restore có confirm dialog.
- [ ] Bill đã xóa có trạng thái rõ ràng.
- [ ] Bill history không bị mất sau soft delete.

## 2.9. Bill Quick View

- [ ] Mở Quick View khi nhấn bill.
- [ ] Hiển thị tên bill.
- [ ] Hiển thị tổng tiền.
- [ ] Hiển thị paid-by.
- [ ] Hiển thị thời gian.
- [ ] Hiển thị category.
- [ ] Hiển thị note.
- [ ] Hiển thị participants và amount due.
- [ ] Hiển thị status từng người.
- [ ] Hiển thị đã thu/còn nợ.
- [ ] Action xem chi tiết full.
- [ ] Action chỉnh sửa.
- [ ] Action xác nhận toàn bộ nếu còn nợ.
- [ ] Bottom sheet đóng/mở đúng.
- [ ] Bottom sheet hỗ trợ màn hình nhỏ.
- [ ] Swipe/back đóng sheet.

## 2.10. Full Bill Detail

- [ ] Hiển thị thông tin chung.
- [ ] Hiển thị phân bổ chi phí.
- [ ] Hiển thị BillDetails.
- [ ] Hiển thị trạng thái từng người.
- [ ] Hiển thị lịch sử xác nhận.
- [ ] Hiển thị tổng đã thu.
- [ ] Hiển thị tổng còn nợ.
- [ ] Action edit.
- [ ] Action xác nhận từng người.
- [ ] Action xác nhận toàn bộ.
- [ ] Action soft delete.
- [ ] Action restore nếu đã xóa.
- [ ] Navigation back đúng.
- [ ] Empty/error/loading state.

## 2.11. Core CRUD validation

- [ ] Tạo bill EQUAL pass.
- [ ] Tạo bill CUSTOM pass.
- [ ] Tạo bill không có participant bị chặn.
- [ ] Tạo bill phân bổ sai bị chặn.
- [ ] Tạo bill paid-by deleted bị chặn.
- [ ] Edit bill chưa thanh toán pass.
- [ ] Soft delete/restore bill pass.
- [ ] Soft delete/restore user pass.
- [ ] Bill old history vẫn hiển thị user name.
- [ ] Double tap không tạo duplicate.
- [ ] API error không hiện success.
- [ ] Ghi deliverable: CRUD bill/user và chia tiền hoạt động.

