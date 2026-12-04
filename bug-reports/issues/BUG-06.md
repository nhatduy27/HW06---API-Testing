[BUG-06][Security] Malformed JSON returns Express HTML stack trace leaking internal server file paths

### Mô tả lỗi
Khi gửi JSON sai cú pháp với header `Content-Type: application/json` tới `POST /api/register` hoặc `POST /api/categories`, server trả về trang HTML mặc định của Express kèm `SyntaxError` stack trace chứa đường dẫn thư mục vật lý (`node_modules`, `eshop-sut`).

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/register` với header `Content-Type: application/json` và raw body `{"name":"Broken", "email": `.

### Kết quả mong đợi (Expected)
Trả về JSON lỗi `400 Bad Request` gọn nhẹ, không lộ stack trace hay đường dẫn server.

### Kết quả thực tế (Actual)
Trả về HTML `400` lộ `SyntaxError: Unexpected end of JSON input` và đường dẫn server.

*Test cases liên quan:* `TC-REG-38, TC-CAT-39`.
