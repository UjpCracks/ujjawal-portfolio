import type { PracticeHistoryItem } from '../types';

export interface SheetRow {
  index: number;
  title: string;
  code: string;
  category: string;
  difficulty: string;
  topics: string;
  venue: 'Home' | 'College';
  platform: PracticeHistoryItem['platform'];
  platformLabel: string;
  submissions: number;
  dateTimeIst: string;
  result: string;
  url: string;
}

export const PLATFORM_SHEET_COLORS: Record<
  PracticeHistoryItem['platform'],
  { bg: string; badgeBg: string; text: string }
> = {
  leetcode: { bg: '#FFF6DF', badgeBg: '#FDE8B0', text: '#1F2937' },
  geeksforgeeks: { bg: '#E6F6EA', badgeBg: '#C8EBD1', text: '#1F2937' },
  codeforces: { bg: '#E6F0FC', badgeBg: '#C7DDF9', text: '#1F2937' },
  hackerrank: { bg: '#E2F7F4', badgeBg: '#BDECE5', text: '#1F2937' },
  codechef: { bg: '#F4EAE0', badgeBg: '#E7D1BC', text: '#1F2937' },
};

export const SHEET_COLUMNS: Array<{ key: keyof SheetRow; label: string; width: number }> = [
  { key: 'index', label: '#', width: 42 },
  { key: 'title', label: 'Problem', width: 280 },
  { key: 'code', label: 'Code', width: 68 },
  { key: 'category', label: 'Category', width: 92 },
  { key: 'difficulty', label: 'Difficulty', width: 82 },
  { key: 'topics', label: 'Topics', width: 220 },
  { key: 'venue', label: 'Venue', width: 78 },
  { key: 'platformLabel', label: 'Platform', width: 118 },
  { key: 'submissions', label: 'Submissions', width: 88 },
  { key: 'dateTimeIst', label: 'Date & Time (IST)', width: 162 },
  { key: 'result', label: 'Result', width: 88 },
  { key: 'url', label: 'Link', width: 240 },
];

export const SHEET_FILENAME = 'DSA_SolvedProblems_sheet.xls';

function escapeXml(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeSpreadsheetUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export function buildSpreadsheetXml(rows: SheetRow[]): string {
  const platforms: PracticeHistoryItem['platform'][] = [
    'leetcode',
    'geeksforgeeks',
    'codeforces',
    'hackerrank',
    'codechef',
  ];

  const platformStyles = platforms
    .map((p) => {
      const c = PLATFORM_SHEET_COLORS[p];
      return `
  <Style ss:ID="row_${p}">
    <Alignment ss:Vertical="Center" ss:WrapText="1"/>
    <Borders>
      <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D1D5DB"/>
      <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E5E7EB"/>
    </Borders>
    <Font ss:FontName="Calibri" ss:Size="10" ss:Color="${c.text}"/>
    <Interior ss:Color="${c.bg}" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="row_${p}_center" ss:Parent="row_${p}">
    <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
  </Style>
  <Style ss:ID="row_${p}_link" ss:Parent="row_${p}">
    <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#1D4ED8" ss:Underline="Single"/>
  </Style>`;
    })
    .join('');

  const columnXml = SHEET_COLUMNS.map((col) => `      <Column ss:Width="${col.width}"/>`).join('\n');

  const headerCells = SHEET_COLUMNS.map(
    (col) => `        <Cell ss:StyleID="hdr"><Data ss:Type="String">${escapeXml(col.label)}</Data></Cell>`
  ).join('\n');

  const bodyRows = rows
    .map((r) => {
      const s = `row_${r.platform}`;
      const sc = `row_${r.platform}_center`;
      const sl = `row_${r.platform}_link`;
      const href = safeSpreadsheetUrl(r.url);
      const linkAttr = href ? ` ss:HRef="${escapeXml(href)}"` : '';
      return `      <Row ss:AutoFitHeight="1" ss:Height="20">
        <Cell ss:StyleID="${sc}"><Data ss:Type="Number">${r.index}</Data></Cell>
        <Cell ss:StyleID="${s}"><Data ss:Type="String">${escapeXml(r.title)}</Data></Cell>
        <Cell ss:StyleID="${sc}"><Data ss:Type="String">${escapeXml(r.code)}</Data></Cell>
        <Cell ss:StyleID="${sc}"><Data ss:Type="String">${escapeXml(r.category)}</Data></Cell>
        <Cell ss:StyleID="${sc}"><Data ss:Type="String">${escapeXml(r.difficulty)}</Data></Cell>
        <Cell ss:StyleID="${s}"><Data ss:Type="String">${escapeXml(r.topics)}</Data></Cell>
        <Cell ss:StyleID="${sc}"><Data ss:Type="String">${escapeXml(r.venue)}</Data></Cell>
        <Cell ss:StyleID="${sc}"><Data ss:Type="String">${escapeXml(r.platformLabel)}</Data></Cell>
        <Cell ss:StyleID="${sc}"><Data ss:Type="Number">${r.submissions}</Data></Cell>
        <Cell ss:StyleID="${s}"><Data ss:Type="String">${escapeXml(r.dateTimeIst)}</Data></Cell>
        <Cell ss:StyleID="${sc}"><Data ss:Type="String">${escapeXml(r.result)}</Data></Cell>
        <Cell ss:StyleID="${sl}"${linkAttr}><Data ss:Type="String">${escapeXml(href || '-')}</Data></Cell>
      </Row>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="hdr">
    <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
    <Borders>
      <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#111827"/>
      <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#374151"/>
    </Borders>
    <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
    <Interior ss:Color="#18181B" ss:Pattern="Solid"/>
  </Style>${platformStyles}
 </Styles>
 <Worksheet ss:Name="Solved Problems">
  <Table ss:ExpandedColumnCount="${SHEET_COLUMNS.length}" ss:ExpandedRowCount="${rows.length + 1}" x:FullColumns="1" x:FullRows="1">
${columnXml}
      <Row ss:Height="24">
${headerCells}
      </Row>
${bodyRows}
  </Table>
  <WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">
   <FreezePanes/>
   <FrozenNoSplit/>
   <SplitHorizontal>1</SplitHorizontal>
   <TopRowBottomPane>1</TopRowBottomPane>
   <ActivePane>2</ActivePane>
  </WorksheetOptions>
 </Worksheet>
</Workbook>`;
}

export function downloadSolvedProblemsXls(rows: SheetRow[]): void {
  const xml = buildSpreadsheetXml(rows);
  const blob = new Blob([xml], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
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
    SHEET_COLUMNS.map((c) => sanitizeCell(r[c.key])).join('\t')
  );
  return [header, ...body].join('\n');
}
