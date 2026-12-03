const fs = require('fs');
const path = require('path');

function slugify(text) {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function generateToc(rootDir) {
    const reportsDir = path.join(rootDir, 'reports');
    const sectionsDir = path.join(reportsDir, 'sections');
    const mainMdPath = fs.existsSync(path.join(reportsDir, 'main.md'))
        ? path.join(reportsDir, 'main.md')
        : path.join(rootDir, 'main.md');
    const mucLucPath = path.join(sectionsDir, '00-muc-luc.md');

    if (!fs.existsSync(mainMdPath)) {
        console.warn(`[TOC] main.md not found at ${mainMdPath}`);
        return;
    }

    const baseDir = path.dirname(mainMdPath);
    const mainMd = fs.readFileSync(mainMdPath, 'utf-8');
    const includeMatches = [...mainMd.matchAll(/<!--\s*include:\s*(.+?)\s*-->/g)];
    const sectionFiles = includeMatches
        .map(m => m[1].trim())
        .filter(rel => !rel.includes('00-bia') && !rel.includes('00-muc-luc'));

    let tocMd = '## MỤC LỤC TỔNG QUAN\n\n';
    if (sectionFiles.length === 0) {
        tocMd += '*(Mục lục sẽ tự động được cập nhật khi các section nội dung được include vào main.md)*\n';
    }

    for (const relFile of sectionFiles) {
        let filePath = path.resolve(baseDir, relFile);
        if (!fs.existsSync(filePath)) {
            filePath = path.resolve(reportsDir, relFile);
        }
        if (!fs.existsSync(filePath)) continue;

        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');

        for (const line of lines) {
            const trimmed = line.trim();
            // Skip comments or non-headings
            if (!trimmed.startsWith('#')) continue;

            // Major chapter: e.g. ## TASK 1: ... or ## 1. ...
            const h2Major = trimmed.match(/^##\s+((?:TASK\s+\d+:?|\d+\.)\s+[^#\n]+)$/i);
            if (h2Major) {
                const title = h2Major[1].trim();
                const slug = slugify(title);
                tocMd += `- [**${title}**](#${slug})\n`;
                continue;
            }

            // Subsection under chapter: e.g. ### 1. ... or ### 1.1. ...
            const subHeading = trimmed.match(/^(?:##|###)\s+(\d+(?:\.\d+)*\.?\s+[^#\n]+)$/);
            if (subHeading) {
                const title = subHeading[1].trim();
                const slug = slugify(title);
                tocMd += `  - [${title}](#${slug})\n`;
                continue;
            }
        }
    }

    tocMd += '\n<div style="page-break-after: always; break-after: page;"></div>\n';

    // Only write if content differs to avoid unnecessary file touches
    const oldContent = fs.existsSync(mucLucPath) ? fs.readFileSync(mucLucPath, 'utf-8') : '';
    if (oldContent !== tocMd) {
        fs.writeFileSync(mucLucPath, tocMd, 'utf-8');
        console.log(`[TOC] Successfully updated 00-muc-luc.md (${tocMd.split('\n').length} lines)`);
    } else {
        console.log(`[TOC] 00-muc-luc.md is already up to date.`);
    }

    return tocMd;
}

if (require.main === module) {
    const rootDir = path.resolve(__dirname, '..');
    generateToc(rootDir);
}

module.exports = { generateToc, slugify };
