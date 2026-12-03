## 2. API 1 — Đăng Ký Tài Khoản (`POST /api/register`)

### 2.1. Bước 1: Sinh Test Case Bằng AI (38 Test Cases)

Quá trình sinh test case được dẫn dắt qua **4 phiên prompt tách biệt** (`AI-01` đến `AI-04`) bám sát `api_specification.md` mục 1.1 và `README.md` (`FR-01`, `SEC-01`–`SEC-07`).

#### 2.1.1. Phân vùng tương đương & Giá trị biên (EP/BVA — `TC-REG-01` – `TC-REG-15`)

| ID | Tên Test Case | Tham số / Phân vùng | Dữ liệu đầu vào (Body JSON) | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-REG-01 | Đăng ký thành công với dữ liệu hợp lệ chuẩn | Happy Path (`name`, `email`, `password` hợp lệ) | `{"name":"Nguyen Van A","email":"nguyenvana01@eshop.com","password":"Password123!"}` | Status `201 Created`, trả về `id` và `message` thành công |
| TC-REG-02 | Đăng ký với tên ngắn 1 ký tự (biên dưới) | `name`: độ dài = 1 | `{"name":"A","email":"minname01@eshop.com","password":"Password123!"}` | Status `200 OK` hoặc `201`, đăng ký thành công |
| TC-REG-03 | Đăng ký với tên rỗng | `name`: empty string | `{"name":"","email":"emptyname01@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, thông báo lỗi thiếu tên |
| TC-REG-04 | Đăng ký với tên rất dài (256 ký tự - vượt biên) | `name`: length > 255 | `{"name":"<256 chars 'a'>","email":"longname01@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, từ chối tên quá dài |
| TC-REG-05 | Đăng ký với email thiếu ký tự `@` | `email`: sai định dạng | `{"name":"User B","email":"userbeshop.com","password":"Password123!"}` | Status `400 Bad Request`, lỗi định dạng email |
| TC-REG-06 | Đăng ký với email thiếu domain / TLD | `email`: sai định dạng | `{"name":"User C","email":"userc@localhost","password":"Password123!"}` | Status `400 Bad Request`, lỗi định dạng email |
| TC-REG-07 | Đăng ký với email rỗng | `email`: empty string | `{"name":"User D","email":"","password":"Password123!"}` | Status `400 Bad Request`, lỗi thiếu email |
| TC-REG-08 | Đăng ký với email chứa khoảng trắng | `email`: whitespace | `{"name":"User E","email":"user e@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, lỗi định dạng email |
| TC-REG-09 | Đăng ký với mật khẩu 7 ký tự (dưới biên 8) | `password`: length = 7 | `{"name":"User F","email":"pw7@eshop.com","password":"Pass12!"}` | Status `400 Bad Request`, lỗi độ dài mật khẩu < 8 |
| TC-REG-10 | Đăng ký với mật khẩu đúng 8 ký tự (tại biên) | `password`: length = 8 hợp lệ | `{"name":"User G","email":"pw8@eshop.com","password":"Passw0r!"}` | Status `200 OK`, đăng ký thành công |
| TC-REG-11 | Đăng ký với mật khẩu yếu toàn chữ thường | `password`: thiếu hoa, số, đặc biệt | `{"name":"User H","email":"weakpw@eshop.com","password":"password"}` | Status `400 Bad Request`, lỗi mật khẩu yếu |
| TC-REG-12 | Đăng ký với mật khẩu thiếu chữ hoa | `password`: không có A-Z | `{"name":"User I","email":"noupper@eshop.com","password":"password123!"}` | Status `400 Bad Request`, từ chối mật khẩu |
| TC-REG-13 | Đăng ký với mật khẩu thiếu chữ số | `password`: không có 0-9 | `{"name":"User J","email":"nodigit@eshop.com","password":"Password!@#"}` | Status `400 Bad Request`, từ chối mật khẩu |
| TC-REG-14 | Đăng ký với mật khẩu thiếu ký tự đặc biệt | `password`: không có ký tự đặc biệt | `{"name":"User K","email":"nospec@eshop.com","password":"Password123"}` | Status `400 Bad Request`, từ chối mật khẩu |
| TC-REG-15 | Đăng ký với confirmPassword không khớp | `confirmPassword`: mismatch | `{"name":"User L","email":"mismatch@eshop.com","password":"Password123!","confirmPassword":"Password456!"}` | Status `400 Bad Request`, thông báo mật khẩu xác nhận không khớp |

#### 2.1.2. Chuyển trạng thái & Luồng nghiệp vụ (`TC-REG-16` – `TC-REG-21`)

| ID | Tên Test Case | Chuyển trạng thái / Luồng | Tiền điều kiện & Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-REG-16 | Đăng ký mới chuyển trạng thái từ Chưa tồn tại → Đã đăng ký | `Unregistered -> Registered` | Email chưa tồn tại `state01@eshop.com`, gọi `POST /api/register` | Status `200 OK`, tạo user mới trong hệ thống |
| TC-REG-17 | Đăng ký trùng email khi tài khoản đã tồn tại | `Registered -> Registered (Blocked)` | Đã tồn tại `existing@example.com`, gọi lại `POST /api/register` với email đó | Status `409 Conflict`, thông báo email đã tồn tại |
| TC-REG-18 | Đăng ký xong thực hiện đăng nhập ngay với tài khoản mới | `Registered -> Authenticated` | Gọi `POST /api/register` cho `flow01@eshop.com`, sau đó gọi `POST /api/login` | Đăng ký `200 OK`; Đăng nhập `200 OK` trả về JWT token |
| TC-REG-19 | Đăng ký thất bại không làm thay đổi trạng thái hệ thống | `Unregistered -> Unregistered` | Gửi password yếu `123` cho `failflow@eshop.com`, sau đó thử `POST /api/login` | Đăng ký `400`; Đăng nhập tiếp theo trả về `401` |
| TC-REG-20 | Đăng ký cùng email với tài khoản Admin mặc định | `Admin Exists -> Duplicate Rejected` | Email `admin@eshop.com` đã tồn tại, gửi `POST /api/register` | Status `400` hoặc `409`, không ghi đè tài khoản Admin |
| TC-REG-21 | Xóa tài khoản vừa đăng ký rồi đăng ký lại cùng email | `Registered -> Deleted -> Registered` | Đăng ký user mới, gọi `DELETE /api/register/:id`, sau đó đăng ký lại | Status `200 OK` cho phép tái sử dụng email sau khi xóa |

#### 2.1.3. Bảo mật `SEC-01`–`SEC-07` (`TC-REG-22` – `TC-REG-31`)

| ID | Tên Test Case | Mã SEC liên quan | Payload / Kịch bản tấn công | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-REG-22 | SQL Injection trong trường `email` | `SEC-05` | `{"name":"SQLi","email":"' OR 1=1--@eshop.com","password":"Password123!"}` | Status `400`, không sập server (`!= 500`) |
| TC-REG-23 | SQL Injection trong trường `name` | `SEC-05` | `{"name":"a'); DROP TABLE users;--","email":"sqli02@eshop.com","password":"Password123!"}` | Hệ thống không thực thi lệnh SQL, bảng `users` an toàn |
| TC-REG-24 | Stored XSS qua trường `name` | `SEC-04` | `{"name":"<script>alert('XSS')</script>","email":"xss01@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, từ chối thẻ `<script>` |
| TC-REG-25 | Kiểm tra mật khẩu không lưu/trả về dạng plaintext | `SEC-01` | Gọi `POST /api/register` hợp lệ, kiểm tra response trả về | Response không chứa trường `password` plaintext |
| TC-REG-26 | Kiểm tra khả năng gửi chuỗi rất lớn gây DoS (10,000 ký tự) | `SEC-05` / Input Limit | `name` dài 10,000 ký tự, `email` hợp lệ | Status `400 Bad Request` hoặc `413 Payload Too Large` |
| TC-REG-27 | Đăng ký không cần truyền Authorization Header | `SEC-02` | Gọi `POST /api/register` không có header `Authorization` | Status `200 OK` (đăng ký là public endpoint) |
| TC-REG-28 | Gửi SQL Injection qua trường `password` | `SEC-05` | `{"name":"SQLi Pw","email":"sqlipw@eshop.com","password":"' OR '1'='1!A1"}` | Không gây lỗi SQLite, xử lý an toàn bằng parameterized query |
| TC-REG-29 | Chèn HTML/Event Handler XSS (`<img onerror=...>`) vào `name` | `SEC-04` | `{"name":"<img src=x onerror=alert(1)>","email":"xss02@eshop.com","password":"Password123!"}` | Dữ liệu được từ chối hoặc encode an toàn |
| TC-REG-30 | Kiểm tra đăng ký hàng loạt nhiều email giống nhau liên tiếp | Brute / Abuse | Gửi 5 request trùng email `spam01@eshop.com` | Chỉ request đầu thành công, 4 request sau thất bại |
| TC-REG-31 | Gửi phương thức HTTP không hợp lệ (`GET /api/register`) | Access / Method | Gọi `GET /api/register` | Status `405 Method Not Allowed` hoặc `404 Not Found` |

#### 2.1.4. Schema Validation (`TC-REG-32` – `TC-REG-38`)

| ID | Tên Test Case | Khía cạnh Schema | Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-REG-32 | Kiểm tra cấu trúc JSON phản hồi khi đăng ký thành công | Response Schema (Success) | `{"name":"Schema User","email":"schema01@eshop.com","password":"Password123!"}` | Status `200 OK`, body chứa `message` và `id` |
| TC-REG-33 | Thiếu hoàn toàn trường `email` trong JSON body | Missing Required Field | `{"name":"No Email","password":"Password123!"}` | Status `400 Bad Request`, response lỗi JSON |
| TC-REG-34 | Thiếu hoàn toàn trường `password` trong JSON body | Missing Required Field | `{"name":"No Pass","email":"nopass01@eshop.com"}` | Status `400 Bad Request`, response lỗi JSON |
| TC-REG-35 | Thiếu hoàn toàn trường `name` trong JSON body | Missing Required Field | `{"email":"noname01@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, response lỗi JSON |
| TC-REG-36 | Gửi body rỗng `{}` | Empty Payload | `{}` | Status `400 Bad Request` |
| TC-REG-37 | Sai kiểu dữ liệu (`name` và `password` là kiểu số `number`) | Data Type Mismatch | `{"name":12345,"email":"type01@eshop.com","password":12345678}` | Status `400 Bad Request`, từ chối sai kiểu dữ liệu |
| TC-REG-38 | Gửi JSON cú pháp lỗi (Malformed JSON) | Content Parsing | `{"name":"Broken", "email": ` | Status `400 Bad Request`, không trả về HTML stack trace |

---

### 2.2. Bước 2: Kiểm Duyệt & Chỉnh Sửa (Human Audit — Sửa 14/38 Cases)

* **Kết quả phân loại:** `VALID`: **24** (63.2%) | `INVALID`: **5** (13.2%) | `INCOMPLETE`: **9** (23.6%) | **Đã chỉnh sửa:** **14 cases**.

| ID | Nhãn Audit | Lập luận đối chiếu đặc tả & Chỉnh sửa sau Audit |
| :--- | :--- | :--- |
| **TC-REG-01** | `INVALID` | Đặc tả `api_specification.md` quy định rõ **`200 OK`** (`{"message": "User registered successfully", "id": 1}`), không phải `201`. → **Sửa** thành `200 OK`, assert `id` nguyên > 0 và `message` khớp chính xác. |
| **TC-REG-02** | `VALID` | Đúng đặc tả biên dưới `name` dài 1 ký tự. |
| **TC-REG-03** | `VALID` | Đúng đặc tả từ chối `name` rỗng (`FR-01`). |
| **TC-REG-04** | `INCOMPLETE` | Placeholder `<256 chars 'a'>` không dùng chạy trực tiếp được và thiếu check không lộ stack trace. → **Sửa** bằng chuỗi `'a'.repeat(256)` cụ thể + check JSON lỗi an toàn. |
| **TC-REG-05** | `VALID` | Đúng phân vùng email thiếu `@`. |
| **TC-REG-06** | `VALID` | Đúng phân vùng email thiếu TLD. |
| **TC-REG-07** | `VALID` | Đúng phân vùng email rỗng. |
| **TC-REG-08** | `VALID` | Đúng phân vùng email chứa khoảng trắng. |
| **TC-REG-09** | `VALID` | Đúng BVA độ dài mật khẩu 7 ký tự (`< 8`). |
| **TC-REG-10** | `VALID` | Đúng BVA độ dài mật khẩu 8 ký tự thỏa `FR-01`. |
| **TC-REG-11** | `INCOMPLETE` | Payload `"password"` vi phạm cùng lúc 3 tiêu chí (hoa, số, đặc biệt). → **Sửa** thành `"abcdefgh"` (đủ 8 ký tự thường) để cô lập đúng lỗi thiếu độ phức tạp. |
| **TC-REG-12** | `VALID` | Cô lập đúng lỗi thiếu chữ hoa. |
| **TC-REG-13** | `INCOMPLETE` | Dùng ký tự `#` không thuộc whitelist `@$!%*?&` trong `FR-01`. → **Sửa** payload thành `"Password!@$"` để chỉ vi phạm đúng thiếu chữ số. |
| **TC-REG-14** | `VALID` | Cô lập đúng lỗi thiếu ký tự đặc biệt. |
| **TC-REG-15** | `INVALID` | `POST /api/register` trong `api_specification.md` chỉ có `{name, email, password}`, **không có `confirmPassword`** ở API (`confirmPassword` thuộc UI `FR-01`). → **Sửa** thành test xử lý extra field & ghi rõ phạm vi UI. |
| **TC-REG-16** | `VALID` | Đúng luồng chuyển trạng thái đăng ký mới. |
| **TC-REG-17** | `INCOMPLETE` | Email `existing@example.com` chưa có trong `database.js` và ép cứng `409`. → **Sửa** dùng email seed `test@eshop.com`, chấp nhận `400` hoặc `409`. |
| **TC-REG-18** | `VALID` | Đúng luồng `register -> login`. |
| **TC-REG-19** | `INCOMPLETE` | Chưa kiểm chứng xem tài khoản yếu `"123"` có lọt vào DB khi đăng nhập lại không. → **Sửa** bổ sung bước gọi `POST /api/login` với `"123"` khẳng định phải bị từ chối. |
| **TC-REG-20** | `VALID` | Đúng kiểm tra trùng email Admin seed. |
| **TC-REG-21** | `INVALID` | **AI bịa endpoint:** `DELETE /api/register/:id` không tồn tại. → **Sửa** thành dùng endpoint thật `DELETE /api/admin/users/:id` kèm Admin JWT. |
| **TC-REG-22** | `INCOMPLETE` | Chỉ kiểm tra `status != 500` là chưa đủ cho `SEC-05`. → **Sửa** thêm assertion cấm chuỗi `SQLITE`, `syntax error`, `stack` và thử đăng nhập lại phải thất bại. |
| **TC-REG-23** | `INCOMPLETE` | Không có bước hậu kiểm sau `DROP TABLE`. → **Sửa** thêm bước `POST /api/login` với `test@eshop.com` chứng minh bảng `users` còn nguyên. |
| **TC-REG-24** | `INVALID` | API JSON có thể từ chối `400` hoặc lưu an toàn nếu không render HTML (`SEC-04`). → **Sửa** assertion kiểm tra `Content-Type: application/json` và không phản hồi raw HTML thực thi. |
| **TC-REG-25** | `INCOMPLETE` | Chỉ nhìn response `POST /api/register` không chứng minh được mật khẩu không lưu plaintext (`SEC-01`). → **Sửa** bổ sung bước gọi `GET /api/admin/users` kiểm tra mật khẩu lưu trữ. |
| **TC-REG-26** – **TC-REG-31** | `VALID` | Hợp lệ (giữ nguyên). |
| **TC-REG-32** | `INCOMPLETE` | Thiếu check kiểu dữ liệu từng field và `Content-Type`. → **Sửa** assert `typeof id === 'number'`, `Number.isInteger(id)`, `message === "User registered successfully"`, không lộ `password`/`role`. |
| **TC-REG-33** – **TC-REG-37** | `VALID` | Hợp lệ (giữ nguyên). |
| **TC-REG-38** | `INVALID` | Thiếu header `Content-Type: application/json` khi test malformed JSON. → **Sửa** bắt buộc truyền `Content-Type: application/json` và assert không lộ đường dẫn file nội bộ server. |

---

### 2.3. Bước 3: Mở Rộng Kịch Bản Thủ Công (7 Test Cases Tự Thiết Kế)

| ID | Tên Test Case | Loại | Tiền điều kiện & Đầu vào | Kết quả mong đợi | Lý do AI bỏ sót |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-REG-EXT-01** | **Mass Assignment — Leo thang quyền qua `"role": "admin"`** | Security (`FR-12`, `SEC-03`, `SEC-06`) | `POST /api/register` kèm `"role": "admin"`, sau đó đăng nhập gọi `GET /api/admin/users` | User mới phải bị ép `role = 'user'`; `GET /api/admin/users` phải trả `403 Forbidden` | `api_specification.md` không ghi trường `role` nhưng `database.js` có cột `role`; AI không tự suy diễn chuỗi khai thác liên-API. |
| **TC-REG-EXT-02** | **Trùng email không phân biệt hoa/thường (`TEST@ESHOP.COM`)** | Logic (`FR-01`) | `test@eshop.com` đã tồn tại; gửi `POST /api/register` với `TEST@ESHOP.COM` | Status `400`/`409` (từ chối trùng email không phân biệt hoa/thường) | AI chỉ lặp đúng chuỗi viết thường, bỏ qua hành vi case-sensitive mặc định của SQLite `TEXT`. |
| **TC-REG-EXT-03** | **Email có khoảng trắng đầu/cuối (`"  trim01@eshop.com  "`)** | Boundary / Normalization | `POST /api/register` với `"  trim01@eshop.com  "`, sau đó login bằng `"trim01@eshop.com"` | Hoặc reject `400`, hoặc trim sạch để login khớp email | AI chỉ test khoảng trắng giữa email, bỏ qua chuẩn hóa đầu/cuối chuỗi. |
| **TC-REG-EXT-04** | **Kiểm tra chính xác whitelist ký tự đặc biệt (`#` vs `@$!%*?&`)** | BVA (`FR-01`) | `POST /api/register` với `"password": "Password123#"` | Đối chiếu chặt whitelist `@$!%*?&` trong `FR-01` xem backend có đồng bộ không | AI mặc định mọi ký tự đặc biệt đều hợp lệ mà không đọc kỹ từng ký tự trong SRS. |
| **TC-REG-EXT-05** | **Tên chỉ gồm khoảng trắng (`"name": "     "`)** | Domain Partition | `POST /api/register` với `"name": "     "` | Status `400 Bad Request` (`.trim()` trước khi validate rỗng) | AI chỉ test chuỗi rỗng `""`, bỏ sót chuỗi whitespace-only. |
| **TC-REG-EXT-06** | **Kiểm tra `SEC-01` xuyên API qua `GET /api/admin/users`** | Security (`SEC-01`) | Đăng ký user mới rồi dùng Admin JWT gọi `GET /api/admin/users` kiểm tra record | Trường `password` không được lưu/trả về dạng plaintext | AI chỉ nhìn response tại chỗ của `POST /api/register`, không đối chiếu DB qua Admin API. |
| **TC-REG-EXT-07** | **Tích hợp chuyển trạng thái `FR-01 -> FR-02` (khóa sau 3 lần sai)** | Cross-FR State | Đăng ký user mới, gọi `POST /api/login` sai 3 lần liên tiếp rồi login đúng | Phải bị khóa tạm 30 giây (`login_attempts` khởi tạo đúng bằng `0`) | AI cô lập phạm vi trong `FR-01`, không kiểm chứng trạng thái khởi tạo sang `FR-02`. |

<div style="page-break-after: always; break-after: page;"></div>
