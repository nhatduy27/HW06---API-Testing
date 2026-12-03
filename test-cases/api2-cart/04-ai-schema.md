# API 2 (`POST /api/cart` + `GET /api/cart`) — Bước 2.1d: Sinh Test Case Bằng AI (Schema Validation)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-08` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

| ID | Tên Test Case | Khía cạnh Schema | Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CART-32 | Kiểm tra cấu trúc JSON trả về của `GET /api/cart` | Response Schema (`GET`) | User đã có sản phẩm trong giỏ | Status `200 OK`, trả về mảng items chứa `id`, `name`, `price`, `quantity` |
| TC-CART-33 | Kiểm tra cấu trúc JSON trả về của `POST /api/cart` | Response Schema (`POST`) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}` | Status `200 OK`, phản hồi JSON hợp lệ |
| TC-CART-34 | Thiếu trường `id` khi gọi `POST /api/cart` | Missing Required Field | `{"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}` | Status `400 Bad Request` |
| TC-CART-35 | Thiếu trường `quantity` khi gọi `POST /api/cart` | Missing Required Field | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000}` | Status `400 Bad Request` |
| TC-CART-36 | Thiếu trường `price` khi gọi `POST /api/cart` | Missing Required Field | `{"id":1,"name":"iPhone 15 Pro Max","quantity":1}` | Status `400 Bad Request` |
| TC-CART-37 | Gửi body rỗng `{}` cho `POST /api/cart` | Empty Payload | `{}` | Status `400 Bad Request` |
| TC-CART-38 | Sai kiểu dữ liệu `quantity` là chuỗi `"abc"` | Data Type Mismatch | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":"abc"}` | Status `400 Bad Request`, từ chối sai kiểu |
