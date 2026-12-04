## 5. Tổng Hợp Kết Quả Thiết Kế & Phụ Lục AI Audit (2.1 – 2.3)

### 5.1. Bảng Tổng Hợp Số Liệu Toàn Cục (API 1, API 2, API 3)

| API / Nhóm tính năng | AI Sinh (Bước 1) | Audit `VALID` | Audit `INVALID` | Audit `INCOMPLETE` | Số Case Đã Sửa (Bước 2) | Tự Mở Rộng (Bước 3) | Tổng Test Cases Sẵn Sàng Thực Thi |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **API 1:** `POST /api/register` (`FR-01`) | 38 | 24 | 5 | 9 | 14 | 7 | **45** |
| **API 2:** `POST/GET /api/cart` (`FR-07`) | 38 | 23 | 6 | 9 | 15 | 7 | **45** |
| **API 3:** `POST/PUT/DELETE /api/categories` (`FR-14`) | 39 | 23 | 6 | 10 | 16 | 7 | **46** |
| **Tổng cộng** | **115** | **70** | **17** | **28** | **45** | **21** | **136** |

### 5.2. Phụ Lục Báo Cáo Kiểm Định AI (AI Audit Report — 14 Phiên Tương Tác)

> **Khai báo sử dụng AI (Bắt buộc):**
> "I use AI tools for the following tasks,"
>
> * Hỗ trợ phân tích đặc tả API (`api_specification.md`) và đặc tả yêu cầu (`README.md`) để đề xuất kịch bản kiểm thử theo từng kỹ thuật riêng biệt (Phân vùng tương đương/Giá trị biên, Chuyển trạng thái, Bảo mật `SEC-01`–`SEC-07`, và Schema Validation).
> * Hỗ trợ định dạng tài liệu Markdown và tổng hợp nhật ký rà soát.
>
> Toàn bộ kết quả do AI sinh ra đều được sinh viên rà soát thủ công (`VALID` / `INVALID` / `INCOMPLETE`), chỉnh sửa sai sót và tự mở rộng thêm các kịch bản chuyên sâu mà AI bỏ sót.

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

#### Nhật ký Prompt & Output chi tiết
*(Chi tiết nguyên văn toàn bộ 14 lượt prompt và đầu ra thô được lưu đồng bộ tại `audit/ai-audit-report.md` và tích hợp đầy đủ trong báo cáo.)*
