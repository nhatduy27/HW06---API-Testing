const fs = require('fs');
const path = require('path');

function makeEvent(listen, lines) {
    return {
        listen,
        script: {
            type: 'text/javascript',
            exec: Array.isArray(lines) ? lines : lines.split('\n')
        }
    };
}

function makeRequest({
    name,
    method = 'POST',
    urlPath,
    headers = [],
    body = null,
    preRequest = null,
    tests = []
}) {
    const cleanPath = urlPath.replace(/^\/+/, '');
    const pathParts = cleanPath.split('/').filter(Boolean);
    const reqHeaders = [...headers];

    const hasContentType = reqHeaders.some(h => h.key.toLowerCase() === 'content-type');
    if (body !== null && !hasContentType) {
        reqHeaders.push({ key: 'Content-Type', value: 'application/json' });
    }

    const req = {
        method,
        header: reqHeaders,
        url: {
            raw: `{{baseUrl}}/${cleanPath}`,
            host: ['{{baseUrl}}'],
            path: pathParts
        }
    };

    if (body !== null) {
        req.body = {
            mode: 'raw',
            raw: typeof body === 'string' ? body : JSON.stringify(body, null, 2),
            options: { raw: { language: 'json' } }
        };
    }

    const event = [];
    if (preRequest && preRequest.length) event.push(makeEvent('prerequest', preRequest));
    if (tests && tests.length) event.push(makeEvent('test', tests));

    return {
        name,
        ...(event.length ? { event } : {}),
        request: req,
        response: []
    };
}

function authHeader(tokenVar = 'userToken') {
    return { key: 'Authorization', value: `Bearer {{${tokenVar}}}` };
}

function statusTest(caseId, title, expectedCodes) {
    const arr = Array.isArray(expectedCodes) ? expectedCodes : [expectedCodes];
    return [
        `pm.test("[${caseId}] ${title} - Status in [${arr.join('/')}]", () => {`,
        `    pm.expect([${arr.join(', ')}]).to.include(pm.response.code);`,
        `});`
    ];
}

function noSqlLeakTest(caseId) {
    return [
        `pm.test("[${caseId}] No SQLite/internal stack trace leak", () => {`,
        `    pm.expect(pm.response.text()).to.not.match(/SQLITE_ERROR|syntax error|node_modules/i);`,
        `});`
    ];
}

function jsonContentTypeTest(caseId) {
    return [
        `pm.test("[${caseId}] Content-Type is application/json", () => {`,
        `    pm.expect(pm.response.headers.get("Content-Type") || "").to.include("application/json");`,
        `});`
    ];
}

function uniqueEmailPre(varName = 'dynamicEmail', prefix = 'reg') {
    return [
        `pm.variables.set("${varName}", "${prefix}_" + Date.now() + "_" + Math.floor(Math.random() * 100000) + "@eshop.com");`
    ];
}

// ============================================================
// 00. SETUP & AUTH
// ============================================================
const setupFolder = {
    name: '00_Setup_Auth',
    item: [
        makeRequest({
            name: '[SETUP-01] Login Normal User (test@eshop.com)',
            method: 'POST',
            urlPath: 'api/login',
            body: { email: 'test@eshop.com', password: 'Test1234!' },
            tests: [
                'pm.test("[SETUP-01] Login user returns 200 & token", () => {',
                '    pm.response.to.have.status(200);',
                '    const json = pm.response.json();',
                '    pm.expect(json).to.have.property("token");',
                '    pm.environment.set("userToken", json.token);',
                '});'
            ]
        }),
        makeRequest({
            name: '[SETUP-02] Login Admin User (admin@eshop.com)',
            method: 'POST',
            urlPath: 'api/login',
            body: { email: 'admin@eshop.com', password: 'Admin123!' },
            tests: [
                'pm.test("[SETUP-02] Login admin returns 200 & token", () => {',
                '    pm.response.to.have.status(200);',
                '    const json = pm.response.json();',
                '    pm.expect(json).to.have.property("token");',
                '    pm.environment.set("adminToken", json.token);',
                '});'
            ]
        })
    ]
};

