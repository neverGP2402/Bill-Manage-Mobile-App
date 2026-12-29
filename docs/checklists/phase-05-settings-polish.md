# Phase 5 – Settings & Polish

Mục tiêu: hoàn thiện cấu hình Google Sheets, sync/refresh, app information, theme preferences, error/loading states, animation và kiểm thử thiết bị thật.

## 5.1. Google Sheets configuration

- [ ] Nhập Spreadsheet ID.
- [ ] Nhập Apps Script Web App URL.
- [ ] Validate URL.
- [ ] Validate Spreadsheet ID.
- [ ] Lưu cấu hình local an toàn.
- [ ] Không hiển thị secret/token plaintext.
- [ ] Không nhúng secret vào source/build/log.
- [ ] Nút test connection.
- [ ] Test connection gọi `app.health`.
- [ ] Hiển thị lỗi kết nối rõ ràng.
- [ ] Hướng dẫn xử lý URL/Spreadsheet/permission.
- [ ] Nút mở Google Sheets.
- [ ] Mở Sheets bằng URL đúng.
- [ ] Hiển thị thời gian sync gần nhất.
- [ ] Nút refresh/sync.
- [ ] Pull-to-refresh danh sách.
- [ ] Sync update cache.
- [ ] Cache stale được đánh dấu.
- [ ] Không giả lập lưu thành công khi API lỗi.

## 5.2. App information

- [ ] Hiển thị app name.
- [ ] Hiển thị version.
- [ ] Hiển thị mô tả.
- [ ] Hiển thị author.
- [ ] Version build đúng.
- [ ] About screen hoạt động.
- [ ] Không expose internal secret.

## 5.3. Theme preferences

- [ ] Pastel default theme.
- [ ] Light/Dark mode nếu triển khai.
- [ ] Theme preference lưu local.
- [ ] Theme áp dụng toàn app.
- [ ] Theme không làm mất data.
- [ ] Theme custom builder không thuộc MVP.
- [ ] Avatar style custom không thuộc MVP.
- [ ] Mascot custom không thuộc MVP.
- [ ] App icon custom không thuộc MVP.
- [ ] Animation toggle nếu triển khai.

## 5.4. Loading, empty, error, success

- [ ] Loading skeleton phù hợp.
- [ ] Empty state chưa có bill.
- [ ] Empty state chưa có user.
- [ ] Empty state không có filter result.
- [ ] Error state mất mạng.
- [ ] Error state timeout.
- [ ] Error state API.
- [ ] Error state Spreadsheet ID/url sai.
- [ ] Error state permission.
- [ ] Error state sheet/header sai.
- [ ] Error state data sai kiểu.
- [ ] Success toast/dialog.
- [ ] Retry action.
- [ ] Cancel action.
- [ ] Reload action.
- [ ] Error message tiếng Việt dễ hiểu.
- [ ] Không hiện stack trace.
- [ ] Không hiện secret/token.

## 5.5. Animation and interaction

- [ ] Animation nhẹ.
- [ ] Không ảnh hưởng performance.
- [ ] Không làm thao tác chính chậm.
- [ ] Bottom sheet animation.
- [ ] Button pressed feedback.
- [ ] Loading indicator.
- [ ] Success animation nhẹ nếu có.
- [ ] Animation toggle nếu cần.
- [ ] Reduced motion/accessibility nếu nền tảng hỗ trợ.
- [ ] Không dùng animation làm tín hiệu duy nhất.

## 5.6. Accessibility

- [ ] Button có accessibility label.
- [ ] Icon-only button có label.
- [ ] Status có text/icon ngoài màu.
- [ ] Touch target đủ lớn.
- [ ] Contrast đủ.
- [ ] Font hỗ trợ tiếng Việt.
- [ ] Screen reader đọc thứ tự hợp lý.
- [ ] Form input có label.
- [ ] Error có accessible announcement nếu có thể.
- [ ] Keyboard navigation cơ bản.

## 5.7. Device and platform testing

- [ ] Android nhỏ.
- [ ] Android lớn.
- [ ] iOS nhỏ nếu target.
- [ ] iOS lớn nếu target.
- [ ] Landscape nếu hỗ trợ.
- [ ] Keyboard không che input.
- [ ] Safe area.
- [ ] Notch/status bar.
- [ ] Bottom tab không che content.
- [ ] Bottom sheet không che action.
- [ ] Text tiếng Việt có dấu render đúng.
- [ ] VND formatting đúng.
- [ ] Navigation gesture/back.
- [ ] Rotation không mất draft nếu cần.
- [ ] App resume không crash.
- [ ] App background/foreground.
- [ ] Test thiết bị thật.

## 5.8. Settings and polish validation

- [ ] Connection test pass.
- [ ] URL/Spreadsheet invalid error.
- [ ] Permission error.
- [ ] Sync/refresh pass.
- [ ] Last sync time đúng.
- [ ] Open Sheets pass.
- [ ] Theme persist.
- [ ] Loading/empty/error pass.
- [ ] Animation không lag.
- [ ] Accessibility cơ bản pass.
- [ ] Android/iOS target pass.
- [ ] Ghi deliverable: MVP sẵn sàng sử dụng.

