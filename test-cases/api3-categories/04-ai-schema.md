# API 3 (`POST/PUT/DELETE /api/categories`) — Bước 2.1d: Sinh Test Case Bằng AI (Schema Validation)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-12` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

| ID | Tên Test Case | Khía cạnh Schema | Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CAT-33 | Kiểm tra cấu trúc JSON trả về của `POST /api/categories` | Response Schema (`POST`) | `{"name":"Schema Cat"}` | Status `201 Created`, trả về `id` và `name` |
| TC-CAT-34 | Kiểm tra cấu trúc JSON trả về của `PUT /api/categories/:id` | Response Schema (`PUT`) | `{"name":"Updated Cat"}` | Status `200 OK`, trả về thông báo thành công |
| TC-CAT-35 | Kiểm tra cấu trúc JSON trả về của `DELETE /api/categories/:id` | Response Schema (`DELETE`) | Không có body | Status `200 OK`, trả về thông báo xóa thành công |
| TC-CAT-36 | Thiếu trường `name` khi gọi `POST /api/categories` | Missing Required Field | `{"description":"No name"}` | Status `400 Bad Request` |
| TC-CAT-37 | Gửi body rỗng `{}` cho `PUT /api/categories/:id` | Empty Payload | `{}` | Status `400 Bad Request` |
| TC-CAT-38 | Sai kiểu dữ liệu `name` là số `12345` | Data Type Mismatch | `{"name":12345}` | Status `400 Bad Request` |
| TC-CAT-39 | Gửi JSON cú pháp lỗi cho `POST /api/categories` | Malformed JSON | `{"name":"Broken"` | Status `400 Bad Request`, không lộ stack trace |
