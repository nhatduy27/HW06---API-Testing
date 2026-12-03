## 3. API 2 — Giỏ Hàng (`POST /api/cart` & `GET /api/cart`)

### 3.1. Bước 1: Sinh Test Case Bằng AI (38 Test Cases)

Quá trình sinh test case được dẫn dắt qua **4 phiên prompt tách biệt** (`AI-05` đến `AI-08`) bám sát `api_specification.md` mục 4.1–4.2 và `README.md` (`FR-07`, `SEC-01`–`SEC-07`).

#### 3.1.1. Phân vùng tương đương & Giá trị biên (EP/BVA — `TC-CART-01` – `TC-CART-14`)

| ID | Tên Test Case | Endpoint & Phân vùng | Dữ liệu đầu vào (Body JSON) | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CART-01 | Thêm sản phẩm hợp lệ vào giỏ hàng | `POST /api/cart` (Happy Path) | `{"product_id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}` | Status `200 OK`, thêm sản phẩm thành công |
| TC-CART-02 | Thêm sản phẩm với `quantity = 1` (biên dưới hợp lệ) | `POST /api/cart` (`quantity = 1`) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}` | Status `200 OK`, ghi nhận số lượng 1 |
| TC-CART-03 | Thêm sản phẩm với `quantity = 0` (ngoài biên dưới) | `POST /api/cart` (`quantity = 0`) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":0}` | Status `400 Bad Request`, từ chối số lượng 0 |
| TC-CART-04 | Thêm sản phẩm với `quantity = -1` (số âm) | `POST /api/cart` (`quantity < 0`) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":-1}` | Status `400 Bad Request`, từ chối số lượng âm |
| TC-CART-05 | Thêm sản phẩm với `quantity` là số thập phân `1.5` | `POST /api/cart` (non-integer) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1.5}` | Status `400 Bad Request`, yêu cầu số nguyên dương |
| TC-CART-06 | Thêm sản phẩm với `quantity` quá lớn (`999999`) | `POST /api/cart` (upper bound) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":999999}` | Status `400 Bad Request` hoặc xử lý giới hạn |
| TC-CART-07 | Thêm sản phẩm với `price = 0` | `POST /api/cart` (`price = 0`) | `{"id":2,"name":"Samsung Galaxy S24 Ultra","price":0,"quantity":1}` | Status `400 Bad Request`, giá phải > 0 |
| TC-CART-08 | Thêm sản phẩm với `price` âm (`-100000`) | `POST /api/cart` (`price < 0`) | `{"id":2,"name":"Samsung Galaxy S24 Ultra","price":-100000,"quantity":1}` | Status `400 Bad Request`, từ chối giá âm |
| TC-CART-09 | Thêm sản phẩm với `id = 0` hoặc âm (`-5`) | `POST /api/cart` (`id <= 0`) | `{"id":-5,"name":"Invalid Product","price":100000,"quantity":1}` | Status `400 Bad Request`, `id` không hợp lệ |
| TC-CART-10 | Thêm sản phẩm với `name` rỗng | `POST /api/cart` (`name = ""`) | `{"id":1,"name":"","price":30000000,"quantity":1}` | Status `400 Bad Request`, thiếu tên sản phẩm |
| TC-CART-11 | Xem giỏ hàng khi giỏ đang trống | `GET /api/cart` (Empty Cart) | Không có body | Status `404 Not Found` hoặc giỏ trống |
| TC-CART-12 | Xem giỏ hàng sau khi thêm 1 sản phẩm | `GET /api/cart` (1 Item) | Không có body | Status `200 OK`, trả về danh sách có 1 item |
| TC-CART-13 | Thêm 2 sản phẩm khác nhau và xem giỏ hàng | `POST /api/cart` x2 + `GET /api/cart` | Thêm `id: 1` và `id: 3` (`MacBook Pro M3`) | Status `200 OK`, giỏ hàng có 2 dòng sản phẩm |
| TC-CART-14 | Thêm sản phẩm với `price` là chuỗi `"100000"` | `POST /api/cart` (string price) | `{"id":4,"name":"AirPods Pro 2","price":"100000","quantity":1}` | Status `400 Bad Request`, sai kiểu dữ liệu |

