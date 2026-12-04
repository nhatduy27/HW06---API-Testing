import json
import re
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
NEWMAN_JSON = ROOT / "eshop-sut" / "reports" / "newman" / "newman-result.json"
SECTIONS_DIR = ROOT / "eshop-sut" / "reports" / "sections"
OUT_XLSX = ROOT / "test-cases" / "HW06_M2_TestCases_Summary.xlsx"

BUG_MAP = {
    "TC-REG-03": "BUG-01", "TC-REG-04": "BUG-01", "TC-REG-26": "BUG-01",
    "TC-REG-35": "BUG-01", "TC-REG-36": "BUG-01", "TC-REG-37": "BUG-01", "TC-REG-EXT-05": "BUG-01",
    "TC-REG-05": "BUG-02", "TC-REG-06": "BUG-02", "TC-REG-07": "BUG-02",
    "TC-REG-08": "BUG-02", "TC-REG-22": "BUG-02", "TC-REG-33": "BUG-02",
    "TC-REG-09": "BUG-03", "TC-REG-11": "BUG-03", "TC-REG-12": "BUG-03", "TC-REG-13": "BUG-03",
    "TC-REG-14": "BUG-03", "TC-REG-19": "BUG-03", "TC-REG-34": "BUG-03", "TC-REG-EXT-04": "BUG-03",
    "TC-REG-17": "BUG-04", "TC-REG-20": "BUG-04", "TC-REG-30": "BUG-04", "TC-REG-EXT-02": "BUG-04",
    "TC-REG-EXT-01": "BUG-05", "TC-CAT-EXT-07": "BUG-05",
    "TC-REG-38": "BUG-06", "TC-CAT-39": "BUG-06",
    "TC-CART-03": "BUG-07", "TC-CART-04": "BUG-07", "TC-CART-05": "BUG-07", "TC-CART-06": "BUG-07",
    "TC-CART-07": "BUG-07", "TC-CART-08": "BUG-07", "TC-CART-09": "BUG-07", "TC-CART-10": "BUG-07",
    "TC-CART-14": "BUG-07", "TC-CART-20": "BUG-07", "TC-CART-28": "BUG-07", "TC-CART-32": "BUG-07",
    "TC-CART-34": "BUG-07", "TC-CART-35": "BUG-07", "TC-CART-36": "BUG-07", "TC-CART-37": "BUG-07",
    "TC-CART-38": "BUG-07", "TC-CART-EXT-02": "BUG-07", "TC-CART-EXT-03": "BUG-07",
    "TC-CART-EXT-01": "BUG-08",
    "TC-CART-16": "BUG-09", "TC-CART-EXT-05": "BUG-09",
    "TC-CART-17": "BUG-10",
    "TC-CAT-26": "BUG-11", "TC-CAT-EXT-01": "BUG-11", "TC-CAT-EXT-02": "BUG-11",
    "TC-CAT-04": "BUG-12", "TC-CAT-05": "BUG-12", "TC-CAT-06": "BUG-12", "TC-CAT-08": "BUG-12",
    "TC-CAT-09": "BUG-12", "TC-CAT-10": "BUG-12", "TC-CAT-11": "BUG-12", "TC-CAT-13": "BUG-12",
    "TC-CAT-14": "BUG-12", "TC-CAT-16": "BUG-12", "TC-CAT-17": "BUG-12", "TC-CAT-18": "BUG-12",
    "TC-CAT-21": "BUG-12", "TC-CAT-22": "BUG-12", "TC-CAT-29": "BUG-12", "TC-CAT-30": "BUG-12",
    "TC-CAT-36": "BUG-12", "TC-CAT-37": "BUG-12", "TC-CAT-38": "BUG-12",
    "TC-CAT-EXT-03": "BUG-12", "TC-CAT-EXT-04": "BUG-12", "TC-CAT-EXT-05": "BUG-12",
}


def load_newman_results():
    data = json.loads(NEWMAN_JSON.read_text(encoding="utf-8"))
    failures_by_id = {}
    for f in data["run"]["failures"]:
        m = re.search(r"\[(TC-[A-Z0-9-]+?)(?:-Step\d+)?\]", f["source"]["name"])
        if m:
            tc_id = m.group(1)
            msg = f"{f['error'].get('test', '')}: {f['error'].get('message', '')}"
            failures_by_id.setdefault(tc_id, []).append(msg)

    codes_by_id = {}
    for ex in data["run"]["executions"]:
        m = re.search(r"\[(TC-[A-Z0-9-]+?)(?:-Step\d+)?\]", ex["item"]["name"])
        if m and ex.get("response"):
            tc_id = m.group(1)
            codes_by_id.setdefault(tc_id, []).append(str(ex["response"]["code"]))

    return failures_by_id, codes_by_id


