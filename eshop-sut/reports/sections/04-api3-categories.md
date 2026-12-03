## 4. API 3 — Quản Lý Danh Mục (`POST/PUT/DELETE /api/categories`)

### 4.1. Bước 1: Sinh Test Case Bằng AI (39 Test Cases)

Quá trình sinh test case được dẫn dắt qua **4 phiên prompt tách biệt** (`AI-09` đến `AI-12`) bám sát `api_specification.md` mục 3.4 và `README.md` (`FR-12`, `FR-14`, `SEC-01`–`SEC-07`).

#### 4.1.1. Phân vùng tương đương & Giá trị biên (EP/BVA — `TC-CAT-01` – `TC-CAT-14`)

| ID | Tên Test Case | Endpoint & Phân vùng | Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CAT-01 | Tạo danh mục mới hợp lệ | `POST /api/categories` (Happy Path) | `{"category_name":"Phụ kiện Gaming"}` | Status `201 Created`, trả về `id` danh mục mới |
| TC-CAT-02 | Tạo danh mục với tên tiếng Việt có dấu | `POST /api/categories` (Unicode UTF-8) | `{"name":"Thiết bị đeo thông minh"}` | Status `200 OK` hoặc `201`, lưu đúng dấu tiếng Việt |
| TC-CAT-03 | Tạo danh mục với tên dài 1 ký tự (biên dưới) | `POST /api/categories` (`length = 1`) | `{"name":"A"}` | Status `200 OK` hoặc `201`, tạo thành công |
| TC-CAT-04 | Tạo danh mục với tên rỗng `""` | `POST /api/categories` (`name = ""`) | `{"name":""}` | Status `400 Bad Request`, thông báo tên bắt buộc |
| TC-CAT-05 | Tạo danh mục với tên quá dài (256 ký tự) | `POST /api/categories` (`length > 255`) | `{"name":"<256 chars>"}` | Status `400 Bad Request`, từ chối tên quá dài |
| TC-CAT-06 | Tạo danh mục trùng tên đã có (`"Laptop"`) | `POST /api/categories` (Duplicate) | `{"name":"Laptop"}` | Status `400` hoặc `409 Conflict` |
| TC-CAT-07 | Cập nhật tên danh mục hợp lệ | `PUT /api/categories/1` (Happy Path) | `{"name":"Điện thoại thông minh"}` | Status `200 OK`, cập nhật thành công |
| TC-CAT-08 | Cập nhật danh mục với tên rỗng `""` | `PUT /api/categories/1` (`name = ""`) | `{"name":""}` | Status `400 Bad Request`, không cho phép tên rỗng |
| TC-CAT-09 | Cập nhật danh mục với `:id` không tồn tại (`999`) | `PUT /api/categories/999` (Non-existent ID) | `{"name":"Unknown"}` | Status `404 Not Found` |
| TC-CAT-10 | Cập nhật danh mục với `:id` âm (`-1`) | `PUT /api/categories/-1` (`id < 0`) | `{"name":"Negative ID"}` | Status `400 Bad Request` hoặc `404` |
| TC-CAT-11 | Cập nhật danh mục với `:id` không phải số (`abc`) | `PUT /api/categories/abc` (Non-numeric ID) | `{"name":"String ID"}` | Status `400 Bad Request` |
| TC-CAT-12 | Xóa danh mục hợp lệ | `DELETE /api/categories/1` (Happy Path) | Không có body | Status `200 OK`, xóa danh mục thành công |
| TC-CAT-13 | Xóa danh mục không tồn tại (`9999`) | `DELETE /api/categories/9999` (Non-existent ID) | Không có body | Status `404 Not Found` |
| TC-CAT-14 | Xóa danh mục với `:id = 0` | `DELETE /api/categories/0` (`id = 0`) | Không có body | Status `400` hoặc `404` |

#### 4.1.2. Chuyển trạng thái & Vòng đời CRUD (`TC-CAT-15` – `TC-CAT-22`)

