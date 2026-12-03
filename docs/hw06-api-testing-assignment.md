# HW06 – Kiểm Thử API Ứng Dụng AI (HW06-AI)

## 1. Thông Tin Chung (General Information)

Bài tập HW06-AI là bài tập cá nhân tập trung vào việc ứng dụng trí tuệ nhân tạo (AI) hỗ trợ kiểm thử API cho ứng dụng thương mại điện tử EShop. Sinh viên được yêu cầu phối hợp với các công cụ AI để xây dựng, kiểm duyệt, mở rộng, thực thi và tự động hóa quy trình kiểm thử API một cách hệ thống.

| Chỉ số / Tiêu chí | Thông tin chi tiết |
| :--- | :--- |
| **Mã bài tập (Exercise ID)** | HW06-AI |
| **Thời lượng ước tính (Duration)** | 10 giờ |
| **Hạn nộp (Deadline)** | Tham khảo đường liên kết nộp bài chính thức trên hệ thống Moodle |
| **Hình thức thực hiện (Form)** | Bài tập cá nhân (Individual Assignment) |
| **Kênh nộp bài (Submission)** | Hệ thống Moodle (Báo cáo & Hồ sơ mã nguồn) |
| **Giảng viên & Trợ giảng (Lecturers & TAs)** | TS. Đỗ Lâm Quang Vũ / TS. Đỗ Trần Duy Hoàng / ThS. Trịnh Thị Bích Hạnh / ThS. Trương Phước Lộc / ThS. Hồ Tuấn Thanh |
| **Thông tin liên hệ (Contact)** | `lqvu@fit.hcmus.edu.vn` / `tdhoang@fit.hcmus.edu.vn` / `ttbhanh@fit.hcmus.edu.vn` / `tploc@fit.hcmus.edu.vn` / `hthanh@fit.hcmus.edu.vn` |
| **Chính sách sử dụng AI (AI Policy)** | Mở — Bắt buộc phải đính kèm Khai báo và Báo cáo kiểm định AI (AI Audit Report) |
| **Cấp độ Bloom-AI yêu cầu** | Từ **G9.1** đến **G9.6** (tùy thuộc theo bảng ánh xạ CLO Mapping) |

## 2. Các Nguyên Tắc Chỉ Đạo (Guiding Principles)

Các nguyên tắc chỉ đạo dưới đây đóng vai trò định hướng xuyên suốt quá trình thực hiện bài tập. Bài nộp của sinh viên sẽ được đánh giá trực tiếp dựa trên việc tuân thủ các nguyên tắc này.

* **Chiến lược ưu tiên AI (AI-First strategy)**: Sinh viên bắt buộc phải ứng dụng AI vào các kỹ thuật kiểm thử API đã học trên lớp. Tuy nhiên, điều này không đồng nghĩa với việc đưa ra một câu lệnh chung chung (generic prompt) như "hãy sinh tất cả test case từ spec và chạy chúng". Thay vào đó, sinh viên phải dẫn dắt AI qua từng bước của kỹ thuật kiểm thử, sử dụng AI như một trợ lý có kỷ luật thay vì một hộp đen (black box).
* **Kiểm duyệt của con người (Human review)**: Mọi kết quả do AI tạo ra đều phải được sinh viên rà soát cẩn thận. Sinh viên chịu trách nhiệm hoàn toàn về tính chính xác của các kết quả này và phải thực hiện các chỉnh sửa, tinh chỉnh cần thiết. Việc nộp trực tiếp các đầu ra thô từ AI mà không qua kiểm duyệt là hoàn toàn không được chấp nhận.
* **Báo cáo kiểm định AI (AI Audit Report)**: Toàn bộ quá trình ứng dụng AI phải được ghi chép lại đầy đủ thành một nhật ký (log) hoàn chỉnh. Sinh viên được khuyến khích xây dựng các Agent Skills có khả năng tự động hóa các hoạt động này cho các bài tập tương tự. Trong trường hợp không sử dụng AI, sinh viên vẫn phải khai báo rõ ràng.
* **Tài liệu hóa (Documentation)**: Toàn bộ quy trình làm việc phải được tài liệu hóa dưới dạng văn bản thuần dựa trên Markdown.
* **Chất lượng hơn số lượng (Quality over completion)**: Bài làm sẽ được chấm điểm không chỉ dựa trên mức độ hoàn thành mà còn dựa trên số lượng và chất lượng của các sản phẩm bàn giao: các kịch bản kiểm thử (test cases), báo cáo kiểm định AI, Postman collection, báo cáo Newman, báo cáo lỗi (bug reports), thiết kế công cụ tạo test case, và các liên kết tham chiếu.

