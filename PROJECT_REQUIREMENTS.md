# PROJECT_REQUIREMENTS.md
# Travel Expense Manager – React Native + Google Sheets

> Tài liệu yêu cầu sản phẩm dành cho AI Agent triển khai ứng dụng quản lý chi phí chuyến đi.
> Phiên bản: 1.0 | Ngày: 2026-12-29
> Trạng thái: Yêu cầu đã được thống nhất ở mức định hướng; các giả định được ghi rõ bên dưới.

---

## 1. Tổng quan dự án

### 1.1. Mục tiêu

Xây dựng ứng dụng mobile bằng React Native để một người quản lý toàn bộ chi phí của một hoặc nhiều chuyến du lịch.

Người quản lý là người duy nhất sử dụng ứng dụng để:
- Quản lý thành viên.
- Tạo, sửa, xem và xóa mềm các bill.
- Chia chi phí cho những thành viên tham gia.
- Theo dõi khoản tiền từng thành viên cần hoàn trả.
- Xác nhận thanh toán ở cấp toàn bộ bill hoặc từng thành viên.
- Xem báo cáo, thống kê và tình hình công nợ.
- Đồng bộ dữ liệu lên Google Sheets.

Các thành viên khác **không cần cài ứng dụng và không cần đăng nhập**. Người quản lý chia sẻ link Google Sheets ở chế độ chỉ xem để mọi người theo dõi.

### 1.2. Nguyên tắc sản phẩm

1. Mobile-first, thao tác nhanh và ít bước.
2. Chỉ có một người quản lý/ghi dữ liệu trong ứng dụng.
3. Google Sheets là nơi lưu trữ dữ liệu chính; không triển khai database riêng.
4. Không cho người xem Google Sheets chỉnh sửa dữ liệu nghiệp vụ trực tiếp.
5. Dữ liệu công nợ phải có thể đối chiếu về từng bill và từng thành viên.
6. Không xóa vật lý dữ liệu bill/user trong giao diện ứng dụng.
7. Giao diện cute, mềm mại, hoạt hình nhẹ nhưng vẫn rõ ràng và dễ đọc.
8. Thiết kế hỗ trợ nhiều chuyến đi, dù MVP có thể chỉ sử dụng một chuyến.

---

## 2. Phạm vi và vai trò

### 2.1. Vai trò

| Vai trò | Quyền |
|---|---|
| App Owner | Người duy nhất sử dụng app; có quyền tạo/sửa/xóa mềm bill, quản lý user, xác nhận thanh toán và cấu hình |
| Trip Member / Viewer | Không sử dụng app; chỉ xem Google Sheets được chia sẻ |

Không cần xây dựng hệ thống đăng ký tài khoản cho các thành viên.

### 2.2. Phạm vi MVP

- Quản lý chuyến đi.
- Quản lý thành viên.
- Quản lý bill.
- Chia tiền đều hoặc tùy chỉnh.
- Theo dõi công nợ.
- Xác nhận đã thanh toán ở cấp bill hoặc bill detail.
- Dashboard, bộ lọc và báo cáo cơ bản.
- Google Sheets API thông qua Google Apps Script.
- Xóa mềm và khôi phục bill/user.
- Cấu hình kết nối và chia sẻ Google Sheets.

### 2.3. Ngoài phạm vi MVP

- Nhiều tài khoản cùng chỉnh sửa app.
- Thành viên tự đăng nhập và tự xác nhận thanh toán.
- Thanh toán trực tuyến hoặc tích hợp ngân hàng.
- OCR tự động đọc hóa đơn.
- Chat nhóm/thông báo đẩy.
- Thanh toán một phần trong một bill detail.
- Đồng bộ hai chiều các thay đổi nghiệp vụ do người xem sửa trực tiếp trên Google Sheets.

---

## 3. Kiến trúc tổng thể

```text
React Native Mobile App
        |
        | HTTPS JSON API
        v
Google Apps Script
        |
        | Spreadsheet Service
        v
Google Sheets
        |
        +-- Users
        +-- Trips
        +-- Categories
        +-- Bills
        +-- BillDetails
        +-- PaymentHistory
```

### 3.1. Công nghệ đề xuất

| Thành phần | Công nghệ |
|---|---|
| Mobile | React Native + Expo |
| Language | TypeScript |
| Navigation | Expo Router hoặc React Navigation |
| Styling | NativeWind hoặc StyleSheet có design tokens |
| Animation | React Native Reanimated + Moti |
| Icons | lucide-react-native |
| Charts | react-native-gifted-charts |
| Form | React Hook Form |
| Validation | Zod |
| API/cache | TanStack Query |
| Local preferences | Expo SecureStore / AsyncStorage tùy loại dữ liệu |
| API backend | Google Apps Script |
| Data storage | Google Sheets |

AI Agent cần kiểm tra tính tương thích phiên bản của các thư viện trước khi cài đặt. Không tự ý thêm thư viện trùng chức năng.

### 3.2. Nguyên tắc bảo mật

- Không nhúng Google service account private key hoặc thông tin bí mật vào source code mobile.
- Không cấp quyền Editor cho các thành viên chỉ cần xem.
- Không để app gọi Google Sheets API bằng credential nhạy cảm được đóng gói trong ứng dụng.
- Apps Script cần kiểm tra token/secret hoặc cơ chế xác thực phù hợp với mô hình single-owner.
- Không ghi log token, secret hoặc dữ liệu nhạy cảm.
- Có thể giới hạn quyền truy cập Apps Script theo cơ chế triển khai được lựa chọn.
- Ghi chú rõ giới hạn bảo mật của endpoint Apps Script public nếu sử dụng web app truy cập công khai.
- Kiểm tra quyền truy cập Spreadsheet và quyền thực thi Apps Script.

---

## 4. Điều hướng và danh sách màn hình

