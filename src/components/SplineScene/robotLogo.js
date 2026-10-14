import { Euler, Matrix4, Mesh, MeshBasicMaterial, Quaternion, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js'

export async function attachRobotLogo(app) {
  // Spline 2.0.76 未公开贴花 API；仅在这里访问场景网格，升级 runtime 时需复验。
  const body = app._scene?.getObjectByName('Body')
  app.canvas.dataset.logoState = body?.geometry ? 'preparing' : 'missing-body'
  if (!body?.geometry || app.disposed) return () => {}

  const texture = await new TextureLoader().loadAsync('/robot/sansheng-logo.webp')
  if (app.disposed) { texture.dispose(); return () => {} }
  texture.colorSpace = SRGBColorSpace
  body.updateWorldMatrix(true, false)
  body.geometry.computeBoundingBox()
  const bounds = body.geometry.boundingBox
  const size = bounds.getSize(new Vector3())
  const center = bounds.getCenter(new Vector3())
  const width = size.x * 0.38 * 0.7
  const point = new Vector3(center.x, bounds.max.y - size.y * 0.23, bounds.max.z - size.z * 0.05)
  point.applyMatrix4(body.matrixWorld)
  const orientation = new Euler().setFromQuaternion(body.getWorldQuaternion(new Quaternion()))
  const scale = body.getWorldScale(new Vector3())
  const geometry = new DecalGeometry(body, point, orientation,
    new Vector3(width * scale.x, width * (419 / 659) * scale.y, size.z * 0.45 * scale.z))
  geometry.applyMatrix4(new Matrix4().copy(body.matrixWorld).invert())
  let material, runtimeTexture, remove
  try {
    material = await app.createCustomMaterial((three) => {
      runtimeTexture = new three.Texture(texture.image)
      runtimeTexture.colorSpace = three.SRGBColorSpace
      runtimeTexture.needsUpdate = true
      return new three.MeshBasicNodeMaterial({
        map: runtimeTexture, transparent: true, opacity: 0.4, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false,
      })
    })
  } catch (error) {
    if (!error.message.includes('classic WebGL')) throw error
  }
  if (material) {
    app.canvas.dataset.logoState = 'webgpu-material'
    const decal = await app.createObject('CustomMesh', {
      name: 'Sansheng chest logo', parent: body.uuid,
      vertices: Array.from(geometry.attributes.position.array),
      normals: Array.from(geometry.attributes.normal.array),
      uvs: Array.from(geometry.attributes.uv.array),
      material,
    })
    remove = () => { if (!app.disposed) app.removeObject(decal) }
  } else {
    material = new MeshBasicMaterial({
      map: texture, transparent: true, opacity: 0.4, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false,
    })
    const decal = new Mesh(geometry, material)
    decal.name = 'Sansheng chest logo'
    decal.raycast = () => {}
    body.add(decal)
    remove = () => body.remove(decal)
  }
  app.requestRender()
  app.canvas.dataset.logoState = `attached-${geometry.attributes.position.count}`
  return () => {
    remove()
    geometry.dispose()
    material.dispose()
    runtimeTexture?.dispose()
    texture.dispose()
    delete app.canvas.dataset.logoState
  }
}
