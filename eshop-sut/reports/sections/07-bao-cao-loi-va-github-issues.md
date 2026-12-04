## 7. Báo Cáo Lỗi & GitHub Issues (Bước 2.5)

Từ **77 test cases FAIL** khi thực thi trên Backend EShop (`http://localhost:3000`), sinh viên đã phân tích nguyên nhân gốc và tổng hợp thành **12 lỗi thực tế (Genuine Bugs)** — trong đó có nhiều lỗ hổng bảo mật và logic nghiêm trọng **mà AI đã bỏ sót** ở bước sinh test thô và chỉ được phát hiện nhờ bước **Audit** & **Extend**.

### 7.1. Bảng Tổng Hợp 12 Lỗi Đã Phát Hiện

| Bug ID | API | Tiêu đề lỗi | Mức độ | Nguồn phát hiện | Test Cases liên quan |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **BUG-01** | API 1 (`POST /api/register`) | Không kiểm tra ràng buộc `name` (chấp nhận rỗng, khoảng trắng, 256/10,000 ký tự, kiểu số, thiếu field) | High | AI + Audit + **Extend** (`EXT-05`) | `TC-REG-03, 04, 26, 35, 36, 37, EXT-05` |
| **BUG-02** | API 1 (`POST /api/register`) | Không kiểm tra định dạng `email` & thiếu field `email` | High | AI + Audit | `TC-REG-05, 06, 07, 08, 22, 33` |
| **BUG-03** | API 1 (`POST /api/register`) | Không áp dụng chính sách mật khẩu mạnh `FR-01` (chấp nhận `123`, 7 ký tự, thiếu hoa/số/đặc biệt, `#`, thiếu `password`) | High | AI + Audit + **Extend** (`EXT-04`) | `TC-REG-09, 11, 12, 13, 14, 19, 34, EXT-04` |
| **BUG-04** | API 1 (`POST /api/register`) | Cho phép đăng ký trùng `email` (`test@eshop.com`, `admin@eshop.com`, `TEST@ESHOP.COM`) | Critical | AI + Audit + **Extend** (`EXT-02`) | `TC-REG-17, 20, 30, EXT-02` |
| **BUG-05** | API 1 & Cross-Pool | **Mass Assignment — Leo thang đặc quyền Admin** khi truyền `"role": "admin"` lúc đăng ký (`SEC-03`, `SEC-06`) | **Critical** | **AI bỏ sót — Extend phát hiện** | `TC-REG-EXT-01`, `TC-CAT-EXT-07` |
| **BUG-06** | API 1 & API 3 | Trả về trang lỗi HTML chứa đường dẫn nội bộ server (`node_modules`) khi gửi JSON lỗi cú pháp | Medium | **Audit sửa header** (`TC-REG-38`, `TC-CAT-39`) | `TC-REG-38`, `TC-CAT-39` |
| **BUG-07** | API 2 (`POST/GET /api/cart`) | Không validate `quantity`, `price`, `id`, `name` (chấp nhận `0`, âm, thập phân, chuỗi `"100000"`/`"abc"`, `id: 99999`, `{}`) | High | AI + Audit + **Extend** (`EXT-02, 03`) | `TC-CART-03..10, 14, 20, 28, 32, 34..38, EXT-02, 03` |
| **BUG-08** | API 2 (`POST/GET /api/cart`) | **Client-side Price Tampering** — cho phép sửa `price: 1` cho sản phẩm giá `30,000,000` (`FR-08`) | **Critical** | **AI bỏ sót — Extend phát hiện** | `TC-CART-EXT-01` |
| **BUG-09** | API 2 (`POST/GET /api/cart`) | Thêm trùng sản phẩm tạo dòng mới thay vì cộng dồn `quantity` (`FR-07`) | High | **Audit bổ sung `GET` hậu kiểm** + **Extend** | `TC-CART-16`, `TC-CART-EXT-05` |
| **BUG-10** | API 2 (`POST /api/checkout` → `GET /api/cart`) | Giỏ hàng không được xóa sau khi Checkout thành công (`FR-08`) | High | AI + Audit | `TC-CART-17` |
| **BUG-11** | API 3 (`POST/PUT/DELETE /api/categories`) | **Broken Access Control** — User thường (`role='user'`) gọi được cả `POST`, `PUT`, `DELETE` danh mục (`FR-12`, `SEC-03`) | **Critical** | AI (`POST`) + **Extend (`PUT`, `DELETE`)** | `TC-CAT-26`, `TC-CAT-EXT-01`, `TC-CAT-EXT-02` |
| **BUG-12** | API 3 (`POST/PUT/DELETE /api/categories`) | Không validate body/`name` trống, không kiểm tra `:id` tồn tại (`999`, `1 OR 1=1`), xóa danh mục đang gắn sản phẩm (`id=1`) | High | AI + Audit + **Extend** (`EXT-03, 04, 05`) | `TC-CAT-04..06, 08..11, 13, 14, 16..18, 21, 22, 29, 30, 36..38, EXT-03..05` |

---

### 7.2. Mô Tả Chi Tiết Các Lỗi Nổi Bật (Steps to Reproduce & Bằng Chứng Thực Tế)

#### BUG-04 — Cho phép đăng ký trùng Email (`POST /api/register`)
* **Mức độ:** Critical | **Test Cases:** `TC-REG-17`, `TC-REG-20`, `TC-REG-30`, `TC-REG-EXT-02`
* **Các bước tái hiện:**
  1. Gửi `POST http://localhost:3000/api/register` với body `{"name":"Dup User","email":"test@eshop.com","password":"Password123!"}`.
