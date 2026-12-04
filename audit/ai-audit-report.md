# Báo Cáo Kiểm Định AI (AI Audit Report) — HW06-AI

> **Khai báo sử dụng AI (Bắt buộc):**
> "I use AI tools for the following tasks,"
>
> * Hỗ trợ phân tích đặc tả API (`api_specification.md`) và đặc tả yêu cầu (`README.md`) để đề xuất kịch bản kiểm thử theo từng kỹ thuật riêng biệt (Phân vùng tương đương/Giá trị biên, Chuyển trạng thái, Bảo mật `SEC-01`–`SEC-07`, và Schema Validation).
> * Hỗ trợ định dạng tài liệu Markdown và tổng hợp nhật ký rà soát.
>
> Toàn bộ kết quả do AI sinh ra đều được sinh viên rà soát thủ công (`VALID` / `INVALID` / `INCOMPLETE`), chỉnh sửa sai sót và tự mở rộng thêm các kịch bản chuyên sâu mà AI bỏ sót.

---

## Bảng Tổng Hợp Các Phiên Tương Tác AI

| Mã phiên | Thời gian | Công cụ AI | Mục đích / API | Kỹ thuật áp dụng |
| :--- | :--- | :--- | :--- | :--- |
| AI-01 | 2026-12-03 20:26 +07:00 | Antigravity AI Assistant (Gemini) | API 1 (`POST /api/register`) | Phân vùng tương đương & Giá trị biên (EP/BVA) |
| AI-02 | 2026-12-03 20:27 +07:00 | Antigravity AI Assistant (Gemini) | API 1 (`POST /api/register`) | Chuyển trạng thái & Luồng nghiệp vụ |
| AI-03 | 2026-12-03 20:27 +07:00 | Antigravity AI Assistant (Gemini) | API 1 (`POST /api/register`) | Bảo mật (`SEC-01`–`SEC-07`) |
| AI-04 | 2026-12-03 20:32 +07:00 | Antigravity AI Assistant (Gemini) | API 1 (`POST /api/register`) | Schema Validation |
| AI-05 | 2026-12-03 22:26 +07:00 | Antigravity AI Assistant (Gemini) | API 2 (`POST/GET /api/cart`) | Phân vùng tương đương & Giá trị biên (EP/BVA) |
| AI-06 | 2026-12-03 22:36 +07:00 | Antigravity AI Assistant (Gemini) | API 2 (`POST/GET /api/cart`) | Chuyển trạng thái & Luồng nghiệp vụ |
| AI-07 | 2026-12-03 22:45 +07:00 | Antigravity AI Assistant (Gemini) | API 2 (`POST/GET /api/cart`) | Bảo mật (`SEC-01`–`SEC-07`) |
| AI-08 | 2026-12-03 22:50 +07:00 | Antigravity AI Assistant (Gemini) | API 2 (`POST/GET /api/cart`) | Schema Validation |
| AI-09 | 2026-12-03 22:55 +07:00 | Antigravity AI Assistant (Gemini) | API 3 (`POST/PUT/DELETE /api/categories`) | Phân vùng tương đương & Giá trị biên (EP/BVA) |
| AI-10 | 2026-12-03 22:55 +07:00 | Antigravity AI Assistant (Gemini) | API 3 (`POST/PUT/DELETE /api/categories`) | Chuyển trạng thái & Vòng đời CRUD |
| AI-11 | 2026-12-03 22:56 +07:00 | Antigravity AI Assistant (Gemini) | API 3 (`POST/PUT/DELETE /api/categories`) | Bảo mật (`SEC-01`–`SEC-07`) & RBAC (`FR-12`) |
| AI-12 | 2026-12-03 23:06 +07:00 | Antigravity AI Assistant (Gemini) | API 3 (`POST/PUT/DELETE /api/categories`) | Schema Validation |
| AI-13 | 2026-12-04 12:00 +07:00 | Antigravity AI Assistant (Gemini) | Toàn bộ 136 Test Cases | Đóng gói Postman Collection, Environment & Data-Driven CSV |
| AI-14 | 2026-12-04 14:48 +07:00 | Antigravity AI Assistant (Gemini) | Báo cáo 2.4–2.5 & Excel | Tổng hợp kết quả Newman ra Excel & Bug Report Markdown |

