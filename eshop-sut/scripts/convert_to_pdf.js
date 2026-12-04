const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { generateToc, slugify } = require('./generate_toc');
let katex = null;
try {
    katex = require('katex');
} catch (e) {
    // KaTeX local module optional - fallback to CDN in HTML
}

function renderMath(html) {
    if (!katex) return html;
    // Render display math: $$...$$
    html = html.replace(/\$\$([\s\S]+?)\$\$/g, (match, tex) => {
        try {
            return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false });
        } catch (e) {
            return `<span style="color:red">[Math Error: ${e.message}]</span>`;
        }
    });
    // Render inline math: $...$ — only if content looks like actual math (no Vietnamese chars)
    html = html.replace(/\$([^\$\n]+?)\$/g, (match, tex) => {
        // Skip if contains Vietnamese/extended Unicode characters
        if (/[\u0100-\uFFFF]/.test(tex)) return match;
        // Skip if it's just a plain number (e.g. prices like $10)
        if (/^\d+(\.\d+)?$/.test(tex.trim())) return match;
        try {
            return katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false });
        } catch (e) {
            return match; // fallback: keep original
        }
    });
    return html;
}

function resolveImagePaths(content, currentDir, baseDir, rootDir) {
    return content.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, imgPath) => {
        if (/^(https?:\/\/|file:\/\/|data:)/.test(imgPath)) return match;
        
        // Candidate paths in order of preference:
        // 1. Relative to the current included file's directory
        // 2. Relative to baseDir (reports directory)
        // 3. Relative to rootDir (project root)
        const candidates = [
            path.resolve(currentDir, imgPath),
            baseDir ? path.resolve(baseDir, imgPath) : null,
            rootDir ? path.resolve(rootDir, imgPath) : null
        ].filter(Boolean);

        for (const candidate of candidates) {
            if (fs.existsSync(candidate)) {
                const fileUri = 'file:///' + candidate.replace(/\\/g, '/');
                console.log(`  [Image] Resolved: ${imgPath} → ${fileUri}`);
                return `![${alt}](${fileUri})`;
            }
        }

        console.warn(`  [!] Warning: Image not found: ${path.resolve(currentDir, imgPath)}`);
        return match;
    });
}

function resolveIncludes(content, baseDir, rootDir) {
    const includePattern = /^\s*<!--\s*include:\s*(.+?)\s*-->\s*$/gm;
    return content.replace(includePattern, (match, relPath) => {
        const fullPath = path.resolve(baseDir, relPath.trim());
        if (fs.existsSync(fullPath)) {
            console.log(`  -> Merging include: ${relPath}`);
            const childDir = path.dirname(fullPath);
            let childContent = fs.readFileSync(fullPath, 'utf-8');
            // Resolve image paths relative to the child file before recursing
            childContent = resolveImagePaths(childContent, childDir, baseDir, rootDir);
            return resolveIncludes(childContent, childDir, rootDir) + '\n';
        } else {
            console.warn(`  [!] Warning: Missing include file: ${fullPath}`);
            return match;
        }
    });
}

