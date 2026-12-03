# API 2 (`POST /api/cart` + `GET /api/cart`) — Bước 2.1b: Sinh Test Case Bằng AI (Chuyển Trạng Thái & Luồng Nghiệp Vụ)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-06` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

| ID | Tên Test Case | Chuyển trạng thái | Tiền điều kiện & Luồng thực hiện | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CART-15 | Thêm sản phẩm từ trạng thái giỏ trống | `Empty -> Non-Empty` | Giỏ trống, gọi `POST /api/cart` với sản phẩm `id: 1`, `quantity: 1` | Status `200 OK`, giỏ hàng chuyển sang có 1 sản phẩm |
| TC-CART-16 | Thêm trùng cùng sản phẩm lần 2 (cộng dồn số lượng) | `Item(qty=1) -> Item(qty=3)` | Đã có sản phẩm `id: 1` (`qty=1`), gọi `POST /api/cart` với `id: 1`, `quantity: 2` | Status `200 OK`, số lượng cộng dồn thành 3, không tạo dòng mới |
| TC-CART-17 | Giỏ hàng sau khi Checkout thành công phải trở về trống | `Non-Empty -> CheckedOut (Empty)` | Có sản phẩm trong giỏ, gọi `POST /api/checkout`, sau đó `GET /api/cart` | `GET /api/cart` trả về giỏ hàng trống (`[]`) |
| TC-CART-18 | Cập nhật giảm số lượng sản phẩm bằng `PUT /api/cart/:id` | `Item(qty=3) -> Item(qty=1)` | Đã có sản phẩm `id: 1` trong giỏ, gọi `PUT /api/cart/1` với `{"quantity": 1}` | Status `200 OK`, số lượng cập nhật thành 1 |
| TC-CART-19 | Xóa sản phẩm khỏi giỏ bằng `DELETE /api/cart/:id` | `Non-Empty -> Empty` | Đã có sản phẩm `id: 1`, gọi `DELETE /api/cart/1` rồi `GET /api/cart` | Status `200 OK`, giỏ hàng rỗng |
| TC-CART-20 | Thêm sản phẩm thất bại không làm thay đổi trạng thái giỏ hiện tại | `Item(qty=1) -> Item(qty=1)` | Đã có sản phẩm `id: 1`, gửi `POST /api/cart` với `quantity: -2`, sau đó `GET /api/cart` | `POST` trả `400`, giỏ hàng vẫn giữ nguyên trạng thái cũ |
| TC-CART-21 | Chuyển từ chưa đăng nhập sang đã đăng nhập mới thêm được giỏ hàng | `Unauthenticated -> Authenticated` | Gọi `POST /api/cart` không token, sau đó đăng nhập và gọi lại `POST /api/cart` | Lần 1 bị từ chối `401`; Lần 2 thành công `200 OK` |
| TC-CART-22 | Thêm cùng lúc 3 sản phẩm khác nhau tuần tự vào giỏ | `Empty -> Multi-Item` | Gọi `POST /api/cart` 3 lần với `id: 1`, `id: 2`, `id: 4` rồi `GET /api/cart` | `GET /api/cart` trả về đủ 3 sản phẩm theo đúng thứ tự |