#### 3.1.2. Chuyển trạng thái & Luồng nghiệp vụ (`TC-CART-15` – `TC-CART-22`)

| ID | Tên Test Case | Chuyển trạng thái | Tiền điều kiện & Luồng thực hiện | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CART-15 | Thêm sản phẩm từ trạng thái giỏ trống | `Empty -> Non-Empty` | Giỏ trống, gọi `POST /api/cart` với sản phẩm `id: 1`, `quantity: 1` | Status `200 OK`, giỏ hàng chuyển sang có 1 sản phẩm |
| TC-CART-16 | Thêm trùng cùng sản phẩm lần 2 (cộng dồn số lượng) | `Item(qty=1) -> Item(qty=3)` | Đã có sản phẩm `id: 1` (`qty=1`), gọi `POST /api/cart` với `id: 1`, `quantity: 2` | Status `200 OK`, số lượng cộng dồn thành 3, không tạo dòng mới |
| TC-CART-17 | Giỏ hàng sau khi Checkout thành công phải trở về trống | `Non-Empty -> CheckedOut (Empty)` | Có sản phẩm trong giỏ, gọi `POST /api/checkout`, sau đó `GET /api/cart` | `GET /api/cart` trả về giỏ hàng trống (`[]`) |
| TC-CART-18 | Cập nhật giảm số lượng sản phẩm bằng `PUT /api/cart/:id` | `Item(qty=3) -> Item(qty=1)` | Đã có sản phẩm `id: 1` trong giỏ, gọi `PUT /api/cart/1` với `{"quantity": 1}` | Status `200 OK`, số lượng cập nhật thành 1 |
| TC-CART-19 | Xóa sản phẩm khỏi giỏ bằng `DELETE /api/cart/:id` | `Non-Empty -> Empty` | Đã có sản phẩm `id: 1`, gọi `DELETE /api/cart/1` rồi `GET /api/cart` | Status `200 OK`, giỏ hàng rỗng |
| TC-CART-20 | Thêm sản phẩm thất bại không làm thay đổi trạng thái giỏ hiện tại | `Item(qty=1) -> Item(qty=1)` | Đã có sản phẩm `id: 1`, gửi `POST /api/cart` với `quantity: -2`, sau đó `GET /api/cart` | `POST` trả `400`, giỏ hàng vẫn giữ nguyên trạng thái cũ |
| TC-CART-21 | Chuyển từ chưa đăng nhập sang đã đăng nhập mới thêm được giỏ hàng | `Unauthenticated -> Authenticated` | Gọi `POST /api/cart` không token, sau đó đăng nhập và gọi lại `POST /api/cart` | Lần 1 bị từ chối `401`; Lần 2 thành công `200 OK` |
| TC-CART-22 | Thêm cùng lúc 3 sản phẩm khác nhau tuần tự vào giỏ | `Empty -> Multi-Item` | Gọi `POST /api/cart` 3 lần với `id: 1`, `id: 2`, `id: 4` rồi `GET /api/cart` | `GET /api/cart` trả về đủ 3 sản phẩm theo đúng thứ tự |

#### 3.1.3. Bảo mật `SEC-01`–`SEC-07` (`TC-CART-23` – `TC-CART-31`)

