import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export const COMPONENT_IDS = ['cpu', 'ram', 'pcie', 'chipset', 'bateria', 'bios'] as const
export type ComponentId = (typeof COMPONENT_IDS)[number]

type Props = {
  selected: ComponentId | null
  onSelect: (id: ComponentId) => void
  autoRotate: boolean
  resetSignal: number
}

type SceneState = {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  controls: OrbitControls
  groups: Map<ComponentId, THREE.Group>
  helper: THREE.BoxHelper
  selected: ComponentId | null
  frame: number
  resize: ResizeObserver
  resetCamera: () => void
  applySelection: (id: ComponentId | null) => void
}

const HIGHLIGHT = 0x38bdf8

function criarMaterial(color: number, extras: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.15, ...extras })
}

function caixa(
  parent: THREE.Object3D,
  [w, h, d]: [number, number, number],
  [x, y, z]: [number, number, number],
  material: THREE.MeshStandardMaterial,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function cilindro(
  parent: THREE.Object3D,
  raio: number,
  altura: number,
  [x, y, z]: [number, number, number],
  material: THREE.MeshStandardMaterial,
  segmentos = 32,
  rotacaoX = 0,
) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, altura, segmentos), material)
  mesh.position.set(x, y, z)
  mesh.rotation.x = rotacaoX
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function criarRotulo(texto: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)'
    ctx.fillRect(0, 0, 256, 64)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'
    ctx.lineWidth = 4
    ctx.strokeRect(2, 2, 252, 60)
    ctx.font = 'bold 42px Nunito, system-ui, sans-serif'
    ctx.fillStyle = '#f8fafc'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(texto, 128, 34)
  }
  const textura = new THREE.CanvasTexture(canvas)
  textura.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({ map: textura, transparent: true, depthWrite: false })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(4.0, 1.0, 1)
  sprite.raycast = () => {}
  return sprite
}

