import * as XLSX from 'xlsx';
import Papa from 'papaparse';

export interface ParsedData {
  adReport?: Record<string, unknown>[];
  clarityPC?: Record<string, unknown>[];
  claritySP?: Record<string, unknown>[];
  analyticsData?: Record<string, unknown>[];
  ownLpUrl?: string;
  competitorLpUrl?: string;
  ownLpContent?: string;
  competitorLpContent?: string;
  fileNames?: {
    adReport?: string;
    clarityPC?: string;
    claritySP?: string;
    analytics?: string;
  };
}

export function parseExcelBuffer(buffer: Buffer): Record<string, unknown>[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  return data as Record<string, unknown>[];
}

export function parseCsvString(csvString: string): Record<string, unknown>[] {
  const result = Papa.parse(csvString, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  return result.data as Record<string, unknown>[];
}

export function summarizeAdReport(data: Record<string, unknown>[]): string {
  if (!data || data.length === 0) return '広告レポートデータなし';

  const headers = Object.keys(data[0]).join(', ');
  const totalRows = data.length;

  // 数値列の合計・平均を計算
  const numericSummary: Record<string, { sum: number; count: number }> = {};
  
  data.forEach(row => {
    Object.entries(row).forEach(([key, val]) => {
      const num = parseFloat(String(val).replace(/,/g, ''));
      if (!isNaN(num)) {
        if (!numericSummary[key]) numericSummary[key] = { sum: 0, count: 0 };
        numericSummary[key].sum += num;
        numericSummary[key].count += 1;
      }
    });
  });

  const summaryLines: string[] = [];
  Object.entries(numericSummary).forEach(([key, { sum, count }]) => {
    const avg = sum / count;
    summaryLines.push(`${key}: 合計=${sum.toFixed(1)}, 平均=${avg.toFixed(2)}`);
  });

  // サンプルデータ（最大5行）
  const sampleRows = data.slice(0, 5).map(row => 
    Object.entries(row).map(([k, v]) => `${k}:${v}`).join(' | ')
  );

  return `
【広告配信レポート概要】
列名: ${headers}
データ行数: ${totalRows}行

【数値サマリー】
${summaryLines.slice(0, 15).join('\n')}

【サンプルデータ（先頭5行）】
${sampleRows.join('\n')}
  `.trim();
}

export function summarizeClarityReport(data: Record<string, unknown>[], device: 'PC' | 'SP'): string {
  if (!data || data.length === 0) return `Clarity ${device}データなし`;

  const headers = Object.keys(data[0]).join(', ');
  const totalRows = data.length;

  const numericSummary: Record<string, { sum: number; count: number }> = {};
  data.forEach(row => {
    Object.entries(row).forEach(([key, val]) => {
      const num = parseFloat(String(val).replace(/,/g, '').replace(/%/g, ''));
      if (!isNaN(num)) {
        if (!numericSummary[key]) numericSummary[key] = { sum: 0, count: 0 };
        numericSummary[key].sum += num;
        numericSummary[key].count += 1;
      }
    });
  });

  const summaryLines: string[] = [];
  Object.entries(numericSummary).forEach(([key, { sum, count }]) => {
    const avg = sum / count;
    summaryLines.push(`${key}: 合計=${sum.toFixed(1)}, 平均=${avg.toFixed(2)}`);
  });

  const sampleRows = data.slice(0, 5).map(row =>
    Object.entries(row).map(([k, v]) => `${k}:${v}`).join(' | ')
  );

  return `
【Clarityレポート（${device}）概要】
列名: ${headers}
データ行数: ${totalRows}行

【数値サマリー】
${summaryLines.slice(0, 10).join('\n')}

【サンプルデータ（先頭5行）】
${sampleRows.join('\n')}
  `.trim();
}

export function summarizeAnalytics(data: Record<string, unknown>[]): string {
  if (!data || data.length === 0) return 'アナリティクスデータなし';

  const headers = Object.keys(data[0]).join(', ');
  const totalRows = data.length;

  const numericSummary: Record<string, { sum: number; count: number }> = {};
  data.forEach(row => {
    Object.entries(row).forEach(([key, val]) => {
      const num = parseFloat(String(val).replace(/,/g, '').replace(/%/g, ''));
      if (!isNaN(num)) {
        if (!numericSummary[key]) numericSummary[key] = { sum: 0, count: 0 };
        numericSummary[key].sum += num;
        numericSummary[key].count += 1;
      }
    });
  });

  const summaryLines: string[] = [];
  Object.entries(numericSummary).forEach(([key, { sum, count }]) => {
    const avg = sum / count;
    summaryLines.push(`${key}: 合計=${sum.toFixed(1)}, 平均=${avg.toFixed(2)}`);
  });

  const sampleRows = data.slice(0, 5).map(row =>
    Object.entries(row).map(([k, v]) => `${k}:${v}`).join(' | ')
  );

  return `
【アナリティクスデータ概要】
列名: ${headers}
データ行数: ${totalRows}行

【数値サマリー】
${summaryLines.slice(0, 10).join('\n')}

【サンプルデータ（先頭5行）】
${sampleRows.join('\n')}
  `.trim();
}
