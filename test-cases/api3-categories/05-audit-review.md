# API 3 (`POST/PUT/DELETE /api/categories`) — Bước 2.2: Kiểm Duyệt & Chỉnh Sửa (Human Audit)

## 1. Thống Kê Kết Quả Kiểm Duyệt

* **Tổng số test case AI sinh ra:** 39 (`TC-CAT-01` – `TC-CAT-39`)
* **VALID (Đạt chuẩn, giữ nguyên):** 23 (59.0%)
* **INVALID (Sai tên trường spec, thiếu Admin JWT, phá dữ liệu seed, sai status):** 6 (15.4%)
* **INCOMPLETE (Thiếu bước `GET /api/categories` hậu kiểm, thiếu độ dài cụ thể, thiếu assertion schema):** 10 (25.6%)
* **Tổng số test case đã được chỉnh sửa/chuẩn hóa:** **16 test cases**

---

## 2. Bảng Đánh Giá Chi Tiết Từng Test Case

| ID | Nhãn Audit | Lập luận đối chiếu đặc tả (`api_specification.md` & `README.md`) | Hành động xử lý |
| :--- | :--- | :--- | :--- |
| **TC-CAT-01** | `INVALID` | **Hai lỗi nghiêm trọng:** (1) `api_specification.md` mục 3.4 quy định key là **`"name"`**, không phải `"category_name"`; (2) Bỏ quên header Admin JWT bắt buộc theo `FR-12` (`README.md` dòng 177) và mặc định `201` thay vì `200`/`201`. | Sửa key `"category_name"` → `"name"`, thêm tiền điều kiện đăng nhập `admin@eshop.com` lấy Admin JWT, chấp nhận `200` hoặc `201`. |
| **TC-CAT-02** | `INCOMPLETE` | Không nêu tiền điều kiện phải đính kèm Admin JWT và không gọi `GET /api/categories` sau khi tạo để kiểm tra font UTF-8 có bị lỗi encoding trong SQLite hay không. | Bổ sung Admin JWT + bước `GET /api/categories` đối chiếu đúng chuỗi `"Thiết bị đeo thông minh"`. |
| **TC-CAT-03** | `VALID` | Hợp lệ: biên dưới `name` dài 1 ký tự (khi chạy thực tế đính kèm Admin JWT). | Giữ nguyên (bổ sung Admin JWT khi thực thi). |
| **TC-CAT-04** | `VALID` | Hợp lệ: `name` rỗng vi phạm `FR-14` (tên danh mục bắt buộc, không được để trống). | Giữ nguyên (kèm Admin JWT). |
| **TC-CAT-05** | `INCOMPLETE` | AI ghi `<256 chars>` dạng mô tả giả; chưa có chuỗi test cụ thể và chưa xác định rõ ngưỡng tối đa trong đặc tả (`FR-14` không ghi max length, chỉ cần test ổn định với chuỗi dài 256/500 ký tự). | Thay bằng chuỗi `'C'.repeat(256)` cụ thể và bổ sung kiểm tra không trả về `500 Internal Server Error`. |
| **TC-CAT-06** | `INCOMPLETE` | Không nêu tiền điều kiện danh mục `"Laptop"` là dữ liệu seed trong `database.js` (`id = 2`) và thiếu kiểm chứng bảng `categories` không bị tạo 2 dòng `"Laptop"` trùng nhau. | Ghi rõ tiền điều kiện từ `database.js` (`id = 2`), kèm bước `GET /api/categories` đếm số lần xuất hiện `"Laptop" === 1`. |
| **TC-CAT-07** | `INVALID` | **Phá dữ liệu seed:** AI sửa trực tiếp `PUT /api/categories/1` (`"Điện thoại"` là danh mục gốc liên kết với sản phẩm `id=1,2`), dễ làm sai lệch các test case khác chạy sau. Ngoài ra thiếu bước `GET` kiểm tra tên mới. | Sửa kịch bản: tạo danh mục tạm qua `POST` → lấy `:id` động → `PUT /api/categories/:id` → `GET` xác nhận tên đã cập nhật. |
| **TC-CAT-08** | `VALID` | Hợp lệ: cập nhật `name` thành rỗng `""` phải bị từ chối `400`. | Giữ nguyên (kèm Admin JWT & chạy trên danh mục test tạm). |
| **TC-CAT-09** | `VALID` | Hợp lệ: cập nhật `:id` không tồn tại (`999`). | Giữ nguyên. |
| **TC-CAT-10** | `VALID` | Hợp lệ: `:id` âm (`-1`). | Giữ nguyên. |
| **TC-CAT-11** | `VALID` | Hợp lệ: `:id` không phải số (`abc`). | Giữ nguyên. |
| **TC-CAT-12** | `INVALID` | **Phá dữ liệu seed có sản phẩm tham chiếu:** `DELETE /api/categories/1` xóa danh mục `"Điện thoại"` đang được iPhone/Samsung tham chiếu trong `database.js`, sai ngữ cảnh happy path! | Sửa kịch bản: tạo danh mục mới không có sản phẩm con → lấy `:id` → `DELETE /api/categories/:id` → `GET` xác nhận không còn. |
| **TC-CAT-13** | `VALID` | Hợp lệ: xóa `:id` không tồn tại (`9999`). | Giữ nguyên. |
| **TC-CAT-14** | `VALID` | Hợp lệ: xóa `:id = 0`. | Giữ nguyên. |
| **TC-CAT-15** | `VALID` | Hợp lệ: vòng đời CRUD đầy đủ `POST -> GET -> PUT -> DELETE -> GET`. | Giữ nguyên (bổ sung Admin JWT cho `POST/PUT/DELETE`). |
| **TC-CAT-16** | `VALID` | Hợp lệ: Double Delete cùng `:id`. | Giữ nguyên. |
| **TC-CAT-17** | `VALID` | Hợp lệ: `PUT` trên `:id` đã bị xóa. | Giữ nguyên. |
| **TC-CAT-18** | `VALID` | Hợp lệ: `PUT` thất bại giữ nguyên trạng thái cũ. | Giữ nguyên. |
| **TC-CAT-19** | `INCOMPLETE` | Không khẳng định `id` mới sau khi tạo lại phải khác `id` cũ hoặc phản hồi `200`/`201` hợp lệ, và thiếu dọn dẹp sau test. | Bổ sung assertion `newId !== oldId` (hoặc tồn tại duy nhất 1 bản ghi `"Camera"`) và xóa dọn sau test. |
| **TC-CAT-20** | `INCOMPLETE` | AI chỉ ghi "cập nhật `id = X`, các bản ghi khác giữ nguyên" nhưng không đối chiếu snapshot trước và sau `PUT` bằng `GET /api/categories`. | Bổ sung bước lưu danh sách trước `PUT` và so sánh số lượng + toàn bộ danh mục `id != X` phải giữ nguyên y hệt. |
| **TC-CAT-21** | `VALID` | Hợp lệ: kiểm tra `POST` lỗi không tạo bản ghi rác. | Giữ nguyên. |
| **TC-CAT-22** | `INCOMPLETE` | Mô tả chung chung "xóa danh mục đang có sản phẩm gắn `category_id`" mà không chỉ rõ ID cụ thể (`id = 1` trong `database.js`) và không kiểm tra trạng thái các sản phẩm thuộc danh mục đó. | Chỉ định rõ `DELETE /api/categories/1` (đang có 2 sản phẩm seed) và kiểm tra `GET /api/products` vẫn hoạt động bình thường. |
| **TC-CAT-23** | `VALID` | Hợp lệ: `POST /api/categories` thiếu JWT (`SEC-02`, `FR-12`). | Giữ nguyên. |
| **TC-CAT-24** | `VALID` | Hợp lệ: `PUT /api/categories/1` thiếu JWT (`SEC-02`, `FR-12`). | Giữ nguyên. |
| **TC-CAT-25** | `VALID` | Hợp lệ: `DELETE /api/categories/1` thiếu JWT (`SEC-02`, `FR-12`). | Giữ nguyên. |
| **TC-CAT-26** | `VALID` | Hợp lệ: User thường (`test@eshop.com`) gọi `POST /api/categories` phải bị chặn `403` (`SEC-03`, `FR-12`). | Giữ nguyên. |
| **TC-CAT-27** | `VALID` | Hợp lệ: JWT token sai chữ ký (`SEC-02`). | Giữ nguyên. |
| **TC-CAT-28** | `INCOMPLETE` | Thiếu hậu kiểm bảng `categories` bằng `GET /api/categories` để chắc chắn bảng không bị `DROP TABLE`. | Bổ sung bước `GET /api/categories` sau payload `DROP TABLE` để khẳng định danh mục seed vẫn còn nguyên. |
| **TC-CAT-29** | `INCOMPLETE` | Với `DELETE /api/categories/1 OR 1=1`, chỉ check status `400`/`404` là chưa đủ; nếu backend nối chuỗi SQL (`SEC-05`), lệnh `DELETE` có thể trả `200` và xóa sạch toàn bộ bảng! | Bổ sung bước hậu kiểm bắt buộc `GET /api/categories` để xác nhận danh mục `1, 2, 3` không bị xóa sạch. |
| **TC-CAT-30** | `INCOMPLETE` | Tương tự `TC-CAT-29`, cần gọi `GET /api/categories` sau `PUT /api/categories/1' OR '1'='1` để kiểm chứng các danh mục khác không bị đổi tên thành `"Hacked"`. | Bổ sung bước hậu kiểm `GET /api/categories` xác nhận tên `Điện thoại`, `Laptop`, `Phụ kiện` không bị thay đổi. |
| **TC-CAT-31** | `INVALID` | Kỳ vọng `400` hoặc "escape HTML" cho `POST /api/categories` chưa kiểm tra `Content-Type: application/json` và phản hồi `GET /api/categories` không trả HTML thực thi. | Sửa assertion `SEC-04`: kiểm tra `Content-Type: application/json`, không phản hồi raw HTML thực thi và dọn dữ liệu nếu tạo thành công. |
| **TC-CAT-32** | `VALID` | Hợp lệ: Admin JWT gọi `POST /api/categories` thành công. | Giữ nguyên. |
| **TC-CAT-33** | `INVALID` | AI ép cứng status `201 Created` và quên điều kiện Admin JWT, trong khi spec EShop dùng `200 OK` ở hầu hết các endpoint tạo mới. | Sửa thành chấp nhận `200` hoặc `201`, thêm Admin JWT, và kiểm tra kiểu dữ liệu `id` (number) / `name` (string) / `message`. |
| **TC-CAT-34** | `INCOMPLETE` | Chưa kiểm tra `Content-Type: application/json` và chưa xác nhận response `PUT` trả về object hợp lệ hoặc message rõ ràng. | Bổ sung kiểm tra `Content-Type: application/json` và assert kiểu dữ liệu trường trong JSON response. |
| **TC-CAT-35** | `VALID` | Hợp lệ: schema response của `DELETE /api/categories/:id` (chạy trên category tạm). | Giữ nguyên. |
| **TC-CAT-36** | `VALID` | Hợp lệ: thiếu trường `name` khi `POST`. | Giữ nguyên. |
| **TC-CAT-37** | `VALID` | Hợp lệ: body rỗng `{}` khi `PUT`. | Giữ nguyên. |
| **TC-CAT-38** | `VALID` | Hợp lệ: sai kiểu dữ liệu `name: 12345`. | Giữ nguyên. |
| **TC-CAT-39** | `INVALID` | Thiếu header `Content-Type: application/json` khi gửi malformed JSON và thiếu assertion không lộ đường dẫn file nội bộ trên server. | Bổ sung header `Content-Type: application/json` và assertion không chứa `SyntaxError` stack trace / đường dẫn thư mục backend. |

