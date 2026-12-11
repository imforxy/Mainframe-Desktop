const fs = require('node:fs');
const path = require('node:path');
const mammoth = require('mammoth');
const TurndownService = require('turndown');
const docx = require('docx');
const pdfParse = require('pdf-parse/lib/pdf-parse.js');
const { htmlToPdfBuffer } = require('./render-win');

let markedPromise = null;
async function markedParse(md) {
  if (!markedPromise) markedPromise = import('marked');
  const mod = await markedPromise;
  const fn = typeof mod.marked === 'function' ? mod.marked : mod.default;
  return fn(md);
}
const DOCUMENT_EXTS = ['pdf', 'docx', 'md', 'markdown', 'html', 'htm', 'txt'];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripHtmlToText(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<(br|\/p|\/div|\/h[1-6]|\/li|\/tr)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function wrapStyledHtml(bodyHtml, title) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    body {
      max-width: 780px;
      margin: 0 auto;
      padding: 28px 32px;
      font: 14.5px/1.65 "Segoe UI", system-ui, -apple-system, sans-serif;
      color: #14171f;
      background: #ffffff;
    }
    h1, h2, h3, h4 { color: #0b0d14; line-height: 1.25; margin: 1.25em 0 0.5em; }
    h1 { font-size: 26px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
    h2 { font-size: 20px; }
    h3 { font-size: 16px; }
    p { margin: 0 0 0.9em; }
    ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
    li { margin: 0.25em 0; }
    pre {
      background: #f5f6fa;
      border: 1px solid #e4e6ee;
      border-radius: 6px;
      padding: 12px 14px;
      overflow-x: auto;
      font: 12.5px/1.5 Consolas, "Cascadia Code", monospace;
    }
    code {
      background: #f3f4f8;
      padding: 1px 4px;
      border-radius: 4px;
      font: 12.5px Consolas, "Cascadia Code", monospace;
    }
    pre code { background: none; padding: 0; }
    blockquote {
      margin: 0 0 1em;
      padding: 4px 14px;
      border-left: 3px solid #2934e4;
      color: #4b5563;
      background: #f9fafb;
    }
    table { border-collapse: collapse; width: 100%; margin: 1em 0; font-size: 13px; }
    th, td { border: 1px solid #d1d5db; padding: 7px 10px; text-align: left; }
    th { background: #f3f4f6; font-weight: 600; }
    img { max-width: 100%; height: auto; }
    hr { border: none; border-top: 1px solid #e5e7eb; margin: 1.5em 0; }
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

function markdownToDocxParagraphs(mdText) {
  const lines = String(mdText || '').replace(/\r\n/g, '\n').split('\n');
  const paragraphs = [];
  let inCode = false;

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      paragraphs.push(new docx.Paragraph({
        children: [new docx.TextRun({ text: raw, font: 'Consolas', size: 20 })],
        spacing: { after: 60 },
      }));
      continue;
    }
    if (!trimmed) {
      paragraphs.push(new docx.Paragraph({ text: '', spacing: { after: 100 } }));
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (heading) {
      const levels = [
        docx.HeadingLevel.HEADING_1,
        docx.HeadingLevel.HEADING_2,
        docx.HeadingLevel.HEADING_3,
        docx.HeadingLevel.HEADING_4,
      ];
      paragraphs.push(new docx.Paragraph({
        text: heading[2].replace(/\*\*(.*?)\*\*/g, '$1'),
        heading: levels[heading[1].length - 1],
        spacing: { before: 200, after: 100 },
      }));
      continue;
    }

    const bullet = /^[-*+]\s+(.*)$/.exec(trimmed);
    if (bullet) {
      paragraphs.push(new docx.Paragraph({
        text: bullet[1].replace(/\*\*(.*?)\*\*/g, '$1'),
        bullet: { level: 0 },
        spacing: { after: 80 },
      }));
      continue;
    }

    // Inline bold support (**text**)
    const runs = [];
    const parts = raw.split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        runs.push(new docx.TextRun({ text: part.slice(2, -2), bold: true }));
      } else {
        runs.push(new docx.TextRun({ text: part }));
      }
    }
    paragraphs.push(new docx.Paragraph({ children: runs, spacing: { after: 120 } }));
  }

  return paragraphs.length ? paragraphs : [new docx.Paragraph({ text: '' })];
}

async function extractDocument(filePath, ext) {
  const baseName = path.basename(filePath, path.extname(filePath));
  const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });

  if (ext === 'pdf') {
    const data = await pdfParse(fs.readFileSync(filePath));
    const text = (data.text || '').replace(/\r\n/g, '\n').trim();
    const htmlBody = text
      .split(/\n{2,}/)
      .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
      .join('\n');
    return {
      title: baseName,
      pages: data.numpages || 0,
      text,
      markdown: text,
      htmlBody,
      fullHtml: wrapStyledHtml(htmlBody, baseName),
    };
  }

  if (ext === 'docx') {
    const buf = fs.readFileSync(filePath);
    const [htmlRes, textRes] = await Promise.all([
      mammoth.convertToHtml({ buffer: buf }),
      mammoth.extractRawText({ buffer: buf }),
    ]);
    const htmlBody = htmlRes.value || '';
    const text = (textRes.value || '').trim();
    const markdown = td.turndown(htmlBody);
    return {
      title: baseName,
      pages: 0,
      text,
      markdown,
      htmlBody,
      fullHtml: wrapStyledHtml(htmlBody, baseName),
    };
  }

  if (ext === 'md' || ext === 'markdown') {
    const markdown = fs.readFileSync(filePath, 'utf8');
    const htmlBody = await markedParse(markdown);
    const text = stripHtmlToText(htmlBody);
    return {
      title: baseName,
      pages: 0,
      text,
      markdown,
      htmlBody,
      fullHtml: wrapStyledHtml(htmlBody, baseName),
    };
  }

  if (ext === 'html' || ext === 'htm') {
    const rawHtml = fs.readFileSync(filePath, 'utf8');
    const bodyMatch = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(rawHtml);
    const htmlBody = bodyMatch ? bodyMatch[1] : rawHtml;
    const text = stripHtmlToText(htmlBody);
    const markdown = td.turndown(htmlBody);
    const fullHtml = /<html[\s>]/i.test(rawHtml) ? rawHtml : wrapStyledHtml(htmlBody, baseName);
    return {
      title: baseName,
      pages: 0,
      text,
      markdown,
      htmlBody,
      fullHtml,
    };
  }

  // Plain TXT
  const text = fs.readFileSync(filePath, 'utf8');
  const htmlBody = text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('\n');
  return {
    title: baseName,
    pages: 0,
    text,
    markdown: text,
    htmlBody,
    fullHtml: wrapStyledHtml(htmlBody, baseName),
  };
}

async function probeDocument(filePath, sizeBytes) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  const baseName = path.basename(filePath, path.extname(filePath));
  const doc = await extractDocument(filePath, ext);
  const words = doc.text ? doc.text.trim().split(/\s+/).filter(Boolean).length : 0;
  const parts = [];
  if (doc.pages) parts.push(`${doc.pages} ${doc.pages === 1 ? 'page' : 'pages'}`);
  if (words) parts.push(`${words.toLocaleString('en-US')} words`);
  parts.push(ext.toUpperCase());

  return {
    family: 'document',
    path: filePath,
    name: path.basename(filePath),
    baseName,
    ext: ext.toUpperCase(),
    size: sizeBytes,
    duration: 0,
    hasVideo: false,
    hasAudio: false,
    kind: 'document',
    pages: doc.pages,
    words,
    metaSummary: parts.join(' · '),
  };
}