---

## Nhật Ký Chi Tiết Từng Tương Tác

### Phiên AI-01 — API 1 (`POST /api/register`): Phân vùng tương đương & Giá trị biên (EP/BVA)
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 20:26 +07:00
* **Your prompt:**
  > Dựa trên đặc tả `POST /api/register` trong `api_specification.md` (body JSON gồm `name`, `email`, `password`) và yêu cầu `FR-01` trong `README.md` (email hợp lệ, mật khẩu tối thiểu 8 ký tự gồm chữ hoa, chữ thường, số và ký tự đặc biệt `@$!%*?&`, xác nhận mật khẩu), hãy sinh 15 test cases (`TC-REG-01` đến `TC-REG-15`) áp dụng kỹ thuật Phân vùng tương đương (Equivalence Partitioning) và Phân tích giá trị biên (Boundary Value Analysis) cho từng tham số. Trình bày dạng bảng Markdown gồm: ID, Tên Test Case, Tham số/Phân vùng, Dữ liệu đầu vào, Kết quả mong đợi.
* **The AI output (raw):**
  > Đã sinh bảng 15 test cases `TC-REG-01` đến `TC-REG-15` lưu tại `test-cases/api1-register/01-ai-ep-bva.md` (bao gồm happy path, biên độ dài `name` 1 và 256, email thiếu `@`/TLD/rỗng/khoảng trắng, biên độ dài `password` 7 và 8, thiếu hoa/số/đặc biệt, và `confirmPassword` không khớp).

### Phiên AI-02 — API 1 (`POST /api/register`): Chuyển trạng thái & Luồng nghiệp vụ
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 20:27 +07:00
* **Your prompt:**
  > Tiếp tục cho API `POST /api/register`, hãy sinh 6 test cases (`TC-REG-16` đến `TC-REG-21`) tập trung vào chuyển trạng thái tài khoản và luồng nghiệp vụ liên tiếp (chưa đăng ký -> đã đăng ký -> đăng ký trùng email -> đăng nhập sau khi đăng ký -> đăng ký thất bại không tạo tài khoản). Trình bày dạng bảng Markdown.
* **The AI output (raw):**
  > Đã sinh bảng 6 test cases `TC-REG-16` đến `TC-REG-21` lưu tại `test-cases/api1-register/02-ai-state-transitions.md` (bao gồm đăng ký mới, đăng ký trùng `409 Conflict`, chuỗi register->login, đăng ký fail->login fail, trùng admin email, và kịch bản xóa tài khoản qua `DELETE /api/register/:id`).

### Phiên AI-03 — API 1 (`POST /api/register`): Kiểm thử Bảo mật (`SEC-01`–`SEC-07`)
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 20:27 +07:00
* **Your prompt:**
  > Dựa trên các yêu cầu bảo mật `SEC-01` đến `SEC-07` trong `README.md`, hãy sinh 10 test cases bảo mật (`TC-REG-22` đến `TC-REG-31`) cho endpoint `POST /api/register` bao gồm SQL Injection (`SEC-05`), XSS (`SEC-04`), bảo vệ mật khẩu (`SEC-01`), truy cập công khai (`SEC-02`), payload quá lớn và phương thức HTTP không hợp lệ.
* **The AI output (raw):**
  > Đã sinh bảng 10 test cases `TC-REG-22` đến `TC-REG-31` lưu tại `test-cases/api1-register/03-ai-security.md`.

### Phiên AI-04 — API 1 (`POST /api/register`): Schema Validation
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 20:32 +07:00
* **Your prompt:**
  > Hãy sinh 7 test cases (`TC-REG-32` đến `TC-REG-38`) kiểm tra Schema Validation cho `POST /api/register`: cấu trúc JSON phản hồi thành công (`{"message": "User registered successfully", "id": 1}`), thiếu từng trường bắt buộc, body rỗng, sai kiểu dữ liệu và JSON lỗi cú pháp.
* **The AI output (raw):**
  > Đã sinh bảng 7 test cases `TC-REG-32` đến `TC-REG-38` lưu tại `test-cases/api1-register/04-ai-schema.md`.