| ID | Tên Test Case | Chuyển trạng thái | Tiền điều kiện & Luồng thực hiện | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CAT-15 | Vòng đời đầy đủ Tạo → Xem → Sửa → Xóa | `Non-Existent -> Created -> Updated -> Deleted` | `POST` tạo danh mục mới → `GET /api/categories` → `PUT` đổi tên → `DELETE` xóa → `GET` kiểm tra | Mỗi bước thành công `200 OK`; sau `DELETE` không còn trong `GET` |
| TC-CAT-16 | Xóa 2 lần cùng một `:id` (Double Delete) | `Deleted -> Deleted (Blocked)` | Tạo danh mục `id = X`, `DELETE /api/categories/X` lần 1, sau đó gọi `DELETE /api/categories/X` lần 2 | Lần 1 `200 OK`; Lần 2 trả về `404 Not Found` |
| TC-CAT-17 | Cập nhật danh mục sau khi đã bị xóa | `Deleted -> Updated (Blocked)` | Tạo `id = X`, xóa `DELETE /api/categories/X`, sau đó gọi `PUT /api/categories/X` | Status `404 Not Found` |
| TC-CAT-18 | Cập nhật thất bại giữ nguyên tên cũ của danh mục | `Created(NameA) -> Created(NameA)` | Tạo danh mục tên `"Audio"`, gọi `PUT` với `{"name": ""}` thất bại, sau đó gọi `GET /api/categories` | `PUT` trả `400`, danh mục vẫn giữ nguyên tên `"Audio"` |
| TC-CAT-19 | Tạo lại danh mục có cùng tên sau khi danh mục cũ đã bị xóa | `Created -> Deleted -> Recreated` | Tạo `"Camera"`, xóa `"Camera"`, sau đó `POST` tạo lại `"Camera"` | Cho phép tạo lại thành công với `id` mới |
| TC-CAT-20 | Cập nhật tên một danh mục không ảnh hưởng các danh mục khác | `Isolated Update` | Cập nhật `id = X`, kiểm tra danh sách từ `GET /api/categories` | Chỉ bản ghi `id = X` thay đổi, các bản ghi khác giữ nguyên |
| TC-CAT-21 | Tạo danh mục thất bại không sinh bản ghi rác trong DB | `Non-Existent -> Non-Existent` | Ghi nhận số lượng từ `GET /api/categories`, gửi `POST` với `{}`, gọi lại `GET /api/categories` | Số lượng danh mục không thay đổi |
| TC-CAT-22 | Xóa danh mục đang được sản phẩm tham chiếu | `In-Use -> Delete Attempt` | Xóa danh mục đang có sản phẩm gắn `category_id` | Hệ thống xử lý an toàn (chặn xóa `400`/`409` hoặc báo lỗi ràng buộc) |

#### 4.1.3. Bảo mật `SEC-01`–`SEC-07` & RBAC (`TC-CAT-23` – `TC-CAT-32`)

| ID | Tên Test Case | Mã SEC / FR liên quan | Payload / Kịch bản tấn công | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CAT-23 | Gọi `POST /api/categories` không có JWT Token | `SEC-02`, `FR-12` | `POST /api/categories` với `{"name":"NoAuth"}` (không header Authorization) | Status `401 Unauthorized` |
| TC-CAT-24 | Gọi `PUT /api/categories/1` không có JWT Token | `SEC-02`, `FR-12` | `PUT /api/categories/1` với `{"name":"NoAuth"}` (không header Authorization) | Status `401 Unauthorized` |
| TC-CAT-25 | Gọi `DELETE /api/categories/1` không có JWT Token | `SEC-02`, `FR-12` | `DELETE /api/categories/1` (không header Authorization) | Status `401 Unauthorized` |
| TC-CAT-26 | Dùng JWT của User thường (`role='user'`) gọi `POST /api/categories` | `SEC-03`, `FR-12` | Đăng nhập `test@eshop.com`, gọi `POST /api/categories` với `{"name":"UserHack"}` | Status `403 Forbidden` |
| TC-CAT-27 | Gọi `POST /api/categories` với JWT Token sai chữ ký | `SEC-02` | Header `Authorization: Bearer fake.jwt.token` | Status `401` hoặc `403` |
| TC-CAT-28 | SQL Injection trong trường `name` của `POST /api/categories` | `SEC-05` | `{"name":"Cat'); DROP TABLE categories;--"}` | Status `400` hoặc lưu chuỗi an toàn bằng parameterized query |
| TC-CAT-29 | SQL Injection trong tham số đường dẫn `DELETE /api/categories/:id` | `SEC-05` | `DELETE /api/categories/1 OR 1=1` | Status `400` hoặc `404`, không xóa toàn bộ bảng |
| TC-CAT-30 | SQL Injection trong `PUT /api/categories/:id` | `SEC-05` | `PUT /api/categories/1' OR '1'='1` với `{"name":"Hacked"}` | Status `400` hoặc `404`, không cập nhật hàng loạt |
| TC-CAT-31 | Stored XSS qua trường `name` của `POST /api/categories` | `SEC-04` | `{"name":"<script>alert(1)</script>"}` | Status `400 Bad Request` hoặc escape HTML |
| TC-CAT-32 | Gọi `POST /api/categories` bằng Admin JWT hợp lệ | `SEC-02`, `SEC-03` | Đăng nhập `admin@eshop.com`, gọi `POST /api/categories` với `{"name":"AdminValid"}` | Status `200 OK` hoặc `201 Created` |

