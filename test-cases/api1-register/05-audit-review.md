# API 1 (`POST /api/register`) — Bước 2.2: Kiểm Duyệt & Chỉnh Sửa (Human Audit)

## 1. Thống Kê Kết Quả Kiểm Duyệt

* **Tổng số test case AI sinh ra:** 38 (`TC-REG-01` – `TC-REG-38`)
* **VALID (Đạt chuẩn, giữ nguyên):** 24 (63.2%)
* **INVALID (Sai đặc tả / bịa endpoint / sai assertion):** 5 (13.2%)
* **INCOMPLETE (Thiếu điều kiện tiên quyết, thiếu ràng buộc biên, thiếu assertion kiểm chứng):** 9 (23.6%)
* **Tổng số test case đã được chỉnh sửa/chuẩn hóa:** **14 test cases**

---

## 2. Bảng Đánh Giá Chi Tiết Từng Test Case

| ID | Nhãn Audit | Lập luận đối chiếu đặc tả (`api_specification.md` & `README.md`) | Hành động xử lý |
| :--- | :--- | :--- | :--- |
| **TC-REG-01** | `INVALID` | Đặc tả `api_specification.md` mục 1.1 quy định rõ phản hồi thành công là **`200 OK`** (`{"message": "User registered successfully", "id": 1}`), nhưng AI lại kỳ vọng `201 Created` theo thói quen REST. | Sửa kỳ vọng thành `200 OK` + kiểm tra chính xác `message` và `id` là số nguyên dương. |
| **TC-REG-02** | `VALID` | Hợp lệ: kiểm tra biên dưới `name` dài 1 ký tự với email và mật khẩu đạt chuẩn `FR-01`. | Giữ nguyên (bổ sung email động khi chạy lặp). |
| **TC-REG-03** | `VALID` | Hợp lệ: `name` rỗng vi phạm `FR-01` (bắt buộc cung cấp Họ Tên). | Giữ nguyên. |
| **TC-REG-04** | `INCOMPLETE` | AI ghi `<256 chars 'a'>` mang tính mô tả giả, không có độ dài cụ thể cho dữ liệu chạy thực tế và chưa kiểm tra phản hồi JSON lỗi. | Chuẩn hóa thành chuỗi `'a'.repeat(256)` cụ thể và bổ sung kiểm tra JSON `error`/`message` không chứa stack trace. |
| **TC-REG-05** | `VALID` | Hợp lệ: email thiếu `@` vi phạm định dạng `user@domain.com` (`FR-01`). | Giữ nguyên. |
| **TC-REG-06** | `VALID` | Hợp lệ: email thiếu TLD (`userc@localhost`) kiểm tra regex email chặt chẽ. | Giữ nguyên. |
| **TC-REG-07** | `VALID` | Hợp lệ: email rỗng phải bị từ chối `400`. | Giữ nguyên. |
| **TC-REG-08** | `VALID` | Hợp lệ: email có khoảng trắng giữa local-part không hợp lệ. | Giữ nguyên. |
| **TC-REG-09** | `VALID` | Hợp lệ: kiểm tra biên dưới độ dài mật khẩu `7` ký tự (`< 8`), các tiêu chí hoa/thường/số/đặc biệt đều thỏa để cô lập đúng quy tắc độ dài. | Giữ nguyên. |
| **TC-REG-10** | `VALID` | Hợp lệ: mật khẩu đúng `8` ký tự thỏa đủ 4 nhóm ký tự theo `FR-01`. | Giữ nguyên. |
| **TC-REG-11** | `INCOMPLETE` | Payload `"password"` vi phạm cùng lúc 3 quy tắc (thiếu hoa, thiếu số, thiếu ký tự đặc biệt), không cô lập được lỗi tối thiểu; ngoài ra trùng mục đích với `TC-REG-12/13/14`. | Chuẩn hóa thành mật khẩu dài ≥ 8 chỉ gồm chữ thường (`"abcdefgh"`) và ghi chú kiểm tra thông báo lỗi rõ ràng. |
| **TC-REG-12** | `VALID` | Hợp lệ: cô lập đúng quy tắc thiếu chữ hoa (`A-Z`). | Giữ nguyên. |
| **TC-REG-13** | `INCOMPLETE` | Payload `"Password!@#"` dùng ký tự `#` không nằm trong danh sách ký tự đặc biệt quy định tại `FR-01` (`@`, `$`, `!`, `%`, `*`, `?`, `&`), dễ gây nhiễu nguyên nhân fail. | Sửa payload thành `"Password!@$"` để chỉ vi phạm duy nhất quy tắc thiếu chữ số (`0-9`). |
| **TC-REG-14** | `VALID` | Hợp lệ: cô lập đúng quy tắc thiếu ký tự đặc biệt. | Giữ nguyên. |
| **TC-REG-15** | `INVALID` | `api_specification.md` mục 1.1 quy định `POST /api/register` chỉ có 3 trường `{name, email, password}`, **không có trường `confirmPassword`** ở Backend API (`confirmPassword` là kiểm tra phía Frontend theo `FR-01`). AI đã tự suy diễn thêm trường không có trong API spec. | Đổi thành kiểm tra API bỏ qua/xử lý trường lạ hoặc từ chối payload sai đặc tả, đồng thời ghi chú rõ `confirmPassword` thuộc trách nhiệm UI/Frontend. |
| **TC-REG-16** | `VALID` | Hợp lệ: kiểm tra chuyển trạng thái đăng ký mới. | Giữ nguyên (dùng email sinh động theo timestamp khi chạy). |
| **TC-REG-17** | `INCOMPLETE` | AI dùng email giả định `existing@example.com` chưa từng được seed trong `database.js` và mặc định status chỉ là `409 Conflict` (trong khi Express API thường trả `400` hoặc `409`). | Sửa tiền điều kiện dùng email có sẵn trong seed (`test@eshop.com`) hoặc tự tạo trước ở bước pre-request, chấp nhận status `400` hoặc `409`. |
| **TC-REG-18** | `VALID` | Hợp lệ: kiểm tra luồng tích hợp `POST /api/register` → `POST /api/login`. | Giữ nguyên. |
| **TC-REG-19** | `INCOMPLETE` | Dùng mật khẩu yếu `"123"` làm input kiểm tra không tạo được user, nhưng chưa kiểm chứng bằng `GET /api/admin/users` hoặc đăng nhập với cùng cặp email/pass xem user có lọt vào DB nếu backend quên validate mật khẩu hay không. | Sửa bước kiểm chứng: gọi `POST /api/login` với `failflow@eshop.com` + `"123"`, khẳng định login phải bị từ chối (`400`/`401`), nếu login thành công nghĩa là backend bị lỗi validate mật khẩu. |
| **TC-REG-20** | `VALID` | Hợp lệ: kiểm tra trùng email tài khoản Admin seed (`admin@eshop.com`). | Giữ nguyên. |
| **TC-REG-21** | `INVALID` | **AI bịa endpoint:** `DELETE /api/register/:id` hoàn toàn **không tồn tại** trong `api_specification.md`. Endpoint xóa user thực tế là `DELETE /api/admin/users/:id` (yêu cầu Admin JWT). | Thay bằng luồng đúng đặc tả: `POST /api/register` → Admin gọi `DELETE /api/admin/users/:id` → `POST /api/register` lại với cùng email. |
| **TC-REG-22** | `INCOMPLETE` | AI chỉ kiểm tra `status != 500`, không kiểm tra xem bản ghi SQLi có thực sự bị chèn vào bảng `users` hay có lộ câu thông báo lỗi SQLite (`SQLITE_ERROR`) không (`SEC-05`). | Bổ sung assertion kiểm tra body không chứa `SQLITE`, `syntax error`, `stack` và xác nhận tài khoản SQLi không đăng nhập được. |
| **TC-REG-23** | `INCOMPLETE` | AI chỉ nêu kết quả chung chung "bảng users an toàn", không có bước kiểm chứng sau khi chạy payload `DROP TABLE`. | Bổ sung bước hậu kiểm: gọi `POST /api/login` với `test@eshop.com` (`Test1234!`) để chứng minh bảng `users` vẫn nguyên vẹn (`200 OK`). |
| **TC-REG-24** | `INVALID` | AI mặc định `POST /api/register` phải trả `400 Bad Request` cho `<script>` trong `name`. Thực tế theo `SEC-04`, API có thể cho phép lưu chuỗi hoặc sanitize/reject, nhưng trọng tâm `SEC-04` là **không thực thi HTML/JS khi render** và API phải trả JSON `Content-Type: application/json` chứ không trả `text/html`. | Chỉnh lại kết quả mong đợi: hoặc trả `400`, hoặc nếu `200` thì kiểm tra dữ liệu lưu/hiển thị phải được escape (`&lt;script&gt;`) hoặc `Content-Type` là `application/json`. |
| **TC-REG-25** | `INCOMPLETE` | Kiểm tra `SEC-01` ("Mật khẩu không lưu plaintext") bằng cách nhìn response của `POST /api/register` là **chưa đủ**, vì response đăng ký vốn chỉ có `message` và `id`. | Bổ sung bước kiểm chứng thực tế qua `GET /api/admin/users` (bằng Admin JWT) hoặc `POST /api/login` để kiểm tra phản hồi/lưu trữ không lộ mật khẩu plaintext. |
| **TC-REG-26** | `VALID` | Hợp lệ: kiểm tra giới hạn kích thước input lớn (10,000 ký tự). | Giữ nguyên. |
| **TC-REG-27** | `VALID` | Hợp lệ: xác nhận `POST /api/register` không yêu cầu JWT Token. | Giữ nguyên. |
| **TC-REG-28** | `VALID` | Hợp lệ: SQLi trong trường `password`. | Giữ nguyên. |
| **TC-REG-29** | `VALID` | Hợp lệ: kiểm tra XSS dạng event handler `<img onerror=...>`. | Giữ nguyên. |
| **TC-REG-30** | `VALID` | Hợp lệ: gửi trùng email liên tiếp 5 lần. | Giữ nguyên. |
| **TC-REG-31** | `VALID` | Hợp lệ: gửi sai HTTP method `GET /api/register`. | Giữ nguyên. |
| **TC-REG-32** | `INCOMPLETE` | AI chỉ ghi "body chứa `message` và `id`", thiếu kiểm tra kiểu dữ liệu (`typeof id === 'number'`, `Number.isInteger(id)`, `id > 0`), thiếu kiểm tra khớp nội dung `message === "User registered successfully"` theo `api_specification.md` và thiếu kiểm tra header `Content-Type: application/json`. | Bổ sung đầy đủ JSON Schema assertion (kiểu dữ liệu, không dư thuộc tính nhạy cảm `password`, `role`, kiểm tra `Content-Type`). |
| **TC-REG-33** | `VALID` | Hợp lệ: thiếu trường `email`. | Giữ nguyên. |
| **TC-REG-34** | `VALID` | Hợp lệ: thiếu trường `password`. | Giữ nguyên. |
| **TC-REG-35** | `VALID` | Hợp lệ: thiếu trường `name`. | Giữ nguyên. |
| **TC-REG-36** | `VALID` | Hợp lệ: body JSON rỗng `{}`. | Giữ nguyên. |
| **TC-REG-37** | `VALID` | Hợp lệ: sai kiểu dữ liệu `number` cho `name` và `password`. | Giữ nguyên. |
| **TC-REG-38** | `INVALID` | AI không chỉ định header `Content-Type: application/json` khi gửi JSON lỗi cú pháp; nếu thiếu header này, Express `body-parser` sẽ không parse JSON và có thể trả kết quả sai lệch nguyên nhân. | Bắt buộc thêm header `Content-Type: application/json` vào request và assertion kiểm tra body không lộ đường dẫn file hệ thống (`C:\...` hoặc `node_modules`). |