## 3. Chuẩn Đầu Ra (Learning Outcomes)

Sau khi hoàn thành bài tập này, sinh viên có khả năng:

* Sử dụng AI để sinh các kịch bản kiểm thử API (API test cases) từ tài liệu tả kỹ thuật API của hệ thống được kiểm thử (SUT), sau đó tiến hành kiểm duyệt và mở rộng chúng.
* Thiết kế các kịch bản kiểm thử API bao phủ các phân vùng tương đương (domain partitions), chuyển trạng thái (state transitions), bảo mật (security SEC-01–SEC-07), và kiểm tra định dạng dữ liệu phản hồi (schema validation).
* Phát hiện các lỗi (bugs) mà AI bỏ sót, đặc biệt là các lỗi liên quan đến khía cạnh bảo mật và chuyển trạng thái hệ thống.
* Thiết kế công cụ sinh test case API tự động dựa trên AI (AI-driven test generator) cho SUT.
* Thể hiện các năng lực Bloom-AI ở các cấp độ **G9.2 (Apply)**, **G9.3 (Analyse)**, **G9.4 (Collaborate)**, và **G9.5 (Create)**.

## 4. Hệ Thống Kiểm Thử (System Under Test - SUT: EShop)

Hệ thống được kiểm thử trong bài tập này là **EShop** — một ứng dụng thương mại điện tử thử nghiệm của Việt Nam được thiết kế cho mục đích thực hành kiểm thử.

Mã nguồn và tài liệu của ứng dụng được lưu trữ tại repository chính thức: `https://github.com/ttbhanh/eshop-sut`

Các tính năng của ứng dụng EShop được phân chia thành các nhóm (Pool) sau:

### Pool A — Xác Thực, Danh Mục và Sản Phẩm (Authentication, Categories, and Products)
* **FR-01**: Đăng ký tài khoản (Account registration)
* **FR-02**: Đăng nhập và khóa tài khoản (Login and account lockout)
* **FR-03**: Quên mật khẩu và đặt lại mật khẩu quy trình 2 bước (Forgot password and password reset - two steps)
* **FR-04**: Quản lý thông tin cá nhân (Personal profile management)
* **FR-05**: Danh sách sản phẩm và tìm kiếm (Product listing and search)
* **FR-06**: Xem chi tiết sản phẩm (Product detail view)

### Pool B — Giỏ Hàng và Thanh Toán (Shopping Cart and Checkout)
* **FR-07**: Giỏ hàng (Shopping cart)
* **FR-08**: Thanh toán (Checkout)
* **FR-09**: Mã giảm giá (Discount coupons)
* **FR-10**: Máy trạng thái đơn hàng (Order state machine)
* **FR-11**: Xem lịch sử đơn hàng của người dùng (Order history view - user)

### Pool C — Quản Trị Hệ Thống (Web Admin)
* **FR-12**: Kiểm soát truy cập (Access control)
* **FR-13**: Bảng điều khiển (Dashboard)
* **FR-14**: Quản lý danh mục sản phẩm CRUD (Category management)
* **FR-15**: Quản lý sản phẩm CRUD (Product management)
* **FR-16**: Nhập dữ liệu sản phẩm từ file CSV (Product import from CSV)
* **FR-17**: Quản lý mã giảm giá CRUD (Coupon management)
* **FR-18**: Quản lý đơn hàng dành cho Admin (Order management - admin)
* **FR-19**: Quản lý người dùng dành cho Admin (User management - admin)

### Pool D — Ứng Dụng Di Động (Mobile App)
* Lưu ý: Pool D không sử dụng trong bài tập HW06 do bài tập này chỉ tập trung vào kiểm thử Backend API.

Tài liệu mô tả kỹ thuật API đi kèm ứng dụng nằm trong tập tin `api_specification.md` thuộc repository SUT. Tài liệu này định nghĩa đầy đủ các endpoints cũng như các yêu cầu bảo mật bắt buộc từ **SEC-01** đến **SEC-07**.