export function Scene3D({ selected, onSelect, autoRotate, resetSignal }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const stateRef = useRef<SceneState | null>(null)
  const onSelectRef = useRef(onSelect)
  const [falhou, setFalhou] = useState(false)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setFalhou(true)
      return
    }

    const largura = container.clientWidth || 640
    const altura = container.clientHeight || 420

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(largura, altura, false)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    renderer.domElement.className = 'block h-full w-full'
    renderer.domElement.style.cursor = 'grab'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(45, largura / altura, 0.1, 200)
    camera.position.set(0, 20, 26)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 7
    controls.maxDistance = 55
    controls.maxPolarAngle = Math.PI * 0.47
    controls.autoRotateSpeed = 1.3
    controls.target.set(0, 0.6, 0)
    controls.update()

    scene.add(new THREE.AmbientLight(0xffffff, 0.6))
    scene.add(new THREE.HemisphereLight(0xa5b4fc, 0x0f172a, 0.9))

    const luzPrincipal = new THREE.DirectionalLight(0xffffff, 2.4)
    luzPrincipal.position.set(9, 17, 10)
    luzPrincipal.castShadow = true
    luzPrincipal.shadow.mapSize.set(1024, 1024)
    luzPrincipal.shadow.camera.left = -15
    luzPrincipal.shadow.camera.right = 15
    luzPrincipal.shadow.camera.top = 15
    luzPrincipal.shadow.camera.bottom = -15
    luzPrincipal.shadow.camera.near = 1
    luzPrincipal.shadow.camera.far = 60
    luzPrincipal.shadow.bias = -0.0006
    scene.add(luzPrincipal)

    const luzPreenchimento = new THREE.DirectionalLight(0x818cf8, 0.9)
    luzPreenchimento.position.set(-12, 8, -10)
    scene.add(luzPreenchimento)

    // ---------- Placa (PCB) ----------
    const placa = new THREE.Group()
    scene.add(placa)

    caixa(placa, [20, 0.5, 15], [0, -0.25, 0], criarMaterial(0x166534, { roughness: 0.55, metalness: 0.25 }))

    const furos: Array<[number, number]> = [
      [-9, -6.5],
      [9, -6.5],
      [-9, 0],
      [9, 0],
      [-9, 6.5],
      [9, 6.5],
    ]
    for (const [x, z] of furos) {
      cilindro(placa, 0.32, 0.54, [x, -0.24, z], criarMaterial(0x0b1220, { metalness: 0.6, roughness: 0.4 }), 20)
    }

    const trilhas: Array<[number, number, number, number]> = [
      [-6.6, 0.3, 5.0, 0.09],
      [-6.6, 1.2, 5.0, 0.07],
      [4.2, -5.8, 0.09, 4.4],
      [4.9, -5.8, 0.07, 4.4],
      [-2.4, -1.9, 0.08, 5.4],
      [7.2, 1.4, 3.4, 0.08],
      [-7.0, 3.5, 3.0, 0.08],
      [0.6, 5.9, 4.4, 0.07],
      [-1.4, 5.1, 3.6, 0.07],
    ]
    for (const [x, z, w, d] of trilhas) {
      caixa(placa, [w, 0.05, d], [x, 0.025, z], criarMaterial(0xb08d57, { metalness: 0.8, roughness: 0.4 }))
    }

    const capacitores: Array<[number, number]> = [
      [-7.5, -1.1],
      [-7.5, -2.0],
      [-2.2, -5.4],
      [0.1, -5.4],
      [7.9, 0.7],
      [7.9, -0.2],
      [-2.0, 5.6],
    ]
    for (const [x, z] of capacitores) {
      cilindro(placa, 0.22, 0.55, [x, 0.27, z], criarMaterial(0x1d4ed8, { metalness: 0.4, roughness: 0.35 }), 20)
    }

    // ---------- Componentes interativos ----------
    const groups = new Map<ComponentId, THREE.Group>()
    const addGroup = (id: ComponentId, x: number, z: number) => {
      const group = new THREE.Group()
      group.position.set(x, 0, z)
      group.userData.componentId = id
      scene.add(group)
      groups.set(id, group)
      return group
    }

    // CPU + dissipador de aletas
    const cpu = addGroup('cpu', -4.6, -2.6)
    caixa(cpu, [4.2, 0.16, 4.2], [0, 0.08, 0], criarMaterial(0x334155, { metalness: 0.5 }))
    caixa(cpu, [3.8, 0.35, 3.8], [0, 0.33, 0], criarMaterial(0x1f2937, { metalness: 0.6, roughness: 0.4 }))
    caixa(cpu, [2.6, 0.18, 2.6], [0, 0.6, 0], criarMaterial(0xd4d4d8, { metalness: 0.9, roughness: 0.25 }))
    caixa(cpu, [3.6, 0.22, 3.6], [0, 0.8, 0], criarMaterial(0x94a3b8, { metalness: 0.85, roughness: 0.35 }))
    for (let i = 0; i < 9; i += 1) {
      caixa(cpu, [3.4, 0.85, 0.13], [0, 1.33, -1.5 + i * 0.375], criarMaterial(0xb6c2d1, { metalness: 0.9, roughness: 0.3 }))
    }

    // RAM: dois slots e dois pentes
    const ram = addGroup('ram', 1.6, -3)
    for (const x of [-0.7, 0.7]) {
      caixa(ram, [0.55, 0.45, 6.2], [x, 0.225, 0], criarMaterial(0x0f172a, { roughness: 0.5 }))
      caixa(ram, [0.3, 1.5, 5.8], [x, 1.2, 0], criarMaterial(0x1e293b, { metalness: 0.35, roughness: 0.5 }))
      caixa(ram, [0.34, 0.1, 5.7], [x, 1.98, 0], criarMaterial(0x0e7490, { emissive: 0x22d3ee, emissiveIntensity: 1.4 }))
    }

    // PCIe + placa de vídeo
    const pcie = addGroup('pcie', 1.6, 3.4)
    caixa(pcie, [7.4, 0.4, 0.42], [0, 0.2, 0], criarMaterial(0x111827, { roughness: 0.5 }))
    caixa(pcie, [0.4, 0.5, 0.5], [3.6, 0.3, 0], criarMaterial(0x1f2937))
    caixa(pcie, [6.4, 1.7, 0.16], [0, 1.15, 0], criarMaterial(0x0b1220, { metalness: 0.3, roughness: 0.55 }))
    caixa(pcie, [6.2, 1.5, 0.06], [0, 1.15, -0.11], criarMaterial(0x1e293b, { metalness: 0.5 }))
    for (const x of [-1.5, 1.5]) {
      cilindro(pcie, 0.62, 0.12, [x, 1.15, 0.12], criarMaterial(0x475569, { metalness: 0.6, roughness: 0.4 }), 32, Math.PI / 2)
      cilindro(pcie, 0.2, 0.14, [x, 1.15, 0.14], criarMaterial(0x0f172a), 24, Math.PI / 2)
    }
    caixa(pcie, [6.0, 0.08, 0.2], [0, 2.02, 0], criarMaterial(0x0e7490, { emissive: 0x22d3ee, emissiveIntensity: 1.4 }))

    // Chipset (PCH) com dissipador pequeno
    const chipset = addGroup('chipset', 5.8, -2.6)
    caixa(chipset, [2.6, 0.25, 2.6], [0, 0.125, 0], criarMaterial(0x1f2937))
    caixa(chipset, [1.6, 0.18, 1.6], [0, 0.34, 0], criarMaterial(0x334155, { metalness: 0.4 }))
    caixa(chipset, [2.2, 0.18, 2.2], [0, 0.52, 0], criarMaterial(0xcbd5e1, { metalness: 0.85, roughness: 0.3 }))
    for (let i = 0; i < 6; i += 1) {
      caixa(chipset, [2.0, 0.5, 0.15], [0, 0.86, -0.9 + i * 0.36], criarMaterial(0x94a3b8, { metalness: 0.85 }))
    }

    // Bateria CR2032
    const bateria = addGroup('bateria', -7.9, 5.2)
    cilindro(bateria, 0.95, 0.14, [0, 0.07, 0], criarMaterial(0x0f172a), 32)
    cilindro(bateria, 0.8, 0.24, [0, 0.26, 0], criarMaterial(0xd1d5db, { metalness: 0.9, roughness: 0.25 }), 40)
    caixa(bateria, [0.5, 0.03, 0.12], [-0.3, 0.39, 0], criarMaterial(0x334155))

    // Chip da BIOS
    const bios = addGroup('bios', -5.1, 5.3)
    caixa(bios, [1.4, 0.15, 1.0], [0, 0.075, 0], criarMaterial(0x1f2937))
    caixa(bios, [1.1, 0.28, 0.75], [0, 0.29, 0], criarMaterial(0x0b1220, { roughness: 0.8 }))
    cilindro(bios, 0.06, 0.04, [-0.38, 0.45, 0.22], criarMaterial(0xe2e8f0), 12)

    // Rotulos flutuantes
    const rotulos: Array<[ComponentId, string, number]> = [
      ['cpu', 'CPU', 2.5],
      ['ram', 'RAM', 2.65],
      ['pcie', 'PCIe / GPU', 2.65],
      ['chipset', 'Chipset', 1.8],
      ['bateria', 'Bateria', 0.9],
      ['bios', 'BIOS', 2.0],
    ]
    for (const [id, texto, y] of rotulos) {
      const group = groups.get(id)
      if (!group) continue
      const sprite = criarRotulo(texto)
      sprite.position.set(group.position.x, y, group.position.z)
      scene.add(sprite)
    }

    // Guarda a emissão original de cada material para restaurar depois
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const material = obj.material as THREE.MeshStandardMaterial
        if (material && material.emissive) {
          material.userData.baseEmissive = material.emissive.getHex()
          material.userData.baseIntensity = material.emissiveIntensity ?? 0
        }
      }
    })

    const helper = new THREE.BoxHelper(groups.get('cpu') as THREE.Object3D, HIGHLIGHT)
    const helperMaterial = helper.material as THREE.LineBasicMaterial
    helperMaterial.transparent = true
    helperMaterial.opacity = 0.9
    helperMaterial.depthTest = false
    helper.visible = false
    scene.add(helper)

    const applySelection = (id: ComponentId | null) => {
      groups.forEach((group, key) => {
        const ativo = key === id
        group.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return
          const material = child.material as THREE.MeshStandardMaterial
          if (!material || !material.emissive) return
          if (ativo) {
            material.emissive.setHex(HIGHLIGHT)
            material.emissiveIntensity = 0.45
          } else {
            const base = (material.userData.baseEmissive as number) ?? 0x000000
            const intensidade = (material.userData.baseIntensity as number) ?? 0
            material.emissive.setHex(base)
            material.emissiveIntensity = intensidade
          }
        })
      })
      if (id) {
        const group = groups.get(id)
        if (group) {
          helper.setFromObject(group)
          helper.visible = true
        }
      } else {
        helper.visible = false
      }
    }

    const resetCamera = () => {
      const raio = 11.5
      const meioFov = (camera.fov * Math.PI) / 360
      const distancia = Math.max(raio / Math.tan(meioFov), raio / (Math.tan(meioFov) * camera.aspect)) * 0.92
      const direcao = new THREE.Vector3(0.15, 0.8, 1).normalize()
      camera.position.copy(direcao.multiplyScalar(distancia))
      controls.target.set(0, 0.6, 0)
      camera.lookAt(controls.target)
      controls.update()
    }

    resetCamera()

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const pick = (event: PointerEvent): ComponentId | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return null
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(Array.from(groups.values()), true)
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object
        while (obj) {
          const id = obj.userData.componentId as ComponentId | undefined
          if (id) return id
          obj = obj.parent
        }
      }
      return null
    }

    const canvas = renderer.domElement
    let downX = 0
    let downY = 0
    let downTime = 0

    const onPointerDown = (event: PointerEvent) => {
      downX = event.clientX
      downY = event.clientY
      downTime = performance.now()
      canvas.style.cursor = 'grabbing'
    }

    const onPointerUp = (event: PointerEvent) => {
      canvas.style.cursor = 'grab'
      const moveu = Math.hypot(event.clientX - downX, event.clientY - downY)
      if (moveu > 8 || performance.now() - downTime > 1000) return
      const id = pick(event)
      if (id) onSelectRef.current(id)
    }

    let ultimoHover = 0
    const onPointerMove = (event: PointerEvent) => {
      if (event.buttons !== 0) return
      if (event.timeStamp - ultimoHover < 40) return
      ultimoHover = event.timeStamp
      canvas.style.cursor = pick(event) ? 'pointer' : 'grab'
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointermove', onPointerMove)

    const resize = new ResizeObserver(() => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (!w || !h) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    })
    resize.observe(container)

    const state: SceneState = {
      renderer,
      scene,
      camera,
      controls,
      groups,
      helper,
      selected: null,
      frame: 0,
      resize,
      resetCamera,
      applySelection,
    }
    stateRef.current = state

    const clock = new THREE.Clock()
    const animate = () => {
      state.frame = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      controls.update()
      if (state.selected) {
        const group = groups.get(state.selected)
        if (group) {
          group.traverse((child) => {
            if (!(child instanceof THREE.Mesh)) return
            const material = child.material as THREE.MeshStandardMaterial
            if (material && material.emissive) {
              material.emissiveIntensity = 0.35 + 0.25 * Math.sin(t * 4)
            }
          })
          helper.setFromObject(group)
        }
      }
      renderer.render(scene, camera)
    }
    animate()

    const descartarMaterial = (material: THREE.Material) => {
      const comMapa = material as THREE.MeshStandardMaterial & { map?: THREE.Texture | null }
      comMapa.map?.dispose()
      material.dispose()
    }

    return () => {
      cancelAnimationFrame(state.frame)
      resize.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointermove', onPointerMove)
      controls.dispose()
      scene.traverse((obj) => {
        const objeto = obj as THREE.Mesh
        objeto.geometry?.dispose()
        const material = objeto.material
        if (!material) return
        if (Array.isArray(material)) material.forEach(descartarMaterial)
        else descartarMaterial(material)
      })
      renderer.dispose()
      renderer.forceContextLoss()
      if (canvas.parentElement === container) container.removeChild(canvas)
      stateRef.current = null
    }
  }, [])

  useEffect(() => {
    const state = stateRef.current
    if (state) state.controls.autoRotate = autoRotate
  }, [autoRotate])

  useEffect(() => {
    const state = stateRef.current
    if (!state) return
    state.selected = selected
    state.applySelection(selected)
  }, [selected])

  useEffect(() => {
    stateRef.current?.resetCamera()
  }, [resetSignal])

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_30%_20%,#1e293b_0%,#0b1220_55%,#020617_100%)] sm:h-[480px] lg:h-[520px]">
      <div ref={containerRef} className="absolute inset-0" />

      {falhou ? (
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <p className="max-w-sm text-sm font-semibold text-slate-200">
            Não foi possível iniciar o WebGL neste dispositivo. Use a lista de componentes ao lado para explorar as
            fichas e responder ao quiz.
          </p>
        </div>
      ) : (
        <>
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="chip bg-slate-900/80 text-sky-200 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" /> Arraste para girar
            </span>
            <span className="chip bg-slate-900/80 text-slate-200 backdrop-blur">Role ou pinça para zoom</span>
          </div>
          <p className="pointer-events-none absolute bottom-3 left-3 right-3 text-center text-[11px] font-semibold text-slate-300">
            Toque em um componente da placa-mãe para ver a ficha
          </p>
        </>
      )}
    </div>
  )
}
