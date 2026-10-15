import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { attachRobotLogo } from './robotLogo'
import styles from './SplineScene.module.css'

const Spline = lazy(() => import('@splinetool/react-spline'))

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <div className={styles.status} role="status">机器人暂时无法加载</div>
      : this.props.children
  }
}

export default function SplineScene({ scene, className, zoom = 1, active = true }) {
  const appRef = useRef(null)
  const startedAt = useRef(performance.now())
  const [app, setApp] = useState(null)
  useEffect(() => {
    if (!app || app.disposed) return
    app.setGlobalEvents(active)
    if (active) app.play()
    else app.stop()
    app.canvas.dataset.sceneActive = String(active)
  }, [app, active])
  useEffect(() => { appRef.current?.setZoom(zoom) }, [zoom])
  useEffect(() => {
    if (!app) return
    let active = true
    let dispose
    attachRobotLogo(app).then((cleanup) => {
      if (active) dispose = cleanup
      else cleanup()
    }).catch((error) => {
      if (active && !app.disposed) console.error('Robot logo failed', error)
    })
    return () => { active = false; dispose?.() }
  }, [app])

  return (
    <div className={`${styles.scene} ${className || ''}`}>
      <SceneBoundary>
        <Suspense fallback={<div className={styles.status} role="status">正在加载机器人…</div>}>
          <Spline
            scene={scene}
            onLoad={(app) => {
              app.canvas.dataset.sceneLoadMs = String(Math.round(performance.now() - startedAt.current))
              appRef.current = app
              app.setZoom(zoom)
              app.setGlobalEvents(active)
              if (app.controls?.orbitControls) app.controls.orbitControls.enableZoom = false
              if (!app.disposed) setApp(app)
            }}
          />
        </Suspense>
      </SceneBoundary>
    </div>
  )
}
