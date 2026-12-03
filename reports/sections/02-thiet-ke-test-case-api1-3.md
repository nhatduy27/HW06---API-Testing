## 2. Kết Quả Sinh, Kiểm Duyệt & Mở Rộng Test Cases (Bước 2.1 – 2.3)

### 2.1. Tổng Hợp Số Liệu Toàn Cục (API 1, API 2, API 3)

| API / Nhóm tính năng | AI Sinh (Bước 2.1) | Audit `VALID` | Audit `INVALID` | Audit `INCOMPLETE` | Số Case Đã Sửa (Bước 2.2) | Tự Mở Rộng (Bước 2.3) | Tổng Test Cases Sẵn Sàng Thực Thi |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **API 1:** `POST /api/register` (`FR-01`) | 38 | 24 | 5 | 9 | 14 | 7 | **45** |
| **API 2:** `POST/GET /api/cart` (`FR-07`) | 38 | 23 | 6 | 9 | 15 | 7 | **45** |
| **API 3:** `POST/PUT/DELETE /api/categories` (`FR-14`) | 39 | 23 | 6 | 10 | 16 | 7 | **46** |
| **Tổng cộng** | **115** | **70** | **17** | **28** | **45** | **21** | **136** |

### 2.2. Tóm Tắt Quá Trình Dẫn Dắt AI & Kiểm Duyệt Cho Từng API

1. **API 1 — `POST /api/register` (`test-cases/api1-register/`):**
   * Dẫn dắt AI qua 4 phiên tách biệt: EP/BVA (15 cases), Chuyển trạng thái (6 cases), Bảo mật `SEC-01`–`SEC-07` (10 cases), Schema Validation (7 cases).
   * Kiểm duyệt phát hiện & chỉnh sửa **14 lỗi/thiếu sót** (như AI kỳ vọng `201` thay vì `200 OK`, bịa endpoint `DELETE /api/register/:id`, tự thêm trường `confirmPassword` không có trong API spec, dùng ký tự `#` ngoài whitelist `@$!%*?&` của `FR-01`, thiếu bước hậu kiểm SQLi và `SEC-01`).
   * Mở rộng **7 kịch bản thủ công** (`TC-REG-EXT-01` – `TC-REG-EXT-07`), nổi bật là Mass Assignment `"role": "admin"`, trùng email không phân biệt hoa/thường và liên kết `FR-01 -> FR-02`.

2. **API 2 — `POST /api/cart` + `GET /api/cart` (`test-cases/api2-cart/`):**
   * Dẫn dắt AI qua 4 phiên tách biệt: EP/BVA (14 cases), Chuyển trạng thái (8 cases), Bảo mật (9 cases), Schema Validation (7 cases).
   * Kiểm duyệt phát hiện & chỉnh sửa **15 lỗi/thiếu sót** (như AI dùng sai tên trường `"product_id"` thay vì `"id"`, bịa `PUT/DELETE /api/cart/:id`, kỳ vọng `404` khi giỏ trống thay vì `200 OK`, quên gọi `GET /api/cart` để xác minh cộng dồn số lượng `FR-07`).
   * Mở rộng **7 kịch bản thủ công** (`TC-CART-EXT-01` – `TC-CART-EXT-07`), tập trung vào Price Tampering (`price: 1`), `id` sản phẩm không tồn tại trong DB, gửi `quantity` âm khi giỏ đang có hàng, và bẫy ép kiểu `"2"` trong JavaScript.

3. **API 3 — `POST/PUT/DELETE /api/categories` (`test-cases/api3-categories/`):**
   * Dẫn dắt AI qua 4 phiên tách biệt: EP/BVA (14 cases), Chuyển trạng thái CRUD (8 cases), Bảo mật & RBAC (10 cases), Schema Validation (7 cases).
   * Kiểm duyệt phát hiện & chỉnh sửa **16 lỗi/thiếu sót** (như AI quên Admin JWT theo `FR-12`, dùng sai key `"category_name"` thay vì `"name"`, thao tác sửa/xóa trực tiếp lên dữ liệu seed `id = 1`, thiếu `GET /api/categories` hậu kiểm sau payload SQLi `1 OR 1=1`).
   * Mở rộng **7 kịch bản thủ công** (`TC-CAT-EXT-01` – `TC-CAT-EXT-07`), đặc biệt kiểm tra RBAC độc lập trên từng method `PUT` và `DELETE`, chuỗi trắng `"   "`, trùng tên khác hoa/thường `" laptop "`, XSS `<svg/onload=...>`, và khai thác chéo Pool A → Pool C.