### Phiên AI-05 — API 2 (`POST/GET /api/cart`): Phân vùng tương đương & Giá trị biên (EP/BVA)
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 22:26 +07:00
* **Your prompt:**
  > Dựa trên đặc tả `GET /api/cart` và `POST /api/cart` trong `api_specification.md` (body JSON gồm `id`, `name`, `price`, `quantity`; header `Authorization: Bearer <token>`) và yêu cầu `FR-07` trong `README.md`, hãy sinh 14 test cases (`TC-CART-01` đến `TC-CART-14`) theo kỹ thuật Phân vùng tương đương và Giá trị biên cho các tham số `id`, `name`, `price`, `quantity` và trạng thái giỏ hàng.
* **The AI output (raw):**
  > Đã sinh bảng 14 test cases `TC-CART-01` đến `TC-CART-14` lưu tại `test-cases/api2-cart/01-ai-ep-bva.md`.

### Phiên AI-06 — API 2 (`POST/GET /api/cart`): Chuyển trạng thái & Luồng nghiệp vụ
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 22:36 +07:00
* **Your prompt:**
  > Tiếp tục cho API giỏ hàng (`POST /api/cart`, `GET /api/cart`), hãy sinh 8 test cases (`TC-CART-15` đến `TC-CART-22`) về chuyển trạng thái giỏ hàng: giỏ trống -> thêm sản phẩm -> thêm trùng sản phẩm cộng dồn số lượng (`FR-07`) -> checkout xóa giỏ (`FR-08`) -> chưa đăng nhập sang đã đăng nhập.
* **The AI output (raw):**
  > Đã sinh bảng 8 test cases `TC-CART-15` đến `TC-CART-22` lưu tại `test-cases/api2-cart/02-ai-state-transitions.md`.

### Phiên AI-07 — API 2 (`POST/GET /api/cart`): Kiểm thử Bảo mật (`SEC-01`–`SEC-07`)
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 22:45 +07:00
* **Your prompt:**
  > Sinh 9 test cases bảo mật (`TC-CART-23` đến `TC-CART-31`) cho `POST /api/cart` và `GET /api/cart` bám theo `SEC-01` đến `SEC-07`: thiếu JWT, JWT sai chữ ký, thiếu tiền tố `Bearer`, SQL Injection, XSS, cô lập giỏ hàng giữa các user khác nhau.
* **The AI output (raw):**
  > Đã sinh bảng 9 test cases `TC-CART-23` đến `TC-CART-31` lưu tại `test-cases/api2-cart/03-ai-security.md`.

### Phiên AI-08 — API 2 (`POST/GET /api/cart`): Schema Validation
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 22:50 +07:00
* **Your prompt:**
  > Sinh 7 test cases (`TC-CART-32` đến `TC-CART-38`) kiểm tra Schema Validation cho `POST /api/cart` và `GET /api/cart`: cấu trúc phản hồi JSON, thiếu các trường bắt buộc, body rỗng và sai kiểu dữ liệu.
* **The AI output (raw):**
  > Đã sinh bảng 7 test cases `TC-CART-32` đến `TC-CART-38` lưu tại `test-cases/api2-cart/04-ai-schema.md`.

### Phiên AI-09 — API 3 (`POST/PUT/DELETE /api/categories`): Phân vùng tương đương & Giá trị biên (EP/BVA)
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 22:55 +07:00
* **Your prompt:**
  > Dựa trên đặc tả `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` trong `api_specification.md` (body `{"name": "Tên DM"}`) và yêu cầu `FR-14` trong `README.md`, hãy sinh 14 test cases (`TC-CAT-01` đến `TC-CAT-14`) áp dụng Phân vùng tương đương và Giá trị biên cho tham số `name` và path parameter `:id`.
* **The AI output (raw):**
  > Đã sinh bảng 14 test cases `TC-CAT-01` đến `TC-CAT-14` lưu tại `test-cases/api3-categories/01-ai-ep-bva.md`.

