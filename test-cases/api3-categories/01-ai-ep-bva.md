# API 3 (`POST/PUT/DELETE /api/categories`) — Bước 2.1a: Sinh Test Case Bằng AI (Phân Vùng Tương Đương & Giá Trị Biên)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-09` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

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
