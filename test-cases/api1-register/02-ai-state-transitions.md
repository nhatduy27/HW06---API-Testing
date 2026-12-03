# API 1 (`POST /api/register`) — Bước 2.1b: Sinh Test Case Bằng AI (Chuyển Trạng Thái & Luồng Nghiệp Vụ)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-02` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

| ID | Tên Test Case | Chuyển trạng thái / Luồng | Tiền điều kiện & Dữ liệu đầu vào | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-REG-16 | Đăng ký mới chuyển trạng thái từ Chưa tồn tại → Đã đăng ký | `Unregistered -> Registered` | Email chưa tồn tại `state01@eshop.com`, gọi `POST /api/register` | Status `200 OK`, tạo user mới trong hệ thống |
| TC-REG-17 | Đăng ký trùng email khi tài khoản đã tồn tại | `Registered -> Registered (Blocked)` | Đã tồn tại `existing@example.com`, gọi lại `POST /api/register` với email đó | Status `409 Conflict`, thông báo email đã tồn tại |
| TC-REG-18 | Đăng ký xong thực hiện đăng nhập ngay với tài khoản mới | `Registered -> Authenticated` | Gọi `POST /api/register` cho `flow01@eshop.com`, sau đó gọi `POST /api/login` | Đăng ký `200 OK`; Đăng nhập `200 OK` trả về JWT token |
| TC-REG-19 | Đăng ký thất bại không làm thay đổi trạng thái hệ thống | `Unregistered -> Unregistered` | Gửi password yếu `123` cho `failflow@eshop.com`, sau đó thử `POST /api/login` | Đăng ký `400`; Đăng nhập tiếp theo trả về `401` |
| TC-REG-20 | Đăng ký cùng email với tài khoản Admin mặc định | `Admin Exists -> Duplicate Rejected` | Email `admin@eshop.com` đã tồn tại, gửi `POST /api/register` | Status `400` hoặc `409`, không ghi đè tài khoản Admin |
| TC-REG-21 | Xóa tài khoản vừa đăng ký rồi đăng ký lại cùng email | `Registered -> Deleted -> Registered` | Đăng ký user mới, gọi `DELETE /api/register/:id`, sau đó đăng ký lại | Status `200 OK` cho phép tái sử dụng email sau khi xóa |
