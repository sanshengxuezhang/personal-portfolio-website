import { useEffect, useRef, useState } from 'react'
import { createOrangesEngine } from './paintEngine'
import styles from './PaintProgress.module.css'

// p5 和 p5.brush 自托管在 public/paint/（不走 jsDelivr，国内加载 jsDelivr 不稳）。
// 两个脚本只需要加载一次，加载后缓存住 Promise。
let p5Promise = null
const injectedScripts = []

function injectScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = src
    el.async = false
    el.onload = () => resolve()
    el.onerror = () => reject(new Error(`加载失败：${src}`))
    document.head.appendChild(el)
    injectedScripts.push(el)
  })
}

function loadP5() {
  if (p5Promise) return p5Promise
  p5Promise = injectScript('/paint/p5.min.js')
    .then(() => {
      if (!window.p5) throw new Error('p5 未初始化')
      return injectScript('/paint/p5.brush.js')
    })
    .then(() => window.p5)
    .catch((error) => {
      // 加载失败后清掉缓存与残留脚本，下次挂载重新尝试，
      // 避免一次网络抖动就让这次会话里再没有水彩。
      p5Promise = null
      for (const el of injectedScripts.splice(0)) el.remove()
      window.p5 = undefined
      throw error
    })
  return p5Promise
}

// p5 的 instance.remove() 会把 createCanvas/background/random 这些全局 API 从 window 上删掉，
// 而之后重新 new p5() 只会重建实例、不会把这些全局函数装回来——setup 里就会抛
// 「createCanvas is not defined」，开屏只剩一块空白纸片（第二次进入首页时必现）。
// 所以移除实例后把脚本标签一并卸掉，下次挂载重新注入，p5 会重新安装全局 API。
function unloadP5() {
  p5Promise = null
  for (const el of injectedScripts.splice(0)) el.remove()
  // 注意：p5.min.js 里的 `var p5` 是不可 delete 的全局属性，这里只能重新赋值。
  window.p5 = undefined
}

/**
 * 开屏加载提示：一张米色纸片上的水彩画，随真实加载进度一笔一笔画出来。
 * progress：0–100，或 null（还不知道进度，画面自己慢慢往前爬）。
 */
export default function PaintProgress({ progress, failed, onDone }) {
  const mountRef = useRef(null)
  const engineRef = useRef(null)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    const engine = createOrangesEngine({
      mountEl: mountRef.current,
      onDone: () => { if (!cancelled) onDoneRef.current?.() },
      onReady: () => { if (!cancelled) setReady(true) },
    })
    engineRef.current = engine

    // 顺序很关键：两个脚本都加载完之后才挂 window.setup 并手动建实例。
    // 提前挂的话 p5 会在 p5.brush 还没就绪时自动起实例，setup 里就取不到 brush。
    loadP5()
      .then((P5) => {
        if (cancelled || !P5) return
        window.setup = () => engine.setup()
        window.draw = () => engine.draw()
        if (!P5.instance) new P5()
      })
      .catch((error) => {
        if (!cancelled) console.warn('[paint-progress]', error.message)
      })

    return () => {
      cancelled = true
      const hadInstance = Boolean(window.p5?.instance)
      try {
        if (hadInstance) window.p5.instance.remove()
      } catch {
        /* p5 可能已经销毁 */
      }
      delete window.setup
      delete window.draw
      engine.dispose()
      engineRef.current = null
      if (hadInstance) unloadP5()
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    const value = typeof progress === 'number' ? progress / 100 : null
    engineRef.current?.setProgress(failed ? null : value)
  }, [ready, progress, failed])

  return (
    <div className={styles.wrap}>
      {/* 画布就绪前先不显示纸片：万一 p5 没起来，也不会留下一块白色方块 */}
      <div className={`${styles.sheet} ${ready ? styles.sheetReady : ''}`}>
        <div ref={mountRef} className={styles.host} />
      </div>
      <span
        className={styles.label}
        role="progressbar"
        aria-label="首页视频加载进度"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress ?? undefined}
      >
        {failed ? '视频加载失败，可直接进入作品' : progress === null ? '正在缓冲视频' : `${progress}%`}
      </span>
    </div>
  )
}