| ID | Tên Test Case | Mã SEC liên quan | Payload / Kịch bản tấn công | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CART-23 | Gọi `GET /api/cart` không có header `Authorization` | `SEC-02` | `GET /api/cart` (không gửi token) | Status `401 Unauthorized` |
| TC-CART-24 | Gọi `POST /api/cart` không có header `Authorization` | `SEC-02` | `POST /api/cart` với body hợp lệ, không gửi token | Status `401 Unauthorized` |
| TC-CART-25 | Gọi `GET /api/cart` với JWT Token giả mạo / sai chữ ký | `SEC-02` | Header `Authorization: Bearer invalid.token.string` | Status `401` hoặc `403` |
| TC-CART-26 | Gọi `POST /api/cart` với header `Authorization` thiếu tiền tố `Bearer ` | `SEC-02` | Header `Authorization: <raw_jwt_token>` | Status `401 Unauthorized` |
| TC-CART-27 | SQL Injection qua trường `name` khi thêm giỏ hàng | `SEC-05` | `{"id":1,"name":"' OR 1=1--","price":100000,"quantity":1}` | Status `400` hoặc lưu an toàn không lỗi SQL |
| TC-CART-28 | SQL Injection qua trường `id` | `SEC-05` | `{"id":"1 OR 1=1","name":"SP","price":100000,"quantity":1}` | Status `400 Bad Request`, không lộ lỗi DB |
| TC-CART-29 | Stored XSS qua trường `name` của sản phẩm thêm vào giỏ | `SEC-04` | `{"id":1,"name":"<script>alert(document.cookie)</script>","price":100000,"quantity":1}` | Status `400 Bad Request` hoặc escape HTML |
| TC-CART-30 | Cô lập dữ liệu giỏ hàng giữa 2 tài khoản khác nhau | `SEC-02` / IDOR | User A thêm sản phẩm `id: 1`, sau đó User B gọi `GET /api/cart` | Giỏ hàng của User B không chứa sản phẩm của User A |
| TC-CART-31 | Kiểm tra tài khoản Admin vẫn có thể dùng `GET /api/cart` | `SEC-02` / `SEC-03` | Gửi `GET /api/cart` với JWT của Admin | Status `200 OK` |

#### 3.1.4. Schema Validation (`TC-CART-32` – `TC-CART-38`)

| ID | Tên Test Case | Khía cạnh Schema | Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CART-32 | Kiểm tra cấu trúc JSON trả về của `GET /api/cart` | Response Schema (`GET`) | User đã có sản phẩm trong giỏ | Status `200 OK`, trả về mảng items chứa `id`, `name`, `price`, `quantity` |
| TC-CART-33 | Kiểm tra cấu trúc JSON trả về của `POST /api/cart` | Response Schema (`POST`) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}` | Status `200 OK`, phản hồi JSON hợp lệ |
| TC-CART-34 | Thiếu trường `id` khi gọi `POST /api/cart` | Missing Required Field | `{"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}` | Status `400 Bad Request` |
| TC-CART-35 | Thiếu trường `quantity` khi gọi `POST /api/cart` | Missing Required Field | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000}` | Status `400 Bad Request` |
| TC-CART-36 | Thiếu trường `price` khi gọi `POST /api/cart` | Missing Required Field | `{"id":1,"name":"iPhone 15 Pro Max","quantity":1}` | Status `400 Bad Request` |
| TC-CART-37 | Gửi body rỗng `{}` cho `POST /api/cart` | Empty Payload | `{}` | Status `400 Bad Request` |
| TC-CART-38 | Sai kiểu dữ liệu `quantity` là chuỗi `"abc"` | Data Type Mismatch | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":"abc"}` | Status `400 Bad Request`, từ chối sai kiểu |

---

### 3.2. Bước 2: Kiểm Duyệt & Chỉnh Sửa (Human Audit — Sửa 15/38 Cases)

* **Kết quả phân loại:** `VALID`: **23** (60.5%) | `INVALID`: **6** (15.8%) | `INCOMPLETE`: **9** (23.7%) | **Đã chỉnh sửa:** **15 cases**.

