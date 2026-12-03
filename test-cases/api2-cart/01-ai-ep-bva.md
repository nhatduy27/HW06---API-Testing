# API 2 (`POST /api/cart` + `GET /api/cart`) — Bước 2.1a: Sinh Test Case Bằng AI (Phân Vùng Tương Đương & Giá Trị Biên)

> **Lưu ý:** Đây là đầu ra thô do AI sinh ra từ Prompt `AI-05` (chưa qua kiểm duyệt/chỉnh sửa của sinh viên).

| ID | Tên Test Case | Endpoint & Phân vùng | Dữ liệu đầu vào (Body JSON) | Kết quả mong đợi (AI Output) |
| :--- | :--- | :--- | :--- | :--- |
| TC-CART-01 | Thêm sản phẩm hợp lệ vào giỏ hàng | `POST /api/cart` (Happy Path) | `{"product_id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}` | Status `200 OK`, thêm sản phẩm thành công |
| TC-CART-02 | Thêm sản phẩm với `quantity = 1` (biên dưới hợp lệ) | `POST /api/cart` (`quantity = 1`) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}` | Status `200 OK`, ghi nhận số lượng 1 |
| TC-CART-03 | Thêm sản phẩm với `quantity = 0` (ngoài biên dưới) | `POST /api/cart` (`quantity = 0`) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":0}` | Status `400 Bad Request`, từ chối số lượng 0 |
| TC-CART-04 | Thêm sản phẩm với `quantity = -1` (số âm) | `POST /api/cart` (`quantity < 0`) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":-1}` | Status `400 Bad Request`, từ chối số lượng âm |
| TC-CART-05 | Thêm sản phẩm với `quantity` là số thập phân `1.5` | `POST /api/cart` (non-integer) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1.5}` | Status `400 Bad Request`, yêu cầu số nguyên dương |
| TC-CART-06 | Thêm sản phẩm với `quantity` quá lớn (`999999`) | `POST /api/cart` (upper bound) | `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":999999}` | Status `400 Bad Request` hoặc xử lý giới hạn |
| TC-CART-07 | Thêm sản phẩm với `price = 0` | `POST /api/cart` (`price = 0`) | `{"id":2,"name":"Samsung Galaxy S24 Ultra","price":0,"quantity":1}` | Status `400 Bad Request`, giá phải > 0 |
| TC-CART-08 | Thêm sản phẩm với `price` âm (`-100000`) | `POST /api/cart` (`price < 0`) | `{"id":2,"name":"Samsung Galaxy S24 Ultra","price":-100000,"quantity":1}` | Status `400 Bad Request`, từ chối giá âm |
| TC-CART-09 | Thêm sản phẩm với `id = 0` hoặc âm (`-5`) | `POST /api/cart` (`id <= 0`) | `{"id":-5,"name":"Invalid Product","price":100000,"quantity":1}` | Status `400 Bad Request`, `id` không hợp lệ |
| TC-CART-10 | Thêm sản phẩm với `name` rỗng | `POST /api/cart` (`name = ""`) | `{"id":1,"name":"","price":30000000,"quantity":1}` | Status `400 Bad Request`, thiếu tên sản phẩm |
| TC-CART-11 | Xem giỏ hàng khi giỏ đang trống | `GET /api/cart` (Empty Cart) | Không có body | Status `404 Not Found` hoặc giỏ trống |
| TC-CART-12 | Xem giỏ hàng sau khi thêm 1 sản phẩm | `GET /api/cart` (1 Item) | Không có body | Status `200 OK`, trả về danh sách có 1 item |
| TC-CART-13 | Thêm 2 sản phẩm khác nhau và xem giỏ hàng | `POST /api/cart` x2 + `GET /api/cart` | Thêm `id: 1` và `id: 3` (`MacBook Pro M3`) | Status `200 OK`, giỏ hàng có 2 dòng sản phẩm |
| TC-CART-14 | Thêm sản phẩm với `price` là chuỗi `"100000"` | `POST /api/cart` (string price) | `{"id":4,"name":"AirPods Pro 2","price":"100000","quantity":1}` | Status `400 Bad Request`, sai kiểu dữ liệu |
