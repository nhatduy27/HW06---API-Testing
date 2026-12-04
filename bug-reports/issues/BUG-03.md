[BUG-03][API-1] POST /api/register does not enforce strong password policy (FR-01)

### Mô tả lỗi
Endpoint `POST /api/register` không kiểm tra độ phức tạp mật khẩu theo `FR-01` (tối thiểu 8 ký tự, chữ hoa, chữ thường, số, ký tự đặc biệt `@$!%*?&`), chấp nhận cả `"123"`, `"abcdefgh"`, mật khẩu 7 ký tự, hoặc thiếu trường `password`.

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Weak User","email":"weak01@eshop.com","password":"123"}`.
2. Gửi tiếp `POST http://localhost:3000/api/login` với tài khoản đó.

### Kết quả mong đợi (Expected)
Bước 1 phải trả `400 Bad Request`.

### Kết quả thực tế (Actual)
Bước 1 trả `200 OK`, bước 2 đăng nhập thành công (`200 OK`).

*Test cases liên quan:* `TC-REG-09, TC-REG-11, TC-REG-12, TC-REG-13, TC-REG-14, TC-REG-19, TC-REG-34, TC-REG-EXT-04`.