## 5. Quy Định Chọn API Kiểm Thử (API Selection)

Sinh viên thực hiện lựa chọn API kiểm thử theo các quy định sau:

* Chọn đúng **ba (3) API**, trong đó mỗi API triển khai một tính năng thuộc một Pool riêng biệt: **một API từ Pool A**, **một API từ Pool B**, và **một API từ Pool C**.
* Tham khảo tài liệu tả kỹ thuật `api_specification.md` để xác định chính xác các HTTP endpoints tương ứng với tính năng đã chọn:
  * **Pool A**: Ví dụ API Đăng nhập (FR-02) hoặc API Tìm kiếm/Danh sách sản phẩm (FR-05).
  * **Pool B**: Ví dụ API Giỏ hàng (FR-07) hoặc API Thanh toán/Tạo đơn hàng (FR-08, FR-10).
  * **Pool C**: Ví dụ API Thao tác quản trị sản phẩm hoặc đơn hàng có thay đổi trạng thái (FR-15, FR-18).
* **Ràng buộc không trùng lặp**: Tương tự các bài tập trước, bộ 3 API được chọn không được trùng lặp hoàn toàn giữa các thành viên trong cùng một nhóm (không có hai sinh viên nào trong nhóm chọn cùng một bộ 3 API giống hệt nhau).

### Phân Công Nhóm & API Cá Nhân Đã Chọn (M2)

> **Vai trò thực hiện:** **M2** (làm toàn bộ quy trình cá nhân cho 3 API dưới đây).

#### Bộ 3 API của M2 (theo `api_specification.md`)
* **API 1 — Pool A (FR-01: Đăng ký tài khoản)**: `POST /api/register`
* **API 2 — Pool B (FR-07: Giỏ hàng)**: `POST /api/cart` + `GET /api/cart`
* **API 3 — Pool C (FR-14: Quản lý danh mục sản phẩm CRUD)**: `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` *(theo bảng phân công: `POST/PUT/DELETE /api/categories`)*

#### Bảng tham chiếu phân công nhóm (5 thành viên — tránh trùng lặp bộ 3 API)

| Thành viên | Pool A (Auth/Products) | Pool B (Cart/Order) | Pool C (Admin) |
| :--- | :--- | :--- | :--- |
| Sỹ (M1) | FR-02: `POST /api/login` (login + lockout) | FR-10: `PUT /api/admin/orders/:id/status` (order state machine) | FR-15: `POST/PUT/DELETE /api/products` (admin product CRUD) |
| **M2 (Bạn)** | **FR-01: `POST /api/register`** | **FR-07: `POST /api/cart` + `GET /api/cart`** | **FR-14: `POST/PUT/DELETE /api/categories`** |
| M3 | FR-05: `GET /api/products?search=` | FR-08: `POST /api/checkout` | FR-17: `POST/DELETE /api/admin/coupons` |
| M4 | FR-03: `POST /api/forgot-password` + `POST /api/reset-password` | FR-09: `POST /api/apply-coupon` | FR-19: `GET/DELETE /api/admin/users` |
| M5 | FR-04: `GET/PUT /api/users/me` | FR-11: `GET /api/orders/my-orders` + `GET /api/orders/:id` | FR-16: `POST /api/admin/import-products` |

## 6. Quy Trình Thực Hiện & Yêu Cầu Kỹ Thuật (Pipeline & Technical Requirements)

Đối với mỗi API trong số 3 API đã chọn, sinh viên phải hoàn thành trọn vẹn quy trình 5 bước (Pipeline). Mọi bước thực hiện phải được tài liệu hóa trong báo cáo chính và đính kèm đầy đủ minh chứng.

### Quy Trình 5 Bước Cho Mỗi API

