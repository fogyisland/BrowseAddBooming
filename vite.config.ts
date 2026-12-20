import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'fs'

function createSidePanelAndFixPaths() {
  return {
    name: 'create-sidepanel-and-fix-paths',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist')

      if (!existsSync(distDir)) {
        mkdirSync(distDir, { recursive: true })
      }

      // 读取构建后的 index.html 来获取正确的资源路径（public/ 下文件已由 Vite 自动复制）
      const indexHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8')

      // 从构建后的HTML中提取JS和CSS路径 (转为相对路径)
      const jsMatch = indexHtml.match(/src="([^"]+\.js)"/)
      const cssMatch = indexHtml.match(/href="([^"]+\.css)"/)

      // 移除前导斜杠，改为相对路径
      const jsPath = jsMatch ? jsMatch[1].replace(/^\//, '') : 'assets/index.js'
      const cssPath = cssMatch ? cssMatch[1].replace(/^\//, '') : 'assets/index.css'

      // 创建 sidepanel.html - Chrome扩展中不需要crossorigin
      const sidepanelHtml = `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Assistant</title>
    <script type="module" src="${jsPath}"></script>
    <link rel="stylesheet" href="${cssPath}">
  </head>
  <body>
    <div id="root" data-mode="sidepanel"></div>
  </body>
</html>`

      writeFileSync(
        resolve(distDir, 'sidepanel.html'),
        sidepanelHtml
      )

      // 修复 index.html 中的路径
      const indexHtmlContent = indexHtml
        .replace(/src="\/assets\//g, 'src="assets/')
        .replace(/href="\/assets\//g, 'href="assets/')
        .replace(/crossorigin /g, '')
      writeFileSync(resolve(distDir, 'index.html'), indexHtmlContent)
    }
  }
}

export default defineConfig({
  plugins: [
    react(),
    createSidePanelAndFixPaths()
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
})
