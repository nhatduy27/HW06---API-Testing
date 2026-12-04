[BUG-02][API-1] POST /api/register accepts invalid email formats and missing email field

### Mô tả lỗi
Endpoint `POST /api/register` không kiểm tra định dạng email theo `FR-01`, chấp nhận email thiếu `@`, thiếu TLD, email rỗng `""`, email có khoảng trắng, SQLi string và payload thiếu trường `email`.

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/register` với `{"name":"User B","email":"userbeshop.com","password":"Password123!"}`.

### Kết quả mong đợi (Expected)
Trả về `400 Bad Request`.

### Kết quả thực tế (Actual)
Trả về `200 OK` và vẫn tạo tài khoản mới.

*Test cases liên quan:* `TC-REG-05, TC-REG-06, TC-REG-07, TC-REG-08, TC-REG-22, TC-REG-33`.
