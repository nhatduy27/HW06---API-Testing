[BUG-09][API-2] Adding duplicate product to cart creates separate rows instead of merging quantity (FR-07)

### Mô tả lỗi
Khi thêm cùng một sản phẩm (`id: 1`) hai lần liên tiếp vào giỏ hàng, hệ thống tạo thành 2 dòng tách biệt thay vì cộng dồn số lượng như yêu cầu `FR-07`.

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/cart` với `id: 1, quantity: 1`.
2. Gửi tiếp `POST http://localhost:3000/api/cart` với `id: 1, quantity: 2`.
3. Gọi `GET http://localhost:3000/api/cart`.

### Kết quả mong đợi (Expected)
Chỉ có 1 dòng cho `id: 1` với `quantity: 3`.

### Kết quả thực tế (Actual)
Trả về 2 dòng: `[{"id":1,...,"quantity":1},{"id":1,...,"quantity":2}]`.

*Test cases liên quan:* `TC-CART-16, TC-CART-EXT-05`.
