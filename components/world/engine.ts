import * as T from 'three'
import type { Engine, Hooks, Target } from '@/lib/world'
import { axis, walkable, locate } from '@/lib/world'
import { type Place, roomKeys } from '@/lib/model'
import { headquarters } from './architecture'
export function createWorld(canvas: HTMLCanvasElement, h: Hooks): Engine {
  const context = canvas.getContext('webgl2', {
    antialias: h.settings.quality === 'High',
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!context) throw Error('WebGL 2 unavailable')
  const debug = context.getExtension('WEBGL_debug_renderer_info')
  const software =
    debug && /swiftshader|llvmpipe/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const renderer = new T.WebGLRenderer({ canvas, context })
  const scene = new T.Scene()
  scene.background = new T.Color('#07121e')
  scene.fog = new T.FogExp2('#0d1929', 0.012)
  const camera = new T.PerspectiveCamera(63, 1, 0.055, 95)
  camera.rotation.order = 'YXZ'
  let s = h.settings,
    paused = false,
    place = h.place,
    intro = h.intro,
    time = 0,
    elapsed = 0,
    frame = 0,
    last = 0,
    ratio = 1,
    average = 16,
    counter = 0
  let yaw = 0,
    pitch = 0,
    dx = 0,
    dz = 0,
    zoom: T.Vector3 | undefined,
    focus: { angle: number; pitch: number; target: Target; delay: number } | undefined
  let active: Target | undefined,
    press: { x: number; y: number; id: number; distance: number } | undefined
  const keys = new Set<string>(),
    enabled = h.data.rooms.map((r) => r.slug)
  const house = headquarters(scene, h.data, software ? 'Low' : s.quality)
  const events = new AbortController(),
    signal = events.signal
  function resize() {
    const w = canvas.clientWidth || innerWidth,
      height = canvas.clientHeight || innerHeight
    camera.aspect = w / height
    camera.fov = w < height ? 79 : 64
    camera.updateProjectionMatrix()
    const limit = software ? 0.89 : s.quality === 'High' ? 1.65 : s.quality === 'Medium' ? 1.2 : 0.9
    renderer.setPixelRatio(Math.min(devicePixelRatio, limit, Math.sqrt(2400000 / (w * height))) * ratio)
    renderer.setSize(w, height, false)
  }
  function resetInputs() {
    keys.clear()
    press = undefined
    dx = dz = 0
    zoom = focus = undefined
  }
  function pose(r: Place, animate = true) {
    resetInputs()
    place = r
    const atrium = r === 'universe',
      index = atrium ? 0 : roomKeys.indexOf(r),
      n = axis(index)
    const distance = atrium ? (intro ? 18.9 : 8.76) : 16.46
    camera.position.set(atrium ? 0 : n.x * distance, 1.77, atrium ? distance : n.z * distance)
    yaw = (-index * Math.PI) / 4
    pitch = atrium ? 0.14 : 0.079
    camera.rotation.set(pitch, yaw, 0)
    house.update(camera, time, 0, true, true)
    if (animate && !s.reduced)
      canvas.animate([{ opacity: 0.18 }, { opacity: 1 }], { duration: 430, easing: 'ease-out' })
    active = undefined
    h.onTarget()
  }
  function endIntro() {
    if (!intro) return
    intro = false
    pose('universe', false)
    h.onIntro()
  }
  function clickTarget(t: Target, point?: T.Vector3) {
    if (t.page !== undefined && place !== 'universe') {
      house.page(place, t.page)
      return
    }
    if (t.entry && point && !s.reduced) {
      const v = point.clone().sub(camera.position).normalize()
      focus = { angle: Math.atan2(-v.x, -v.z), pitch: Math.asin(v.y), target: t, delay: 0.26 }
    } else h.open(t)
  }
  function advance(x: number, z: number) {
    const p = camera.position
    if (walkable(p.x + x, p.z, enabled)) p.x += x
    if (walkable(p.x, p.z + z, enabled)) p.z += z
    const next = locate(p.x, p.z)
    if (next !== place) {
      place = next
      h.onRoom(next)
    }
  }
  function control(dt: number) {
    if (intro) {
      elapsed += dt
      const v = Math.min(1, elapsed / 3.45),
        f = v * v * (3 - 2 * v)
      camera.position.z = 18.9 - f * 10.14
      pitch = 0.008 + f * 0.132
      if (v === 1) endIntro()
    } else if (focus) {
      yaw += Math.atan2(Math.sin(focus.angle - yaw), Math.cos(focus.angle - yaw)) * Math.min(1, dt * 13)
      pitch += (focus.pitch - pitch) * Math.min(1, dt * 13)
      focus.delay -= dt
      if (focus.delay <= 0) {
        const t = focus.target
        focus = undefined
        h.open(t)
      }
    } else {
      const key = (a: string, b: string) => +(keys.has(a) || keys.has(b))
      const x = key('d', 'arrowright') - key('a', 'arrowleft') + dx
      const z = key('w', 'arrowup') - key('s', 'arrowdown') + dz
      const scale = (dt * (keys.has('shift') ? 6.25 : 4.1)) / Math.max(1, Math.hypot(x, z))
      if (x || z) {
        zoom = undefined
        advance(
          (x * Math.cos(yaw) - z * Math.sin(yaw)) * scale,
          (-x * Math.sin(yaw) - z * Math.cos(yaw)) * scale
        )
      } else if (zoom) {
        const offset = zoom.clone().sub(camera.position)
        offset.y = 0
        const d = offset.length()
        if (d < 0.12) zoom = undefined
        else {
          const old = camera.position.clone()
          offset.multiplyScalar(Math.min((dt * 5) / d, 1))
          advance(offset.x, offset.z)
          if (old.distanceTo(camera.position) < 0.002) zoom = undefined
        }
      }
      yaw += (+keys.has('q') - +keys.has('r')) * dt * 1.4 * s.sensitivity
    }
    camera.rotation.set(pitch, yaw, 0)
    camera.updateMatrixWorld()
  }
  const ray = new T.Raycaster()
  function pick(x: number, y: number, manual: boolean) {
    ray.setFromCamera(new T.Vector2(x, y), camera)
    const hits: T.Intersection[] = []
    function collect(o: T.Object3D) {
      if (!o.visible) return
      if (o.userData.hit || o.userData.floor) ray.intersectObject(o, false, hits)
      o.children.forEach(collect)
    }
    collect(scene)
    hits.sort((a, b) => a.distance - b.distance)
    const hit = hits.find((p) => p.distance < (manual ? 22 : 5.8))
    if (hit?.object.userData.hit && (!manual || hit.distance < 17)) return hit
    if (manual && hit?.object.userData.floor) return hit
  }
  function nearby() {
    let t = pick(0, 0, false)?.object.userData.hit
    if (!t && place !== 'universe') {
      let nearest = 3.55
      scene.traverseVisible((obj) => {
        if (!obj.userData.focus) return
        const v = obj.getWorldPosition(new T.Vector3()).sub(camera.position)
        const distance = v.length()
        if (distance < nearest && v.dot(camera.getWorldDirection(new T.Vector3())) > -0.5) {
          t = obj.userData.hit
          nearest = distance
        }
      })
    }
    if (t !== active) {
      h.onTarget(t)
      active = t
    }
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (paused || intro || press || e.button !== 0) return
      press = { x: e.clientX, y: e.clientY, id: e.pointerId, distance: 0 }
      canvas.setPointerCapture(e.pointerId)
      canvas.style.cursor = 'grabbing'
      focus = undefined
    },
    { signal }
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (paused || intro) return
      if (!press) {
        const hit = pick((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, true)
        canvas.style.cursor = hit?.object.userData.hit ? 'pointer' : hit ? 'crosshair' : 'grab'
        return
      }
      if (press.id !== e.pointerId) return
      const u = e.clientX - press.x,
        v = e.clientY - press.y
      press.x = e.clientX
      press.y = e.clientY
      press.distance += Math.hypot(u, v)
      const k = s.sensitivity * (e.pointerType === 'touch' ? 0.005 : 0.0037)
      yaw -= u * k
      pitch = T.MathUtils.clamp(pitch - v * k, -1.26, 1.26)
    },
    { signal }
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (!press || press.id !== e.pointerId) return
      const click = press.distance < 7
      press = undefined
      canvas.style.cursor = 'grab'
      if (paused || intro || !click) return
      const hit = pick((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, true)
      if (hit?.object.userData.hit) clickTarget(hit.object.userData.hit, hit.point)
      else if (hit?.object.userData.floor) zoom = hit.point
    },
    { signal }
  )
  canvas.addEventListener('pointercancel', resetInputs, { signal })
  canvas.addEventListener('webglcontextlost', h.fail, { signal })
  window.addEventListener(
    'keydown',
    (e) => {
      if (paused || e.altKey || e.metaKey || e.ctrlKey) return
      const key = e.key.toLowerCase()
      if (key === 'escape') {
        if (press && canvas.hasPointerCapture(press.id)) canvas.releasePointerCapture(press.id)
        resetInputs()
        endIntro()
        canvas.blur()
        return
      }
      if (intro && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown'].includes(key)) endIntro()
      if (key === 'e' && active && !e.repeat) clickTarget(active)
      if (key.startsWith('arrow')) e.preventDefault()
      keys.add(key)
    },
    { signal }
  )
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()), { signal })
  window.addEventListener('blur', resetInputs, { signal })
  window.addEventListener('resize', resize, { signal })
  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const delta = now - last
    last = now
    const dt = Math.min(delta * 0.001, intro ? 2 : 0.15)
    if (paused || document.hidden) return
    if (!s.reduced) time += dt
    control(dt)
    house.update(camera, time, dt, s.reduced)
    if (!intro && counter % 3 === 0) nearby()
    renderer.render(scene, camera)
    counter++
    average = average * 0.93 + Math.min(delta, 180) * 0.07
    if (counter % 65 === 0) {
      const next =
        average > 33 ? Math.max(0.55, ratio - 0.12) : average < 19 ? Math.min(1, ratio + 0.08) : ratio
      if (next !== ratio) {
        ratio = next
        resize()
      }
    }
  }
  resize()
  pose(place, false)
  last = performance.now()
  frame = requestAnimationFrame(tick)
  return {
    go(r, animate) {
      if (intro) endIntro()
      pose(r, animate)
    },
    configure(settings) {
      s = settings
      if (s.reduced && intro) endIntro()
      house.quality(s.quality)
      ratio = 1
      resize()
    },
    pause(v) {
      paused = v
      resetInputs()
    },
    walk(x, z) {
      dx = x
      dz = z
    },
    skip: endIntro,
    dispose() {
      events.abort()
      cancelAnimationFrame(frame)
      house.dispose()
      renderer.dispose()
    },
  }
}