function convertMdToPdf(inputFile, outputFile) {
    const rootDir = path.resolve(__dirname, '..');

    console.log('[0/3] Auto-generating Table of Contents...');
    generateToc(rootDir);

    console.log(`[1/3] Reading markdown from: ${inputFile}`);
    let mdContent = fs.readFileSync(inputFile, 'utf-8');

    // Recursively resolve any <!-- include: ... --> directives and images
    const baseDir = path.dirname(path.resolve(inputFile));
    mdContent = resolveImagePaths(mdContent, baseDir, baseDir, rootDir);
    mdContent = resolveIncludes(mdContent, baseDir, rootDir);

    console.log('[2/3] Converting Markdown to HTML via marked...');
    const outDir = path.dirname(path.resolve(outputFile));
    const tempMd = path.join(outDir, 'temp_merged.md');
    fs.writeFileSync(tempMd, mdContent, 'utf-8');

    let htmlBody = '';
    try {
        let markedLib = null;
        const candidateMarkedPaths = [
            'marked',
            'C:/Users/HP/AppData/Roaming/npm/node_modules/firebase-tools/node_modules/marked',
            'C:/Users/HP/AppData/Local/npm-cache/_npx/a3ecabc7dc353655/node_modules/marked'
        ];
        for (const p of candidateMarkedPaths) {
            try {
                markedLib = require(p);
                if (markedLib) break;
            } catch (e) {}
        }

        if (markedLib && typeof markedLib.parse === 'function') {
            htmlBody = markedLib.parse(mdContent);
        } else {
            htmlBody = execSync(`npx -y marked "${tempMd}"`, { encoding: 'utf-8', maxBuffer: 15 * 1024 * 1024 });
        }

        // Inject IDs into headings for TOC anchor navigation
        htmlBody = htmlBody.replace(/<h([2-4])>(.*?)<\/h\1>/g, (match, level, content) => {
            const plainText = content.replace(/<[^>]+>/g, '').trim();
            const slug = slugify(plainText);
            return `<h${level} id="${slug}">${content}</h${level}>`;
        });

        // Render LaTeX math with KaTeX
        htmlBody = renderMath(htmlBody);
    } catch (err) {
        console.error('Error running marked:', err.message);
        process.exit(1);
    } finally {
        if (fs.existsSync(tempMd)) fs.unlinkSync(tempMd);
    }

    const cssStyle = `
    @page {
        size: A4 portrait;
        margin: 15mm 15mm 15mm 15mm;
    }
    body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        font-size: 12pt;
        line-height: 1.6;
        color: #24292f;
        background: #ffffff;
        margin: 0;
        padding: 0;
    }
    h1 {
        font-size: 20pt;
        font-weight: 700;
        color: #0969da;
        border-bottom: 2px solid #0969da;
        padding-bottom: 6px;
        margin-top: 15px;
        margin-bottom: 8px;
    }
    h2 {
        font-size: 16pt;
        font-weight: 600;
        color: #1f2328;
        background: #f6f8fa;
        padding: 5px 10px;
        border-left: 4px solid #0969da;
        margin-top: 18px;
        margin-bottom: 10px;
        page-break-after: avoid;
    }
    h3 {
        font-size: 14pt;
        font-weight: 600;
        color: #24292f;
        margin-top: 12px;
        margin-bottom: 6px;
        page-break-after: avoid;
    }
    p, blockquote {
        margin-top: 4px;
        margin-bottom: 6px;
    }
    blockquote {
        border-left: 3px solid #0969da;
        padding: 4px 10px;
        color: #4b5563;
        background-color: #f8fafc;
        border-radius: 0 4px 4px 0;
        font-size: 11pt;
        margin: 6px 0;
    }
    hr {
        border: 0;
        border-top: 1px solid #e1e4e8;
        margin: 12px 0;
    }
    table:not(.cover-page-table) {
        width: 100%;
        max-width: 100%;
        table-layout: auto;
        border-collapse: collapse;
        margin-top: 6px;
        margin-bottom: 12px;
        font-size: 9.5pt;
    }
    tr {
        page-break-inside: avoid;
    }
    thead {
        display: table-header-group;
    }
    th {
        background-color: #f3f4f6;
        color: #111827;
        font-weight: 600;
        text-align: left;
        padding: 5px 6px;
        border: 1px solid #d1d5db;
        word-break: normal;
        overflow-wrap: normal;
    }
    td {
        padding: 4px 6px;
        border: 1px solid #e5e7eb;
        vertical-align: top;
        overflow-wrap: break-word;
        word-break: normal;
    }
    tbody tr:nth-child(even) {
        background-color: #f9fafb;
    }
    code {
        font-family: Consolas, "Courier New", monospace;
        font-size: 9pt;
        background-color: #f1f5f9;
        padding: 1px 3px;
        border-radius: 3px;
        color: #0f172a;
    }
    td code, th code {
        font-size: 8.5pt;
        white-space: normal;
        overflow-wrap: anywhere;
        word-break: normal;
    }
    * {
        scrollbar-width: none !important;
    }
    ::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
    }
    pre {
        background-color: #f6f8fa;
        padding: 8px;
        border-radius: 4px;
        white-space: pre-wrap;
        word-break: break-word;
        overflow: hidden;
        font-size: 9.5pt;
    }
    pre code {
        background: none;
        padding: 0;
    }
    img {
        max-width: 90%;
        display: block;
        margin: 10px auto;
    }
    strong {
        font-weight: 600;
    }
    a {
        color: #0969da;
        text-decoration: none;
    }
    a:hover {
        text-decoration: underline;
    }
    /* TOC Navigation Styling */
    h2[id^="muc-luc"] + ul {
        list-style-type: none;
        padding-left: 0;
        margin-top: 10px;
    }
    h2[id^="muc-luc"] + ul > li {
        margin-top: 8px;
        margin-bottom: 4px;
        line-height: 1.6;
    }
    h2[id^="muc-luc"] + ul > li > a {
        color: #0969da;
        font-size: 12pt;
        font-weight: 600;
    }
    h2[id^="muc-luc"] + ul ul {
        list-style-type: none;
        padding-left: 20px;
        margin-top: 3px;
        margin-bottom: 6px;
    }
    h2[id^="muc-luc"] + ul ul li {
        margin-bottom: 3px;
        line-height: 1.5;
    }
    h2[id^="muc-luc"] + ul ul li a {
        color: #4b5563;
        font-size: 11pt;
    }
    h2[id^="muc-luc"] + ul ul li a:hover {
        color: #0969da;
    }
    `;

    // Load KaTeX CSS from node_modules
    const katexCssPath = path.join(__dirname, '..', 'node_modules', 'katex', 'dist', 'katex.min.css');
    const katexCss = fs.existsSync(katexCssPath) ? fs.readFileSync(katexCssPath, 'utf-8') : '';

    const fullHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<title>HW06 – API Testing Report</title>
<style>
${cssStyle}
</style>
${katexCss ? `<style>${katexCss}</style>` : `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">`}
</head>
<body>
${htmlBody}
</body>
</html>`;

    const tempHtml = path.join(outDir, 'temp_export.html');
    fs.writeFileSync(tempHtml, fullHtml, 'utf-8');

    console.log('[3/3] Printing PDF via Microsoft Edge...');
    const edgePaths = [
        "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
        "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
    ];
    let edgeExe = edgePaths.find(p => fs.existsSync(p));
    if (!edgeExe) {
        throw new Error('Microsoft Edge executable not found.');
    }

    const fileUrl = 'file:///' + path.resolve(tempHtml).replace(/\\/g, '/');
    const targetPdf = path.resolve(outputFile);
    // Print to temp target first to handle potential file locking if open in viewer
    const tempPdf = path.join(outDir, `temp_render_${Date.now()}.pdf`);
    const tempPdfNorm = tempPdf.replace(/\\/g, '/');

    const { spawnSync } = require('child_process');
    const args = [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--no-pdf-header-footer',
        `--print-to-pdf=${tempPdfNorm}`,
        fileUrl
    ];
    try {
        const res = spawnSync(edgeExe, args, { encoding: 'utf-8' });
        if (res.error) console.error('Edge spawn error:', res.error);
    } catch (err) {
        console.error('Edge print notice:', err.message);
    } finally {
        if (fs.existsSync(tempHtml)) fs.unlinkSync(tempHtml);
    }

    if (fs.existsSync(tempPdf)) {
        try {
            if (fs.existsSync(targetPdf)) {
                fs.unlinkSync(targetPdf);
            }
            fs.renameSync(tempPdf, targetPdf);
            console.log(`\n Successfully generated PDF: ${targetPdf} (${fs.statSync(targetPdf).size} bytes)`);
        } catch (lockErr) {
            console.warn(`\n [Notice] ${targetPdf} is locked by another program (PDF viewer).`);
            console.log(` Saved latest PDF as: ${tempPdf} (${fs.statSync(tempPdf).size} bytes)`);
        }
    } else {
        console.error(' PDF file generation failed.');
    }
}

const rootDir = path.resolve(__dirname, '..');
const defaultInput = fs.existsSync(path.join(rootDir, 'reports', 'main.md'))
    ? path.join(rootDir, 'reports', 'main.md')
    : path.join(rootDir, 'main.md');
const inputFile = process.argv[2] || defaultInput;
const outputFile = process.argv[3] || path.join(rootDir, 'reports', 'Main_Report.pdf');

convertMdToPdf(inputFile, outputFile);