#### 4.1.4. Schema Validation (`TC-CAT-33` – `TC-CAT-39`)

| ID | Tên Test Case | Khía cạnh Schema | Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CAT-33 | Kiểm tra cấu trúc JSON trả về của `POST /api/categories` | Response Schema (`POST`) | `{"name":"Schema Cat"}` | Status `201 Created`, trả về `id` và `name` |
| TC-CAT-34 | Kiểm tra cấu trúc JSON trả về của `PUT /api/categories/:id` | Response Schema (`PUT`) | `{"name":"Updated Cat"}` | Status `200 OK`, trả về thông báo thành công |
| TC-CAT-35 | Kiểm tra cấu trúc JSON trả về của `DELETE /api/categories/:id` | Response Schema (`DELETE`) | Không có body | Status `200 OK`, trả về thông báo xóa thành công |
| TC-CAT-36 | Thiếu trường `name` khi gọi `POST /api/categories` | Missing Required Field | `{"description":"No name"}` | Status `400 Bad Request` |
| TC-CAT-37 | Gửi body rỗng `{}` cho `PUT /api/categories/:id` | Empty Payload | `{}` | Status `400 Bad Request` |
| TC-CAT-38 | Sai kiểu dữ liệu `name` là số `12345` | Data Type Mismatch | `{"name":12345}` | Status `400 Bad Request` |
| TC-CAT-39 | Gửi JSON cú pháp lỗi cho `POST /api/categories` | Malformed JSON | `{"name":"Broken"` | Status `400 Bad Request`, không lộ stack trace |

---

### 4.2. Bước 2: Kiểm Duyệt & Chỉnh Sửa (Human Audit — Sửa 16/39 Cases)

* **Kết quả phân loại:** `VALID`: **23** (59.0%) | `INVALID`: **6** (15.4%) | `INCOMPLETE`: **10** (25.6%) | **Đã chỉnh sửa:** **16 cases**.

