# API 2 (`POST /api/cart` + `GET /api/cart`) — Bước 2.1c: Sinh Test Case Bằng AI (Bảo Mật `SEC-01`–`SEC-07`)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-07` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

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