Ứng dụng có 4 khu vực điều hướng chính bằng Bottom Tab Navigation:

1. Tổng quan.
2. Thêm bill.
3. Thành viên.
4. Cài đặt.

Các màn hình phụ được mở từ màn hình chính bằng stack navigation hoặc modal/bottom sheet.

### 4.1. Sơ đồ điều hướng

```text
App
├── Dashboard
│   ├── Bill Quick View (Bottom Sheet)
│   ├── Bill Detail (Full Screen)
│   │   ├── Edit Bill
│   │   ├── Confirm Bill Payment
│   │   └── Payment History
│   └── Reports (expand/collapse section)
├── Bill Form
│   ├── Create Bill
│   └── Edit Bill
├── Members
│   ├── Add/Edit Member
│   └── Member Detail
│       ├── Outstanding Bills
│       └── Payment History
└── Settings
    ├── Google Sheets Configuration
    ├── Theme Customization
    ├── Export / Backup
    └── App Information
```

---

## 5. Functional Requirements – Chi tiết chức năng

## 5.1. Màn hình Tổng quan (Dashboard & Bill Management)

### 5.1.1. Summary cards

Hiển thị tối thiểu:

- Tổng chi phí hợp lệ của chuyến đi.
- Tổng tiền đã thu hồi.
- Tổng tiền còn phải thu.
- Tổng số bill chưa xóa.
- Số bill đã hoàn tiền.
- Số bill còn công nợ.

Định nghĩa:
- Tổng chi phí: tổng `total_amount` của các bill chưa bị xóa mềm.
- Đã thu hồi: tổng số tiền thanh toán được ghi nhận trong các bill detail còn hiệu lực.
- Còn phải thu: tổng `amount_due - amount_paid` của các bill detail còn hiệu lực.
- Không tính bill đã xóa mềm vào thống kê mặc định.

### 5.1.2. Bill list

Mỗi item bill cần hiển thị:

- Tên bill/hạng mục.
- Tổng số tiền.
- Người thanh toán.
- Ngày giờ ghi nhận.
- Số thành viên được phân bổ.
- Tổng đã thu.
- Tổng còn nợ.
- Trạng thái thanh toán.

### 5.1.3. Tìm kiếm

Tìm theo:
- Tên bill.
- Ghi chú.
- Tên người thanh toán.

Tìm kiếm không phân biệt chữ hoa/chữ thường. Cân nhắc chuẩn hóa dấu tiếng Việt để tìm kiếm thuận tiện.

### 5.1.4. Bộ lọc

- Chuyến đi.
- Khoảng ngày.
- Người thanh toán.
- Thành viên có tham gia.
- Hạng mục/category.
- Trạng thái thanh toán.
- Bill đang hoạt động / đã xóa mềm.

### 5.1.5. Sắp xếp

- Mới nhất.
- Cũ nhất.
- Số tiền cao đến thấp.
- Số tiền thấp đến cao.
- Tên A–Z.

### 5.1.6. Thao tác bill

- Mở xem nhanh bằng Bottom Sheet.
- Mở chi tiết đầy đủ.
- Chỉnh sửa.
- Xóa mềm.
- Khôi phục bill đã xóa mềm.
- Xác nhận thanh toán toàn bộ bill nếu còn khoản chưa thanh toán.

Không cung cấp chức năng xóa vĩnh viễn trên UI.

### 5.1.7. Empty/loading/error states

- Chưa có bill: hiển thị empty state minh họa dễ thương và CTA “Thêm bill đầu tiên”.
- Đang tải: skeleton/loading phù hợp.
- Không có kết quả lọc: hiển thị thông báo và nút xóa bộ lọc.
- Mất kết nối: thông báo rõ trạng thái dữ liệu và nút thử lại.

---

## 5.2. Màn hình Thêm mới / Chỉnh sửa Bill

Dùng chung một form với hai mode:
- CREATE.
- EDIT.

### 5.2.1. Trường dữ liệu

| Field | Required | Mô tả |
|---|---|---|
| Trip | Có | Chuyến đi hiện tại |
| Name | Có | Tên bill/hạng mục |
| Category ID | Khuyến nghị | Hạng mục chi phí |
| Total Amount | Có | Tổng số tiền bill |
| Paid By User ID | Có | Thành viên ứng tiền |
| Participants | Có | Danh sách thành viên được phân bổ |
| Split Method | Có | EQUAL hoặc CUSTOM |
| Note | Không | Ghi chú |
| Bill Date | Có | Thời gian bill |

### 5.2.2. Chia tiền

Hỗ trợ hai phương thức:

**EQUAL**
- Chia đều tổng tiền cho danh sách thành viên được chọn.
- Xử lý phần dư do chia số nguyên VND.
- Phần dư được phân bổ theo quy tắc ổn định, bảo đảm tổng các phần bằng đúng tổng bill.

**CUSTOM**
- Người quản lý nhập số tiền cần chịu của từng thành viên.
- Tổng phân bổ phải bằng `total_amount`.
- Cho phép chỉnh sửa từng dòng.
- Hiển thị số tiền còn thiếu/thừa theo thời gian thực.

### 5.2.3. Quy tắc phân bổ

- Người thanh toán có thể đồng thời là người tham gia.
- Người thanh toán không tự động phát sinh khoản nợ phải trả cho chính mình.
- Chỉ tạo BillDetail cho người có nghĩa vụ hoàn tiền cho người thanh toán.
- Tổng phần tiền của tất cả người tham gia phải bằng tổng bill.
- Nếu người thanh toán cũng có phần chi phí của mình, phần đó được ghi nhận trong phân bổ nhưng không tạo khoản nợ tự trả.
- Không cho lưu nếu tổng phân bổ không bằng tổng bill.

### 5.2.4. Chỉnh sửa bill

