# API 3 (`POST/PUT/DELETE /api/categories`) — Bước 2.1b: Sinh Test Case Bằng AI (Chuyển Trạng Thái & Vòng Đời CRUD)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-10` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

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