async function convertDocument({ inputPath, outputPath, format, quality, onProgress }) {
  const ext = path.extname(inputPath).replace(/^\./, '').toLowerCase();
  onProgress?.(null, 'reading');
  const doc = await extractDocument(inputPath, ext);

  switch (format) {
    case 'pdf': {
      onProgress?.(null, 'rendering-pdf');
      const pageSize = quality === 'letter' ? 'Letter' : 'A4';
      const pdfBuf = await htmlToPdfBuffer(doc.fullHtml, { pageSize });
      fs.writeFileSync(outputPath, pdfBuf);
      break;
    }

    case 'html': {
      onProgress?.(null, 'writing');
      const outHtml = quality === 'plain'
        ? `<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>${escapeHtml(doc.title)}</title></head>\n<body>\n${doc.htmlBody}\n</body>\n</html>`
        : doc.fullHtml;
      fs.writeFileSync(outputPath, outHtml, 'utf8');
      break;
    }

    case 'md':
      onProgress?.(null, 'writing');
      fs.writeFileSync(outputPath, doc.markdown, 'utf8');
      break;

    case 'txt':
      onProgress?.(null, 'writing');
      fs.writeFileSync(outputPath, doc.text, 'utf8');
      break;

    case 'docx': {
      onProgress?.(null, 'building-docx');
      const wordDoc = new docx.Document({
        sections: [{ children: markdownToDocxParagraphs(doc.markdown) }],
      });
      const buf = await docx.Packer.toBuffer(wordDoc);
      fs.writeFileSync(outputPath, buf);
      break;
    }

    default:
      throw new Error('Unsupported document output format.');
  }
}

module.exports = {
  DOCUMENT_EXTS,
  probeDocument,
  convertDocument,
};