- Nạp dữ liệu hiện tại lên form.
- Khi lưu, tính lại các khoản phải trả.
- Không được âm thầm làm mất lịch sử thanh toán.
- Nếu bill đã có thanh toán, hiển thị cảnh báo trước khi thay đổi dữ liệu ảnh hưởng công nợ.
- Thiết kế quy trình reconcile BillDetails: giữ nguyên lịch sử có thể đối chiếu, cập nhật phần còn nợ và không tạo khoản thanh toán giả.
- Nếu thay đổi người thanh toán hoặc phân bổ khiến dữ liệu cũ không thể tự động reconcile an toàn, yêu cầu người quản lý xác nhận rõ ràng hoặc chặn thao tác để xử lý thủ công.
- Ghi `updated_at`.

### 5.2.5. Validation

- Tên bill không được rỗng.
- Tổng tiền phải là số dương.
- Phải chọn người thanh toán.
- Phải có ít nhất một người tham gia.
- Không cho phép user đã bị xóa mềm tham gia bill mới.
- Tổng phân bổ phải bằng tổng bill.
- Không cho phép phân bổ số tiền âm.
- Không lưu trùng do người dùng nhấn nút nhiều lần.

---

## 5.3. Chi tiết Bill

### 5.3.1. Quick View – Bottom Sheet

Mở khi nhấn một bill từ danh sách.

Hiển thị:
- Tên bill.
- Tổng tiền.
- Người thanh toán.
- Thời gian.
- Category.
- Ghi chú.
- Danh sách thành viên và số tiền phải hoàn trả.
- Trạng thái từng thành viên.
- Đã thu / còn phải thu.

Actions:
- Xem chi tiết đầy đủ.
- Chỉnh sửa.
- Xác nhận toàn bộ bill đã thanh toán (nếu còn nợ).

### 5.3.2. Full Screen Bill Detail

Hiển thị toàn bộ thông tin bill, gồm:
- Thông tin chung.
- Phân bổ chi phí.
- Danh sách BillDetails.
- Trạng thái thanh toán từng người.
- Lịch sử xác nhận thanh toán.
- Tổng đã thu.
- Tổng còn nợ.

Actions:
- Chỉnh sửa bill.
- Xác nhận thanh toán cho một người.
- Xác nhận toàn bộ bill đã thanh toán.
- Xóa mềm bill.
- Khôi phục bill nếu đang ở trạng thái đã xóa mềm.

### 5.3.3. Quy tắc trạng thái bill

- `UNPAID`: chưa có khoản nợ nào được thanh toán.
- `PARTIAL`: có ít nhất một khoản đã thanh toán nhưng vẫn còn khoản chưa thanh toán.
- `PAID`: tất cả khoản nợ của bill đã được thanh toán.
- Bill không có khoản nợ phải thu: có thể hiển thị `PAID` hoặc `NO_DEBT`; khuyến nghị dùng `NO_DEBT` ở tầng hiển thị để tránh hiểu nhầm.

Trạng thái bill phải được tính từ BillDetails, không cho người dùng sửa trạng thái thủ công.

---

## 5.4. Xác nhận thanh toán

### 5.4.1. Nguyên tắc UX đã thống nhất

Không yêu cầu người quản lý nhập lại số tiền thanh toán trong luồng xác nhận thông thường.

Có hai cấp xác nhận:

**A. Xác nhận ở cấp Bill Master**
- Có nút “Xác nhận toàn bộ đã thanh toán”.
- Khi xác nhận, app cập nhật tất cả BillDetails còn nợ thuộc bill đó thành đã thanh toán.
- Không thay đổi những dòng đã thanh toán.
- Hiển thị hộp thoại xác nhận, số thành viên và tổng số tiền sẽ được ghi nhận.
- Sau khi thành công, cập nhật trạng thái bill, dashboard, công nợ và báo cáo.

**B. Xác nhận ở cấp Bill Detail**
- Mỗi thành viên có nút “Xác nhận đã thanh toán”.
- Chỉ cập nhật khoản nợ của thành viên được chọn.
- Các thành viên khác không bị ảnh hưởng.
- Sau khi thành công, cập nhật tổng đã thu/còn nợ và trạng thái bill.

### 5.4.2. Quy tắc thanh toán MVP

- Một lần xác nhận đánh dấu thanh toán đủ phần còn nợ của BillDetail.
- Chưa hỗ trợ thanh toán một phần trong MVP.
- `amount_paid` sau xác nhận bằng `amount_due`.
- Nếu chưa thanh toán, `amount_paid = 0`.
- Ghi nhận thời gian thanh toán.
- Lưu lịch sử thao tác.
- Không cho xác nhận lại một khoản đã thanh toán.
- Không cho số tiền đã thanh toán vượt số tiền phải trả.

### 5.4.3. Atomicity và đồng bộ

Google Sheets không phải transactional database. Apps Script cần:
- Dùng `LockService` cho thao tác ghi quan trọng.
- Đọc lại dữ liệu hiện tại trước khi cập nhật.
- Kiểm tra trạng thái để tránh xác nhận trùng.
- Cập nhật BillDetails và PaymentHistory trong cùng một critical section.
- Trả kết quả thành công/thất bại rõ ràng.
- Có idempotency key hoặc request ID để giảm nguy cơ ghi trùng khi retry.
- Nếu cập nhật nhiều sheet bị lỗi giữa chừng, có chiến lược phát hiện và khôi phục/reconcile dữ liệu.

### 5.4.4. PaymentHistory

Mỗi lần xác nhận thanh toán tạo một record lịch sử:
- ID.
- BillDetail ID.
- Bill ID.
- Debtor User ID.
- Creditor User ID.
- Amount.
- Paid At.
- Action Source: `DETAIL` hoặc `BILL_MASTER`.
- Note (optional).

Khi xác nhận bill master, tạo một record riêng cho mỗi BillDetail được chuyển sang PAID để có thể truy vết.

---

## 5.5. Màn hình Quản lý User / Thành viên

