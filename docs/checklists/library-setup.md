# Checklist thư viện và setup project

Mục tiêu: chọn và cài đúng thư viện cho Expo React Native, kiểm tra tương thích Expo SDK/React Native/React trước khi code nghiệp vụ, tránh thư viện trùng chức năng và tạo project có thể build/test ổn định.

## 1. Quyết định trước khi cài

- [ ] Chọn package manager: npm, pnpm hoặc yarn.
- [ ] Ghi rõ package manager được chọn và lockfile tương ứng.
- [ ] Chọn Expo SDK hiện tại tương thích với target Android/iOS.
- [ ] Chọn React Native và React version theo Expo SDK.
- [ ] Không tự chọn React Native/React version riêng nếu Expo SDK đã pin.
- [ ] Chọn Expo managed workflow hoặc development build.
- [ ] MVP dùng Expo managed workflow nếu không có requirement native tùy chỉnh.
- [ ] Chọn Expo Router hoặc React Navigation.
- [ ] Chọn NativeWind hoặc StyleSheet + design tokens.
- [ ] Chọn TanStack Query cho API/cache.
- [ ] Chọn React Hook Form cho form.
- [ ] Chọn Zod cho validation.
- [ ] Chọn Expo SecureStore hoặc AsyncStorage theo loại dữ liệu.
- [ ] Chọn React Native Reanimated và Moti hoặc chỉ một animation solution.
- [ ] Chọn lucide-react-native cho icon.
- [ ] Chọn react-native-gifted-charts cho chart.
- [ ] Chọn React Native test runner phù hợp với Expo.
- [ ] Ghi quyết định vào `docs/SETUP.md` hoặc `docs/DECISIONS.md`.
- [ ] Không cài hai thư viện trùng chức năng.
- [ ] Không cài thư viện không cần cho MVP.

## 2. Kiểm tra tương thích

- [ ] Kiểm tra Expo SDK hiện tại hỗ trợ React Native version nào.
- [ ] Kiểm tra React version tương thích với Expo SDK.
- [ ] Kiểm tra Expo Router tương thích với Expo SDK.
- [ ] Kiểm tra NativeWind tương thích với Expo SDK/React Native nếu chọn.
- [ ] Kiểm tra React Native Reanimated tương thích.
- [ ] Kiểm tra Moti tương thích với Reanimated hiện dùng.
- [ ] Kiểm tra react-native-gifted-charts tương thích.
- [ ] Kiểm tra lucide-react-native tương thích React Native.
- [ ] Kiểm tra TanStack Query tương thích React/React Native.
- [ ] Kiểm tra React Hook Form tương thích React/React Native.
- [ ] Kiểm tra Zod version và TypeScript version.
- [ ] Kiểm tra Expo SecureStore tương thích.
- [ ] Kiểm tra AsyncStorage tương thích nếu dùng.
- [ ] Kiểm tra expo-font tương thích.
- [ ] Kiểm tra expo-splash-screen tương thích.
- [ ] Kiểm tra expo-status-bar tương thích.
- [ ] Kiểm tra expo-linking nếu dùng URL/open Sheets.
- [ ] Kiểm tra expo-web-browser nếu dùng mở Google Sheets.
- [ ] Kiểm tra test runner tương thích Jest/Vitest/Expo.
- [ ] Kiểm tra TypeScript version tương thích Expo SDK.
- [ ] Kiểm tra ESLint/Prettier tương thích TypeScript.
- [ ] Ghi version đã xác nhận vào tài liệu setup.
- [ ] Chạy `npm/pnpm/yarn info` hoặc equivalent để xác nhận package version.
- [ ] Không dùng `latest` trong production dependency nếu chưa lock.
- [ ] Commit lockfile.

## 3. Core Expo/React Native

