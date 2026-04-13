'use client';

import { useState } from 'react';
import FileUploadZone from '@/components/FileUploadZone';
import AnalysisResult from '@/components/AnalysisResult';
import {
  BarChart2, Globe, Sparkles, RefreshCw, ChevronRight,
  FileSpreadsheet, Activity, Monitor, Smartphone, Search, Users
} from 'lucide-react';

interface AnalysisResultData {
  overallEvaluation: string;
  lpIssues: Array<{
    issue: string;
    basis: string;
    solution: string;
    priority: 'high' | 'medium' | 'low';
    category: string;
  }>;
  adIssues: Array<{
    issue: string;
    basis: string;
    solution: string;
    priority: 'high' | 'medium' | 'low';
    category: string;
  }>;
  expectedEffects: string;
  summary: string;
}

interface AnalysisResponse {
  success: boolean;
  result: AnalysisResultData;
  metadata: {
    clientName: string;
    analyzedAt: string;
    dataProvided: Record<string, boolean>;
  };
  error?: string;
}

export default function Home() {
  // ファイルステート
  const [adReportFile, setAdReportFile] = useState<File | null>(null);
  const [clarityPCFile, setClarityPCFile] = useState<File | null>(null);
  const [claritySPFile, setClaritySPFile] = useState<File | null>(null);
  const [analyticsFile, setAnalyticsFile] = useState<File | null>(null);

  // URL・テキストステート
  const [ownLpUrl, setOwnLpUrl] = useState('');
  const [competitorLpUrl, setCompetitorLpUrl] = useState('');
  const [clientName, setClientName] = useState('');
  const [additionalNote, setAdditionalNote] = useState('');

  // UI ステート
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResultData | null>(null);
  const [metadata, setMetadata] = useState<AnalysisResponse['metadata'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasAnyInput = adReportFile || clarityPCFile || claritySPFile || analyticsFile || ownLpUrl || competitorLpUrl;

  const handleAnalyze = async () => {
    if (!hasAnyInput) {
      setError('少なくとも1つのデータを入力してください');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    setProgress(10);
    setProgressMessage('ファイルを読み込んでいます...');

    try {
      const formData = new FormData();
      if (adReportFile) formData.append('adReport', adReportFile);
      if (clarityPCFile) formData.append('clarityPC', clarityPCFile);
      if (claritySPFile) formData.append('claritySP', claritySPFile);
      if (analyticsFile) formData.append('analytics', analyticsFile);
      formData.append('ownLpUrl', ownLpUrl);
      formData.append('competitorLpUrl', competitorLpUrl);
      formData.append('clientName', clientName);
      formData.append('additionalNote', additionalNote);

      setProgress(30);
      setProgressMessage('LPのコンテンツを解析しています...');

      // プログレス演出
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 80) {
            clearInterval(progressInterval);
            return 80;
          }
          if (prev > 50) setProgressMessage('AIが多角的な分析を行っています...');
          return prev + 3;
        });
      }, 1000);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setProgress(90);
      setProgressMessage('分析結果を整理しています...');

      const data: AnalysisResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || '分析に失敗しました');
      }

      setProgress(100);
      setProgressMessage('完了！');
      setAnalysisResult(data.result);
      setMetadata(data.metadata);

      // 結果にスクロール
      setTimeout(() => {
        document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);

    } catch (err) {
      setError(err instanceof Error ? err.message : '分析中にエラーが発生しました');
    } finally {
      setIsAnalyzing(false);
      setTimeout(() => {
        setProgress(0);
        setProgressMessage('');
      }, 1000);
    }
  };

  const handleDownload = async () => {
    if (!analysisResult) return;

    setIsDownloading(true);
    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          result: analysisResult,
          clientName: clientName || metadata?.clientName,
        }),
      });

      if (!response.ok) throw new Error('ダウンロードに失敗しました');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const contentDisposition = response.headers.get('Content-Disposition');
      const filenameMatch = contentDisposition?.match(/filename\*=UTF-8''(.+)/);
      a.download = filenameMatch ? decodeURIComponent(filenameMatch[1]) : 'LPO分析レポート.xlsx';
      
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ダウンロードに失敗しました');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleReset = () => {
    setAdReportFile(null);
    setClarityPCFile(null);
    setClaritySPFile(null);
    setAnalyticsFile(null);
    setOwnLpUrl('');
    setCompetitorLpUrl('');
    setClientName('');
    setAdditionalNote('');
    setAnalysisResult(null);
    setMetadata(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      {/* ヘッダー */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">LPO分析ツール</h1>
              <p className="text-xs text-gray-500 leading-none mt-0.5">AI-Powered LP & 広告改善提案</p>
            </div>
          </div>
          {analysisResult && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-100"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              新規分析
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* ヒーローセクション */}
        {!analysisResult && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold px-4 py-2 rounded-full mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              GPT-5 × マーケティング専門分析
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              データを入力するだけで<br className="md:hidden" />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                プロ品質の改善提案
              </span>を自動生成
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto text-sm md:text-base">
              広告レポート・Clarity・アナリティクス・LP URLを統合分析。<br />
              LP課題と広告配信課題をAIが多角的に洗い出し、Excelでダウンロード可能。
            </p>
          </div>
        )}

        {/* 入力フォーム */}
        {!analysisResult && (
          <div className="space-y-6">
            {/* クライアント情報 */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4 text-gray-600" />
                </div>
                <h3 className="font-bold text-gray-800">基本情報</h3>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">任意</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">クライアント名</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="例：株式会社〇〇"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">補足メモ（背景情報等）</label>
                  <input
                    type="text"
                    value={additionalNote}
                    onChange={e => setAdditionalNote(e.target.value)}
                    placeholder="例：BtoB向けSaaS、CPAの目標値は5,000円"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </div>

            {/* ファイルアップロード */}
            <div className="card">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="font-bold text-gray-800">データファイル</h3>
                <span className="text-xs bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-full">Excel / CSV</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FileUploadZone
                  label="広告配信レポート"
                  description="媒体別・クリエイティブ別の数値"
                  value={adReportFile}
                  onChange={setAdReportFile}
                  color="blue"
                />
                <FileUploadZone
                  label="Clarity レポート（PC）"
                  description="PCでのクリック・スクロールデータ"
                  value={clarityPCFile}
                  onChange={setClarityPCFile}
                  color="purple"
                />
                <FileUploadZone
                  label="Clarity レポート（SP）"
                  description="スマホでのクリック・スクロールデータ"
                  value={claritySPFile}
                  onChange={setClaritySPFile}
                  color="orange"
                />
                <FileUploadZone
                  label="アナリティクスデータ"
                  description="滞在時間・直帰率・イベント等"
                  value={analyticsFile}
                  onChange={setAnalyticsFile}
                  color="green"
                />
              </div>
            </div>

            {/* URL入力 */}
            <div className="card">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <Globe className="w-4 h-4 text-indigo-600" />
                </div>
                <h3 className="font-bold text-gray-800">LP URL</h3>
                <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-200 px-2 py-0.5 rounded-full">自動コンテンツ取得</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 flex items-center gap-1">
                    <Monitor className="w-3 h-3" />
                    自社 LP URL
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="url"
                      value={ownLpUrl}
                      onChange={e => setOwnLpUrl(e.target.value)}
                      placeholder="https://example.com/lp"
                      className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 flex items-center gap-1">
                    <Smartphone className="w-3 h-3" />
                    競合 LP URL
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="url"
                      value={competitorLpUrl}
                      onChange={e => setCompetitorLpUrl(e.target.value)}
                      placeholder="https://competitor.com/lp"
                      className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* エラー表示 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* 分析ボタン */}
            <div className="flex flex-col items-center gap-3">
              {isAnalyzing && (
                <div className="w-full max-w-md">
                  <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                    <span>{progressMessage}</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full progress-bar rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !hasAnyInput}
                className="btn-primary flex items-center gap-3 text-base px-10 py-4 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    AI分析中...（約60〜90秒）
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    AI分析を開始する
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {!hasAnyInput && (
                <p className="text-xs text-gray-400">↑ 少なくとも1つのデータを入力してください</p>
              )}
            </div>
          </div>
        )}

        {/* 分析結果 */}
        {analysisResult && metadata && (
          <div id="result-section">
            <AnalysisResult
              result={analysisResult}
              metadata={metadata}
              onDownload={handleDownload}
              isDownloading={isDownloading}
            />
          </div>
        )}
      </main>

      {/* フッター */}
      <footer className="mt-16 pb-8 text-center text-xs text-gray-400">
        <p>LPO分析ツール — AI-Powered Marketing Analysis</p>
        <p className="mt-1">※ 分析結果はAIによる提案であり、実際の効果を保証するものではありません</p>
      </footer>
    </div>
  );
}