* **Kết quả mong đợi (`FR-01`):** Trả về `400` hoặc `409 Conflict` vì `test@eshop.com` đã tồn tại trong CSDL.
* **Kết quả thực tế (Newman):** Trả về **`200 OK`** với `{"message":"User registered successfully","id":19}` — tạo thêm bản ghi trùng email.

#### BUG-05 — Lỗ hổng Mass Assignment leo thang quyền Admin (`POST /api/register` → `GET /api/admin/users` / `POST /api/categories`) — *AI bỏ sót*
* **Mức độ:** Critical | **Test Cases:** `TC-REG-EXT-01`, `TC-CAT-EXT-07`
* **Các bước tái hiện:**
  1. Gửi `POST http://localhost:3000/api/register` kèm `"role": "admin"` trong JSON body.
  2. Đăng nhập bằng tài khoản vừa tạo qua `POST /api/login` để lấy JWT Token.
  3. Dùng JWT đó gọi `GET /api/admin/users` hoặc `POST /api/categories`.
* **Kết quả mong đợi (`FR-12`, `SEC-03`, `SEC-06`):** Tài khoản đăng ký mới phải luôn có `role = 'user'`; các API Admin phải chặn `403 Forbidden`.
* **Kết quả thực tế (Newman):** `GET /api/admin/users` trả về **`200 OK`** cùng danh sách toàn bộ người dùng; `POST /api/categories` cũng trả về **`200 OK`**.

#### BUG-08 — Lỗ hổng Client-side Price Tampering trên Giỏ hàng (`POST /api/cart`) — *AI bỏ sót*
* **Mức độ:** Critical | **Test Cases:** `TC-CART-EXT-01`
* **Các bước tái hiện:**
  1. Đăng nhập lấy `userToken`.
  2. Gửi `POST http://localhost:3000/api/cart` với `{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":1}` (giá gốc trong DB là `30,000,000`).
  3. Gọi `GET http://localhost:3000/api/cart`.
* **Kết quả mong đợi (`FR-08`):** Hệ thống phải từ chối giá lệch hoặc tự lấy giá chuẩn `30000000` từ bảng `products`.
* **Kết quả thực tế (Newman):** Trả về **`200 OK`** với `[{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":1}]`.

#### BUG-09 — Thêm trùng sản phẩm tạo dòng mới thay vì cộng dồn số lượng (`FR-07`)
* **Mức độ:** High | **Test Cases:** `TC-CART-16`, `TC-CART-EXT-05`
* **Các bước tái hiện:**
  1. Gọi `POST /api/cart` với `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}`.
  2. Gọi tiếp `POST /api/cart` với `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}`.
  3. Gọi `GET /api/cart`.
* **Kết quả mong đợi (`FR-07`):** Chỉ có 1 dòng cho `id = 1` với `quantity = 3`.
* **Kết quả thực tế (Newman):** `GET /api/cart` trả về 2 object riêng biệt (`quantity: 1` và `quantity: 2`).

#### BUG-11 — Broken Access Control trên toàn bộ CRUD Danh mục (`FR-12`, `SEC-03`)
* **Mức độ:** Critical | **Test Cases:** `TC-CAT-26`, `TC-CAT-EXT-01`, `TC-CAT-EXT-02`
* **Các bước tái hiện:**
  1. Đăng nhập `test@eshop.com` (`role = 'user'`) lấy `userToken`.
  2. Gửi lần lượt `POST /api/categories`, `PUT /api/categories/1`, `DELETE /api/categories/2` với `Authorization: Bearer <userToken>`.
* **Kết quả mong đợi (`FR-12`, `SEC-03`):** Toàn bộ 3 endpoint phải từ chối với **`403 Forbidden`**.
* **Kết quả thực tế (Newman):** Cả 3 request đều trả về **`200 OK`** (`Category created`, `Category updated`, `Category deleted`).

#### BUG-12 — Thiếu kiểm tra tồn tại `:id`, cho phép xóa danh mục đang có sản phẩm & thiếu validate `POST/PUT/DELETE /api/categories`
* **Mức độ:** High | **Test Cases:** `TC-CAT-04..06, 08..11, 13, 14, 16..18, 21, 22, 29, 30, 36..38, EXT-03..05`
* **Các bước tái hiện:**
  1. Gửi `PUT /api/categories/999` (ID không tồn tại) hoặc `DELETE /api/categories/1 OR 1=1`.
  2. Gửi `DELETE /api/categories/1` (danh mục `"Điện thoại"` đang gắn 2 sản phẩm trong DB).
  3. Gửi `POST /api/categories` với `{}` hoặc `{"name":""}` hoặc `{"name":"    "}`.
* **Kết quả thực tế (Newman):** Tất cả đều trả về **`200 OK`** (`Category created` với `{}` tạo thêm dòng rác từ 28 lên 29; `Category updated` cho `:id = 999`; `Category deleted` cho `:id = 1` đang có sản phẩm).

---

### 7.3. Danh Sách GitHub Issues Đã Tạo Trên Repository

> Toàn bộ 12 lỗi trên được đăng tải công khai tại mục **Issues** của repository `https://github.com/nhatduy27/HW06---API-Testing/issues` (nội dung mẫu chi tiết đặt tại [github-issues-templates.md](../../bug-reports/github-issues-templates.md)).
>
> *(Đính kèm ảnh chụp màn hình từng GitHub Issue vào thư mục `eshop-sut/reports/images/issues/` sau khi tạo issue trên GitHub).*

<div style="page-break-after: always; break-after: page;"></div>
