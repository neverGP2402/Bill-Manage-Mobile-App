# Phase 4 – Dashboard & Reports

Mục tiêu: hoàn thiện summary cards, bill list search/filter/sort, dashboard reports và chart calculation.

## 4.1. Summary cards

- [ ] Tổng chi phí hợp lệ.
- [ ] Tổng đã thu hồi.
- [ ] Tổng còn phải thu.
- [ ] Tổng bill active.
- [ ] Số bill đã hoàn tiền.
- [ ] Số bill còn công nợ.
- [ ] Bill soft deleted không tính.
- [ ] Total cost lấy từ Bills.
- [ ] Debt/collected lấy từ BillDetails.
- [ ] Không đếm trùng.
- [ ] Không cộng nợ của paid-by cho chính mình.
- [ ] Summary update sau create/edit/delete/restore/payment.
- [ ] Loading/error/empty state.
- [ ] VND formatting.

## 4.2. Bill list

- [ ] Hiển thị tên bill/category.
- [ ] Hiển thị total amount.
- [ ] Hiển thị paid-by.
- [ ] Hiển thị bill date/time.
- [ ] Hiển thị số participants.
- [ ] Hiển thị total collected.
- [ ] Hiển thị outstanding.
- [ ] Hiển thị payment status.
- [ ] Hiển thị deleted status nếu filter.
- [ ] Pull-to-refresh.
- [ ] Skeleton/loading.
- [ ] Empty state chưa có bill.
- [ ] Empty state có CTA Thêm bill đầu tiên.
- [ ] Không có kết quả filter có nút xóa filter.
- [ ] Mất kết nối có thông báo và thử lại.
- [ ] Cache stale được đánh dấu rõ.

## 4.3. Search

- [ ] Tìm theo tên bill.
- [ ] Tìm theo note.
- [ ] Tìm theo tên paid-by.
- [ ] Không phân biệt hoa/thường.
- [ ] Chuẩn hóa dấu tiếng Việt nếu triển khai.
- [ ] Search debounce hợp lý.
- [ ] Search không gây crash với ký tự đặc biệt.
- [ ] Search empty trả toàn bộ.
- [ ] Search kết hợp filter đúng.

## 4.4. Filters

- [ ] Filter trip.
- [ ] Filter date range.
- [ ] Filter paid-by.
- [ ] Filter participant.
- [ ] Filter category.
- [ ] Filter payment status.
- [ ] Filter active/deleted.
- [ ] Filter multiple conditions cùng lúc.
- [ ] Reset filter.
- [ ] Filter state được giữ khi navigation.
- [ ] Deleted user vẫn có thể filter lịch sử nếu cần.
- [ ] Deleted bill filter rõ ràng.
- [ ] Không có kết quả hiển thị đúng.

## 4.5. Sort

- [ ] Mới nhất.
- [ ] Cũ nhất.
- [ ] Amount cao → thấp.
- [ ] Amount thấp → cao.
- [ ] Tên A–Z.
- [ ] Sort tiếng Việt ổn định.
- [ ] Sort không làm thay đổi dữ liệu gốc.
- [ ] Sort kết hợp filter/search.

## 4.6. Reports

- [ ] Tổng chi phí.
- [ ] Chi phí trung bình/người.
- [ ] Chi phí trung bình/ngày.
- [ ] Tổng đã thu.
- [ ] Tổng còn nợ.
- [ ] Hạng mục chi nhiều nhất.
- [ ] Thành viên có khoản phải trả cao nhất.
- [ ] Filter trip.
- [ ] Filter date range.
- [ ] Filter category.
- [ ] Filter member.
- [ ] Report expand/collapse trong Dashboard.
- [ ] Report không tạo tab riêng ở MVP.
- [ ] Bill soft deleted loại khỏi report.
- [ ] Deleted user loại khỏi lựa chọn mới nhưng lịch sử giữ.
- [ ] Total cost lấy Bills.
- [ ] Debt lấy BillDetails.
- [ ] Không đếm trùng.

## 4.7. Charts

- [ ] Pie/donut chi phí theo category.
- [ ] Bar chi phí theo ngày.
- [ ] Horizontal bar nghĩa vụ theo member.
- [ ] Donut đã thu/còn nợ.
- [ ] Line cumulative optional.
- [ ] Chart empty state.
- [ ] Chart loading state.
- [ ] Chart không dùng màu làm tín hiệu duy nhất.
- [ ] Chart có text/legend.
- [ ] Chart hỗ trợ tiếng Việt.
- [ ] Chart không overflow màn hình nhỏ.
- [ ] Chart data đúng unit test.
- [ ] Chart category không tính deleted bill.
- [ ] Chart date range đúng timezone Việt Nam.

## 4.8. Calculation rules

- [ ] Total cost = sum active Bills.total_amount.
- [ ] Collected = sum active BillDetails.amount_paid.
- [ ] Outstanding = sum(amount_due - amount_paid).
- [ ] Bill status từ BillDetails.
- [ ] Member outstanding theo debtor.
- [ ] Member paid theo debtor.
- [ ] Paid-by không nợ chính mình.
- [ ] Bill deleted loại khỏi report.
- [ ] User deleted không được chọn mới nhưng lịch sử giữ.
- [ ] Date filter theo Asia/Ho_Chi_Minh.
- [ ] UTC data được convert đúng.
- [ ] Unit test calculation.
- [ ] Integration test report API.

## 4.9. Dashboard validation

- [ ] Summary card đúng sau create.
- [ ] Summary card đúng sau edit.
- [ ] Summary card đúng sau payment.
- [ ] Summary card đúng sau soft delete/restore.
- [ ] Search/filter/sort đúng.
- [ ] Report filter đúng.
- [ ] Chart data đúng.
- [ ] No data state.
- [ ] Offline/stale state.
- [ ] VND formatting.
- [ ] Android/iOS UI.
- [ ] Ghi deliverable: dashboard/report hoàn chỉnh và tính đúng.

