# API 1 (`POST /api/register`) — Bước 2.1d: Sinh Test Case Bằng AI (Schema Validation)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-04` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

| ID | Tên Test Case | Khía cạnh Schema | Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-REG-32 | Kiểm tra cấu trúc JSON phản hồi khi đăng ký thành công | Response Schema (Success) | `{"name":"Schema User","email":"schema01@eshop.com","password":"Password123!"}` | Status `200 OK`, body chứa `message` và `id` |
| TC-REG-33 | Thiếu hoàn toàn trường `email` trong JSON body | Missing Required Field | `{"name":"No Email","password":"Password123!"}` | Status `400 Bad Request`, response lỗi JSON |
| TC-REG-34 | Thiếu hoàn toàn trường `password` trong JSON body | Missing Required Field | `{"name":"No Pass","email":"nopass01@eshop.com"}` | Status `400 Bad Request`, response lỗi JSON |
| TC-REG-35 | Thiếu hoàn toàn trường `name` trong JSON body | Missing Required Field | `{"email":"noname01@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, response lỗi JSON |
| TC-REG-36 | Gửi body rỗng `{}` | Empty Payload | `{}` | Status `400 Bad Request` |
| TC-REG-37 | Sai kiểu dữ liệu (`name` và `password` là kiểu số `number`) | Data Type Mismatch | `{"name":12345,"email":"type01@eshop.com","password":12345678}` | Status `400 Bad Request`, từ chối sai kiểu dữ liệu |
| TC-REG-38 | Gửi JSON cú pháp lỗi (Malformed JSON) | Content Parsing | `{"name":"Broken", "email": ` | Status `400 Bad Request`, không trả về HTML stack trace |
