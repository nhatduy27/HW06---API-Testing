# API 2 (`POST /api/cart` + `GET /api/cart`) — Bước 2.2: Kiểm Duyệt & Chỉnh Sửa (Human Audit)

## 1. Thống Kê Kết Quả Kiểm Duyệt

* **Tổng số test case AI sinh ra:** 38 (`TC-CART-01` – `TC-CART-38`)
* **VALID (Đạt chuẩn, giữ nguyên):** 23 (60.5%)
* **INVALID (Sai tên trường spec, bịa endpoint, sai kỳ vọng trạng thái):** 6 (15.8%)
* **INCOMPLETE (Thiếu header Authorization, thiếu bước `GET /api/cart` đối chiếu, thiếu assertion schema):** 9 (23.7%)
* **Tổng số test case đã được chỉnh sửa/chuẩn hóa:** **15 test cases**

---

## 2. Bảng Đánh Giá Chi Tiết Từng Test Case

| ID | Nhãn Audit | Lập luận đối chiếu đặc tả (`api_specification.md` & `README.md`) | Hành động xử lý |
| :--- | :--- | :--- | :--- |
| **TC-CART-01** | `INVALID` | **Sai tên trường JSON & thiếu Header xác thực:** `api_specification.md` mục 4.2 dùng key **`"id"`**, không phải `"product_id"`; ngoài ra AI không ghi rõ điều kiện tiên quyết `Authorization: Bearer <token>`. | Sửa `"product_id": 1` → `"id": 1`, bổ sung tiền điều kiện đăng nhập lấy JWT token của `test@eshop.com`. |
| **TC-CART-02** | `INCOMPLETE` | Có `id` đúng đặc tả nhưng thiếu bước gọi `GET /api/cart` sau đó để xác nhận `quantity` thực sự được lưu đúng bằng `1` và đúng `Authorization` header. | Bổ sung bước gọi `POST /api/login` lấy token + hậu kiểm `GET /api/cart` kiểm tra `quantity === 1`. |
| **TC-CART-03** | `VALID` | Hợp lệ: kiểm tra biên dưới `quantity = 0` (`FR-06`, `FR-07` yêu cầu số nguyên dương tối thiểu 1). | Giữ nguyên (bổ sung header JWT khi thực thi). |
| **TC-CART-04** | `VALID` | Hợp lệ: `quantity = -1` phải bị từ chối `400`. | Giữ nguyên. |
| **TC-CART-05** | `VALID` | Hợp lệ: kiểm tra số thập phân `quantity = 1.5`. | Giữ nguyên. |
| **TC-CART-06** | `INCOMPLETE` | Kỳ vọng "hoặc xử lý giới hạn" quá mơ hồ, không khẳng định rõ tiêu chí Pass/Fail, và `999999` chưa đủ kiểm tra tràn số hoặc ngưỡng hợp lý. | Chuẩn hóa điều kiện kỳ vọng rõ ràng: kiểm tra status `400` nếu vượt giới hạn hợp lệ, hoặc nếu cho phép thì `GET /api/cart` phải tính đúng `price * quantity` không bị `NaN`/`Infinity`. |
| **TC-CART-07** | `VALID` | Hợp lệ: kiểm tra `price = 0` bị từ chối. | Giữ nguyên. |
| **TC-CART-08** | `VALID` | Hợp lệ: kiểm tra `price < 0` bị từ chối. | Giữ nguyên. |
| **TC-CART-09** | `VALID` | Hợp lệ: kiểm tra `id <= 0` bị từ chối. | Giữ nguyên. |
| **TC-CART-10** | `VALID` | Hợp lệ: `name` rỗng phải bị từ chối `400`. | Giữ nguyên. |
| **TC-CART-11** | `INVALID` | **Sai kỳ vọng HTTP Status:** Khi giỏ hàng trống, `GET /api/cart` của tài khoản hợp lệ phải trả về **`200 OK`** với danh sách rỗng (`[]` hoặc `{items: []}`), **không phải `404 Not Found`** (theo chuẩn REST và `FR-07` Empty State). | Sửa kỳ vọng thành `200 OK` và xác nhận mảng sản phẩm rỗng (`length === 0`). |
| **TC-CART-12** | `INCOMPLETE` | Không nêu tiền điều kiện reset/làm sạch giỏ hàng trước khi chạy, nên nếu các test trước đã thêm item thì số lượng item sẽ không phải là 1. | Bổ sung tiền điều kiện tạo/đăng nhập user mới sạch giỏ hàng trước khi thêm 1 sản phẩm và gọi `GET /api/cart`. |
| **TC-CART-13** | `VALID` | Hợp lệ: thêm 2 sản phẩm khác nhau (`id: 1`, `id: 3`) và kiểm tra số dòng. | Giữ nguyên. |
| **TC-CART-14** | `INCOMPLETE` | Thiếu trường hợp kiểm tra `price` là chuỗi không phải số (`"free"`) và kiểm tra `GET /api/cart` không bị lỗi ép kiểu chuỗi `"100000" + "100000"`. | Bổ sung assertion: hoặc reject `400`, hoặc nếu ép kiểu số thì trong `GET /api/cart` kiểu trả về phải là `number` chứ không phải `string`. |
| **TC-CART-15** | `VALID` | Hợp lệ: chuyển trạng thái `Empty -> Non-Empty`. | Giữ nguyên. |
| **TC-CART-16** | `INCOMPLETE` | AI chỉ kiểm tra `POST /api/cart` lần 2 trả `200 OK`, **quên gọi `GET /api/cart`** để kiểm chứng quy tắc cốt lõi của `FR-07`: *"Thêm cùng một sản phẩm vào giỏ sẽ tăng số lượng, không tạo dòng mới"*. | Bổ sung bước gọi `GET /api/cart` và assert: số dòng có `id === 1` đúng bằng `1` (không thành 2 dòng) và `quantity === 3`. |
| **TC-CART-17** | `INCOMPLETE` | `POST /api/checkout` theo `api_specification.md` mục 4.3 yêu cầu body `{"total_amount": ..., "shipping_address": "..."}`, nhưng AI không truyền body khi mô tả bước checkout. | Bổ sung đầy đủ body cho `POST /api/checkout` trước khi kiểm tra `GET /api/cart` rỗng. |
| **TC-CART-18** | `INVALID` | **AI bịa endpoint:** `PUT /api/cart/:id` **không tồn tại** trong `api_specification.md` mục 4 (chỉ có `GET /api/cart` và `POST /api/cart`). | Đánh dấu `INVALID` và thay thế bằng kịch bản hợp lệ: gọi `POST /api/cart` kiểm tra có hỗ trợ cập nhật hoặc ghi nhận giới hạn API spec không có endpoint `PUT /api/cart/:id`. |
| **TC-CART-19** | `INVALID` | **AI bịa endpoint:** `DELETE /api/cart/:id` **không tồn tại** trong `api_specification.md` mục 4. | Đánh dấu `INVALID` và thay thế bằng kịch bản dọn giỏ hàng đúng đặc tả qua `POST /api/checkout` rồi gọi `GET /api/cart`. |
| **TC-CART-20** | `VALID` | Hợp lệ: thêm thất bại (`quantity: -2`) không làm sai lệch trạng thái giỏ hiện có. | Giữ nguyên. |
| **TC-CART-21** | `VALID` | Hợp lệ: chuyển từ chưa xác thực sang có JWT token. | Giữ nguyên. |
| **TC-CART-22** | `VALID` | Hợp lệ: thêm tuần tự 3 sản phẩm khác nhau. | Giữ nguyên. |
| **TC-CART-23** | `VALID` | Hợp lệ: `GET /api/cart` thiếu JWT (`SEC-02`). | Giữ nguyên. |
| **TC-CART-24** | `VALID` | Hợp lệ: `POST /api/cart` thiếu JWT (`SEC-02`). | Giữ nguyên. |
| **TC-CART-25** | `VALID` | Hợp lệ: JWT token giả mạo/sai chữ ký (`SEC-02`). | Giữ nguyên. |
| **TC-CART-26** | `VALID` | Hợp lệ: thiếu tiền tố `Bearer ` trong `Authorization`. | Giữ nguyên. |
| **TC-CART-27** | `INCOMPLETE` | Chưa kiểm tra phản hồi `GET /api/cart` sau khi gửi XSS/SQLi xem chuỗi `' OR 1=1--` có gây lỗi khi truy vấn giỏ hàng hay không. | Bổ sung bước gọi `GET /api/cart` sau `POST` và assert response status `200`/`400`, không lộ SQLite error. |
| **TC-CART-28** | `VALID` | Hợp lệ: SQLi qua trường `id` kiểu chuỗi `"1 OR 1=1"`. | Giữ nguyên. |
| **TC-CART-29** | `INVALID` | Tương tự `TC-REG-24`: `POST /api/cart` trả JSON; kỳ vọng `400` hoặc "escape HTML" chưa chỉ rõ cách kiểm tra `Content-Type: application/json` và không render raw `<script>` trên response. | Sửa assertion: kiểm tra `Content-Type` là `application/json`, không phản hồi HTML thực thi, và nếu lưu thì `GET /api/cart` trả JSON an toàn. |
| **TC-CART-30** | `INCOMPLETE` | Cần 2 tài khoản cụ thể và phân biệt rõ user token: User A (`test@eshop.com`) và User B (tạo mới qua `POST /api/register` hoặc `admin@eshop.com`), nếu dùng nhầm cùng token sẽ sai kết quả. | Chỉ định rõ tài khoản A (`test@eshop.com`) và tài khoản B (tạo mới `userb@eshop.com`), assert giỏ của B không chứa item của A. |
| **TC-CART-31** | `VALID` | Hợp lệ: Admin có JWT hợp lệ vẫn truy cập được giỏ hàng cá nhân. | Giữ nguyên. |
| **TC-CART-32** | `INCOMPLETE` | AI ghi chung chung "trả về mảng items chứa `id`, `name`, `price`, `quantity`", thiếu kiểm tra kiểu dữ liệu từng trường (`id`: integer, `name`: string, `price`: number, `quantity`: integer) và cấu trúc bọc ngoài (Array hay Object `{cart/items}`). | Bổ sung schema check chi tiết theo kiểu dữ liệu và hỗ trợ cấu trúc JSON chuẩn của SUT kèm check `Content-Type: application/json`. |
| **TC-CART-33** | `INVALID` | Chỉ ghi "phản hồi JSON hợp lệ" là quá mơ hồ, không kiểm tra nội dung response của `POST /api/cart` (ví dụ `message` hoặc danh sách giỏ hàng cập nhật). | Bổ sung assertion cụ thể kiểm tra các key trả về trong body `POST /api/cart` và không lộ thông tin nhạy cảm (`password`, `token`). |
| **TC-CART-34** | `VALID` | Hợp lệ: thiếu trường `id`. | Giữ nguyên. |
| **TC-CART-35** | `VALID` | Hợp lệ: thiếu trường `quantity`. | Giữ nguyên. |
| **TC-CART-36** | `VALID` | Hợp lệ: thiếu trường `price`. | Giữ nguyên. |
| **TC-CART-37** | `VALID` | Hợp lệ: body JSON rỗng `{}`. | Giữ nguyên. |
| **TC-CART-38** | `VALID` | Hợp lệ: sai kiểu dữ liệu `quantity: "abc"`. | Giữ nguyên. |