### Phiên AI-10 — API 3 (`POST/PUT/DELETE /api/categories`): Chuyển trạng thái & Vòng đời CRUD
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 22:55 +07:00
* **Your prompt:**
  > Tiếp tục cho nhóm API danh mục (`POST/PUT/DELETE /api/categories`), hãy sinh 8 test cases (`TC-CAT-15` đến `TC-CAT-22`) về chuyển trạng thái vòng đời CRUD (Tạo -> Xem -> Sửa -> Xóa -> Xóa lại/Cập nhật sau xóa, cập nhật thất bại giữ nguyên trạng thái, xóa danh mục đang có sản phẩm).
* **The AI output (raw):**
  > Đã sinh bảng 8 test cases `TC-CAT-15` đến `TC-CAT-22` lưu tại `test-cases/api3-categories/02-ai-state-transitions.md`.

### Phiên AI-11 — API 3 (`POST/PUT/DELETE /api/categories`): Kiểm thử Bảo mật (`SEC-01`–`SEC-07`) & RBAC (`FR-12`)
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 22:56 +07:00
* **Your prompt:**
  > Sinh 10 test cases bảo mật (`TC-CAT-23` đến `TC-CAT-32`) cho `POST/PUT/DELETE /api/categories` dựa trên `FR-12` và `SEC-01`–`SEC-07`: thiếu JWT, User thường gọi endpoint Admin, JWT giả mạo, SQL Injection trên `name` và `:id`, và Stored XSS.
* **The AI output (raw):**
  > Đã sinh bảng 10 test cases `TC-CAT-23` đến `TC-CAT-32` lưu tại `test-cases/api3-categories/03-ai-security.md`.

### Phiên AI-12 — API 3 (`POST/PUT/DELETE /api/categories`): Schema Validation
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-03 23:06 +07:00
* **Your prompt:**
  > Sinh 7 test cases (`TC-CAT-33` đến `TC-CAT-39`) kiểm tra Schema Validation cho `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`: cấu trúc JSON phản hồi, thiếu trường `name`, body rỗng, sai kiểu dữ liệu và JSON lỗi cú pháp.
* **The AI output (raw):**
  > Đã sinh bảng 7 test cases `TC-CAT-33` đến `TC-CAT-39` lưu tại `test-cases/api3-categories/04-ai-schema.md`.

### Phiên AI-13 — Đóng gói Postman Collection, Environment & Data-Driven CSV
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-04 12:00 +07:00
* **Your prompt:**
  > Dựa trên 136 test cases đã kiểm duyệt và mở rộng, hãy tạo bộ Postman Environment (`EShop_Local`), 3 file Data-Driven CSV (`api1_register.csv`, `api2_cart.csv`, `api3_categories.csv`) và Postman Collection JSON (`EShop_HW06_23120244`, `EShop_DataDriven_23120244`) có sẵn Pre-request Script gắn header `X-Student-Id: 23120244`.
* **The AI output (raw):**
  > Đã sinh `postman/build_collection.js`, `postman/EShop_HW06_23120244.postman_collection.json`, `postman/EShop_Local.postman_environment.json`, `postman/EShop_DataDriven_Demo.postman_collection.json` và 3 file CSV trong `postman/data/`. Sinh viên đã trực tiếp import, chạy thử trên `localhost:3000`, phát hiện và phối hợp sửa 2 lỗi JS runtime (`TC-CART-38`, `TC-CAT-20-Step1`) để đạt `0` script errors.

### Phiên AI-14 — Tổng hợp kết quả Newman ra Excel & Bug Report (2.4 – 2.5)
* **Name of the AI tool:** Antigravity AI Assistant (Gemini)
* **Date and time:** 2026-12-04 14:48 +07:00
* **Your prompt:**
  > Từ file kết quả chạy thực tế `newman-result.json`, hãy tạo script xuất bảng tính Excel (`HW06_M2_TestCases_Summary.xlsx`) gồm 4 sheet (Tổng hợp + 3 API) và tổng hợp các test case FAIL thành Bug Report kèm mẫu tạo GitHub Issues.
* **The AI output (raw):**
  > Đã tạo `scripts/build_excel_summary.py`, xuất `test-cases/HW06_M2_TestCases_Summary.xlsx` (`59 PASS / 77 FAIL`), viết Section 6 & 7 trong `eshop-sut/reports/sections/` và `bug-reports/github-issues-templates.md`.
