"use client"

import { useEffect, useRef } from "react"
import type { CSSProperties } from "react"
import * as THREE from "three"

// #region tunnel
export const TUBE = { radius: 6, length: 70, around: 14, rings: 28, fill: 0.93 }

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (a: number, b: number, v: number) => {
  const k = clamp01((v - a) / (b - a))
  return k * k * (3 - 2 * k)
}

/** Camera for dive progress p (0 = at the mouth looking down the tube, 1 = turned to face the wall). */
export function cameraAt(p: number) {
  const dive = smooth(0, 0.62, p)
  const turn = smooth(0.55, 1, p)
  const z = -2 - dive * (TUBE.length - 16) - turn * 4
  return { z, y: -turn * TUBE.radius * 0.18, pitch: turn * (Math.PI / 2) }
}

/** Centre and orientation of tile (ring, i): on the inner wall, facing the axis, image-up along +z.
 * Rings alternate by half a tile, like brickwork. */
export function tileAt(ring: number, i: number) {
  const step = (Math.PI * 2) / TUBE.around
  const theta = i * step + (ring % 2 ? step / 2 : 0)
  const pitch = TUBE.length / TUBE.rings
  return {
    x: TUBE.radius * Math.cos(theta),
    y: TUBE.radius * Math.sin(theta),
    z: -(ring + 0.5) * pitch,
    theta,
    w: TUBE.radius * step * TUBE.fill,
    h: pitch * TUBE.fill,
  }
}

/** Which photo a tile shows: neighbours around and along the tube never repeat. */
export function photoFor(ring: number, i: number, n: number) {
  return (i * 3 + ring * 5 + (ring % 2) * 7) % n
}

/** The unattended loop: dive in, hold on the wall, float back out (period in s). */
export function autoDive(t: number, period = 11) {
  const c = ((t % period) + period) % period / period
  if (c < 0.12) return 0
  if (c < 0.5) return smooth(0.12, 0.5, c)
  if (c < 0.66) return 1
  return 1 - smooth(0.66, 1, c)
}
// #endregion

export type TunnelImage = { src: string; alt?: string }

export type CylinderTunnelGalleryProps = {
  images: TunnelImage[]
  reversed?: boolean
  /** Called when a drag-flick changes the spin direction (true = reversed). */
  onDirectionChange?: (reversed: boolean) => void
  onSelect: (index: number) => void
  paused?: boolean
  onUnavailable: () => void
  /** "scroll": the dive follows page scroll through a pinned track. "auto": it loops on its own. */
  mode?: "scroll" | "auto"
  /** Scroll length of the track in scroll mode (a CSS length). */
  track?: string
  /** Height of the pinned view. */
  height?: string
  /** Twist speed in turns per minute. */
  spin?: number
  className?: string
  style?: CSSProperties
}

const CSS =
  ".ctg-root{position:relative;display:block;width:100%}" +
  ".ctg-pin{position:sticky;top:0;width:100%;overflow:hidden;background:#f3f3f1}" +
  ".ctg-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y}" +
  ".ctg-canvas.is-dragging{cursor:grabbing}" +
  ".ctg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  "@media (prefers-reduced-motion:reduce){.ctg-canvas{cursor:default}}"