1. **Sinh test case bằng AI (Generate with AI)**: Cung cấp tài liệu tả kỹ thuật API cho công cụ AI và dẫn dắt AI từng bước (không sử dụng 1 prompt chung) để sinh kịch bản kiểm thử. Mục tiêu đạt **tối thiểu 35 test cases cho mỗi API**. Các test cases phải bao phủ các khía cạnh:
   * **Phân vùng tương đương (domain partitions)** trên mọi tham số (ví dụ: định dạng email, độ phức tạp mật khẩu, giá trị đơn hàng > 0).
   * **Chuyển trạng thái (state transitions)** dựa trên FR-10 (ví dụ quy trình đơn hàng: pending -> confirmed -> shipping -> delivered, kèm các quy tắc hủy đơn).
   * **Bảo mật (security)** theo các yêu cầu SEC-01–SEC-07 (ví dụ: SQL Injection, IDOR, leo thang đặc quyền role escalation).
   * **Kiểm tra định dạng dữ liệu (schema validation)** để đảm bảo cấu trúc dữ liệu phản hồi khớp chính xác với tài liệu tả kỹ thuật.
2. **Kiểm duyệt của con người (Audit)**: Rà soát và đánh giá từng test case do AI sinh ra theo 3 nhãn: `VALID` (hợp lệ), `INVALID` (không hợp lệ), hoặc `INCOMPLETE` (chưa đầy đủ) kèm theo lập luận chi tiết. Sinh viên tiến hành sửa chữa các test case chưa đạt để đảm bảo bộ test case cuối cùng hoàn toàn chính xác.
3. **Mở rộng kịch bản (Extend)**: Tự bổ sung **ít nhất 5 test cases** do sinh viên tự thiết kế mà AI đã bỏ sót (đặc biệt tập trung vào các kịch bản bảo mật chuyên sâu và chuyển trạng thái phức tạp). Phân tích và giải thích rõ lý do tại sao AI không phát hiện ra các trường hợp này (do chất lượng prompt, giới hạn của mô hình AI, hay đặc thù của API).
4. **Thực thi tự động (Execute)**: Chạy bộ test cases bằng công cụ Postman + Newman (hoặc Karate / RestAssured). Tất cả các HTTP requests bắt buộc phải có thông tin xác thực sinh viên thông qua HTTP Header: `X-Student-Id: {StudentID}` (được cài đặt tự động qua script Pre-request). Xuất kết quả thực thi ra báo cáo Newman/HTML report.
5. **Báo cáo lỗi (Report bugs)**: Ghi nhận tất cả các lỗi thực tế (genuine bugs) tìm thấy — bao gồm cả các lỗi mà AI bỏ sót — vào báo cáo Markdown và tạo các issue tương ứng trên trang GitHub Issues của repository bài làm, đính kèm ảnh chụp màn hình minh chứng cho từng lỗi.

### Yêu Cầu Kỹ Thuật Postman & CI/CD

* **Khai thác tối đa tính năng công cụ kiểm thử**: Sinh viên cần ứng dụng các tính năng nâng cao của Postman như Workspaces, Collections, Variables, Environments, Data-driven runs (Collection Runner kết hợp dữ liệu từ file ngoài), Monitors, và Mock servers (hoặc các tính năng tương đương nếu dùng Karate/RestAssured). Danh sách các tính năng đã sử dụng phải được liệt kê rõ trong báo cáo.
* **Tích hợp vào luồng CI/CD**: Cấu hình tự động thực thi bộ kiểm thử API trong luồng CI/CD (ví dụ sử dụng GitHub Actions để chạy Newman). Sinh viên viết một báo cáo CI/CD ngắn mô tả cấu hình pipeline và cung cấp bằng chứng cho **hai lượt chạy mẫu (sample commits)**:
  * **Commit 1 (Pass)**: Lượt chạy pipeline cho kết quả **TẤT CẢ (100%) test cases đều PASS**.
  * **Commit 2 (Fail)**: Lượt chạy pipeline cho kết quả có **ÍT NHẤT MỘT test case FAIL**.
  * Cả hai commit phải đính kèm ảnh chụp màn hình minh chứng và đường liên kết (link) truy cập lượt chạy trên GitHub Actions.

## 7. Thiết Kế Agent Skill / AI Test Generator (Cấp Độ G9.5 - Create)

Để đạt mức độ sáng tạo G9.5 trong thang đo Bloom-AI, sinh viên phải thiết kế một công cụ tự động sinh kịch bản kiểm thử API dựa trên AI (AI-driven API test generator) cho hệ thống EShop. Khi nhận đầu vào là tài liệu mô tả API, công cụ này sẽ tự động phân tích và tạo ra bộ test cases hoàn chỉnh.

