import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// 开场页空闲时准备机器人模块，进入 Playground 时无需再串行下载。
const warmRobot = () => { import('@splinetool/react-spline').catch(() => {}) }
if ('requestIdleCallback' in window) window.requestIdleCallback(warmRobot, { timeout: 2000 })
else window.setTimeout(warmRobot, 1000)
