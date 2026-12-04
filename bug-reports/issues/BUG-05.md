[BUG-05][Security][Missed by AI] Mass Assignment allows privilege escalation to Admin via POST /api/register

### Mô tả lỗi
Khi đăng ký tài khoản mới qua `POST /api/register` kèm `"role": "admin"`, hệ thống lưu và cấp quyền Admin cho user mới, cho phép gọi toàn bộ API quản trị (`GET /api/admin/users`, `POST /api/categories`). Lỗi này bị AI bỏ sót và chỉ được phát hiện ở bước Extend thủ công (`TC-REG-EXT-01`, `TC-CAT-EXT-07`).

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/register` với `{"name":"Hack Admin","email":"hackadmin@eshop.com","password":"Password123!","role":"admin"}`.
2. Đăng nhập qua `POST /api/login` để lấy JWT Token.
3. Gọi `GET /api/admin/users` kèm `Authorization: Bearer <token>`.

### Kết quả mong đợi (Expected)
`role` phải bị ép về `'user'` (`SEC-06`) và `GET /api/admin/users` phải trả `403 Forbidden` (`SEC-03`).

### Kết quả thực tế (Actual)
`GET /api/admin/users` trả về `200 OK` kèm toàn bộ danh sách người dùng hệ thống.
