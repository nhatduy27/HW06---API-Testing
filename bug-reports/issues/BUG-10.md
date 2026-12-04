[BUG-10][API-2] Shopping cart is not cleared after successful POST /api/checkout (FR-08)

### Mô tả lỗi
Sau khi người dùng thanh toán thành công qua `POST /api/checkout`, giỏ hàng cá nhân vẫn giữ nguyên các sản phẩm cũ thay vì được làm trống theo `FR-08`.

### Các bước tái hiện (Steps to Reproduce)
1. Thêm sản phẩm vào giỏ qua `POST http://localhost:3000/api/cart`.
2. Gửi `POST http://localhost:3000/api/checkout` với `{"total_amount":90000000,"shipping_address":"123 Le Loi, Q1, TP.HCM"}` (`200 OK`).
3. Gọi `GET http://localhost:3000/api/cart`.

### Kết quả mong đợi (Expected)
`GET /api/cart` trả về mảng rỗng `[]`.

### Kết quả thực tế (Actual)
`GET /api/cart` vẫn trả về nguyên các sản phẩm đã thêm trước đó.

*Test case liên quan:* `TC-CART-17`.
