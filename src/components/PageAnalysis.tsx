import { useState, useEffect } from 'react'
import { useLanguage } from '../i18n'
import { callAiModel, escapeHtml, loadModelSettings, ModelConfig } from '../utils/aiClient'

interface PageAnalysisProps {
  content: string
  onBack: () => void
}

export default function PageAnalysis({ content, onBack }: PageAnalysisProps) {
  const { t } = useLanguage()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [models, setModels] = useState<ModelConfig[]>([])
  const [selectedModelId, setSelectedModelId] = useState<string>('')

  useEffect(() => {
    loadModels()
  }, [])

  const loadModels = async () => {
    try {
      const settings = await loadModelSettings()
      if (settings?.models) {
        setModels(settings.models)
        setSelectedModelId(settings.defaultModelId || settings.models[0]?.id)
      }
    } catch (error) {
      console.error('Failed to load models:', error)
    }
  }

  const analyzePage = async () => {
    setLoading(true)
    setError('')
    setResult('')

    try {
      const text = await callAiModel({
        modelId: selectedModelId,
        systemPrompt: '你是一个专业的网页内容分析助手。请用中文回答。',
        prompt: `请分析以下网页内容，提供摘要和关键信息：\n\n${content.slice(0, 4000)}`,
        maxTokens: 2000,
        onChunk: (chunk) => setResult((prev) => prev + chunk)
      })
      setResult((prev) => prev || text)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '分析失败'
      console.error('API Error:', errorMessage)
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // 导出为 TXT
  const exportToTxt = () => {
    const content = `页面分析报告
${'='.repeat(30)}

分析结果:
${result}

生成时间: ${new Date().toLocaleString()}`

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `page-analysis-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  // 导出为 Word
  const exportToWord = () => {
    const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head>
<meta charset="utf-8">
<title>页面分析报告</title>
</head>
<body>
<h1>页面分析报告</h1>
<hr>
<h2>分析结果</h2>
<pre style="white-space: pre-wrap;">${escapeHtml(result)}</pre>
<p><em>生成时间: ${new Date().toLocaleString()}</em></p>
</body>
</html>`

    const blob = new Blob([html], { type: 'application/msword;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `page-analysis-${Date.now()}.doc`
    a.click()
    URL.revokeObjectURL(url)
  }

  // 导出为 PDF
  const exportToPdf = () => {
    const printContent = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>页面分析报告</title>
<style>
body { font-family: SimSun, serif; padding: 20px; }
h1 { text-align: center; }
pre { white-space: pre-wrap; background: #f9f9f9; padding: 10px; }
</style>
</head>
<body>
<h1>页面分析报告</h1>
<hr>
<h2>分析结果</h2>
<pre>${escapeHtml(result)}</pre>
<p style="text-align: right; color: #666;">生成时间: ${new Date().toLocaleString()}</p>
<script>window.onload = function() { window.print(); }</script>
</body>
</html>`

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
    }
  }

  return (
    <div className="p-4">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg">
          ←
        </button>
        <h1 className="text-lg font-semibold text-gray-800">{t.pageAnalysisTitle}</h1>
      </div>

      {/* 模型选择 */}
      <div className="mb-4">
        <label className="block text-xs text-gray-500 mb-1">{t.selectModel}</label>
        <select
          value={selectedModelId}
          onChange={(e) => setSelectedModelId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
        >
          {models.map(model => (
            <option key={model.id} value={model.id}>
              {model.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <button
          onClick={analyzePage}
          disabled={loading}
          className="w-full py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg transition-colors"
        >
          {loading ? t.analyzing : t.startAnalysis}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {result && (
        <div className="mb-4">
          <div className="flex justify-end gap-2 mb-2">
            <button onClick={exportToTxt} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200">TXT</button>
            <button onClick={exportToWord} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200">Word</button>
            <button onClick={exportToPdf} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200">PDF</button>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-700 whitespace-pre-wrap">{result}</div>
          </div>
        </div>
      )}

      {!loading && !result && !error && (
        <div className="text-sm text-gray-500">
          {t.pageAnalysisInstructions}
        </div>
      )}
    </div>
  )
}
