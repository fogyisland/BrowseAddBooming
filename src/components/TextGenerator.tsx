import { useState, useEffect } from 'react'
import { useLanguage } from '../i18n'
import { callAiModel, escapeHtml, loadModelSettings, ModelConfig } from '../utils/aiClient'

interface TextGeneratorProps {
  onBack: () => void
  onInsertAtCursor?: (text: string) => void
}

type GenerateType = 'article' | 'summary' | 'email' | 'social' | 'custom'

export default function TextGenerator({ onBack, onInsertAtCursor }: TextGeneratorProps) {
  const { t } = useLanguage()
  const [prompt, setPrompt] = useState('')
  const [generatedText, setGeneratedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [models, setModels] = useState<ModelConfig[]>([])
  const [selectedModelId, setSelectedModelId] = useState<string>('')
  const [generateType, setGenerateType] = useState<GenerateType>('custom')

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

  const generateText = async () => {
    if (!prompt.trim()) {
      setError(t.inputRequirements)
      return
    }

    setLoading(true)
    setError('')
    setGeneratedText('')

    try {
      const prompts: Record<GenerateType, string> = {
        article: `请根据以下要求生成一篇完整的文章：\n\n${prompt}`,
        summary: `请根据以下内容生成摘要：\n\n${prompt}`,
        email: `请根据以下要求生成一封专业的电子邮件：\n\n${prompt}`,
        social: `请根据以下要求生成社交媒体文案：\n\n${prompt}`,
        custom: `请根据以下要求生成文本：\n\n${prompt}`
      }

      const text = await callAiModel({
        modelId: selectedModelId,
        systemPrompt: '你是一个专业的文本生成助手。请直接输出生成的文本，不要添加任何解释。',
        prompt: prompts[generateType],
        maxTokens: 2000,
        onChunk: (chunk) => setGeneratedText((prev) => prev + chunk)
      })
      setGeneratedText((prev) => prev || text)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成失败'
      console.error('API Error:', errorMessage)
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // 导出为 TXT
  const exportToTxt = () => {
    const content = `文本生成结果
${'='.repeat(30)}

生成要求:
${prompt}

生成结果:
${generatedText}

生成时间: ${new Date().toLocaleString()}`

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `text-generated-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  // 导出为 Word
  const exportToWord = () => {
    const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head>
<meta charset="utf-8">
<title>文本生成结果</title>
</head>
<body>
<h1>文本生成结果</h1>
<hr>
<h2>生成要求</h2>
<pre style="white-space: pre-wrap;">${escapeHtml(prompt)}</pre>
<hr>
<h2>生成结果</h2>
<pre style="white-space: pre-wrap;">${escapeHtml(generatedText)}</pre>
<p><em>生成时间: ${new Date().toLocaleString()}</em></p>
</body>
</html>`

    const blob = new Blob([html], { type: 'application/msword;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `text-generated-${Date.now()}.doc`
    a.click()
    URL.revokeObjectURL(url)
  }

  // 复制到剪贴板
  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedText)
  }

  return (
    <div className="p-4">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg">
          ←
        </button>
        <h1 className="text-lg font-semibold text-gray-800">{t.textGeneratorTitle}</h1>
      </div>

      <div className="mb-3">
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

      <div className="mb-3">
        <label className="block text-xs text-gray-500 mb-1">{t.generateType}</label>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setGenerateType('article')}
            className={`px-2 py-1.5 rounded text-xs ${
              generateType === 'article' ? 'bg-green-500 text-white' : 'bg-green-50 text-green-600 hover:bg-green-100'
            }`}
          >
            {t.article}
          </button>
          <button
            onClick={() => setGenerateType('summary')}
            className={`px-2 py-1.5 rounded text-xs ${
              generateType === 'summary' ? 'bg-green-500 text-white' : 'bg-green-50 text-green-600 hover:bg-green-100'
            }`}
          >
            {t.summary}
          </button>
          <button
            onClick={() => setGenerateType('email')}
            className={`px-2 py-1.5 rounded text-xs ${
              generateType === 'email' ? 'bg-green-500 text-white' : 'bg-green-50 text-green-600 hover:bg-green-100'
            }`}
          >
            {t.email}
          </button>
          <button
            onClick={() => setGenerateType('social')}
            className={`px-2 py-1.5 rounded text-xs ${
              generateType === 'social' ? 'bg-green-500 text-white' : 'bg-green-50 text-green-600 hover:bg-green-100'
            }`}
          >
            {t.social}
          </button>
          <button
            onClick={() => setGenerateType('custom')}
            className={`px-2 py-1.5 rounded text-xs ${
              generateType === 'custom' ? 'bg-green-500 text-white' : 'bg-green-50 text-green-600 hover:bg-green-100'
            }`}
          >
            {t.custom}
          </button>
        </div>
      </div>

      <div className="mb-3">
        <label className="block text-xs text-gray-500 mb-1">{t.inputRequirements}</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            generateType === 'article' ? t.articleType :
            generateType === 'summary' ? t.summaryType :
            generateType === 'email' ? t.emailType :
            generateType === 'social' ? t.socialType :
            t.customType
          }
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-none"
          rows={4}
        />
      </div>

      <button
        onClick={generateText}
        disabled={loading}
        className="w-full py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-lg transition-colors mb-4"
      >
        {loading ? t.generating : t.generate}
      </button>

      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {generatedText && (
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs text-gray-500">{t.generateResult}</label>
            <div className="flex gap-2">
              {onInsertAtCursor && (
                <button onClick={() => onInsertAtCursor(generatedText)} className="text-xs px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600">{t.insertPage}</button>
              )}
              <button onClick={copyToClipboard} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200">{t.copy}</button>
              <button onClick={exportToTxt} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200">{t.exportTxt || 'TXT'}</button>
              <button onClick={exportToWord} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200">{t.export || 'Word'}</button>
            </div>
          </div>
          <textarea
            value={generatedText}
            onChange={(e) => setGeneratedText(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-500 resize-none"
            rows={8}
          />
        </div>
      )}

      {loading && (
        <div className="text-center py-4 text-gray-500">
          AI {t.generating}...
        </div>
      )}
    </div>
  )
}
