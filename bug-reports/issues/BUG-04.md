[BUG-04][API-1] POST /api/register allows duplicate email registration

### Mô tả lỗi
Hệ thống cho phép đăng ký nhiều tài khoản trùng địa chỉ email (kể cả trùng với tài khoản seed `test@eshop.com`, `admin@eshop.com` và khác chữ hoa/thường `TEST@ESHOP.COM`).

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Dup User","email":"test@eshop.com","password":"Password123!"}`.

### Kết quả mong đợi (Expected)
Trả về `400 Bad Request` hoặc `409 Conflict` vì email là duy nhất (`FR-01`).

### Kết quả thực tế (Actual)
Trả về `200 OK`: `{"message":"User registered successfully","id":19}`.

*Test cases liên quan:* `TC-REG-17, TC-REG-20, TC-REG-30, TC-REG-EXT-02`.