Sinh viên cần cung cấp hai sản phẩm thiết kế bắt buộc:

* **Sơ đồ kiến trúc tự vẽ (Self-drawn diagram)**: Sơ đồ thể hiện luồng xử lý và kiến trúc của công cụ. Sơ đồ phải do chính sinh viên đưa ra các quyết định thiết kế và tự vẽ bằng các công cụ vẽ sơ đồ (như Draw.io, Visual Paradigm, Excalidraw...), tuyệt đối **không sử dụng sơ đồ do AI tự động tạo hình**.
* **Giả mã hoặc Mã nguồn (Pseudocode / Code)**: Mô tả chi tiết thuật toán hoặc mã nguồn triển khai dưới dạng tệp văn bản (định dạng `.md`, `.py` hoặc Mermaid).

Sinh viên được khuyến khích đóng gói thiết kế này thành một **Agent Skill** tái sử dụng được và đính kèm đường liên kết video demo (upload trên YouTube) minh họa quá trình công cụ tự động sinh test case cho một API cụ thể.

## 8. Công Cụ Cho Phép & Khai Báo (Allowed Tools)

Sinh viên được phép sử dụng các công cụ hỗ trợ dưới đây và phải khai báo đầy đủ trong Báo cáo kiểm định AI:

* **Các mô hình / công cụ AI**: ChatGPT, Claude, Gemini, GitHub Copilot, Cursor hoặc các công cụ LLM tương đương.
* **Công cụ kiểm thử API**: Postman + Newman (công cụ mặc định) hoặc Karate Framework / RestAssured.
* **Công cụ đánh giá LLM (tùy chọn)**: Promptfoo, DeepEval, Ragas.

Cấp độ Bloom-AI yêu cầu đánh giá đối với bài tập này bao gồm: **G9.2 (Apply)**, **G9.3 (Analyse)**, **G9.4 (Collaborate)**, và **G9.5 (Create)**.

## 9. Báo Cáo Kiểm Định AI (AI Audit Report - Phụ Lục Bắt Buộc)

Báo cáo kiểm định AI là phụ lục bắt buộc phải có trong hồ sơ nộp bài.

* Trường hợp **không sử dụng AI**: Sinh viên phải khai báo chính xác câu: `"I do not use any AI help in this exercise."`
* Trường hợp **có sử dụng AI**: Sinh viên khai báo câu: `"I use AI tools for the following tasks,"` và ghi nhận chi tiết từng lượt tương tác theo mẫu thông tin sau:
  * Tên công cụ AI đã sử dụng (Name of the AI tool).
  * Ngày và giờ thực hiện tương tác (Date and time).
  * Câu lệnh prompt nguyên bản của sinh viên (Your prompt).
  * Kết quả đầu ra nguyên bản từ AI (The AI output).

Sinh viên được khuyến khích viết script hoặc tạo rule/skill để tự động trích xuất nhật ký tương tác này sau mỗi phiên làm việc với AI.

## 10. Đánh Giá Phê Bình AI (AI Critique - Phụ Lục Bắt Buộc 200–300 Từ)

Sinh viên phải viết một đoạn văn đánh giá phê bình AI có độ dài từ **200 đến 300 từ**. Đoạn văn cần phân tích chuyên sâu và trả lời trực tiếp các câu hỏi cốt lõi sau:

1. AI đã đưa ra kết quả sai, phiến diện hoặc thiếu sót ở những điểm cụ thể nào trong quá trình sinh test case?
2. Tại sao AI lại thất bại trong việc phát hiện các vấn đề hoặc lỗ hổng đó (do hạn chế về ngữ cảnh, thiếu tri thức miền, hay do bản chất câu lệnh)?
3. Sinh viên rút ra được nguyên tắc hoặc bài học kinh nghiệm quan trọng nào về việc hợp tác hiệu quả và kiểm soát rủi ro khi làm việc với AI qua bài tập này?

## 11. Các Ràng Buộc Chống Gian Lận AI (Anti-AI-Cheat Constraints)

Nhằm đảm bảo tính trung thực và minh chứng thực thi thực tế, bài tập áp dụng các ràng buộc nghiêm ngặt. Trợ giảng (TAs) sẽ kiểm tra và đối soát các bằng chứng sau trong quá trình chấm bài:

* **Header xác thực sinh viên**: Hình ảnh chụp màn hình Postman Console hiển thị rõ header `X-Student-Id: {StudentID}` được thêm tự động qua script Pre-request.
* **Môi trường thực thi Newman**: Báo cáo Newman run hiển thị hostname trùng khớp với môi trường triển khai thực tế của sinh viên (chấp nhận địa chỉ `localhost` hoặc `127.0.0.1`).
* **Tính nguyên bản của sơ đồ**: Sơ đồ kiến trúc công cụ AI test-generator bắt buộc phải do sinh viên tự thiết kế và vẽ lại, không chấp nhận hình ảnh sơ đồ được tạo tự động trực tiếp từ công cụ AI.

## 12. Nhật Ký Commit Git (Git Commit Log)

Sinh viên phải duy trì nhật ký quản lý phiên bản Git theo các quy định:

* Tạo một Git commit mới cho từng bước thực hiện trong quy trình (ví dụ: commit riêng cho bước sinh test case, commit cho bước audit, commit cho bước extend, và commit cho bước execute của từng API).
* Xuất toàn bộ nhật ký commit lịch sử (Git commit log) ra một tệp văn bản thuần (`.txt` hoặc `.log`) để nộp cùng hồ sơ.

## 13. Phỏng Vấn / Vấn Đáp Trực Tiếp (Oral Defense)

Sau khi hết hạn nộp bài, hệ thống sẽ chọn ngẫu nhiên **30% số lượng sinh viên** để tham gia buổi phỏng vấn vấn đáp trực tiếp kéo dài từ **5 đến 7 phút** trong tuần kế tiếp.

Trong buổi phỏng vấn, sinh viên sẽ trình bày và giải thích trực tiếp với giảng viên/trợ giảng về quy trình làm việc, cách thức tương tác với AI, và mã nguồn/kịch bản kiểm thử đã nộp để chứng minh tính tự thực hiện của bài làm.

## 14. Quy Định Nộp Bài & Cấu Trúc File ZIP (Submission Regulations)

### Quy Định Đặt Tên File ZIP
File nộp duy nhất trên Moodle phải ở định dạng `.zip` với cấu trúc tên bắt buộc:

`<StudentID>_HW06_AI_API_<SelfAssessedGrade>.zip`

Trong đó, `SelfAssessedGrade` là điểm số tự đánh giá gồm 3 chữ số trong khoảng từ `000` đến `100`.
*Ví dụ*: Sinh viên có MSSV `25127001` tự đánh giá bài làm đạt 90 điểm sẽ đặt tên file nộp là: `25127001_HW06_AI_API_090.zip`

### Cấu Trúc Các Thành Phần Bắt Buộc Trong File ZIP

Một hồ sơ nộp bài hợp lệ phải chứa đầy đủ các tệp tin và thư mục sau:

1. **Báo cáo chính (Main report)**: Định dạng Markdown (`.md`) và PDF, bao gồm Báo cáo kiểm thử API chi tiết và Phụ lục AI Audit.
2. **Đường liên kết GitHub (GitHub Repository link)**: Link công khai dẫn đến repository bài làm chứa collections, scripts, báo cáo và cấu hình CI/CD.
3. **Tệp tin Postman & Newman**: Tệp Postman Collection (`.json`), tệp báo cáo thực thi Newman (`.html`), kèm danh sách tổng hợp các tính năng Postman đã khai thác.
4. **Báo cáo CI/CD ngắn**: Mô tả tóm tắt cấu hình luồng CI/CD và minh chứng cho 2 lượt chạy mẫu (1 commit All PASS, 1 commit có test case Fail) kèm ảnh chụp màn hình và đường link truy cập.
5. **Bảng tính Test Cases & Tổng hợp**: Tệp Excel chứa danh sách chi tiết các kịch bản kiểm thử và bảng tổng hợp kết quả (Test Summary).
6. **Tài liệu thiết kế AI Test Generator**: Sơ đồ kiến trúc tự vẽ (file ảnh `.png` hoặc Mermaid) và bản tả giả mã/mã nguồn (`.md` hoặc `.py`).
7. **Tệp chuyển đổi OpenAPI (Tùy chọn)**: Tài liệu tả kỹ thuật API đã được chuyển đổi sang chuẩn OpenAPI (`.yaml` hoặc `.json`). Nếu do AI chuyển đổi thì phải có nhật ký audit đi kèm.
8. **Báo cáo lỗi (Bug report)**: Tài liệu mô tả các lỗi tìm thấy kèm ảnh chụp màn hình minh chứng các issues đã tạo trên GitHub Issues.
9. **Báo cáo Phê bình AI & Kiểm định AI**: Bản văn bản đoạn văn AI Critique (200–300 từ) và AI Audit Report (định dạng Markdown và PDF).
10. **Nhật ký Git Commit**: Tệp văn bản thuần ghi lại toàn bộ lịch sử commit.
11. **Tệp README.md**: Tệp README gốc đặt tại thư mục gốc của hồ sơ nộp, chứa **Bảng tự đánh giá (Self-assessment Table)** và **Báo cáo tổng quan kết quả kiểm thử (Test Summary Report)** gồm các chỉ số: Số lượng API kiểm thử, số test cases do AI sinh, số test cases bổ sung, số test cases thực thi, số test cases PASS, số test cases FAIL, và số lượng lỗi (bugs) phát hiện.
12. **Các tài liệu phụ trợ khác**: Các tệp dữ liệu kiểm thử, môi trường, hoặc video minh họa (nếu có).