- [ ] Cài Expo SDK.
- [ ] Cài React.
- [ ] Cài React Native.
- [ ] Cài expo-status-bar.
- [ ] Cài expo-splash-screen.
- [ ] Cài expo-font nếu dùng custom font.
- [ ] Cài expo-constants nếu cần app config/environment.
- [ ] Cài expo-linking nếu mở URL.
- [ ] Cài expo-web-browser nếu mở Google Sheets trong browser.
- [ ] Cài TypeScript.
- [ ] Cấu hình `tsconfig.json` strict.
- [ ] Cấu hình `app.json`/`app.config`.
- [ ] Cấu hình app name.
- [ ] Cấu hình Android package.
- [ ] Cấu hình iOS bundle identifier nếu target iOS.
- [ ] Cấu hình version/build number.
- [ ] Cấu hình orientation.
- [ ] Cấu hình status bar.
- [ ] Cấu hình splash screen.
- [ ] Cấu hình icon/adaptive icon nếu có.
- [ ] Cấu hình scheme nếu dùng deep link.
- [ ] Không nhúng secret trong `app.config`.
- [ ] Chạy app trên Android emulator/device.
- [ ] Chạy app trên iOS simulator/device nếu target.

## 4. Navigation

### Nếu chọn Expo Router

- [ ] Cài expo-router.
- [ ] Cài expo-linking.
- [ ] Cài expo-constants.
- [ ] Cài expo-status-bar.
- [ ] Cài react-native-safe-area-context.
- [ ] Cài react-native-screens.
- [ ] Cài react-native-web nếu hỗ trợ web.
- [ ] Cấu hình root route.
- [ ] Cấu hình Bottom Tabs 4 khu vực.
- [ ] Cấu hình stack cho màn hình phụ.
- [ ] Cấu hình modal/bottom sheet route.
- [ ] Cấu hình deep link/scheme nếu cần.
- [ ] Cấu hình not-found route.
- [ ] Test back/gesture.
- [ ] Test navigation reload.

### Nếu chọn React Navigation

- [ ] Cài `@react-navigation/native`.
- [ ] Cài `@react-navigation/native-stack`.
- [ ] Cài `@react-navigation/bottom-tabs`.
- [ ] Cài `react-native-screens`.
- [ ] Cài `react-native-safe-area-context`.
- [ ] Cài `react-native-gesture-handler`.
- [ ] Cài `react-native-reanimated` nếu navigation cần.
- [ ] Cấu hình NavigationContainer.
- [ ] Cấu hình Bottom Tabs 4 khu vực.
- [ ] Cấu hình stack.
- [ ] Cấu hình modal/bottom sheet.
- [ ] Cấu hình linking nếu cần.
- [ ] Test back/gesture.

## 5. Styling

### Nếu chọn NativeWind

- [ ] Cài nativewind.
- [ ] Cài tailwindcss phù hợp NativeWind version.
- [ ] Cấu hình `tailwind.config`.
- [ ] Cấu hình `babel.config`.
- [ ] Cấu hình Metro.
- [ ] Cấu hình global CSS nếu cần.
- [ ] Cấu hình TypeScript types.
- [ ] Cấu hình design tokens.
- [ ] Test className render trên Android.
- [ ] Test className render trên iOS.
- [ ] Test dark mode nếu dùng.
- [ ] Không cài Tailwind version không tương thích.

### Nếu chọn StyleSheet + design tokens

- [ ] Tạo `theme/tokens`.
- [ ] Tạo color tokens.
- [ ] Tạo spacing tokens.
- [ ] Tạo radius tokens.
- [ ] Tạo typography tokens.
- [ ] Tạo shadow tokens.
- [ ] Tạo light/dark theme nếu dùng.
- [ ] Tạo helper `StyleSheet.create`.
- [ ] Không dùng magic number rải rác.
- [ ] Test theme render trên Android/iOS.

## 6. Form và validation

- [ ] Cài react-hook-form.
- [ ] Cài zod.
- [ ] Cài `@hookform/resolvers` nếu dùng Zod resolver.
- [ ] Cấu hình form mode.
- [ ] Cấu hình default values.
- [ ] Cấu hình validation on blur/change.
- [ ] Tạo Zod schema cho Bill create/edit.
- [ ] Tạo Zod schema cho User create/edit.
- [ ] Tạo Zod schema cho Trip create/edit.
- [ ] Tạo Zod schema cho API response quan trọng.
- [ ] Tạo form error component.
- [ ] Test validation tiếng Việt.
- [ ] Test keyboard/input.
- [ ] Không duplicate validation logic giữa mobile và server.

## 7. API/cache

