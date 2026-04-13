import { NextRequest, NextResponse } from 'next/server';
import { exportToExcel } from '@/lib/exportExcel';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { result, clientName } = body;

    if (!result) {
      return NextResponse.json({ error: '分析結果がありません' }, { status: 400 });
    }

    const buffer = exportToExcel(result, clientName);
    
    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const safeClientName = clientName ? `_${clientName.replace(/[^a-zA-Z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, '')}` : '';
    const filename = `LPO分析レポート${safeClientName}_${dateStr}.xlsx`;
    
    const uint8Array = new Uint8Array(buffer);
    return new NextResponse(uint8Array, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json(
      { error: 'Excelファイルの生成に失敗しました' },
      { status: 500 }
    );
  }
}
