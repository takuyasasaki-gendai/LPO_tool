'use client';

import { useState } from 'react';
import {
  CheckCircle, AlertTriangle, TrendingUp, Download,
  ChevronDown, ChevronUp, Target, BarChart2, Lightbulb,
  Database, FileText, Zap
} from 'lucide-react';

interface IssueItem {
  issue: string;
  basis: string;
  solution: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
}

interface AnalysisResultData {
  overallEvaluation: string;
  lpIssues: IssueItem[];
  adIssues: IssueItem[];
  expectedEffects: string;
  summary: string;
}

interface AnalysisResultProps {
  result: AnalysisResultData;
  metadata: {
    clientName: string;
    analyzedAt: string;
    dataProvided: Record<string, boolean>;
  };
  onDownload: () => void;
  isDownloading: boolean;
}

const PRIORITY_CONFIG = {
  high: {
    label: '優先度：高',
    badgeClass: 'bg-red-100 text-red-700 border border-red-200',
    dotClass: 'bg-red-500',
    borderClass: 'border-l-red-500',
  },
  medium: {
    label: '優先度：中',
    badgeClass: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
    dotClass: 'bg-yellow-500',
    borderClass: 'border-l-yellow-500',
  },
  low: {
    label: '優先度：低',
    badgeClass: 'bg-green-100 text-green-700 border border-green-200',
    dotClass: 'bg-green-500',
    borderClass: 'border-l-green-500',
  },
};

function IssueCard({ item, index }: { item: IssueItem; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const config = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.medium;

  return (
    <div className={`bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 border-l-4 ${config.borderClass}`}>
      <div
        className="p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <span className="flex-shrink-0 w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
              {index + 1}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  {item.category}
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${config.badgeClass}`}>
                  {config.label}
                </span>
              </div>
              <p className="text-sm font-medium text-gray-800 leading-relaxed">{item.issue}</p>
            </div>
          </div>
          <button className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors p-1">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-50 animate-fade-in">
          <div className="pt-3 space-y-3">
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Database className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">根拠データ</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{item.basis}</p>
            </div>
            <div className="bg-emerald-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Lightbulb className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide">具体的改善策</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{item.solution}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AnalysisResult({
  result,
  metadata,
  onDownload,
  isDownloading,
}: AnalysisResultProps) {
  const [activeTab, setActiveTab] = useState<'lp' | 'ad'>('lp');

  const highPriorityLP = result.lpIssues?.filter(i => i.priority === 'high').length || 0;
  const highPriorityAd = result.adIssues?.filter(i => i.priority === 'high').length || 0;

  const dataLabels: Record<string, string> = {
    adReport: '広告レポート',
    clarityPC: 'Clarity PC',
    claritySP: 'Clarity SP',
    analytics: 'アナリティクス',
    ownLpUrl: '自社LP',
    competitorLpUrl: '競合LP',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ヘッダー */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-blue-200" />
              <span className="text-sm font-medium text-blue-200">分析完了</span>
            </div>
            <h2 className="text-2xl font-bold">
              {metadata.clientName ? `${metadata.clientName} ` : ''}LPO分析レポート
            </h2>
            <p className="text-blue-200 text-sm mt-1">
              {new Date(metadata.analyzedAt).toLocaleString('ja-JP')}
            </p>
          </div>
          <button
            onClick={onDownload}
            disabled={isDownloading}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 disabled:opacity-60 border border-white/30 flex-shrink-0"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm">{isDownloading ? '生成中...' : 'Excel DL'}</span>
          </button>
        </div>

        {/* 使用データバッジ */}
        <div className="flex flex-wrap gap-2 mt-4">
          {Object.entries(metadata.dataProvided).map(([key, provided]) =>
            provided ? (
              <span key={key} className="text-xs bg-white/20 text-white px-2.5 py-1 rounded-full border border-white/30">
                ✓ {dataLabels[key] || key}
              </span>
            ) : null
          )}
        </div>
      </div>

      {/* サマリーカード */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card col-span-1 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
            <span className="text-sm font-semibold text-gray-700">LP 優先対応</span>
          </div>
          <p className="text-3xl font-bold text-red-600">{highPriorityLP}<span className="text-lg text-gray-400 ml-1">件</span></p>
          <p className="text-xs text-gray-500 mt-1">全{result.lpIssues?.length || 0}件中</p>
        </div>

        <div className="card col-span-1 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <BarChart2 className="w-4 h-4 text-orange-500" />
            </div>
            <span className="text-sm font-semibold text-gray-700">広告 優先対応</span>
          </div>
          <p className="text-3xl font-bold text-orange-600">{highPriorityAd}<span className="text-lg text-gray-400 ml-1">件</span></p>
          <p className="text-xs text-gray-500 mt-1">全{result.adIssues?.length || 0}件中</p>
        </div>

        <div className="card col-span-1 md:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
            <span className="text-sm font-semibold text-gray-700">期待CVR改善</span>
          </div>
          <p className="text-3xl font-bold text-green-600">+<span className="text-lg">分析済</span></p>
          <p className="text-xs text-gray-500 mt-1">詳細は下記を参照</p>
        </div>
      </div>

      {/* 総合評価 */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-bold text-gray-800">総合評価</h3>
        </div>
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{result.overallEvaluation}</p>
      </div>

      {/* タブ切り替え */}
      <div>
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('lp')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === 'lp'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            <Target className="w-4 h-4" />
            LP課題と改善案
            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold ${
              activeTab === 'lp' ? 'bg-white/30 text-white' : 'bg-gray-100 text-gray-600'
            }`}>
              {result.lpIssues?.length || 0}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('ad')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === 'ad'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            広告配信課題と改善案
            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold ${
              activeTab === 'ad' ? 'bg-white/30 text-white' : 'bg-gray-100 text-gray-600'
            }`}>
              {result.adIssues?.length || 0}
            </span>
          </button>
        </div>

        <div className="space-y-3">
          {activeTab === 'lp' && (
            <div className="space-y-3">
              {result.lpIssues?.map((item, idx) => (
                <IssueCard key={idx} item={item} index={idx} />
              ))}
            </div>
          )}
          {activeTab === 'ad' && (
            <div className="space-y-3">
              {result.adIssues?.map((item, idx) => (
                <IssueCard key={idx} item={item} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 期待される効果 */}
      <div className="bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-bold text-emerald-800">期待される効果</h3>
        </div>
        <p className="text-emerald-900 leading-relaxed whitespace-pre-wrap">{result.expectedEffects}</p>
      </div>

      {/* 再ダウンロードボタン */}
      <div className="flex justify-center">
        <button
          onClick={onDownload}
          disabled={isDownloading}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-60"
        >
          <Download className="w-5 h-5" />
          {isDownloading ? 'Excelファイル生成中...' : 'Excelレポートをダウンロード'}
        </button>
      </div>
    </div>
  );
}