### 5.5.1. Danh sách

Hiển thị:
- Avatar hoặc avatar màu.
- Tên thành viên.
- Tổng cần trả.
- Tổng đã trả.
- Tổng còn nợ.
- Trạng thái hoạt động.

### 5.5.2. Thêm / sửa user

Thông tin:
- Tên.
- Avatar color (optional).
- Ghi chú (optional nếu cần).

### 5.5.3. Chi tiết user

- Thông tin thành viên.
- Tổng nghĩa vụ thanh toán.
- Tổng đã thanh toán.
- Tổng còn nợ.
- Danh sách bill liên quan.
- Danh sách khoản chưa thanh toán.
- Lịch sử thanh toán.

### 5.5.4. Xóa mềm user

- Chỉ xóa mềm, không xóa vật lý.
- Có `is_deleted`, `deleted_at`.
- Không cho user đã xóa mềm tham gia bill mới.
- Lịch sử bill cũ vẫn hiển thị tên user.
- Nếu user còn công nợ, cảnh báo trước khi xóa mềm.
- Có chức năng khôi phục user.
- Không cung cấp xóa vĩnh viễn.

---

## 5.6. Màn hình Cài đặt và Thông tin ứng dụng

### 5.6.1. App Information

- Tên ứng dụng.
- Phiên bản.
- Thông tin giới thiệu.
- Thông tin tác giả.

### 5.6.2. Google Sheets Configuration

- Spreadsheet ID.
- Apps Script Web App URL.
- Nút kiểm tra kết nối.
- Nút đồng bộ/làm mới.
- Thời gian đồng bộ gần nhất.
- Nút mở Google Sheets.
- Hiển thị lỗi kết nối và hướng dẫn xử lý.

Không hiển thị secret/token dạng plaintext nếu có sử dụng.

### 5.6.3. Theme Customization – Future Enhancement

- Chọn theme preset.
- Chọn màu chủ đạo.
- Chọn màu nền.
- Chọn màu nhấn.
- Light/Dark mode.
- Chọn avatar style.
- Chọn mascot.
- Bật/tắt animation.
- Chọn icon app nếu nền tảng và quy trình build hỗ trợ.

MVP chỉ cần một theme pastel mặc định và có thể có Light/Dark mode nếu không làm tăng đáng kể độ phức tạp.

### 5.6.4. Data & Export

- Xuất Excel.
- Xuất PDF.
- Sao lưu dữ liệu.
- Khôi phục dữ liệu có xác nhận.
- Xóa cache local.
- Xem trạng thái đồng bộ.

Export có thể triển khai sau MVP.

---

## 5.7. Báo cáo và biểu đồ trong Dashboard

Báo cáo nằm trong Dashboard, có thể thu gọn/mở rộng; không tạo tab riêng ở MVP.

### 5.7.1. Chỉ số

- Tổng chi phí.
- Chi phí trung bình/người.
- Chi phí trung bình/ngày.
- Tổng đã thu.
- Tổng còn nợ.
- Hạng mục chi nhiều nhất.
- Thành viên có khoản phải trả cao nhất.

### 5.7.2. Biểu đồ

| Chart | Dữ liệu |
|---|---|
| Pie/Donut | Chi phí theo category |
| Bar | Chi phí theo ngày |
| Horizontal Bar | Tổng nghĩa vụ theo thành viên |
| Donut | Đã thu / còn phải thu |
| Line (optional) | Chi tiêu tích lũy theo ngày |

### 5.7.3. Bộ lọc báo cáo

- Chuyến đi.
- Khoảng thời gian.
- Category.
- Thành viên.

### 5.7.4. Quy tắc tính toán

- Loại trừ bill đã xóa mềm.
- Loại trừ user đã xóa mềm khỏi danh sách chọn mới nhưng vẫn giữ lịch sử.
- Không cộng khoản nợ của người thanh toán cho chính họ.
- Tránh đếm trùng số tiền giữa Bills và BillDetails.
- Tổng chi phí lấy từ Bills; công nợ lấy từ BillDetails.

---

## 6. Google Sheets Data Schema

### 6.1. Quy ước chung

- ID dùng UUID dạng string.
- Tiền lưu dưới dạng integer VND, không lưu chuỗi có dấu phân cách.
- Ngày giờ lưu ISO 8601, ưu tiên UTC trong dữ liệu; app hiển thị theo `Asia/Ho_Chi_Minh`.
- Header sheet cố định, không tự ý đổi tên cột.
- Không dùng số thứ tự dòng làm ID.
- Dùng `is_deleted` và `deleted_at` cho soft delete.
- Dùng `created_at`, `updated_at` để audit cơ bản.

### 6.2. Sheet: Trips

| Column | Type | Required | Description |
|---|---|---|---|
| id | UUID | Yes | Trip ID |
| name | String | Yes | Tên chuyến đi |
| description | String | No | Mô tả |
| start_date | ISO Date | No | Ngày bắt đầu |
| end_date | ISO Date | No | Ngày kết thúc |
| currency | String | Yes | Mặc định VND |
| created_at | ISO DateTime | Yes | Ngày tạo |
| updated_at | ISO DateTime | Yes | Ngày cập nhật |
| is_deleted | Boolean | Yes | Xóa mềm |
| deleted_at | ISO DateTime | No | Thời điểm xóa |

### 6.3. Sheet: Users

| Column | Type | Required | Description |
|---|---|---|---|
| id | UUID | Yes | User ID |
| name | String | Yes | Tên thành viên |
| avatar_color | String | No | Màu avatar |
| avatar | String | No | Tên file avatar mặc định |
| note | String | No | Ghi chú |
| created_at | ISO DateTime | Yes | Ngày tạo |
| updated_at | ISO DateTime | Yes | Ngày cập nhật |
| is_deleted | Boolean | Yes | Xóa mềm |
| deleted_at | ISO DateTime | No | Thời điểm xóa |

