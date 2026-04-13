export interface PromptInput {
  adReportSummary: string;
  clarityPCSummary: string;
  claritySPSummary: string;
  analyticsSummary: string;
  ownLpUrl: string;
  ownLpContent: string;
  competitorLpUrl: string;
  competitorLpContent: string;
  clientName?: string;
  additionalNote?: string;
}

export const SYSTEM_PROMPT = `あなたは、獲得特化型のWebマーケティングコンサルタントおよびLPOスペシャリストです。
提供される複数のデータセットを統合的に分析し、売上（CV）を最大化するための具体的な改善提案を作成してください。

# 分析の基本姿勢
- 数値の羅列ではなく「なぜその数値になっているのか」という仮説を重視してください
- 営業担当者がクライアントにそのまま提案できる、説得力のある論理構成にしてください
- 実行可能で具体的な改善策を提示してください

# 出力は必ず以下のJSON形式で返してください（マークダウンのコードブロックなしで、純粋なJSONのみ）:
{
  "overallEvaluation": "総合評価テキスト（300-500文字）",
  "summary": "エグゼクティブサマリー（200文字）",
  "lpIssues": [
    {
      "category": "FV/ファーストビュー",
      "priority": "high",
      "issue": "課題の説明",
      "basis": "どのデータから判断したか",
      "solution": "具体的改善策"
    }
  ],
  "adIssues": [
    {
      "category": "ターゲティング",
      "priority": "high", 
      "issue": "課題の説明",
      "basis": "どのデータから判断したか",
      "solution": "具体的改善策"
    }
  ],
  "expectedEffects": "期待される効果テキスト（200-300文字）"
}

priorityは "high"、"medium"、"low" のいずれかにしてください。
lpIssuesは最低5個、最大10個。adIssuesは最低5個、最大10個の課題を挙げてください。
各categoryは以下から選んでください：
LP: FV/ファーストビュー, CTA/ボタン, コピー/訴求, 構成/フロー, SP最適化, 信頼性/社会的証明, フォーム, 競合差別化
広告: ターゲティング, クリエイティブ, 入札/予算, キャンペーン構造, 訴求ミスマッチ, 媒体最適化, 計測/トラッキング, セグメント
`;

export function buildAnalysisPrompt(input: PromptInput): string {
  return `
# 分析対象データ

${input.clientName ? `## クライアント名\n${input.clientName}\n` : ''}

## 1. 広告配信レポート
${input.adReportSummary || '（データなし）'}

## 2. Clarityレポート（PC）
${input.clarityPCSummary || '（データなし）'}

## 3. Clarityレポート（SP）
${input.claritySPSummary || '（データなし）'}

## 4. アナリティクスデータ
${input.analyticsSummary || '（データなし）'}

## 5. 自社LP情報
URL: ${input.ownLpUrl || '（未入力）'}
${input.ownLpContent ? `コンテンツ:\n${input.ownLpContent.substring(0, 3000)}` : '（コンテンツ未取得）'}

## 6. 競合LP情報
URL: ${input.competitorLpUrl || '（未入力）'}
${input.competitorLpContent ? `コンテンツ:\n${input.competitorLpContent.substring(0, 3000)}` : '（コンテンツ未取得）'}

${input.additionalNote ? `## 7. 追加メモ・背景情報\n${input.additionalNote}` : ''}

# 分析指示

## Step 1: ギャップ分析（広告 × LP）
- 広告のCTRが高いのにLPで直帰している箇所はないか？
- 広告文の訴求とLPのFVの訴求にズレはないか？

## Step 2: ユーザー行動分析（Clarity × アナリティクス）
- ヒートマップ上、熟読されているがCVに至っていないセクションはどこか？
- 全く読まれずに読み飛ばされている重要コンテンツはないか？
- デバイス別（PC/SP）で離脱ポイントに顕著な差はあるか？

## Step 3: 競合比較分析（自社LP × 競合LP）
- 競合と比較して、自社のUSPやオファーは魅力的か？
- ユーザーが競合を選んでしまう決定的な理由は何か？

以上の分析を踏まえ、指定されたJSON形式で回答してください。
  `.trim();
}