---

## 3. Tổng Hợp Các Test Case Đã Sửa Sau Audit (14 Case Đã Chỉnh Sửa)

| ID | Nội dung chỉnh sửa trọng tâm (Sau Audit) |
| :--- | :--- |
| **TC-REG-01** | Sửa expected status từ `201` → `200 OK`; assert `id` là số nguyên > 0 và `message === "User registered successfully"`. |
| **TC-REG-04** | Thay placeholder `<256 chars 'a'>` bằng chuỗi 256 ký tự `'a'` thực tế + kiểm tra không lộ stack trace. |
| **TC-REG-11** | Đổi payload từ `"password"` thành `"abcdefgh"` (đủ 8 ký tự thường) để tách biệt rõ với độ dài. |
| **TC-REG-13** | Đổi `"Password!@#"` → `"Password!@$"` để tuân thủ đúng whitelist ký tự đặc biệt `@$!%*?&` của `FR-01`. |
| **TC-REG-15** | Loại bỏ giả định sai rằng API spec bắt buộc `confirmPassword`; chuyển sang kiểm tra xử lý extra field & ghi chú UI scope. |
| **TC-REG-17** | Đổi email giả định sang `test@eshop.com` (có trong `database.js`) và chấp nhận `400` hoặc `409`. |
| **TC-REG-19** | Thêm bước hậu kiểm `POST /api/login` để phát hiện bug backend bỏ qua validate mật khẩu. |
| **TC-REG-21** | Thay endpoint ảo `DELETE /api/register/:id` bằng endpoint thật `DELETE /api/admin/users/:id` kèm Admin JWT. |
| **TC-REG-22** | Thêm assertion cấm lộ chuỗi lỗi SQLite (`SQLITE`, `syntax error`) và kiểm chứng không đăng nhập được. |
| **TC-REG-23** | Thêm bước hậu kiểm `POST /api/login` với `test@eshop.com` để chứng minh bảng `users` không bị phá hủy. |
| **TC-REG-24** | Sửa assertion `SEC-04`: kiểm tra `Content-Type: application/json` và phản hồi/lưu trữ không render raw `<script>`. |
| **TC-REG-25** | Bổ sung bước kiểm tra `GET /api/admin/users` (Admin JWT) để xác nhận `SEC-01` (mật khẩu không lưu plaintext). |
| **TC-REG-32** | Hoàn thiện schema validation: kiểm tra kiểu dữ liệu từng field, `Content-Type`, và cấm trả về `password`/`role`. |
| **TC-REG-38** | Bổ sung header `Content-Type: application/json` và kiểm tra error response không lộ path nội bộ server. |
