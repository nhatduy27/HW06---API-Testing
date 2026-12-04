[BUG-12][API-3] Category CRUD lacks validation, existence checks (:id 999 / SQLi), and allows deleting in-use categories

### Mô tả lỗi
Nhóm endpoint `POST/PUT/DELETE /api/categories` tồn tại nhiều lỗi xử lý dữ liệu và toàn vẹn:
- `POST/PUT` chấp nhận `name` rỗng `""`, toàn khoảng trắng `"    "`, 256 ký tự, trùng `"Laptop"`, body `{}` vẫn tạo bản ghi rác.
- `PUT/DELETE` với `:id` không tồn tại (`999`, `9999`), `:id` âm/`0`/`abc`, hoặc payload SQLi (`1 OR 1=1`, `1' OR '1'='1`) vẫn trả `200 OK` thay vì `400`/`404`.
- `DELETE /api/categories/1` xóa luôn danh mục `"Điện thoại"` đang được sản phẩm tham chiếu.

### Kết quả thực tế (Actual)
Tất cả các trường hợp trên đều trả về `200 OK`.

*Test cases liên quan:* `TC-CAT-04..06, 08..11, 13, 14, 16..18, 21, 22, 29, 30, 36..38, TC-CAT-EXT-03..05`.
