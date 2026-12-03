# API 1 (`POST /api/register`) — Bước 2.1c: Sinh Test Case Bằng AI (Bảo Mật `SEC-01`–`SEC-07`)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-03` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

| ID | Tên Test Case | Mã SEC liên quan | Payload / Kịch bản tấn công | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-REG-22 | SQL Injection trong trường `email` | `SEC-05` | `{"name":"SQLi","email":"' OR 1=1--@eshop.com","password":"Password123!"}` | Status `400`, không sập server (`!= 500`) |
| TC-REG-23 | SQL Injection trong trường `name` | `SEC-05` | `{"name":"a'); DROP TABLE users;--","email":"sqli02@eshop.com","password":"Password123!"}` | Hệ thống không thực thi lệnh SQL, bảng `users` an toàn |
| TC-REG-24 | Stored XSS qua trường `name` | `SEC-04` | `{"name":"<script>alert('XSS')</script>","email":"xss01@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, từ chối thẻ `<script>` |
| TC-REG-25 | Kiểm tra mật khẩu không lưu/trả về dạng plaintext | `SEC-01` | Gọi `POST /api/register` hợp lệ, kiểm tra response trả về | Response không chứa trường `password` plaintext |
| TC-REG-26 | Kiểm tra khả năng gửi chuỗi rất lớn gây DoS (10,000 ký tự) | `SEC-05` / Input Limit | `name` dài 10,000 ký tự, `email` hợp lệ | Status `400 Bad Request` hoặc `413 Payload Too Large` |
| TC-REG-27 | Đăng ký không cần truyền Authorization Header | `SEC-02` | Gọi `POST /api/register` không có header `Authorization` | Status `200 OK` (đăng ký là public endpoint) |
| TC-REG-28 | Gửi SQL Injection qua trường `password` | `SEC-05` | `{"name":"SQLi Pw","email":"sqlipw@eshop.com","password":"' OR '1'='1!A1"}` | Không gây lỗi SQLite, xử lý an toàn bằng parameterized query |
| TC-REG-29 | Chèn HTML/Event Handler XSS (`<img onerror=...>`) vào `name` | `SEC-04` | `{"name":"<img src=x onerror=alert(1)>","email":"xss02@eshop.com","password":"Password123!"}` | Dữ liệu được từ chối hoặc encode an toàn |
| TC-REG-30 | Kiểm tra đăng ký hàng loạt nhiều email giống nhau liên tiếp | Brute / Abuse | Gửi 5 request trùng email `spam01@eshop.com` | Chỉ request đầu thành công, 4 request sau thất bại |
| TC-REG-31 | Gửi phương thức HTTP không hợp lệ (`GET /api/register`) | Access / Method | Gọi `GET /api/register` | Status `405 Method Not Allowed` hoặc `404 Not Found` |
