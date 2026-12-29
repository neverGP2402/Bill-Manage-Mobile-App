# Travel Expense Manager

Mobile MVP quản lý chi phí chuyến đi bằng React Native + Expo + Google Sheets.

## Yêu cầu

- Node.js 24 hoặc tương thích.
- npm.
- Expo SDK 58.
- Android emulator/device hoặc iOS simulator/device.
- Google Spreadsheet và Apps Script Web App.

## Cài đặt

```powershell
npm install
npx expo start
```

## Chạy Android

```powershell
npx expo start --android
```

## Cấu hình production

1. Tạo Spreadsheet theo schema trong `PROJECT_REQUIREMENTS.md`.
2. Dán `apps-script/Code.gs` vào Apps Script.
3. Tạo Script Property `SPREADSHEET_ID`.
4. Deploy Apps Script as Web App.
5. Mở app → Cài đặt → nhập Web App URL và Spreadsheet ID.
6. Bấm Kiểm tra kết nối.

Trong development không cấu hình API, app dùng demo data local. Production không dùng demo data.

## Scripts

- `npm run start`
- `npm run android`
- `npm run ios`
- `npm run typecheck`
- `npm run lint`
- `npm run test`

## Cấu trúc

- `src/app`: Expo Router screens.
- `src/store`: shared app state.
- `src/services`: API client.
- `src/utils`: money/split utilities.
- `src/types.ts`: data models.
- `apps-script`: Google Apps Script backend.
- `docs/checklists`: implementation/checklists.

## Bảo mật

- Không commit secret/private key/token.
- Không dùng service account private key trong mobile.
- Apps Script public endpoint cần cơ chế xác thực phù hợp.
- Viewer Google Sheets chỉ được Viewer.
- `SPREADSHEET_ID` lưu trong Apps Script Script Properties.

## Validation

```powershell
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
npx expo export --platform android --output-dir dist
node --check apps-script/Code.gs
```
