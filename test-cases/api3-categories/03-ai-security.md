# API 3 (`POST/PUT/DELETE /api/categories`) — Bước 2.1c: Sinh Test Case Bằng AI (Bảo Mật `SEC-01`–`SEC-07` & RBAC)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-11` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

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