## 15. Thang Điểm Đánh Giá (Assessment Rubric)

Bài tập được chấm trên thang điểm **100 điểm** với các tiêu chí đánh giá cụ thể như sau:

| STT | Tiêu chí đánh giá | Điểm tối đa | Điểm tự đánh giá |
| :---: | :--- | :---: | :---: |
| **1** | **API 1 (`FR-01`: `POST /api/register`) — Trọn vẹn quy trình Pipeline**<br>(Thực hiện đầy đủ 5 bước: Sinh test case bằng AI + Kiểm duyệt Audit + Mở rộng Extend ≥5 test cases + Thực thi với header X-Student-Id & báo cáo Newman + Báo cáo lỗi Bug report trên GitHub Issues) | **30 điểm** | |
| **2** | **API 2 (`FR-07`: `POST/GET /api/cart`) — Trọn vẹn quy trình Pipeline**<br>(Thực hiện đầy đủ 5 bước tương tự đối với API thứ hai thuộc Pool khác) | **30 điểm** | |
| **3** | **API 3 (`FR-14`: `POST/PUT/DELETE /api/categories`) — Trọn vẹn quy trình Pipeline**<br>(Thực hiện đầy đủ 5 bước tương tự đối với API thứ ba thuộc Pool còn lại) | **30 điểm** | |
| **4** | **Agent Skill — Thiết kế AI Test Generator**<br>(Cung cấp sơ đồ kiến trúc tự vẽ + Giả mã/Mã nguồn chi tiết thể hiện mô hình tự động hóa sinh API test case cho SUT từ spec) | **10 điểm** | |
| **Tổng** | **Tổng điểm bài tập** | **100 điểm** | |

## 16. Tài Liệu Tham Khảo (References)

1. ISTQB Foundation Level Syllabus (Phiên bản mới nhất).
2. Hardman, P. (2025). *A Post-AI Learning Taxonomy*.
3. Fuster Rabella, M. (2025). *OECD Education Working Paper No. 338*.
4. Anthropic (2025). *Building Reliable AI Test Agents* — Engineering Blog.
5. Tài liệu kỹ thuật các công cụ kiểm thử LLM: DeepEval & Promptfoo Documentation.

## 17. Các Quy Định Kỷ Luật & Xử Lý Vi Phạm (Other Regulations)

* **Quy định nộp trễ**: Hệ thống không chấp nhận bất kỳ hình thức nộp trễ hạn nào (Late submission is not permitted).
* **Quy định hồ sơ tối thiểu**: Bài nộp thiếu bất kỳ tệp tin hoặc tài liệu bắt buộc nào trong danh mục hồ sơ nộp sẽ bị **0 điểm** cho toàn bộ bài tập.
* **Quy định chống gian lận**: Hành vi sao chép bài làm giữa các sinh viên dưới mọi hình thức — **bao gồm cả việc sao chép nguyên bản các câu lệnh prompt AI** — sẽ dẫn đến hình phạt **0 điểm cho tất cả các bên liên quan**.
