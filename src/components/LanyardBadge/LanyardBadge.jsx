import { Localized } from '../../i18n/Language'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, extend, useFrame } from '@react-three/fiber'
import { Environment, Html, Lightformer, useGLTF, useTexture } from '@react-three/drei'
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier'
import { MeshLineGeometry, MeshLineMaterial } from 'meshline'
import * as THREE from 'three'
import ProfileCard from '../ProfileCard/ProfileCard'
import '../ProfileCard/BadgeProfileCard.css'

extend({ MeshLineGeometry, MeshLineMaterial })

const CARD_MODEL = '/card.glb'
const STRAP_TEXTURE = '/lanyard-1.webp'
const CARD_TEXTURE = '/card-base-dark-4.webp'
// 三生 logo 重复蒙版：ProfileCard 的光谱与颗粒仅在 logo 内显示。
const PROFILE_PATTERN = '/profile-card-logo-pattern.svg'

/**
 * Interactive 3D lanyard badge with physics-based drop/retract,
 * double-click flip, and drag interaction.
 *
 * @param {string} className - CSS class for the wrapper div
 * @param {boolean} visible - Whether the badge should be visible (triggers drop)
 */
export default function LanyardBadge({ className = '', visible = false, active = true }) {
  const [isMobile, setIsMobile] = useState(false)
  const [running, setRunning] = useState(visible)
  const [ready, setReady] = useState(false)
  const markReady = useCallback(() => setReady(true), [])
  const stop = useCallback(() => setRunning(false), [])
  const surfaceRef = useRef(null)

  useEffect(() => { if (visible) setRunning(true) }, [visible])

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 768)
    updateViewport()
    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])

  return (
    <Localized>{(<>
    {visible && !ready && <div role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#aaa', pointerEvents: 'none' }}>正在准备工牌…</div>}
    <div ref={surfaceRef} style={{ opacity: 0 }} data-badge-running={running && active} className={className} aria-label="Interactive portfolio badge">
      <Canvas
        frameloop={running && active ? 'always' : 'never'}
        camera={{ position: [0, 0, 20], fov: 20 }}
        dpr={[1, isMobile ? 1.35 : 2]}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color(0x000000), 0)
        }}
      >
        <ambientLight intensity={Math.PI} />
        <Suspense fallback={null}>
          <Physics paused={!running || !active} gravity={[0, -40, 0]} timeStep={isMobile ? 1 / 30 : 1 / 60}>
            <BadgeRig onReady={markReady} isMobile={isMobile} visible={visible} surfaceRef={surfaceRef} onHidden={stop} />
          </Physics>
          <Environment blur={0.75}>
            <Lightformer
              intensity={2}
              color="white"
              position={[0, -1, 5]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />
            <Lightformer
              intensity={3}
              color="white"
              position={[-1, -1, 1]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />
            <Lightformer
              intensity={3}
              color="white"
              position={[1, 1, 1]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />
            <Lightformer
              intensity={10}
              color="white"
              position={[-10, 0, 14]}
              rotation={[0, Math.PI / 2, Math.PI / 3]}
              scale={[100, 10, 1]}
            />
          </Environment>
        </Suspense>
      </Canvas>
    </div>
    </>)}</Localized>
  )
}

/**
 * Internal rig: manages the phase state machine for
 * drop / retract / idle / hidden, flip animation, and rendering.
 */
