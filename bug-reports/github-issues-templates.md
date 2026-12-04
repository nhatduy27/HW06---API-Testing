# Mẫu Tạo 12 GitHub Issues Cho Repository `nhatduy27/HW06---API-Testing`

> Vào `https://github.com/nhatduy27/HW06---API-Testing/issues/new`, copy từng Issue dưới đây để tạo 12 issues rồi chụp ảnh màn hình mỗi issue (hoặc trang danh sách Issues) lưu vào `eshop-sut/reports/images/issues/`.

---

## Issue 1 — `[BUG-01][API-1] POST /api/register lacks validation on name field (empty, whitespace, >255 chars, wrong type)`
**Labels:** `bug`, `api-1`, `high`
```markdown
### Mô tả lỗi
Endpoint `POST /api/register` không kiểm tra trường `name`: chấp nhận chuỗi rỗng `""`, chuỗi toàn khoảng trắng `"     "`, chuỗi dài 256 / 10,000 ký tự, kiểu số `12345`, hoặc body thiếu trường `name`.

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/register` với body `{"name":"","email":"empty@eshop.com","password":"Password123!"}`.
2. Hoặc gửi `{"name":12345,"email":"num@eshop.com","password":"Password123!"}`.

### Kết quả mong đợi (Expected)
Trả về `400 Bad Request` theo `FR-01`.

### Kết quả thực tế (Actual)
Trả về `200 OK`: `{"message":"User registered successfully","id":5}`.
*Test cases liên quan:* `TC-REG-03, TC-REG-04, TC-REG-26, TC-REG-35, TC-REG-36, TC-REG-37, TC-REG-EXT-05`.
```

---

## Issue 2 — `[BUG-02][API-1] POST /api/register accepts invalid email formats and missing email field`
**Labels:** `bug`, `api-1`, `high`
```markdown
### Mô tả lỗi
Endpoint `POST /api/register` không kiểm tra định dạng email theo `FR-01`, chấp nhận email thiếu `@`, thiếu TLD, email rỗng `""`, email có khoảng trắng, SQLi string và payload thiếu trường `email`.

### Các bước tái hiện
1. Gửi `POST http://localhost:3000/api/register` với `{"name":"User B","email":"userbeshop.com","password":"Password123!"}`.

### Kết quả mong đợi
Trả về `400 Bad Request`.

### Kết quả thực tế
Trả về `200 OK` và vẫn tạo tài khoản mới.
*Test cases liên quan:* `TC-REG-05, TC-REG-06, TC-REG-07, TC-REG-08, TC-REG-22, TC-REG-33`.
```

---

## Issue 3 — `[BUG-03][API-1] POST /api/register does not enforce strong password policy (FR-01)`
**Labels:** `bug`, `api-1`, `high`
```markdown
### Mô tả lỗi
Endpoint `POST /api/register` không kiểm tra độ phức tạp mật khẩu theo `FR-01` (tối thiểu 8 ký tự, chữ hoa, chữ thường, số, ký tự đặc biệt `@$!%*?&`), chấp nhận cả `"123"`, `"abcdefgh"`, mật khẩu 7 ký tự, hoặc thiếu trường `password`.

### Các bước tái hiện
1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Weak User","email":"weak01@eshop.com","password":"123"}`.
2. Gửi tiếp `POST http://localhost:3000/api/login` với tài khoản đó.

### Kết quả mong đợi
Bước 1 phải trả `400 Bad Request`.

### Kết quả thực tế
Bước 1 trả `200 OK`, bước 2 đăng nhập thành công (`200 OK`).
*Test cases liên quan:* `TC-REG-09, TC-REG-11, TC-REG-12, TC-REG-13, TC-REG-14, TC-REG-19, TC-REG-34, TC-REG-EXT-04`.
```

---

## Issue 4 — `[BUG-04][API-1] POST /api/register allows duplicate email registration`
**Labels:** `bug`, `api-1`, `critical`
```markdown
### Mô tả lỗi
Hệ thống cho phép đăng ký nhiều tài khoản trùng địa chỉ email (kể cả trùng với tài khoản seed `test@eshop.com`, `admin@eshop.com` và khác chữ hoa/thường `TEST@ESHOP.COM`).

### Các bước tái hiện
1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Dup User","email":"test@eshop.com","password":"Password123!"}`.

### Kết quả mong đợi
Trả về `400 Bad Request` hoặc `409 Conflict` vì email là duy nhất (`FR-01`).