---

## 3. Tổng Hợp Các Test Case Đã Sửa Sau Audit (16 Case Đã Chỉnh Sửa)

| ID | Nội dung chỉnh sửa trọng tâm (Sau Audit) |
| :--- | :--- |
| **TC-CAT-01** | Sửa `"category_name"` → `"name"`, thêm Admin JWT (`FR-12`), chấp nhận `200`/`201`. |
| **TC-CAT-02** | Thêm Admin JWT và bước `GET /api/categories` đối chiếu encoding UTF-8. |
| **TC-CAT-05** | Thay placeholder `<256 chars>` bằng chuỗi 256 ký tự cụ thể và cấm lỗi `500`. |
| **TC-CAT-06** | Chỉ định dữ liệu seed `"Laptop"` (`id = 2`) và kiểm tra không trùng lặp qua `GET`. |
| **TC-CAT-07** | Tránh sửa trực tiếp `id = 1`; tạo danh mục tạm trước khi `PUT` và hậu kiểm `GET`. |
| **TC-CAT-12** | Tránh xóa `id = 1` đang gắn sản phẩm; tạo danh mục tạm trước khi `DELETE` và hậu kiểm `GET`. |
| **TC-CAT-19** | Thêm assertion `newId !== oldId` khi tạo lại cùng tên và dọn dẹp sau test. |
| **TC-CAT-20** | Thêm snapshot trước/sau `PUT` qua `GET /api/categories` để chứng minh cập nhật cô lập. |
| **TC-CAT-22** | Chỉ định cụ thể `id = 1` (đang có 2 sản phẩm seed) và kiểm tra ảnh hưởng `GET /api/products`. |
| **TC-CAT-28** | Thêm bước hậu kiểm `GET /api/categories` chứng minh bảng không bị `DROP`. |
| **TC-CAT-29** | Thêm bước hậu kiểm `GET /api/categories` phát hiện SQLi xóa toàn bộ bảng (`1 OR 1=1`). |
| **TC-CAT-30** | Thêm bước hậu kiểm `GET /api/categories` phát hiện SQLi sửa hàng loạt. |
| **TC-CAT-31** | Chuẩn hóa assertion `SEC-04` (`Content-Type: application/json`, không render HTML). |
| **TC-CAT-33** | Sửa kỳ vọng `201` → `200`/`201`, thêm Admin JWT và kiểm tra kiểu dữ liệu response. |
| **TC-CAT-34** | Bổ sung kiểm tra `Content-Type: application/json` và assert kiểu dữ liệu JSON response của `PUT`. |
| **TC-CAT-39** | Thêm header `Content-Type: application/json` và assert không lộ stack trace đường dẫn server. |