| ID | Nhãn Audit | Lập luận đối chiếu đặc tả & Chỉnh sửa sau Audit |
| :--- | :--- | :--- |
| **TC-CART-01** | `INVALID` | Sai tên trường JSON (`"product_id"` thay vì `"id"` theo `api_specification.md` mục 4.2) và thiếu `Authorization: Bearer <token>`. → **Sửa** thành `"id": 1`, thêm bước đăng nhập `test@eshop.com`. |
| **TC-CART-02** | `INCOMPLETE` | Thiếu bước hậu kiểm `GET /api/cart` và header JWT. → **Sửa** thêm login JWT + gọi `GET /api/cart` xác minh `quantity === 1`. |
| **TC-CART-03** – **TC-CART-05** | `VALID` | Đúng phân vùng và biên `quantity` (kèm JWT khi thực thi). |
| **TC-CART-06** | `INCOMPLETE` | Kỳ vọng "hoặc xử lý giới hạn" quá mơ hồ. → **Sửa** rõ tiêu chí Pass/Fail: chặn `400` hoặc `GET /api/cart` tính tổng không bị `NaN`/`Infinity`. |
| **TC-CART-07** – **TC-CART-10** | `VALID` | Đúng đặc tả biên `price`, `id`, `name`. |
| **TC-CART-11** | `INVALID` | Sai HTTP status: giỏ hàng trống phải trả **`200 OK`** với mảng rỗng (`[]`), không phải `404 Not Found`. → **Sửa** thành `200 OK` + length `0`. |
| **TC-CART-12** | `INCOMPLETE` | Thiếu bước chuẩn bị giỏ hàng sạch cho tài khoản test trước khi thêm 1 item. → **Sửa** đăng ký/đăng nhập user mới sạch giỏ trước khi chạy. |
| **TC-CART-13** | `VALID` | Hợp lệ: 2 sản phẩm khác nhau tạo 2 dòng. |
| **TC-CART-14** | `INCOMPLETE` | Chưa kiểm tra hậu quả ép kiểu khi lấy lại `GET /api/cart`. → **Sửa** kiểm tra hoặc từ chối `400`, hoặc trường `price` trả về trong `GET` phải có `typeof === 'number'`. |
| **TC-CART-15** | `VALID` | Đúng chuyển trạng thái `Empty -> Non-Empty`. |
| **TC-CART-16** | `INCOMPLETE` | **Quên bước cốt lõi của `FR-07`:** Không gọi `GET /api/cart` để kiểm chứng cộng dồn `quantity === 3` trên **1 dòng duy nhất** (không tạo dòng trùng). → **Sửa** bổ sung bước `GET /api/cart` và assert số dòng `=== 1`. |
| **TC-CART-17** | `INCOMPLETE` | Gọi `POST /api/checkout` thiếu body bắt buộc `{total_amount, shipping_address}` theo mục 4.3. → **Sửa** bổ sung body đầy đủ trước khi kiểm tra `GET /api/cart`. |
| **TC-CART-18** | `INVALID` | **AI bịa endpoint:** `PUT /api/cart/:id` không có trong `api_specification.md`. → **Sửa** loại bỏ endpoint ảo, ghi nhận giới hạn phạm vi spec chỉ có `POST/GET /api/cart`. |
| **TC-CART-19** | `INVALID` | **AI bịa endpoint:** `DELETE /api/cart/:id` không có trong `api_specification.md`. → **Sửa** thay bằng luồng dọn giỏ hợp lệ qua `POST /api/checkout` → `GET /api/cart`. |
| **TC-CART-20** – **TC-CART-26** | `VALID` | Đúng chuyển trạng thái lỗi và bảo mật `SEC-02`. |
| **TC-CART-27** | `INCOMPLETE` | Chưa hậu kiểm `GET /api/cart` xem payload SQLi có gây lỗi khi đọc giỏ hay không. → **Sửa** bổ sung `GET /api/cart` và cấm `SQLITE_ERROR`. |
| **TC-CART-28** | `VALID` | Hợp lệ: SQLi trường `id`. |
| **TC-CART-29** | `INVALID` | Assertion XSS mơ hồ cho REST API. → **Sửa** kiểm tra `Content-Type: application/json`, không phản hồi HTML thực thi. |
| **TC-CART-30** | `INCOMPLETE` | Chưa chỉ rõ 2 tài khoản tách biệt, dễ dùng nhầm 1 token. → **Sửa** chỉ định rõ User A (`test@eshop.com`) và User B (tạo mới), assert giỏ B không thấy item của A. |
| **TC-CART-31** | `VALID` | Hợp lệ: Admin vẫn dùng được giỏ hàng cá nhân. |
| **TC-CART-32** | `INCOMPLETE` | Thiếu kiểm tra kiểu dữ liệu từng field và `Content-Type`. → **Sửa** assert `id` (integer), `name` (string), `price` (number), `quantity` (integer) và `Content-Type: application/json`. |
| **TC-CART-33** | `INVALID` | "Phản hồi JSON hợp lệ" không đủ làm test assertion. → **Sửa** chỉ rõ các key response của `POST /api/cart` và cấm lộ thông tin nhạy cảm (`password`, `token`). |
| **TC-CART-34** – **TC-CART-38** | `VALID` | Hợp lệ: schema thiếu field, body rỗng, sai kiểu. |