- [ ] Cài `@tanstack/react-query`.
- [ ] Cấu hình QueryClient.
- [ ] Cấu hình QueryClientProvider.
- [ ] Cấu hình retry policy.
- [ ] Cấu hình staleTime/cacheTime phù hợp.
- [ ] Cấu hình query keys.
- [ ] Cấu hình mutation keys.
- [ ] Cấu hình request timeout.
- [ ] Cấu hình error mapping.
- [ ] Cấu hình requestId/idempotency.
- [ ] Không retry mù mutation ghi.
- [ ] Không dùng React Query cho local preference nếu không phù hợp.
- [ ] Test network error.
- [ ] Test timeout.
- [ ] Test refetch.
- [ ] Test mutation invalidate.

## 8. Local storage

### Expo SecureStore

- [ ] Cài expo-secure-store nếu lưu secret nhỏ.
- [ ] Xác định dữ liệu nào được phép lưu secure.
- [ ] Không lưu Google private key.
- [ ] Không lưu service account private key.
- [ ] Không lưu token plaintext nếu có cơ chế tốt hơn.
- [ ] Test storage Android/iOS.
- [ ] Test missing/invalid storage.

### AsyncStorage

- [ ] Cài `@react-native-async-storage/async-storage` nếu dùng.
- [ ] Dùng cho theme/preferences/cache.
- [ ] Không dùng cho secret/token nhạy cảm.
- [ ] Không dùng cho dữ liệu tài chính source of truth.
- [ ] Cấu hình cache schema/version.
- [ ] Test clear cache.
- [ ] Test stale cache.

## 9. Animation

- [ ] Cài react-native-reanimated.
- [ ] Cấu hình Babel plugin Reanimated.
- [ ] Cấu hình worklets nếu cần.
- [ ] Cài moti nếu chọn.
- [ ] Kiểm tra Moti tương thích Reanimated.
- [ ] Không dùng cả Moti và animation solution khác cho cùng một use case.
- [ ] Tạo animation nhẹ cho bottom sheet.
- [ ] Tạo animation nhẹ cho feedback.
- [ ] Test Android/iOS.
- [ ] Test reduced motion nếu hỗ trợ.
- [ ] Test performance trên thiết bị thật.

## 10. Icons và charts

- [ ] Cài lucide-react-native.
- [ ] Cài react-native-svg nếu lucide cần.
- [ ] Cấu hình icon wrapper.
- [ ] Dùng icon name nhất quán.
- [ ] Không dùng nhiều icon library.
- [ ] Cài react-native-gifted-charts.
- [ ] Cài react-native-svg dependency tương thích.
- [ ] Cấu hình chart color tokens.
- [ ] Test donut/pie.
- [ ] Test bar.
- [ ] Test horizontal bar.
- [ ] Test line optional.
- [ ] Test chart trên màn hình nhỏ.
- [ ] Test chart không overflow.
- [ ] Test chart empty state.

## 11. Font và typography

- [ ] Chọn font hỗ trợ tiếng Việt.
- [ ] Chọn Be Vietnam Pro hoặc Nunito nếu phù hợp.
- [ ] Cài expo-font.
- [ ] Tải font local hoặc package phù hợp.
- [ ] Không dùng font remote lúc runtime nếu không cần.
- [ ] Cấu hình font loading.
- [ ] Cấu hình splash giữ đến khi font load.
- [ ] Cấu hình font fallback.
- [ ] Test tiếng Việt có dấu.
- [ ] Test font weight.
- [ ] Test font trên Android/iOS.

## 12. Testing

- [ ] Chọn Jest hoặc Vitest phù hợp Expo.
- [ ] Cài test runner.
- [ ] Cài React Native Testing Library nếu test component.
- [ ] Cài jest-expo nếu dùng Jest.
- [ ] Cấu hình test environment.
- [ ] Cấu hình module alias.
- [ ] Cấu hình mock NativeModules.
- [ ] Cấu hình mock SecureStore/AsyncStorage.
- [ ] Cấu hình mock navigation.
- [ ] Cấu hình mock Reanimated.
- [ ] Cấu hình mock expo-router.
- [ ] Tạo unit test cho split equal.
- [ ] Tạo unit test cho split custom.
- [ ] Tạo unit test cho VND remainder.
- [ ] Tạo unit test cho debt formula.
- [ ] Tạo unit test cho bill status.
- [ ] Tạo component test cho form.
- [ ] Tạo integration test cho API client.
- [ ] Test build Android.
- [ ] Test build iOS nếu target.

