import type { PracticeHistoryItem } from '../types';

export interface SheetRow {
  id?: string;
  dateKey?: string;
  index: number;
  title: string;
  category: string;
  difficulty: string;
  topics: string;
  venue: 'Home' | 'College';
  platform: PracticeHistoryItem['platform'];
  platformLabel: string;
  dateTimeIst: string;
  result: string;
  url: string;
}

export const PLATFORM_SHEET_COLORS: Record<
  PracticeHistoryItem['platform'],
  { bg: string; badgeBg: string; text: string }
> = {
  leetcode: { bg: '#FEF3C7', badgeBg: '#FDE68A', text: '#1E293B' }, // Warm amber
  geeksforgeeks: { bg: '#DCFCE7', badgeBg: '#BBF7D0', text: '#1E293B' }, // Fresh mint green
  codeforces: { bg: '#DBEAFE', badgeBg: '#BFDBFE', text: '#1E293B' }, // Crisp sky blue
  hackerrank: { bg: '#EDE9FE', badgeBg: '#DDD6FE', text: '#1E293B' }, // Soft lavender
  codechef: { bg: '#FFE4E6', badgeBg: '#FECDD3', text: '#1E293B' }, // Soft rose
};

export const SHEET_HEADER_COLORS = {
  bg: '#1E3A5F',
  borderBottom: '#162C46',
  borderRight: '#2B4C7E',
  text: '#FFFFFF',
};

// Compact widths in Excel character units
export const SHEET_COLUMNS: Array<{ key: keyof SheetRow; label: string; width: number }> = [
  { key: 'index', label: '#', width: 5 },
  { key: 'title', label: 'Problem', width: 38 },
  { key: 'platformLabel', label: 'Platform', width: 15 },
  { key: 'topics', label: 'Topics', width: 30 },
  { key: 'difficulty', label: 'Difficulty', width: 11 },
  { key: 'category', label: 'Category', width: 12 },
  { key: 'venue', label: 'Venue', width: 9 },
  { key: 'dateTimeIst', label: 'Date & Time (IST)', width: 22 },
  { key: 'result', label: 'Result', width: 10 },
  { key: 'url', label: 'Full Link', width: 44 },
];

export const SHEET_FILENAME = 'DSA_SolvedProblems_sheet.xlsx';

function safeSpreadsheetUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

function toArgb(hex: string): string {
  return `FF${hex.replace('#', '').toUpperCase()}`;
}

export async function downloadSolvedProblemsXls(rows: SheetRow[]): Promise<void> {
  const ExcelJS = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Ujjawal Patel';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Solved Problems', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  sheet.columns = SHEET_COLUMNS.map((col) => ({
    header: col.label,
    key: col.key,
    width: col.width,
  }));

  // Header row styling (deep slate navy — softer and cleaner than black)
  const headerRow = sheet.getRow(1);
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = {
      name: 'Calibri',
      size: 10,
      bold: true,
      color: { argb: toArgb(SHEET_HEADER_COLORS.text) },
    };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: toArgb(SHEET_HEADER_COLORS.bg) },
    };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = {
      bottom: { style: 'medium', color: { argb: toArgb(SHEET_HEADER_COLORS.borderBottom) } },
      right: { style: 'thin', color: { argb: toArgb(SHEET_HEADER_COLORS.borderRight) } },
    };
  });

  const centeredCols = new Set([1, 6, 7, 9]);

  rows.forEach((r) => {
    const href = safeSpreadsheetUrl(r.url);
    const colors = PLATFORM_SHEET_COLORS[r.platform];
    const row = sheet.addRow({
      index: r.index,
      title: href ? { text: `${r.title} ↗`, hyperlink: href } : r.title,
      platformLabel: r.platformLabel,
      topics: r.topics,
      difficulty: r.difficulty,
      category: r.category,
      venue: r.venue,
      dateTimeIst: r.dateTimeIst,
      result: r.result,
      url: href ? { text: href, hyperlink: href } : '-',
    });
    row.height = 20;

    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: toArgb(colors.bg) },
      };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      };
      cell.alignment = {
        horizontal: centeredCols.has(colNumber) ? 'center' : 'left',
        vertical: 'middle',
        wrapText: true,
      };
      if (colNumber === 10 && href) {
        cell.font = {
          name: 'Calibri',
          size: 10,
          color: { argb: 'FF1D4ED8' },
          underline: true,
        };
      } else {
        cell.font = {
          name: 'Calibri',
          size: 10,
          color: { argb: toArgb(colors.text) },
        };
      }
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = SHEET_FILENAME;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildSpreadsheetTsv(rows: SheetRow[]): string {
  const header = SHEET_COLUMNS.map((c) => c.label).join('\t');
  const sanitizeCell = (v: string | number) => String(v).replace(/[\t\r\n]+/g, ' ');
  const body = rows.map((r) =>
    SHEET_COLUMNS.map((c) => sanitizeCell(r[c.key] ?? '')).join('\t')
  );
  return [header, ...body].join('\n');
}