function BadgeRig({ isMobile, visible, surfaceRef, onHidden, onReady }) {
  useEffect(() => { onReady() }, [onReady])
  const band = useRef(null)
  const fixed = useRef(null)
  const j1 = useRef(null)
  const j2 = useRef(null)
  const j3 = useRef(null)
  const card = useRef(null)
  const cardGroupRef = useRef(null)
  const profileRef = useRef(null)
  const shinePointer = useRef({ x: 50, y: 50, sx: 50, sy: 50, hovered: false })
  const faceNormal = useMemo(() => new THREE.Vector3(), [])
  const projectionPoint = useMemo(() => new THREE.Vector3(), [])
  const facePosition = useMemo(() => new THREE.Vector3(), [])
  const viewDirection = useMemo(() => new THREE.Vector3(), [])

  const vec = new THREE.Vector3()
  const ang = new THREE.Vector3()
  const rot = new THREE.Vector3()
  const dir = new THREE.Vector3()

  const { nodes, materials } = useGLTF(CARD_MODEL)
  const strapTexture = useTexture(STRAP_TEXTURE)
  const cardTexture = useTexture(CARD_TEXTURE)
  cardTexture.flipY = false
  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
  )
  const [dragged, drag] = useState(false)

  // === Phase state machine ===
  // 'hidden' (off-screen, frozen) �� 'dropping' (falling) �� 'idle' (settled) �� 'retracting' (flying up) �� 'hidden'
  const phase = useRef('hidden')
  const hideY = useRef(13) // Y coordinate where the badge is hidden above viewport

  // === Flip state ===
  const [isFlipped, setIsFlipped] = useState(false)
  const flipTarget = useRef(0)

  // Position bodies in a chain extending upward from fixed anchor (y=4).
  // Each rope/segment at exactly its limit distance �� zero initial stretch �� no snap.
  // Chain: fixed(4) �� j1(5) �� j2(6) �� j3(7) �� card(8.45)
  const positionBodiesForDrop = () => {
    const chain = [
      { x: 0.5, y: 5, z: 0 },     // j1: rope distance 1 from fixed
      { x: 1, y: 6, z: 0 },       // j2: rope distance 1 from j1
      { x: 1.5, y: 7, z: 0 },     // j3: rope distance 1 from j2
      { x: 2, y: 8.45, z: 0 },    // card: spherical joint 1.45 from j3
    ]
    const bodies = [j1, j2, j3, card]
    bodies.forEach((ref, i) => {
      if (!ref.current) return
      ref.current.setTranslation(chain[i])
      ref.current.setLinvel({ x: 0, y: 0, z: 0 })
      ref.current.setAngvel({ x: 0, y: 0, z: 0 })
      // 展开阶段减轻重力，让工牌缓缓落下；落稳后恢复拖拽时的原始重量。
      ref.current.setGravityScale(0.45, true)
      ref.current.wakeUp()
    })
  }

  // Watch external visible prop �� trigger phase transitions
  useEffect(() => {
    const wasHidden = phase.current === 'hidden'
    const isActive = phase.current === 'idle' || phase.current === 'dropping'
    const isRetracting = phase.current === 'retracting'

    if (visible && wasHidden) {
      // DROP: chain bodies above viewport with zero rope stretch �� gentle fall
      phase.current = 'dropping'
      positionBodiesForDrop()
    }

    if (visible && isRetracting) {
      // Cancel retraction: reposition chain for consistent gentle drop
      phase.current = 'dropping'
      positionBodiesForDrop()
    }

    if (!visible && isActive) {
      // RETRACT: smoothly pull badge upward (bypass physics)
      phase.current = 'retracting'
    }
  }, [visible])

  // Double-click flip handler
  const handleDoubleClick = useCallback(
    (e) => {
      if (phase.current !== 'idle') return
      e.stopPropagation()
      const next = !isFlipped
      flipTarget.current = next ? Math.PI : 0
      setIsFlipped(next)
    },
    [isFlipped],
  )

  const segmentProps = {
    type: 'dynamic',
    canSleep: true,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4,
  }

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1])
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1])
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1])
  useSphericalJoint(j3, card, [[0, 0, 0], [0, 1.45, 0]])

  useFrame((state, delta) => {
    if (state.clock.elapsedTime - Number(state.gl.domElement.dataset.sampleAt || 0) > 0.5) {
      state.gl.domElement.dataset.badgeFrames = String(state.gl.info.render.frame)
      state.gl.domElement.dataset.sampleAt = String(state.clock.elapsedTime)
    }
    // 整层初始透明；隐藏阶段同时遮住 Canvas 和 Html，避免首帧或重绘闪现。
    const opacity = phase.current === 'hidden' ? '0' : '1'
    if (surfaceRef.current && surfaceRef.current.style.opacity !== opacity) {
      surfaceRef.current.style.opacity = opacity
    }
    // DOM 光效跟随同一个刚体；翻到背面或收起时隐藏，避免穿透背面。
    if (profileRef.current && cardGroupRef.current) {
      cardGroupRef.current.updateWorldMatrix(true, false)
      faceNormal.set(0, 0, 1).transformDirection(cardGroupRef.current.matrixWorld)
      cardGroupRef.current.getWorldPosition(facePosition)
      viewDirection.copy(state.camera.position).sub(facePosition).normalize()
      profileRef.current.style.visibility = phase.current !== 'hidden' && faceNormal.dot(viewDirection) > 0 ? 'visible' : 'hidden'
      // 将卡面四角投影成 CSS 单应矩阵，避免嵌套 CSS 透视造成贴面错位。
      const points = [[-0.358209,1.022905], [0.358209,1.022905], [0.358209,0.022905], [-0.358209,0.022905]].map(([x, y]) => {
        projectionPoint.set(x, y, 0.006).applyMatrix4(cardGroupRef.current.matrixWorld).project(state.camera)
        return [(projectionPoint.x + 1) * state.size.width / 2, (1 - projectionPoint.y) * state.size.height / 2]
      })
      // 绳约束会把靠近固定端的刚体拉回，不能用“所有刚体到达 hideY”判定收回完成。
      // 卡面完全退出视口即结束动画，并真正隐藏整层，防止后续负载变化时闪现。
      if (phase.current === 'retracting' && points.every(([, y]) => y < 0)) {
        phase.current = 'hidden'
        if (surfaceRef.current) surfaceRef.current.style.opacity = '0'
        profileRef.current.style.visibility = 'hidden'
      }
      const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]] = points
      const dx1=x1-x2, dx2=x3-x2, dx3=x0-x1+x2-x3
      const dy1=y1-y2, dy2=y3-y2, dy3=y0-y1+y2-y3
      const den=dx1*dy2-dx2*dy1
      if (Math.abs(den) > 0.001) {
        const g=(dx3*dy2-dx2*dy3)/den, h=(dx1*dy3-dx3*dy1)/den
        const w=286.567, height=400
        profileRef.current.style.transform = 'matrix3d(' + [(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+h*x3)/height,(y3-y0+h*y3)/height,0,h/height,0,0,1,0,x0,y0,0,1].join(',') + ')'
      }
      const wrapper = profileRef.current.querySelector('.pc-card-wrapper')
      if (wrapper) {
        const x = shinePointer.current.hovered ? shinePointer.current.x : THREE.MathUtils.clamp(50 + faceNormal.x * 40, 0, 100)
        const y = shinePointer.current.hovered ? shinePointer.current.y : THREE.MathUtils.clamp(50 - faceNormal.y * 40, 0, 100)
        const sx = THREE.MathUtils.damp(shinePointer.current.sx, x, 12, delta)
        const sy = THREE.MathUtils.damp(shinePointer.current.sy, y, 12, delta)
        shinePointer.current.sx = sx
        shinePointer.current.sy = sy
        wrapper.style.setProperty('--pointer-x', sx + '%')
        wrapper.style.setProperty('--pointer-y', sy + '%')
        wrapper.style.setProperty('--background-x', (35 + sx * 0.3) + '%')
        wrapper.style.setProperty('--background-y', (35 + sy * 0.3) + '%')
        wrapper.style.setProperty('--pointer-from-left', sx / 100)
        wrapper.style.setProperty('--pointer-from-top', sy / 100)
        wrapper.style.setProperty('--pointer-from-center', Math.min(1, Math.hypot(sx - 50, sy - 50) / 50))
        wrapper.style.setProperty('--card-opacity', shinePointer.current.hovered || dragged ? '1' : '0.3')
        wrapper.querySelector('.pc-card').classList.toggle('active', shinePointer.current.hovered || Boolean(dragged))
      }
    }

    /* ------------------------------------------------------------------ */
    /*  PHASE: HIDDEN  �C  freeze bodies above viewport, hide strap       */
    /* ------------------------------------------------------------------ */
    if (phase.current === 'hidden') {
      if (band.current) band.current.visible = false
      ;[j1, j2, j3, card].forEach((ref) => {
        if (!ref.current) return
        const t = ref.current.translation()
        ref.current.setLinvel({ x: 0, y: 0, z: 0 })
        ref.current.setAngvel({ x: 0, y: 0, z: 0 })
        if (t.y < hideY.current - 1) {
          ref.current.setTranslation({ x: t.x, y: hideY.current, z: t.z })
        }
      })
      if (!visible) onHidden()
      return
    }

    // Strap visible during active phases
    if (band.current) band.current.visible = true

    /* ------------------------------------------------------------------ */
    /*  PHASE: DROPPING  �C  wait until card settles                       */
    /* ------------------------------------------------------------------ */
    if (phase.current === 'dropping') {
      const vel = card.current?.linvel()
      const pos = card.current?.translation()
      if (vel && pos && Math.abs(vel.y) < 0.4 && pos.y < 6) {
        phase.current = 'idle'
        ;[j1, j2, j3, card].forEach((ref) => ref.current?.setGravityScale(1, true))
      }
    }

    /* ------------------------------------------------------------------ */
    /*  PHASE: RETRACTING  �C  smoothly pull badge upward, bypass physics  */
    /* ------------------------------------------------------------------ */
    if (phase.current === 'retracting') {
      let allAbove = true
      ;[card, j3, j2, j1].forEach((ref) => {
        if (!ref.current) return
        const t = ref.current.translation()
        if (t.y < hideY.current) {
          allAbove = false
          // Directly move upward, zero out velocity to ignore gravity
          ref.current.setTranslation({ x: t.x, y: t.y + delta * 15, z: t.z })
          ref.current.setLinvel({ x: 0, y: 0, z: 0 })
          ref.current.setAngvel({ x: 0, y: 0, z: 0 })
        }
      })
      if (allAbove) {
        phase.current = 'hidden'
        if (surfaceRef.current) surfaceRef.current.style.opacity = '0'
        onHidden()
        return
      }
    }

    /* ------------------------------------------------------------------ */
    /*  DRAG HANDLING  (only during idle phase)                           */
    /* ------------------------------------------------------------------ */
    if (dragged && phase.current === 'idle') {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera)
      dir.copy(vec).sub(state.camera.position).normalize()
      vec.add(dir.multiplyScalar(state.camera.position.length()))
      ;[card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp())
      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      })
    }

    if (!fixed.current || !j1.current || !j2.current || !j3.current || !card.current || !band.current) {
      return
    }

    /* ------------------------------------------------------------------ */
    /*  ROPE LERP & CURVE UPDATE                                          */
    /* ------------------------------------------------------------------ */
    ;[j1, j2].forEach((ref) => {
      if (!ref.current.lerped || ![ref.current.lerped.x, ref.current.lerped.y, ref.current.lerped.z].every(Number.isFinite)) {
        ref.current.lerped = new THREE.Vector3().copy(ref.current.translation())
      }
      const distance = ref.current.lerped.distanceTo(ref.current.translation())
      const clampedDistance = Math.max(0.1, Math.min(1, distance))
      // 后台恢复或低帧率时也不超调；线性 delta * 50 可能超过 1，使挂绳坐标发散成 NaN。
      const alpha = 1 - Math.exp(-Math.min(delta, 0.1) * clampedDistance * 50)
      ref.current.lerped.lerp(ref.current.translation(), alpha)
    })

    curve.points[0].copy(j3.current.translation())
    curve.points[1].copy(j2.current.lerped)
    curve.points[2].copy(j1.current.lerped)
    curve.points[3].copy(fixed.current.translation())
    band.current.geometry.setPoints(curve.getPoints(isMobile ? 16 : 32))

    /* ------------------------------------------------------------------ */
    /*  ANGULAR DAMPING                                                   */
    /* ------------------------------------------------------------------ */
    ang.copy(card.current.angvel())
    rot.copy(card.current.rotation())
    card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z })

    /* ------------------------------------------------------------------ */
    /*  FLIP ANIMATION  (smooth Y-rotation toward flipTarget)              */
    /* ------------------------------------------------------------------ */
    if (cardGroupRef.current) {
      let diff = flipTarget.current - cardGroupRef.current.rotation.y
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      cardGroupRef.current.rotation.y += diff * Math.min(delta * 8, 1)
    }
  })

  curve.curveType = 'chordal'
  strapTexture.wrapS = THREE.RepeatWrapping
  strapTexture.wrapT = THREE.RepeatWrapping

  return (
    <Localized>{(<>
      <group position={[0, 3.5, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[2, 0, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
        >
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            ref={cardGroupRef}
            scale={2.3}
            position={[0, -1.25, -0.05]}
            onPointerDown={(event) => {
              if (phase.current !== 'idle') return
              event.target.setPointerCapture(event.pointerId)
              drag(new THREE.Vector3().copy(event.point).sub(vec.copy(card.current.translation())))
            }}
            onPointerUp={(event) => {
              event.target.releasePointerCapture(event.pointerId)
              drag(false)
            }}
            onDoubleClick={handleDoubleClick}
          >
            <mesh geometry={nodes.card.geometry}
              onPointerMove={(event) => {
                if (!event.uv) return
                shinePointer.current.x = THREE.MathUtils.clamp((event.uv.x - 0.000919095) / 0.49791182 * 100, 0, 100)
                shinePointer.current.y = THREE.MathUtils.clamp((event.uv.y - 0.00432384) / 0.75043625 * 100, 0, 100)
                shinePointer.current.hovered = true
              }}
              onPointerOut={() => { shinePointer.current.hovered = false }}
            >
              <meshPhysicalMaterial
                map={cardTexture}
                map-anisotropy={16}
                clearcoat={isMobile ? 0 : 1}
                clearcoatRoughness={0.15}
                roughness={0.9}
                metalness={0.8}
                side={THREE.DoubleSide}
              />
            </mesh>
            <Html calculatePosition={() => [0, 0]} pointerEvents="none" zIndexRange={[42, 41]}>
              <div ref={profileRef} className="badge-profile-surface" style={{ visibility: 'hidden' }}>
                <ProfileCard
                  name="三生"
                  title="视觉设计师"
                  avatarUrl="/工牌/工牌-1.c308beb4f83f.webp"
                  iconUrl={PROFILE_PATTERN}
                  grainUrl="/profile-card-grain.webp"
                  showUserInfo={false}
                  enableTilt={false}
                  enableMobileTilt={false}
                  behindGlowEnabled={false}
                  innerGradient="none"
                />
              </div>
            </Html>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>

      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          useMap
          map={strapTexture}
          repeat={[-4, 1]}
          lineWidth={1}
        />
      </mesh>
    </>)}</Localized>
  )
}

useGLTF.preload(CARD_MODEL)
useTexture.preload(STRAP_TEXTURE)
