import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Target } from '@/lib/world'
import type { Entry } from '@/lib/model'
export const tau = Math.PI * 2
export function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function basic(color: string, map?: T.Texture, alpha = 1) {
  return new T.MeshBasicMaterial({
    color,
    map: map || null,
    transparent: alpha < 1,
    opacity: alpha,
    side: T.DoubleSide,
    depthWrite: alpha >= 1,
  })
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0, angle = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = angle
  parent.add(g)
  return g
}
export function mesh(
  parent: T.Object3D,
  shape: T.BufferGeometry,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0
) {
  const m = new T.Mesh(shape, material)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
export function box(
  parent: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number
) {
  return mesh(parent, new T.BoxGeometry(w, h, d), mat, x, y, z)
}
export function pane(
  parent: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  yaw = 0
) {
  const m = mesh(parent, new T.PlaneGeometry(w, h), mat, x, y, z)
  m.rotation.y = yaw
  return m
}
export function round(parent: T.Object3D, mat: T.Material, r: number, y: number, h: number) {
  return mesh(parent, new T.CylinderGeometry(r, r, h, 96), mat, 0, y)
}
export function loop(parent: T.Object3D, mat: T.Material, r: number, y: number, width: number) {
  const m = mesh(parent, new T.RingGeometry(r - width, r, 128), mat, 0, y)
  m.rotation.x = -Math.PI / 2
  return m
}
export function line(parent: T.Object3D, points: T.Vector3[], color: string, opacity = 0.65) {
  const obj = new T.Line(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({ color, opacity, transparent: true })
  )
  parent.add(obj)
  return obj
}
export function target(obj: T.Object3D, t: Target) {
  obj.userData.hit = t
  return obj
}
export function label(
  g: T.Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  color = '#f1f8ff',
  back = '',
  size = 62
) {
  const width = Math.max(130, Math.round((100 * w) / h))
  const tex = paint(width, 100, (ctx) => {
    if (back) {
      ctx.fillStyle = back
      ctx.beginPath()
      ctx.roundRect(1, 1, width - 2, 98, 49)
      ctx.fill()
      ctx.strokeStyle = color + '88'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    ctx.fillStyle = color
    ctx.font = '600 ' + size + 'px "Manrope Variable",sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, width / 2, 50, width - 16)
  })
  const mat = basic('#ffffff', tex, 0.997)
  return pane(g, mat, x, y, z, w, h)
}
export function glowTexture() {
  return paint(128, 128, (c) => {
    const r = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [i, a] of [
      [0, 1],
      [0.09, 0.72],
      [0.25, 0.32],
      [0.5, 0.11],
      [1, 0],
    ]) {
      r.addColorStop(i, 'rgba(255,255,255,' + a + ')')
    }
    c.fillStyle = r
    c.fillRect(0, 0, 128, 128)
  })
}
export function glow(
  parent: T.Object3D,
  texture: T.Texture,
  color: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  a = 0.42
) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: texture,
      color,
      opacity: a,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  s.position.set(x, y, z)
  s.scale.set(w, h, 1)
  parent.add(s)
  return s
}
export function gradient(stops: string[], across = false) {
  return paint(128, 128, (c) => {
    const g = c.createLinearGradient(0, 0, across ? 128 : 0, across ? 0 : 128)
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color))
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
export function city() {
  return paint(4096, 1024, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 1024)
    sky.addColorStop(0, '#020914')
    sky.addColorStop(0.45, '#132940')
    sky.addColorStop(0.71, '#566b80')
    sky.addColorStop(0.95, '#09121f')
    c.fillStyle = sky
    c.fillRect(0, 0, 4096, 1024)
    for (let i = 0; i < 2800; i++) {
      c.fillStyle = 'rgba(221,234,255,' + Math.random() * 0.55 + ')'
      c.fillRect(Math.random() * 4096, Math.random() * 600, 1, 1)
    }
    function building(x: number, bottom: number, w: number, h: number, tint: string, style = 0) {
      const y = bottom - h
      c.save()
      c.beginPath()
      if (style === 1) {
        c.moveTo(x, bottom)
        c.lineTo(x + w * 0.58, y)
        c.lineTo(x + w * 0.6, y + 55)
        c.lineTo(x + w * 0.68, y + 22)
        c.lineTo(x + w, bottom)
      } else if (style === 2) c.ellipse(x + w / 2, bottom - h / 2, w / 2, h / 2, 0, 0, tau)
      else c.rect(x, y, w, h)
      c.closePath()
      c.clip()
      c.fillStyle = tint
      c.fillRect(x, y, w, h)
      for (let i = x + 2; i < x + w; i += 5)
        for (let j = y + 2; j < bottom; j += 6) {
          if (Math.random() < 0.62) continue
          c.fillStyle = Math.random() < 0.24 ? '#fed79f' : Math.random() < 0.5 ? '#7f9eb8' : '#d6e8ff'
          c.globalAlpha = 0.28 + Math.random() * 0.7
          c.fillRect(i, j, 3, 2)
        }
      c.restore()
      c.fillStyle = '#ff7765'
      c.fillRect(x + w * 0.54, y - 2, 2, 2)
    }
    for (let j = 0; j < 3; j++)
      for (let x = -5; x < 4096;) {
        const w = 8 + Math.random() * 46
        building(
          x,
          785 + j * 43,
          w,
          45 + Math.random() * (j === 1 ? 212 : 140),
          ['#263d51', '#172734', '#101a24'][j]
        )
        x += w + Math.random() * 3
      }
    for (const x of [220, 1233, 2280, 3250]) {
      building(x, 866, 86, 409, '#122131', 1)
      building(x + 144, 908, 76, 294, '#172436', 2)
      building(x + 305, 886, 80, 319, '#0d1a2a')
      building(x + 392, 876, 57, 290, '#0c1e32')
      c.strokeStyle = '#a6d1ff'
      c.lineWidth = 3
      c.beginPath()
      c.arc(x + 622, 768, 83, 0, tau)
      c.stroke()
      c.lineWidth = 0.8
      for (let i = 0; i < 36; i++) {
        c.beginPath()
        c.moveTo(x + 622, 768)
        c.lineTo(x + 622 + 83 * Math.sin((i * tau) / 36), 768 + 83 * Math.cos((i * tau) / 36))
        c.stroke()
      }
    }
    for (let x = -20; x < 4096; x += 45) building(x, 1010, 45, 75 + Math.random() * 110, '#0a131e')
  })
}
export function floorTexture() {
  return paint(1536, 1536, (c) => {
    c.fillStyle = '#101923'
    c.fillRect(0, 0, 1536, 1536)
    for (let x = 0; x <= 1536; x += 96)
      for (let y = 0; y <= 1536; y += 96) {
        c.fillStyle = 'rgba(182,210,234,' + Math.random() * 0.036 + ')'
        c.fillRect(x, y, 96, 96)
        c.strokeStyle = '#04080e'
        c.lineWidth = 1.4
        c.strokeRect(x, y, 96, 96)
        c.strokeStyle = '#7d98ac4a'
        c.lineWidth = 0.85
        c.strokeRect(x + 1, y + 1, 94, 94)
      }
    for (let i = 0; i < 120000; i++) {
      c.fillStyle = Math.random() > 0.5 ? '#ffffff08' : '#00000020'
      c.fillRect(Math.random() * 1536, Math.random() * 1536, 1 + Math.random() * 5, 0.8)
    }
    const g = c.createRadialGradient(768, 768, 60, 768, 768, 420)
    g.addColorStop(0, '#afdfffaf')
    g.addColorStop(0.3, '#649ecc47')
    g.addColorStop(1, '#10203000')
    c.fillStyle = g
    c.fillRect(0, 0, 1536, 1536)
    for (let i = 0; i < 8; i++) {
      c.save()
      c.translate(768, 768)
      c.rotate((i * Math.PI) / 4)
      for (const sign of [-1, 1]) {
        c.save()
        c.translate(sign * 65, -355)
        c.scale(1, 5)
        const l = c.createRadialGradient(0, 0, 0, 0, 0, 56)
        l.addColorStop(0, '#ace2ff46')
        l.addColorStop(1, '#5393b500')
        c.fillStyle = l
        c.fillRect(-56, -56, 112, 112)
        c.restore()
      }
      c.restore()
    }
  })
}
export function orb(parent: T.Object3D, rad: number, total: number, color: string) {
  const g = group(parent),
    pos = [],
    colors = []
  const tint = new T.Color(color)
  for (let i = 0; i < total; i++) {
    const a = Math.random() * tau,
      b = Math.random() * 2 - 1
    const ribbon = i % 6 < 2
    const v = ribbon
      ? Math.sin(a * 2.2 + (i % 3) * 0.47) * 0.32 + Math.sin(a * 4) * 0.09 + Math.random() * 0.11 - 0.05
      : b
    const u = Math.sqrt(1 - v * v)
    const r = rad * (1 - Math.random() ** 5 * 0.26 + (i % 10 === 0 ? Math.random() * 0.28 : 0))
    pos.push(Math.cos(a) * u * r, v * r, Math.sin(a) * u * r)
    const k = ribbon ? 0.8 + Math.random() * 0.5 : 0.22 + Math.random() ** 2 * 0.95
    colors.push(k * tint.r, k * tint.g, k * tint.b)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const mat = new T.PointsMaterial({
    size: rad * 0.008,
    color: 0xffffff,
    vertexColors: true,
    blending: T.AdditiveBlending,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  })
  g.add(new T.Points(geo, mat))
  const rim = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { tint: { value: tint } },
    vertexShader:
      'varying float facing; void main(){vec4 view=modelViewMatrix*vec4(position,1.);facing=abs(dot(normalize(normalMatrix*normal),normalize(-view.xyz)));gl_Position=projectionMatrix*view;}',
    fragmentShader:
      'uniform vec3 tint; varying float facing;void main(){gl_FragColor=vec4(tint, .04+.62*pow(1.-facing,3.));}',
  })
  mesh(g, new T.SphereGeometry(rad, 64, 48), rim)
  return g
}
export function screen(e: Entry, index: number, tint: string) {
  return paint(840, 496, (c) => {
    c.fillStyle = '#0b1521'
    c.fillRect(0, 0, 840, 496)
    const v = c.createLinearGradient(0, 0, 840, 496)
    v.addColorStop(0, tint + '44')
    v.addColorStop(0.62, '#17263411')
    v.addColorStop(1, tint + '22')
    c.fillStyle = v
    c.fillRect(0, 0, 840, 496)
    c.strokeStyle = tint
    c.lineWidth = 3
    c.strokeRect(3, 3, 834, 490)
    c.fillStyle = tint
    c.font = '27px "IBM Plex Mono",monospace'
    c.fillText(
      String(index + 1).padStart(2, '0') + '   /   ' + (e.status || e.kind).toUpperCase(),
      47,
      74,
      745
    )
    c.fillStyle = '#f1f7ff'
    c.font = '600 58px "Manrope Variable",sans-serif'
    const lines = ['']
    for (const t of e.title.split(' ')) {
      if (c.measureText(lines.at(-1) + ' ' + t).width > 730 && lines.at(-1)) lines.push('')
      lines[lines.length - 1] += t + ' '
    }
    lines.slice(0, 3).forEach((l, i) => c.fillText(l, 45, 202 + i * 69, 750))
    c.font = '30px "Manrope Variable",sans-serif'
    c.fillStyle = tint
    c.fillText(e.date || e.organisation || 'Inspect exhibit', 48, 437, 690)
    c.strokeStyle = tint
    c.lineWidth = 2
    c.beginPath()
    c.arc(770, 428, 25, 0, tau)
    c.stroke()
    c.fillRect(758, 427, 24, 2)
    c.fillRect(769, 416, 2, 24)
  })
}
export function batch(g: T.Group) {
  const byMat = new Map<T.Material, T.BufferGeometry[]>()
  for (const m of [...g.children]) {
    if (!(m instanceof T.Mesh) || m.userData.hit || m.material.transparent || !m.geometry.index) continue
    m.updateMatrix()
    const geo = m.geometry.applyMatrix4(m.matrix)
    const list = byMat.get(m.material) || []
    list.push(geo)
    byMat.set(m.material, list)
    g.remove(m)
  }
  for (const [m, list] of byMat) {
    const merged = mergeGeometries(list)
    if (merged) mesh(g, merged, m)
    list.forEach((item) => item.dispose())
  }
}