/** A white rounded-rectangle mask, so tiles get soft corners without extra geometry. */
function roundedMask() {
  const c = document.createElement("canvas")
  c.width = c.height = 128
  const g = c.getContext("2d")
  if (g) {
    g.fillStyle = "#000"
    g.fillRect(0, 0, 128, 128)
    g.fillStyle = "#fff"
    g.beginPath()
    g.roundRect(3, 3, 122, 122, 9)
    g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  return t
}

export default function CylinderTunnelGallery({
  images: list,
  reversed = false,
  onDirectionChange,
  onSelect,
  paused = false,
  onUnavailable,
  mode = "scroll",
  track = "320svh",
  height = "100svh",
  spin = 1.4,
  className,
  style,
}: CylinderTunnelGalleryProps) {
  const rootRef = useRef(null as HTMLDivElement | null)
  const canvasRef = useRef(null as HTMLCanvasElement | null)
  const direction = useRef(1)
  useEffect(() => { direction.current = reversed ? -1 : 1 }, [reversed])
  const onDirectionChangeRef = useRef(onDirectionChange)
  useEffect(() => { onDirectionChangeRef.current = onDirectionChange }, [onDirectionChange])
  const pausedRef = useRef(paused)
  const invalidate = useRef<() => void>(() => {})
  useEffect(() => {
    pausedRef.current = paused
    invalidate.current()
  }, [paused])

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas || !list.length) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (!canvas.getContext("webgl2", { antialias: true })) {
      onUnavailable()
      return
    }
    let gl: THREE.WebGLRenderer
    try {
      gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    } catch {
      onUnavailable()
      return
    }
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    gl.outputColorSpace = THREE.SRGBColorSpace
    gl.setClearColor(0xf3f3f1, 1)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 200)
    camera.rotation.order = "YXZ"
    const tube = new THREE.Group()
    scene.add(tube)

    // the white grout: a cylinder behind the tiles, seen from inside (far enough back that the
    // flat tiles, which are chords of the circle, never dip behind it at their edges)
    const wallGeo = new THREE.CylinderGeometry(TUBE.radius + 0.45, TUBE.radius + 0.45, TUBE.length + 2, 64, 1, true)
    wallGeo.rotateX(Math.PI / 2)
    wallGeo.translate(0, 0, -TUBE.length / 2)
    const wallMat = new THREE.MeshBasicMaterial({ color: 0xfff4f6, side: THREE.BackSide })
    tube.add(new THREE.Mesh(wallGeo, wallMat))
    // the far end: a black disc
    const endGeo = new THREE.CircleGeometry(TUBE.radius + 0.5, 64)
    const endMat = new THREE.MeshBasicMaterial({ color: 0x27141f })
    const end = new THREE.Mesh(endGeo, endMat)
    end.position.z = -TUBE.length + 0.02
    tube.add(end)

    let disposed = false
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin("anonymous")
    const mask = roundedMask()
    const textures = list.map((im) => {
      const t = loader.load(im.src, () => invalidate.current(), undefined, () => { if (!disposed) onUnavailable() })
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
      return t
    })
    const sample = tileAt(0, 0)
    const tileGeo = new THREE.PlaneGeometry(sample.w, sample.h)
    const n = textures.length
    const groups: { mesh: THREE.InstancedMesh; slots: { ring: number; i: number }[] }[] = []
    const byPhoto: { ring: number; i: number }[][] = textures.map(() => [])
    for (let ring = 0; ring < TUBE.rings; ring++) for (let i = 0; i < TUBE.around; i++) byPhoto[photoFor(ring, i, n)].push({ ring, i })
    const mats: THREE.MeshBasicMaterial[] = []
    const m4 = new THREE.Matrix4()
    const basis = (t: ReturnType<typeof tileAt>, lift: number, scale: number) => {
      const s = Math.sin(t.theta), c = Math.cos(t.theta)
      // x along the wall, y along the tube, z toward the axis
      m4.makeBasis(new THREE.Vector3(s * scale, -c * scale, 0), new THREE.Vector3(0, 0, scale), new THREE.Vector3(-c, -s, 0))
      m4.setPosition(t.x * (1 - lift), t.y * (1 - lift), t.z)
      return m4
    }
    textures.forEach((tex, k) => {
      const mat = new THREE.MeshBasicMaterial({ map: tex, alphaMap: mask, alphaTest: 0.5 })
      mats.push(mat)
      const slots = byPhoto[k]
      const mesh = new THREE.InstancedMesh(tileGeo, mat, Math.max(1, slots.length))
      mesh.count = slots.length
      slots.forEach((sl, j) => mesh.setMatrixAt(j, basis(tileAt(sl.ring, sl.i), 0, 1)))
      mesh.instanceMatrix.needsUpdate = true
      tube.add(mesh)
      groups.push({ mesh, slots })
    })

    // hover: the tile under the pointer lifts off the wall a little
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2(9, 9)
    let hovered: { g: number; j: number } | null = null
    let hoverAmt = 0
    const setTile = (g: number, j: number, amt: number) => {
      const sl = groups[g].slots[j]
      groups[g].mesh.setMatrixAt(j, basis(tileAt(sl.ring, sl.i), 0.06 * amt, 1 + 0.08 * amt))
      groups[g].mesh.instanceMatrix.needsUpdate = true
    }

    let W = 1, H = 1
    const resize = (w: number, h: number) => {
      W = Math.max(1, w)
      H = Math.max(1, h)
      gl.setSize(W, H, false)
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      invalidate.current()
    }
    const ro = new ResizeObserver(([e]) => resize(e.contentRect.width, e.contentRect.height))
    ro.observe(canvas)

    let scrollP = 0
    const readScroll = () => {
      if (mode !== "scroll") return
      const r = root.getBoundingClientRect()
      const run = r.height - window.innerHeight
      scrollP = run > 0 ? clamp01(-r.top / run) : 0
    }
    window.addEventListener("scroll", readScroll, { passive: true })
    readScroll()

    const tiles = groups.map(group => group.mesh)
    const pick = (pointer: THREE.Vector2) => {
      ray.setFromCamera(pointer, camera)
      const hit = ray.intersectObjects(tiles, false)[0]
      if (hit?.instanceId == null) return null
      return { g: tiles.findIndex(tile => tile === hit.object), j: hit.instanceId }
    }
    // Drag to turn the tube either way: the twist follows the pointer's angle around the
    // centre (so it feels like grabbing the wall), and a flick sets the spin direction.
    let dragging = false
    let dragMoved = 0
    let dragAngle = 0
    let dragX = 0
    let dragT = 0
    let fling = 0
    const angleOf = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return Math.atan2(e.clientY - rect.top - rect.height / 2, e.clientX - rect.left - rect.width / 2)
    }
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      dragging = true
      dragMoved = 0
      dragAngle = angleOf(e)
      dragX = e.clientX
      dragT = performance.now()
      fling = 0
    }
    const onDragMove = (e: PointerEvent) => {
      if (!dragging) return
      const rect = canvas.getBoundingClientRect()
      const cx = e.clientX - rect.left - rect.width / 2
      const cy = e.clientY - rect.top - rect.height / 2
      const a = angleOf(e)
      let da = a - dragAngle
      if (da > Math.PI) da -= Math.PI * 2
      if (da < -Math.PI) da += Math.PI * 2
      // near the centre the angle is unstable; fall back to horizontal movement
      if (Math.hypot(cx, cy) < Math.min(rect.width, rect.height) * 0.12) da = ((e.clientX - dragX) / rect.width) * Math.PI
      dragAngle = a
      dragMoved += Math.abs(e.clientX - dragX) + Math.abs(da) * 40
      dragX = e.clientX
      if (dragMoved > 6 && !canvas.classList.contains("is-dragging")) {
        canvas.classList.add("is-dragging")
        try { canvas.setPointerCapture(e.pointerId) } catch { /* pointer already gone */ }
      }
      const now = performance.now()
      const dt = Math.max(0.008, (now - dragT) / 1000)
      dragT = now
      twist -= da
      fling = fling * 0.6 + (-da / dt) * 0.4
      invalidate.current()
    }
    const onUp = () => {
      if (!dragging) return
      dragging = false
      canvas.classList.remove("is-dragging")
      fling = Math.max(-6, Math.min(6, fling))
      if (dragMoved > 6 && Math.abs(fling) > 0.35) {
        const next = fling > 0 ? 1 : -1
        if (next !== direction.current) {
          direction.current = next
          onDirectionChangeRef.current?.(next < 0)
        }
      }
      if (performance.now() - dragT > 120) fling = 0
      invalidate.current()
    }
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onDragMove)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onUp)

    const onClick = (e: MouseEvent) => {
      if (dragMoved > 6) return
      const rect = canvas.getBoundingClientRect()
      const hit = pick(new THREE.Vector2(
        2 * (e.clientX - rect.left) / rect.width - 1,
        1 - 2 * (e.clientY - rect.top) / rect.height
      ))
      if (hit) onSelect(hit.g)
    }
    canvas.addEventListener("click", onClick)
    const onMove = (e: PointerEvent) => {
      ndc.set((e.offsetX / W) * 2 - 1, -(e.offsetY / H) * 2 + 1)
      if (pausedRef.current) invalidate.current()
    }
    const onLeave = () => { ndc.set(9, 9); invalidate.current() }
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerleave", onLeave)

    let p = 0
    let twist = 0
    let last = performance.now()
    let elapsed = 0
    let raf = 0
    let visible = false
    const frame = () => {
      const now = performance.now()
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!pausedRef.current) elapsed += dt * direction.current
      const target = mode === "auto" ? autoDive(elapsed, 15) : scrollP
      // ease the scroll input so the dive glides instead of stepping
      if (!pausedRef.current) p += (target - p) * (reduce.matches ? 1 : Math.min(1, dt * 6))
      if (!dragging) {
        if (!pausedRef.current && !reduce.matches) twist += dt * direction.current * spin * ((Math.PI * 2) / 60)
        twist += fling * dt
        fling *= Math.exp(-dt * 2.2)
        if (Math.abs(fling) < 0.01) fling = 0
      }
      tube.rotation.z = twist
      const cam = cameraAt(p)
      camera.position.set(0, cam.y, cam.z)
      camera.rotation.set(cam.pitch, 0, 0)
      const h = ndc.x < 2 ? pick(ndc) : null
      canvas.style.cursor = dragging && dragMoved > 6 ? "" : h ? "zoom-in" : ""
      if (!h || !hovered || h.g !== hovered.g || h.j !== hovered.j) {
        if (hovered) setTile(hovered.g, hovered.j, 0)
        hovered = h
        hoverAmt = 0
      }
      if (hovered) {
        hoverAmt += (1 - hoverAmt) * Math.min(1, dt * 10)
        setTile(hovered.g, hovered.j, reduce.matches ? 1 : hoverAmt)
      }
      gl.render(scene, camera)
      raf = visible && (!pausedRef.current || dragging || fling !== 0) ? requestAnimationFrame(frame) : 0
    }
    invalidate.current = () => {
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      invalidate.current()
    })
    io.observe(canvas)
    canvas.addEventListener("webglcontextlost", onUnavailable)
    return () => {
      disposed = true
      invalidate.current = () => {}
      canvas.removeEventListener("webglcontextlost", onUnavailable)
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener("scroll", readScroll)
      canvas.removeEventListener("click", onClick)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onDragMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onUp)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerleave", onLeave)
      groups.forEach((g) => g.mesh.dispose())
      mats.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      mask.dispose()
      tileGeo.dispose()
      wallGeo.dispose()
      wallMat.dispose()
      endGeo.dispose()
      endMat.dispose()
      gl.dispose()
    }
  }, [list, mode, spin, onUnavailable, onSelect])

  return (
    <div
      ref={rootRef}
      className={"ctg-root" + (className ? " " + className : "")}
      style={{ height: mode === "scroll" ? track : height, ...style }}
    >
      <style>{CSS}</style>
      <div className="ctg-pin" style={{ height, minHeight: height }}>
        <canvas ref={canvasRef} className="ctg-canvas" aria-hidden="true" />
      </div>
      <ul className="ctg-sr">
        {list.map((im, i) => (
          <li key={i}>{im.alt ?? "Image " + (i + 1)}</li>
        ))}
      </ul>
    </div>
  )
}

