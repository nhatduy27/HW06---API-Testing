[BUG-08][Security][Missed by AI] Client-side Price Tampering accepted on POST /api/cart

### Mô tả lỗi
`POST /api/cart` tin tưởng tuyệt đối trường `price` từ client gửi lên thay vì đối chiếu giá gốc trong bảng `products`, cho phép sửa giá sản phẩm `30,000,000 ₫` xuống còn `1 ₫`. Lỗi này bị AI bỏ sót và phát hiện qua test mở rộng `TC-CART-EXT-01`.

### Các bước tái hiện (Steps to Reproduce)
1. Gửi `POST http://localhost:3000/api/cart` với `{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":1}`.
2. Gọi `GET http://localhost:3000/api/cart`.

### Kết quả mong đợi (Expected)
Từ chối giá sai lệch hoặc ghi nhận đúng giá gốc `30000000` từ CSDL (`FR-08`).

### Kết quả thực tế (Actual)
`GET /api/cart` trả về `[{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":1}]`.
