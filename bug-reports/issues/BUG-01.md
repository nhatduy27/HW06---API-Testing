[BUG-01][API-1] POST /api/register lacks validation on name field (empty, whitespace, >255 chars, wrong type)

### Mô tả lỗi
Endpoint `POST /api/register` không kiểm tra trường `name`: chấp nhận chuỗi rỗng `""`, chuỗi toàn khoảng trắng `"     "`, chuỗi dài 256 / 10,000 ký tự, kiểu số `12345`, hoặc body thiếu trường `name`.

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/register` với body `{"name":"","email":"empty@eshop.com","password":"Password123!"}`.
2. Hoặc gửi `{"name":12345,"email":"num@eshop.com","password":"Password123!"}`.

### Kết quả mong đợi (Expected)
Trả về `400 Bad Request` theo `FR-01`.

### Kết quả thực tế (Actual)
Trả về `200 OK`: `{"message":"User registered successfully","id":5}`.

*Test cases liên quan:* `TC-REG-03, TC-REG-04, TC-REG-26, TC-REG-35, TC-REG-36, TC-REG-37, TC-REG-EXT-05`.