---

### 3.3. Bước 3: Mở Rộng Kịch Bản Thủ Công (7 Test Cases Tự Thiết Kế)

| ID | Tên Test Case | Loại | Tiền điều kiện & Đầu vào | Kết quả mong đợi | Lý do AI bỏ sót |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-CART-EXT-01** | **Price Tampering — Giả mạo `price: 1` thấp hơn giá DB (`30,000,000`)** | Security / Logic (`FR-08`) | `POST /api/cart` gửi `{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":1}`, rồi gọi `GET /api/cart` | Không được tin tưởng giá giả mạo từ client (phải lấy giá DB hoặc từ chối lệch giá) | `api_specification.md` ghi `price` trong request body nên AI mặc định là hợp lệ, không nghĩ đến tấn công sửa giá phía client. |
| **TC-CART-EXT-02** | **Thêm sản phẩm `id: 99999` không tồn tại trong bảng `products`** | Referential Integrity | `POST /api/cart` với `id: 99999` | Status `404`/`400` — không cho thêm sản phẩm ma vào giỏ | AI chỉ kiểm tra `id > 0`, thiếu đối chiếu khóa ngoại sang bảng `products` trong `database.js`. |
| **TC-CART-EXT-03** | **Gửi `quantity: -1` khi giỏ đã có `quantity: 2` để trừ lùi số lượng** | State / Arithmetic Abuse | Giỏ có `id: 1 (qty=2)`, gửi `POST /api/cart` với `quantity: -1` | Phải từ chối `400`; `GET /api/cart` giữ nguyên `qty = 2` | AI chỉ test `quantity: -1` đơn lẻ khi giỏ rỗng, không tư duy kịch bản cộng số âm để giảm tổng tiền. |
| **TC-CART-EXT-04** | **Bẫy cộng chuỗi JavaScript khi `quantity` gửi dạng string `"2"`** | Type Coercion | Đã có `qty = 1`, gửi `POST /api/cart` với `"quantity": "2"` rồi `GET /api/cart` | Hoặc từ chối `400`, hoặc tổng `quantity` phải là số `3` (không thành `"12"`) | AI test chuỗi `"abc"` nhưng bỏ qua `"2"` — lỗi ép kiểu kinh điển của Node.js (`1 + "2" === "12"`). |
| **TC-CART-EXT-05** | **Trùng `id: 1` nhưng gửi khác `name` (`"Fake Name"`)** | Data Consistency (`FR-07`) | Lần 1 `id: 1, name: "iPhone 15 Pro Max"`; Lần 2 `id: 1, name: "Fake Name"` | Phải gộp theo `id` (1 dòng duy nhất), giữ tên chuẩn sản phẩm | AI mặc định khi thêm lại cùng `id` thì `name` cũng giống hệt nhau. |
| **TC-CART-EXT-06** | **Tấn công JWT giả mạo payload (`alg: none` hoặc đổi `userId`)** | Security (`SEC-02`, IDOR) | Gửi JWT có cấu trúc hợp lệ nhưng header `"alg": "none"` và sửa `id` sang user khác | Status `401`/`403` — không giải mã tin tưởng token chưa verify chữ ký | AI chỉ thử chuỗi rác `"invalid.token.string"`, không kiểm tra lỗ hổng verifier JWT thực tế. |
| **TC-CART-EXT-07** | **Kiểm tra duy trì giỏ hàng giữa 2 phiên login khác nhau của cùng user** | State Persistence | Login lần 1 (`token1`) thêm `id: 1`; login lại (`token2`) gọi `GET /api/cart` | Trạng thái giỏ hàng phải nhất quán theo `user_id` chứ không mất hoặc trộn lẫn | AI không suy luận sâu về kiến trúc lưu giỏ hàng (in-memory vs session vs DB). |

<div style="page-break-after: always; break-after: page;"></div>