### Kết quả thực tế
Trả về `200 OK`: `{"message":"User registered successfully","id":19}`.
*Test cases liên quan:* `TC-REG-17, TC-REG-20, TC-REG-30, TC-REG-EXT-02`.
```

---

## Issue 5 — `[BUG-05][Security][Missed by AI] Mass Assignment allows privilege escalation to Admin via POST /api/register`
**Labels:** `bug`, `security`, `critical`, `missed-by-ai`
```markdown
### Mô tả lỗi
Khi đăng ký tài khoản mới qua `POST /api/register` kèm `"role": "admin"`, hệ thống lưu và cấp quyền Admin cho user mới, cho phép gọi toàn bộ API quản trị (`GET /api/admin/users`, `POST /api/categories`). Lỗi này bị AI bỏ sót và chỉ được phát hiện ở bước Extend thủ công (`TC-REG-EXT-01`, `TC-CAT-EXT-07`).

### Các bước tái hiện
1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Hack Admin","email":"hackadmin@eshop.com","password":"Password123!","role":"admin"}`.
2. Đăng nhập qua `POST /api/login` để lấy JWT Token.
3. Gọi `GET /api/admin/users` kèm `Authorization: Bearer <token>`.

### Kết quả mong đợi
`role` phải bị ép về `'user'` (`SEC-06`) và `GET /api/admin/users` phải trả `403 Forbidden` (`SEC-03`).

### Kết quả thực tế
`GET /api/admin/users` trả về `200 OK` kèm toàn bộ danh sách người dùng hệ thống.
```

---

## Issue 6 — `[BUG-06][Security] Malformed JSON returns Express HTML stack trace leaking internal server file paths`
**Labels:** `bug`, `security`, `medium`
```markdown
### Mô tả lỗi
Khi gửi JSON sai cú pháp với header `Content-Type: application/json` tới `POST /api/register` hoặc `POST /api/categories`, server trả về trang HTML mặc định của Express kèm `SyntaxError` stack trace chứa đường dẫn thư mục vật lý (`node_modules`, `eshop-sut`).

### Các bước tái hiện
1. Gửi `POST http://localhost:3000/api/register` với header `Content-Type: application/json` và raw body `{"name":"Broken", "email": `.

### Kết quả mong đợi
Trả về JSON lỗi `400 Bad Request` gọn nhẹ, không lộ stack trace hay đường dẫn server.

### Kết quả thực tế
Trả về HTML `400` lộ `SyntaxError: Unexpected end of JSON input` và đường dẫn server.
*Test cases liên quan:* `TC-REG-38, TC-CAT-39`.
```

---

## Issue 7 — `[BUG-07][API-2] POST /api/cart lacks input validation on quantity, price, id, and required fields`
**Labels:** `bug`, `api-2`, `high`
```markdown
### Mô tả lỗi
`POST /api/cart` chấp nhận `quantity = 0`, `-1`, `1.5`, `999999`, `"abc"`; `price = 0`, `-100000`, `"100000"` (lưu sai kiểu string); `id = -5` hoặc `99999` (sản phẩm không tồn tại); thiếu field bắt buộc hoặc body rỗng `{}`.

### Các bước tái hiện
1. Đăng nhập lấy `userToken`.
2. Gửi `POST http://localhost:3000/api/cart` với `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":0}`.

### Kết quả mong đợi
Trả về `400 Bad Request` (hoặc `404` cho sản phẩm không tồn tại).

### Kết quả thực tế
Trả về `200 OK`: `{"message":"Added to cart"}`.
*Test cases liên quan:* `TC-CART-03..10, 14, 20, 28, 32, 34..38, TC-CART-EXT-02, TC-CART-EXT-03`.
```

---

## Issue 8 — `[BUG-08][Security][Missed by AI] Client-side Price Tampering accepted on POST /api/cart`
**Labels:** `bug`, `security`, `critical`, `missed-by-ai`
```markdown
### Mô tả lỗi
`POST /api/cart` tin tưởng tuyệt đối trường `price` từ client gửi lên thay vì đối chiếu giá gốc trong bảng `products`, cho phép sửa giá sản phẩm `30,000,000 ₫` xuống còn `1 ₫`. Lỗi này bị AI bỏ sót và phát hiện qua test mở rộng `TC-CART-EXT-01`.

### Các bước tái hiện
1. Gửi `POST http://localhost:3000/api/cart` với `{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":1}`.
2. Gọi `GET http://localhost:3000/api/cart`.

### Kết quả mong đợi
Từ chối giá sai lệch hoặc ghi nhận đúng giá gốc `30000000` từ CSDL (`FR-08`).

