# API 1 (`POST /api/register`) — Bước 2.1a: Sinh Test Case Bằng AI (Phân Vùng Tương Đương & Giá Trị Biên)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-01` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

| ID | Tên Test Case | Tham số / Phân vùng | Dữ liệu đầu vào (Body JSON) | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-REG-01 | Đăng ký thành công với dữ liệu hợp lệ chuẩn | Happy Path (`name`, `email`, `password` hợp lệ) | `{"name":"Nguyen Van A","email":"nguyenvana01@eshop.com","password":"Password123!"}` | Status `201 Created`, trả về `id` và `message` thành công |
| TC-REG-02 | Đăng ký với tên ngắn 1 ký tự (biên dưới) | `name`: độ dài = 1 | `{"name":"A","email":"minname01@eshop.com","password":"Password123!"}` | Status `200 OK` hoặc `201`, đăng ký thành công |
| TC-REG-03 | Đăng ký với tên rỗng | `name`: empty string | `{"name":"","email":"emptyname01@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, thông báo lỗi thiếu tên |
| TC-REG-04 | Đăng ký với tên rất dài (256 ký tự - vượt biên) | `name`: length > 255 | `{"name":"<256 chars 'a'>","email":"longname01@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, từ chối tên quá dài |
| TC-REG-05 | Đăng ký với email thiếu ký tự `@` | `email`: sai định dạng | `{"name":"User B","email":"userbeshop.com","password":"Password123!"}` | Status `400 Bad Request`, lỗi định dạng email |
| TC-REG-06 | Đăng ký với email thiếu domain / TLD | `email`: sai định dạng | `{"name":"User C","email":"userc@localhost","password":"Password123!"}` | Status `400 Bad Request`, lỗi định dạng email |
| TC-REG-07 | Đăng ký với email rỗng | `email`: empty string | `{"name":"User D","email":"","password":"Password123!"}` | Status `400 Bad Request`, lỗi thiếu email |
| TC-REG-08 | Đăng ký với email chứa khoảng trắng | `email`: whitespace | `{"name":"User E","email":"user e@eshop.com","password":"Password123!"}` | Status `400 Bad Request`, lỗi định dạng email |
| TC-REG-09 | Đăng ký với mật khẩu 7 ký tự (dưới biên 8) | `password`: length = 7 | `{"name":"User F","email":"pw7@eshop.com","password":"Pass12!"}` | Status `400 Bad Request`, lỗi độ dài mật khẩu < 8 |
| TC-REG-10 | Đăng ký với mật khẩu đúng 8 ký tự (tại biên) | `password`: length = 8 hợp lệ | `{"name":"User G","email":"pw8@eshop.com","password":"Passw0r!"}` | Status `200 OK`, đăng ký thành công |
| TC-REG-11 | Đăng ký với mật khẩu yếu toàn chữ thường | `password`: thiếu hoa, số, đặc biệt | `{"name":"User H","email":"weakpw@eshop.com","password":"password"}` | Status `400 Bad Request`, lỗi mật khẩu yếu |
| TC-REG-12 | Đăng ký với mật khẩu thiếu chữ hoa | `password`: không có A-Z | `{"name":"User I","email":"noupper@eshop.com","password":"password123!"}` | Status `400 Bad Request`, từ chối mật khẩu |
| TC-REG-13 | Đăng ký với mật khẩu thiếu chữ số | `password`: không có 0-9 | `{"name":"User J","email":"nodigit@eshop.com","password":"Password!@#"}` | Status `400 Bad Request`, từ chối mật khẩu |
| TC-REG-14 | Đăng ký với mật khẩu thiếu ký tự đặc biệt | `password`: không có ký tự đặc biệt | `{"name":"User K","email":"nospec@eshop.com","password":"Password123"}` | Status `400 Bad Request`, từ chối mật khẩu |
| TC-REG-15 | Đăng ký với confirmPassword không khớp | `confirmPassword`: mismatch | `{"name":"User L","email":"mismatch@eshop.com","password":"Password123!","confirmPassword":"Password456!"}` | Status `400 Bad Request`, thông báo mật khẩu xác nhận không khớp |
