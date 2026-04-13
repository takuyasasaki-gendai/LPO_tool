import * as XLSX from 'xlsx';

export interface AnalysisResult {
  overallEvaluation: string;
  lpIssues: IssueItem[];
  adIssues: IssueItem[];
  expectedEffects: string;
  summary: string;
}

export interface IssueItem {
  issue: string;
  basis: string;
  solution: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
}

export function exportToExcel(result: AnalysisResult, clientName?: string): Buffer {
  const workbook = XLSX.utils.book_new();
  const now = new Date();
  const dateStr = now.toLocaleDateString('ja-JP');

  // ===== シート1: サマリー =====
  const summaryData = [
    ['LPO分析レポート'],
    [`生成日時: ${now.toLocaleString('ja-JP')}`],
    [clientName ? `クライアント: ${clientName}` : ''],
    [''],
    ['【総合評価】'],
    [result.overallEvaluation],
    [''],
    ['【期待効果】'],
    [result.expectedEffects],
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  summarySheet['!cols'] = [{ wch: 80 }];

  // セルスタイル（タイトル行）
  if (summarySheet['A1']) {
    summarySheet['A1'].s = {
      font: { bold: true, sz: 16, color: { rgb: '1e3a8a' } },
      fill: { fgColor: { rgb: 'dbeafe' } },
    };
  }

  XLSX.utils.book_append_sheet(workbook, summarySheet, 'サマリー');

  // ===== シート2: LP課題と改善案 =====
  const lpHeaders = [
    ['No.', 'カテゴリ', '優先度', '課題', '根拠データ', '具体的改善策']
  ];

  const lpRows = result.lpIssues.map((item, idx) => [
    idx + 1,
    item.category || 'LP改善',
    getPriorityLabel(item.priority),
    item.issue,
    item.basis,
    item.solution,
  ]);

  const lpSheetData = [...lpHeaders, ...lpRows];
  const lpSheet = XLSX.utils.aoa_to_sheet(lpSheetData);
  lpSheet['!cols'] = [
    { wch: 5 },   // No.
    { wch: 15 },  // カテゴリ
    { wch: 10 },  // 優先度
    { wch: 40 },  // 課題
    { wch: 40 },  // 根拠
    { wch: 50 },  // 改善策
  ];
  lpSheet['!rows'] = [{ hpt: 20 }];

  XLSX.utils.book_append_sheet(workbook, lpSheet, 'LP課題と改善案');

  // ===== シート3: 広告配信課題と改善案 =====
  const adHeaders = [
    ['No.', 'カテゴリ', '優先度', '課題', '根拠データ', '具体的改善策']
  ];

  const adRows = result.adIssues.map((item, idx) => [
    idx + 1,
    item.category || '広告配信改善',
    getPriorityLabel(item.priority),
    item.issue,
    item.basis,
    item.solution,
  ]);

  const adSheetData = [...adHeaders, ...adRows];
  const adSheet = XLSX.utils.aoa_to_sheet(adSheetData);
  adSheet['!cols'] = [
    { wch: 5 },
    { wch: 15 },
    { wch: 10 },
    { wch: 40 },
    { wch: 40 },
    { wch: 50 },
  ];

  XLSX.utils.book_append_sheet(workbook, adSheet, '広告配信課題と改善案');

  // ===== シート4: アクションプラン =====
  const allIssues = [
    ...result.lpIssues.map(i => ({ ...i, type: 'LP' })),
    ...result.adIssues.map(i => ({ ...i, type: '広告配信' })),
  ].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const actionHeaders = [
    ['優先順位', '種別', '優先度', '実施内容（改善策）', '期待効果', '担当', '期限', '状況']
  ];

  const actionRows = allIssues.map((item, idx) => [
    idx + 1,
    item.type,
    getPriorityLabel(item.priority),
    item.solution,
    '',
    '',
    '',
    '未着手',
  ]);

  const actionSheetData = [...actionHeaders, ...actionRows];
  const actionSheet = XLSX.utils.aoa_to_sheet(actionSheetData);
  actionSheet['!cols'] = [
    { wch: 10 },
    { wch: 12 },
    { wch: 10 },
    { wch: 50 },
    { wch: 25 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
  ];

  XLSX.utils.book_append_sheet(workbook, actionSheet, 'アクションプラン');

  // バッファとして出力
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  return buffer;
}

function getPriorityLabel(priority: string): string {
  switch (priority) {
    case 'high': return '🔴 高';
    case 'medium': return '🟡 中';
    case 'low': return '🟢 低';
    default: return priority;
  }
}