## 13. Lint, format và TypeScript

- [ ] Cài ESLint.
- [ ] Cài eslint-config-expo nếu phù hợp.
- [ ] Cài Prettier.
- [ ] Cài eslint-plugin-prettier nếu cần.
- [ ] Cài TypeScript.
- [ ] Cấu hình strict mode.
- [ ] Cấu hình noImplicitAny.
- [ ] Cấu hình noUncheckedIndexedAccess nếu phù hợp.
- [ ] Cấu hình path alias.
- [ ] Cấu hình import sorting nếu dùng.
- [ ] Cấu hình lint script.
- [ ] Cấu hình format script.
- [ ] Cấu hình typecheck script.
- [ ] Cấu hình test script.
- [ ] Cấu hình build script.
- [ ] Chạy lint pass.
- [ ] Chạy format check pass.
- [ ] Chạy typecheck pass.
- [ ] Chạy test pass.
- [ ] Không có `any` không cần thiết.
- [ ] Không có cast bypass type.

## 14. Environment và configuration

- [ ] Tạo `.env` development.
- [ ] Tạo `.env.example`.
- [ ] Không commit `.env` secret.
- [ ] Thêm `.env` vào `.gitignore`.
- [ ] Cấu hình Expo environment variable.
- [ ] Không expose secret bằng `EXPO_PUBLIC_*`.
- [ ] Apps Script URL có thể cấu hình.
- [ ] Spreadsheet ID có thể cấu hình.
- [ ] Development URL khác production URL.
- [ ] Production URL không dùng development endpoint.
- [ ] Config validation khi app start.
- [ ] Config lỗi hiển thị message rõ ràng.
- [ ] Không hard-code API URL trong business logic.
- [ ] Không hard-code Spreadsheet ID trong source.
- [ ] Không commit private key/token.

## 15. Project structure

- [ ] Tạo `src/app` hoặc routes.
- [ ] Tạo `src/components/common`.
- [ ] Tạo `src/components/forms`.
- [ ] Tạo `src/components/bills`.
- [ ] Tạo `src/components/users`.
- [ ] Tạo `src/components/charts`.
- [ ] Tạo `src/components/feedback`.
- [ ] Tạo `src/features/dashboard`.
- [ ] Tạo `src/features/bills`.
- [ ] Tạo `src/features/payments`.
- [ ] Tạo `src/features/users`.
- [ ] Tạo `src/features/trips`.
- [ ] Tạo `src/features/reports`.
- [ ] Tạo `src/features/settings`.
- [ ] Tạo `src/services/api`.
- [ ] Tạo `src/schemas`.
- [ ] Tạo `src/types`.
- [ ] Tạo `src/utils`.
- [ ] Tạo `src/constants`.
- [ ] Tạo `src/theme`.
- [ ] Tạo `src/hooks`.
- [ ] Tạo `src/store`.
- [ ] Tạo `apps-script`.
- [ ] Tạo `docs`.
- [ ] Tạo `tests`.
- [ ] Giữ UI, business logic, API và data model tách ranh giới.

## 16. Final setup gate

- [ ] `npm/pnpm/yarn install` pass.
- [ ] Lockfile được commit.
- [ ] `lint` pass.
- [ ] `format check` pass.
- [ ] `typecheck` pass.
- [ ] `test` pass.
- [ ] Expo start pass.
- [ ] Android build/run pass.
- [ ] iOS build/run pass nếu target.
- [ ] Navigation 4 tab pass.
- [ ] Theme/default component render pass.
- [ ] Font tiếng Việt render pass.
- [ ] API client/config validation pass.
- [ ] SecureStore/AsyncStorage test pass.
- [ ] Reanimated/Moti test pass.
- [ ] Chart render pass.
- [ ] Không có dependency conflict.
- [ ] Không có peer dependency warning chưa xử lý.
- [ ] Không có duplicate package trùng chức năng.
- [ ] Không có unused dependency rõ ràng.
- [ ] Version matrix được ghi trong setup document.
- [ ] Ghi deliverable: project foundation build/test được và thư viện tương thích.
