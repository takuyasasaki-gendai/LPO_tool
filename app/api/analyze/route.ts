import { NextRequest, NextResponse } from 'next/server';
import { parseExcelBuffer, parseCsvString, summarizeAdReport, summarizeClarityReport, summarizeAnalytics } from '@/lib/parseFiles';
import { generateAnalysis } from '@/lib/openaiClient';
import { buildAnalysisPrompt, SYSTEM_PROMPT } from '@/lib/buildPrompt';

export const runtime = 'nodejs';
export const maxDuration = 120;

async function fetchLpContent(url: string): Promise<string> {
  if (!url || !url.startsWith('http')) return '';
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LPO-Analyzer/1.0)',
      },
      signal: AbortSignal.timeout(15000),
    });
    
    if (!response.ok) return `(取得失敗: ${response.status})`;
    
    const html = await response.text();
    
    // HTMLタグを除去してテキストのみ抽出
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim();
    
    return text.substring(0, 4000);
  } catch {
    return '(URLのコンテンツ取得に失敗しました)';
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    // ファイルの取得
    const adReportFile = formData.get('adReport') as File | null;
    const clarityPCFile = formData.get('clarityPC') as File | null;
    const claritySPFile = formData.get('claritySP') as File | null;
    const analyticsFile = formData.get('analytics') as File | null;
    const ownLpUrl = (formData.get('ownLpUrl') as string) || '';
    const competitorLpUrl = (formData.get('competitorLpUrl') as string) || '';
    const clientName = (formData.get('clientName') as string) || '';
    const additionalNote = (formData.get('additionalNote') as string) || '';

    // データが一つも無い場合はエラー
    if (!adReportFile && !clarityPCFile && !claritySPFile && !analyticsFile && !ownLpUrl && !competitorLpUrl) {
      return NextResponse.json(
        { error: '少なくとも1つのデータを入力してください' },
        { status: 400 }
      );
    }

    // ファイルパース
    let adReportSummary = '';
    let clarityPCSummary = '';
    let claritySPSummary = '';
    let analyticsSummary = '';

    if (adReportFile) {
      const arrayBuffer = await adReportFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileName = adReportFile.name.toLowerCase();
      
      let data: Record<string, unknown>[];
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        data = parseExcelBuffer(buffer);
      } else {
        const csvStr = new TextDecoder('utf-8').decode(buffer);
        data = parseCsvString(csvStr);
      }
      adReportSummary = summarizeAdReport(data);
    }

    if (clarityPCFile) {
      const arrayBuffer = await clarityPCFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileName = clarityPCFile.name.toLowerCase();
      
      let data: Record<string, unknown>[];
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        data = parseExcelBuffer(buffer);
      } else {
        const csvStr = new TextDecoder('utf-8').decode(buffer);
        data = parseCsvString(csvStr);
      }
      clarityPCSummary = summarizeClarityReport(data, 'PC');
    }

    if (claritySPFile) {
      const arrayBuffer = await claritySPFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileName = claritySPFile.name.toLowerCase();
      
      let data: Record<string, unknown>[];
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        data = parseExcelBuffer(buffer);
      } else {
        const csvStr = new TextDecoder('utf-8').decode(buffer);
        data = parseCsvString(csvStr);
      }
      claritySPSummary = summarizeClarityReport(data, 'SP');
    }

    if (analyticsFile) {
      const arrayBuffer = await analyticsFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileName = analyticsFile.name.toLowerCase();
      
      let data: Record<string, unknown>[];
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        data = parseExcelBuffer(buffer);
      } else {
        const csvStr = new TextDecoder('utf-8').decode(buffer);
        data = parseCsvString(csvStr);
      }
      analyticsSummary = summarizeAnalytics(data);
    }

    // LP URLのコンテンツ取得
    const [ownLpContent, competitorLpContent] = await Promise.all([
      fetchLpContent(ownLpUrl),
      fetchLpContent(competitorLpUrl),
    ]);

    // AIプロンプト生成
    const prompt = buildAnalysisPrompt({
      adReportSummary,
      clarityPCSummary,
      claritySPSummary,
      analyticsSummary,
      ownLpUrl,
      ownLpContent,
      competitorLpUrl,
      competitorLpContent,
      clientName,
      additionalNote,
    });

    // AI分析実行
    const analysisText = await generateAnalysis(prompt, SYSTEM_PROMPT);

    // JSONパース
    let analysisResult;
    try {
      // JSONブロックの抽出
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('JSON not found in response');
      analysisResult = JSON.parse(jsonMatch[0]);
    } catch {
      // パースに失敗した場合はフォールバック
      analysisResult = {
        overallEvaluation: analysisText.substring(0, 500),
        summary: '分析完了。詳細は下記をご確認ください。',
        lpIssues: [
          {
            category: 'FV/ファーストビュー',
            priority: 'high',
            issue: '分析データの解析に一部問題が発生しました。再度お試しください。',
            basis: analysisText.substring(0, 200),
            solution: 'データを確認の上、再分析をお試しください。',
          }
        ],
        adIssues: [
          {
            category: 'ターゲティング',
            priority: 'medium',
            issue: '分析データの解析に一部問題が発生しました。',
            basis: '---',
            solution: 'データを確認の上、再分析をお試しください。',
          }
        ],
        expectedEffects: '詳細な分析には適切なデータの入力が必要です。',
      };
    }

    // セッションストレージ用にIDを付与して返す
    const resultId = Date.now().toString();
    
    return NextResponse.json({
      success: true,
      resultId,
      result: analysisResult,
      metadata: {
        clientName,
        analyzedAt: new Date().toISOString(),
        dataProvided: {
          adReport: !!adReportFile,
          clarityPC: !!clarityPCFile,
          claritySP: !!claritySPFile,
          analytics: !!analyticsFile,
          ownLpUrl: !!ownLpUrl,
          competitorLpUrl: !!competitorLpUrl,
        }
      }
    });

  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { 
        error: '分析中にエラーが発生しました。',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
