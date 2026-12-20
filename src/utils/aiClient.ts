export interface ModelConfig {
  id: string
  name: string
  model: string
  endpoint: string
  apiKey: string
  authType: 'Bearer' | 'ApiKey' | 'Basic'
}

export interface SettingsData {
  models: ModelConfig[]
  defaultModelId: string
}

export interface CallAiOptions {
  modelId: string
  prompt: string
  systemPrompt?: string
  maxTokens?: number
  onChunk?: (text: string) => void
  signal?: AbortSignal
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function loadModelSettings(): Promise<SettingsData | null> {
  const result = await chrome.storage.local.get(['modelSettings'])
  return (result.modelSettings as SettingsData) || null
}

function extractTextFromJson(data: any, isGoogle: boolean, isAnthropic: boolean): string {
  if (data.error) {
    throw new Error(data.error.message || String(data.error))
  }
  if (isGoogle) {
    return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
  }
  if (isAnthropic) {
    return data.content?.[0]?.text || ''
  }
  return data.choices?.[0]?.message?.content || ''
}

function extractDeltaFromEvent(
  eventData: any,
  isGoogle: boolean,
  isAnthropic: boolean
): string {
  if (isGoogle) {
    return eventData.candidates?.[0]?.content?.parts?.[0]?.text || ''
  }
  if (isAnthropic) {
    if (eventData.type === 'content_block_delta') {
      return eventData.delta?.text || ''
    }
    return ''
  }
  return eventData.choices?.[0]?.delta?.content || ''
}

export async function callAiModel({
  modelId,
  prompt,
  systemPrompt,
  maxTokens = 2000,
  onChunk,
  signal
}: CallAiOptions): Promise<string> {
  const settings = await loadModelSettings()
  if (!settings?.models?.length) {
    throw new Error('请先在设置中配置模型')
  }

  const selectedModel = settings.models.find(m => m.id === modelId) || settings.models[0]
  if (!selectedModel.endpoint || !selectedModel.apiKey) {
    throw new Error('请先在设置中配置 API 端点和 API Key')
  }

  const isAnthropic = selectedModel.endpoint.includes('anthropic.com')
  const isGoogle = selectedModel.endpoint.includes('googleapis.com')
  const shouldStream = typeof onChunk === 'function'

  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  }

  let endpoint = selectedModel.endpoint
  let body: Record<string, unknown>

  if (isGoogle) {
    // Google Gemini REST API expects x-goog-api-key header (or ?key= param)
    headers['x-goog-api-key'] = selectedModel.apiKey
    if (shouldStream && endpoint.includes(':generateContent')) {
      endpoint = endpoint.replace(':generateContent', ':streamGenerateContent')
      endpoint += endpoint.includes('?') ? '&alt=sse' : '?alt=sse'
    }
    body = {
      contents: [
        {
          parts: [
            { text: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt }
          ]
        }
      ],
      generationConfig: { maxOutputTokens: maxTokens }
    }
  } else if (isAnthropic) {
    // Anthropic Messages API expects x-api-key and anthropic-version
    headers['x-api-key'] = selectedModel.apiKey
    headers['anthropic-version'] = '2023-06-01'
    body = {
      model: selectedModel.model,
      max_tokens: maxTokens,
      ...(systemPrompt ? { system: systemPrompt } : {}),
      messages: [{ role: 'user', content: prompt }],
      ...(shouldStream ? { stream: true } : {})
    }
  } else {
    // OpenAI / compatible chat completions API
    if (selectedModel.authType === 'Bearer') {
      headers['Authorization'] = `Bearer ${selectedModel.apiKey}`
    } else if (selectedModel.authType === 'ApiKey') {
      headers['X-API-Key'] = selectedModel.apiKey
    } else if (selectedModel.authType === 'Basic') {
      headers['Authorization'] = `Basic ${btoa(selectedModel.apiKey)}`
    }

    const messages = systemPrompt
      ? [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ]
      : [{ role: 'user', content: prompt }]

    body = {
      model: selectedModel.model,
      messages,
      max_tokens: maxTokens,
      ...(shouldStream ? { stream: true } : {})
    }
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal
  })

  if (!response.ok) {
    const errorText = await response.text()
    try {
      const errorJson = JSON.parse(errorText)
      throw new Error(errorJson.error?.message || `API错误: ${response.status}`)
    } catch {
      throw new Error(`API请求失败: ${response.status} - ${errorText.slice(0, 100)}`)
    }
  }

  const contentType = response.headers.get('content-type') || ''

  // 流式 SSE 解析
  if (shouldStream && contentType.includes('text/event-stream') && response.body) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''
    let fullText = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split(/\r?\n/)
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data:')) continue

        const payload = trimmed.slice(5).trim()
        if (!payload || payload === '[DONE]') continue

        try {
          const eventData = JSON.parse(payload)
          if (eventData.error) {
            throw new Error(eventData.error.message || String(eventData.error))
          }
          const delta = extractDeltaFromEvent(eventData, isGoogle, isAnthropic)
          if (delta) {
            fullText += delta
            onChunk(delta)
          }
        } catch (err) {
          if (err instanceof SyntaxError) continue
          throw err
        }
      }
    }

    return fullText || '无结果'
  }

  // 回退：非流式 JSON 响应
  if (!contentType.includes('application/json')) {
    const text = await response.text()
    throw new Error(`API返回了非JSON格式: ${text.slice(0, 100)}`)
  }

  const data = await response.json()
  const text = extractTextFromJson(data, isGoogle, isAnthropic) || '无结果'
  if (shouldStream && text !== '无结果') {
    onChunk(text)
  }
  return text
}
