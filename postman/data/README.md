# Hướng Dẫn Dùng 3 File Data-Driven CSV Trong Postman

## 1. Cấu hình Request Template (dùng chung cho cả 3 file CSV)
* **Method & URL:**
  * API 1: `POST {{baseUrl}}/api/register` *(không cần Authorization)*
  * API 2: `POST {{baseUrl}}/api/cart` *(Header: `Authorization: Bearer {{userToken}}`)*
  * API 3: `POST {{baseUrl}}/api/categories` *(Header: `Authorization: Bearer {{adminToken}}`)*
* **Body → raw → JSON:** chỉ điền đúng 1 dòng:
  ```text
  {{requestBody}}
  ```

## 2. Dán vào tab `Scripts` → `Pre-request` của Request Template
```javascript
let body = pm.iterationData.get("requestBody") || "{}";
const uniq = `${Date.now()}_${pm.info.iteration}`;
body = body
    .replace(/__UNIQUE_EMAIL__/g, `user_${uniq}@eshop.com`)
    .replace(/__TS__/g, uniq)
    .replace(/__REPEAT_256__/g, "a".repeat(256))
    .replace(/__REPEAT_10000__/g, "a".repeat(10000));
pm.variables.set("requestBody", body);
```

## 3. Dán vào tab `Scripts` → `Post-response` của Request Template
```javascript
const caseId = pm.iterationData.get("caseId");
const title = pm.iterationData.get("testTitle");
const expected = String(pm.iterationData.get("expectedStatuses") || "200")
    .split("|")
    .map(Number);

pm.test(`[${caseId}] ${title} - Status thuộc [${expected.join("/")}]`, () => {
    pm.expect(expected).to.include(pm.response.code);
});

pm.test(`[${caseId}] Không lộ lỗi SQLite/stack trace nội bộ`, () => {
    const raw = pm.response.text();
    pm.expect(raw).to.not.match(/SQLITE_ERROR|syntax error|node_modules/i);
});

if (String(pm.iterationData.get("checkSuccessSchema")) === "true" && pm.response.code < 300) {
    pm.test(`[${caseId}] Content-Type là application/json`, () => {
        pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json");
    });
}
```
