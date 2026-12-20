import { useState, useEffect } from 'react'
import { useLanguage } from '../i18n'
import { FileText, PenTool, Sparkles, Link2, ClipboardList, Globe, Search, Shield, Lock, Mail, Database, BarChart3, PanelLeft, Settings, Zap, Package, Activity } from 'lucide-react'

interface PopupProps {
  onAnalyzePage: () => void
  onOptimizeText: () => void
  onGenerateText: () => void
  onOpenSettings: () => void
  onAnalyzeLinks?: () => void
  onOpenPageInfo?: () => void
  onOpenExtractor?: () => void
  onOpenVideoSniffer?: () => void
  onOpenAdminSniffer?: () => void
  onOpenSecurityAnalyzer?: () => void
  onOpenUrlDecoder?: () => void
  onOpenEmailHeaderParser?: () => void
  onOpenDomainLookup?: () => void
  onOpenWhoisLookup?: () => void
  onOpenDataParser?: () => void
  onOpenNetworkAnalyzer?: () => void
  onOpenResourceAnalyzer?: () => void
}

export default function Popup({ onAnalyzePage, onOptimizeText, onGenerateText, onOpenSettings, onAnalyzeLinks, onOpenPageInfo, onOpenExtractor, onOpenVideoSniffer, onOpenAdminSniffer, onOpenSecurityAnalyzer, onOpenUrlDecoder, onOpenEmailHeaderParser, onOpenDomainLookup, onOpenWhoisLookup, onOpenDataParser, onOpenNetworkAnalyzer, onOpenResourceAnalyzer }: PopupProps) {
  const { t } = useLanguage()
  const [sidePanelEnabled, setSidePanelEnabled] = useState(false)
  const [customIcon, setCustomIcon] = useState<string>('')

  useEffect(() => {
    chrome.storage.local.get(['customIcon']).then((res) => {
      if (res.customIcon) {
        setCustomIcon(res.customIcon)
      }
    }).catch(() => {})
  }, [])

  const handleToggleSidePanel = async () => {
    const newValue = !sidePanelEnabled
    setSidePanelEnabled(newValue)
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tab?.id) {
        if (newValue) {
          // 启用并打开侧边栏
          await chrome.sidePanel.setOptions({
            tabId: tab.id,
            path: 'sidepanel.html',
            enabled: true
          })
          await chrome.sidePanel.open({ tabId: tab.id })
        } else {
          // 禁用侧边栏
          await chrome.sidePanel.setOptions({
            tabId: tab.id,
            enabled: false
          })
        }
      }
    } catch (e) {
      console.error('Side panel error:', e)
    }
  }

  return (
    <div className="p-4">
      {/* 顶部标题栏：图标 + 标题 + 侧边栏开关 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-orange-400 rounded-full flex items-center justify-center overflow-hidden shrink-0">
            {customIcon ? (
              <img src={customIcon} alt="Icon" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[24px] leading-none">👶</span>
            )}
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-800">{t.aiAssistant}</h1>
            <p className="text-sm text-gray-500">{t.analyzePageDesc}</p>
          </div>
        </div>
        {/* 侧边栏开关 Toggle */}
        <div className="flex items-center gap-3">
          {/* 快捷键提示 */}
          <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
            <span className="px-1.5 py-0.5 bg-gray-100 rounded">Ctrl+Shift+A</span>
            <span className="px-1.5 py-0.5 bg-gray-100 rounded">Ctrl+Shift+J</span>
          </div>
          <button
            onClick={onOpenSettings}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title={t.settings}
          >
            <Settings className="w-6 h-6 text-gray-600" />
          </button>
          <button
            onClick={handleToggleSidePanel}
            className="flex items-center gap-2 group px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            title={sidePanelEnabled ? t.closeSidebar : t.openSidebar}
          >
            <PanelLeft className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-600">{t.sidebarMode}</span>
            <div
              className={`relative w-10 h-5 rounded-full transition-colors ${
                sidePanelEnabled ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                  sidePanelEnabled ? 'translate-x-5' : ''
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={onAnalyzePage}
          className="p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.analyzePage}</div>
            <div className="text-xs text-gray-500 truncate">{t.analyzePageDesc}</div>
          </div>
        </button>

        <button
          onClick={onOptimizeText}
          className="p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-purple-500 rounded-lg flex items-center justify-center">
            <PenTool className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.optimizeText}</div>
            <div className="text-xs text-gray-500 truncate">{t.optimizeTextDesc}</div>
          </div>
        </button>

        <button
          onClick={onGenerateText}
          className="p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-green-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.generateText}</div>
            <div className="text-xs text-gray-500 truncate">{t.generateTextDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenNetworkAnalyzer?.()}
          className="p-3 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-emerald-500 rounded-lg flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.networkAnalysis}</div>
            <div className="text-xs text-gray-500 truncate">{t.networkAnalysisDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenResourceAnalyzer?.()}
          className="p-3 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-amber-500 rounded-lg flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.resourceAnalysis}</div>
            <div className="text-xs text-gray-500 truncate">{t.resourceAnalysisDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onAnalyzeLinks ? onAnalyzeLinks() : onOpenSettings()}
          className="p-3 bg-pink-50 hover:bg-pink-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-pink-500 rounded-lg flex items-center justify-center">
            <Link2 className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.linkAnalyzer}</div>
            <div className="text-xs text-gray-500 truncate">{t.linkAnalyzerDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenPageInfo ? onOpenPageInfo() : onOpenSettings()}
          className="p-3 bg-cyan-50 hover:bg-cyan-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-cyan-500 rounded-lg flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.pageInfo}</div>
            <div className="text-xs text-gray-500 truncate">{t.pageInfoDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenExtractor ? onOpenExtractor() : onOpenSettings()}
          className="p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.contentExtractor}</div>
            <div className="text-xs text-gray-500 truncate">{t.contentExtractorDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenVideoSniffer ? onOpenVideoSniffer() : onOpenSettings()}
          className="p-3 bg-red-50 hover:bg-red-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-red-500 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.videoSniffer}</div>
            <div className="text-xs text-gray-500 truncate">{t.videoSnifferDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenAdminSniffer ? onOpenAdminSniffer() : onOpenSettings()}
          className="p-3 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-indigo-500 rounded-lg flex items-center justify-center">
            <Search className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.adminSniffer}</div>
            <div className="text-xs text-gray-500 truncate">{t.adminSnifferDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenSecurityAnalyzer ? onOpenSecurityAnalyzer() : onOpenSettings()}
          className="p-3 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-rose-500 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.securityAnalyzer}</div>
            <div className="text-xs text-gray-500 truncate">{t.securityAnalyzerDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenUrlDecoder ? onOpenUrlDecoder() : onOpenSettings()}
          className="p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.urlDecoder}</div>
            <div className="text-xs text-gray-500 truncate">{t.urlDecoderDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenEmailHeaderParser ? onOpenEmailHeaderParser() : onOpenSettings()}
          className="p-3 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-teal-500 rounded-lg flex items-center justify-center">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.emailHeaderParser}</div>
            <div className="text-xs text-gray-500 truncate">{t.emailHeaderParserDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenDomainLookup ? onOpenDomainLookup() : onOpenSettings()}
          className="p-3 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-indigo-500 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.domainLookup}</div>
            <div className="text-xs text-gray-500 truncate">{t.domainLookupDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenWhoisLookup ? onOpenWhoisLookup() : onOpenSettings()}
          className="p-3 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-teal-500 rounded-lg flex items-center justify-center">
            <Database className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.whoisLookup}</div>
            <div className="text-xs text-gray-500 truncate">{t.whoisLookupDesc}</div>
          </div>
        </button>

        <button
          onClick={() => onOpenDataParser ? onOpenDataParser() : onOpenSettings()}
          className="p-3 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors flex flex-col items-start gap-2 text-left"
        >
          <div className="w-9 h-9 bg-amber-500 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 w-full">
            <div className="font-medium text-sm text-gray-800 truncate">{t.dataParser}</div>
            <div className="text-xs text-gray-500 truncate">{t.dataParserDesc}</div>
          </div>
        </button>
      </div>

    </div>
  )
}