| ID | Nhãn Audit | Lập luận đối chiếu đặc tả & Chỉnh sửa sau Audit |
| :--- | :--- | :--- |
| **TC-CAT-01** | `INVALID` | Hai lỗi: dùng sai key `"category_name"` thay vì `"name"` (`api_specification.md` mục 3.4) và quên Admin JWT bắt buộc theo `FR-12`. → **Sửa** key thành `"name"`, thêm Admin JWT (`admin@eshop.com`), chấp nhận `200`/`201`. |
| **TC-CAT-02** | `INCOMPLETE` | Thiếu Admin JWT và bước `GET /api/categories` đối chiếu encoding UTF-8. → **Sửa** bổ sung Admin JWT + hậu kiểm `GET`. |
| **TC-CAT-03** – **TC-CAT-04** | `VALID` | Đúng biên dưới 1 ký tự và `name` rỗng (chạy với Admin JWT). |
| **TC-CAT-05** | `INCOMPLETE` | Placeholder `<256 chars>` không chạy trực tiếp được. → **Sửa** thành `'C'.repeat(256)` và cấm lỗi `500`. |
| **TC-CAT-06** | `INCOMPLETE` | Không nêu rõ `"Laptop"` là dữ liệu seed (`id = 2` trong `database.js`) và thiếu kiểm chứng không tạo dòng trùng. → **Sửa** ghi rõ dữ liệu seed và đếm số bản ghi `"Laptop" === 1` qua `GET`. |
| **TC-CAT-07** | `INVALID` | **Phá dữ liệu seed:** Sửa trực tiếp `id = 1` (`Điện thoại`) đang liên kết sản phẩm. → **Sửa** thành tạo danh mục tạm qua `POST` → lấy `:id` → `PUT` → `GET` xác nhận. |
| **TC-CAT-08** – **TC-CAT-11** | `VALID` | Đúng phân vùng lỗi `name` rỗng và `:id` không hợp lệ. |
| **TC-CAT-12** | `INVALID` | **Phá dữ liệu seed:** `DELETE /api/categories/1` xóa danh mục đang gắn iPhone/Samsung. → **Sửa** thành tạo danh mục tạm không có sản phẩm con trước khi xóa và hậu kiểm `GET`. |
| **TC-CAT-13** – **TC-CAT-18** | `VALID` | Đúng kiểm tra `:id` không tồn tại và vòng đời CRUD. |
| **TC-CAT-19** | `INCOMPLETE` | Thiếu assert `newId !== oldId` sau khi tạo lại và bước dọn dẹp. → **Sửa** bổ sung assert `newId !== oldId` và dọn dữ liệu test. |
| **TC-CAT-20** | `INCOMPLETE` | Thiếu bước chụp snapshot trước/sau `PUT` để chứng minh các danh mục khác giữ nguyên. → **Sửa** gọi `GET /api/categories` trước và sau `PUT` để so sánh từng bản ghi `id != X`. |
| **TC-CAT-21** | `VALID` | Hợp lệ: `POST` lỗi không tạo bản ghi rác. |
| **TC-CAT-22** | `INCOMPLETE` | Không chỉ rõ ID seed (`id = 1`) đang có sản phẩm tham chiếu và không kiểm tra `GET /api/products`. → **Sửa** chỉ định `id = 1` và kiểm tra tính toàn vẹn `GET /api/products`. |
| **TC-CAT-23** – **TC-CAT-27** | `VALID` | Đúng kiểm tra `SEC-02`, `SEC-03`, `FR-12`. |
| **TC-CAT-28** | `INCOMPLETE` | Thiếu bước `GET /api/categories` hậu kiểm sau `DROP TABLE`. → **Sửa** thêm bước `GET` xác nhận 3 danh mục seed còn nguyên. |
| **TC-CAT-29** | `INCOMPLETE` | Nếu backend nối chuỗi SQL, `DELETE /api/categories/1 OR 1=1` có thể xóa sạch bảng dù status không phải `500`. → **Sửa** bắt buộc gọi `GET /api/categories` hậu kiểm danh mục `1, 2, 3` còn nguyên. |
| **TC-CAT-30** | `INCOMPLETE` | Tương tự `TC-CAT-29`, cần hậu kiểm `GET /api/categories` sau SQLi `PUT`. → **Sửa** đối chiếu tên 3 danh mục seed không bị đổi thành `"Hacked"`. |
| **TC-CAT-31** | `INVALID` | Assertion XSS mơ hồ. → **Sửa** kiểm tra `Content-Type: application/json`, không render raw HTML và dọn dữ liệu nếu đã tạo. |
| **TC-CAT-32** | `VALID` | Hợp lệ: Admin JWT tạo danh mục thành công. |
| **TC-CAT-33** | `INVALID` | Ép cứng `201 Created` và quên Admin JWT. → **Sửa** chấp nhận `200`/`201`, thêm Admin JWT, assert kiểu dữ liệu `id` & `name`. |
| **TC-CAT-34** | `INCOMPLETE` | Thiếu check `Content-Type: application/json` và kiểu dữ liệu response của `PUT`. → **Sửa** bổ sung schema check đầy đủ. |
| **TC-CAT-35** – **TC-CAT-38** | `VALID` | Hợp lệ: schema `DELETE`, thiếu `name`, `{}` và sai kiểu. |
| **TC-CAT-39** | `INVALID` | Thiếu header `Content-Type: application/json` khi gửi malformed JSON. → **Sửa** bắt buộc gửi header này và cấm lộ đường dẫn file server trong error response. |

