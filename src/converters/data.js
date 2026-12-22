const fs = require('node:fs');
const path = require('node:path');
const ExcelJS = require('exceljs');
const yaml = require('js-yaml');
const { XMLParser, XMLBuilder } = require('fast-xml-parser');
const { htmlToPdfBuffer } = require('./render-win');

const DATA_EXTS = ['xlsx', 'csv', 'tsv', 'json', 'yaml', 'yml', 'xml'];
const MAX_DATA_BYTES = 50 * 1024 * 1024; // 50 MB guard before readFileSync
const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

function assertDataFileSize(filePath) {
  const stat = fs.statSync(filePath);
  if (stat.size > MAX_DATA_BYTES) {
    throw new Error('Data file is too large to process (maximum 50 MB).');
  }
}

function neutralizeSpreadsheetString(str) {
  if (typeof str !== 'string' || !str.length) return str;
  return FORMULA_PREFIX_RE.test(str) ? `'${str}` : str;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseDelimited(text, delimiter = ',') {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && clean[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c !== ''));
}

function rowsToObjects(rows) {
  if (!rows.length) return [];
  const headers = rows[0].map((h, i) => String(h || '').trim() || `column_${i + 1}`);
  return rows.slice(1).map((r) => {
    const obj = Object.create(null);
    headers.forEach((key, idx) => {
      obj[key] = r[idx] ?? '';
    });
    return obj;
  });
}

function serializeCsv(rows) {
  const encodeCell = (val) => {
    let s = val == null ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
    if (typeof val !== 'number' && typeof val !== 'boolean') {
      s = neutralizeSpreadsheetString(s);
    }
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return rows.map((r) => r.map(encodeCell).join(',')).join('\r\n');
}

function dataToRows(data) {
  if (Array.isArray(data)) {
    if (!data.length) return [];
    if (typeof data[0] === 'object' && data[0] !== null && !Array.isArray(data[0])) {
      const headers = [];
      const seen = new Set();
      for (const item of data) {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          for (const k of Object.keys(item)) {
            if (!seen.has(k)) {
              seen.add(k);
              headers.push(k);
            }
          }
        }
      }
      return [headers, ...data.map((item) => headers.map((h) => {
        const v = item?.[h];
        return v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v;
      }))];
    }
    if (Array.isArray(data[0])) return data;
    return [['value'], ...data.map((v) => [v])];
  }
  if (data && typeof data === 'object') {
    const keys = Object.keys(data);
    // Unwrap single-root wrapper containing an array (common in XML / JSON APIs)
    if (keys.length === 1 && Array.isArray(data[keys[0]])) {
      return dataToRows(data[keys[0]]);
    }
    if (keys.length === 1 && data[keys[0]] && typeof data[keys[0]] === 'object') {
      const innerKeys = Object.keys(data[keys[0]]);
      if (innerKeys.length === 1 && Array.isArray(data[keys[0]][innerKeys[0]])) {
        return dataToRows(data[keys[0]][innerKeys[0]]);
      }
    }
    return [['key', 'value'], ...keys.map((k) => [k, typeof data[k] === 'object' ? JSON.stringify(data[k]) : data[k]])];
  }
  return [['value'], [data ?? '']];
}

function cellValueToPrimitive(val) {
  if (val == null) return '';
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'object') {
    if ('result' in val && val.result !== undefined) return cellValueToPrimitive(val.result);
    if (Array.isArray(val.richText)) return val.richText.map((t) => t.text).join('');
    if ('text' in val) return String(val.text);
    return JSON.stringify(val);
  }
  return val;
}

async function parseDataFile(filePath, ext) {
  assertDataFileSize(filePath);
  if (ext === 'xlsx') {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(filePath);
    const sheet = wb.worksheets[0];
    if (!sheet) throw new Error('Excel workbook has no sheets.');
    const rows = [];
    sheet.eachRow({ includeEmpty: false }, (row) => {
      const vals = row.values.slice(1).map(cellValueToPrimitive);
      rows.push(vals);
    });
    return {
      tabular: true,
      rows,
      data: rowsToObjects(rows),
      sheetName: sheet.name,
    };
  }

  const raw = fs.readFileSync(filePath, 'utf8');

  if (ext === 'csv' || ext === 'tsv') {
    const rows = parseDelimited(raw, ext === 'tsv' ? '\t' : ',');
    return { tabular: true, rows, data: rowsToObjects(rows) };
  }

  if (ext === 'json') {
    const data = JSON.parse(raw);
    return { tabular: Array.isArray(data), rows: dataToRows(data), data };
  }

  if (ext === 'yaml' || ext === 'yml') {
    const data = yaml.load(raw);
    return { tabular: Array.isArray(data), rows: dataToRows(data), data };
  }

  if (ext === 'xml') {
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      processEntities: { maxTotalExpansions: 1000 },
    });
    const data = parser.parse(raw);
    return { tabular: false, rows: dataToRows(data), data };
  }

  throw new Error('Unsupported data format.');
}