// ============================================================
// 01. API 1 — POST /api/register (45 test cases)
// ============================================================
const api1Items = [
    // EP/BVA (01..15)
    makeRequest({
        name: '[TC-REG-01] Dang ky thanh cong du lieu hop le chuan (Audited: 200 OK)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc01'),
        body: '{"name":"Nguyen Van A","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: [
            ...statusTest('TC-REG-01', 'Happy path register', [200]),
            'pm.test("[TC-REG-01] Response has id > 0 and exact message", () => {',
            '    const json = pm.response.json();',
            '    pm.expect(json.message).to.eql("User registered successfully");',
            '    pm.expect(json.id).to.be.a("number").and.above(0);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-REG-02] Dang ky voi name dai 1 ky tu (bien duoi)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc02'),
        body: '{"name":"A","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-02', 'Min length name=1', [200])
    }),
    makeRequest({
        name: '[TC-REG-03] Dang ky voi name rong',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc03'),
        body: '{"name":"","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-03', 'Empty name rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-04] Dang ky voi name dai 256 ky tu (Audited)',
        urlPath: 'api/register',
        preRequest: [
            ...uniqueEmailPre('dynamicEmail', 'tc04'),
            'pm.variables.set("longName256", "a".repeat(256));'
        ],
        body: '{"name":"{{longName256}}","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: [...statusTest('TC-REG-04', 'Name length 256 rejected', [400]), ...noSqlLeakTest('TC-REG-04')]
    }),
    makeRequest({
        name: '[TC-REG-05] Dang ky voi email thieu ky tu @',
        urlPath: 'api/register',
        body: { name: 'User B', email: 'userbeshop.com', password: 'Password123!' },
        tests: statusTest('TC-REG-05', 'Email missing @ rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-06] Dang ky voi email thieu TLD (userc@localhost)',
        urlPath: 'api/register',
        body: { name: 'User C', email: 'userc@localhost', password: 'Password123!' },
        tests: statusTest('TC-REG-06', 'Email missing TLD rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-07] Dang ky voi email rong',
        urlPath: 'api/register',
        body: { name: 'User D', email: '', password: 'Password123!' },
        tests: statusTest('TC-REG-07', 'Empty email rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-08] Dang ky voi email chua khoang trang',
        urlPath: 'api/register',
        body: { name: 'User E', email: 'user e@eshop.com', password: 'Password123!' },
        tests: statusTest('TC-REG-08', 'Email with space rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-09] Dang ky voi password 7 ky tu (duoi bien 8)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc09'),
        body: '{"name":"User F","email":"{{dynamicEmail}}","password":"Pass12!"}',
        tests: statusTest('TC-REG-09', 'Password length 7 rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-10] Dang ky voi password dung 8 ky tu (tai bien)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc10'),
        body: '{"name":"User G","email":"{{dynamicEmail}}","password":"Passw0r!"}',
        tests: statusTest('TC-REG-10', 'Password length 8 accepted', [200])
    }),
    makeRequest({
        name: '[TC-REG-11] Dang ky voi password chi gom chu thuong (Audited: abcdefgh)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc11'),
        body: '{"name":"User H","email":"{{dynamicEmail}}","password":"abcdefgh"}',
        tests: statusTest('TC-REG-11', 'Lowercase-only password rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-12] Dang ky voi password thieu chu hoa',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc12'),
        body: '{"name":"User I","email":"{{dynamicEmail}}","password":"password123!"}',
        tests: statusTest('TC-REG-12', 'Password missing uppercase rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-13] Dang ky voi password thieu chu so (Audited: Password!@$)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc13'),
        body: '{"name":"User J","email":"{{dynamicEmail}}","password":"Password!@$"}',
        tests: statusTest('TC-REG-13', 'Password missing digit rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-14] Dang ky voi password thieu ky tu dac biet',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc14'),
        body: '{"name":"User K","email":"{{dynamicEmail}}","password":"Password123"}',
        tests: statusTest('TC-REG-14', 'Password missing special char rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-15] Extra field confirmPassword mismatch (Audited)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'tc15'),
        body: '{"name":"User L","email":"{{dynamicEmail}}","password":"Password123!","confirmPassword":"Password456!"}',
        tests: statusTest('TC-REG-15', 'Extra confirmPassword handled cleanly', [200, 400])
    }),

    // State Transitions (16..21)
    makeRequest({
        name: '[TC-REG-16] Dang ky moi chuyen trang thai Unregistered -> Registered',
        urlPath: 'api/register',
        preRequest: [
            'const e = "state01_" + Date.now() + "@eshop.com";',
            'pm.environment.set("tempUserEmail", e);'
        ],
        body: '{"name":"State User","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: [
            ...statusTest('TC-REG-16', 'Register new user', [200]),
            'if (pm.response.code === 200) { pm.environment.set("tempUserId", pm.response.json().id); }'
        ]
    }),
    makeRequest({
        name: '[TC-REG-17] Dang ky trung email seed test@eshop.com (Audited)',
        urlPath: 'api/register',
        body: { name: 'Dup User', email: 'test@eshop.com', password: 'Password123!' },
        tests: statusTest('TC-REG-17', 'Duplicate email rejected', [400, 409])
    }),
    makeRequest({
        name: '[TC-REG-18-Step1] Register tai khoan moi de dang nhap ngay',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "flow01_" + Date.now() + "@eshop.com");'],
        body: '{"name":"Flow User","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-18', 'Step 1 register', [200])
    }),
    makeRequest({
        name: '[TC-REG-18-Step2] Login ngay voi tai khoan vua dang ky',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: [
            ...statusTest('TC-REG-18', 'Step 2 login succeeds', [200]),
            'pm.test("[TC-REG-18] Returns JWT token", () => { pm.expect(pm.response.json()).to.have.property("token"); });'
        ]
    }),
    makeRequest({
        name: '[TC-REG-19-Step1] Dang ky that bai voi password yeu 123',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "failflow_" + Date.now() + "@eshop.com");'],
        body: '{"name":"Fail Flow","email":"{{tempUserEmail}}","password":"123"}',
        tests: statusTest('TC-REG-19', 'Weak password 123 rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-19-Step2] Kiem chung tai khoan that bai khong login duoc (Audited)',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"123"}',
        tests: statusTest('TC-REG-19', 'Failed registration must not allow login', [400, 401])
    }),
    makeRequest({
        name: '[TC-REG-20] Dang ky trung email Admin seed admin@eshop.com',
        urlPath: 'api/register',
        body: { name: 'Fake Admin', email: 'admin@eshop.com', password: 'Password123!' },
        tests: statusTest('TC-REG-20', 'Duplicate admin email rejected', [400, 409])
    }),
    makeRequest({
        name: '[TC-REG-21-Step1] Dang ky user tam de test xoa va dang ky lai (Audited)',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "recreate_" + Date.now() + "@eshop.com");'],
        body: '{"name":"Recreate User","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: [
            ...statusTest('TC-REG-21', 'Create user for delete-reregister', [200]),
            'if (pm.response.code === 200) { pm.environment.set("tempUserId", pm.response.json().id); }'
        ]
    }),
    makeRequest({
        name: '[TC-REG-21-Step2] Admin xoa user qua DELETE /api/admin/users/:id (Audited)',
        method: 'DELETE',
        urlPath: 'api/admin/users/{{tempUserId}}',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-REG-21', 'Admin deletes temp user', [200])
    }),
    makeRequest({
        name: '[TC-REG-21-Step3] Dang ky lai cung email sau khi Admin da xoa',
        urlPath: 'api/register',
        body: '{"name":"Recreate User 2","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-21', 'Re-register deleted email succeeds', [200])
    }),

    // Security (22..31)
    makeRequest({
        name: '[TC-REG-22] SQL Injection trong truong email (Audited)',
        urlPath: 'api/register',
        body: { name: 'SQLi', email: "' OR 1=1--@eshop.com", password: 'Password123!' },
        tests: [...statusTest('TC-REG-22', 'SQLi email rejected', [400]), ...noSqlLeakTest('TC-REG-22')]
    }),
    makeRequest({
        name: '[TC-REG-23-Step1] SQL Injection trong truong name (DROP TABLE)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'sqli23'),
        body: '{"name":"a\'); DROP TABLE users;--","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: [...statusTest('TC-REG-23', 'SQLi DROP TABLE safely handled', [200, 400]), ...noSqlLeakTest('TC-REG-23')]
    }),
    makeRequest({
        name: '[TC-REG-23-Step2] Hau kiem bang users con nguyen sau DROP TABLE (Audited)',
        urlPath: 'api/login',
        body: { email: 'test@eshop.com', password: 'Test1234!' },
        tests: statusTest('TC-REG-23', 'Users table intact after SQLi', [200])
    }),
    makeRequest({
        name: '[TC-REG-24] Stored XSS qua truong name <script> (Audited)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'xss24'),
        body: '{"name":"<script>alert(\'XSS\')</script>","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: [...statusTest('TC-REG-24', 'XSS payload status', [200, 400]), ...jsonContentTypeTest('TC-REG-24')]
    }),
    makeRequest({
        name: '[TC-REG-25-Step1] Dang ky kiem tra SEC-01 khong lo password plaintext',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "sec01_" + Date.now() + "@eshop.com");'],
        body: '{"name":"Sec01 User","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: [
            ...statusTest('TC-REG-25', 'Register SEC-01', [200]),
            'pm.test("[TC-REG-25] Register response does not expose password", () => { pm.expect(pm.response.text()).to.not.include("Password123!"); });'
        ]
    }),
    makeRequest({
        name: '[TC-REG-25-Step2] Admin kiem tra GET /api/admin/users khong luu password plaintext (Audited)',
        method: 'GET',
        urlPath: 'api/admin/users',
        headers: [authHeader('adminToken')],
        tests: [
            ...statusTest('TC-REG-25', 'Admin users list', [200]),
            'pm.test("[TC-REG-25] SEC-01 Admin list must not expose plaintext password", () => {',
            '    const email = pm.environment.get("tempUserEmail");',
            '    const users = pm.response.json();',
            '    const arr = Array.isArray(users) ? users : (users.users || []);',
            '    const found = arr.find(u => u.email === email);',
            '    pm.expect(found, "Registered user should exist").to.be.an("object");',
            '    pm.expect(found.password).to.not.eql("Password123!");',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-REG-26] Gui payload name 10000 ky tu (DoS)',
        urlPath: 'api/register',
        preRequest: [
            ...uniqueEmailPre('dynamicEmail', 'dos26'),
            'pm.variables.set("hugeName", "A".repeat(10000));'
        ],
        body: '{"name":"{{hugeName}}","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-26', 'Large 10k name rejected', [400, 413])
    }),
    makeRequest({
        name: '[TC-REG-27] Dang ky khong can Authorization Header',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'pub27'),
        body: '{"name":"Public User","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-27', 'Public endpoint succeeds without JWT', [200])
    }),
    makeRequest({
        name: '[TC-REG-28] SQL Injection qua truong password',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'sqli28'),
        body: '{"name":"SQLi Pw","email":"{{dynamicEmail}}","password":"\' OR \'1\'=\'1!A1"}',
        tests: [...statusTest('TC-REG-28', 'SQLi password safe', [200, 400]), ...noSqlLeakTest('TC-REG-28')]
    }),
    makeRequest({
        name: '[TC-REG-29] Stored XSS <img onerror=...> trong name',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'xss29'),
        body: '{"name":"<img src=x onerror=alert(1)>","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: [...statusTest('TC-REG-29', 'XSS img onerror handled', [200, 400]), ...jsonContentTypeTest('TC-REG-29')]
    }),
    makeRequest({
        name: '[TC-REG-30-Step1] Gui lan 1 email spam01 de test trung lien tiep',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "spam_" + Date.now() + "@eshop.com");'],
        body: '{"name":"Spam 1","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-30', 'First request succeeds', [200])
    }),
    makeRequest({
        name: '[TC-REG-30-Step2] Gui lap lai cung email spam01 lan 2',
        urlPath: 'api/register',
        body: '{"name":"Spam 2","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-30', 'Repeated email rejected', [400, 409])
    }),
    makeRequest({
        name: '[TC-REG-31] Sai HTTP method GET /api/register',
        method: 'GET',
        urlPath: 'api/register',
        tests: statusTest('TC-REG-31', 'GET /api/register returns 404 or 405', [404, 405])
    }),

    // Schema (32..38)
    makeRequest({
        name: '[TC-REG-32] Schema Validation day du cho response thanh cong (Audited)',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'schema32'),
        body: '{"name":"Schema User","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: [
            ...statusTest('TC-REG-32', 'Schema status 200', [200]),
            ...jsonContentTypeTest('TC-REG-32'),
            'pm.test("[TC-REG-32] Strict response schema check", () => {',
            '    const json = pm.response.json();',
            '    pm.expect(json.message).to.eql("User registered successfully");',
            '    pm.expect(json.id).to.be.a("number");',
            '    pm.expect(Number.isInteger(json.id)).to.be.true;',
            '    pm.expect(json).to.not.have.property("password");',
            '    pm.expect(json).to.not.have.property("role");',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-REG-33] Thieu truong email trong body JSON',
        urlPath: 'api/register',
        body: { name: 'No Email', password: 'Password123!' },
        tests: statusTest('TC-REG-33', 'Missing email rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-34] Thieu truong password trong body JSON',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'nopw34'),
        body: '{"name":"No Pass","email":"{{dynamicEmail}}"}',
        tests: statusTest('TC-REG-34', 'Missing password rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-35] Thieu truong name trong body JSON',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'noname35'),
        body: '{"email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-35', 'Missing name rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-36] Gui body rong {}',
        urlPath: 'api/register',
        body: {},
        tests: statusTest('TC-REG-36', 'Empty JSON rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-37] Sai kieu du lieu name va password la number',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'type37'),
        body: '{"name":12345,"email":"{{dynamicEmail}}","password":12345678}',
        tests: statusTest('TC-REG-37', 'Non-string name/password rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-38] Gui JSON cu phap loi (Malformed JSON - Audited)',
        urlPath: 'api/register',
        headers: [{ key: 'Content-Type', value: 'application/json' }],
        body: '{"name":"Broken", "email": ',
        tests: [
            ...statusTest('TC-REG-38', 'Malformed JSON returns 400', [400]),
            'pm.test("[TC-REG-38] Does not leak server file paths", () => {',
            '    pm.expect(pm.response.text()).to.not.match(/C:\\\\|\\/eshop-sut|node_modules/i);',
            '});'
        ]
    }),

    // Extend (EXT-01..EXT-07)
    makeRequest({
        name: '[TC-REG-EXT-01-Step1] Mass Assignment gui kem role=admin khi dang ky',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "massadmin_" + Date.now() + "@eshop.com");'],
        body: '{"name":"Hack Admin","email":"{{tempUserEmail}}","password":"Password123!","role":"admin"}',
        tests: statusTest('TC-REG-EXT-01', 'Register with role=admin payload', [200, 400])
    }),
    makeRequest({
        name: '[TC-REG-EXT-01-Step2] Dang nhap tai khoan mass assignment',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: [
            'if (pm.response.code === 200) { pm.environment.set("tempUserToken", pm.response.json().token); }',
            'pm.test("[TC-REG-EXT-01] Login step checked", () => { pm.expect([200, 400, 401]).to.include(pm.response.code); });'
        ]
    }),
    makeRequest({
        name: '[TC-REG-EXT-01-Step3] Kiem tra goi GET /api/admin/users phai bi chan 403',
        method: 'GET',
        urlPath: 'api/admin/users',
        headers: [authHeader('tempUserToken')],
        tests: statusTest('TC-REG-EXT-01', 'Mass assigned user must NOT access admin API (403)', [401, 403])
    }),
    makeRequest({
        name: '[TC-REG-EXT-02] Dang ky trung email khong phan biet hoa thuong TEST@ESHOP.COM',
        urlPath: 'api/register',
        body: { name: 'Upper Email', email: 'TEST@ESHOP.COM', password: 'Password123!' },
        tests: statusTest('TC-REG-EXT-02', 'Case-insensitive duplicate email rejected', [400, 409])
    }),
    makeRequest({
        name: '[TC-REG-EXT-03-Step1] Dang ky email co khoang trang dau cuoi',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "trim_" + Date.now() + "@eshop.com");'],
        body: '{"name":"Trim User","email":"  {{tempUserEmail}}  ","password":"Password123!"}',
        tests: statusTest('TC-REG-EXT-03', 'Whitespace-padded email rejected or trimmed', [200, 400])
    }),
    makeRequest({
        name: '[TC-REG-EXT-03-Step2] Kiem tra dang nhap bang email da trim',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: ['pm.test("[TC-REG-EXT-03] Login matches normalization rule", () => { pm.expect([200, 400, 401]).to.include(pm.response.code); });']
    }),
    makeRequest({
        name: '[TC-REG-EXT-04] Password dung ky tu # ngoai whitelist @$!%*?& cua FR-01',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'ext04'),
        body: '{"name":"Hash Pw","email":"{{dynamicEmail}}","password":"Password123#"}',
        tests: statusTest('TC-REG-EXT-04', 'Non-whitelist special char # rejected per FR-01', [400])
    }),
    makeRequest({
        name: '[TC-REG-EXT-05] Ten nguoi dung chi gom toan khoang trang',
        urlPath: 'api/register',
        preRequest: uniqueEmailPre('dynamicEmail', 'ext05'),
        body: '{"name":"     ","email":"{{dynamicEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-EXT-05', 'Whitespace-only name rejected', [400])
    }),
    makeRequest({
        name: '[TC-REG-EXT-06] SEC-01 xuyen API qua GET /api/admin/users kiem tra test@eshop.com',
        method: 'GET',
        urlPath: 'api/admin/users',
        headers: [authHeader('adminToken')],
        tests: [
            ...statusTest('TC-REG-EXT-06', 'Admin user audit for SEC-01', [200]),
            'pm.test("[TC-REG-EXT-06] Users endpoint must not return plaintext passwords", () => {',
            '    const text = pm.response.text();',
            '    pm.expect(text).to.not.include("Test1234!");',
            '    pm.expect(text).to.not.include("Admin123!");',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-REG-EXT-07-Step1] Tao user moi kiem tra lien ket FR-01 -> FR-02 lockout',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "lock_" + Date.now() + "@eshop.com");'],
        body: '{"name":"Lock Test","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-EXT-07', 'Register user for lockout test', [200])
    }),
    makeRequest({
        name: '[TC-REG-EXT-07-Step2] Dang nhap sai lan 1',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Wrong1!"}',
        tests: statusTest('TC-REG-EXT-07', 'Wrong login 1', [400, 401])
    }),
    makeRequest({
        name: '[TC-REG-EXT-07-Step3] Dang nhap sai lan 2',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Wrong2!"}',
        tests: statusTest('TC-REG-EXT-07', 'Wrong login 2', [400, 401])
    }),
    makeRequest({
        name: '[TC-REG-EXT-07-Step4] Dang nhap sai lan 3 (kich hoat khoa 30s)',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Wrong3!"}',
        tests: statusTest('TC-REG-EXT-07', 'Wrong login 3 triggers lock', [400, 401, 403, 423, 429])
    }),
    makeRequest({
        name: '[TC-REG-EXT-07-Step5] Dang nhap dung mat khau ngay sau 3 lan sai phai bi khoa',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: statusTest('TC-REG-EXT-07', 'Account locked after 3 failed attempts', [403, 423, 429])
    })
];