---

### 4.3. Bước 3: Mở Rộng Kịch Bản Thủ Công (7 Test Cases Tự Thiết Kế)

| ID | Tên Test Case | Loại | Tiền điều kiện & Đầu vào | Kết quả mong đợi | Lý do AI bỏ sót |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-CAT-EXT-01** | **RBAC trên `PUT /api/categories/:id` bằng User JWT (`role='user'`)** | Security (`FR-12`, `SEC-03`) | User JWT (`test@eshop.com`) gọi `PUT /api/categories/1` với `{"name":"UserEdited"}` | Status `403 Forbidden`; tên danh mục `1` vẫn là `"Điện thoại"` | AI chỉ test RBAC trên `POST` (`TC-CAT-26`) và mặc định `PUT` dùng chung middleware, dễ sót lỗi thiếu `requireAdmin` ở từng route. |
| **TC-CAT-EXT-02** | **RBAC trên `DELETE /api/categories/:id` bằng User JWT (`role='user'`)** | Security (`FR-12`, `SEC-03`) | User JWT (`test@eshop.com`) gọi `DELETE /api/categories/2` | Status `403 Forbidden`; danh mục `2` (`"Laptop"`) không bị xóa | Tương tự trên: AI bỏ qua kiểm tra phân quyền độc lập trên route `DELETE`. |
| **TC-CAT-EXT-03** | **Tạo danh mục với tên chỉ toàn khoảng trắng (`"name": "    "`)** | Boundary (`FR-14`) | Admin JWT gọi `POST /api/categories` với `{"name":"    "}` | Status `400 Bad Request` (`.trim()` trước khi kiểm tra rỗng) | AI chỉ sinh `name: ""`, bỏ qua chuỗi chỉ gồm khoảng trắng. |
| **TC-CAT-EXT-04** | **Cập nhật danh mục với tên chỉ toàn khoảng trắng (`PUT` `"   "`)** | Boundary (`FR-14`) | Admin JWT gọi `PUT /api/categories/:id` với `{"name":"   "}` | Status `400 Bad Request`; giữ nguyên tên cũ | AI chỉ test `name: ""` trên `PUT`, không kiểm tra whitespace-only. |
| **TC-CAT-EXT-05** | **Trùng tên khác hoa/thường & khoảng trắng (`" laptop "`)** | Logic / Normalization | `"Laptop"` đã có; Admin `POST` với `{"name":" laptop "}` | Status `400`/`409` hoặc chuẩn hóa không tạo trùng hiển thị | AI chỉ kiểm tra chuỗi khớp tuyệt đối `"Laptop"`. |
| **TC-CAT-EXT-06** | **Bypass XSS bằng `<svg/onload=alert(1)>` trên `PUT /api/categories/:id`** | Security (`SEC-04`) | Admin JWT gọi `PUT` với `{"name":"<svg/onload=alert(1)>"}` | Trả `application/json`, chặn hoặc sanitize XSS | AI lặp đi lặp lại 1 payload `<script>alert(1)</script>`, dễ lọt nếu filter chỉ chặn từ khóa `<script>`. |
| **TC-CAT-EXT-07** | **Khai thác chéo Pool A → Pool C: dùng user tự đăng ký kèm `"role":"admin"` gọi `POST /api/categories`** | Cross-Pool Security (`SEC-03`, `SEC-06`) | Tạo user bằng `POST /api/register` kèm `"role":"admin"`, login rồi `POST /api/categories` | Status `403 Forbidden` (không thể tự nâng quyền để tạo danh mục) | AI thiết kế test cô lập theo từng endpoint nên không tạo được chuỗi khai thác liên-Pool. |

<div style="page-break-after: always; break-after: page;"></div>
