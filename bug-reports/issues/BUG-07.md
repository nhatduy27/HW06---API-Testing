[BUG-07][API-2] POST /api/cart lacks input validation on quantity, price, id, and required fields

### Mô tả lỗi
`POST /api/cart` chấp nhận `quantity = 0`, `-1`, `1.5`, `999999`, `"abc"`; `price = 0`, `-100000`, `"100000"` (lưu sai kiểu string); `id = -5` hoặc `99999` (sản phẩm không tồn tại); thiếu field bắt buộc hoặc body rỗng `{}`.

### Các bước tái hiện (Steps to Reproduce)
1. Đăng nhập lấy `userToken`.
2. Gửi `POST http://localhost:3000/api/cart` với `{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":0}`.

### Kết quả mong đợi (Expected)
Trả về `400 Bad Request` (hoặc `404` cho sản phẩm không tồn tại).

### Kết quả thực tế (Actual)
Trả về `200 OK`: `{"message":"Added to cart"}`.

*Test cases liên quan:* `TC-CART-03..10, 14, 20, 28, 32, 34..38, TC-CART-EXT-02, TC-CART-EXT-03`.
