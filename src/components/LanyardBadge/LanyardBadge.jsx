import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, extend, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF, useTexture } from '@react-three/drei'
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

extend({ MeshLineGeometry, MeshLineMaterial })

const CARD_MODEL = '/card.glb'
const STRAP_TEXTURE = '/lanyard-1.webp'
const CARD_TEXTURE = '/card-base-dark-4.webp'

// 全息闪光纹理着色器：参考 HoloCard 的 holo/foil 效果——
// "Rainbow" 柔和彩虹（平滑彩虹光泽 + 细腻颗粒箔）+ 边缘闪光 + 扫光。
const HOLO_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const HOLO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uEdge;
  uniform float uGlare;
  uniform float uAspect;
  uniform float uScale;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  const float TAU = 6.28318530718;

  vec3 rainbow(float t) {
    return 0.5 + 0.5 * cos(6.2831853 * (t + vec3(0.0, 0.3333, 0.6667)));
  }

  float hash(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  vec2 hash2(vec2 p) {
    return vec2(hash(p), hash(p + 17.31));
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float facing = abs(dot(N, V));

    // 1) 柔和彩虹（Rainbow）：细腻颗粒箔 + 平滑彩虹光泽，参考 HoloCard 的 Foil rainbow
    vec2 p = vec2(vUv.x, vUv.y * uAspect);
    float rainbowMask = 0.86 + 0.14 * hash(floor(p * 700.0 * uScale));

    // 2) 柔和彩虹色：随视角 + 卡面位置 + 时间缓慢流动
    vec3 irid = rainbow(facing * 2.0 + vUv.x * 0.6 + vUv.y * 0.4 + uTime * 0.04);

    // 3) 边缘闪光：掠射角增强
    float edge = pow(1.0 - facing, 3.0);

    // 4) 扫光 glare：一条随时间斜向扫过的高光带
    float sweepPos = fract(vUv.x * 0.8 + vUv.y * 0.6 - uTime * 0.25);
    float sweep = exp(-pow((sweepPos - 0.5) * 5.0, 2.0));

    vec3 col = irid * (0.10 + rainbowMask * 0.3 + sweep * uGlare * 0.5) + irid * edge * uEdge * 0.5;
    float alpha = clamp(0.06 + rainbowMask * 0.3 + sweep * uGlare * 0.5 + edge * uEdge * 0.5, 0.0, 1.0);

    gl_FragColor = vec4(col * uIntensity, alpha);
  }
`

/**
 * Interactive 3D lanyard badge with physics-based drop/retract,
 * double-click flip, and drag interaction.
 *
 * @param {string} className - CSS class for the wrapper div
 * @param {boolean} visible - Whether the badge should be visible (triggers drop)
 */
export default function LanyardBadge({ className = '', visible = false }) {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 768)
    updateViewport()
    window.addEventListener('resize', updateViewport)
    return () => window.removeEventListener('resize', updateViewport)
  }, [])

  return (
    <div className={className} aria-label="Interactive portfolio badge">
      <Canvas
        camera={{ position: [0, 0, 20], fov: 20 }}
        dpr={[1, isMobile ? 1.35 : 2]}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color(0x000000), 0)
        }}
      >
        <ambientLight intensity={Math.PI} />
        <Suspense fallback={null}>
          <Physics gravity={[0, -40, 0]} timeStep={isMobile ? 1 / 30 : 1 / 60}>
            <BadgeRig isMobile={isMobile} visible={visible} />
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
  )
}

/**
 * Internal rig: manages the phase state machine for
 * drop / retract / idle / hidden, flip animation, and rendering.
 */
function BadgeRig({ isMobile, visible }) {
  const band = useRef(null)
  const fixed = useRef(null)
  const j1 = useRef(null)
  const j2 = useRef(null)
  const j3 = useRef(null)
  const card = useRef(null)
  const cardGroupRef = useRef(null)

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

  // 全息闪光材质（叠加在卡片之上，加法混合）
  const holoUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0.2 },
      uEdge: { value: 0.65 },
      uGlare: { value: 0.65 },
      // 卡面 UV 非正方形：card.glb 的 v 只占 0~0.757、u 占 0~1，
      // 高宽比 H/W≈1.396 再按 Δu/Δv 修正后 ≈ 1.85，让放射圆保持正圆。
      uAspect: { value: 1.85 },
      uScale: { value: 0.5 },
    }),
    [],
  )
  const holoMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: holoUniforms,
        vertexShader: HOLO_VERT,
        fragmentShader: HOLO_FRAG,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [holoUniforms],
  )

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
    holoUniforms.uTime.value += delta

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
      if (!ref.current.lerped) {
        ref.current.lerped = new THREE.Vector3().copy(ref.current.translation())
      }
      const distance = ref.current.lerped.distanceTo(ref.current.translation())
      const clampedDistance = Math.max(0.1, Math.min(1, distance))
      ref.current.lerped.lerp(ref.current.translation(), delta * clampedDistance * 50)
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
    <>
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
            <mesh geometry={nodes.card.geometry}>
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
            <mesh geometry={nodes.card.geometry} material={holoMaterial} renderOrder={1} />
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
    </>
  )
}

useGLTF.preload(CARD_MODEL)
useTexture.preload(STRAP_TEXTURE)