### 6.4. Sheet: Categories

| Column | Type | Required | Description |
|---|---|---|---|
| id | UUID | Yes | Category ID |
| name | String | Yes | Tên hạng mục |
| icon | String | No | Lucide icon name |
| color | String | No | Mã màu |
| sort_order | Number | No | Thứ tự |
| is_active | Boolean | Yes | Trạng thái |

Seed categories:
- Ăn uống.
- Di chuyển.
- Khách sạn.
- Vui chơi.
- Mua sắm.
- Khác.

### 6.5. Sheet: Bills

| Column | Type | Required | Description |
|---|---|---|---|
| id | UUID | Yes | Bill ID |
| trip_id | UUID | Yes | Chuyến đi |
| name | String | Yes | Tên bill |
| category_id | UUID | No | Hạng mục |
| total_amount | Integer | Yes | Tổng tiền VND |
| paid_by_user_id | UUID | Yes | Người ứng tiền |
| split_method | Enum | Yes | EQUAL / CUSTOM |
| note | String | No | Ghi chú |
| bill_date | ISO DateTime | Yes | Thời điểm bill |
| created_at | ISO DateTime | Yes | Ngày tạo |
| updated_at | ISO DateTime | Yes | Ngày cập nhật |
| is_deleted | Boolean | Yes | Xóa mềm |
| deleted_at | ISO DateTime | No | Thời điểm xóa |

### 6.6. Sheet: BillDetails

| Column | Type | Required | Description |
|---|---|---|---|
| id | UUID | Yes | BillDetail ID |
| bill_id | UUID | Yes | Bill master |
| debtor_user_id | UUID | Yes | Người cần hoàn tiền |
| creditor_user_id | UUID | Yes | Người nhận tiền |
| allocated_amount | Integer | Yes | Phần chi phí được phân bổ |
| amount_due | Integer | Yes | Số tiền cần hoàn trả |
| amount_paid | Integer | Yes | Số tiền đã xác nhận thanh toán |
| status | Enum | Yes | UNPAID / PAID |
| note | String | No | Ghi chú |
| created_at | ISO DateTime | Yes | Ngày tạo |
| updated_at | ISO DateTime | Yes | Ngày cập nhật |
| paid_at | ISO DateTime | No | Thời điểm thanh toán |

Trong MVP không hỗ trợ partial payment nên BillDetail chỉ cần UNPAID/PAID. Trạng thái PARTIAL là trạng thái tổng hợp của Bill Master khi có một số dòng PAID và một số dòng UNPAID.

### 6.7. Sheet: PaymentHistory

| Column | Type | Required | Description |
|---|---|---|---|
| id | UUID | Yes | Payment record ID |
| bill_id | UUID | Yes | Bill ID |
| bill_detail_id | UUID | Yes | BillDetail ID |
| debtor_user_id | UUID | Yes | Người trả |
| creditor_user_id | UUID | Yes | Người nhận |
| amount | Integer | Yes | Số tiền xác nhận |
| paid_at | ISO DateTime | Yes | Thời điểm xác nhận |
| action_source | Enum | Yes | DETAIL / BILL_MASTER |
| request_id | String | Yes | Idempotency key |
| note | String | No | Ghi chú |

PaymentHistory là lịch sử append-only: không sửa/xóa record thanh toán thông qua UI thông thường.

### 6.8. Quan hệ dữ liệu

```text
Trips 1 -------- N Bills
Users 1 -------- N Bills (paid_by_user_id)
Bills 1 -------- N BillDetails
Users 1 -------- N BillDetails (debtor_user_id)
Users 1 -------- N BillDetails (creditor_user_id)
BillDetails 1 -- N PaymentHistory
Bills N -------- 1 Categories
```

---

## 7. Business Rules

| ID | Rule |
|---|---|
| BR-001 | Mỗi bill thuộc một trip |
| BR-002 | Mỗi bill có một người thanh toán |
| BR-003 | Bill có thể chia đều hoặc tùy chỉnh |
| BR-004 | Tổng phân bổ phải bằng tổng bill |
| BR-005 | Người thanh toán không tạo khoản nợ cho chính mình |
| BR-006 | Chỉ tạo BillDetail cho khoản phải hoàn trả |
| BR-007 | BillDetail có thể được xác nhận thanh toán riêng |
| BR-008 | Bill Master có thể xác nhận toàn bộ khoản còn nợ |
| BR-009 | Xác nhận thanh toán MVP là thanh toán đủ phần còn nợ |
| BR-010 | Không cho amount_paid vượt amount_due |
| BR-011 | Trạng thái Bill được tính từ BillDetails |
| BR-012 | Bill đã xóa mềm không tính vào báo cáo mặc định |
| BR-013 | User đã xóa mềm không được chọn cho bill mới |
| BR-014 | Lịch sử user/bill cũ phải được giữ nguyên |
| BR-015 | Không có chức năng xóa vĩnh viễn trên UI |
| BR-016 | Mọi thao tác ghi cần chống gửi trùng |
| BR-017 | Mọi thời điểm hiển thị theo múi giờ Việt Nam |
| BR-018 | Tổng chi phí lấy từ Bills; công nợ lấy từ BillDetails |
| BR-019 | Không cho sửa dữ liệu thanh toán theo cách làm mất lịch sử |
| BR-020 | Khôi phục bill phải khôi phục khả năng tính vào báo cáo nếu dữ liệu hợp lệ |

### 7.1. Công thức

```text
Bill Outstanding = SUM(BillDetails.amount_due - BillDetails.amount_paid)

Bill Collected = SUM(BillDetails.amount_paid)

Bill Status:
  UNPAID  = all active BillDetails are UNPAID
  PAID    = all active BillDetails are PAID
  PARTIAL = at least one PAID and at least one UNPAID

Member Outstanding =
  SUM(amount_due - amount_paid)
  where debtor_user_id = selected user

Member Paid =
  SUM(amount_paid)
  where debtor_user_id = selected user
```