def parse_section_tables(md_path, prefix):
    text = md_path.read_text(encoding="utf-8")
    cases = {}
    audit_map = {}
    current_sub = ""

    for line in text.splitlines():
        if line.startswith("#### 2.1.1") or line.startswith("#### 3.1.1") or line.startswith("#### 4.1.1"):
            current_sub = "EP / BVA"
        elif line.startswith("#### 2.1.2") or line.startswith("#### 3.1.2") or line.startswith("#### 4.1.2"):
            current_sub = "State Transition"
        elif line.startswith("#### 2.1.3") or line.startswith("#### 3.1.3") or line.startswith("#### 4.1.3"):
            current_sub = "Security (SEC-01..07)"
        elif line.startswith("#### 2.1.4") or line.startswith("#### 3.1.4") or line.startswith("#### 4.1.4"):
            current_sub = "Schema Validation"
        elif "Mở Rộng Kịch Bản Thủ Công" in line:
            current_sub = "Extend (Manual)"

        if not line.startswith("|"):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) < 3:
            continue
        first = cols[0].replace("**", "").strip()
        if first.startswith(prefix):
            if "-EXT-" in first:
                cases[first] = {
                    "id": first,
                    "source": "Manual (Extend)",
                    "technique": cols[2].replace("`", ""),
                    "title": cols[1].replace("**", ""),
                    "input": cols[3].replace("`", ""),
                    "expected": cols[4].replace("`", ""),
                    "audit": "MANUAL",
                }
            elif len(cols) >= 5:
                cases[first] = {
                    "id": first,
                    "source": "AI Generated",
                    "technique": current_sub,
                    "title": cols[1].replace("**", ""),
                    "input": cols[3].replace("`", ""),
                    "expected": cols[4].replace("`", ""),
                    "audit": "VALID",
                }
            elif len(cols) == 3 and cols[1].replace("`", "") in ("VALID", "INVALID", "INCOMPLETE"):
                audit_map[first] = (cols[1].replace("`", ""), cols[2].replace("`", ""))

        # Handle range audit rows like **TC-REG-26** – **TC-REG-31**
        range_m = re.match(rf"({re.escape(prefix)}-\d+)\s*[–-]\s*({re.escape(prefix)}-\d+)", first)
        if range_m and len(cols) == 3:
            label = cols[1].replace("`", "")
            note = cols[2].replace("`", "")
            s_num = int(range_m.group(1).split("-")[-1])
            e_num = int(range_m.group(2).split("-")[-1])
            for n in range(s_num, e_num + 1):
                audit_map[f"{prefix}-{n:02d}"] = (label, note)

    for tc_id, (label, note) in audit_map.items():
        if tc_id in cases:
            cases[tc_id]["audit"] = label
            if label != "VALID":
                cases[tc_id]["expected"] = f"{cases[tc_id]['expected']} [Audit: {note}]"

    return list(cases.values())


def col_letter(idx):
    s = ""
    while idx > 0:
        idx, rem = divmod(idx - 1, 26)
        s = chr(65 + rem) + s
    return s


def build_sheet_xml(rows, col_widths, style_fn=None):
    lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
        '<cols>',
    ]
    for i, w in enumerate(col_widths, 1):
        lines.append(f'<col min="{i}" max="{i}" width="{w}" customWidth="1"/>')
    lines.append('</cols><sheetData>')

    for r_idx, row in enumerate(rows, 1):
        lines.append(f'<row r="{r_idx}">')
        for c_idx, val in enumerate(row, 1):
            ref = f"{col_letter(c_idx)}{r_idx}"
            s_idx = style_fn(r_idx, c_idx, val, row) if style_fn else 0
            if isinstance(val, (int, float)) and not isinstance(val, bool):
                lines.append(f'<c r="{ref}" s="{s_idx}"><v>{val}</v></c>')
            else:
                txt = escape(str(val if val is not None else ""))
                lines.append(f'<c r="{ref}" s="{s_idx}" t="inlineStr"><is><t>{txt}</t></is></c>')
        lines.append('</row>')

    lines.append('</sheetData></worksheet>')
    return "".join(lines)


def write_xlsx(out_path, sheets):
    styles_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="4">
    <font><sz val="10"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF0F5132"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF842029"/><name val="Calibri"/></font>
  </fonts>
  <fills count="5">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0969DA"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD1E7DD"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8D7DA"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFD1D5DB"/></left>
      <right style="thin"><color rgb="FFD1D5DB"/></right>
      <top style="thin"><color rgb="FFD1D5DB"/></top>
      <bottom style="thin"><color rgb="FFD1D5DB"/></bottom>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="5">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top" wrapText="1"/></xf>
  </cellXfs>
