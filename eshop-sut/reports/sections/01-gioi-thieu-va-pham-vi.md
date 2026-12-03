## 1. Giới Thiệu & Phạm Vi Kiểm Thử

### 1.1. Thông Tin Sinh Viên & Hệ Thống Kiểm Thử (SUT)

* **Sinh viên thực hiện:** Nguyễn Nhật Duy — MSSV: `23120244` (Vai trò phân công nhóm: **M2**)
* **Hệ thống được kiểm thử (SUT):** **EShop** (`http://localhost:3000`) — ứng dụng thương mại điện tử gồm Backend API (Node.js + Express + SQLite), Web Frontend, Web Admin và Mobile App.
* **Tài liệu tham chiếu chuẩn:**
  * Đặc tả API: `eshop-sut/api_specification.md`
  * Đặc tả yêu cầu hệ thống (SRS): `eshop-sut/README.md` (`FR-01`–`FR-24` và `SEC-01`–`SEC-07`)
  * Dữ liệu khởi tạo (Seed Data): `eshop-sut/backend/database.js` (User mặc định: `test@eshop.com` / `Test1234!`, Admin: `admin@eshop.com` / `Admin123!`, 3 danh mục mẫu ID 1–3, 5 sản phẩm mẫu ID 1–5).

### 1.2. Bộ 3 API Kiểm Thử Cá Nhân (M2)

| STT | Pool | Tính năng (SRS) | HTTP Endpoints | Yêu cầu bảo mật & nghiệp vụ trọng tâm |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Pool A** | `FR-01`: Đăng ký tài khoản | `POST /api/register` | Định dạng email, email duy nhất, mật khẩu mạnh (≥ 8 ký tự, hoa, thường, số, ký tự đặc biệt `@$!%*?&`), `SEC-01`, `SEC-04`, `SEC-05` |
| **2** | **Pool B** | `FR-07`: Giỏ hàng | `POST /api/cart`, `GET /api/cart` | Xác thực JWT (`SEC-02`), cộng dồn số lượng cùng sản phẩm, kiểm tra `price`/`quantity` hợp lệ, cô lập dữ liệu theo user |
| **3** | **Pool C** | `FR-14`: Quản lý danh mục (CRUD) | `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` | Kiểm soát truy cập Admin (`FR-12`, `SEC-02`, `SEC-03`), `name` bắt buộc, xử lý `:id` không tồn tại & ràng buộc dữ liệu |

### 1.3. Quy Trình Kiểm Thử Áp Dụng (Pipeline 5 Bước)

Mỗi API được thực hiện tuần tự qua 5 bước:
1. **Generate with AI:** Dẫn dắt AI từng bước theo 4 kỹ thuật (Phân vùng tương đương & Giá trị biên, Chuyển trạng thái, Bảo mật `SEC-01`–`SEC-07`, Schema Validation) đạt tối thiểu **35 test cases / API**.
2. **Audit (Human Review):** Rà soát thủ công từng test case với 3 nhãn `VALID`, `INVALID`, `INCOMPLETE` kèm lập luận đối chiếu đặc tả và chỉnh sửa toàn bộ các case chưa đạt.
3. **Extend:** Tự bổ sung **≥ 5 test cases** chuyên sâu mà AI bỏ sót kèm phân tích nguyên nhân.
4. **Execute:** Thực thi trên Postman + Newman với Header bắt buộc `X-Student-Id: 23120244`.
5. **Report Bugs:** Ghi nhận các lỗi thực tế vào báo cáo và GitHub Issues.

<div style="page-break-after: always; break-after: page;"></div>