---

## 3. Tổng Hợp Các Test Case Đã Sửa Sau Audit (15 Case Đã Chỉnh Sửa)

| ID | Nội dung chỉnh sửa trọng tâm (Sau Audit) |
| :--- | :--- |
| **TC-CART-01** | Sửa `"product_id"` → `"id"` theo đúng `api_specification.md`; thêm `Authorization: Bearer <token>`. |
| **TC-CART-02** | Thêm bước login lấy JWT và gọi `GET /api/cart` hậu kiểm `quantity === 1`. |
| **TC-CART-06** | Làm rõ tiêu chí Pass/Fail (chặn giới hạn hợp lý hoặc tính toán không bị `NaN`/`Infinity`). |
| **TC-CART-11** | Sửa kỳ vọng giỏ trống từ `404` → `200 OK` với danh sách rỗng. |
| **TC-CART-12** | Thêm bước chuẩn bị tài khoản mới có giỏ hàng sạch trước khi thêm 1 item. |
| **TC-CART-14** | Kiểm tra ép kiểu chuỗi vs số khi gọi lại `GET /api/cart` (`typeof price === 'number'`). |
| **TC-CART-16** | Bổ sung bước `GET /api/cart` bắt buộc để xác minh cộng dồn số lượng (`FR-07`, không tạo dòng trùng). |
| **TC-CART-17** | Bổ sung body JSON đầy đủ (`total_amount`, `shipping_address`) cho bước `POST /api/checkout`. |
| **TC-CART-18** | Loại bỏ endpoint ảo `PUT /api/cart/:id`; ghi nhận phạm vi spec chỉ có `POST/GET`. |
| **TC-CART-19** | Loại bỏ endpoint ảo `DELETE /api/cart/:id`; thay bằng luồng `POST /api/checkout` → `GET /api/cart`. |
| **TC-CART-27** | Bổ sung bước `GET /api/cart` hậu kiểm SQLi và assert không lộ `SQLITE_ERROR`. |
| **TC-CART-29** | Chuẩn hóa assertion `SEC-04` (`Content-Type: application/json`, không render HTML thực thi). |
| **TC-CART-30** | Chỉ định rõ 2 tài khoản tách biệt (User A `test@eshop.com` và User B tạo mới). |
| **TC-CART-32** | Bổ sung kiểm tra kiểu dữ liệu từng trường (`id`, `name`, `price`, `quantity`) và cấu trúc mảng/object của `GET /api/cart`. |
| **TC-CART-33** | Bổ sung assertion schema cụ thể cho response `POST /api/cart` và cấm lộ trường nhạy cảm. |
