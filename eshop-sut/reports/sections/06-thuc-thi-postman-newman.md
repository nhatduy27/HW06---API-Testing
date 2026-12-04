## 6. Thực Thi Tự Động Với Postman & Newman (Bước 2.4)

### 6.1. Cấu Hình Môi Trường & Tính Năng Postman Đã Khai Thác

Toàn bộ 136 test cases sau khi kiểm duyệt (`Audit`) và mở rộng (`Extend`) được tổ chức thành bộ kiểm thử tự động hướng vào Backend EShop chạy tại `http://localhost:3000`.

| STT | Tính năng Postman / Newman | Mục đích & Cách áp dụng trong bài làm |
| :---: | :--- | :--- |
| **1** | **Workspaces** | Tổ chức tập trung toàn bộ tài nguyên kiểm thử trong Workspace `HW06-EShop-23120244`. |
| **2** | **Collections** | Chia cấu trúc thành `EShop_HW06_23120244` (`00_Setup_Auth`, `01_API1_Register`, `02_API2_Cart`, `03_API3_Categories` — 208 requests) và `EShop_DataDriven_23120244` (3 folder Data-driven). |
| **3** | **Environments** | Tách biệt `EShop_Local` (`baseUrl = http://localhost:3000`, `studentId = 23120244`) và `EShop_Mock` (`baseUrl = http://localhost:4500`). |
| **4** | **Variables (Collection / Env / Dynamic)** | Lưu và truyền nối tiếp `userToken`, `adminToken`, `freshCartToken`, `tempUserEmail`, `tempCategoryId`, `snapshotCount`, cùng email sinh động theo timestamp. |
| **5** | **Pre-request Scripts** | Cài ở cấp Collection để tự động gắn Header **`X-Student-Id: 23120244`** vào 100% requests; đồng thời chuẩn bị chuỗi dài 256 / 10,000 ký tự và biến động trước khi gửi. |
| **6** | **Post-response Tests & Chaining** | Viết 268 assertions (`pm.test`) kiểm tra HTTP status, JSON schema, kiểu dữ liệu, không lộ SQLite/stack trace, và lưu biến dây chuyền cho bước hậu kiểm. |
| **7** | **Data-Driven Runs (CSV + Newman `-d`)** | Chuẩn hóa 3 bộ dữ liệu ngoài ([api1_register.csv](../../postman/data/api1_register.csv), [api2_cart.csv](../../postman/data/api2_cart.csv), [api3_categories.csv](../../postman/data/api3_categories.csv) — tổng 71 dòng). Do Postman Free giới hạn nút chọn data file trên GUI Runner nên phần chạy CSV ngoài được thực thi bằng Newman CLI (`-d`). |
| **8** | **Mock Server** | Khởi tạo Local Scriptable Mock Server `EShop_Mock_Server` tại `http://localhost:4500` mô phỏng phản hồi chuẩn cho `/api/register`, `/api/cart`, `/api/categories` (kèm Saved Examples). |
| **9** | **Postman Console** | Kiểm tra Request Headers thực tế trên đường truyền, xác nhận header `X-Student-Id: 23120244` và ghi nhận log phản hồi. |
| **10** | **Newman CLI & `htmlextra` Reporter** | Chạy toàn bộ Collection từ dòng lệnh trên `http://localhost:3000`, xuất báo cáo `newman-report.html` và `newman-result.json` cùng 3 báo cáo Data-driven HTML. |

### 6.2. Script Pre-request Bắt Buộc (`X-Student-Id`)

```javascript
// Collection-level Pre-request Script (EShop_HW06_23120244)
const studentId = pm.environment.get("studentId") || "23120244";
pm.request.headers.upsert({
    key: "X-Student-Id",
    value: studentId
});
```

### 6.3. Kết Quả Thực Thi Thực Tế Trên `http://localhost:3000` (Newman Run)

* **Lệnh thực thi:**
  ```powershell
  newman run postman/EShop_HW06_23120244.postman_collection.json -e postman/EShop_Local.postman_environment.json -r "cli,json,htmlextra" --reporter-json-export eshop-sut/reports/newman/newman-result.json --reporter-htmlextra-export eshop-sut/reports/newman/newman-report.html
  ```
* **Thông số tổng quát từ `newman-result.json`:**
  * **Target Hostname:** `localhost` (`http://localhost:3000`)
  * **Header xác thực:** `X-Student-Id: 23120244` (có mặt trên 100% requests)
  * **Tổng Requests thực thi:** `208` (gồm 2 setup auth, các test đơn lẻ, chuỗi đa bước và helper cô lập giỏ hàng)
  * **Script Errors:** **`0`** (`466/466` scripts hoàn thành không lỗi runtime)
  * **Assertions (`pm.test`):** `268` tổng (`187` PASS / `81` FAIL)

| API / Nhóm kiểm thử | Tổng Test Cases | PASS | FAIL | Tỷ lệ PASS | Ghi chú |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **API 1:** `POST /api/register` (`FR-01`) | 45 | **18** | **27** | 40.0% | Lộ thiếu validation, cho phép trùng email, Mass Assignment `role=admin`, lộ stack trace HTML |
| **API 2:** `POST/GET /api/cart` (`FR-07`) | 45 | **22** | **23** | 48.9% | Lộ thiếu validation, Price Tampering (`price: 1`), không gộp dòng trùng, checkout không xóa giỏ |
| **API 3:** `POST/PUT/DELETE /api/categories` (`FR-14`) | 46 | **19** | **27** | 41.3% | Lộ Broken Access Control (User thường gọi được cả `POST/PUT/DELETE`), thiếu check `:id`, SQLi/validation |
| **Tổng cộng** | **136** | **59** | **77** | **43.4%** | **77 test case FAIL truy về 12 lỗi gốc (genuine bugs) của SUT** |

### 6.4. Kết Quả Chạy Data-Driven CSV & Bằng Chứng Thực Thi

* **Data-Driven CSV (Newman `-d`):**
  * `DD_API1_Register` (`api1_register.csv` — 34 iterations): xuất tại `eshop-sut/reports/newman/dd-api1-report.html`.
  * `DD_API2_Cart` (`api2_cart.csv` — 22 iterations): xuất tại `eshop-sut/reports/newman/dd-api2-report.html`.
  * `DD_API3_Categories` (`api3_categories.csv` — 15 iterations): xuất tại `eshop-sut/reports/newman/dd-api3-report.html`.

> **[Minh chứng hình ảnh cần đính kèm vào thư mục `eshop-sut/reports/images/`]:**
> 1. `01-postman-console-student-id.png` — Postman Console hiển thị header `X-Student-Id: 23120244`
> 2. `02-postman-runner-summary.png` — Kết quả Postman Collection Runner trên `localhost:3000`
> 3. `03-newman-datadriven-csv.png` — Kết quả chạy Newman Data-Driven CSV (`34` / `22` / `15` iterations)
> 4. `04-postman-mock-server.png` — Mock Server `EShop_Mock_Server` chạy tại `http://localhost:4500`
> 5. `05-newman-html-report.png` — Báo cáo `newman-report.html` hiển thị hostname `localhost`

<div style="page-break-after: always; break-after: page;"></div>
