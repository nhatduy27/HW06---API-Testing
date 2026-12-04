[BUG-11][Security][Missed by AI on PUT/DELETE] Broken Access Control allows normal users to Create/Update/Delete categories (FR-12, SEC-03)

### Mô tả lỗi
Tài khoản người dùng thường (`test@eshop.com`, `role = 'user'`) có thể gọi thành công cả 3 API quản trị danh mục `POST /api/categories`, `PUT /api/categories/:id`, và `DELETE /api/categories/:id`, vi phạm nghiêm trọng `FR-12` và `SEC-03`.

### Các bước tái hiện (Steps to Reproduce)
1. Đăng nhập `test@eshop.com` lấy `userToken`.
2. Gửi lần lượt `POST /api/categories`, `PUT /api/categories/1`, `DELETE /api/categories/2` kèm `Authorization: Bearer <userToken>`.

### Kết quả mong đợi (Expected)
Cả 3 endpoint phải trả về `403 Forbidden`.

### Kết quả thực tế (Actual)
Cả 3 endpoint đều trả về `200 OK` (`Category created`, `Category updated`, `Category deleted`).

*Test cases liên quan:* `TC-CAT-26, TC-CAT-EXT-01, TC-CAT-EXT-02`.