Các công thức cần loại trừ bill đã xóa mềm.

---

## 8. API Contract – Google Apps Script

AI Agent cần triển khai API có cấu trúc thống nhất. Tên action có thể điều chỉnh nhưng phải giữ hợp đồng request/response rõ ràng.

### 8.1. Request format

```json
{
  "action": "bill.create",
  "requestId": "uuid",
  "payload": {}
}
```

### 8.2. Response format

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "requestId": "uuid",
    "timestamp": "2026-12-29T07:00:00.000Z"
  }
}
```

Error:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Tổng phân bổ không bằng tổng bill"
  },
  "meta": {
    "requestId": "uuid"
  }
}
```

### 8.3. Actions tối thiểu

| Action | Mục đích |
|---|---|
| app.health | Kiểm tra kết nối |
| trip.list | Danh sách chuyến đi |
| trip.create | Tạo chuyến đi |
| trip.update | Cập nhật chuyến đi |
| user.list | Danh sách user |
| user.create | Tạo user |
| user.update | Sửa user |
| user.softDelete | Xóa mềm user |
| user.restore | Khôi phục user |
| category.list | Danh sách category |
| bill.list | Danh sách bill |
| bill.get | Chi tiết bill |
| bill.create | Tạo bill và BillDetails |
| bill.update | Cập nhật bill và reconcile BillDetails |
| bill.softDelete | Xóa mềm bill |
| bill.restore | Khôi phục bill |
| payment.confirmDetail | Xác nhận một BillDetail |
| payment.confirmBill | Xác nhận toàn bộ khoản còn nợ của bill |
| payment.history | Lịch sử thanh toán |
| report.summary | Dữ liệu dashboard |
| report.expenses | Dữ liệu biểu đồ chi phí |

### 8.4. API requirements

- Validate payload ở Apps Script, không chỉ validate ở mobile.
- Có request ID/idempotency cho thao tác ghi.
- Có LockService cho các thao tác có thể cập nhật nhiều dòng/sheet.
- Không trả stack trace hoặc secret cho client.
- Phân biệt lỗi validation, not found, conflict, unauthorized và server error.
- Có timeout/retry hợp lý ở mobile.
- Không retry mù các thao tác ghi nếu chưa có idempotency.
- Hỗ trợ phân trang nếu dữ liệu tăng.
- Chuẩn hóa kiểu dữ liệu trả về; tiền luôn là number integer.

---

## 9. UI/UX Design Guidelines

### 9.1. Visual direction

Phong cách: **Modern Pastel + Cute + Soft + Friendly**.

Tránh giao diện quá trẻ con hoặc quá nhiều màu gây rối.

### 9.2. Color palette mặc định

| Token | Color | Usage |
|---|---|---|
| Background | #FFF9F5 | Nền app |
| Primary | #B8A5E8 | Màu chủ đạo tím pastel |
| Secondary | #A8DCC8 | Xanh mint |
| Accent | #FFB8A9 | Hồng đào |
| Surface | #FFFFFF | Card |
| Text Primary | #393542 | Nội dung chính |
| Text Secondary | #8D8995 | Nội dung phụ |
| Success | #75B995 | Đã thanh toán |
| Warning | #E7B46B | Còn nợ |
| Danger | #D98282 | Cảnh báo |

### 9.3. Component style

- Card bo góc khoảng 16–24px.
- Button bo góc lớn.
- Khoảng cách thoáng, không nhồi quá nhiều thông tin.
- Icon Lucide đồng nhất.
- Avatar dùng màu pastel.
- Animation nhẹ, không ảnh hưởng hiệu năng.
- Typography dễ đọc, hỗ trợ tiếng Việt.
- Có trạng thái loading, empty, error, success.
- Không dùng màu sắc làm tín hiệu duy nhất; trạng thái phải có text/icon.

Font gợi ý:
- Be Vietnam Pro.
- Nunito.

### 9.4. Thư viện UI

Đề xuất:
- NativeWind: styling.
- React Native Reanimated: animation.
- Moti: animation component.
- lucide-react-native: icon.
- react-native-gifted-charts: chart.

Không bắt buộc dùng tất cả. Ưu tiên thư viện tương thích Expo SDK và phiên bản React Native đã chọn.

---

## 10. State Management và Data Synchronization

### 10.1. Data ownership

Google Sheets là nguồn dữ liệu chính.

Local storage chỉ dùng cho:
- Theme/preferences.
- Cấu hình app.
- Cache dữ liệu đã tải.
- Draft bill chưa gửi (nếu triển khai).

### 10.2. Quy tắc đồng bộ

- Sau thao tác ghi thành công, cập nhật cache tương ứng.
- Nếu API lỗi, không hiển thị dữ liệu như thể đã lưu thành công.
- Có nút refresh thủ công.
- Có pull-to-refresh ở danh sách.
- Hiển thị thời gian đồng bộ gần nhất.
- Khi app mở lại, tải dữ liệu mới từ API.
- Nếu có cache cũ, hiển thị rõ trạng thái dữ liệu đang offline/stale.
- MVP ưu tiên online-first; offline write queue có thể là giai đoạn sau.

### 10.3. Conflict handling

Vì chỉ một người dùng app, conflict ít xảy ra nhưng vẫn cần xử lý:
- Kiểm tra `updated_at` trước khi cập nhật nếu cần.
- Không ghi đè dữ liệu mới hơn một cách âm thầm.
- Nếu phát hiện conflict, tải lại dữ liệu và yêu cầu người dùng xác nhận.

---

## 11. Validation và Error Handling

Các trường hợp cần xử lý:

- Không có internet.
- Apps Script timeout.
- Apps Script trả lỗi.
- Spreadsheet ID sai.
- API URL sai.
- Không có quyền truy cập Spreadsheet.
- Sheet/header không tồn tại.
- Dữ liệu sheet sai kiểu.
- UUID trùng.
- Bill/user không tồn tại.
- User đã xóa mềm.
- Tổng phân bổ sai.
- Xác nhận thanh toán trùng.
- Ghi nhiều sheet bị lỗi giữa chừng.
- App bị đóng trong lúc đang lưu.

Thông báo cho người dùng cần:
- Dễ hiểu, bằng tiếng Việt.
- Nêu nguyên nhân nếu xác định được.
- Có hành động tiếp theo như Thử lại, Tải lại, Hủy.
- Không hiển thị stack trace kỹ thuật.

---

## 12. Testing Checklist

### 12.1. Users

- [ ] Tạo user.
- [ ] Sửa user.
- [ ] Xóa mềm user.
- [ ] Khôi phục user.
- [ ] User đã xóa mềm không xuất hiện trong lựa chọn bill mới.
- [ ] Lịch sử bill cũ vẫn hiển thị đúng tên user.
- [ ] Cảnh báo nếu user còn công nợ.

### 12.2. Bills

- [ ] Tạo bill chia đều.
- [ ] Tạo bill chia tùy chỉnh.
- [ ] Kiểm tra xử lý phần dư khi chia đều.
- [ ] Không cho lưu nếu tổng phân bổ sai.
- [ ] Sửa bill chưa thanh toán.
- [ ] Sửa bill đã có thanh toán.
- [ ] Xóa mềm bill.
- [ ] Khôi phục bill.
- [ ] Bill đã xóa không tính vào dashboard.
- [ ] Tìm kiếm/lọc/sắp xếp đúng.
- [ ] Không tạo bill trùng khi double tap.

### 12.3. Payments

- [ ] Xác nhận một BillDetail.
- [ ] Xác nhận toàn bộ Bill Master.
- [ ] Bill Master chỉ cập nhật các khoản còn nợ.
- [ ] Không ghi nhận thanh toán trùng.
- [ ] PaymentHistory được tạo đúng.
- [ ] Dashboard cập nhật sau thanh toán.
- [ ] Công nợ user cập nhật chính xác.
- [ ] Bill chuyển UNPAID → PARTIAL → PAID đúng.
- [ ] Không hỗ trợ partial payment trong MVP.

### 12.4. Reports

- [ ] Tổng chi phí không tính bill đã xóa.
- [ ] Tổng đã thu đúng.
- [ ] Tổng còn nợ đúng.
- [ ] Biểu đồ category đúng.
- [ ] Biểu đồ theo ngày đúng.
- [ ] Thống kê user không đếm trùng.
- [ ] Bộ lọc báo cáo hoạt động.

### 12.5. Integration

- [ ] Kiểm tra kết nối Apps Script.
- [ ] Đọc dữ liệu Google Sheets.
- [ ] Ghi dữ liệu Google Sheets.
- [ ] Xử lý timeout.
- [ ] Xử lý mất mạng.
- [ ] Idempotency khi retry.
- [ ] Lock khi cập nhật nhiều sheet.
- [ ] Không lộ secret trong source/build/log.

### 12.6. UI/UX

- [ ] Kiểm tra màn hình nhỏ và lớn.
- [ ] Kiểm tra bàn phím không che input.
- [ ] Kiểm tra Bottom Sheet.
- [ ] Kiểm tra navigation.
- [ ] Kiểm tra loading/empty/error.
- [ ] Kiểm tra tiếng Việt có dấu.
- [ ] Kiểm tra định dạng tiền VND.
- [ ] Kiểm tra accessibility cơ bản.

---

## 13. Implementation Plan cho AI Agent

AI Agent cần triển khai theo từng phase, không tạo toàn bộ ứng dụng trong một bước.

### Phase 0 – Project Foundation

- [ ] Kiểm tra môi trường và tạo Expo React Native project.
- [ ] Cấu hình TypeScript.
- [ ] Cấu hình lint/format.
- [ ] Thiết lập folder structure.
- [ ] Thiết lập navigation.
- [ ] Tạo design tokens và theme mặc định.
- [ ] Tạo component dùng chung.

Deliverable: App chạy được, có navigation và UI foundation.

### Phase 1 – Google Sheets Backend

- [ ] Tạo Google Spreadsheet template.
- [ ] Tạo các sheet và header chuẩn.
- [ ] Seed categories.
- [ ] Viết Apps Script API.
- [ ] Viết validation server-side.
- [ ] Viết lock/idempotency cho thao tác ghi.
- [ ] Viết API health check.
- [ ] Viết tài liệu deploy Apps Script.

Deliverable: API có thể đọc/ghi dữ liệu và có tài liệu cấu hình.

### Phase 2 – Core CRUD

- [ ] Quản lý Trips.
- [ ] Quản lý Users.
- [ ] Quản lý Bills.
- [ ] Chia tiền EQUAL.
- [ ] Chia tiền CUSTOM.
- [ ] Xóa mềm/khôi phục.
- [ ] Bill Quick View.
- [ ] Bill Detail.

Deliverable: Có thể quản lý đầy đủ dữ liệu bill và thành viên.

### Phase 3 – Payment & Reconciliation

- [ ] Xác nhận thanh toán từng BillDetail.
- [ ] Xác nhận thanh toán toàn bộ Bill.
- [ ] Ghi PaymentHistory.
- [ ] Tính trạng thái bill tự động.
- [ ] Tính công nợ thành viên.
- [ ] Xử lý cập nhật bill đã có thanh toán.
- [ ] Kiểm thử idempotency và lỗi giữa chừng.

Deliverable: Nghiệp vụ hoàn tiền hoạt động chính xác.

### Phase 4 – Dashboard & Reports

