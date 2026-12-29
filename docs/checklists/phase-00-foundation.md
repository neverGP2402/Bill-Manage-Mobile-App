# Phase 0 – Project Foundation

Mục tiêu: tạo nền tảng Expo React Native + TypeScript có navigation, theme, lint/format và component dùng chung để các phase sau phát triển an toàn.

## 0.1. Kiểm tra môi trường

- [ ] Xác định Node.js, npm/yarn/pnpm và Expo CLI tương thích.
- [ ] Kiểm tra phiên bản Expo SDK, React Native và React hiện có hoặc phù hợp.
- [ ] Kiểm tra Android/iOS target và thiết bị/emulator để test.
- [ ] Ghi lại phiên bản công cụ trong tài liệu setup.
- [ ] Không cài thư viện trùng chức năng.
- [ ] Kiểm tra tương thích từng thư viện trước khi cài.
- [ ] Lưu quyết định chọn Expo Router hoặc React Navigation.

## 0.2. Khởi tạo project

- [ ] Tạo Expo React Native project bằng TypeScript.
- [ ] Cấu hình tên app và package/bundle identifier hợp lý.
- [ ] Cấu hình app entry point.
- [ ] Cấu hình `app.json`/`app.config`.
- [ ] Cấu hình environment/config để API URL và Spreadsheet ID không bị hard-code trong code nghiệp vụ.
- [ ] Không nhúng secret/private key vào mobile source hoặc build.
- [ ] App khởi động được trên emulator/device.
- [ ] App khởi động lại không crash sau khi đóng/mở.

## 0.3. TypeScript và tooling

- [ ] Bật strict TypeScript.
- [ ] Cấu hình path alias nếu cần.
- [ ] Cấu hình ESLint.
- [ ] Cấu hình Prettier hoặc formatter hiện có.
- [ ] Cấu hình script `lint`, `typecheck`, `format`, `test`.
- [ ] Cấu hình test runner phù hợp với Expo.
- [ ] Chặn warning/error nghiêm trọng trước khi merge.
- [ ] Kiểm tra lint/typecheck trên project mới.

## 0.4. Folder structure

- [ ] Tạo cấu trúc `src/app` hoặc routes theo Expo Router.
- [ ] Tạo `src/components/common`.
- [ ] Tạo `src/components/forms`.
- [ ] Tạo `src/components/bills`.
- [ ] Tạo `src/components/users`.
- [ ] Tạo `src/components/charts`.
- [ ] Tạo `src/components/feedback`.
- [ ] Tạo `src/features/dashboard`, `bills`, `payments`, `users`, `trips`, `reports`, `settings`.
- [ ] Tạo `src/services/api`.
- [ ] Tạo `src/schemas`, `types`, `utils`, `constants`, `theme`, `hooks`, `store`.
- [ ] Tạo `apps-script/` cho backend.
- [ ] Tạo `docs/` cho setup/API/test plan.
- [ ] Giữ ranh giới rõ giữa UI, business logic, API và data model.

## 0.5. Navigation

- [ ] Tạo Bottom Tab với 4 khu vực: Tổng quan, Thêm bill, Thành viên, Cài đặt.
- [ ] Tab Thêm bill mở form create phù hợp.
- [ ] Tạo stack navigation cho màn hình phụ.
- [ ] Tạo route cho Bill Quick View bottom sheet.
- [ ] Tạo route/modal cho Bill Detail.
- [ ] Tạo route cho Edit Bill.
- [ ] Tạo route cho Member Detail.
- [ ] Tạo route cho Settings subpages.
- [ ] Navigation hoạt động trên Android và iOS.
- [ ] Back button/gesture hoạt động đúng.
- [ ] Không có route chết hoặc route không được đăng ký.
- [ ] Deep link không bắt buộc cho MVP.

## 0.6. Design system

- [ ] Tạo design tokens cho background, primary, secondary, accent, surface, text, success, warning, danger.
- [ ] Cấu hình theme pastel mặc định theo yêu cầu.
- [ ] Cấu hình typography hỗ trợ tiếng Việt.
- [ ] Cấu hình spacing, radius, shadow và opacity.
- [ ] Cấu hình light/dark mode nếu triển khai ở MVP.
- [ ] Tạo component `AppText`.
- [ ] Tạo component `AppButton`.
- [ ] Tạo component `AppCard`.
- [ ] Tạo component `AppInput`.
- [ ] Tạo component `AppScreen`.
- [ ] Tạo component `LoadingState`.
- [ ] Tạo component `EmptyState`.
- [ ] Tạo component `ErrorState`.
- [ ] Tạo component `ConfirmDialog`.
- [ ] Tạo component `BottomSheet`.
- [ ] Tạo icon wrapper Lucide đồng nhất.
- [ ] Tạo avatar pastel.
- [ ] Không dùng màu sắc làm tín hiệu duy nhất; trạng thái có text/icon.
- [ ] Component hỗ trợ màn hình nhỏ/lớn.
- [ ] Component hỗ trợ bàn phím và safe area.

## 0.7. Foundation validation

- [ ] `npm/pnpm/yarn lint` pass.
- [ ] `typecheck` pass.
- [ ] Test runner khởi động được.
- [ ] App chạy trên Android emulator/device.
- [ ] App chạy trên iOS simulator/device nếu target hỗ trợ.
- [ ] Navigation 4 tab hoạt động.
- [ ] Theme/component dùng chung render đúng.
- [ ] Không có crash ở màn hình khởi động.
- [ ] Ghi deliverable: app chạy được, có navigation và UI foundation.