</styleSheet>"""

    content_types = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
        '<Default Extension="xml" ContentType="application/xml"/>',
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
    ]
    wb_sheets = []
    wb_rels = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
        '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
    ]
    for idx, (name, _, _, _) in enumerate(sheets, 1):
        content_types.append(f'<Override PartName="/xl/worksheets/sheet{idx}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>')
        wb_sheets.append(f'<sheet name="{escape(name)}" sheetId="{idx}" r:id="rId{idx}"/>')
        wb_rels.append(f'<Relationship Id="rId{idx}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{idx}.xml"/>')

    content_types.append('</Types>')
    wb_rels.append('</Relationships>')

    workbook_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        f'<sheets>{"".join(wb_sheets)}</sheets></workbook>'
    )
    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        '</Relationships>'
    )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", "".join(content_types))
        zf.writestr("_rels/.rels", root_rels)
        zf.writestr("xl/workbook.xml", workbook_xml)
        zf.writestr("xl/_rels/workbook.xml.rels", "".join(wb_rels))
        zf.writestr("xl/styles.xml", styles_xml)
        for idx, (_, rows, widths, style_fn) in enumerate(sheets, 1):
            zf.writestr(f"xl/worksheets/sheet{idx}.xml", build_sheet_xml(rows, widths, style_fn))


def enrich_rows(cases, api_label, failures_by_id, codes_by_id):
    header = [
        "Test ID", "API", "Source", "Technique", "Audit Label",
        "Test Case Title", "Input / Payload", "Expected Result",
        "Observed HTTP Status", "Actual Result / Failure Detail",
        "Execution Status", "Bug ID"
    ]
    rows = [header]
    passed = 0
    failed = 0
    for c in cases:
        tc_id = c["id"]
        fails = failures_by_id.get(tc_id, [])
        codes = "/".join(codes_by_id.get(tc_id, [])) or "N/A"
        status = "FAIL" if fails else "PASS"
        if status == "PASS":
            passed += 1
            actual = f"Passed all assertions (HTTP {codes})"
            bug_id = ""
        else:
            failed += 1
            actual = " | ".join(fails)
            bug_id = BUG_MAP.get(tc_id, "")
        rows.append([
            tc_id, api_label, c["source"], c["technique"], c["audit"],
            c["title"], c["input"], c["expected"], codes, actual, status, bug_id
        ])
    return rows, passed, failed


def detail_style(r_idx, c_idx, val, _row):
    if r_idx == 1:
        return 1
    if c_idx == 11:
        return 2 if val == "PASS" else 3
    if c_idx in (1, 5, 9, 12):
        return 4
    return 0


def summary_style(r_idx, _c_idx, _val, _row):
    return 1 if r_idx == 1 else 0


def main():
    failures_by_id, codes_by_id = load_newman_results()
    api1 = parse_section_tables(SECTIONS_DIR / "02-api1-register.md", "TC-REG")
    api2 = parse_section_tables(SECTIONS_DIR / "03-api2-cart.md", "TC-CART")
    api3 = parse_section_tables(SECTIONS_DIR / "04-api3-categories.md", "TC-CAT")

    rows1, p1, f1 = enrich_rows(api1, "API 1: POST /api/register", failures_by_id, codes_by_id)
    rows2, p2, f2 = enrich_rows(api2, "API 2: POST/GET /api/cart", failures_by_id, codes_by_id)
    rows3, p3, f3 = enrich_rows(api3, "API 3: POST/PUT/DELETE /api/categories", failures_by_id, codes_by_id)

    summary_rows = [
        ["API / Feature", "AI Generated", "Audit VALID", "Audit INVALID", "Audit INCOMPLETE", "Fixed in Audit", "Extended (Manual)", "Total Executed", "PASS", "FAIL", "Pass Rate (%)", "Genuine Bugs"],
        ["API 1: POST /api/register (FR-01)", 38, 24, 5, 9, 14, 7, len(api1), p1, f1, round(p1 * 100 / len(api1), 1), 6],
        ["API 2: POST/GET /api/cart (FR-07)", 38, 23, 6, 9, 15, 7, len(api2), p2, f2, round(p2 * 100 / len(api2), 1), 4],
        ["API 3: POST/PUT/DELETE /api/categories (FR-14)", 39, 23, 6, 10, 16, 7, len(api3), p3, f3, round(p3 * 100 / len(api3), 1), 4],
        ["TOTAL (Note: BUG-05, BUG-06 span 2 APIs -> 12 unique bugs)", 115, 70, 17, 28, 45, 21, len(api1) + len(api2) + len(api3), p1 + p2 + p3, f1 + f2 + f3, round((p1 + p2 + p3) * 100 / (len(api1) + len(api2) + len(api3)), 1), 12],
    ]

    detail_widths = [15, 24, 15, 18, 13, 34, 38, 36, 14, 40, 12, 10]
    summary_widths = [40, 13, 12, 13, 16, 14, 16, 14, 10, 10, 13, 13]

    write_xlsx(OUT_XLSX, [
        ("Test_Summary", summary_rows, summary_widths, summary_style),
        ("API1_Register", rows1, detail_widths, detail_style),
        ("API2_Cart", rows2, detail_widths, detail_style),
        ("API3_Categories", rows3, detail_widths, detail_style),
    ])

    print(f"Created {OUT_XLSX}")
    print(f"API1={len(api1)} (PASS={p1}, FAIL={f1})")
    print(f"API2={len(api2)} (PASS={p2}, FAIL={f2})")
    print(f"API3={len(api3)} (PASS={p3}, FAIL={f3})")
    print(f"TOTAL={len(api1)+len(api2)+len(api3)} (PASS={p1+p2+p3}, FAIL={f1+f2+f3})")


if __name__ == "__main__":
    main()
