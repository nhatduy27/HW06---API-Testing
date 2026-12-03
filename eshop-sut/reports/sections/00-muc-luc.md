## MỤC LỤC TỔNG QUAN

- [**1. Giới Thiệu & Phạm Vi Kiểm Thử**](#1-gioi-thieu-pham-vi-kiem-thu)
  - [1.1. Thông Tin Sinh Viên & Hệ Thống Kiểm Thử (SUT)](#1-1-thong-tin-sinh-vien-he-thong-kiem-thu-sut)
  - [1.2. Bộ 3 API Kiểm Thử Cá Nhân (M2)](#1-2-bo-3-api-kiem-thu-ca-nhan-m2)
  - [1.3. Quy Trình Kiểm Thử Áp Dụng (Pipeline 5 Bước)](#1-3-quy-trinh-kiem-thu-ap-dung-pipeline-5-buoc)
- [**2. API 1 — Đăng Ký Tài Khoản (`POST /api/register`)**](#2-api-1-dang-ky-tai-khoan-post-api-register)
  - [2.1. Bước 1: Sinh Test Case Bằng AI (38 Test Cases)](#2-1-buoc-1-sinh-test-case-bang-ai-38-test-cases)
  - [2.2. Bước 2: Kiểm Duyệt & Chỉnh Sửa (Human Audit — Sửa 14/38 Cases)](#2-2-buoc-2-kiem-duyet-chinh-sua-human-audit-sua-14-38-cases)
  - [2.3. Bước 3: Mở Rộng Kịch Bản Thủ Công (7 Test Cases Tự Thiết Kế)](#2-3-buoc-3-mo-rong-kich-ban-thu-cong-7-test-cases-tu-thiet-ke)
- [**3. API 2 — Giỏ Hàng (`POST /api/cart` & `GET /api/cart`)**](#3-api-2-gio-hang-post-api-cart-get-api-cart)
  - [3.1. Bước 1: Sinh Test Case Bằng AI (38 Test Cases)](#3-1-buoc-1-sinh-test-case-bang-ai-38-test-cases)
  - [3.2. Bước 2: Kiểm Duyệt & Chỉnh Sửa (Human Audit — Sửa 15/38 Cases)](#3-2-buoc-2-kiem-duyet-chinh-sua-human-audit-sua-15-38-cases)
  - [3.3. Bước 3: Mở Rộng Kịch Bản Thủ Công (7 Test Cases Tự Thiết Kế)](#3-3-buoc-3-mo-rong-kich-ban-thu-cong-7-test-cases-tu-thiet-ke)
- [**4. API 3 — Quản Lý Danh Mục (`POST/PUT/DELETE /api/categories`)**](#4-api-3-quan-ly-danh-muc-post-put-delete-api-categories)
  - [4.1. Bước 1: Sinh Test Case Bằng AI (39 Test Cases)](#4-1-buoc-1-sinh-test-case-bang-ai-39-test-cases)
  - [4.2. Bước 2: Kiểm Duyệt & Chỉnh Sửa (Human Audit — Sửa 16/39 Cases)](#4-2-buoc-2-kiem-duyet-chinh-sua-human-audit-sua-16-39-cases)
  - [4.3. Bước 3: Mở Rộng Kịch Bản Thủ Công (7 Test Cases Tự Thiết Kế)](#4-3-buoc-3-mo-rong-kich-ban-thu-cong-7-test-cases-tu-thiet-ke)
- [**5. Tổng Hợp Kết Quả Thiết Kế & Phụ Lục AI Audit (2.1 – 2.3)**](#5-tong-hop-ket-qua-thiet-ke-phu-luc-ai-audit-2-1-2-3)
  - [5.1. Bảng Tổng Hợp Số Liệu Toàn Cục (API 1, API 2, API 3)](#5-1-bang-tong-hop-so-lieu-toan-cuc-api-1-api-2-api-3)
  - [5.2. Phụ Lục Báo Cáo Kiểm Định AI (AI Audit Report — 12 Phiên Tương Tác)](#5-2-phu-luc-bao-cao-kiem-dinh-ai-ai-audit-report-12-phien-tuong-tac)

<div style="page-break-after: always; break-after: page;"></div>