function escapeHtml(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates an inline-styled HTML table for rich clipboard paste (text/html).
 * Google Sheets and Excel preserve background colors, header styling, alignment,
 * borders, and clickable hyperlinks when pasted from text/html.
 */
export function buildSpreadsheetHtml(rows: SheetRow[]): string {
  const colWidthsPx = [38, 250, 108, 200, 82, 86, 72, 165, 82, 260];
  const colgroup = `<colgroup>${colWidthsPx
    .map((w) => `<col width="${w}" style="width:${w}px;">`)
    .join('')}</colgroup>`;

  const headerCells = SHEET_COLUMNS.map(
    (col, idx) =>
      `<th width="${colWidthsPx[idx]}" style="width:${colWidthsPx[idx]}px;background-color:${SHEET_HEADER_COLORS.bg};color:${SHEET_HEADER_COLORS.text};font-family:Calibri,Arial,sans-serif;font-size:10pt;font-weight:bold;text-align:center;vertical-align:middle;padding:6px 8px;border:1px solid ${SHEET_HEADER_COLORS.borderRight};border-bottom:2px solid ${SHEET_HEADER_COLORS.borderBottom};white-space:nowrap;">${escapeHtml(col.label)}</th>`
  ).join('');

  const bodyRows = rows
    .map((r) => {
      const c = PLATFORM_SHEET_COLORS[r.platform];
      const href = safeSpreadsheetUrl(r.url);
      const td = (content: string, align: 'left' | 'center' = 'left', wrap = false) =>
        `<td bgcolor="${c.bg}" style="background-color:${c.bg};color:${c.text};font-family:Calibri,Arial,sans-serif;font-size:10pt;text-align:${align};vertical-align:middle;padding:4px 8px;border:1px solid #D1D5DB;${
          wrap ? 'white-space:normal;word-wrap:break-word;overflow-wrap:anywhere;' : 'white-space:nowrap;'
        }">${content}</td>`;

      const problemCell = href
        ? `<a href="${escapeHtml(href)}" style="color:${c.text};text-decoration:none;">${escapeHtml(r.title)} ↗</a>`
        : escapeHtml(r.title);
      const fullLinkCell = href
        ? `<a href="${escapeHtml(href)}" style="color:#1D4ED8;text-decoration:underline;">${escapeHtml(href)}</a>`
        : '-';

      return `<tr>${[
        td(String(r.index), 'center'),
        td(problemCell, 'left', true),
        td(escapeHtml(r.platformLabel), 'left'),
        td(escapeHtml(r.topics), 'left', true),
        td(escapeHtml(r.difficulty), 'left'),
        td(escapeHtml(r.category), 'center'),
        td(escapeHtml(r.venue), 'center'),
        td(escapeHtml(r.dateTimeIst), 'left'),
        td(escapeHtml(r.result), 'center'),
        td(fullLinkCell, 'left', true),
      ].join('')}</tr>`;
    })
    .join('');

  return `<table border="1" cellspacing="0" cellpadding="4" style="border-collapse:collapse;table-layout:fixed;">${colgroup}<thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>`;
}