### Kết quả thực tế
`GET /api/cart` trả về `[{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":1}]`.
```

---

## Issue 9 — `[BUG-09][API-2] Adding duplicate product to cart creates separate rows instead of merging quantity (FR-07)`
**Labels:** `bug`, `api-2`, `high`
```markdown
### Mô tả lỗi
Khi thêm cùng một sản phẩm (`id: 1`) hai lần liên tiếp vào giỏ hàng, hệ thống tạo thành 2 dòng tách biệt thay vì cộng dồn số lượng như yêu cầu `FR-07`.

### Các bước tái hiện
1. Gửi `POST /api/cart` với `id: 1, quantity: 1`.
2. Gửi tiếp `POST /api/cart` với `id: 1, quantity: 2`.
3. Gọi `GET /api/cart`.

### Kết quả mong đợi
Chỉ có 1 dòng cho `id: 1` với `quantity: 3`.

### Kết quả thực tế
Trả về 2 dòng: `[{"id":1,...,"quantity":1},{"id":1,...,"quantity":2}]`.
*Test cases liên quan:* `TC-CART-16, TC-CART-EXT-05`.
```

---

## Issue 10 — `[BUG-10][API-2] Shopping cart is not cleared after successful POST /api/checkout (FR-08)`
**Labels:** `bug`, `api-2`, `high`
```markdown
### Mô tả lỗi
Sau khi người dùng thanh toán thành công qua `POST /api/checkout`, giỏ hàng cá nhân vẫn giữ nguyên các sản phẩm cũ thay vì được làm trống theo `FR-08`.

### Các bước tái hiện
1. Thêm sản phẩm vào giỏ qua `POST /api/cart`.
2. Gửi `POST /api/checkout` với `{"total_amount":90000000,"shipping_address":"123 Le Loi, Q1, TP.HCM"}` (`200 OK`).
3. Gọi `GET /api/cart`.

### Kết quả mong đợi
`GET /api/cart` trả về mảng rỗng `[]`.

### Kết quả thực tế
`GET /api/cart` vẫn trả về nguyên các sản phẩm đã thêm trước đó.
*Test case liên quan:* `TC-CART-17`.
```

---

## Issue 11 — `[BUG-11][Security][Missed by AI on PUT/DELETE] Broken Access Control allows normal users to Create/Update/Delete categories (FR-12, SEC-03)`
**Labels:** `bug`, `security`, `critical`, `missed-by-ai`
```markdown
### Mô tả lỗi
Tài khoản người dùng thường (`test@eshop.com`, `role = 'user'`) có thể gọi thành công cả 3 API quản trị danh mục `POST /api/categories`, `PUT /api/categories/:id`, và `DELETE /api/categories/:id`, vi phạm nghiêm trọng `FR-12` và `SEC-03`.

### Các bước tái hiện
1. Đăng nhập `test@eshop.com` lấy `userToken`.
2. Gửi lần lượt `POST /api/categories`, `PUT /api/categories/1`, `DELETE /api/categories/2` kèm `Authorization: Bearer <userToken>`.

### Kết quả mong đợi
Cả 3 endpoint phải trả về `403 Forbidden`.

### Kết quả thực tế
Cả 3 endpoint đều trả về `200 OK` (`Category created`, `Category updated`, `Category deleted`).
*Test cases liên quan:* `TC-CAT-26, TC-CAT-EXT-01, TC-CAT-EXT-02`.
```

---

## Issue 12 — `[BUG-12][API-3] Category CRUD lacks validation, existence checks (:id 999 / SQLi), and allows deleting in-use categories`
**Labels:** `bug`, `api-3`, `high`
```markdown
### Mô tả lỗi
Nhóm endpoint `POST/PUT/DELETE /api/categories` tồn tại nhiều lỗi xử lý dữ liệu và toàn vẹn:
- `POST/PUT` chấp nhận `name` rỗng `""`, toàn khoảng trắng `"    "`, 256 ký tự, trùng `"Laptop"`, body `{}` vẫn tạo bản ghi rác.
- `PUT/DELETE` với `:id` không tồn tại (`999`, `9999`), `:id` âm/`0`/`abc`, hoặc payload SQLi (`1 OR 1=1`, `1' OR '1'='1`) vẫn trả `200 OK` thay vì `400`/`404`.
- `DELETE /api/categories/1` xóa luôn danh mục `"Điện thoại"` đang được sản phẩm tham chiếu.

### Kết quả thực tế
Tất cả các trường hợp trên đều trả về `200 OK`.
*Test cases liên quan:* `TC-CAT-04..06, 08..11, 13, 14, 16..18, 21, 22, 29, 30, 36..38, TC-CAT-EXT-03..05`.
```