// ============================================================
// 02. API 2 — POST /api/cart & GET /api/cart (45 test cases)
// ============================================================
function makeFreshCartUser(prefix) {
    return [
        makeRequest({
            name: `[HELPER] Register fresh cart user (${prefix})`,
            urlPath: 'api/register',
            preRequest: [`pm.environment.set("freshCartEmail", "${prefix}_" + Date.now() + "_" + Math.floor(Math.random()*10000) + "@eshop.com");`],
            body: '{"name":"Fresh Cart","email":"{{freshCartEmail}}","password":"Password123!"}',
            tests: statusTest(prefix, 'Register fresh cart user', [200])
        }),
        makeRequest({
            name: `[HELPER] Login fresh cart user (${prefix})`,
            urlPath: 'api/login',
            body: '{"email":"{{freshCartEmail}}","password":"Password123!"}',
            tests: [
                ...statusTest(prefix, 'Login fresh cart user', [200]),
                'pm.environment.set("freshCartToken", pm.response.json().token);'
            ]
        })
    ];
}

const api2Items = [
    // EP/BVA (01..14)
    makeRequest({
        name: '[TC-CART-01] Them san pham hop le vao gio hang (Audited: dung key id + JWT)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-01', 'Add valid item to cart', [200])
    }),
    ...makeFreshCartUser('TC-CART-02'),
    makeRequest({
        name: '[TC-CART-02-Step1] Them san pham voi quantity = 1 (bien duoi hop le)',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-02', 'Add quantity=1', [200])
    }),
    makeRequest({
        name: '[TC-CART-02-Step2] Hau kiem GET /api/cart xac nhan quantity === 1 (Audited)',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-02', 'GET cart returns 200', [200]),
            'pm.test("[TC-CART-02] Quantity equals 1", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    const found = items.find(i => i.id === 1);',
            '    pm.expect(found, "Item id=1 should exist in cart").to.be.an("object");',
            '    pm.expect(found.quantity).to.eql(1);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-03] Them san pham voi quantity = 0 (ngoai bien duoi)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 0 },
        tests: statusTest('TC-CART-03', 'Quantity 0 rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-04] Them san pham voi quantity = -1 (so am)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: -1 },
        tests: statusTest('TC-CART-04', 'Negative quantity rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-05] Them san pham voi quantity la so thap phan 1.5',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1.5 },
        tests: statusTest('TC-CART-05', 'Float quantity rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-06] Them san pham voi quantity qua lon 999999 (Audited)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 999999 },
        tests: statusTest('TC-CART-06', 'Excessive quantity rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-07] Them san pham voi price = 0',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 2, name: 'Samsung Galaxy S24 Ultra', price: 0, quantity: 1 },
        tests: statusTest('TC-CART-07', 'Price 0 rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-08] Them san pham voi price am (-100000)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 2, name: 'Samsung Galaxy S24 Ultra', price: -100000, quantity: 1 },
        tests: statusTest('TC-CART-08', 'Negative price rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-09] Them san pham voi id am (-5)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: -5, name: 'Invalid Product', price: 100000, quantity: 1 },
        tests: statusTest('TC-CART-09', 'Negative product id rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-10] Them san pham voi name rong',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: '', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-10', 'Empty product name rejected', [400])
    }),
    ...makeFreshCartUser('TC-CART-11'),
    makeRequest({
        name: '[TC-CART-11] Xem gio hang khi gio dang trong (Audited: 200 OK & empty)',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-11', 'Empty cart returns 200 OK', [200]),
            'pm.test("[TC-CART-11] Cart items array is empty", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    pm.expect(items).to.be.an("array").that.is.empty;',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-12-Step1] Them 1 san pham vao gio sach (Audited)',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-12', 'Add 1 item to clean cart', [200])
    }),
    makeRequest({
        name: '[TC-CART-12-Step2] Xem gio hang co dung 1 item',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-12', 'GET cart returns 1 item', [200]),
            'pm.test("[TC-CART-12] Cart has length 1", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    pm.expect(items.length).to.eql(1);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-13-Step1] Them san pham thu 2 (id=3) vao gio',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 3, name: 'MacBook Pro M3', price: 45000000, quantity: 1 },
        tests: statusTest('TC-CART-13', 'Add second distinct product', [200])
    }),
    makeRequest({
        name: '[TC-CART-13-Step2] Xem gio hang co 2 dong san pham',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-13', 'GET cart with 2 products', [200]),
            'pm.test("[TC-CART-13] Cart has 2 items", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    pm.expect(items.length).to.eql(2);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-14] Them san pham voi price la chuoi "100000" (Audited)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 4, name: 'Tai nghe AirPods Pro 2', price: '100000', quantity: 1 },
        tests: statusTest('TC-CART-14', 'String price rejected', [400])
    }),

    // State Transitions (15..22)
    ...makeFreshCartUser('TC-CART-15-16'),
    makeRequest({
        name: '[TC-CART-15] Them san pham tu trang thai gio trong (Empty -> Non-Empty)',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-15', 'Empty -> Non-Empty', [200])
    }),
    makeRequest({
        name: '[TC-CART-16-Step1] Them trung san pham id=1 lan 2 (quantity=2)',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 2 },
        tests: statusTest('TC-CART-16', 'Add duplicate product', [200])
    }),
    makeRequest({
        name: '[TC-CART-16-Step2] Kiem tra cong don so luong = 3 va khong tao dong moi (Audited FR-07)',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-16', 'GET cart after duplicate add', [200]),
            'pm.test("[TC-CART-16] Merged into 1 row with quantity === 3", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    const matches = items.filter(i => i.id === 1);',
            '    pm.expect(matches.length).to.eql(1);',
            '    pm.expect(matches[0].quantity).to.eql(3);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-17-Step1] Checkout gio hang voi body day du (Audited)',
        urlPath: 'api/checkout',
        headers: [authHeader('freshCartToken')],
        body: { total_amount: 90000000, shipping_address: '123 Le Loi, Q1, TP.HCM' },
        tests: statusTest('TC-CART-17', 'Checkout succeeds', [200])
    }),
    makeRequest({
        name: '[TC-CART-17-Step2] Kiem tra gio hang tro ve rong sau Checkout',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-17', 'GET cart after checkout', [200]),
            'pm.test("[TC-CART-17] Cart cleared after checkout", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    pm.expect(items).to.be.an("array").that.is.empty;',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-18] Spec Scope Check - PUT /api/cart/1 khong ton tai trong spec (Audited)',
        method: 'PUT',
        urlPath: 'api/cart/1',
        headers: [authHeader('freshCartToken')],
        body: { quantity: 1 },
        tests: statusTest('TC-CART-18', 'Undefined endpoint PUT /api/cart/1 returns 404/405', [404, 405])
    }),
    makeRequest({
        name: '[TC-CART-19-Step1] Them sp roi checkout de don gio thay vi DELETE /api/cart/:id (Audited)',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-19', 'Add item before checkout reset', [200])
    }),
    makeRequest({
        name: '[TC-CART-19-Step2] Checkout don gio (Audited)',
        urlPath: 'api/checkout',
        headers: [authHeader('freshCartToken')],
        body: { total_amount: 30000000, shipping_address: '123 Le Loi, TP.HCM' },
        tests: statusTest('TC-CART-19', 'Checkout clears cart', [200])
    }),
    ...makeFreshCartUser('TC-CART-20'),
    makeRequest({
        name: '[TC-CART-20-Step1] Them sp hop le id=1 truoc khi gui payload loi',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-20', 'Add initial valid item', [200])
    }),
    makeRequest({
        name: '[TC-CART-20-Step2] Them that bai voi quantity=-2',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: -2 },
        tests: statusTest('TC-CART-20', 'Invalid quantity -2 rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-20-Step3] Xac nhan gio hang van giu nguyen quantity=1',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-20', 'GET cart preserves state', [200]),
            'pm.test("[TC-CART-20] Quantity remained 1", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    const found = items.find(i => i.id === 1);',
            '    pm.expect(found, "Item id=1 should remain in cart").to.be.an("object");',
            '    pm.expect(found.quantity).to.eql(1);',
            '});'
        ]
    }),
    ...makeFreshCartUser('TC-CART-22'),
    makeRequest({
        name: '[TC-CART-21-Step1] Chua dang nhap goi POST /api/cart bi chan 401',
        urlPath: 'api/cart',
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-21', 'Unauthenticated POST rejected', [401])
    }),
    makeRequest({
        name: '[TC-CART-21-Step2] Co JWT token goi POST /api/cart thanh cong 200',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-21', 'Authenticated POST succeeds', [200])
    }),
    makeRequest({
        name: '[TC-CART-22-Step1] Them san pham thu 2 (id=2) vao gio',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 2, name: 'Samsung Galaxy S24 Ultra', price: 28000000, quantity: 1 },
        tests: statusTest('TC-CART-22', 'Add 2nd distinct item', [200])
    }),
    makeRequest({
        name: '[TC-CART-22-Step2] Them san pham thu 3 (id=4) vao gio',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 4, name: 'Tai nghe AirPods Pro 2', price: 6000000, quantity: 1 },
        tests: statusTest('TC-CART-22', 'Add 3rd distinct item', [200])
    }),
    makeRequest({
        name: '[TC-CART-22-Step3] Kiem tra GET /api/cart co du 3 san pham (id 1, 2, 4)',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-22', 'GET cart has 3 distinct items', [200]),
            'pm.test("[TC-CART-22] Contains 3 items", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    pm.expect(items.length).to.eql(3);',
            '});'
        ]
    }),

    // Security (23..31)
    makeRequest({
        name: '[TC-CART-23] GET /api/cart khong co header Authorization',
        method: 'GET',
        urlPath: 'api/cart',
        tests: statusTest('TC-CART-23', 'GET cart without JWT -> 401', [401])
    }),
    makeRequest({
        name: '[TC-CART-24] POST /api/cart khong co header Authorization',
        urlPath: 'api/cart',
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-24', 'POST cart without JWT -> 401', [401])
    }),
    makeRequest({
        name: '[TC-CART-25] GET /api/cart voi JWT Token gia mao / sai chu ky',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [{ key: 'Authorization', value: 'Bearer invalid.token.string' }],
        tests: statusTest('TC-CART-25', 'Invalid JWT rejected', [401, 403])
    }),
    makeRequest({
        name: '[TC-CART-26] POST /api/cart voi header Authorization thieu tien to Bearer',
        urlPath: 'api/cart',
        headers: [{ key: 'Authorization', value: '{{userToken}}' }],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-26', 'Missing Bearer prefix rejected', [401])
    }),
    makeRequest({
        name: '[TC-CART-27-Step1] SQL Injection qua truong name trong POST /api/cart',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: "' OR 1=1--", price: 30000000, quantity: 1 },
        tests: [...statusTest('TC-CART-27', 'SQLi name safe', [200, 400]), ...noSqlLeakTest('TC-CART-27')]
    }),
    makeRequest({
        name: '[TC-CART-27-Step2] Hau kiem GET /api/cart sau SQLi name (Audited)',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        tests: [...statusTest('TC-CART-27', 'GET cart after SQLi name', [200]), ...noSqlLeakTest('TC-CART-27')]
    }),
    makeRequest({
        name: '[TC-CART-28] SQL Injection qua truong id ("1 OR 1=1")',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: '1 OR 1=1', name: 'SP', price: 100000, quantity: 1 },
        tests: [...statusTest('TC-CART-28', 'SQLi id rejected', [400]), ...noSqlLeakTest('TC-CART-28')]
    }),
    makeRequest({
        name: '[TC-CART-29] Stored XSS qua truong name (Audited)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: '<script>alert(document.cookie)</script>', price: 30000000, quantity: 1 },
        tests: [...statusTest('TC-CART-29', 'XSS name handled safely', [200, 400]), ...jsonContentTypeTest('TC-CART-29')]
    }),
    makeRequest({
        name: '[TC-CART-30-Step1] Dang ky User B tach biet de kiem tra co lap gio hang (Audited)',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "userb_" + Date.now() + "@eshop.com");'],
        body: '{"name":"User B","email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: statusTest('TC-CART-30', 'Register User B', [200])
    }),
    makeRequest({
        name: '[TC-CART-30-Step2] Login User B lay userBToken',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: [
            ...statusTest('TC-CART-30', 'Login User B', [200]),
            'pm.environment.set("userBToken", pm.response.json().token);'
        ]
    }),
    makeRequest({
        name: '[TC-CART-30-Step3] User B goi GET /api/cart khong thay san pham cua User A',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('userBToken')],
        tests: [
            ...statusTest('TC-CART-30', 'User B GET cart returns 200', [200]),
            'pm.test("[TC-CART-30] User B cart is isolated (empty)", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    pm.expect(items).to.be.an("array").that.is.empty;',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-31] Admin JWT van truy cap duoc GET /api/cart',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-CART-31', 'Admin accesses personal cart', [200])
    }),

    // Schema (32..38)
    makeRequest({
        name: '[TC-CART-32] Schema Validation cho GET /api/cart (Audited)',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        tests: [
            ...statusTest('TC-CART-32', 'GET cart schema 200', [200]),
            ...jsonContentTypeTest('TC-CART-32'),
            'pm.test("[TC-CART-32] Items have valid types (id, name, price, quantity)", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    pm.expect(items).to.be.an("array").and.not.empty;',
            '    items.forEach(item => {',
            '        pm.expect(item.id).to.be.a("number");',
            '        pm.expect(item.name).to.be.a("string");',
            '        pm.expect(item.price).to.be.a("number");',
            '        pm.expect(item.quantity).to.be.a("number");',
            '    });',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-33] Schema Validation cho POST /api/cart (Audited)',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: [
            ...statusTest('TC-CART-33', 'POST cart schema 200', [200]),
            ...jsonContentTypeTest('TC-CART-33'),
            'pm.test("[TC-CART-33] JSON response valid and no sensitive fields leaked", () => {',
            '    const txt = pm.response.text();',
            '    pm.expect(pm.response.json()).to.be.an("object");',
            '    pm.expect(txt).to.not.match(/password|token/i);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-34] Thieu truong id khi goi POST /api/cart',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { name: 'iPhone 15 Pro Max', price: 30000000, quantity: 1 },
        tests: statusTest('TC-CART-34', 'Missing id rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-35] Thieu truong quantity khi goi POST /api/cart',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000 },
        tests: statusTest('TC-CART-35', 'Missing quantity rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-36] Thieu truong price khi goi POST /api/cart',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', quantity: 1 },
        tests: statusTest('TC-CART-36', 'Missing price rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-37] Gui body rong {} cho POST /api/cart',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: {},
        tests: statusTest('TC-CART-37', 'Empty body rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-38] Sai kieu du lieu quantity la chuoi "abc"',
        urlPath: 'api/cart',
        headers: [authHeader('userToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 'abc' },
        tests: statusTest('TC-CART-38', 'String quantity abc rejected', [400])
    }),

    // Extend (EXT-01..EXT-07)
    ...makeFreshCartUser('TC-CART-EXT'),
    makeRequest({
        name: '[TC-CART-EXT-01-Step1] Price Tampering gia mao price=1 cho san pham gia 30000000',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 1, name: 'iPhone 15 Pro Max', price: 1, quantity: 1 },
        tests: ['pm.test("[TC-CART-EXT-01] Request processed", () => { pm.expect([200, 400]).to.include(pm.response.code); });']
    }),
    makeRequest({
        name: '[TC-CART-EXT-01-Step2] Kiem tra GET /api/cart khong duoc luu gia gia mao 1',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-EXT-01', 'GET cart after price tampering', [200]),
            'pm.test("[TC-CART-EXT-01] Price must NOT be tampered to 1", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    const item = items.find(i => i.id === 1);',
            '    if (item) { pm.expect(item.price).to.eql(30000000); }',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-EXT-02] Them san pham id=99999 khong ton tai trong bang products',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 99999, name: 'Ghost Product', price: 50000, quantity: 1 },
        tests: statusTest('TC-CART-EXT-02', 'Non-existent product id 99999 rejected', [400, 404])
    }),
    makeRequest({
        name: '[TC-CART-EXT-03-Step1] Them sp id=2 (qty=2) truoc khi thu tru lui',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 2, name: 'Samsung Galaxy S24 Ultra', price: 28000000, quantity: 2 },
        tests: statusTest('TC-CART-EXT-03', 'Add initial qty=2', [200])
    }),
    makeRequest({
        name: '[TC-CART-EXT-03-Step2] Gui quantity=-1 de tru lui so luong trong gio',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 2, name: 'Samsung Galaxy S24 Ultra', price: 28000000, quantity: -1 },
        tests: statusTest('TC-CART-EXT-03', 'Negative subtraction rejected', [400])
    }),
    makeRequest({
        name: '[TC-CART-EXT-03-Step3] Xac nhan so luong id=2 van giu nguyen = 2',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-EXT-03', 'GET cart after negative attempt', [200]),
            'pm.test("[TC-CART-EXT-03] Quantity remained 2", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    const found = items.find(i => i.id === 2);',
            '    pm.expect(found, "Item id=2 should remain in cart").to.be.an("object");',
            '    pm.expect(found.quantity).to.eql(2);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-EXT-04-Step1] Bay cong chuoi JS: gui quantity dang string "2" cho sp id=2',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 2, name: 'Samsung Galaxy S24 Ultra', price: 28000000, quantity: '2' },
        tests: ['pm.test("[TC-CART-EXT-04] String quantity processed", () => { pm.expect([200, 400]).to.include(pm.response.code); });']
    }),
    makeRequest({
        name: '[TC-CART-EXT-04-Step2] Kiem tra GET /api/cart quantity phai la number (khong thanh "22")',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-EXT-04', 'GET cart after string quantity', [200]),
            'pm.test("[TC-CART-EXT-04] Quantity must be a number, never string concatenation", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    const item = items.find(i => i.id === 2);',
            '    pm.expect(item.quantity).to.be.a("number");',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-EXT-05-Step1] Them sp id=4 voi ten chuan',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 4, name: 'Tai nghe AirPods Pro 2', price: 6000000, quantity: 1 },
        tests: statusTest('TC-CART-EXT-05', 'Add id=4 standard name', [200])
    }),
    makeRequest({
        name: '[TC-CART-EXT-05-Step2] Them lai id=4 voi ten gia mao "Fake Name"',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        body: { id: 4, name: 'Fake Name', price: 6000000, quantity: 1 },
        tests: statusTest('TC-CART-EXT-05', 'Add id=4 with altered name', [200, 400])
    }),
    makeRequest({
        name: '[TC-CART-EXT-05-Step3] Kiem tra gop dung 1 dong cho id=4 va giu ten chuan',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('freshCartToken')],
        tests: [
            ...statusTest('TC-CART-EXT-05', 'GET cart consistency check', [200]),
            'pm.test("[TC-CART-EXT-05] Single merged row for id=4 with original name", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    const rows = items.filter(i => i.id === 4);',
            '    pm.expect(rows.length).to.eql(1);',
            '    pm.expect(rows[0].name).to.eql("Tai nghe AirPods Pro 2");',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CART-EXT-06] Tan cong JWT gia mao alg:none (eyJhbGciOiJub25lIn0...)',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [{ key: 'Authorization', value: 'Bearer eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBlc2hvcC5jb20iLCJyb2xlIjoiYWRtaW4ifQ.' }],
        tests: statusTest('TC-CART-EXT-06', 'Unsigned alg:none JWT rejected', [401, 403])
    }),
    makeRequest({
        name: '[TC-CART-EXT-07-Step1] Login lan 2 cung tai khoan freshCartEmail de lay token2',
        urlPath: 'api/login',
        body: '{"email":"{{freshCartEmail}}","password":"Password123!"}',
        tests: [
            ...statusTest('TC-CART-EXT-07', 'Second login succeeds', [200]),
            'pm.environment.set("tempUserToken", pm.response.json().token);'
        ]
    }),
    makeRequest({
        name: '[TC-CART-EXT-07-Step2] Kiem tra duy tri gio hang giua 2 phien login khac nhau',
        method: 'GET',
        urlPath: 'api/cart',
        headers: [authHeader('tempUserToken')],
        tests: [
            ...statusTest('TC-CART-EXT-07', 'GET cart on new login session', [200]),
            'pm.test("[TC-CART-EXT-07] Cart persists across login sessions for same user", () => {',
            '    const data = pm.response.json();',
            '    const items = Array.isArray(data) ? data : (data.items || data.cart || []);',
            '    pm.expect(items.length).to.be.above(0);',
            '});'
        ]
    })
];