function buildHtmlTable(rows, title) {
  const headers = rows[0] || [];
  const body = rows.slice(1);
  const thead = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const tbody = body
    .map((r) => `<tr>${headers.map((_, i) => `<td>${escapeHtml(r[i] ?? '')}</td>`).join('')}</tr>`)
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; padding: 24px 28px; font: 13px/1.5 "Segoe UI", system-ui, sans-serif; color: #14171f; background: #fff; }
    h1 { font-size: 18px; margin: 0 0 14px; color: #0e1015; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th, td { border: 1px solid #d7dbe6; padding: 6px 10px; text-align: left; vertical-align: top; }
    th { background: #eef0ff; color: #192190; font-weight: 600; }
    tr:nth-child(even) td { background: #fafbff; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <table>
    <thead><tr>${thead}</tr></thead>
    <tbody>${tbody}</tbody>
  </table>
</body>
</html>`;
}

async function probeData(filePath, sizeBytes) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  const baseName = path.basename(filePath, path.extname(filePath));
  const parsed = await parseDataFile(filePath, ext);
  const rowCount = Math.max(0, parsed.rows.length - 1);
  const colCount = parsed.rows[0]?.length || 0;

  let summary = `${ext.toUpperCase()} data`;
  if (parsed.tabular || ext === 'xlsx' || ext === 'csv' || ext === 'tsv') {
    summary = `${rowCount.toLocaleString('en-US')} rows · ${colCount} cols · ${ext.toUpperCase()}`;
  } else if (Array.isArray(parsed.data)) {
    summary = `${parsed.data.length.toLocaleString('en-US')} items · ${ext.toUpperCase()}`;
  } else if (parsed.data && typeof parsed.data === 'object') {
    summary = `${Object.keys(parsed.data).length} top keys · ${ext.toUpperCase()}`;
  }

  return {
    family: 'data',
    path: filePath,
    name: path.basename(filePath),
    baseName,
    ext: ext.toUpperCase(),
    size: sizeBytes,
    duration: 0,
    hasVideo: false,
    hasAudio: false,
    kind: 'data',
    rows: rowCount,
    cols: colCount,
    metaSummary: summary,
  };
}

const yieldTick = () => new Promise((resolve) => setImmediate(resolve));

async function convertData({ inputPath, outputPath, format, quality, onProgress }) {
  const ext = path.extname(inputPath).replace(/^\./, '').toLowerCase();
  const baseName = path.basename(inputPath, path.extname(inputPath));
  onProgress?.(null, 'parsing');
  const parsed = await parseDataFile(inputPath, ext);

  switch (format) {
    case 'xlsx': {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet(parsed.sheetName || 'Data');
      const total = parsed.rows.length;
      const trackRows = total >= 250;
      if (trackRows) onProgress?.(0, 'writing-rows');
      else onProgress?.(null, 'writing');
      for (let i = 0; i < total; i++) {
        const safeRow = parsed.rows[i].map((cell) => (
          typeof cell === 'string' ? neutralizeSpreadsheetString(cell) : cell
        ));
        ws.addRow(safeRow);
        if (trackRows && (i + 1) % 250 === 0) {
          onProgress?.(Math.min(95, Math.round(((i + 1) / total) * 95)), 'writing-rows');
          await yieldTick();
        }
      }
      if (parsed.rows.length > 0) {
        const headerRow = ws.getRow(1);
        headerRow.font = { bold: true };
        headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF0FF' } };
        ws.views = [{ state: 'frozen', ySplit: 1 }];
        ws.columns.forEach((col, i) => {
          let maxLen = 10;
          for (const r of parsed.rows.slice(0, 200)) {
            maxLen = Math.max(maxLen, String(r[i] ?? '').length);
          }
          col.width = Math.min(48, maxLen + 3);
        });
      }
      if (trackRows) onProgress?.(96, 'writing');
      await wb.xlsx.writeFile(outputPath);
      break;
    }

    case 'csv':
      onProgress?.(null, 'writing');
      fs.writeFileSync(outputPath, serializeCsv(parsed.rows), 'utf8');
      break;

    case 'json': {
      onProgress?.(null, 'writing');
      const indent = quality === 'compact' ? 0 : 2;
      fs.writeFileSync(outputPath, JSON.stringify(parsed.data, null, indent), 'utf8');
      break;
    }

    case 'yaml':
      onProgress?.(null, 'writing');
      fs.writeFileSync(outputPath, yaml.dump(parsed.data, { noRefs: true, lineWidth: 120 }), 'utf8');
      break;

    case 'xml': {
      onProgress?.(null, 'writing');
      const safeTag = (k) => {
        const clean = String(k || 'field').replace(/[^a-zA-Z0-9_.-]/g, '_');
        return /^[a-zA-Z_]/.test(clean) ? clean : `_${clean}`;
      };
      const sanitizeKeys = (val) => {
        if (Array.isArray(val)) return val.map(sanitizeKeys);
        if (val && typeof val === 'object') {
          const out = Object.create(null);
          for (const [k, v] of Object.entries(val)) {
            out[k.startsWith('@_') ? `@_${safeTag(k.slice(2))}` : safeTag(k)] = sanitizeKeys(v);
          }
          return out;
        }
        return val;
      };
      const builder = new XMLBuilder({
        ignoreAttributes: false,
        format: quality !== 'compact',
        indentBy: '  ',
      });
      const safeData = sanitizeKeys(parsed.data);
      const payload = Array.isArray(safeData) ? { items: { item: safeData } } : { root: safeData };
      const xmlOut = `<?xml version="1.0" encoding="UTF-8"?>\n${builder.build(payload)}`;
      fs.writeFileSync(outputPath, xmlOut, 'utf8');
      break;
    }

    case 'html':
      onProgress?.(null, 'writing');
      fs.writeFileSync(outputPath, buildHtmlTable(parsed.rows, baseName), 'utf8');
      break;

    case 'pdf': {
      onProgress?.(null, 'rendering-pdf');
      const html = buildHtmlTable(parsed.rows, baseName);
      const colCount = parsed.rows[0]?.length || 0;
      const pdfBuf = await htmlToPdfBuffer(html, {
        pageSize: quality === 'letter' ? 'Letter' : 'A4',
        landscape: colCount > 6,
      });
      fs.writeFileSync(outputPath, pdfBuf);
      break;
    }

    default:
      throw new Error('Unsupported data output format.');
  }
}

module.exports = {
  DATA_EXTS,
  probeData,
  convertData,
};