- [ ] Summary cards.
- [ ] Bill list search/filter/sort.
- [ ] Báo cáo category.
- [ ] Báo cáo theo ngày.
- [ ] Báo cáo theo thành viên.
- [ ] Báo cáo thu hồi công nợ.
- [ ] Expand/collapse reports.

Deliverable: Dashboard và báo cáo hoàn chỉnh.

### Phase 5 – Settings & Polish

- [ ] Cấu hình API URL/Spreadsheet ID.
- [ ] Test connection.
- [ ] Refresh/sync.
- [ ] Chia sẻ/mở Google Sheets.
- [ ] Theme preferences.
- [ ] Loading/empty/error states.
- [ ] Animation nhẹ.
- [ ] Kiểm tra UI trên thiết bị thật.

Deliverable: MVP sẵn sàng sử dụng.

### Phase 6 – Future Enhancements

- [ ] Offline cache nâng cao và write queue.
- [ ] Xuất Excel/PDF.
- [ ] Chụp ảnh hóa đơn.
- [ ] Theme builder tùy chỉnh màu.
- [ ] Mascot và avatar nâng cao.
- [ ] App icon customization.
- [ ] Tổng kết chuyến đi dạng shareable report.

---

## 14. Suggested Folder Structure

```text
src/
├── app/                    # Expo Router routes
├── components/
│   ├── common/
│   ├── forms/
│   ├── bills/
│   ├── users/
│   ├── charts/
│   └── feedback/
├── features/
│   ├── dashboard/
│   ├── bills/
│   ├── payments/
│   ├── users/
│   ├── trips/
│   ├── reports/
│   └── settings/
├── services/
│   ├── api/
│   ├── google-sheets/
│   └── export/
├── hooks/
├── store/
├── schemas/
├── types/
├── utils/
├── constants/
└── theme/

apps-script/
├── Code.gs
├── Config.gs
├── Router.gs
├── Validators.gs
├── Repositories/
├── Services/
└── README.md

docs/
├── PROJECT_REQUIREMENTS.md
├── API_CONTRACT.md
├── GOOGLE_SHEETS_SETUP.md
└── TEST_PLAN.md
```

Có thể điều chỉnh folder structure theo Expo Router convention, nhưng cần giữ ranh giới rõ giữa UI, business logic, API và data model.

---

## 15. Definition of Done

MVP chỉ được xem là hoàn thành khi:

- [ ] App chạy ổn định trên thiết bị mobile mục tiêu.
- [ ] Có đủ 4 khu vực điều hướng chính.
- [ ] CRUD bill hoạt động.
- [ ] CRUD user và soft delete/restore hoạt động.
- [ ] Chia đều và chia tùy chỉnh chính xác.
- [ ] Có Bottom Sheet và Full Screen Bill Detail.
- [ ] Xác nhận thanh toán từng người hoạt động.
- [ ] Xác nhận thanh toán toàn bộ bill hoạt động.
- [ ] PaymentHistory được ghi nhận.
- [ ] Dashboard và báo cáo tính đúng.
- [ ] Google Sheets là nguồn dữ liệu chính.
- [ ] Có xử lý lỗi mạng/API.
- [ ] Không có chức năng xóa vĩnh viễn.
- [ ] Có tài liệu setup/deploy.
- [ ] Các test nghiệp vụ quan trọng đều pass.

---

## 16. Assumptions / Open Questions

AI Agent không được tự ý thay đổi các quyết định đã thống nhất. Các điểm sau cần giữ linh hoạt hoặc xác nhận khi triển khai:

1. **Thanh toán một phần:** Không hỗ trợ trong MVP. Nút xác nhận ghi nhận thanh toán đủ khoản còn nợ.
2. **Bill có nhiều người thanh toán:** MVP chỉ hỗ trợ một người thanh toán cho mỗi bill. Có thể mở rộng sau.
3. **Nhiều chuyến đi:** Data model hỗ trợ nhiều trip; giao diện MVP có thể ưu tiên một trip đang hoạt động.
4. **Offline:** MVP online-first; cache để xem dữ liệu cũ là tùy chọn. Không giả lập lưu thành công khi chưa ghi được lên Google Sheets.
5. **Sửa bill đã thanh toán:** Phải bảo toàn lịch sử thanh toán và có bước xác nhận/reconciliation rõ ràng.
6. **Xóa dữ liệu:** Chỉ soft delete và restore; không có hard delete trên UI.
7. **Google Sheets sharing:** Thành viên chỉ được cấp quyền Viewer.
8. **Theme customization:** Là tính năng mở rộng, không được làm chậm các nghiệp vụ cốt lõi.

---

## 17. Hướng dẫn làm việc dành cho AI Agent

1. Đọc toàn bộ tài liệu trước khi code.
2. Trước mỗi phase, phân tích dependency và liệt kê file dự kiến tạo/sửa.
3. Không tự ý thay đổi schema hoặc business rules mà không cập nhật tài liệu.
4. Ưu tiên hoàn thành từng phase có thể chạy và kiểm thử được.
5. Không tạo mock data như dữ liệu thật trong production.
6. Development cũng lấy dữ liệu từ Google Sheets; không tạo demo data local.
7. Viết unit test cho công thức chia tiền, công nợ và trạng thái thanh toán.
8. Viết integration test cho Apps Script API ở mức có thể kiểm thử.
9. Sau mỗi phase, báo cáo:
   - Những gì đã hoàn thành.
   - File đã tạo/sửa.
   - Cách chạy.
   - Kết quả test.
   - Vấn đề còn tồn tại.
10. Nếu phát hiện requirement mâu thuẫn, dừng ở phần liên quan và hỏi người quản lý thay vì tự suy diễn.
11. Không triển khai thêm tính năng ngoài phạm vi MVP nếu chưa được yêu cầu.
12. Ưu tiên tính đúng đắn của dữ liệu tài chính hơn hiệu ứng giao diện.

**End of document.**