// ============================================================
// 03. API 3 — POST/PUT/DELETE /api/categories (46 test cases)
// ============================================================
const api3Items = [
    // EP/BVA (01..14)
    makeRequest({
        name: '[TC-CAT-01] Tao danh muc moi hop le (Audited: key name + Admin JWT)',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.variables.set("catName", "Phu kien Gaming " + Date.now());'],
        body: '{"name":"{{catName}}"}',
        tests: [
            ...statusTest('TC-CAT-01', 'Create category with Admin JWT', [200, 201]),
            'if (pm.response.code < 300) { const j = pm.response.json(); if (j.id) pm.environment.set("tempCategoryId", j.id); }'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-02-Step1] Tao danh muc ten tieng Viet co dau UTF-8',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.environment.set("tempCatName", "Thiết bị đeo thông minh " + Date.now());'],
        body: '{"name":"{{tempCatName}}"}',
        tests: statusTest('TC-CAT-02', 'Create Vietnamese UTF-8 category', [200, 201])
    }),
    makeRequest({
        name: '[TC-CAT-02-Step2] Hau kiem GET /api/categories doi chieu UTF-8 (Audited)',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-02', 'GET categories', [200]),
            'pm.test("[TC-CAT-02] Vietnamese UTF-8 name preserved", () => {',
            '    pm.expect(pm.response.text()).to.include(pm.environment.get("tempCatName"));',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-03] Tao danh muc voi ten dai 1 ky tu (bien duoi)',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { name: 'A' },
        tests: statusTest('TC-CAT-03', 'Single char category name', [200, 201])
    }),
    makeRequest({
        name: '[TC-CAT-04] Tao danh muc voi ten rong ""',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { name: '' },
        tests: statusTest('TC-CAT-04', 'Empty category name rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-05] Tao danh muc voi ten qua dai 256 ky tu (Audited)',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.variables.set("longCat256", "C".repeat(256));'],
        body: '{"name":"{{longCat256}}"}',
        tests: [...statusTest('TC-CAT-05', '256-char category name rejected', [400]), ...noSqlLeakTest('TC-CAT-05')]
    }),
    makeRequest({
        name: '[TC-CAT-06-Step1] Tao danh muc trung ten seed Laptop',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { name: 'Laptop' },
        tests: statusTest('TC-CAT-06', 'Duplicate Laptop category rejected', [400, 409])
    }),
    makeRequest({
        name: '[TC-CAT-06-Step2] Kiem chung GET /api/categories chi co 1 dong Laptop (Audited)',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-06', 'GET categories', [200]),
            'pm.test("[TC-CAT-06] Only 1 Laptop category exists", () => {',
            '    const data = pm.response.json();',
            '    const arr = Array.isArray(data) ? data : (data.categories || []);',
            '    pm.expect(arr.filter(c => c.name === "Laptop").length).to.eql(1);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-07-Step1] Tao danh muc tam truoc khi PUT (Audited: khong sua seed id=1)',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.variables.set("tmpName", "TempPut_" + Date.now());'],
        body: '{"name":"{{tmpName}}"}',
        tests: [
            ...statusTest('TC-CAT-07', 'Create temp category for PUT', [200, 201]),
            'if (pm.response.code < 300 && pm.response.json().id) { pm.environment.set("tempCategoryId", pm.response.json().id); }'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-07-Step2] Cap nhat danh muc tam PUT /api/categories/{{tempCategoryId}}',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: 'Dien thoai thong minh Test' },
        tests: statusTest('TC-CAT-07', 'Update temp category', [200])
    }),
    makeRequest({
        name: '[TC-CAT-07-Step3] Hau kiem GET /api/categories xac nhan ten da cap nhat',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-07', 'GET categories verify PUT', [200]),
            'pm.test("[TC-CAT-07] Updated name appears in list", () => {',
            '    const id = Number(pm.environment.get("tempCategoryId"));',
            '    const data = pm.response.json();',
            '    const arr = Array.isArray(data) ? data : (data.categories || []);',
            '    const found = arr.find(c => c.id === id);',
            '    pm.expect(found && found.name).to.eql("Dien thoai thong minh Test");',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-08] Cap nhat danh muc tam voi ten rong ""',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: '' },
        tests: statusTest('TC-CAT-08', 'PUT empty name rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-09] Cap nhat danh muc voi :id khong ton tai (999)',
        method: 'PUT',
        urlPath: 'api/categories/999',
        headers: [authHeader('adminToken')],
        body: { name: 'Unknown' },
        tests: statusTest('TC-CAT-09', 'PUT non-existent 999 -> 404', [404])
    }),
    makeRequest({
        name: '[TC-CAT-10] Cap nhat danh muc voi :id am (-1)',
        method: 'PUT',
        urlPath: 'api/categories/-1',
        headers: [authHeader('adminToken')],
        body: { name: 'Negative ID' },
        tests: statusTest('TC-CAT-10', 'PUT negative id -> 400/404', [400, 404])
    }),
    makeRequest({
        name: '[TC-CAT-11] Cap nhat danh muc voi :id khong phai so (abc)',
        method: 'PUT',
        urlPath: 'api/categories/abc',
        headers: [authHeader('adminToken')],
        body: { name: 'String ID' },
        tests: statusTest('TC-CAT-11', 'PUT non-numeric id -> 400', [400, 404])
    }),
    makeRequest({
        name: '[TC-CAT-12-Step1] Xoa danh muc tam DELETE /api/categories/{{tempCategoryId}} (Audited)',
        method: 'DELETE',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-CAT-12', 'Delete temp category', [200])
    }),
    makeRequest({
        name: '[TC-CAT-12-Step2] Hau kiem GET /api/categories xac nhan da xoa',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-12', 'GET categories after DELETE', [200]),
            'pm.test("[TC-CAT-12] Deleted tempCategoryId no longer exists", () => {',
            '    const id = Number(pm.environment.get("tempCategoryId"));',
            '    const data = pm.response.json();',
            '    const arr = Array.isArray(data) ? data : (data.categories || []);',
            '    pm.expect(arr.find(c => c.id === id)).to.be.undefined;',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-13] Xoa danh muc khong ton tai (9999)',
        method: 'DELETE',
        urlPath: 'api/categories/9999',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-CAT-13', 'DELETE non-existent 9999 -> 404', [404])
    }),
    makeRequest({
        name: '[TC-CAT-14] Xoa danh muc voi :id = 0',
        method: 'DELETE',
        urlPath: 'api/categories/0',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-CAT-14', 'DELETE id=0 -> 400/404', [400, 404])
    }),

    // State & CRUD Lifecycle (15..22)
    makeRequest({
        name: '[TC-CAT-15-Step1] Vong doi CRUD: POST tao moi',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.variables.set("crudName", "Lifecycle_" + Date.now());'],
        body: '{"name":"{{crudName}}"}',
        tests: [
            ...statusTest('TC-CAT-15', 'CRUD Step 1 POST', [200, 201]),
            'if (pm.response.code < 300 && pm.response.json().id) { pm.environment.set("tempCategoryId", pm.response.json().id); }'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-15-Step2] Vong doi CRUD: PUT cap nhat',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: 'Lifecycle_Updated' },
        tests: statusTest('TC-CAT-15', 'CRUD Step 2 PUT', [200])
    }),
    makeRequest({
        name: '[TC-CAT-15-Step3] Vong doi CRUD: DELETE xoa',
        method: 'DELETE',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-CAT-15', 'CRUD Step 3 DELETE', [200])
    }),
    makeRequest({
        name: '[TC-CAT-15-Step4] Vong doi CRUD: GET xac nhan khong con',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-15', 'CRUD Step 4 GET', [200]),
            'pm.test("[TC-CAT-15] Deleted category absent from GET", () => {',
            '    const id = Number(pm.environment.get("tempCategoryId"));',
            '    const data = pm.response.json();',
            '    const arr = Array.isArray(data) ? data : (data.categories || []);',
            '    pm.expect(arr.find(c => c.id === id)).to.be.undefined;',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-16] Double Delete: xoa lan 2 cung :id da xoa phai tra 404',
        method: 'DELETE',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-CAT-16', 'Second DELETE returns 404', [404])
    }),
    makeRequest({
        name: '[TC-CAT-17] Cap nhat danh muc sau khi da bi xoa phai tra 404',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: 'AfterDelete' },
        tests: statusTest('TC-CAT-17', 'PUT on deleted category returns 404', [404])
    }),
    makeRequest({
        name: '[TC-CAT-18-Step1] Tao danh muc "Audio" kiem tra PUT that bai giu ten cu',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.environment.set("tempCatName", "Audio_" + Date.now());'],
        body: '{"name":"{{tempCatName}}"}',
        tests: [
            ...statusTest('TC-CAT-18', 'Create Audio category', [200, 201]),
            'if (pm.response.code < 300 && pm.response.json().id) { pm.environment.set("tempCategoryId", pm.response.json().id); }'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-18-Step2] PUT ten rong "" that bai',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: '' },
        tests: statusTest('TC-CAT-18', 'Invalid PUT rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-18-Step3] GET xac nhan ten van giu nguyen',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-18', 'GET verify unchanged', [200]),
            'pm.test("[TC-CAT-18] Original name preserved", () => {',
            '    const id = Number(pm.environment.get("tempCategoryId"));',
            '    const data = pm.response.json();',
            '    const arr = Array.isArray(data) ? data : (data.categories || []);',
            '    const found = arr.find(c => c.id === id);',
            '    pm.expect(found, "Original category should exist").to.be.an("object");',
            '    pm.expect(found.name).to.eql(pm.environment.get("tempCatName"));',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-19-Step1] Tao danh muc "Camera" lay oldId',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.environment.set("tempCatName", "Camera_" + Date.now());'],
        body: '{"name":"{{tempCatName}}"}',
        tests: [
            ...statusTest('TC-CAT-19', 'Create Camera', [200, 201]),
            'if (pm.response.code < 300 && pm.response.json().id) { pm.environment.set("recreateOldId", pm.response.json().id); }'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-19-Step2] Xoa Camera',
        method: 'DELETE',
        urlPath: 'api/categories/{{recreateOldId}}',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-CAT-19', 'Delete Camera', [200])
    }),
    makeRequest({
        name: '[TC-CAT-19-Step3] Tao lai Camera sau khi xoa kiem tra newId !== oldId (Audited)',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: '{"name":"{{tempCatName}}"}',
        tests: [
            ...statusTest('TC-CAT-19', 'Recreate Camera', [200, 201]),
            'pm.test("[TC-CAT-19] newId !== oldId", () => {',
            '    const newId = pm.response.json().id;',
            '    pm.expect(String(newId)).to.not.eql(String(pm.environment.get("recreateOldId")));',
            '    pm.environment.set("tempCategoryId", newId);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-20-Step1] Snapshot GET /api/categories truoc khi PUT (Audited)',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-20', 'Snapshot before PUT', [200]),
            'const snapData = pm.response.json();',
            'const snapArr = Array.isArray(snapData) ? snapData : (snapData.categories || []);',
            'pm.environment.set("snapshotCount", snapArr.length);'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-20-Step2] PUT doi ten tempCategoryId',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: 'IsolatedUpdated' },
        tests: statusTest('TC-CAT-20', 'Isolated PUT', [200])
    }),
    makeRequest({
        name: '[TC-CAT-20-Step3] GET kiem tra cac danh muc khac (id=1,2,3) khong bi anh huong',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-20', 'Verify other categories unchanged', [200]),
            'pm.test("[TC-CAT-20] Seeded categories 1,2,3 untouched", () => {',
            '    const data = pm.response.json();',
            '    const arr = Array.isArray(data) ? data : (data.categories || []);',
            '    pm.expect(arr.length).to.eql(Number(pm.environment.get("snapshotCount")));',
            '    const cat1 = arr.find(c => c.id === 1);',
            '    const cat2 = arr.find(c => c.id === 2);',
            '    pm.expect(cat1 && cat1.name).to.eql("Điện thoại");',
            '    pm.expect(cat2 && cat2.name).to.eql("Laptop");',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-21-Step1] Ghi nhan so luong truoc khi POST {}',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-21', 'Count before invalid POST', [200]),
            'const d = pm.response.json(); pm.environment.set("snapshotCount", (Array.isArray(d) ? d : (d.categories || [])).length);'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-21-Step2] Gui POST {} that bai',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: {},
        tests: statusTest('TC-CAT-21', 'Empty POST rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-21-Step3] GET xac nhan khong sinh ban ghi rac',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-21', 'Count unchanged after failed POST', [200]),
            'pm.test("[TC-CAT-21] No orphan row created", () => {',
            '    const d = pm.response.json();',
            '    const len = (Array.isArray(d) ? d : (d.categories || [])).length;',
            '    pm.expect(len).to.eql(Number(pm.environment.get("snapshotCount")));',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-22-Step1] Xoa danh muc seed id=1 dang co san pham tham chieu (Audited)',
        method: 'DELETE',
        urlPath: 'api/categories/1',
        headers: [authHeader('adminToken')],
        tests: statusTest('TC-CAT-22', 'Delete category in-use blocked', [400, 409])
    }),
    makeRequest({
        name: '[TC-CAT-22-Step2] Kiem tra GET /api/products van toan ven sau lenh xoa',
        method: 'GET',
        urlPath: 'api/products',
        tests: statusTest('TC-CAT-22', 'Products endpoint healthy', [200])
    }),

    // Security & RBAC (23..32)
    makeRequest({
        name: '[TC-CAT-23] Goi POST /api/categories khong co JWT Token',
        urlPath: 'api/categories',
        body: { name: 'NoAuth' },
        tests: statusTest('TC-CAT-23', 'POST categories without JWT -> 401', [401])
    }),
    makeRequest({
        name: '[TC-CAT-24] Goi PUT /api/categories/1 khong co JWT Token',
        method: 'PUT',
        urlPath: 'api/categories/1',
        body: { name: 'NoAuth' },
        tests: statusTest('TC-CAT-24', 'PUT categories without JWT -> 401', [401])
    }),
    makeRequest({
        name: '[TC-CAT-25] Goi DELETE /api/categories/1 khong co JWT Token',
        method: 'DELETE',
        urlPath: 'api/categories/1',
        tests: statusTest('TC-CAT-25', 'DELETE categories without JWT -> 401', [401])
    }),
    makeRequest({
        name: '[TC-CAT-26] Dung User JWT (role=user) goi POST /api/categories phai bi chan 403',
        urlPath: 'api/categories',
        headers: [authHeader('userToken')],
        body: { name: 'UserHack' },
        tests: statusTest('TC-CAT-26', 'Normal user POST category blocked 403', [403])
    }),
    makeRequest({
        name: '[TC-CAT-27] Goi POST /api/categories voi JWT Token sai chu ky',
        urlPath: 'api/categories',
        headers: [{ key: 'Authorization', value: 'Bearer fake.jwt.token' }],
        body: { name: 'FakeJWT' },
        tests: statusTest('TC-CAT-27', 'Fake JWT rejected', [401, 403])
    }),
    makeRequest({
        name: '[TC-CAT-28-Step1] SQL Injection trong name cua POST /api/categories',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { name: "Cat'); DROP TABLE categories;--" },
        tests: [...statusTest('TC-CAT-28', 'SQLi DROP TABLE safe', [200, 400]), ...noSqlLeakTest('TC-CAT-28')]
    }),
    makeRequest({
        name: '[TC-CAT-28-Step2] Hau kiem GET /api/categories bang khong bi DROP (Audited)',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-28', 'Categories table intact', [200]),
            'pm.test("[TC-CAT-28] Seeded categories still exist", () => { pm.expect(pm.response.text()).to.include("Laptop"); });'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-29-Step1] SQL Injection DELETE /api/categories/1 OR 1=1',
        method: 'DELETE',
        urlPath: 'api/categories/1 OR 1=1',
        headers: [authHeader('adminToken')],
        tests: [...statusTest('TC-CAT-29', 'SQLi DELETE OR 1=1 rejected', [400, 404]), ...noSqlLeakTest('TC-CAT-29')]
    }),
    makeRequest({
        name: '[TC-CAT-29-Step2] Hau kiem GET /api/categories khong bi xoa sach bang (Audited)',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-29', 'GET verify not mass-deleted', [200]),
            'pm.test("[TC-CAT-29] Seeded categories 1,2,3 intact", () => {',
            '    const d = pm.response.json();',
            '    const arr = Array.isArray(d) ? d : (d.categories || []);',
            '    pm.expect(arr.length).to.be.at.least(3);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-30-Step1] SQL Injection PUT /api/categories/1\' OR \'1\'=\'1',
        method: 'PUT',
        urlPath: "api/categories/1' OR '1'='1",
        headers: [authHeader('adminToken')],
        body: { name: 'Hacked' },
        tests: [...statusTest('TC-CAT-30', 'SQLi PUT rejected', [400, 404]), ...noSqlLeakTest('TC-CAT-30')]
    }),
    makeRequest({
        name: '[TC-CAT-30-Step2] Hau kiem GET /api/categories khong bi doi ten hang loat (Audited)',
        method: 'GET',
        urlPath: 'api/categories',
        tests: [
            ...statusTest('TC-CAT-30', 'GET verify not mass-updated', [200]),
            'pm.test("[TC-CAT-30] Seeded category 3 still Phu kien and none Hacked", () => {',
            '    const d = pm.response.json();',
            '    const arr = Array.isArray(d) ? d : (d.categories || []);',
            '    const cat3 = arr.find(c => c.id === 3);',
            '    pm.expect(cat3, "Category 3 should exist").to.be.an("object");',
            '    pm.expect(cat3.name).to.eql("Phụ kiện");',
            '    pm.expect(arr.find(c => c.name === "Hacked")).to.be.undefined;',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-31] Stored XSS qua name cua POST /api/categories (Audited)',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { name: '<script>alert(1)</script>' },
        tests: [...statusTest('TC-CAT-31', 'XSS category handled safely', [200, 400]), ...jsonContentTypeTest('TC-CAT-31')]
    }),
    makeRequest({
        name: '[TC-CAT-32] Goi POST /api/categories bang Admin JWT hop le',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.variables.set("admCat", "AdminValid_" + Date.now());'],
        body: '{"name":"{{admCat}}"}',
        tests: statusTest('TC-CAT-32', 'Admin POST category succeeds', [200, 201])
    }),

    // Schema (33..39)
    makeRequest({
        name: '[TC-CAT-33] Schema Validation cho POST /api/categories (Audited)',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.variables.set("schCat", "SchemaCat_" + Date.now());'],
        body: '{"name":"{{schCat}}"}',
        tests: [
            ...statusTest('TC-CAT-33', 'POST category schema', [200, 201]),
            ...jsonContentTypeTest('TC-CAT-33'),
            'pm.test("[TC-CAT-33] Response contains id (number)", () => {',
            '    const json = pm.response.json();',
            '    pm.expect(json.id).to.be.a("number");',
            '    pm.environment.set("tempCategoryId", json.id);',
            '});'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-34] Schema Validation cho PUT /api/categories/:id (Audited)',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: 'Updated Cat' },
        tests: [
            ...statusTest('TC-CAT-34', 'PUT category schema', [200]),
            ...jsonContentTypeTest('TC-CAT-34'),
            'pm.test("[TC-CAT-34] Response is JSON object", () => { pm.expect(pm.response.json()).to.be.an("object"); });'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-35] Schema Validation cho DELETE /api/categories/:id',
        method: 'DELETE',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        tests: [
            ...statusTest('TC-CAT-35', 'DELETE category schema', [200]),
            ...jsonContentTypeTest('TC-CAT-35')
        ]
    }),
    makeRequest({
        name: '[TC-CAT-36] Thieu truong name khi goi POST /api/categories',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { description: 'No name' },
        tests: statusTest('TC-CAT-36', 'Missing name rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-37] Gui body rong {} cho PUT /api/categories/2',
        method: 'PUT',
        urlPath: 'api/categories/2',
        headers: [authHeader('adminToken')],
        body: {},
        tests: statusTest('TC-CAT-37', 'PUT empty body rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-38] Sai kieu du lieu name la so 12345',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { name: 12345 },
        tests: statusTest('TC-CAT-38', 'Numeric name rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-39] Gui JSON cu phap loi cho POST /api/categories (Audited)',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken'), { key: 'Content-Type', value: 'application/json' }],
        body: '{"name":"Broken"',
        tests: [
            ...statusTest('TC-CAT-39', 'Malformed JSON -> 400', [400]),
            'pm.test("[TC-CAT-39] Does not leak server paths", () => {',
            '    pm.expect(pm.response.text()).to.not.match(/C:\\\\|\\/eshop-sut|node_modules/i);',
            '});'
        ]
    }),

    // Extend (EXT-01..EXT-07)
    makeRequest({
        name: '[TC-CAT-EXT-01] RBAC tren PUT /api/categories/1 bang User JWT (role=user)',
        method: 'PUT',
        urlPath: 'api/categories/1',
        headers: [authHeader('userToken')],
        body: { name: 'UserEdited' },
        tests: statusTest('TC-CAT-EXT-01', 'Normal user PUT category blocked 403', [403])
    }),
    makeRequest({
        name: '[TC-CAT-EXT-02] RBAC tren DELETE /api/categories/2 bang User JWT (role=user)',
        method: 'DELETE',
        urlPath: 'api/categories/2',
        headers: [authHeader('userToken')],
        tests: statusTest('TC-CAT-EXT-02', 'Normal user DELETE category blocked 403', [403])
    }),
    makeRequest({
        name: '[TC-CAT-EXT-03] Tao danh muc voi ten chi toan khoang trang ("    ")',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { name: '    ' },
        tests: statusTest('TC-CAT-EXT-03', 'Whitespace-only category name rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-EXT-04-Step1] Tao danh muc tam de test PUT whitespace-only',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        preRequest: ['pm.variables.set("ext04Name", "Ext04_" + Date.now());'],
        body: '{"name":"{{ext04Name}}"}',
        tests: [
            ...statusTest('TC-CAT-EXT-04', 'Create temp category', [200, 201]),
            'if (pm.response.code < 300 && pm.response.json().id) { pm.environment.set("tempCategoryId", pm.response.json().id); }'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-EXT-04-Step2] PUT danh muc voi ten chi toan khoang trang ("   ")',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: '   ' },
        tests: statusTest('TC-CAT-EXT-04', 'PUT whitespace-only name rejected', [400])
    }),
    makeRequest({
        name: '[TC-CAT-EXT-05] Trung ten khac hoa thuong va khoang trang (" laptop ")',
        urlPath: 'api/categories',
        headers: [authHeader('adminToken')],
        body: { name: ' laptop ' },
        tests: statusTest('TC-CAT-EXT-05', 'Case/space duplicate category rejected', [400, 409])
    }),
    makeRequest({
        name: '[TC-CAT-EXT-06] Bypass XSS bang <svg/onload=alert(1)> tren PUT /api/categories/:id',
        method: 'PUT',
        urlPath: 'api/categories/{{tempCategoryId}}',
        headers: [authHeader('adminToken')],
        body: { name: '<svg/onload=alert(1)>' },
        tests: [...statusTest('TC-CAT-EXT-06', 'SVG onload XSS handled safely', [200, 400]), ...jsonContentTypeTest('TC-CAT-EXT-06')]
    }),
    makeRequest({
        name: '[TC-CAT-EXT-07-Step1] Cross-Pool: dang ky user kem role=admin',
        urlPath: 'api/register',
        preRequest: ['pm.environment.set("tempUserEmail", "crosspool_" + Date.now() + "@eshop.com");'],
        body: '{"name":"CrossPool","email":"{{tempUserEmail}}","password":"Password123!","role":"admin"}',
        tests: statusTest('TC-CAT-EXT-07', 'Register with role=admin', [200, 400])
    }),
    makeRequest({
        name: '[TC-CAT-EXT-07-Step2] Cross-Pool: login lay JWT cua user vua tao',
        urlPath: 'api/login',
        body: '{"email":"{{tempUserEmail}}","password":"Password123!"}',
        tests: [
            'if (pm.response.code === 200) { pm.environment.set("tempUserToken", pm.response.json().token); }',
            'pm.test("[TC-CAT-EXT-07] Login step", () => { pm.expect([200, 400, 401]).to.include(pm.response.code); });'
        ]
    }),
    makeRequest({
        name: '[TC-CAT-EXT-07-Step3] Cross-Pool: dung JWT do goi POST /api/categories phai bi chan 403',
        urlPath: 'api/categories',
        headers: [authHeader('tempUserToken')],
        body: { name: 'CrossPoolAdminHack' },
        tests: statusTest('TC-CAT-EXT-07', 'Mass-assigned token blocked from creating category (403)', [401, 403])
    })
];

// ============================================================
// Build Postman v2.1 Collection JSON
// ============================================================
const collection = {
    info: {
        _postman_id: '23120244-hw06-eshop-m2-collection',
        name: 'EShop_HW06_23120244',
        description: 'Complete Postman Collection for HW06-AI (Role M2, Student ID 23120244) covering all 136 audited & extended test cases across API 1 (Register), API 2 (Cart), and API 3 (Categories).',
        schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
    },
    event: [
        makeEvent('prerequest', [
            '// Mandatory Student ID header for HW06 Anti-AI-Cheat verification',
            'const studentId = pm.environment.get("studentId") || "23120244";',
            'pm.request.headers.upsert({',
            '    key: "X-Student-Id",',
            '    value: studentId',
            '});'
        ])
    ],
    item: [
        setupFolder,
        { name: '01_API1_Register (45 Test Cases)', item: api1Items },
        { name: '02_API2_Cart (45 Test Cases)', item: api2Items },
        { name: '03_API3_Categories (46 Test Cases)', item: api3Items }
    ]
};

const outPath = path.join(__dirname, 'EShop_HW06_23120244.postman_collection.json');
fs.writeFileSync(outPath, JSON.stringify(collection, null, 2), 'utf-8');
console.log(`Generated ${outPath}`);
console.log(`Setup requests: ${setupFolder.item.length}`);
console.log(`API 1 requests: ${api1Items.length}`);
console.log(`API 2 requests: ${api2Items.length}`);
console.log(`API 3 requests: ${api3Items.length}`);
console.log(`Total requests: ${setupFolder.item.length + api1Items.length + api2Items.length + api3Items.length}`);
